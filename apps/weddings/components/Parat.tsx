'use client'
import { useEffect, useRef, type CSSProperties } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { BOWL, RING_INNER, RING_LEAF, RING_OUTER } from '@/lib/parat'
import { useSeen } from './motion'
import p from './parat.module.css'

const RINGS = [
  { img: RING_OUTER, k: 0.05, spin: '150s' },
  { img: RING_LEAF, k: -0.085, spin: '-110s' },
  { img: RING_INNER, k: 0.12, spin: '90s' },
]

/** A brass parat of ubtan ringed with flowers. The rings open one after another and turn with the scroll. */
export function Parat({ className = '' }: { className?: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>('0px 0px -12% 0px')
  const rings = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    if (prefersReducedMotion()) return
    let raf = 0
    const draw = () => {
      raf = 0
      const r = ref.current?.getBoundingClientRect()
      if (!r || r.bottom < -200 || r.top > window.innerHeight + 200) return
      rings.current.forEach((el, i) => {
        if (el) el.style.transform = `rotate(${(window.scrollY * RINGS[i].k).toFixed(2)}deg)`
      })
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(draw)
    }
    window.addEventListener('scroll', on, { passive: true })
    on()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
    }
  }, [ref])
  return (
    <div ref={ref} className={`${p.parat} ${className}`} data-in={seen || undefined} aria-hidden="true">
      <div className={p.shade} />
      <div className={p.brass} />
      <div className={p.floor} />
      {RINGS.map((r, i) => (
        <div key={i} className={p.open} style={{ '--i': i } as CSSProperties}>
          <div className={p.turn} ref={(el) => void (rings.current[i] = el)}>
            <i style={{ backgroundImage: r.img, animationDuration: r.spin.replace('-', ''), animationDirection: r.spin[0] === '-' ? 'reverse' : 'normal' }} />
          </div>
        </div>
      ))}
      <div className={p.open} style={{ '--i': 3 } as CSSProperties}>
        <div className={p.bowl} style={{ backgroundImage: BOWL }} />
      </div>
    </div>
  )
}
