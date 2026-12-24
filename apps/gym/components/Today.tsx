'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { DAY_NAMES, classes, clock, coachName, nowNext, nowParts, sessions, type Session } from '@/content/gym'
import s from './Today.module.css'

/** Today's classes from the visitor's own clock, with what is on now and what is next. */
export default function Today() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const id = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(id)
  }, [])
  const day = now ? nowParts(now).day : 0
  const mins = now ? nowParts(now).mins : -1
  const list: Session[] = sessions.filter((x) => x.day === day)
  const nn = now ? nowNext(now) : null
  const state = (x: Session) => (nn?.now?.id === x.id ? 'now' : nn?.next?.id === x.id ? 'next' : now && x.start + x.mins <= mins ? 'done' : '')
  return (
    <div className={s.box}>
      <p className={s.day} aria-live="polite">
        {now ? `${DAY_NAMES[day]}, ${now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : 'This week starts with Monday'}
      </p>
      <ol className={s.list}>
        {list.map((x) => {
          const st = state(x)
          return (
            <li key={x.id} className={s.row} data-state={st}>
              <span className={`${s.time} num`}>{clock(x.start)}</span>
              <span className={s.what}>
                <strong>{classes[x.cls].name}</strong>
                <span>
                  {coachName(x.coach).split(' ')[0]} · {classes[x.cls].level} · {x.mins} min
                </span>
              </span>
              <span className={s.tag}>{st === 'now' ? 'On now' : st === 'next' ? 'Next' : st === 'done' ? 'Done' : ''}</span>
            </li>
          )
        })}
      </ol>
      <Link href="/timetable/" className="link tap">See the whole week</Link>
    </div>
  )
}
