'use client'
// The price list as eight big cards, one per part of the corner, each with the part itself.
import { formatINR } from '@rohit/kit/inr'
import { jobPrice, parts } from '@/content/services'
import { estimate, useEstimate } from '@/lib/estimate'
import { Check, Plus } from './icons'
import s from './Menu.module.css'

export function Menu() {
  const est = useEstimate()
  return (
    <ul className={s.rail}>
      {parts.map((p, k) => {
        const j = p.jobs[0]
        const on = est.jobs.includes(j.id)
        return (
          <li key={p.id} className={s.card} data-tone={k % 3} data-on={on}>
            <img className={s.art} data-part={p.id} src={`/parts/${p.id}.webp`} width={560} height={560} alt="" loading="lazy" decoding="async" />
            <h3 className={`display ${s.name}`}>{p.name}</h3>
            <p className={s.job}>{j.name}</p>
            <p className={`display ${s.price}`}>{formatINR(jobPrice(j, est.size))}</p>
            <button type="button" className={s.add} aria-pressed={on} onClick={() => estimate.toggle(j.id)} aria-label={`${on ? 'In your estimate' : 'Add to estimate'}: ${j.name}, ${formatINR(jobPrice(j, est.size))}`}>
              {on ? <Check /> : <Plus />}
              <span>{on ? 'In your estimate' : 'Add to estimate'}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
