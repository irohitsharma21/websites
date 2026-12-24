'use client'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import s from './LoadStage.module.css'
import type { BarView } from '@/lib/barbell3d'
import {
  BAR, BAR_KG, LETTERS, MAX_SIDE, PLATE, PLATES, U, barPath, barY, dEq, flatTransform, fontState, fracOf, letterTransform,
  loadCaption, loadOf, makeGeom, qEq, stackOffsets, variation, type Geom, type LetterFont,
} from '@/lib/load'

const START = [20, 20]
const SLIDE = 46 // how far off the bar a plate starts, in stage units

interface PlateAnim {
  kg: number
  L: HTMLElement
  R: HTMLElement
  mode: 'in' | 'on' | 'out'
  pL: number
  pR: number
  landedL: boolean
  landedR: boolean
}
interface Dom {
  pin: HTMLElement
  stage: HTMLElement
  panel: HTMLElement
  letters: HTMLElement[]
  glyphs: HTMLElement[]
  svg: SVGSVGElement
  path: SVGPathElement
  collars: HTMLElement[]
  plates: HTMLElement
  nums: HTMLElement[]
}

/**
 * Three damped springs (squat depth of the letters, droop of the bar ends, see-saw tilt) whose mass grows
 * with the load, the plates sliding on and off, the bar being dropped on arrival and lifted away by scroll.
 */
class Engine {
  g: Geom = { H: 60, floor: 52, cap: 36, F: 53, k: 1, kt: 1, kb: 1 }
  landed = BAR_KG
  contact = false
  t = 0
  tf = 0
  vtf = 0
  cf = 0
  vcf = 0
  q = 0
  vq = 0
  D = dEq(0)
  vD = 0
  T = 0
  vT = 0
  pressQ = 0
  pressD = 0
  pressT = 0
  grow = 0
  vGrow = 0
  introUp = 0
  vUp = 0
  phase: 'grow' | 'wait' | 'drop' | 'done' = 'grow'
  clock = 0
  lift = 0
  prevUp = 0
  pinStart = 0
  pinLen = 1
  fonts: LetterFont[] = []
  fontKey = ''
  plates: PlateAnim[] = []
  view: BarView | null = null
  viewTried = false
  raf = 0
  last = 0
  idle = 0
  visible = true
  lastSY = 0
  sv = 0
  shown = BAR_KG
  shownKg = -1
  reduced = prefersReducedMotion()
  onLanded: (() => void) | null = null

  constructor(private d: Dom) {
    this.measure()
    if (this.reduced) {
      this.phase = 'done'
      this.grow = 1
      for (const kg of START) this.add(kg)
    } else {
      this.introUp = this.upMax()
      for (const kg of START) {
        this.add(kg)
        const p = this.plates[this.plates.length - 1]
        p.mode = 'on'
        p.pL = p.pR = 1
        p.landedL = p.landedR = true
        this.landed += 2 * kg
      }
    }
    this.t = this.tf = fracOf(this.landed)
    this.shown = this.landed
    this.fonts = fontState(this.g, this.tf, this.cf)
    this.applyFonts()
    d.stage.setAttribute('data-on', '')
    if (this.reduced) d.stage.setAttribute('data-bar', '')
    this.render(0)
    this.wake()
  }

  upMax() {
    return this.g.floor - this.g.cap + PLATE[25].r * this.g.k + 8
  }

  measure() {
    const { stage, panel, pin, svg } = this.d
    const w = stage.clientWidth
    const h = stage.clientHeight
    if (!w || !h) return
    stage.style.fontSize = `${w / 100}px`
    const hh = parseFloat(getComputedStyle(stage).getPropertyValue('--hh')) || 0
    this.g = makeGeom(w, h, hh + 8, panel.offsetHeight)
    stage.style.setProperty('--F', this.g.F.toFixed(3))
    stage.style.setProperty('--floor', `${this.g.floor.toFixed(3)}em`)
    svg.setAttribute('viewBox', `0 0 100 ${this.g.H.toFixed(3)}`)
    this.pinStart = pin.getBoundingClientRect().top + window.scrollY
    this.pinLen = Math.max(1, pin.offsetHeight - h)
    this.view?.setGeom(this.g, w, h)
    this.fontKey = ''
  }
  resize() {
    this.measure()
    if (this.reduced) this.snap()
    else {
      this.syncFonts(true)
      this.render(0)
      this.wake()
    }
  }
  probe = 0
  slow = 0
  dropView() {
    this.view?.dispose()
    this.view = null
    this.viewTried = true
    this.d.stage.removeAttribute('data-gl')
    this.d.stage.setAttribute('data-bar', '')
  }
  setView(v: BarView) {
    this.view = v
    this.viewTried = true
    v.setGeom(this.g, this.d.stage.clientWidth, this.d.stage.clientHeight)
    this.d.stage.setAttribute('data-gl', '')
    this.wake()
  }

  kgs() {
    return this.plates.filter((p) => p.mode !== 'out').map((p) => p.kg)
  }
  wake() {
    if (this.reduced) return this.snap()
    if (this.raf) return
    this.idle = 0
    this.last = performance.now()
    this.lastSY = window.scrollY
    this.sv = 0
    this.raf = requestAnimationFrame(this.frame)
  }

  /** Reduced motion: go straight to the settled state. */
  snap() {
    for (const p of this.plates) {
      if (p.mode === 'out') {
        p.L.remove()
        p.R.remove()
      } else {
        p.mode = 'on'
        p.pL = p.pR = 1
        p.landedL = p.landedR = true
      }
    }
    this.plates = this.plates.filter((p) => p.mode !== 'out')
    this.landed = loadOf(this.kgs())
    this.contact = true
    this.cf = 1
    this.grow = 1
    this.introUp = this.lift = 0
    this.t = this.tf = fracOf(this.landed)
    this.q = qEq(this.t)
    this.D = dEq(this.t)
    this.T = this.vq = this.vD = this.vT = this.vtf = 0
    this.shown = this.landed
    this.syncFonts(true)
    this.render(0)
  }

  add(kg: number) {
    const mk = () => {
      const el = document.createElement('span')
      el.className = s.plate
      el.style.width = `${PLATE[kg].t * this.g.kt}em`
      el.style.height = `${PLATE[kg].r * 2 * this.g.k}em`
      el.style.opacity = '0'
      this.d.plates.appendChild(el)
      return el
    }
    this.plates.push({ kg, L: mk(), R: mk(), mode: 'in', pL: 0, pR: -0.24, landedL: false, landedR: false })
    this.wake()
  }
  strip() {
    for (let i = this.plates.length - 1; i >= 0; i--) {
      const p = this.plates[i]
      if (p.mode === 'out') continue
      this.landed -= p.kg * ((p.landedL ? 1 : 0) + (p.landedR ? 1 : 0))
      p.mode = 'out'
      p.pL = p.pR = 0
      this.t = fracOf(this.landed)
      if (this.contact) this.vq -= 0.25
      this.vD -= 4
      break
    }
    this.wake()
  }
  private land(p: PlateAnim, side: -1 | 1, off: number) {
    this.landed += p.kg
    const w = p.kg / 25
    this.t = fracOf(this.landed)
    if (this.contact) this.vq += 0.22 * w
    this.vD += 7 * w
    this.vT += side * 5.5 * w
    const u = (side * off) / 50
    this.view?.puff(50 + side * off, this.barYc() + this.D * u * u, Math.round(16 + 14 * w), 0.8 + 0.5 * w)
  }

  press(u: number) {
    this.pressQ = 0.075
    this.pressT = 2.6 * u
    this.pressD = 1.6 * Math.abs(u)
    this.vq += 0.35
    this.wake()
  }
  release() {
    if (!this.pressQ) return
    this.pressQ = this.pressD = this.pressT = 0
    this.view?.puff(50, this.barYc(), 10, 0.6)
    this.wake()
  }
  private hy: number | null = null
  private hby = 0
  private ht = 0
  /** A mouse that crosses the bar plucks it, harder the faster it goes. */
  hover(u: number, y: number, time: number) {
    const by = this.barYc() + this.D * u * u + this.T * u
    if (this.hy !== null && !this.pressQ && (this.hy - this.hby) * (y - by) < 0) {
      const k = Math.max(-1, Math.min(1, ((y - this.hy) / Math.max(4, time - this.ht)) * 7))
      this.vq += 0.3 * k
      this.vT += 7 * k * u
      this.vD += 6 * k * Math.abs(u)
      this.wake()
    }
    this.hy = y
    this.hby = by
    this.ht = time
  }
  unhover() {
    this.hy = null
  }
  /** Stage y of the centre of the bar, including the drop on arrival and the lift on scroll. */
  barYc() {
    return barY(this.g, 0, this.q, 0, 0) - this.introUp - this.lift
  }

  frame = (now: number) => {
    this.raf = 0
    // A device that cannot draw the 3D bar at a decent rate gets the flat one instead.
    if (this.view && this.probe < 30) {
      this.probe++
      if (this.probe > 3 && now - this.last > 50 && ++this.slow >= 8) this.dropView()
    }
    const dt = Math.min(0.034, Math.max(0.001, (now - this.last) / 1000))
    this.last = now
    this.clock += dt

    // Scroll: the pinned screen lifts the bar off the word; the page starting or stopping gives it inertia.
    const sy = window.scrollY
    const v = (sy - this.lastSY) / dt
    const dv = v - this.sv
    this.sv = v
    this.lastSY = sy
    if (dv && this.contact) {
      const a = Math.max(-0.4, Math.min(0.4, (dv / window.innerHeight) * 0.35))
      this.vq += a
      this.vD += a * 24
    }
    const p = Math.max(0, Math.min(1, (sy - this.pinStart) / this.pinLen))
    const e = Math.max(0, Math.min(1, (p - 0.03) / 0.72))
    this.lift = e * e * (3 - 2 * e) * (this.g.floor - this.g.cap * (1 - this.q) + PLATE[25].r * this.g.k + 10)

    // Arrival: the letters stand up, then the bar is dropped onto them.
    if (this.phase === 'grow') {
      this.vGrow += (150 * (1 - this.grow) - 15 * this.vGrow) * dt
      this.grow += this.vGrow * dt
      if (this.clock > 0.62) this.phase = 'wait'
    } else if (this.phase !== 'done') {
      this.vGrow += (150 * (1 - this.grow) - 15 * this.vGrow) * dt
      this.grow += this.vGrow * dt
      if (this.phase === 'wait' && (this.view || this.viewTried || this.clock > 2.4)) {
        this.phase = 'drop'
        this.d.stage.setAttribute('data-bar', '')
      }
      if (this.phase === 'drop') {
        this.vUp -= 520 * dt
        this.introUp += this.vUp * dt
        if (this.introUp <= 0) {
          this.introUp = 0
          this.phase = 'done'
          this.grow = 1
          this.onLanded?.()
        }
      }
    }

    // Contact between the bar and the word.
    const up = this.introUp + this.lift
    const contact = up < 0.35
    if (contact !== this.contact) {
      this.contact = contact
      if (contact) {
        const speed = Math.max(0, (this.prevUp - up) / dt)
        this.vq += Math.min(1.1, 0.16 + speed / 240)
        this.vD += Math.min(16, 3 + speed / 9)
        const y = barY(this.g, 0, this.q, 0, 0)
        for (const u of U) this.view?.puff(50 + u * 50, y + 1, 12, 0.7 + Math.min(0.9, speed / 160))
      } else this.vq -= 0.2
    }
    this.prevUp = up

    let moving = this.phase !== 'done'
    const offs = stackOffsets(this.plates.map((x) => x.kg), this.g.kt)
    this.plates.forEach((pl, i) => {
      if (pl.mode === 'in') {
        moving = true
        pl.pL += dt / 0.36
        pl.pR += dt / 0.36
        if (pl.pL >= 1 && !pl.landedL) { pl.landedL = true; this.land(pl, -1, offs[i]) }
        if (pl.pR >= 1 && !pl.landedR) { pl.landedR = true; this.land(pl, 1, offs[i]) }
        if (pl.landedL && pl.landedR) pl.mode = 'on'
      } else if (pl.mode === 'out') {
        moving = true
        pl.pL += dt / 0.32
        pl.pR = pl.pL
      }
    })
    const gone = this.plates.filter((x) => x.mode === 'out' && x.pL >= 1)
    if (gone.length) {
      for (const x of gone) { x.L.remove(); x.R.remove() }
      this.plates = this.plates.filter((x) => !gone.includes(x))
    }

    const n = 4
    const h = dt / n
    const tl = this.t
    const m = 1 + 2.2 * tl * (this.contact ? 1 : 0.3)
    const tq = this.contact ? Math.min(0.68, qEq(this.t) + this.pressQ) : 0
    const tD = dEq(tl) + this.pressD + (this.contact ? 0 : 1.2 * tl)
    const tc = this.contact ? 1 : 0
    for (let k = 0; k < n; k++) {
      this.vq += ((420 * (tq - this.q) - (9 + 3 * this.t) * this.vq) / m) * h
      this.q += this.vq * h
      this.vD += ((820 * (tD - this.D) - 9 * this.vD) / m) * h
      this.D += this.vD * h
      this.vT += ((520 * (this.pressT - this.T) - 7.5 * this.vT) / m) * h
      this.T += this.vT * h
      // The font axes follow the load quickly and without overshoot (critically damped).
      this.vtf += (484 * (this.t - this.tf) - 44 * this.vtf) * h
      this.tf += this.vtf * h
      this.vcf += (400 * (tc - this.cf) - 40 * this.vcf) * h
      this.cf += this.vcf * h
    }
    this.shown += (this.landed - this.shown) * (1 - Math.exp(-dt * 12))
    this.syncFonts(false)
    this.render(dt)

    const still =
      !moving && !this.pressQ &&
      Math.abs(this.vq) < 0.003 && Math.abs(tq - this.q) < 0.0006 &&
      Math.abs(this.vD) < 0.03 && Math.abs(tD - this.D) < 0.006 &&
      Math.abs(this.vT) < 0.03 && Math.abs(this.T) < 0.006 &&
      Math.abs(this.t - this.tf) < 0.0006 && Math.abs(tc - this.cf) < 0.002 && Math.abs(this.landed - this.shown) < 0.4
    this.idle = still ? this.idle + 1 : 0
    if (!this.visible) return
    if (this.idle > 12 && !this.view) {
      this.tf = this.t
      this.cf = tc
      this.shown = this.landed
      this.syncFonts(true)
      this.render(0)
      return
    }
    this.raf = requestAnimationFrame(this.frame)
  }

  syncFonts(force: boolean) {
    const key = `${this.cf.toFixed(3)}:${this.tf.toFixed(3)}`
    if (!force && key === this.fontKey) return
    this.fontKey = key
    // Off the bar the letters are tall and light; under it they take the weight of whatever is loaded.
    this.fonts = fontState(this.g, this.tf, Math.max(0, Math.min(1, this.cf)))
    this.applyFonts()
  }
  applyFonts() {
    for (let i = 0; i < 5; i++) this.d.glyphs[i].style.fontVariationSettings = variation(this.fonts[i])
  }

  render(dt: number) {
    const { d, g } = this
    const kg = Math.round(this.shown)
    if (kg !== this.shownKg) {
      this.shownKg = kg
      for (const n of d.nums) n.textContent = String(kg)
    }
    for (let i = 0; i < 5; i++) d.letters[i].style.transform = letterTransform(g, i, this.fonts[i], this.q, this.D * this.cf, this.T * this.cf, this.grow)
    const yc = this.barYc()
    const offs = stackOffsets(this.plates.map((p) => p.kg), g.kt)
    const sl = (p: PlateAnim, x: number) => (p.mode === 'in' ? (1 - Math.max(0, x) ** 2) * SLIDE : p.mode === 'out' ? Math.min(1, x) ** 2 * SLIDE : 0)
    if (this.view) {
      this.view.render(yc, this.D, this.T, this.plates.map((p, i) => ({ key: p, kg: p.kg, off: offs[i], slideL: sl(p, p.pL), slideR: sl(p, p.pR) })), dt)
      return
    }
    d.path.setAttribute('d', barPath(yc, this.D, this.T))
    d.collars[0].style.transform = flatTransform(-1, BAR.collar - 0.6, 1.2, 3.8, yc, this.D, this.T)
    d.collars[1].style.transform = flatTransform(1, BAR.collar - 0.6, 1.2, 3.8, yc, this.D, this.T)
    this.plates.forEach((p, i) => {
      const { t, r } = PLATE[p.kg]
      const op = (x: number) => (p.mode === 'in' ? Math.min(1, Math.max(0, x) * 5) : p.mode === 'out' ? 1 - Math.min(1, x) ** 3 : 1)
      p.L.style.transform = flatTransform(-1, offs[i], t * g.kt, r * 2 * g.k, yc, this.D, this.T, sl(p, p.pL))
      p.R.style.transform = flatTransform(1, offs[i], t * g.kt, r * 2 * g.k, yc, this.D, this.T, sl(p, p.pR))
      p.L.style.opacity = String(op(p.pL))
      p.R.style.opacity = String(op(p.pR))
    })
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.view?.dispose()
  }
}

export default function LoadStage({ intro, outro }: { intro: ReactNode; outro: ReactNode }) {
  const [kgs, setKgs] = useState<number[]>(START)
  const pin = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const letters = useRef<HTMLElement[]>([])
  const glyphs = useRef<HTMLElement[]>([])
  const svg = useRef<SVGSVGElement>(null)
  const path = useRef<SVGPathElement>(null)
  const collars = useRef<HTMLElement[]>([])
  const platesBox = useRef<HTMLSpanElement>(null)
  const nums = useRef<HTMLElement[]>([])
  const engine = useRef<Engine | null>(null)
  const touched = useRef(false)

  const add = useCallback((kg: number, auto = false) => {
    const e = engine.current
    if (!e || e.kgs().length >= MAX_SIDE) return
    if (!auto) touched.current = true
    e.add(kg)
    setKgs(e.kgs())
  }, [])
  const strip = useCallback(() => {
    const e = engine.current
    if (!e || !e.kgs().length) return
    touched.current = true
    e.strip()
    setKgs(e.kgs())
  }, [])

  useEffect(() => {
    const el = stage.current!
    const e = new Engine({ pin: pin.current!, stage: el, panel: panel.current!, letters: letters.current, glyphs: glyphs.current, svg: svg.current!, path: path.current!, collars: collars.current, plates: platesBox.current!, nums: nums.current })
    engine.current = e
    const io = new IntersectionObserver(([en]) => {
      e.visible = en.isIntersecting
      if (en.isIntersecting) e.wake()
    })
    io.observe(el)
    const onScroll = () => e.visible && e.wake()
    window.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(() => e.resize())
    ro.observe(el)
    ro.observe(panel.current!)
    document.fonts?.ready.then(() => e.resize())
    let t1 = 0
    let dead = false
    e.onLanded = () => {
      // Once the bar has landed, one more pair of plates goes on, so nobody has to guess what the buttons do.
      t1 = window.setTimeout(() => {
        if (!touched.current && e.visible && window.scrollY < 60) add(20, true)
      }, 1250)
    }
    {
      // The 3D bar loads after first paint; until it is ready (or if WebGL is missing) the flat bar stands in.
      // With reduced motion it is drawn once, as a still.
      let ok = false
      try {
        const gl = document.createElement('canvas').getContext('webgl2')
        if (gl) {
          const info = gl.getExtension('WEBGL_debug_renderer_info')
          const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
          // A software renderer would draw the bar on the CPU and stall the page: those machines get the flat bar.
          ok = !/swiftshader|llvmpipe|software|basic render/i.test(name)
          gl.getExtension('WEBGL_lose_context')?.loseContext()
        }
      } catch {
        ok = false
      }
      if (!ok || new URLSearchParams(location.search).get('q') === 'low') e.viewTried = true
      else {
        const coarse = matchMedia('(pointer: coarse)').matches
        Promise.all([import('@/lib/barbell3d'), document.fonts?.ready])
          .then(([m]) => m.createBarView(canvas.current!, { family: getComputedStyle(document.body).fontFamily, dpr: Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2), mapSize: coarse ? 1024 : 2048, warm: [...new Set(e.kgs())] }))
          .then((v) => (dead ? v.dispose() : e.setView(v)))
          .catch(() => {
            e.viewTried = true
          })
      }
    }
    return () => {
      dead = true
      window.clearTimeout(t1)
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
      ro.disconnect()
      e.destroy()
    }
  }, [add])

  const uAt = (clientX: number) => {
    const r = stage.current!.getBoundingClientRect()
    return Math.max(-1, Math.min(1, ((clientX - r.left) / r.width) * 2 - 1))
  }
  const total = loadOf(kgs)
  const full = kgs.length >= MAX_SIDE

  return (
    <section ref={pin} className={s.pin} aria-label="Bhaar: load the bar">
      <div className={s.screen}>
        <div className={s.big}>
          <p className={s.kg} aria-hidden="true">
            <span ref={(n) => { if (n) nums.current[0] = n }} className={s.num}>{loadOf(START)}</span>
            <span className={s.unit}>kg</span>
          </p>
          <p className={s.caption} aria-hidden="true">{loadCaption(kgs)}</p>
          <p className="sr" aria-live="polite">{total} kilograms on the bar.</p>
        </div>
        <div
          ref={stage}
          className={s.stage}
          role="button"
          tabIndex={0}
          aria-label="The word Bhaar under a loaded barbell. Press and hold to push the bar down."
          onPointerDown={(ev) => {
            touched.current = true
            engine.current?.press(uAt(ev.clientX))
          }}
          onPointerMove={(ev) => {
            if (ev.pointerType !== 'mouse') return
            const r = ev.currentTarget.getBoundingClientRect()
            engine.current?.hover(uAt(ev.clientX), ((ev.clientY - r.top) / r.width) * 100, ev.timeStamp)
          }}
          onPointerUp={() => engine.current?.release()}
          onPointerLeave={() => {
            engine.current?.release()
            engine.current?.unhover()
          }}
          onPointerCancel={() => engine.current?.release()}
          onKeyDown={(ev) => {
            if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) {
              ev.preventDefault()
              touched.current = true
              engine.current?.press(0)
            }
          }}
          onKeyUp={(ev) => {
            if (ev.key === ' ' || ev.key === 'Enter') engine.current?.release()
          }}
          onBlur={() => engine.current?.release()}
        >
          {LETTERS.map((ch, i) => (
            <span key={i} className={s.letter} aria-hidden="true" ref={(n) => { if (n) letters.current[i] = n }}>
              <span className={s.glyph} ref={(n) => { if (n) glyphs.current[i] = n }}>{ch}</span>
            </span>
          ))}
          <svg ref={svg} className={`${s.bar} ${s.flat}`} viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
            <path ref={path} d="M0 -9H100" />
          </svg>
          {[0, 1].map((i) => (
            <span key={i} className={`${s.collar} ${s.flat}`} ref={(n) => { if (n) collars.current[i] = n }} />
          ))}
          <span ref={platesBox} className={`${s.plates} ${s.flat}`} aria-hidden="true" />
          <canvas ref={canvas} className={s.gl} aria-hidden="true" />
        </div>

        <div ref={panel} className={s.panel}>
          <div className={s.intro}>{intro}</div>
          <div className={s.readout} aria-hidden="true">
            <p className={s.kg}>
              <span ref={(n) => { if (n) nums.current[1] = n }} className={s.num}>{loadOf(START)}</span>
              <span className={s.unit}>kg</span>
            </p>
            <p className={s.caption}>{loadCaption(kgs)}</p>
          </div>
          <div className={s.controls} role="group" aria-label="Load the bar">
            <span className={s.hint}>Load it: add a pair, kg a side</span>
            <div className={s.chips}>
              {PLATES.map((kg) => (
                <button key={kg} type="button" className={s.chip} disabled={full} onClick={() => add(kg)} aria-label={`Add ${kg} kilograms a side`}>
                  <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden="true">
                    <path d="M5.5 0v11M0 5.5h11" stroke="currentColor" strokeWidth="2.6" />
                  </svg>
                  <span aria-hidden="true">{kg}</span>
                </button>
              ))}
              <button type="button" className={`${s.chip} ${s.strip}`} disabled={!kgs.length} onClick={strip}>
                Strip
              </button>
            </div>
          </div>
          <div className={s.outro}>{outro}</div>
        </div>
      </div>
    </section>
  )
}
