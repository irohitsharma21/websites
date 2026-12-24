'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { detectQuality, webglInfo } from '@rohit/kit/quality'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { useLenis } from '@rohit/kit/smooth-scroll'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { groupIN } from '@rohit/kit/inr'
import images from '../../content/images.json'
import { CAMP_I, CAMP_X, CAMP_Y, E0, E1, PROFILE_AREA, PROFILE_LINE, R, RELIEF, RELIEF_LINE, STOPS, plan, routeAt, uvAt } from '../../content/hampta'
import type { FlightScene } from './scene'
import s from './Flight.module.css'

const relief = (images as unknown as Record<string, ImgEntry>)['relief']
const L = STOPS.length - 1
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const Arrow = () => (
  <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M0 6h15M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
)

export function Flight() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mapRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<SVGCircleElement>(null)
  const altRef = useRef<HTMLSpanElement>(null)
  const sceneRef = useRef<FlightScene | null>(null)
  const applyRef = useRef<() => void>(() => {})
  const [stop, setStop] = useState(0)
  const [mode, setMode] = useState<'pending' | 'gl' | 'still'>('pending')
  const [ready, setReady] = useState(false)
  const lenis = useLenis()

  useEffect(() => {
    const wrap = wrapRef.current!, stage = stageRef.current!, view = viewRef.current!, map = mapRef.current!
    const reduced = prefersReducedMotion()
    let current = -1
    const apply = () => {
      const r = wrap.getBoundingClientRect()
      const bar = parseFloat(getComputedStyle(stage).top) || 0
      const range = r.height - stage.offsetHeight
      const p = range > 0 ? clamp((bar - r.top) / range, 0, 1) : 0
      const pl = plan(p)
      sceneRef.current?.set(pl.u, pl.close)
      const alt = routeAt(pl.u, 1) * 1000
      stage.style.setProperty('--x', (routeAt(pl.u, 3) / R.totalKm).toFixed(4))
      stage.style.setProperty('--y', ((alt - E0) / (E1 - E0)).toFixed(4))
      if (altRef.current) altRef.current.textContent = groupIN(Math.round(alt / 10) * 10)
      // top-down relief (poster, and the whole show without WebGL): keep the walker centred
      const [fx, fy] = uvAt(reduced ? CAMP_I[pl.stop] : pl.u)
      const cw = view.clientWidth, ch = view.clientHeight
      const iw = Math.max(cw * (cw < 700 ? 2.3 : 1.45), ch * (RELIEF.w / RELIEF.h) * 1.3), ih = (iw * RELIEF.h) / RELIEF.w
      map.style.width = `${iw}px`
      map.style.transform = `translate3d(${clamp(cw / 2 - fx * iw, cw - iw, 0).toFixed(1)}px, ${clamp(ch * 0.52 - fy * ih, ch - ih, 0).toFixed(1)}px, 0)`
      dotRef.current?.setAttribute('cx', (fx * RELIEF.w).toFixed(1))
      dotRef.current?.setAttribute('cy', (fy * RELIEF.h).toFixed(1))
      if (pl.stop !== current) { current = pl.stop; setStop(current) }
    }
    applyRef.current = apply
    apply()
    const onResize = () => { sceneRef.current?.resize(); apply() }
    window.addEventListener('scroll', apply, { passive: true })
    window.addEventListener('resize', onResize)

    let cancelled = false
    const q = detectQuality(), gl = webglInfo()
    if (q === 'low' || !gl.supported || gl.software || reduced) setMode('still')
    else {
      setMode('gl')
      const start = () =>
        import('./scene')
          .then((m) => m.createFlight(canvasRef.current!, { high: q === 'high', onReady: () => setReady(true), onLost: () => { setReady(false); setMode('still') } }))
          .then((sc) => {
            if (cancelled) return sc.dispose()
            sceneRef.current = sc
            ;(window as unknown as { __flight?: FlightScene }).__flight = sc
            apply()
          })
          .catch(() => setMode('still'))
      const idle = window.setTimeout(start, 60)
      return () => {
        cancelled = true
        window.clearTimeout(idle)
        window.removeEventListener('scroll', apply)
        window.removeEventListener('resize', onResize)
        sceneRef.current?.dispose()
        sceneRef.current = null
      }
    }
    return () => {
      window.removeEventListener('scroll', apply)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const go = useCallback(
    (i: number) => {
      const wrap = wrapRef.current!, stage = stageRef.current!
      const bar = parseFloat(getComputedStyle(stage).top) || 0
      const y = wrap.getBoundingClientRect().top + window.scrollY - bar + ((wrap.offsetHeight - stage.offsetHeight) * i) / L
      if (lenis) lenis.scrollTo(y, { duration: 1.3 + 0.45 * Math.sqrt(Math.abs(i - stop)) })
      else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    },
    [lenis, stop],
  )

  return (
    <div ref={wrapRef} className={s.wrap} style={{ ['--legs' as string]: L }}>
      <section ref={stageRef} className={s.stage} aria-label="The Hampta Pass route, camp by camp" data-mode={mode} data-ready={ready}>
        <div ref={viewRef} className={s.view}>
          <div ref={mapRef} className={s.map}>
            <Picture img={relief} alt="Shaded relief of the mountains between Manali and Chhatru, with the Hampta Pass route drawn across them" sizes="(max-width: 700px) 230vw, 110vw" priority placeholder="color" />
            <svg className={s.mapSvg} viewBox={`0 0 ${RELIEF.w} ${RELIEF.h}`} aria-hidden="true">
              <polyline points={RELIEF_LINE} fill="none" stroke="#fff" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" opacity="0.9" />
              <polyline points={RELIEF_LINE} fill="none" stroke="#ff5a1f" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
              {CAMP_I.map((ci, i) => (
                <circle key={i} cx={R.reliefUV[ci][0] * RELIEF.w} cy={R.reliefUV[ci][1] * RELIEF.h} r="9" fill="#fff" stroke="#0f2029" strokeWidth="3.5" />
              ))}
              <circle ref={dotRef} r="13" fill="#ff5a1f" stroke="#0f2029" strokeWidth="3.5" />
            </svg>
          </div>
          <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
          <p className={s.place} aria-hidden="true">
            <span>{STOPS[stop].name}</span>
          </p>
        </div>

        <div className={s.panel}>
          <div className={s.cards}>
            {STOPS.map((st, i) => (
              <article key={st.name} className={s.card} data-on={i === stop} data-first={i === 0} aria-hidden={i !== stop}>
                {i === 0 ? (
                  <>
                    <h1 className={s.h1}>Walk up one valley. Come down in another.</h1>
                    <p className={s.lede}>
                      Hampta Pass, 4,270&nbsp;m. Five days from Manali: green Kullu on the way up, bare brown Lahaul on the way down, twelve walkers at most. This is the real ground. Scroll and fly the route, camp by camp.
                    </p>
                    <div className={s.acts}>
                      <Link href="/plan/?t=hampta-pass" className="btn btn--tent" tabIndex={stop === 0 ? 0 : -1}>Plan this trek <Arrow /></Link>
                      <span className={s.hint}><i aria-hidden="true" />Scroll to set off</span>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className={s.name}>{st.name}</h2>
                    <p className={s.alt}><span className={`${s.altNum} num`}>{groupIN(st.alt)}</span><span className={s.unit}>m</span></p>
                    <p className={s.meta}>{st.meta}</p>
                    <p className={s.text}>{st.text}</p>
                    {i === L && (
                      <Link href="/plan/?t=hampta-pass" className={`btn btn--tent ${s.end}`} tabIndex={stop === L ? 0 : -1}>Plan this trek <Arrow /></Link>
                    )}
                  </>
                )}
              </article>
            ))}
          </div>
        </div>

        <nav className={s.prof} aria-label="Camps along the route">
          <div className={s.profIn}>
            <svg className={s.profSvg} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={PROFILE_AREA} className={s.area} />
              <path d={PROFILE_LINE} className={s.ridge} vectorEffect="non-scaling-stroke" />
            </svg>
            <svg className={`${s.profSvg} ${s.walked}`} viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={PROFILE_AREA} className={s.areaOn} />
              <path d={PROFILE_LINE} className={s.ridgeOn} vectorEffect="non-scaling-stroke" />
            </svg>
            {STOPS.map((st, i) => (
              <button key={st.name} type="button" className={s.camp} data-on={i === stop} data-done={i < stop} data-edge={i === 0 ? 'l' : i === L ? 'r' : undefined} style={{ left: `${CAMP_X[i] * 100}%`, ['--cy' as string]: CAMP_Y[i] }} onClick={() => go(i)} aria-current={i === stop ? 'step' : undefined} aria-label={`${st.name}, ${groupIN(st.alt)} metres`}>
                <i aria-hidden="true" />
                <span aria-hidden="true">{st.name}</span>
              </button>
            ))}
            <div className={s.walker} aria-hidden="true">
              <b><span ref={altRef} className="num">2,860</span> m</b>
            </div>
          </div>
        </nav>
      </section>
    </div>
  )
}
