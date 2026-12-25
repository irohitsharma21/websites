'use client'
import { useEffect, useState } from 'react'
import { DAY_NAMES, classes, clock, coachName, nowParts } from '@/content/gym'
import { bigTime, dayAt, fillOf, phaseOf, slotsOn } from '@/lib/heat/club'
import DayStrip from './DayStrip'
import HeatBar from './HeatBar'
import * as I from './Icons'
import { firstDay, type Club } from './useClub'
import s from './Desk.module.css'

/** The gym's side: today's classes, who is coming, who has arrived. */
export default function Desk({ club, focus, day: follow }: { club: Club; focus?: string | null; day?: number | null }) {
  const { st, act, now } = club
  const [day, setDay] = useState<number | null>(null)
  const [pick, setPick] = useState<string | null>(null)
  useEffect(() => {
    if (follow != null) {
      setDay(follow)
      setPick(null)
    }
  }, [follow])
  useEffect(() => {
    if (!focus || !now) return
    for (let i = 0; i < 7; i++) if (slotsOn(dayAt(now, i)).some((x) => x.key === focus)) setDay(i)
    setPick(focus)
  }, [focus]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!now) return <div className={`${s.desk} ${s.hold}`} />
  const d = day ?? firstDay(now)
  const list = slotsOn(dayAt(now, d))
  const x = list.find((q) => q.key === pick) ?? list.find((q) => st.mine[q.key]) ?? list.find((q) => phaseOf(q, now) !== 'over') ?? list[0]
  const f = fillOf(x, st)
  const here = st.here[x.key] ?? []
  const over = phaseOf(x, now) === 'over'
  const people = [...(f.me === 'in' ? [{ i: -1, name: st.name.trim() || 'You' }] : []), ...f.people]
  return (
    <div className={s.desk}>
      <div className={s.top}>
        <h2>Front desk</h2>
        <p>{DAY_NAMES[nowParts(dayAt(now, d)).day]}</p>
      </div>
      <DayStrip now={now} st={st} day={d} onDay={(n) => { setDay(n); setPick(null) }} />
      <div className={s.times} role="group" aria-label="Class">
        {list.map((q) => {
          const g = fillOf(q, st)
          const [t, ap] = bigTime(q.s.start)
          return (
            <button key={q.key} type="button" aria-pressed={q.key === x.key} onClick={() => setPick(q.key)} style={{ ['--w' as string]: g.heat.toFixed(2) }}>
              <b>{t}</b> {ap}
              <span>{g.taken}/{q.s.spots}</span>
            </button>
          )
        })}
      </div>
      <div className={s.cls}>
        <h3>{classes[x.s.cls].name}</h3>
        <p>{clock(x.s.start)} with {coachName(x.s.coach)}</p>
        <HeatBar big spots={x.s.spots} taken={f.taken} mine={f.me === 'in'} />
        <p className={s.sum}>
          <b>{f.taken}</b> booked, <b>{here.length}</b> here, <b>{f.free}</b> free{f.me === 'wait' ? '. 1 waiting' : ''}
        </p>
      </div>
      <ul className={s.people}>
        {people.map((p) => (
          <li key={p.i} data-me={p.i === -1 || undefined}>
            <span className={s.who}>{p.name}{p.i === -1 && st.name.trim() ? ' (you)' : ''}</span>
            {p.i !== -1 && !over && !here.includes(p.i) && (
              <button type="button" className={s.gone} onClick={() => act({ do: 'gone', key: x.key, i: p.i })}>
                Can’t come<span className="sr">, {p.name}</span>
              </button>
            )}
            <button type="button" className={s.in} aria-pressed={here.includes(p.i)} onClick={() => act({ do: 'here', key: x.key, i: p.i })}>
              {here.includes(p.i) && <I.Tick />}
              Here<span className="sr">, {p.name}</span>
            </button>
          </li>
        ))}
        {f.me === 'wait' && (
          <li data-wait="">
            <span className={s.who}>{st.name.trim() || 'You'}</span>
            <span className={s.wait}>First on the waiting list</span>
          </li>
        )}
      </ul>
    </div>
  )
}
