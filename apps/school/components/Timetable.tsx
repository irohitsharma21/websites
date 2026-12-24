'use client'
import { useEffect, useState } from 'react'
import { useLocalState } from '@rohit/kit/storage'
import { classNames, days, eveningFor, weekFor, type Row } from '@/content/school'
import { PeriodCards } from './PeriodCards'
import s from './tt.module.css'

function Rows({ rows, cols, day }: { rows: Row[]; cols: number; day: number }) {
  // On a half day, the rows after the last class are dropped from the one-day view.
  let last = -1
  rows.forEach((r, i) => {
    if (!r.fixed && r.cells[day]) last = i
  })
  return (
    <>
      {rows.map((r, i) => (
        <tr key={r.time} role="row" className={r.fixed ? s.fixed : undefined} data-skip={i > last || undefined}>
          <th scope="row" role="rowheader" className={s.time}>
            {r.time}
          </th>
          {r.fixed ? (
            <td role="cell" colSpan={cols} className={s.fixedCell}>
              {r.fixed}
            </td>
          ) : (
            r.cells.map((c, d) => (
              <td key={d} role="cell" data-on={d === day || undefined} className={c ? undefined : s.none}>
                {c || <span aria-label="No class">—</span>}
              </td>
            ))
          )}
        </tr>
      ))}
    </>
  )
}

export function Timetable() {
  const [cls, setCls] = useLocalState<number>('sgs-tt-class-v1', 3)
  const [day, setDay] = useState(0)
  const [today, setToday] = useState(-1)
  const [evening, setEvening] = useState(false)
  useEffect(() => {
    const d = new Date().getDay() // 0 Sunday
    if (d >= 1) {
      setDay(d - 1)
      setToday(d - 1)
    }
  }, [])

  const week = weekFor(cls)
  const eve = eveningFor(cls)
  const cols = week.saturday ? 6 : 5
  const shownDays = days.slice(0, cols)
  const noSaturday = !week.saturday && day === 5

  return (
    <div className={s.tt}>
      <div className={s.controls}>
        <div className={s.pick}>
          <label htmlFor="tt-class">Class</label>
          <div className={s.selectWrap}>
            <select id="tt-class" value={cls} onChange={(e) => setCls(Number(e.target.value))}>
              {classNames.map((c, i) => (
                <option key={c} value={i}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className={s.dayPick} role="group" aria-label="Day of the week">
          {days.map((d, i) => (
            <button key={d} type="button" className={s.dayBtn} aria-pressed={day === i} onClick={() => setDay(i)}>
              <span className={s.dayShort} aria-hidden="true">
                {d.slice(0, 3)}
              </span>
              <span className="vh">{d}</span>
              {today === i ? <span className={s.today}>today</span> : null}
            </button>
          ))}
        </div>
      </div>

      {eve ? (
        <label className={s.eveToggle}>
          <input type="checkbox" checked={evening} onChange={(e) => setEvening(e.target.checked)} />
          <span className={s.box} aria-hidden="true" />
          <span>Add the evening coaching sessions</span>
        </label>
      ) : null}

      <p className={s.summary} aria-live="polite">
        <strong>
          {classNames[cls]}, {days[day]}.
        </strong>{' '}
        {noSaturday
          ? 'No school on Saturdays for Nursery, LKG and UKG.'
          : day === 5
            ? 'A half day: assembly at 7:40 am, home by 11:40 am. The second Saturday of each month is a holiday.'
            : week.saturday
              ? 'Gate opens at 7:20 am, assembly at 7:40 am, buses leave by 2:00 pm.'
              : 'Gate opens at 7:45 am. Pick-up is from the classroom door at 12:10 pm.'}
      </p>

      {noSaturday ? null : (
        <PeriodCards rows={week.rows} evening={eve && evening ? eve : null} day={day} dealKey={`${cls}-${day}-${evening ? 1 : 0}`} />
      )}

      <h3 className={s.weekTitle}>The whole week, {classNames[cls]}</h3>
      <div className={s.tableWrap} data-empty={noSaturday || undefined}>
        <table className={s.table} role="table" data-cols={cols}>
          <caption className="vh">
            Weekly timetable for {classNames[cls]}
          </caption>
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader" className={s.time}>
                Time
              </th>
              {shownDays.map((d, i) => (
                <th key={d} scope="col" role="columnheader" data-on={i === day || undefined}>
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            <Rows rows={week.rows} cols={cols} day={day} />
          </tbody>
          {eve && evening ? (
            <tbody className={s.eve} role="rowgroup">
              <tr className={s.eveHead} role="row">
                <th scope="rowgroup" role="rowheader" colSpan={cols + 1}>
                  Evening, at the coaching centre (optional)
                </th>
              </tr>
              <Rows rows={eve} cols={cols} day={day} />
            </tbody>
          ) : null}
        </table>
      </div>
      {noSaturday ? (
        <p className={s.empty}>
          Saturday is a home day for the youngest three classes. Choose a weekday above to see what they do.
        </p>
      ) : null}
    </div>
  )
}
