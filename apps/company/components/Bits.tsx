'use client'
import { useEffect, useRef, useState } from 'react'
import { drawNight, fitView } from '@/lib/nightmap'
import { route } from '@/content/network'

/** A muted loop that only downloads and plays while its slot is on screen. */
export function LoopVideo({ name, watch, className }: { name: string; watch: string; className?: string }) {
  const ref = useRef<HTMLVideoElement | null>(null)
  useEffect(() => {
    const v = ref.current
    const slot = document.getElementById(watch)
    if (!v || !slot || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { rootMargin: '10% 0px' },
    )
    io.observe(slot)
    return () => io.disconnect()
  }, [watch])
  return (
    <video ref={ref} className={className} muted loop playsInline preload="none" poster={`/media/${name}.jpg`} aria-hidden="true" tabIndex={-1} width={1280} height={720}>
      <source src={`/media/${name}.webm`} type="video/webm" />
      <source src={`/media/${name}.mp4`} type="video/mp4" />
    </video>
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
