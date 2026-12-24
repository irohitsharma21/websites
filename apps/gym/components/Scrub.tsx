'use client'
import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from 'react'

/**
 * Ties its content to the scroll: --p runs from 0 (the top edge has just come in at the bottom of the screen)
 * to 1 (it has reached `to`, a fraction of the screen height). Without JavaScript or with reduced motion --p stays 1,
 * which is the finished picture.
 */
export default function Scrub({ as = 'div', to = 0.5, className, style, children, ...rest }: { as?: ElementType; to?: number; className?: string; style?: CSSProperties; children?: ReactNode; 'data-m'?: string }) {
  const ref = useRef<HTMLElement>(null)
  const Tag = as
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let p = -1
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const goal = Math.max(0, Math.min(1, (vh - el.getBoundingClientRect().top) / (vh * (1 - to))))
      p = p < 0 ? goal : p + (goal - p) * 0.22 // a little inertia: these things are heavy
      if (Math.abs(goal - p) < 0.002) p = goal
      else raf = requestAnimationFrame(update)
      el.style.setProperty('--p', p.toFixed(4))
    }
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          window.addEventListener('scroll', ask, { passive: true })
          ask()
        } else window.removeEventListener('scroll', ask)
      },
      { rootMargin: '20% 0px 20% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', ask)
      cancelAnimationFrame(raf)
    }
  }, [to])
  return (
    <Tag ref={ref} className={className} style={{ '--p': 1, ...style } as CSSProperties} {...rest}>
      {children}
    </Tag>
  )
}
