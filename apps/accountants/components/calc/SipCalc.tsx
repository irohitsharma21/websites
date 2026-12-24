'use client'
import { useMemo, useState } from 'react'
import { sip, type SipYear } from '@/lib/calc'
import { grp, inr, pct } from '@/lib/format'
import { num, useQuery } from '@/lib/useQuery'
import { Assumptions, Key, NumField, Tools } from './Field'
import L from '../ledger.module.css'
import s from './calc.module.css'

function short(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2).replace(/\.?0+$/, '')} crore`
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(2).replace(/\.?0+$/, '')} lakh`
  return inr(n)
}

export function SipCalc() {
  const [m, setM] = useState<number | null>(10000)
  const [r, setR] = useState<number | null>(12)
  const [y, setY] = useState<number | null>(15)
  const [up, setUp] = useState<number | null>(0)

  useQuery({ m, r, y, up }, (get) => {
    const a = num(get('m'), 0, 1e7, true)
    if (a !== undefined) setM(a)
    const b = num(get('r'), 0, 30)
    if (b !== undefined) setR(b)
    const c = num(get('y'), 0, 40, true)
    if (c !== undefined) setY(c)
    const d = num(get('up'), 0, 50)
    if (d !== undefined) setUp(d)
  })

  const years = y === null ? 0 : Math.round(y)
  const ok = m !== null && m > 0 && r !== null && years >= 1
  const res = useMemo(() => (ok ? sip(m!, r!, years, up ?? 0) : null), [ok, m, r, years, up])

  const chart = useMemo(() => {
    if (!res) return null
    const top = Math.max(res.value, res.invested, 1)
    const n = res.years.length
    const x = (i: number) => (n === 1 ? 100 : (i / n) * 100)
    const yv = (v: number) => 40 - (v / top) * 38
    const pts = (pick: (row: SipYear) => number) => ['0,40', ...res.years.map((row, i) => `${x(i + 1).toFixed(2)},${yv(pick(row)).toFixed(2)}`)]
    const val = pts((row) => row.value)
    const inv = pts((row) => row.invested)
    return { value: `M${val.join(' L')}`, invested: `M${inv.join(' L')}`, area: `M${val.join(' L')} L${[...inv].reverse().join(' L')} Z`, top }
  }, [res])

  return (
    <div className={s.calc}>
      <div className={s.left}>
        <form className={s.inputs} onSubmit={(ev) => ev.preventDefault()} aria-label="SIP inputs">
          <NumField label="Monthly investment" prefix="₹" value={m} onChange={setM} max={1e7} size="lg" slider={{ min: 500, max: 100000, step: 500 }} />
          <NumField label="Expected return, a year" suffix="%" value={r} onChange={setR} max={30} decimals={2} slider={{ min: 4, max: 20, step: 0.5 }} hint="An assumption, not a promise. Try 8, 10 and 12 to see the range." />
          <NumField label="For how long" suffix="years" value={y} onChange={setY} max={40} slider={{ min: 1, max: 40, step: 1 }} hint="Whole years only." />
          <NumField label="Raise the instalment every year by" suffix="%" value={up} onChange={setUp} max={50} decimals={1} hint="Optional. Leave at 0 for the same amount every month." />
        </form>
        <Assumptions>
          <li>
            <strong>Returns are not guaranteed.</strong> Mutual funds move with the market; the value on any day can be lower than what you put in. The return you type is your own assumption.
          </li>
          <li>Each instalment is invested on the first day of the month and grows at one-twelfth of the yearly return every month, the convention most SIP calculators follow.</li>
          <li>The same return is applied every year. Real returns arrive unevenly, good years and bad.</li>
          <li>Exit loads, expense ratios beyond what your assumed return already reflects, and capital-gains tax on redemption are left out. Inflation is not taken off.</li>
        </Assumptions>
      </div>
      <div className={s.right}>
        <Key
          label={res ? `Estimated value after ${years} ${years === 1 ? 'year' : 'years'}` : 'Estimated value'}
          value={res ? res.value : null}
          sub={res ? `About ${short(res.value)}, if the return holds at ${pct(r!)}%. Not guaranteed.` : 'Enter the amount, return and years to see the working.'}
          parts={
            res
              ? [
                  { label: 'You put in', v: res.invested },
                  { label: 'Estimated growth', v: res.gain },
                ]
              : undefined
          }
        />
        <section className={s.working} aria-label="Working">
          {res && chart ? (
            <>
              <div className={L.sheet}>
                <table className={L.ledger}>
                  <caption>Invested against value</caption>
                  <tbody>
                    <tr>
                      <th scope="row">You put in</th>
                      <td className={L.rs}>{grp(res.invested)}</td>
                    </tr>
                    <tr>
                      <th scope="row">Estimated growth</th>
                      <td className={L.rs}>{grp(res.gain)}</td>
                    </tr>
                    <tr className={L.total}>
                      <th scope="row">Estimated value</th>
                      <td className={L.rs}>{grp(res.value)}</td>
                    </tr>
                  </tbody>
                </table>
                <figure className={s.chart}>
                  <div className={s.plot}>
                    <span className={s.axisTop}>{short(chart.top)}</span>
                    <svg key={`${m}-${r}-${years}-${up}`} className={s.drawn} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                      <path d="M0 2H100M0 14.67H100M0 27.33H100" className={s.grid} />
                      <path d={chart.area} className={s.area} />
                      <path d={chart.invested} className={s.lineInv} />
                      <path d={chart.value} className={s.lineVal} />
                    </svg>
                  </div>
                  <figcaption className={s.chartKey}>
                    <span className={s.kVal}>Estimated value</span>
                    <span className={s.kInv}>Amount put in</span>
                    <span className={s.kYears}>
                      Year 1 to {years}
                    </span>
                  </figcaption>
                </figure>
              </div>
              <div className={`${L.sheet} ${s.scroll}`}>
                <table className={L.ledger}>
                  <caption>Year by year</caption>
                  <thead>
                    <tr>
                      <th scope="col">Year</th>
                      <th scope="col" className={L.num}>
                        Monthly ₹
                      </th>
                      <th scope="col" className={L.num}>
                        Put in so far ₹
                      </th>
                      <th scope="col" className={L.rs}>
                        Value ₹
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {res.years.map((row) => (
                      <tr key={row.year}>
                        <th scope="row">{row.year}</th>
                        <td className={L.num}>{grp(row.monthly)}</td>
                        <td className={L.num}>{grp(row.invested)}</td>
                        <td className={L.rs}>{grp(row.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className={s.warn}>Returns are not guaranteed. This is arithmetic on an assumed rate, not a forecast and not investment advice.</p>
              <Tools />
            </>
          ) : (
            <div className={s.empty}>
              <p>Nothing to work out yet.</p>
              <p>Fill in the amount, the return you expect and the years; the table appears as you type.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
