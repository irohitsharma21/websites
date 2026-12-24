'use client'
import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Something hung from a peg. Scrolling jerks it, a mouse brushing past pushes it, and it swings to a stop
 * like a real pendulum. It turns about `y` (a CSS length or % from its own top).
 */
export default function Hang({ className, y = '4%', swing = 1, children }: { className?: string; y?: string; swing?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let a = 0
    let v = 0
    let raf = 0
    let last = 0
    let sy = window.scrollY
    let mx = 0
    let on = false
    const w2 = 26 + swing * 6
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000)
      last = now
      v += (-w2 * a - 1.5 * v) * dt
      a += v * dt
      el.style.transform = `rotate(${a.toFixed(3)}deg)`
      if (Math.abs(a) > 0.02 || Math.abs(v) > 0.05) raf = requestAnimationFrame(frame)
      else raf = 0
    }
    const push = (k: number) => {
      v = Math.max(-46, Math.min(46, v + k))
      if (!raf && on) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    }
    const onScroll = () => {
      const d = window.scrollY - sy
      sy = window.scrollY
      push(Math.max(-7, Math.min(7, d * 0.09)) * swing)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') push(Math.max(-9, Math.min(9, (e.clientX - mx) * -0.35)))
      mx = e.clientX
    }
    const onEnter = (e: PointerEvent) => (mx = e.clientX)
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      sy = window.scrollY
      if (on) window.addEventListener('scroll', onScroll, { passive: true })
      else {
        window.removeEventListener('scroll', onScroll)
        cancelAnimationFrame(raf)
        raf = 0
      }
    })
    io.observe(el)
    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
    }
  }, [swing])
  return (
    <div ref={ref} className={className} style={{ transformOrigin: `50% ${y}`, willChange: 'transform' }}>
      {children}
    </div>
  )
}
