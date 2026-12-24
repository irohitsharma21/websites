'use client'
import { useEffect, useRef, useState } from 'react'
import { drawNight, fitView } from '@/lib/nightmap'
import { route } from '@/content/network'

type FrameVideo = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }

/**
 * A muted loop that only downloads and plays while its slot is on screen. The frames are painted on a canvas:
 * a 24 fps <video> on the page makes Chrome drop the whole page to 30 fps, scrolling included.
 */
export function LoopVideo({ name, watch, className, warm = false }: { name: string; watch: string; className?: string; warm?: boolean }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const c = ref.current
    const slot = document.getElementById(watch)
    const ctx = c?.getContext('2d', { alpha: false })
    if (!c || !slot || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let v: FrameVideo | null = null
    let on = false
    let warming = false
    let queued = false
    const next = () => {
      if (queued || !v) return
      queued = true
      if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(paint)
      else window.setTimeout(paint, 42)
    }
    const paint = () => {
      queued = false
      if (!v || (!on && !warming)) return
      if (v.readyState >= 2) {
        ctx.drawImage(v, 0, 0, c.width, c.height)
        c.dataset.on = 'true'
        if (warming) {
          warming = false
          if (!on) return v.pause()
        }
      }
      next()
    }
    const start = () => {
      if (!v) {
        v = document.createElement('video')
        v.muted = v.loop = v.playsInline = true
        v.src = `/media/${name}.${v.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4'}`
      }
      v.play().catch(() => {})
      next()
    }
    const io = new IntersectionObserver(
      ([e]) => {
        on = e.isIntersecting
        if (on) start()
        else if (!warming) v?.pause()
      },
      { rootMargin: '10% 0px' },
    )
    io.observe(slot)
    // The browser's very first film frame costs it up to half a second. Spend that while the page rests after
    // loading, not in the middle of a scroll. Wide screens only: a phone does not need it and should not pay the data.
    let id = 0
    if (warm && window.matchMedia('(min-width: 760px)').matches) {
      let y = window.scrollY
      const rest = () => {
        if (v) return
        if (y !== window.scrollY) {
          y = window.scrollY
          id = window.setTimeout(rest, 300)
          return
        }
        warming = true
        start()
      }
      id = window.setTimeout(rest, 2200) // after the map has lit up
    }
    return () => {
      window.clearTimeout(id)
      io.disconnect()
      v?.pause()
      v?.removeAttribute('src')
      v = null
    }
  }, [name, watch, warm])
  return (
    <div className={className} aria-hidden="true">
      <picture>
        <source srcSet={`/media/${name}.avif`} type="image/avif" />
        <img src={`/media/${name}.jpg`} alt="" width={1280} height={720} loading="lazy" decoding="async" />
      </picture>
      <canvas ref={ref} width={1280} height={720} />
    </div>
  )
}

/** Counts up once, when it first comes on screen. */
export function CountUp({ to, ms = 1400 }: { to: number; ms?: number }) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const [v, setV] = useState(to)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let done = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || done) return
        done = true
        const t0 = performance.now()
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / ms)
          setV(Math.round(to * (1 - Math.pow(1 - p, 4))))
          if (p < 1) raf = requestAnimationFrame(tick)
        }
        setV(0)
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [to, ms])
  return <span ref={ref}>{v}</span>
}

/** One still frame of the night network, for the share image. */
export function NightStill({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const c = ref.current!
    const draw = () => {
      const w = c.clientWidth
      const h = c.clientHeight
      c.width = w * 2
      c.height = h * 2
      const ctx = c.getContext('2d')!
      const path = route('faridabad', 'kanpur')!.path
      drawNight({ ctx, w, h, dpr: 2, view: fitView({ x: w * 0.36, y: 10, w: w * 0.64, h: h - 20 }, w, h), t: 7.3, intro: 1, route: path, lit: 1, head: 0.62, from: 'faridabad', to: 'kanpur', labels: 'all', font: getComputedStyle(c).fontFamily, labelPx: 15, movers: true })
    }
    draw()
    document.fonts.ready.then(draw)
  }, [])
  return <canvas ref={ref} className={className} />
}
