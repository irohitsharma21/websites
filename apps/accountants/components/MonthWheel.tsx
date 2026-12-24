'use client'
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { month } from '@/content/firm'
import { onScrollThrough } from '@/lib/scroll'
import { Odometer } from './Odometer'
import s from './MonthWheel.module.css'

const STEP = 360 / 31
const FILING = new Set(month.map((m) => m.day))

/** The month as a dial. Scrolling turns it from the 5th to the 25th; each filing snaps in and is stamped. */
export function MonthWheel() {
  const wrap = useRef<HTMLDivElement>(null)
  const dial = useRef<SVGGElement>(null)
  const [live, setLive] = useState(false)
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion() || !wrap.current) return
    setLive(true)
    const last = month.length - 1
    return onScrollThrough(wrap.current, (px, max) => {
      const f = (px / max) * last
      const a = Math.min(last, Math.floor(f))
      const t = f - a
      const e = t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2 // holds on each date, then swings to the next
      const b = Math.min(last, a + 1)
      const day = month[a].day + (month[b].day - month[a].day) * e
      if (dial.current) dial.current.style.transform = `rotate(${(-(day - 1) * STEP).toFixed(3)}deg)`
      setIdx(Math.min(last, Math.round(f)))
    })
  }, [])

  const cur = month[idx]
  return (
    <section className={s.wrap} ref={wrap} data-live={live || undefined} style={{ height: live ? `${100 + month.length * 48}svh` : undefined }} aria-labelledby="month-h">
      <div className={s.pin}>
        <div className={s.copy}>
          <h2 id="month-h" className={s.h2}>
            A month with us runs on dates.
          </h2>
          <p className={s.sub}>Send your papers by the 5th. The rest is ours, on the day the law expects it.</p>
        </div>

        <div className={s.now} aria-hidden="true">
          <p className={s.day}>
            <Odometer value={cur.day} pad={2} />
          </p>
          <div className={s.what}>
            <p className={s.whatText} key={idx}>
              {cur.text}
            </p>
            <span className={s.stamp} key={`s${idx}`} data-ours={cur.ours || undefined}>
              {cur.ours ? 'FILED' : 'RECEIVED'}
            </span>
          </div>
        </div>

        <ol className={s.list}>
          {month.map((m, i) => (
            <li key={m.day} data-on={i === idx || undefined} data-done={i < idx || undefined}>
              <span className={s.liDay}>{m.day}</span>
              <span className={s.liText}>{m.text}</span>
            </li>
          ))}
        </ol>

        <div className={s.dialBox} aria-hidden="true">
          <svg className={s.dial} viewBox="-520 -520 1040 1040" focusable="false">
            <g ref={dial} className={s.turn} style={{ transform: `rotate(${-(month[0].day - 1) * STEP}deg)` }}>
              <circle r="500" className={s.rim} />
              <circle r="372" className={s.rimIn} />
              {Array.from({ length: 31 }, (_, k) => {
                const d = k + 1
                const on = FILING.has(d)
                return (
                  <g key={d} transform={`rotate(${k * STEP})`}>
                    <path d={on ? 'M0 -500 V-436' : 'M0 -500 V-474'} className={on ? s.tickOn : s.tick} />
                    <text y="-398" className={on ? s.numOn : s.num}>
                      {d}
                    </text>
                    {on && <circle cy="-512" r="9" className={s.dot} />}
                  </g>
                )
              })}
            </g>
          </svg>
          <span className={s.needle} />
        </div>
      </div>
    </section>
  )
}
