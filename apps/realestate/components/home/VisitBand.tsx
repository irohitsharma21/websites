'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { project } from '@/content/project'
import s from './visit-band.module.css'

const COLS = 36
const ROWS = 4
/** Fixed scatter, so server and browser draw the same windows. */
const PANES = Array.from({ length: COLS * ROWS }, (_, i) => {
  const n = (i * 73 + ((i * i) % 31) * 17) % 101
  return { x: (i % COLS) * 40 + 3, y: Math.floor(i / COLS) * 52 + 6, lit: n < 46, delay: (n * 53) % 2400 }
})

export default function VisitBand() {
  const ref = useRef<HTMLElement>(null)
  const [dark, setDark] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < innerHeight * 0.6) return
    setDark(true)
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        setDark(false)
        io.disconnect()
      },
      { threshold: 0.45 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} className={s.band} data-dark={dark || undefined} aria-labelledby="visit-title">
      <div className={`wrap ${s.body}`}>
        <h2 id="visit-title" className={s.title}>
          Come and see it at dusk.
        </h2>
        <div className={s.row}>
          <p className={s.hours}>
            Open {project.gallery.days.toLowerCase()}, {project.gallery.hours}
            <span>{project.locality}</span>
          </p>
          <div className={s.act}>
            <Link href="/visit/" className="btn btn--lamp">
              Book a visit
            </Link>
            <p>The visit form is a demo. Nothing is sent.</p>
          </div>
        </div>
      </div>
      <svg className={s.windows} viewBox="0 0 1440 214" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <rect className={s.slab} width="1440" height="214" />
        {PANES.map((p, i) => (
          <rect
            key={i}
            className={p.lit ? s.lit : s.pane}
            x={p.x}
            y={p.y}
            width="34"
            height="42"
            style={p.lit ? { transitionDelay: `${p.delay}ms` } : undefined}
          />
        ))}
      </svg>
    </section>
  )
}
