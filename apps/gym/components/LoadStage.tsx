'use client'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import s from './LoadStage.module.css'
import {
  BAR_KG, COLLAR, G, LETTERS, MAX_KG, MAX_SIDE, PLATE, PLATES, barPath, dEq, fontState, fracOf, letterTransform,
  loadCaption, loadOf, onBarTransform, qEq, stackOffsets, variation, type LetterFont,
} from '@/lib/load'

const START = [20, 20]
const T0 = fracOf(loadOf(START))
const SLIDE = 42 // how far off the bar a plate starts, in stage units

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
  root: HTMLElement
  letters: HTMLElement[]
  glyphs: HTMLElement[]
  path: SVGPathElement
  collars: HTMLElement[]
  plates: HTMLElement
  num: HTMLElement
}

/** Three damped springs (squat depth, end droop, tilt) whose mass grows with the load, plus the plates. */
class Engine {
  landed = loadOf(START)
  t = T0
  tf = T0
  vtf = 0
  q = qEq(T0)
  vq = 0
  D = dEq(T0)
  vD = 0
  T = 0
  vT = 0
  pressQ = 0
  pressD = 0
  pressT = 0
  fonts: LetterFont[] = fontState(T0)
  fontT = T0
  plates: PlateAnim[] = []
  raf = 0
  last = 0
  idle = 0
  visible = true
  lastSY = 0
  sv = 0
  shownKg = -1
  reduced = prefersReducedMotion()

  constructor(private d: Dom) {
    const els = Array.from(d.plates.children) as HTMLElement[]
    START.forEach((kg, i) => {
      this.plates.push({ kg, L: els[i * 2], R: els[i * 2 + 1], mode: 'on', pL: 1, pR: 1, landedL: true, landedR: true })
    })
  }

  kgs() {
    return this.plates.filter((p) => p.mode !== 'out').map((p) => p.kg)
  }

  wake() {
    if (this.raf || this.reduced) {
      if (this.reduced) this.snap()
      return
    }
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
    this.t = this.tf = fracOf(this.landed)
    this.q = qEq(this.t)
    this.D = dEq(this.t)
    this.T = this.vq = this.vD = this.vT = this.vtf = 0
    this.render()
  }

  add(kg: number) {
    const mk = () => {
      const el = document.createElement('span')
      el.className = s.plate
      el.style.width = `${PLATE[kg].t}em`
      el.style.height = `${PLATE[kg].h}em`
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
      this.vq -= 0.25
      this.vD -= 4
      break
    }
    this.wake()
  }

  private land(p: PlateAnim, side: -1 | 1) {
    this.landed += p.kg
    this.t = fracOf(this.landed)
    const w = p.kg / 25
    this.vq += 0.22 * w
    this.vD += 7 * w
    this.vT += side * 5.5 * w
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
    this.wake()
  }
  private hy: number | null = null
  private hby = 0
  private ht = 0
  /** A mouse that crosses the bar plucks it, harder the faster it goes. */
  hover(u: number, y: number, time: number) {
    const by = G.floor - G.cap * (1 - this.q) - G.barT / 2 + this.D * u * u + this.T * u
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
  kick(vq: number, vD: number) {
    this.vq += vq
    this.vD += vD
    this.wake()
  }

  frame = (now: number) => {
    this.raf = 0
    const dt = Math.min(0.034, Math.max(0.001, (now - this.last) / 1000))
    this.last = now

    // The bar has inertia: when the page starts or stops moving, it lags.
    const sy = window.scrollY
    const v = (sy - this.lastSY) / dt
    const dv = v - this.sv
    this.sv = v
    this.lastSY = sy
    if (dv) {
      const a = Math.max(-0.5, Math.min(0.5, (dv / window.innerHeight) * 0.45))
      this.vq += a
      this.vD += a * 26
    }

    let moving = false
    for (const p of this.plates) {
      if (p.mode === 'in') {
        moving = true
        p.pL += dt / 0.36
        p.pR += dt / 0.36
        if (p.pL >= 1 && !p.landedL) { p.landedL = true; this.land(p, -1) }
        if (p.pR >= 1 && !p.landedR) { p.landedR = true; this.land(p, 1) }
        if (p.landedL && p.landedR) p.mode = 'on'
      } else if (p.mode === 'out') {
        moving = true
        p.pL += dt / 0.32
        p.pR = p.pL
      }
    }
    const gone = this.plates.filter((p) => p.mode === 'out' && p.pL >= 1)
    if (gone.length) {
      for (const p of gone) { p.L.remove(); p.R.remove() }
      this.plates = this.plates.filter((p) => !gone.includes(p))
    }

    const n = 4
    const h = dt / n
    const m = 1 + 2.2 * this.t
    const tq = Math.min(0.72, qEq(this.t) + this.pressQ)
    const tD = dEq(this.t) + this.pressD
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
    }
    this.render()

    const still =
      !moving && !this.pressQ &&
      Math.abs(this.vq) < 0.003 && Math.abs(tq - this.q) < 0.0006 &&
      Math.abs(this.vD) < 0.03 && Math.abs(tD - this.D) < 0.006 &&
      Math.abs(this.vT) < 0.03 && Math.abs(this.T) < 0.006 &&
      Math.abs(this.t - this.tf) < 0.0006
    this.idle = still ? this.idle + 1 : 0
    if (this.idle > 12 || !this.visible) {
      if (still) { this.tf = this.t; this.render() }
      return
    }
    this.raf = requestAnimationFrame(this.frame)
  }

  render() {
    const { d } = this
    if (Math.abs(this.tf - this.fontT) > 0.0012 || (this.tf === this.t && this.fontT !== this.t)) {
      this.fontT = this.tf
      this.fonts = fontState(this.tf)
      for (let i = 0; i < 5; i++) d.glyphs[i].style.fontVariationSettings = variation(this.fonts[i])
    }
    const kg = Math.round(BAR_KG + (MAX_KG - BAR_KG) * this.tf)
    if (kg !== this.shownKg) {
      this.shownKg = kg
      d.num.textContent = String(kg)
    }
    for (let i = 0; i < 5; i++) d.letters[i].style.transform = letterTransform(i, this.fonts[i], this.q, this.D, this.T)
    d.path.setAttribute('d', barPath(this.q, this.D, this.T))
    d.collars[0].style.transform = onBarTransform(-1, COLLAR.x, COLLAR.t, COLLAR.h, this.q, this.D, this.T)
    d.collars[1].style.transform = onBarTransform(1, COLLAR.x, COLLAR.t, COLLAR.h, this.q, this.D, this.T)
    const offs = stackOffsets(this.plates.map((p) => p.kg))
    this.plates.forEach((p, i) => {
      const { t, h } = PLATE[p.kg]
      const sl = (x: number) => (p.mode === 'in' ? (1 - Math.max(0, x) ** 2) * SLIDE : p.mode === 'out' ? Math.min(1, x) ** 2 * SLIDE : 0)
      const op = (x: number) => (p.mode === 'in' ? Math.min(1, Math.max(0, x) * 5) : p.mode === 'out' ? 1 - Math.min(1, x) ** 3 : 1)
      p.L.style.transform = onBarTransform(-1, offs[i], t, h, this.q, this.D, this.T, sl(p.pL))
      p.R.style.transform = onBarTransform(1, offs[i], t, h, this.q, this.D, this.T, sl(p.pR))
      p.L.style.opacity = String(op(p.pL))
      p.R.style.opacity = String(op(p.pR))
    })
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
  }
}

// The settled state, rendered on the server so the first paint is already the picture.
const F0 = fontState(T0)
const Q0 = qEq(T0)
const D0 = dEq(T0)
const OFF0 = stackOffsets(START)
const plateStyle = (side: -1 | 1, i: number) =>
  `width:${PLATE[START[i]].t}em;height:${PLATE[START[i]].h}em;transform:${onBarTransform(side, OFF0[i], PLATE[START[i]].t, PLATE[START[i]].h, Q0, D0, 0)}`
const PLATES_HTML = START.map((_, i) => `<span class="${s.plate}" style="${plateStyle(-1, i)}"></span><span class="${s.plate}" style="${plateStyle(1, i)}"></span>`).join('')

export default function LoadStage({ intro, outro }: { intro: ReactNode; outro: ReactNode }) {
  const [kgs, setKgs] = useState<number[]>(START)
  const root = useRef<HTMLDivElement>(null)
  const letters = useRef<HTMLElement[]>([])
  const glyphs = useRef<HTMLElement[]>([])
  const path = useRef<SVGPathElement>(null)
  const collars = useRef<HTMLElement[]>([])
  const platesBox = useRef<HTMLSpanElement>(null)
  const num = useRef<HTMLSpanElement>(null)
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
    const el = root.current!
    const e = new Engine({ root: el, letters: letters.current, glyphs: glyphs.current, path: path.current!, collars: collars.current, plates: platesBox.current!, num: num.current! })
    engine.current = e
    const io = new IntersectionObserver(([en]) => {
      e.visible = en.isIntersecting
      if (en.isIntersecting) e.wake()
    })
    io.observe(el)
    const onScroll = () => e.visible && e.wake()
    window.addEventListener('scroll', onScroll, { passive: true })
    let t1 = 0
    if (!e.reduced) {
      // Arrival: the bar is set down, then one more pair of plates goes on.
      e.kick(0.55, 9)
      t1 = window.setTimeout(() => {
        if (!touched.current && e.visible && window.scrollY < 80) add(20, true)
      }, 1100)
    }
    return () => {
      window.clearTimeout(t1)
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
      e.destroy()
    }
  }, [add])

  const uAt = (clientX: number) => {
    const r = root.current!.getBoundingClientRect()
    return Math.max(-1, Math.min(1, ((clientX - r.left) / r.width) * 2 - 1))
  }
  const total = loadOf(kgs)
  const full = kgs.length >= MAX_SIDE

  return (
    <div className={s.hero}>
      <div className={s.intro}>{intro}</div>
      <div
        ref={root}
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
        <span className={s.floor} />
        <span className={s.mark} aria-hidden="true">
          <span>Empty bar sits here</span>
        </span>
        {LETTERS.map((ch, i) => (
          <span key={i} className={s.letter} aria-hidden="true" ref={(n) => { if (n) letters.current[i] = n }} style={{ transform: letterTransform(i, F0[i], Q0, D0, 0) }}>
            <span className={s.glyph} ref={(n) => { if (n) glyphs.current[i] = n }} style={{ fontVariationSettings: variation(F0[i]) }}>
              {ch}
            </span>
          </span>
        ))}
        <svg className={s.bar} viewBox={`0 0 ${G.W} ${G.H}`} preserveAspectRatio="none" aria-hidden="true">
          <path ref={path} d={barPath(Q0, D0, 0)} />
        </svg>
        {([-1, 1] as const).map((side, i) => (
          <span key={side} className={s.collar} ref={(n) => { if (n) collars.current[i] = n }} style={{ width: `${COLLAR.t}em`, height: `${COLLAR.h}em`, transform: onBarTransform(side, COLLAR.x, COLLAR.t, COLLAR.h, Q0, D0, 0) }} />
        ))}
        <span ref={platesBox} className={s.plates} aria-hidden="true" dangerouslySetInnerHTML={{ __html: PLATES_HTML }} />
      </div>

      <div className={s.panel}>
        <div className={s.readout}>
          <p className={s.kg}>
            <span ref={num} className={s.num} aria-hidden="true">{loadOf(START)}</span>
            <span className={s.unit} aria-hidden="true">kg</span>
            <span className="sr" aria-live="polite">{total} kilograms on the bar.</span>
          </p>
          <p className={s.caption}>{loadCaption(kgs)}</p>
        </div>
        <div className={s.controls} role="group" aria-label="Load the bar">
          <span className={s.hint}>Add a pair, kg a side</span>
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
      </div>
      <div className={s.outro}>{outro}</div>
    </div>
  )
}
