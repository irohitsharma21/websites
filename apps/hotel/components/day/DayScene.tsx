'use client'
// The signature moment: one valley, one camera, eight watches. Three layers — sky, enormous type, land —
// so the name and the hours stand IN the sky behind the snow line. Scroll turns the day.
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useLenis } from '@rohit/kit/smooth-scroll'
import { pehars, clockLabel } from '../../content/pehars'
import SiteHeader from '../SiteHeader'
import s from './DayScene.module.css'

const N = pehars.length
const INTRO = 0.9 // scroll units before the first pehar is centred
const END = N - 1 + INTRO + 0.5
const MIST = [0.9, 1, 0.4, 0.3, 0.5, 0.32, 0.22, 0.5]
const HOURS = ['6', '9', '12', '3', '6', '9', '12', '3']
const AMPM = ['am', 'am', 'noon', 'pm', 'pm', 'pm', 'midnight', 'am']
const TYPE_INK = ['#2a1f3d', '#ffffff', '#ffffff', '#fffcf2', '#ffe2c0', '#cfdbf6', '#bfcbea', '#c6d2ee']

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const INKS = pehars.map((p) => hexRgb(p.ink))

/** Which still (0–7, fractional while blending) shows at scroll position u. */
function stillAt(u: number) {
  const v = u - INTRO + 0.5
  if (v <= 0) return 0
  const k = Math.floor(v)
  if (k >= N - 1) return N - 1
  return k + smooth(0.62, 1, v - k)
}
const hourAt = (u: number) => (u < INTRO ? 5.5 + 0.5 * (u / INTRO) : 6 + 3 * (u - INTRO))

const srcset = (layer: 's' | 'g', n: number, portrait: boolean) =>
  portrait ? `/valley/${layer}p-${n}-720.webp 720w, /valley/${layer}p-${n}-1080.webp 1080w` : `/valley/${layer}l-${n}-1280.webp 1280w, /valley/${layer}l-${n}-1920.webp 1920w`
const P_SIZES = '(max-width: 600px) 68vw, 100vw'

function Layer({ layer, n, eager, className }: { layer: 's' | 'g'; n: number; eager?: boolean; className: string }) {
  if (!eager) return <img data-layer={layer} data-n={n} className={className} alt="" decoding="async" style={{ opacity: 0, visibility: 'hidden' }} />
  return (
    <picture>
      <source media="(orientation: portrait)" srcSet={srcset(layer, n, true)} sizes={P_SIZES} />
      <img data-layer={layer} data-n={n} className={className} src={`/valley/${layer}l-${n}-1280.webp`} srcSet={srcset(layer, n, false)} sizes="100vw" alt="" width={1920} height={1200} fetchPriority="high" decoding="sync" />
    </picture>
  )
}

export default function DayScene() {
  const root = useRef<HTMLElement>(null)
  const lenis = useLenis()
  const lenisRef = useRef(lenis)
  lenisRef.current = lenis

  useEffect(() => {
    const el = root.current
    if (!el) return
    const q = <T extends HTMLElement>(sel: string) => el.querySelector<T>(sel)!
    const all = <T extends HTMLElement>(sel: string) => Array.from(el.querySelectorAll<T>(sel))
    const stage = q<HTMLElement>('[data-stage]')
    const sky = all<HTMLImageElement>('img[data-layer="s"][data-n]:not([data-pre])').sort((a, b) => Number(a.dataset.n) - Number(b.dataset.n))
    const land = all<HTMLImageElement>('img[data-layer="g"][data-n]:not([data-pre])').sort((a, b) => Number(a.dataset.n) - Number(b.dataset.n))
    const words = all<HTMLElement>('[data-word]')
    const notes = all<HTMLElement>('[data-note]')
    const stops = all<HTMLButtonElement>('[data-stop]')
    const intro = q<HTMLElement>('[data-intro]')
    const clock = q<HTMLElement>('[data-clock]')
    const watch = q<HTMLElement>('[data-watch]')
    const bar = q<HTMLElement>('[data-bar]')
    const sun = q<HTMLElement>('[data-sun]')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let stepPx = 1
    let target = 0
    let cur = 0
    let raf = 0
    let running = false
    let visible = true
    let alive = true
    let lastClock = ''
    let lastIdx = -1
    let px = 0, py = 0, tx = 0, ty = 0
    el.dataset.ready = '1'
    if (reduced) return // the still poster and a plain list (see the stylesheet)

    // ---------- pictures: the first pair is in the HTML; the rest arrive nearest-first
    let shape = ''
    const loadAll = async () => {
      const src0 = sky[0].currentSrc || sky[0].src
      const m = /\/s(p|l)-0-(\d+)\.webp/.exec(src0)
      const key = m ? `${m[1]}-${m[2]}` : window.innerHeight > window.innerWidth ? 'p-720' : 'l-1280'
      if (key === shape) return
      shape = key
      const [o, w] = key.split('-')
      for (let n = 1; n < N; n++) {
        if (!alive || shape !== key) return
        for (const [imgs, layer] of [[sky, 's'], [land, 'g']] as const) {
          const im = imgs[n]
          const url = `/valley/${layer}${o}-${n}-${w}.webp`
          if (im.getAttribute('src') !== url) im.src = url
          try { await im.decode() } catch { /* shown when it arrives */ }
        }
      }
    }

    // ---------- everything that follows the clock
    const wordState = new Array(words.length).fill(-1)
    const noteState = new Array(N).fill(-1)
    const stillState = new Array(N).fill(-1)
    let introState = -1
    const apply = (u: number) => {
      const st = stillAt(u)
      const a = Math.floor(st)
      const m = Math.round((st - a) * 1000) / 1000
      for (let i = 0; i < N; i++) {
        const o = i === a ? 1 : i === a + 1 ? m : 0
        if (stillState[i] === o) continue
        stillState[i] = o
        for (const im of [sky[i], land[i]]) {
          im.style.opacity = String(o)
          im.style.visibility = o > 0 ? 'visible' : 'hidden'
        }
      }
      for (let j = 0; j < words.length; j++) {
        const vis = j === 0 ? 1 - smooth(0.1, 0.5, u) : 1 - smooth(0.3, 0.52, Math.abs(u - (INTRO + j - 1)))
        const o = Math.round(vis * 200) / 200
        if (o === wordState[j]) continue
        wordState[j] = o
        const w = words[j]
        w.style.opacity = String(Math.min(1, o * 1.4))
        w.style.visibility = o === 0 ? 'hidden' : 'visible'
        w.style.transform = reduced ? 'none' : `translate3d(0,${((1 - o) * 46).toFixed(2)}%,0)`
      }
      for (let k = 0; k < N; k++) {
        const d = u - (INTRO + k)
        const o = Math.round((1 - smooth(0.31, 0.48, Math.abs(d))) * 100) / 100
        const key = o === 0 ? 0 : o * 1000 + Math.round(d * 200)
        if (key === noteState[k]) continue
        noteState[k] = key
        const n = notes[k]
        n.style.opacity = String(o)
        n.style.visibility = o === 0 ? 'hidden' : 'visible'
        n.style.transform = reduced ? 'none' : `translate3d(0,${(-d * 30).toFixed(1)}px,0)`
      }
      const io = Math.round((1 - smooth(0.16, 0.42, u)) * 100) / 100
      if (io !== introState) {
        introState = io
        intro.style.opacity = String(io)
        intro.style.visibility = io === 0 ? 'hidden' : 'visible'
      }
      const label = clockLabel(hourAt(u))
      if (label !== lastClock) {
        lastClock = label
        clock.textContent = label
      }
      const idx = clamp(Math.round(u - INTRO), 0, N - 1)
      if (idx !== lastIdx) {
        lastIdx = idx
        stops.forEach((b, i) => (i === idx ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')))
      }
      watch.textContent = u < 0.22 ? 'Scroll to turn the day' : pehars[idx].watch
      bar.style.transform = `scaleX(${clamp((u - INTRO) / (N - 1), 0, 1).toFixed(4)})`
      const b2 = Math.min(N - 1, a + 1)
      const t = smooth(0.35, 0.65, st - a)
      const ink = INKS[a].map((c, i) => Math.round(c + (INKS[b2][i] - c) * t))
      stage.style.setProperty('--scene-ink', `rgb(${ink[0]},${ink[1]},${ink[2]})`)
      stage.style.setProperty('--mist', (MIST[a] + (MIST[b2] - MIST[a]) * (st - a)).toFixed(3))
      stage.style.setProperty('--push', (u / END).toFixed(4))
      sun.style.opacity = (1 - smooth(0.9, 1.5, u)).toFixed(3)
    }

    const measure = () => {
      const total = el.offsetHeight - window.innerHeight
      stepPx = Math.max(1, total / END)
      target = clamp(-el.getBoundingClientRect().top / stepPx, 0, END)
    }
    const frame = () => {
      raf = requestAnimationFrame(frame)
      const diff = target - cur
      const moving = Math.abs(diff) > 0.0006
      if (moving) {
        cur += diff * 0.18
        apply(cur)
      } else if (cur !== target) {
        cur = target
        apply(cur)
      }
      if (fine && (Math.abs(tx - px) > 0.001 || Math.abs(ty - py) > 0.001)) {
        px += (tx - px) * 0.07
        py += (ty - py) * 0.07
        stage.style.setProperty('--px', px.toFixed(4))
        stage.style.setProperty('--py', py.toFixed(4))
      }
    }
    const start = () => {
      if (running || reduced || !visible || document.hidden) return
      running = true
      raf = requestAnimationFrame(frame)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    const onScroll = () => {
      measure()
      if (reduced) {
        cur = target
        apply(cur)
      } else start()
    }
    const onResize = () => {
      loadAll()
      onScroll()
    }
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    const boot = () => {
      measure()
      cur = target
      apply(cur)
      loadAll()
      start()
    }
    if (sky[0].complete) boot()
    else {
      sky[0].addEventListener('load', boot, { once: true })
      measure()
      apply(target)
    }

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(stage)
    const onVis = () => (document.hidden ? stop() : start())
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVis)
    if (fine && !reduced) stage.addEventListener('pointermove', onMove, { passive: true })

    const go = (e: Event) => {
      const k = Number((e.currentTarget as HTMLElement).dataset.stop)
      const y = el.getBoundingClientRect().top + window.scrollY + (INTRO + k) * stepPx
      const l = lenisRef.current
      const screens = Math.abs(y - window.scrollY) / window.innerHeight
      if (l) l.scrollTo(y, { duration: Math.min(4.5, 1.1 + 0.5 * Math.sqrt(screens)), easing: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) })
      else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
    }
    stops.forEach((b) => b.addEventListener('click', go))

    return () => {
      alive = false
      stop()
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      stage.removeEventListener('pointermove', onMove)
      stops.forEach((b) => b.removeEventListener('click', go))
    }
  }, [])

  return (
    <section ref={root} className={s.day} aria-label="A day at Aath Pehar, from dawn to the small hours">
      {(['s', 'g'] as const).map((layer) => [
        <link key={`${layer}p`} rel="preload" as="image" href={`/valley/${layer}p-0-720.webp`} imageSrcSet={srcset(layer, 0, true)} imageSizes={P_SIZES} media="(orientation: portrait)" fetchPriority="high" />,
        <link key={`${layer}l`} rel="preload" as="image" href={`/valley/${layer}l-0-1280.webp`} imageSrcSet={srcset(layer, 0, false)} imageSizes="100vw" media="(orientation: landscape)" fetchPriority="high" />,
      ])}
      <div className={s.stage} data-stage>
        <div className={`${s.layer} ${s.sky}`} aria-hidden="true">
          <Layer layer="s" n={0} eager className={s.still} />
          {pehars.slice(1).map((p, i) => <Layer key={p.id} layer="s" n={i + 1} className={s.still} />)}
          <picture>
            <source media="(orientation: portrait)" srcSet={srcset('s', 7, true)} sizes={P_SIZES} />
            <img data-pre className={`${s.still} ${s.pre}`} src="/valley/sl-7-1280.webp" srcSet={srcset('s', 7, false)} sizes="100vw" alt="" width={1920} height={1200} />
          </picture>
          <div className={s.sun} data-sun />
        </div>

        <div className={`${s.layer} ${s.type}`}>
          <h1 className={s.word} data-word="0" aria-label="Aath Pehar" style={{ color: TYPE_INK[0] }}>
            <span className={s.rise}>
              <span className={s.title} aria-hidden="true">
                <span className={s.line}>{'AATH'.split('').map((c, i) => <span key={i}>{c}</span>)}</span>
                <span className={s.line}>{'PEHAR'.split('').map((c, i) => <span key={i}>{c}</span>)}</span>
              </span>
            </span>
          </h1>
          {pehars.map((p, i) => (
            <p key={p.id} className={`${s.word} ${s.hour}`} data-word={i + 1} aria-hidden="true" style={{ color: TYPE_INK[i], opacity: 0, visibility: 'hidden' }}>
              <span className={s.digits}>{HOURS[i]}</span>
              <span className={s.ampm}>{AMPM[i]}</span>
            </p>
          ))}
        </div>

        <div className={`${s.layer} ${s.land}`} aria-hidden="true">
          <Layer layer="g" n={0} eager className={s.still} />
          {pehars.slice(1).map((p, i) => <Layer key={p.id} layer="g" n={i + 1} className={s.still} />)}
          <picture>
            <source media="(orientation: portrait)" srcSet={srcset('g', 7, true)} sizes={P_SIZES} />
            <img data-pre className={`${s.still} ${s.pre}`} src="/valley/gl-7-1280.webp" srcSet={srcset('g', 7, false)} sizes="100vw" alt="" width={1920} height={1200} />
          </picture>
        </div>
        <div className={s.mist} aria-hidden="true"><i /><i /></div>
        <div className={s.grain} aria-hidden="true" />

        <SiteHeader variant="scene" />

        <div className={s.copy}>
          <div className={s.intro} data-intro style={{ color: pehars[0].ink }}>
            <p className={s.tag}>A hill resort near Mukteshwar, Kumaon</p>
            <p className={s.lead}>One valley, eight watches of the day.</p>
            <p className={s.introLinks}>
              <Link href="/book/" className={s.primary}>Book a stay</Link>
              <a href="#rooms" className={s.textLink}>See the rooms</a>
            </p>
          </div>
          <ol className={s.notes}>
            {pehars.map((p) => (
              <li key={p.id} className={s.note} data-note style={{ color: p.ink, opacity: 0, visibility: 'hidden' }}>
                <h2>{p.name}</h2>
                <p className={s.thing}>{p.title}</p>
                <p className={s.body}>{p.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.foot}>
          <div className={s.time}>
            <p className={s.clock} data-clock aria-hidden="true">5:30 am</p>
            <p className={s.watch} data-watch>Scroll to turn the day</p>
          </div>
          <nav className={s.rail} aria-label="Jump to a time of day">
            <span className={s.track} aria-hidden="true"><span className={s.bar} data-bar /></span>
            <ol>
              {pehars.map((p, i) => (
                <li key={p.id}>
                  <button type="button" data-stop={i} className={s.stop} aria-label={`${p.name}, ${clockLabel(p.hour)}: ${p.title}`}>
                    <span className={s.tick} aria-hidden="true" />
                    <span className={s.stopName} aria-hidden="true">{p.name}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
    </section>
  )
}
