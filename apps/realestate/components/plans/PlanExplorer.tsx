'use client'
// The plan with its room schedule. Pointing at a room marks its row; choosing a row marks the room.
import { useMemo, useState } from 'react'
import type { HomeType, Unit } from '@/content/homes'
import { FlatPlan } from './FlatPlan'
import { layoutFor, roomArea, scheduleOf, sizeFt, sizeM } from './plan-data'
import s from './explorer.module.css'

const SQFT = 10.7639

export function PlanExplorer({ type }: { type: HomeType }) {
  const [unit, setUnit] = useState<Unit>(type === 'B' ? '03' : '01')
  const [active, setActive] = useState<string | null>(null)
  const layout = useMemo(() => layoutFor(type, type === 'A' ? unit : undefined), [type, unit])
  const rows = useMemo(() => scheduleOf(layout), [layout])
  const outdoor = layout.rooms.filter((r) => r.kind === 'out')
  return (
    <div className={s.explorer} data-tall={type === 'B'}>
      <div className={s.drawing}>
        {type === 'A' && (
          <div className={s.units} role="group" aria-label="Which side of the tower">
            <button type="button" aria-pressed={unit === '01'} onClick={() => setUnit('01')}>
              North-east · <span className="fig">01</span>
            </button>
            <button type="button" aria-pressed={unit === '02'} onClick={() => setUnit('02')}>
              South-east · <span className="fig">02</span>
            </button>
          </div>
        )}
        <FlatPlan key={unit} type={type} unit={type === 'A' ? unit : undefined} interactive animate activeRoom={active} onRoom={setActive} />
        <p className={s.hint}>
          <span className={s.hover}>Point at a room, or choose one in the schedule.</span>
          <span className={s.touch}>Tap a room, or choose one in the schedule.</span>
        </p>
      </div>
      <div className={s.schedule}>
        <h2 className={s.h2}>Room schedule</h2>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">Room</th>
              <th scope="col" className={s.num}>
                Feet
              </th>
              <th scope="col" className={`${s.num} ${s.metres}`}>
                Metres
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} data-active={active === r.id} onMouseEnter={() => setActive(r.id)} onMouseLeave={() => setActive((a) => (a === r.id ? null : a))}>
                <th scope="row">
                  <button type="button" className={s.rowBtn} aria-pressed={active === r.id} onClick={() => setActive(active === r.id ? null : r.id)} onFocus={() => setActive(r.id)}>
                    {r.name}
                  </button>
                </th>
                <td className={`fig ${s.num}`}>{sizeFt(r)}</td>
                <td className={`fig ${s.num} ${s.metres}`}>{sizeM(r)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {outdoor.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.name}, open air</th>
                <td className={`fig ${s.num}`}>{Math.round((roomArea(r) * SQFT) / 5) * 5} sq ft</td>
                <td className={`fig ${s.num} ${s.metres}`}>{sizeM(r)}</td>
              </tr>
            ))}
          </tfoot>
        </table>
        <p className={s.fine}>Sizes are clear dimensions between finished walls. Passages are left out of the schedule.</p>
      </div>
    </div>
  )
}
