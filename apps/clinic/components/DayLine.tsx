'use client'
// Today's doctors as a line you move along: each card shows the doctor's hours on a bar of the day,
// with a needle at the present time, worked out on this device.
import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { deptById, doctors, type Doctor } from '@/content/data'
import { DEPT_LOOK } from '@/content/look'
import { dateText, dayWord, nextFree, rangeText, scheduleLines, timeText } from '@/lib/slots'
import { T, TL } from './T'
import { ArrowLeft, ArrowRight, ProblemIcon } from './Icons'
import s from './dayline.module.css'

const OPEN = 8 * 60
const CLOSE = 20 * 60
const pct = (m: number) => `${(Math.min(Math.max(m, OPEN), CLOSE) - OPEN) / (CLOSE - OPEN) * 100}%`

function Card({ doc, now }: { doc: Doctor; now: Date | null }) {
  const dept = deptById(doc.dept)!
  const look = DEPT_LOOK[doc.dept]
  const today = now ? (doc.sessions[now.getDay()] ?? []) : []
  const mins = now ? now.getHours() * 60 + now.getMinutes() : -1
  const free = now ? nextFree(doc, now) : null
  const line = scheduleLines(doc)[0]
  return (
    <li className={s.card} style={{ '--c': look.color } as CSSProperties}>
      <div className={s.top}>
        <span className={s.icon}>
          <ProblemIcon id={look.icon} />
        </span>
        <span className={s.dept}>
          <TL t={dept.name} />
        </span>
      </div>
      <h3 className={s.name}>
        <TL t={doc.name} />
      </h3>
      <p className={s.role}>
        <TL t={doc.role} />
      </p>
      <div className={s.bar} aria-hidden>
        {(now ? today : (Object.values(doc.sessions)[0] ?? [])).map(([a, b]) => (
          <span key={a} className={s.seg} style={{ left: pct(a), right: `calc(100% - ${pct(b)})` }} />
        ))}
        {mins >= OPEN && mins <= CLOSE && <span className={s.needle} style={{ left: pct(mins) }} />}
      </div>
      <div className={s.hours} aria-hidden>
        <span>8</span>
        <span>12</span>
        <span>4</span>
        <span>8</span>
      </div>
      <p className={s.when}>
        {!now ? (
          <>
            <TL t={line.days} /> · <TL t={line.time} />
          </>
        ) : today.length ? (
          <>
            <T en="Today" hi="आज" /> · <TL t={rangeText(today[0][0], today[today.length - 1][1])} />
          </>
        ) : (
          <T en="Not in today" hi="आज नहीं बैठेंगे" />
        )}
      </p>
      <p className={s.next}>
        {free && now ? (
          <>
            <T en="Next free:" hi="अगला ख़ाली समय:" /> <TL t={dayWord(free.date, now)} />, <TL t={timeText(free.time)} />
          </>
        ) : (
          <T en="See the free times" hi="ख़ाली समय देखें" />
        )}
      </p>
      <Link href={`/book/?doc=${doc.id}`} prefetch={false} className={s.go}>
        <T en="Choose a time" hi="समय चुनें" />
        <ArrowRight />
        <span className="vh">
          : <TL t={doc.name} />
        </span>
      </Link>
    </li>
  )
}

export function DayLine() {
  const [now, setNow] = useState<Date | null>(null)
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    setNow(new Date())
    const t = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(t)
  }, [])
  // the order changes once the day is known: start the line from its beginning again
  const known = now !== null
  useLayoutEffect(() => {
    if (known && list.current) list.current.scrollLeft = 0
  }, [known])
  // doctors sitting today first, in the order their day starts
  const order = now
    ? [...doctors].sort((a, b) => {
        const fa = a.sessions[now.getDay()]?.[0]?.[0] ?? 9999
        const fb = b.sessions[now.getDay()]?.[0]?.[0] ?? 9999
        return fa - fb
      })
    : doctors
  const move = (dir: number) => {
    const el = list.current
    if (!el) return
    const card = el.querySelector('li')
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 16), behavior: 'smooth' })
  }
  return (
    <section className={s.band} aria-labelledby="day-h">
      <div className={`wrap ${s.head}`}>
        <h2 id="day-h" className={s.h}>
          <T en="Who is in today" hi="आज कौन बैठे हैं" />
          {now && (
            <span className={s.date}>
              <TL t={dateText(now)} />
            </span>
          )}
        </h2>
        <div className={s.arrows}>
          <button type="button" onClick={() => move(-1)} className={s.arrow}>
            <ArrowLeft />
            <span className="vh">
              <T en="Earlier doctors" hi="पिछले डॉक्टर" />
            </span>
          </button>
          <button type="button" onClick={() => move(1)} className={s.arrow}>
            <ArrowRight />
            <span className="vh">
              <T en="More doctors" hi="और डॉक्टर" />
            </span>
          </button>
        </div>
      </div>
      <ul className={s.line} ref={list} tabIndex={-1}>
        {order.map((d) => (
          <Card key={d.id} doc={d} now={now} />
        ))}
      </ul>
    </section>
  )
}
