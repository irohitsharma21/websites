'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { DAYS, DAY_NAMES, classes, clock, coachName, coaches, nowNext, nowParts, sessions, type ClassId, type CoachId, type Level, type Session } from '@/content/gym'
import s from './Timetable.module.css'

const LEVELS: Level[] = ['Beginner', 'All levels', 'Intermediate', 'Advanced']
const SLOTS = Array.from(new Set(sessions.map((x) => x.start))).sort((a, b) => a - b)

function wait(mins: number) {
  if (mins < 60) return `in ${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h >= 24 ? `in ${Math.floor(h / 24)} d ${h % 24} h` : m ? `in ${h} h ${m} min` : `in ${h} h`
}

export default function Timetable() {
  const [cls, setCls] = useState<ClassId | 'all'>('all')
  const [level, setLevel] = useState<Level | 'all'>('all')
  const [coach, setCoach] = useState<CoachId | 'all'>('all')
  const [day, setDay] = useState(0)
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const d = new Date()
    setNow(d)
    setDay(nowParts(d).day)
    const id = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(id)
  }, [])

  const match = (x: Session) => (cls === 'all' || x.cls === cls) && (level === 'all' || classes[x.cls].level === level) && (coach === 'all' || x.coach === coach)
  const shown = useMemo(() => sessions.filter(match), [cls, level, coach]) // eslint-disable-line react-hooks/exhaustive-deps
  const nn = now ? nowNext(now) : null
  const today = now ? nowParts(now).day : -1
  const filtered = cls !== 'all' || level !== 'all' || coach !== 'all'
  const clear = () => {
    setCls('all')
    setLevel('all')
    setCoach('all')
  }
  const stateOf = (x: Session) => (nn?.now?.id === x.id ? 'now' : nn?.next?.id === x.id ? 'next' : undefined)
  const dayList = shown.filter((x) => x.day === day)

  const card = (x: Session, compact: boolean, i = 0) => {
    const st = stateOf(x)
    const on = match(x)
    return (
      <Link
        key={x.id}
        href={`/trial/?s=${x.id}`}
        className={compact ? s.cell : s.row}
        style={{ ['--i' as string]: i }}
        data-state={st}
        data-off={on ? undefined : ''}
        tabIndex={on ? undefined : -1}
        aria-hidden={on ? undefined : true}
      >
        <span className={`${s.time} num`}>
          <span className="sr">{DAY_NAMES[x.day]} </span>
          {clock(x.start)}
        </span>
        <span className={s.name}>{classes[x.cls].name}</span>
        <span className={s.meta}>
          {coachName(x.coach).split(' ')[0]} · {classes[x.cls].level} · {`${x.mins}\u00a0min`}
        </span>
        {st && <span className={s.tag}>{st === 'now' ? 'On now' : 'Next'}</span>}
        {compact ? <span className="sr">. Book a trial in this class</span> : <span className={s.go}>Trial<span className="sr"> in this class</span></span>}
      </Link>
    )
  }

  return (
    <div className={s.tt}>
      <p className={s.live} aria-live="polite">
        {nn ? (
          <>
            {nn.now ? (
              <>
                <b>On now:</b> {classes[nn.now.cls].name} with {coachName(nn.now.coach).split(' ')[0]}, until {clock(nn.now.start + nn.now.mins)}.{' '}
              </>
            ) : (
              <>
                <b>No class right now.</b>{' '}
              </>
            )}
            {nn.next && (
              <>
                Next: {classes[nn.next.cls].name}, {DAYS[nn.next.day]} {clock(nn.next.start)} ({wait(nn.waitMins)}).
              </>
            )}
          </>
        ) : (
          <>Times are Indian Standard Time. The page marks what is on now once it has read your clock.</>
        )}
      </p>

      <div className={s.filters}>
        <div role="group" aria-label="Class" className={s.group}>
          <span className={s.legend}>Class</span>
          <div className={s.chips}>
            <button type="button" className={s.chip} aria-pressed={cls === 'all'} onClick={() => setCls('all')}>All</button>
            {(Object.keys(classes) as ClassId[]).map((id) => (
              <button key={id} type="button" className={s.chip} aria-pressed={cls === id} onClick={() => setCls(cls === id ? 'all' : id)}>
                {classes[id].name}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-label="Level" className={s.group}>
          <span className={s.legend}>Level</span>
          <div className={s.chips}>
            <button type="button" className={s.chip} aria-pressed={level === 'all'} onClick={() => setLevel('all')}>Any</button>
            {LEVELS.map((l) => (
              <button key={l} type="button" className={s.chip} aria-pressed={level === l} onClick={() => setLevel(level === l ? 'all' : l)}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className={`field ${s.coach}`}>
          <label htmlFor="tt-coach">Coach</label>
          <select id="tt-coach" value={coach} onChange={(e) => setCoach(e.target.value as CoachId | 'all')}>
            <option value="all">Any coach</option>
            {coaches.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <p className={s.count} aria-live="polite">
          <span className="num">
            {shown.length} of {sessions.length} classes a week
          </span>
          {filtered && (
            <button type="button" className={s.clear} onClick={clear}>Clear filters</button>
          )}
        </p>
      </div>

      {/* Phone and tablet: one day at a time */}
      <div className={s.dayView}>
        <div
          className={s.days}
          role="tablist"
          aria-label="Day"
          onKeyDown={(e) => {
            const to = { ArrowRight: (day + 1) % 7, ArrowLeft: (day + 6) % 7, Home: 0, End: 6 }[e.key]
            if (to === undefined) return
            e.preventDefault()
            setDay(to)
            ;(e.currentTarget.children[to] as HTMLElement).focus()
          }}
        >
          {DAYS.map((d, i) => (
            <button key={d} type="button" role="tab" aria-selected={day === i} tabIndex={day === i ? 0 : -1} className={s.dayTab} data-today={today === i ? '' : undefined} onClick={() => setDay(i)}>
              {d}
              <span className="sr">{today === i ? ', today' : ''}</span>
            </button>
          ))}
        </div>
        <div role="tabpanel" aria-label={DAY_NAMES[day]} className={s.dayList}>
          {dayList.length ? (
            dayList.map((x, i) => card(x, false, i))
          ) : (
            <p className={s.empty}>
              Nothing on {DAY_NAMES[day]} matches those filters.{' '}
              <button type="button" className={s.clear} onClick={clear}>Clear filters</button>
            </p>
          )}
        </div>
      </div>

      {/* Desktop: the whole week */}
      <div className={s.week} role="table" aria-label="Weekly class timetable">
        <div role="row" className={s.wrow}>
          <span role="columnheader" className={s.corner}><span className="sr">Time</span></span>
          {DAYS.map((d, i) => (
            <span key={d} role="columnheader" className={s.wday} data-today={today === i ? '' : undefined}>
              {DAY_NAMES[i]}
            </span>
          ))}
        </div>
        {SLOTS.map((slot) => (
          <div role="row" key={slot} className={s.wrow}>
            <span role="rowheader" className={`${s.slot} num`}>{clock(slot)}</span>
            {DAYS.map((d, i) => {
              const x = sessions.find((q) => q.day === i && q.start === slot)
              return (
                <span role="cell" key={d} className={s.wcell} data-today={today === i ? '' : undefined}>
                  {x ? card(x, true, i + SLOTS.indexOf(slot) * 2) : null}
                </span>
              )
            })}
          </div>
        ))}
      </div>
      {!shown.length && (
        <p className={`${s.empty} ${s.weekEmpty}`}>
          No class matches all three filters. <button type="button" className={s.clear} onClick={clear}>Clear filters</button>
        </p>
      )}
      <p className={s.foot}>Choose any class to book a free trial in it. Outside class hours the floor is open to members.</p>
    </div>
  )
}
