'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { detectQuality, webglInfo } from '@rohit/kit/quality'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { useLenis } from '@rohit/kit/smooth-scroll'
import { Picture, srcSet, type ImgEntry } from '@rohit/kit/picture'
import { groupIN } from '@rohit/kit/inr'
import images from '../../content/images.json'
import { CAMP_X, CAMP_Y, E0, E1, PROFILE_AREA, PROFILE_LINE, R, STOPS, altAt, plan, routeAt } from '../../content/hampta'
import type { FlightScene } from './scene'
import s from './Flight.module.css'

const IMG = images as unknown as Record<string, ImgEntry>
const L = STOPS.length - 1
const SEG = L + 1 // one intro screen (poster → Jobra) + the legs
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const Arrow = () => (
  <svg width="20" height="13" viewBox="0 0 20 13" aria-hidden="true"><path d="M0 6.5h17M12 1l5.5 5.5L12 12" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
)
const wide = IMG['stills/hero-wide'], tall = IMG['stills/hero-tall']

export function Flight() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const altRef = useRef<HTMLSpanElement>(null)
  const walkRef = useRef<HTMLSpanElement>(null)
  const photoRefs = useRef<(HTMLDivElement | null)[]>([])
  const sceneRef = useRef<FlightScene | null>(null)
  const [stop, setStop] = useState(0)
  const [seen, setSeen] = useState(0)
  const [mode, setMode] = useState<'pending' | 'gl' | 'still' | 'flat'>('pending')
  const [ready, setReady] = useState(false)
  const lenis = useLenis()

  useEffect(() => {
    const wrap = wrapRef.current!, stage = stageRef.current!
    const reduced = prefersReducedMotion()
    if (reduced) { setMode('flat'); return }
    let current = -1
    const apply = () => {
      const r = wrap.getBoundingClientRect()
      const range = r.height - stage.offsetHeight
      const y = (range > 0 ? clamp(-r.top / range, 0, 1) : 0) * SEG
      const pl = y < 1 ? { u: 0, stop: 0, close: 1, x: 0 } : plan((y - 1) / L)
      sceneRef.current?.set(clamp(y / 0.82, 0, 1), pl.u, pl.close)
      const alt = altAt(pl.u)
      stage.style.setProperty('--i', clamp(y, 0, 1).toFixed(4))
      stage.style.setProperty('--x', (routeAt(pl.u, 3) / R.totalKm).toFixed(4))
      stage.style.setProperty('--y', ((routeAt(pl.u, 1) * 1000 - E0) / (E1 - E0)).toFixed(4))
      const txt = groupIN(Math.round(alt / 10) * 10)
      if (altRef.current && altRef.current.textContent !== txt) altRef.current.textContent = txt
      if (walkRef.current) walkRef.current.textContent = txt
      for (let i = 1; i <= L; i++) {
        const el = photoRefs.current[i]
        if (!el) continue
        const d = pl.x - i, o = y < 1 ? 0 : 1 - sstep(0.07, 0.2, Math.abs(d))
        el.style.setProperty('--o', o.toFixed(4))
        el.style.setProperty('--z', clamp((d + 0.2) / 0.4, 0, 1).toFixed(4))
        el.style.visibility = o > 0.001 ? 'visible' : 'hidden'
      }
      if (pl.stop !== current) { current = pl.stop; setStop(current); setSeen((v) => Math.max(v, current)) }
    }
    apply()
    const onResize = () => { sceneRef.current?.resize(); apply() }
    const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') sceneRef.current?.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1) }
    window.addEventListener('scroll', apply, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMove, { passive: true })
    const off = () => {
      window.removeEventListener('scroll', apply)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
    }

    let cancelled = false
    const q = detectQuality(), gl = webglInfo()
    if (q === 'low' || !gl.supported || gl.software) { setMode('still'); return off }
    setMode('gl')
    const idle = window.setTimeout(() => {
      import('./scene')
        .then((m) => m.createFlight(canvasRef.current!, { high: q === 'high', onReady: () => setReady(true), onLost: () => { setReady(false); setMode('still') } }))
        .then((sc) => {
          if (cancelled) return sc.dispose()
          sceneRef.current = sc
          ;(window as unknown as { __flight?: FlightScene }).__flight = sc
          apply()
        })
        .catch(() => setMode('still'))
    }, 80)
    return () => {
      cancelled = true
      window.clearTimeout(idle)
      off()
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  const go = useCallback(
    (i: number) => {
      const wrap = wrapRef.current!, stage = stageRef.current!
      const y = wrap.getBoundingClientRect().top + window.scrollY + ((wrap.offsetHeight - stage.offsetHeight) * (1 + i)) / SEG
      if (lenis) lenis.scrollTo(y, { duration: 1.4 + 0.5 * Math.sqrt(Math.abs(i - stop)) })
      else window.scrollTo({ top: y, behavior: 'smooth' })
    },
    [lenis, stop],
  )
  const st = STOPS[stop]

  return (
    <div ref={wrapRef} className={s.wrap} data-mode={mode} style={{ ['--seg' as string]: SEG }}>
      <section ref={stageRef} className={s.stage} data-hero aria-label="Us Paar: the Hampta Pass route, camp by camp" data-mode={mode} data-ready={ready}>
        <div className={s.sky} aria-hidden="true" />
        <div className={s.giant} aria-hidden="true">
          <span className={s.word}>{'US'.split('').map((c, i) => <b key={i} style={{ ['--n' as string]: i }}>{c}</b>)}</span>{' '}
          <span className={s.word}>{'PAAR'.split('').map((c, i) => <b key={i} style={{ ['--n' as string]: i + 2 }}>{c}</b>)}</span>
        </div>

        {wide && tall ? (
          <picture className={s.poster}>
            <source media="(max-width: 899px)" type="image/avif" srcSet={srcSet(tall, 'avif')} sizes="100vw" />
            <source media="(max-width: 899px)" type="image/webp" srcSet={srcSet(tall, 'webp')} sizes="100vw" />
            <source type="image/avif" srcSet={srcSet(wide, 'avif')} sizes="100vw" />
            <source type="image/webp" srcSet={srcSet(wide, 'webp')} sizes="100vw" />
            <img src={`${wide.src}-${wide.widths[wide.widths.length - 1]}.webp`} width={wide.w} height={wide.h} alt="The mountains between Kullu and Lahaul in low afternoon light, with the Hampta Pass route drawn across them in orange" fetchPriority="high" decoding="sync" />
          </picture>
        ) : null}
        {mode === 'still' &&
          STOPS.map((x, i) =>
            IMG[`stills/stop-${i}`] && i <= seen + 1 ? (
              <div key={x.name} className={s.still} data-on={i === stop}>
                <Picture img={IMG[`stills/stop-${i}`]} alt={`The route at ${x.name}, seen from the air`} sizes="(max-width: 899px) 180vw, 100vw" placeholder="none" />
              </div>
            ) : null,
          )}
        <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />

        {STOPS.map((x, i) =>
          x.photo && IMG[x.photo] ? (
            <div key={x.name} ref={(el) => { photoRefs.current[i] = el }} className={s.photo}>
              {seen >= i - 1 ? <Picture img={IMG[x.photo]} alt={x.photoAlt ?? ''} sizes="(max-width: 899px) 220vw, 100vw" placeholder="color" /> : null}
            </div>
          ) : null,
        )}
        <div className={s.scrim} aria-hidden="true" />

        <div className={s.copy}>
          <h1 className={s.h1}>Walk up one valley.<br />Come down in another.</h1>
          <p className={s.lede}>Hampta Pass · 4,270 m · five days from Manali</p>
          <div className={s.acts}>
            <Link href="/plan/?t=hampta-pass" className={`btn btn--tent ${s.cta}`}>Plan this trek <Arrow /></Link>
            <span className={s.hint}><i aria-hidden="true" />Scroll to fly the route</span>
          </div>
        </div>

        <div className={s.hud} aria-live="off">
          <p key={`n${stop}`} className={s.camp}>{st.name}</p>
          <p className={s.alt}><span ref={altRef} className={`${s.altNum} num`}>2,860</span><span className={s.unit}>m</span></p>
          <div key={`d${stop}`} className={s.dayBox}>
            <p className={s.day}>{st.day}</p>
            <p className={s.text}>{st.text}</p>
            {stop === L && <Link href="/plan/?t=hampta-pass" className={`btn btn--tent ${s.end}`}>Plan this trek <Arrow /></Link>}
          </div>
        </div>

        <nav className={s.prof} aria-label="Camps along the route">
          <div className={s.profIn}>
            <svg className={s.profSvg} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={PROFILE_AREA} className={s.area} />
              <path d={PROFILE_LINE} className={s.ridge} vectorEffect="non-scaling-stroke" />
            </svg>
            <svg className={`${s.profSvg} ${s.walked}`} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={PROFILE_LINE} className={s.ridgeOn} vectorEffect="non-scaling-stroke" />
            </svg>
            {STOPS.map((x, i) => (
              <button key={x.name} type="button" className={s.pin} data-on={i === stop} data-done={i < stop} data-edge={i === 0 ? 'l' : i === L ? 'r' : undefined} style={{ left: `${CAMP_X[i] * 100}%`, ['--cy' as string]: CAMP_Y[i] }} onClick={() => go(i)} aria-current={i === stop ? 'step' : undefined} aria-label={`Fly to ${x.name}, ${groupIN(x.alt)} metres`}>
                <i aria-hidden="true" />
                <span aria-hidden="true">{x.name}</span>
              </button>
            ))}
            <div className={s.walker} aria-hidden="true"><b><span ref={walkRef} className="num">2,860</span> m</b></div>
          </div>
        </nav>
      </section>
    </div>
  )
}
