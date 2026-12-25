'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { FAQ, FEATURES, PLANS } from '@/content/pricing'
import Scoot, { LOADS, Road } from './Scoot'
import s from './Pricing.module.css'

const WALL = ['lime', 'blue', 'red'] as const
const MOST = 30
const lanesFor = (n: number) => (n <= 5 ? 1 : n <= 14 ? 2 : 3)
/** Where scooter i stands when n of them are out: lanes on the road, m to a lane. */
const place = (i: number, n: number) => {
  const lanes = lanesFor(n)
  const m = Math.ceil(n / lanes)
  const lane = Math.floor(i / m)
  const here = lane === lanes - 1 ? n - m * (lanes - 1) : m
  return { '--m': m, '--x': (i % m) - (here - 1) / 2 + (lanes > 1 ? (lane % 2 ? 0.2 : -0.2) : 0), '--lane': lanes - 1 - lane, zIndex: lane + 1 } as CSSProperties
}

export default function Pricing() {
  const [yearly, setYearly] = useState(true)
  const [riders, setRiders] = useState(3)
  const [gone, setGone] = useState<{ i: number; n: number; k: number } | null>(null)
  const bands = useRef<HTMLDivElement>(null)

  const fit = PLANS.findIndex((p) => p.maxRiders == null || riders <= p.maxRiders)
  const plan = PLANS[fit]
  const rate = yearly ? plan.yearly : plan.monthly
  const total = rate * riders
  const big = total === 0 ? 'Free' : formatINR(total)
  const em = Array.from(big).reduce((a, c) => a + (c === ',' ? 0.2 : 0.575), 0)
  const lanes = lanesFor(riders)
  const people = `${riders} ${riders === 1 ? 'rider' : 'riders'}`

  const fewer = () => {
    if (riders <= 1) return
    setGone({ i: riders - 1, n: riders, k: Date.now() })
    setRiders(riders - 1)
  }

  // each plan's scooters ride in when its band comes into view
  useEffect(() => {
    const el = bands.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = Array.from(el.children)
    items.forEach((b) => b.classList.add(s.away))
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.remove(s.away), io.unobserve(e.target))), { threshold: 0.3 })
    items.forEach((b) => io.observe(b))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <div data-wall={WALL[fit]} className={s.hero} style={{ '--lanes': lanes, '--m': Math.ceil(riders / lanes) } as CSSProperties}>
        <div className={`wrap ${s.top}`}>
          <h1>Priced per rider. Free for one.</h1>
          <p className={s.sum} aria-live="polite">
            <strong>
              {plan.name}, {people}.
            </strong>{' '}
            {total === 0 ? 'No bill, every month, for as long as you like.' : yearly ? `A month, billed ${formatINR(total * 12)} a year, plus 18% GST.` : 'A month, billed monthly, plus 18% GST.'}
          </p>
        </div>
        {/* the price and the riders share what is left of the screen, and the price always stands clear above them */}
        <div className={s.stage}>
          <p className={`${s.total} ${big.includes(',') ? s.tail : ''}`} style={{ '--em': em } as CSSProperties} aria-hidden="true">
            {Array.from(big).map((c, i) => (
              <span key={`${big}-${i}`}>
                <b style={{ '--i': i } as CSSProperties}>{c}</b>
              </span>
            ))}
          </p>
          <div className={s.street}>
            <Road className={s.road} />
            {Array.from({ length: riders }, (_, i) => (
              <span key={i} className={s.spot} style={place(i, riders)}>
                <Scoot load={LOADS[i % LOADS.length]} className={s.in} style={{ '--i': i < 3 ? i : 0 } as CSSProperties} />
              </span>
            ))}
            {gone && (
              <span key={gone.k} className={s.spot} style={place(gone.i, gone.n)}>
                <Scoot load={LOADS[gone.i % LOADS.length]} className={s.out} />
              </span>
            )}
          </div>
        </div>
        <div className={s.dockWrap}>
          <div className={s.dock}>
            <div className={s.stepper} role="group" aria-labelledby="riders-label">
              <span id="riders-label">Riders on your busiest day</span>
              <button type="button" onClick={fewer} disabled={riders <= 1} aria-label="One rider fewer">
                <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
              <output className="num">{riders}</output>
              <button type="button" onClick={() => setRiders((r) => Math.min(MOST, r + 1))} disabled={riders >= MOST} aria-label="One rider more">
                <svg width="18" height="18" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <fieldset className={s.seg}>
              <legend className="vh">How you pay</legend>
              <label>
                <input type="radio" name="period" checked={!yearly} onChange={() => setYearly(false)} />
                <span>Monthly</span>
              </label>
              <label>
                <input type="radio" name="period" checked={yearly} onChange={() => setYearly(true)} />
                <span>Yearly, 20% less</span>
              </label>
            </fieldset>
            <Link href="/start/" className={`btn ${s.go}`}>
              {rate === 0 ? 'Start free' : `Try ${plan.name} free for 14 days`}
            </Link>
          </div>
        </div>
      </div>

      <div ref={bands}>
        {PLANS.map((p, k) => {
          const r = yearly ? p.yearly : p.monthly
          const fits = p.maxRiders == null || riders <= p.maxRiders
          const n = [1, 3, 5][k]
          return (
            <section key={p.id} className={`${s.band} ${s[p.id]}`} aria-labelledby={`plan-${p.id}`}>
              <div className={`wrap ${s.bandIn}`}>
                <div className={s.who}>
                  <h2 id={`plan-${p.id}`}>{p.name}</h2>
                  <p>{p.who}</p>
                </div>
                <div className={s.deal}>
                  <p className={s.rate}>
                    <span className={s.amount}>{r === 0 ? 'Free' : formatINR(r)}</span>
                    {r > 0 && <span> a rider a month</span>}
                  </p>
                  <ul>
                    {p.points.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <p className={s.bill}>
                    {!fits
                      ? `Stops at ${p.maxRiders} ${p.maxRiders === 1 ? 'rider' : 'riders'}. For ${riders} you need ${plan.name}.`
                      : r === 0
                        ? '₹0 for your 1 rider, every month.'
                        : yearly
                          ? `${formatINR(r * riders * 12)} a year for ${people} (${formatINR(r * riders)} a month), plus 18% GST.`
                          : `${formatINR(r * riders)} a month for ${people}, plus 18% GST.`}
                  </p>
                  <Link href="/start/" className={`btn ${s.planBtn}`}>
                    {r === 0 ? 'Start free' : `Try ${p.name} free for 14 days`}
                  </Link>
                </div>
              </div>
              <div className={s.convoy} style={{ '--n': n } as CSSProperties}>
                {Array.from({ length: n }, (_, i) => (
                  <Scoot key={i} load={LOADS[(i + k) % LOADS.length]} style={{ '--i': n - 1 - i } as CSSProperties} />
                ))}
              </div>
              <Road className={s.bandRoad} />
            </section>
          )
        })}
      </div>

      <section className={`wrap ${s.block}`} aria-labelledby="h-compare">
        <h2 id="h-compare">Everything, side by side.</h2>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">
                <span className="vh">Feature</span>
              </th>
              {PLANS.map((p, k) => (
                <th key={p.id} scope="col" className={k === fit ? s[`on${k}`] : undefined}>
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
                  <td key={i} className={`${v === 'No' ? s.no : ''} ${i === fit ? s.col : ''}`}>
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={`wrap ${s.block} ${s.faqBlock}`} aria-labelledby="h-faq">
        <div className={s.faqHead}>
          <h2 id="h-faq">Straight answers.</h2>
          <img src="/img/not-payments.webp" width={560} height={640} alt="" loading="lazy" decoding="async" />
        </div>
        <div className={s.faq}>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>
                <span>{q}</span>
                <svg width="20" height="20" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
