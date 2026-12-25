import { DAYS, DAY_NAMES, nowParts } from '@/content/gym'
import { dayAt, fillOf, phaseOf, slotsOn, type State } from '@/lib/heat/club'
import s from './DayStrip.module.css'

/** Seven days. Each one glows as warm as its classes are full. */
export default function DayStrip({ now, st, day, onDay }: { now: Date; st: State; day: number; onDay: (d: number) => void }) {
  return (
    <div className={s.days} role="group" aria-label="Day">
      {Array.from({ length: 7 }, (_, i) => {
        const d = dayAt(now, i)
        const list = slotsOn(d).filter((x) => phaseOf(x, now) !== 'over')
        const heat = list.length ? list.reduce((n, x) => n + fillOf(x, st).heat, 0) / list.length : 0
        const mine = slotsOn(d).some((x) => st.mine[x.key] === 'in')
        const w = nowParts(d).day
        return (
          <button key={i} type="button" className={s.day} aria-pressed={day === i} onClick={() => onDay(i)} style={{ ['--w' as string]: heat.toFixed(2) }}>
            <span className={s.wd}>{i === 0 ? 'Today' : DAYS[w]}</span>
            <b>{d.getDate()}</b>
            <span className="sr">
              {DAY_NAMES[w]}, {list.length ? `${Math.round(heat * 100)} percent full` : 'no more classes'}
              {mine ? ', you have a class' : ''}
            </span>
            {mine && <i className={s.mine} aria-hidden="true" />}
          </button>
        )
      })}
    </div>
  )
}
