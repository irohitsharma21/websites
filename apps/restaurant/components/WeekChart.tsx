'use client'
// The opening hours drawn as a week: one column a day, noon at the top, midnight at the bottom. Marks today and now.
import { useEffect, useState } from 'react'
import { CLOSED_DAY, services } from '@/content/site'
import { clock, nowIST, statusLine, type Now } from '@/lib/time'
import s from './Rest.module.css'

const FROM = 12 * 60, TO = 24 * 60
const at = (m: number) => `${(((m - FROM) / (TO - FROM)) * 100).toFixed(2)}%`
const DAYS: [number, string][] = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']]
const MARKS = [750, 930, 1140, 1410]
const short = (m: number) => clock(m).replace(':00', '').replace(/ (am|pm)/, '')

export function StatusNow() {
  const [t, setT] = useState('')
  useEffect(() => setT(statusLine(nowIST()).text), [])
  return <p className={s.nowLine}>{t || 'Dinner from 7:00 pm, Tuesday to Sunday'}</p>
}

export function WeekChart() {
  const [now, setNow] = useState<Now | null>(null)
  useEffect(() => {
    setNow(nowIST())
    const id = window.setInterval(() => setNow(nowIST()), 60000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className={s.chart} role="img" aria-label="The week as a chart: dinner every evening except Monday, lunch on Saturday and Sunday. The times are listed beside it.">
      <div className={s.track}>
        {MARKS.map((m) => <span key={m} className={`${s.hourMark} tnum`} style={{ top: at(m) }}>{short(m)}</span>)}
      </div>
      {DAYS.map(([d, name]) => (
        <div key={d} className={`${s.track} ${s.day}`} data-today={now?.day === d}>
          {d === CLOSED_DAY && <span className={s.shut}>Closed, the brass is polished</span>}
          {services.filter((x) => x.days.includes(d)).map((x) => (
            <span key={x.id} className={s.bar} data-lunch={x.id === 'lunch'} style={{ top: at(x.open), height: `${(((x.close - x.open) / (TO - FROM)) * 100).toFixed(2)}%` }} />
          ))}
          {now?.day === d && now.minutes > FROM && <span className={s.nowMark} style={{ top: at(now.minutes) }} />}
        </div>
      ))}
      <div className={`${s.lines}`} style={{ height: 'clamp(300px, 40vw, 520px)' }}>{MARKS.map((m) => <i key={m} style={{ top: at(m) }} />)}</div>
      <span />
      {DAYS.map(([d, name]) => <span key={d} className={s.dayName} data-today={now?.day === d}>{name}</span>)}
    </div>
  )
}
