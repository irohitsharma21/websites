'use client'
import type { KeyboardEvent } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { detailing, jobPrice, jobTime, sizes } from '@/content/services'
import { estimate, useEstimate } from '@/lib/estimate'
import { Check, Plus } from './icons'
import s from './DetailingTable.module.css'

/** Detailing prices for all four car sizes at once. The visitor's own size is the highlighted column. */
export function DetailingTable() {
  const est = useEstimate()
  // one stop for Tab, arrows to change the size: the way a set of radio buttons works everywhere else
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const at = (sizes.findIndex((z) => z.id === est.size) + step + sizes.length) % sizes.length
    estimate.setSize(sizes[at].id)
    ;(e.currentTarget.children[at] as HTMLElement).focus()
  }
  return (
    <div className={s.wrap}>
      <div className={s.sizes} role="radiogroup" aria-label="Your car size" onKeyDown={onKey}>
        {sizes.map((z) => (
          <button key={z.id} type="button" role="radio" aria-checked={est.size === z.id} tabIndex={est.size === z.id ? 0 : -1} className={s.size} onClick={() => estimate.setSize(z.id)}>
            <span className={s.sizeName}>{z.short}</span>
            <span className={s.sizeNote}>{z.note}</span>
          </button>
        ))}
      </div>
      <ul className={s.list}>
        {detailing.jobs.map((j) => {
          const on = est.jobs.includes(j.id)
          return (
            <li key={j.id} className={s.item} data-on={on}>
              <div className={s.what}>
                <h3 className={s.name}>{j.name}</h3>
                <p className={s.note}>
                  {j.note ? `${j.note} ` : ''}
                  <span className={s.time}>Takes {jobTime(j.hours)}.</span>
                </p>
              </div>
              <dl className={s.prices}>
                {sizes.map((z) => (
                  <div key={z.id} data-mine={est.size === z.id}>
                    <dt>{z.short}</dt>
                    <dd>{formatINR(jobPrice(j, z.id))}</dd>
                  </div>
                ))}
              </dl>
              <button type="button" className={s.add} aria-pressed={on} onClick={() => estimate.toggle(j.id)}>
                {on ? <Check /> : <Plus />}
                <span>{on ? 'Added' : 'Add'}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className={s.foot}>Prices include materials and labour, before 18% GST. Add any of these to the same estimate as your repairs.</p>
    </div>
  )
}
