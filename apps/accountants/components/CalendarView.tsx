'use client'
import { useEffect, useMemo, useState } from 'react'
import { DAYS, HEADS, MONTHS, WHO, daysBetween, fromIso, inDays, isoOf, longDate, monShort, shortDate, startOfDay, toIcs, upcoming, type Due, type Head, type Who } from '@/lib/calendar'
import { Odometer } from './Odometer'
import s from './CalendarView.module.css'

type WhoFilter = Who | 'all'

function save(dues: Due[], file: string) {
  const blob = new Blob([toIcs(dues)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = file
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function CalIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M2.5 4.5h13v11h-13zM2.5 7.5h13M6 2v4M12 2v4M9 9.6v4M7 11.6h4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

export function CalendarView({ asOn }: { asOn: string }) {
  const [today, setToday] = useState(() => fromIso(asOn))
  const [who, setWho] = useState<WhoFilter>('all')
  const [heads, setHeads] = useState<Head[]>(HEADS.map((h) => h.id))
  const [note, setNote] = useState('')
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const now = startOfDay(new Date())
    if (isoOf(now) !== asOn) setToday(now)
    const q = new URLSearchParams(window.location.search).get('for')
    if (q && WHO.some((w) => w.id === q)) setWho(q as Who)
  }, [asOn])

  const every = useMemo(() => upcoming(today, 12), [today])
  const list = useMemo(() => every.filter((d) => (who === 'all' || d.rule.who.includes(who)) && heads.includes(d.rule.head)), [every, who, heads])
  const groups = useMemo(() => {
    const out: { key: string; label: string; items: Due[] }[] = []
    for (const d of list) {
      const key = d.iso.slice(0, 7)
      let g = out[out.length - 1]
      if (!g || g.key !== key) {
        g = { key, label: `${MONTHS[d.date.getMonth()]} ${d.date.getFullYear()}`, items: [] }
        out.push(g)
      }
      g.items.push(d)
    }
    return out
  }, [list])

  const next = list[0]
  const nextSame = next ? list.filter((d) => d.iso === next.iso) : []
  const nextIn = next ? daysBetween(today, next.date) : 0
  const whoLabel = who === 'all' ? 'everyone' : WHO.find((w) => w.id === who)!.label.toLowerCase()

  return (
    <div className={s.view}>
      <div className={s.next} aria-live="polite">
        <p className={s.nextLabel}>Next due for {whoLabel}</p>
        {next ? (
          <>
            <p className={s.nextBig}>
              <span className="sr">{inDays(nextIn)}</span>
              {nextIn === 0 ? (
                <span aria-hidden="true" className={s.nextToday}>
                  Today
                </span>
              ) : (
                <>
                  <Odometer value={nextIn} pad={2} />
                  <span className={s.nextUnit} aria-hidden="true">
                    {nextIn === 1 ? 'day left' : 'days left'}
                  </span>
                </>
              )}
            </p>
            <p className={s.nextDate}>{longDate(next.date)}</p>
            <p className={s.nextWhat}>{nextSame.map((d) => `${d.rule.title} (${d.period})`).join(' · ')}</p>
          </>
        ) : (
          <p className={s.nextDate}>Nothing matches</p>
        )}
        <p className={s.asOn}>Counted from today, {longDate(today)}.</p>
      </div>

      <form className={s.filters} onSubmit={(e) => e.preventDefault()} data-noprint>
        <fieldset>
          <legend>Show dates for</legend>
          <div className={s.who}>
            {[{ id: 'all' as const, label: 'Everyone', hint: 'All 25 obligations' }, ...WHO].map((w) => (
              <label key={w.id} className={s.whoOpt}>
                <input type="radio" name="who" checked={who === w.id} onChange={() => {
                    setWho(w.id)
                    window.history.replaceState(null, '', w.id === 'all' ? window.location.pathname : `${window.location.pathname}?for=${w.id}`)
                  }} />
                <span>
                  {w.label}
                  <small>{w.hint}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Under these heads</legend>
          <div className={s.heads}>
            {HEADS.map((h) => (
              <label key={h.id} className={s.headOpt}>
                <input type="checkbox" checked={heads.includes(h.id)} onChange={(e) => setHeads((cur) => (e.target.checked ? [...cur, h.id] : cur.filter((x) => x !== h.id)))} />
                <span>{h.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </form>

      <div className={s.toolbar} data-noprint>
        <p className={s.count}>
          <strong>{list.length}</strong> {list.length === 1 ? 'date' : 'dates'} between {shortDate(today)} and {shortDate(new Date(today.getFullYear(), today.getMonth() + 12, today.getDate() - 1))}
        </p>
        <button
          type="button"
          className={s.all}
          disabled={!list.length}
          onClick={() => {
            save(list, 'compliance-due-dates.ics')
            setNote(`Saved compliance-due-dates.ics with ${list.length} dates. Open the file to add them to your phone or computer calendar.`)
          }}
        >
          <CalIcon />
          Add all {list.length} to my calendar
        </button>
        <p className={s.note} role="status">
          {note}
        </p>
      </div>

      {groups.length === 0 && (
        <div className={s.empty}>
          <p>No dates match these filters.</p>
          <p>Tick at least one head above, or choose “Everyone”.</p>
          <button type="button" className={s.reset} onClick={() => { setWho('all'); setHeads(HEADS.map((h) => h.id)) }}>
            Show all dates
          </button>
        </div>
      )}

      {(open ? groups : groups.slice(0, 3)).map((g) => (
        <section key={g.key} className={s.month} aria-label={g.label}>
          <h2 className={s.monthHead}>
            <span>{g.label}</span>
            <span className={s.monthCount}>
              {g.items.length} {g.items.length === 1 ? 'date' : 'dates'}
            </span>
          </h2>
          <ol className={s.rows}>
            {g.items.map((d) => {
              const n = daysBetween(today, d.date)
              const head = HEADS.find((h) => h.id === d.rule.head)!
              return (
                <li key={d.rule.id + d.iso} className={s.row}>
                  <p className={s.date}>
                    <span className={s.dd}>{String(d.date.getDate()).padStart(2, '0')}</span>
                    <span className={s.dow}>
                      {monShort(d.date.getMonth())} · {DAYS[d.date.getDay()]}
                    </span>
                  </p>
                  <div className={s.body}>
                    <h3 className={s.title}>
                      {d.rule.title} <span className={s.period}>for {d.period}</span>
                    </h3>
                    <p className={s.plain}>{d.rule.plain}.</p>
                  </div>
                  <p className={s.applies}>
                    <span className={s.head}>{head.label}.</span> {d.rule.applies}.
                  </p>
                  <p className={s.left} data-soon={n <= 7 || undefined}>
                    {inDays(n)}
                  </p>
                  <button
                    type="button"
                    className={s.add}
                    aria-label={`Add ${d.rule.title}, due ${shortDate(d.date)}, to my calendar`}
                    title="Add to my calendar"
                    onClick={() => {
                      save([d], `${d.rule.id}-${d.iso}.ics`)
                      setNote(`Saved ${d.rule.title}, due ${shortDate(d.date)}, as a calendar file.`)
                    }}
                    data-noprint
                  >
                    <CalIcon />
                  </button>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {!open && groups.length > 3 && (
        <button type="button" className={s.rest} onClick={() => setOpen(true)} data-noprint>
          <span>
            Show the other {groups.length - 3} months
            <small>
              {groups.slice(3).reduce((n, g) => n + g.items.length, 0)} more dates, up to {groups[groups.length - 1].label}
            </small>
          </span>
          <svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true" focusable="false">
            <path d="M7 0v16M2 11l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      )}
    </div>
  )
}
