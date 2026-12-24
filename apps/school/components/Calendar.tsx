'use client'
import { useState } from 'react'
import { calendar, kinds, type EventKind } from '@/content/school'
import s from './tt.module.css'

const kindName: Record<EventKind, string> = {
  term: 'Term',
  holiday: 'Holiday',
  exam: 'Tests',
  parents: 'Parents',
  event: 'Event',
}

export function Calendar() {
  const [kind, setKind] = useState<EventKind | 'all'>('all')
  const list = calendar.filter((e) => kind === 'all' || e.kind === kind)
  return (
    <div>
      <div className={s.filters} role="group" aria-label="Show">
        {kinds.map((k) => (
          <button key={k.id} type="button" className={s.filter} aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
            {k.label}
          </button>
        ))}
      </div>
      <p className={s.count} aria-live="polite">
        {list.length} {list.length === 1 ? 'date' : 'dates'} between March 2027 and March 2028
      </p>
      <ol className={s.cal}>
        {list.map((e) => (
          <li key={e.sort} className={s.event} data-kind={e.kind}>
            <span className={s.eventDate}>{e.date}</span>
            <span className={s.eventBody}>
              <span className={s.eventTitle}>{e.title}</span>
              {e.note ? <span className={s.eventNote}>{e.note}</span> : null}
            </span>
            <span className={s.eventKind}>{kindName[e.kind]}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
