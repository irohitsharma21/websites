'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import Arrow from '@/components/Arrow'
import Land from '@/components/Land'
import { DAY_NAMES, classes, clock, coachName, nowNext, nowParts, sessions, type Session } from '@/content/gym'
import s from './Today.module.css'

/** Today's classes from the visitor's own clock, as heavy blocks, with what is on now and what is next. */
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
        {now ? `${DAY_NAMES[day]}, ${now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : 'Monday'}
      </p>
      <ol className={s.grid}>
        {list.map((x, i) => {
          const st = state(x)
          return (
            <li key={x.id}>
              <Land kind="slam" delay={i * 70} className={s.block}>
                <Link href={`/trial/?s=${x.id}`} className={s.a} data-state={st}>
                  <span className={`${s.time} num`}>{clock(x.start)}</span>
                  <strong className={s.name}>{classes[x.cls].name}</strong>
                  <span className={s.meta}>
                    {coachName(x.coach).split(' ')[0]} · {classes[x.cls].level} · {`${x.mins}\u00a0min`}
                  </span>
                  {st && <span className={s.tag}>{st === 'now' ? 'On now' : st === 'next' ? 'Next' : 'Done'}</span>}
                </Link>
              </Land>
            </li>
          )
        })}
      </ol>
      <Link href="/timetable/" className={`btn chalk ${s.more}`}>
        The whole week <Arrow />
      </Link>
    </div>
  )
}
