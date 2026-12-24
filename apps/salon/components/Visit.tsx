'use client'

import { useEffect, useRef, useState } from 'react'
import { useQuality } from '@rohit/kit/quality'
import { usePrefersReducedMotion } from '@rohit/kit/reduced-motion'
import { business } from '@/content/salon'
import type { WeekHair } from '@/lib/week'
import s from './Visit.module.css'

const WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const SHUT = 1

/** Day (Monday = 0) and minute at the salon, whatever the visitor's own clock says. */
function atSalon(): { day: number; min: number } {
  const d = new Date(Date.now() + 330 * 60000)
  return { day: (d.getUTCDay() + 6) % 7, min: d.getUTCHours() * 60 + d.getUTCMinutes() }
}
function status({ day, min }: { day: number; min: number }): string {
  if (day !== SHUT && min >= 600 && min < 1200) return 'Open now, until 8\u00a0pm.'
  if (day !== SHUT && min < 600) return 'Shut just now. We open at 10\u00a0am today.'
  const next = (day + 1) % 7 === SHUT ? (day + 2) % 7 : (day + 1) % 7
  return `Shut just now. We open at 10\u00a0am ${next === (day + 1) % 7 ? 'tomorrow' : `on ${WEEK[next]}`}.`
}

export default function Visit() {
  const quality = useQuality()
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLCanvasElement>(null)
  const [now, setNow] = useState<{ day: number; min: number } | null>(null)

  useEffect(() => {
    setNow(atSalon())
    const id = window.setInterval(() => setNow(atSalon()), 60000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const c = ref.current
    if (!quality || !c) return
    let hair: WeekHair | null = null
    let off = false
    // drawn only when the visitor is nearly there
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        import('@/lib/week').then(({ WeekHair, stillWeek }) => {
          if (off) return
          const wide = c.clientWidth > 800
          try {
            hair = new WeekHair(c, {
              dpr: Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : quality === 'mid' ? 1.75 : 1.25),
              animate: !reduced,
              strands: Math.round((wide ? 620 : 300) * (quality === 'high' ? 1 : quality === 'mid' ? 0.7 : 0.4)),
              segs: quality === 'low' ? 20 : 30,
              shut: SHUT,
              today: atSalon().day,
            })
          } catch {
            stillWeek(c, SHUT)
          }
        })
      },
      { rootMargin: '60% 0px' },
    )
    io.observe(c)
    return () => {
      off = true
      io.disconnect()
      hair?.destroy()
    }
  }, [quality, reduced])

  return (
    <section className={s.visit} id="visit" aria-labelledby="visit-h">
      <div className={s.top}>
        <h2 id="visit-h">Come by.</h2>
        <div className={s.text}>
          <p className={s.now} data-ready={now ? true : undefined}>
            {now ? status(now) : `${business.hours}.`}
          </p>
          <p className={s.addr}>
            {business.address}
            <br />
            Desk <span>{business.phone}</span>
          </p>
          <p>Six cars fit in the lane beside us. Pay at the desk by card, UPI or cash. Running late? Call, and we hold the chair for fifteen minutes.</p>
        </div>
      </div>
      <div className={s.rail}>
        <canvas ref={ref} className={s.hair} aria-hidden="true" />
        <div className={s.clips} aria-hidden="true">
          {WEEK.map((d) => (
            <i key={d} />
          ))}
        </div>
        <table className={s.hours}>
          <caption>Opening hours. The last appointment starts at 7:30 pm.</caption>
          <tbody>
            {WEEK.map((d, i) => (
              <tr key={d} data-shut={i === SHUT || undefined} data-today={now?.day === i || undefined}>
                <th scope="row">
                  <abbr title={d}>{d.slice(0, 3)}</abbr>
                  <span>{d}</span>
                </th>
                <td>
                  {i === SHUT ? (
                    'Closed'
                  ) : (
                    <>
                      10 am<i> – </i>8 pm
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
