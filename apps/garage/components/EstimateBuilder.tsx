'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { groups, sizes, totals, timeLabel, PICKUP_FEE, PICKUP_FREE_ABOVE } from '@/content/services'
import { estimate, useEstimate } from '@/lib/estimate'
import { JobRow } from './JobRow'
import { Arrow } from './icons'
import s from './Tool.module.css'

export function EstimateBuilder() {
  const est = useEstimate()
  const sum = totals(est.jobs, est.size, est.pickup)
  const empty = sum.lines.length === 0
  const sumRef = useRef<HTMLElement>(null)
  const [sumSeen, setSumSeen] = useState(false)
  useEffect(() => {
    const el = sumRef.current
    if (!el) return
    const io = new IntersectionObserver(([en]) => setSumSeen(en.isIntersecting), { rootMargin: '0px 0px -80px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div className={s.grid}>
      <div className={s.left}>
        <fieldset className={s.field}>
          <legend className={`display ${s.legend}`}>Your car</legend>
          <div className={s.sizes}>
            {sizes.map((z) => (
              <label key={z.id} className={s.sizeCard} data-on={est.size === z.id}>
                <input type="radio" name="size" value={z.id} checked={est.size === z.id} onChange={() => estimate.setSize(z.id)} />
                <span className={s.sizeName}>{z.name}</span>
                <span className={s.sizeNote}>{z.note}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {groups.map((g) => (
          <section key={g.id} className={s.group} aria-labelledby={`g-${g.id}`}>
            <div className={s.groupHead}>
              <h2 id={`g-${g.id}`} className={`display ${s.groupName}`}>
                {g.service}
              </h2>
              <p className={s.groupNote}>{g.symptom}</p>
            </div>
            <ul className={s.jobs}>
              {g.jobs.map((j) => (
                <li key={j.id}>
                  <JobRow job={j} size={est.size} on={est.jobs.includes(j.id)} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <aside id="summary" ref={sumRef} className={s.summary} aria-label="Your estimate">
        <div className={s.sumStripe} aria-hidden />
        <h2 className={`display ${s.sumH}`}>Estimate</h2>
        <p className={s.sumFor}>
          For a {sizes.find((z) => z.id === est.size)?.name.toLowerCase()}
        </p>
        {empty ? (
          <p className={s.empty}>Nothing added yet. Tick a job on this page, or go back to the wheel and add one from the part itself.</p>
        ) : (
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">Job</th>
                <th scope="col">Parts</th>
                <th scope="col">Labour</th>
              </tr>
            </thead>
            <tbody>
              {sum.lines.map((l) => (
                <tr key={l.job.id}>
                  <th scope="row">
                    {l.job.name}
                    <button type="button" className={s.remove} onClick={() => estimate.toggle(l.job.id)} aria-label={`Remove ${l.job.name}`}>
                      Remove
                    </button>
                  </th>
                  <td>{l.parts ? formatINR(l.parts) : '–'}</td>
                  <td>{formatINR(l.labour)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <label className={s.check}>
          <input type="checkbox" checked={est.pickup} onChange={(e) => estimate.setPickup(e.target.checked)} />
          <span>
            Pick-up and drop within 8 km
            <small>
              {formatINR(PICKUP_FEE)}, free on jobs above {formatINR(PICKUP_FREE_ABOVE)}
            </small>
          </span>
        </label>
        <dl className={s.totals}>
          <div>
            <dt>Parts</dt>
            <dd>{formatINR(sum.parts)}</dd>
          </div>
          <div>
            <dt>Labour</dt>
            <dd>{formatINR(sum.labour)}</dd>
          </div>
          {est.pickup && !empty ? (
            <div>
              <dt>Pick-up and drop</dt>
              <dd>{sum.pickup ? formatINR(sum.pickup) : 'Free'}</dd>
            </div>
          ) : null}
          <div>
            <dt>GST at 18%</dt>
            <dd>{formatINR(sum.gst)}</dd>
          </div>
          <div className={s.grand}>
            <dt>Total</dt>
            <dd>{formatINR(sum.total)}</dd>
          </div>
        </dl>
        <p className={s.time}>{timeLabel(sum.hours, sum.nights)}</p>
        {empty ? (
          <span className="btn" aria-disabled="true">
            Choose a bay slot <Arrow />
          </span>
        ) : (
          <Link href="/book/" className="btn">
            Choose a bay slot <Arrow />
          </Link>
        )}
        {!empty ? (
          <button type="button" className={s.clear} onClick={() => estimate.clear()}>
            Clear the estimate
          </button>
        ) : null}
        <p className={s.demo}>A concept site: these prices belong to a fictional garage. Nothing here is sent anywhere.</p>
      </aside>

      {!empty && !sumSeen ? (
        <a href="#summary" className={s.dock}>
          <span>
            {sum.lines.length} {sum.lines.length === 1 ? 'job' : 'jobs'}
          </span>
          <span className={s.dockSum}>
            {formatINR(sum.total)} <Arrow />
          </span>
        </a>
      ) : null}
    </div>
  )
}
