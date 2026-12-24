'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { DAYS, daysBetween, fromIso, isoOf, longDate, monShort, startOfDay, upcoming } from '@/lib/calendar'
import { Arrow } from './Shell'
import s from './DueNext.module.css'

/** The next statutory dates, counted from the visitor's own today. `asOn` is the build date, used until the page wakes up. */
export function DueNext({ asOn }: { asOn: string }) {
  const [today, setToday] = useState(() => fromIso(asOn))
  useEffect(() => {
    const now = startOfDay(new Date())
    if (isoOf(now) !== asOn) setToday(now)
  }, [asOn])
  const rows = useMemo(() => upcoming(today, 4).slice(0, 5), [today])
  return (
    <section className={s.sheet} aria-label="Due next">
      <table className={s.table}>
        <caption>
          <span className={s.capTitle}>Due next</span>
          <span className={s.capDate}>as on {longDate(today)}</span>
        </caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Particulars</th>
            <th scope="col" className={s.days}>
              Days left
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => {
            const n = daysBetween(today, d.date)
            return (
              <tr key={d.rule.id + d.iso}>
                <td className={s.date}>
                  <span className={s.dd}>{String(d.date.getDate()).padStart(2, '0')}</span> {monShort(d.date.getMonth())}
                  <span className={s.dow}>{DAYS[d.date.getDay()]}</span>
                </td>
                <th scope="row" className={s.what}>
                  {d.rule.title}
                  <span className={s.period}>{d.period}</span>
                </th>
                <td className={s.days} data-soon={n <= 7 || undefined}>
                  {n === 0 ? 'Today' : n}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <Link href="/calendar/" className={s.more}>
        <span>The whole year, filtered for you</span>
        <Arrow />
      </Link>
    </section>
  )
}
