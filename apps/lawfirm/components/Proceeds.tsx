'use client'
import { useEffect, useRef } from 'react'
import p from './proceeds.module.css'

export interface DeskStop {
  desk: string
  word: string
  line: string
  stamp: string
}

/** A pinned scene: the same file is carried across four desks and is stamped at each.
    Without scripting, or with reduced motion, the four desks simply stand one under another. */
export function Proceeds({ stops }: { stops: DeskStop[] }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.live = '1'
    let raf = 0
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const run = r.height - window.innerHeight
      const t = Math.min(1, Math.max(0, -r.top / run))
      // each desk holds still for a full quarter of the scroll; the change itself is a short CSS transition
      const last = stops.length - 1
      const at = Math.min(last, Math.floor(t * stops.length))
      el.style.setProperty('--p', (at / last).toFixed(4))
      const near = r.top < window.innerHeight * 0.45
      el.dataset.step = String(near ? at + 1 : 0)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [stops.length])

  return (
    <div ref={ref} className={p.run} data-step="4">
      <div className={p.pin}>
        <ol className={p.track}>
          {stops.map((s) => (
            <li key={s.desk} className={p.desk}>
              <span className={p.word} data-word={s.word} aria-hidden="true" />
              <div className={p.text}>
                <h3 className={p.deskName}>{s.desk}</h3>
                <p className={p.deskLine}>{s.line}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className={p.fileWrap} aria-hidden="true">
          <div className={p.file}>
            <span className={p.punch} />
            <span className={p.label}>
              <span>Raizada Kidwai &amp; Bhalla</span>
              <b>Your matter</b>
            </span>
            <span className={p.tape} />
            {stops.map((s, i) => (
              <span key={s.stamp} className={p.stamp} data-n={i + 1}>
                {s.stamp}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
