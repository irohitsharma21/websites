'use client'
import { useEffect, useRef, type ElementType, type ReactNode } from 'react'

type Kind = 'drop' | 'stretch' | 'slam'
// Keyframes sampled from a damped spring, so the compositor can run them without the main thread.
function spring(kind: Kind): Keyframe[] {
  const out: Keyframe[] = []
  const N = 28
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const ring = Math.exp(-5.2 * t) * Math.cos(15 * t) // 1 → 0, overshooting
    if (kind === 'drop') {
      const fall = Math.max(0, 1 - (t / 0.22) ** 2) // free fall for the first 22%
      const hit = t < 0.22 ? 0 : Math.exp(-6 * (t - 0.22)) * Math.sin(17 * (t - 0.22))
      out.push({ offset: t, opacity: Math.min(1, t * 9), transform: `translateY(${(-0.42 * fall).toFixed(4)}em) scale(${(1 + 0.05 * hit).toFixed(4)},${(1 - 0.16 * hit).toFixed(4)})` })
    } else if (kind === 'slam') {
      // A heavy block: falls from well above, hits, squashes once, and is still.
      const fall = Math.max(0, 1 - (t / 0.3) ** 2)
      const hit = t < 0.3 ? 0 : Math.exp(-7 * (t - 0.3)) * Math.sin(19 * (t - 0.3))
      out.push({ offset: t, opacity: Math.min(1, t * 12), transform: `translateY(${(-110 * fall).toFixed(2)}px) scale(${(1 + 0.035 * hit).toFixed(4)},${(1 - 0.11 * hit).toFixed(4)})` })
    } else {
      out.push({ offset: t, opacity: Math.min(1, t * 9), transform: `scaleX(${(1 - 0.34 * ring).toFixed(4)})` })
    }
  }
  return out
}

/** Makes its content arrive like something heavy: it drops, squashes and settles, once. */
export default function Land({ as = 'div', kind = 'drop', delay = 0, className, children }: { as?: ElementType; kind?: Kind; delay?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const Tag = as
  useEffect(() => {
    const el = ref.current
    if (!el || typeof el.animate !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return // already on screen: leave it alone
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        el.animate(spring(kind), { duration: kind === 'drop' ? 950 : kind === 'slam' ? 720 : 800, delay, easing: 'linear', fill: 'backwards' })
      },
      { rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [kind, delay])
  return (
    <Tag ref={ref} className={className} style={{ transformOrigin: kind === 'drop' ? '0 100%' : kind === 'slam' ? '50% 100%' : '0 50%' }}>
      {children}
    </Tag>
  )
}
