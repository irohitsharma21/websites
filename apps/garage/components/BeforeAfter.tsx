'use client'
// One wheel, one camera, rendered twice: a year of brake dust, and after detailing. Drag to wipe it clean.
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import s from './BeforeAfter.module.css'

export function BeforeAfter() {
  const root = useRef<HTMLDivElement>(null)
  const [x, setX] = useState(62)
  const touched = useRef(false)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    // the first time it comes into view, the cloth makes one pass so the idea is clear without a label
    let raf = 0
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const run = (now: number) => {
          if (touched.current) return
          const t = Math.min(1, (now - t0) / 1700)
          const e = 1 - Math.pow(1 - t, 3)
          setX(92 - e * 50 + Math.sin(t * Math.PI) * 8)
          if (t < 1) raf = requestAnimationFrame(run)
        }
        raf = requestAnimationFrame(run)
      },
      { threshold: 0.45 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={root} className={s.wrap} style={{ ['--x' as string]: `${x}%` }}>
      <img className={s.img} src="/img/detail/after-720.webp" srcSet="/img/detail/after-720.webp 720w, /img/detail/after-1200.webp 1200w" sizes="(min-width: 1000px) 60vw, 100vw" width={1200} height={960} alt="The wheel after detailing: bright alloy spokes, a clean yellow caliper and a dressed black tyre" loading="lazy" decoding="async" />
      <img className={`${s.img} ${s.before}`} src="/img/detail/before-720.webp" srcSet="/img/detail/before-720.webp 720w, /img/detail/before-1200.webp 1200w" sizes="(min-width: 1000px) 60vw, 100vw" width={1200} height={960} alt="The same wheel before: brown with a year of brake dust" loading="lazy" decoding="async" />
      <span className={s.tagBefore} aria-hidden>
        A year of brake dust
      </span>
      <span className={s.tagAfter} aria-hidden>
        After
      </span>
      <span className={s.bar} aria-hidden>
        <span className={s.grip} />
      </span>
      <input
        className={s.range}
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(x)}
        aria-label="Wipe the wheel clean: drag left for after, right for before"
        onChange={(e) => {
          touched.current = true
          setX(Number(e.target.value))
        }}
      />
    </div>
  )
}
