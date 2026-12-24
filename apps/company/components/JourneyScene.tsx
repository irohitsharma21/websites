'use client'
import { useEffect, useRef, useState } from 'react'
import { points, route } from '@/content/network'
import { journey } from '@/content/site'
import { drawNight, pathLengths, pointAt } from '@/lib/nightmap'
import s from './JourneyScene.module.css'

const TRIP = route('ludhiana', 'kanpur')!
const smooth = (x: number) => x * x * (3 - 2 * x)

/** A pinned scene: the page scroll is the timeline, the camera rides with one consignment. */
export default function JourneyScene() {
  const wrap = useRef<HTMLElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const kmRef = useRef<HTMLSpanElement | null>(null)
  const barRef = useRef<HTMLSpanElement | null>(null)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const el = wrap.current!
    const canvas = canvasRef.current!
    const pin = canvas.parentElement!
    let bar = 0
    const ctx = canvas.getContext('2d')
    if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const coarse = window.matchMedia('(pointer: coarse)').matches
    const font = getComputedStyle(canvas).fontFamily
    const path = TRIP.path
    const acc = pathLengths(path)
    const fFar = acc[path.indexOf('faridabad')] / acc[acc.length - 1]
    const start = performance.now()
    const cam = { cx: points.ludhiana[0], cy: points.ludhiana[1], k: 2.4 }
    let raf = 0
    let visible = false
    let w = 0
    let h = 0
    let dpr = 1
    let last = -1

    function size() {
      w = canvas.clientWidth
      h = canvas.clientHeight
      bar = parseFloat(getComputedStyle(pin).top) || 0
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    function frame(now: number) {
      raf = 0
      const rect = el.getBoundingClientRect()
      const p = Math.max(0, Math.min(1, (bar - rect.top) / Math.max(1, rect.height - h)))
      const f = p < 0.1 ? 0 : p < 0.46 ? smooth((p - 0.1) / 0.36) * fFar : p < 0.56 ? fFar : p < 0.9 ? fFar + smooth((p - 0.56) / 0.34) * (1 - fFar) : 1
      const st = p < 0.08 ? 0 : p < 0.44 ? 1 : p < 0.86 ? 2 : p < 0.95 ? 3 : 4
      if (st !== last) {
        last = st
        setStep(st)
      }
      if (kmRef.current) kmRef.current.textContent = String(Math.round(f * TRIP.km))
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      const pos = pointAt(path, acc, f)
      const wide = w >= 900
      const k = wide ? Math.max(2.1, h / 340) : h / 430
      const tx = wide ? pos[0] - (w * 0.14) / k : pos[0]
      const ty = wide ? pos[1] + (h * 0.02) / k : pos[1] + (h * 0.17) / k
      cam.k = k
      cam.cx += (tx - cam.cx) * 0.12
      cam.cy += (ty - cam.cy) * 0.12
      drawNight({
        ctx: ctx!,
        w,
        h,
        dpr,
        view: cam,
        t: (now - start) / 1000,
        intro: 1,
        route: path,
        lit: f,
        head: f,
        from: 'ludhiana',
        to: 'kanpur',
        labels: 'all',
        font,
        labelPx: wide ? 15 : 13,
        // names stay whole: they fade before they reach an edge or the words beside the map
        keep: wide ? { l: w * 0.5, t: 26, r: w - 14, b: h - 128 } : { l: 10, t: 128, r: w - 10, b: h - 300 },
        movers: true,
      })
      if (visible && !document.hidden) raf = requestAnimationFrame(frame)
    }
    size()
    const ro = new ResizeObserver(() => {
      size()
      if (!raf) raf = requestAnimationFrame(frame)
    })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(frame)
    })
    io.observe(el)
    const onVis = () => {
      if (!document.hidden && visible && !raf) raf = requestAnimationFrame(frame)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section className={s.scene} ref={wrap} aria-labelledby="h-journey">
      <div className={s.pin}>
        <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
        <div className={s.shade} aria-hidden="true" />
        <div className={s.top}>
          <h2 id="h-journey">One part load, Ludhiana to Kanpur</h2>
          <p className={s.km} aria-hidden="true">
            <span ref={kmRef}>0</span>
            <small>of {TRIP.km} km</small>
          </p>
        </div>
        <ol className={s.steps}>
          {journey.steps.map((st, i) => (
            <li key={st.time} className={i === step ? s.on : undefined} aria-current={i === step ? 'step' : undefined}>
              <p className={s.time}>{st.time}</p>
              <p className={s.place}>{st.place}</p>
              <p className={s.what}>{st.text}</p>
            </li>
          ))}
        </ol>
        <div className={s.rail} aria-hidden="true">
          <span ref={barRef} />
        </div>
      </div>
    </section>
  )
}
