'use client'
import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Gives a scene depth. Writes three numbers to CSS variables on its element and lets the layers' own CSS decide
 * how far each one moves: --px / --py (pointer, -0.5…0.5, eased) and --sy (how far the scene has scrolled, 0…1).
 * Stops completely when the scene is off screen, and never starts when motion is reduced.
 */
export function Depth({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let visible = true
    const tick = () => {
      x += (tx - x) * 0.07
      y += (ty - y) * 0.07
      el.style.setProperty('--px', x.toFixed(4))
      el.style.setProperty('--py', y.toFixed(4))
      raf = Math.abs(tx - x) > 0.0008 || Math.abs(ty - y) > 0.0008 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick)
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      tx = e.clientX / window.innerWidth - 0.5
      ty = e.clientY / window.innerHeight - 0.5
      kick()
    }
    // On phones the scene leans with the device, where the browser offers it without asking.
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return
      tx = Math.max(-0.5, Math.min(0.5, e.gamma / 50))
      ty = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60))
      kick()
    }
    const onScroll = () => {
      if (!visible) return
      const h = el.offsetHeight || 1
      el.style.setProperty('--sy', Math.min(1, Math.max(0, window.scrollY / h)).toFixed(4))
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) el.removeAttribute('data-off')
      else el.setAttribute('data-off', '')
    })
    io.observe(el)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('deviceorientation', onTilt, { passive: true })
    onScroll()
    return () => {
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('deviceorientation', onTilt)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

/** A section that knows when it has first been seen, so its drawing can wait for you (windows lighting, say). */
export function WhenSeen({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.setAttribute('data-seen', 'no')
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.setAttribute('data-seen', 'yes')
          io.disconnect()
        }
      },
      { threshold: 0.45 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  )
}
