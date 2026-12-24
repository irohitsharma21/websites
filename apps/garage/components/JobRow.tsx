'use client'
import { formatINR } from '@rohit/kit/inr'
import { jobPrice, jobTime, type Job, type SizeId } from '@/content/services'
import { estimate } from '@/lib/estimate'
import { Check, Plus } from './icons'
import s from './JobRow.module.css'

/** One job with its price for the chosen car size. The whole row is the add / remove button. */
export function JobRow({ job, size, on, dense = false }: { job: Job; size: SizeId; on: boolean; dense?: boolean }) {
  const price = jobPrice(job, size)
  return (
    <button type="button" className={s.row} data-on={on} data-dense={dense} aria-pressed={on} onClick={() => estimate.toggle(job.id)}>
      <span className={s.what}>
        <span className={s.name}>{job.name}</span>
        <span className={s.meta}>
          {job.unit ? `${job.unit} · ` : ''}
          {jobTime(job.hours)}
        </span>
      </span>
      <span className={s.price} key={size}>
        {formatINR(price)}
      </span>
      <span className={s.box} aria-hidden>
        {on ? <Check /> : <Plus />}
      </span>
      <span className={s.vh}>{on ? 'Added to estimate. Press to remove.' : 'Press to add to estimate.'}</span>
    </button>
  )
}
