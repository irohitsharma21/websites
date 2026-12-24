'use client'
import Link from 'next/link'
import { useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { FAQ, FEATURES, PLANS } from '@/content/pricing'
import s from './Pricing.module.css'

export default function Pricing() {
  const [yearly, setYearly] = useState(true)
  const [riders, setRiders] = useState(3)
  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.head}>
        <h1>Priced per rider. Free for one.</h1>
        <p>Set how many riders go out on your busiest day and how you would rather pay. The figures below change with you.</p>
      </header>

      <div className={s.controls}>
        <fieldset className={s.field}>
          <legend>Pay</legend>
          <div className={s.seg}>
            <label>
              <input type="radio" name="period" checked={!yearly} onChange={() => setYearly(false)} />
              <span>Monthly</span>
            </label>
            <label>
              <input type="radio" name="period" checked={yearly} onChange={() => setYearly(true)} />
              <span>Yearly, 20% less</span>
            </label>
          </div>
        </fieldset>
        <div className={s.field}>
          <span id="riders-label" className={s.legend}>
            Riders on your busiest day
          </span>
          <div className={s.stepper} role="group" aria-labelledby="riders-label">
            <button type="button" onClick={() => setRiders((r) => Math.max(1, r - 1))} disabled={riders <= 1} aria-label="One rider fewer">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
            <output className="num" aria-live="polite">
              {riders}
            </output>
            <button type="button" onClick={() => setRiders((r) => Math.min(30, r + 1))} disabled={riders >= 30} aria-label="One rider more">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
      </div>

      <div className={s.plans}>
        {PLANS.map((p) => {
          const rate = yearly ? p.yearly : p.monthly
          const fits = p.maxRiders == null || riders <= p.maxRiders
          const perMonth = rate * riders
          return (
            <section key={p.id} className={`${s.plan} ${fits ? '' : s.misfit}`} aria-labelledby={`plan-${p.id}`}>
              <h2 id={`plan-${p.id}`}>{p.name}</h2>
              <p className={s.who}>{p.who}</p>
              <p className={s.rate}>
                <span className={`${s.amount} num`}>{rate === 0 ? 'Free' : formatINR(rate)}</span>
                {rate > 0 && <span className={s.unit}> a rider a month</span>}
              </p>
              <p className={s.bill}>
                {!fits ? (
                  <>
                    Stops at {p.maxRiders} {p.maxRiders === 1 ? 'rider' : 'riders'}. For {riders} you need {p.id === 'akela' && riders <= 5 ? 'Dukaan' : 'Distributor'}.
                  </>
                ) : rate === 0 ? (
                  <>₹0 for your 1 rider, every month.</>
                ) : yearly ? (
                  <>
                    <strong>{formatINR(perMonth * 12)} a year</strong> for {riders} {riders === 1 ? 'rider' : 'riders'} ({formatINR(perMonth)} a month), plus 18% GST.
                  </>
                ) : (
                  <>
                    <strong>{formatINR(perMonth)} a month</strong> for {riders} {riders === 1 ? 'rider' : 'riders'}, plus 18% GST.
                  </>
                )}
              </p>
              <ul className={s.points}>
                {p.points.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <Link href="/start/" className={`btn ${p.id === 'dukaan' ? '' : 'btnQuiet'} ${s.planBtn}`}>
                {rate === 0 ? 'Start free' : `Try ${p.name} free for 14 days`}
              </Link>
            </section>
          )
        })}
      </div>

      <section className={s.block} aria-labelledby="h-compare">
        <h2 id="h-compare">Everything, side by side.</h2>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">
                  <span className="vh">Feature</span>
                </th>
                {PLANS.map((p) => (
                  <th key={p.id} scope="col">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEATURES.map(([f, a, b, c]) => (
                <tr key={f}>
                  <th scope="row">{f}</th>
                  {[a, b, c].map((v, i) => (
                    <td key={i} className={v === 'No' ? s.no : undefined}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={`${s.block} ${s.faqBlock}`} aria-labelledby="h-faq">
        <h2 id="h-faq">Straight answers.</h2>
        <div className={s.faq}>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>
                <span>{q}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
