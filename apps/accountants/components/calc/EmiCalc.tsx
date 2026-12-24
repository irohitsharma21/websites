'use client'
import { useMemo, useState } from 'react'
import { emi } from '@/lib/calc'
import { grp, inr, pct } from '@/lib/format'
import { num, useQuery } from '@/lib/useQuery'
import { Assumptions, NumField, Tools } from './Field'
import L from '../ledger.module.css'
import s from './calc.module.css'

export function EmiCalc() {
  const [p, setP] = useState<number | null>(2500000)
  const [r, setR] = useState<number | null>(8.5)
  const [y, setY] = useState<number | null>(20)

  useQuery({ p, r, y }, (get) => {
    const a = num(get('p'), 0, 1e9)
    if (a !== undefined) setP(a)
    const b = num(get('r'), 0, 40)
    if (b !== undefined) setR(b)
    const c = num(get('y'), 0, 40)
    if (c !== undefined) setY(c)
  })

  const months = y === null ? 0 : Math.round(y * 12)
  const ok = p !== null && p > 0 && r !== null && months >= 1
  const e = useMemo(() => (ok ? emi(p!, r!, months) : null), [ok, p, r, months])
  const share = e ? (e.interest / e.total) * 100 : 0

  return (
    <div className={s.calc}>
      <div className={s.left}>
        <form className={s.inputs} onSubmit={(ev) => ev.preventDefault()} aria-label="Loan inputs">
          <NumField label="Loan amount" prefix="₹" value={p} onChange={setP} max={1e9} size="lg" slider={{ min: 100000, max: 10000000, step: 50000 }} />
          <NumField label="Interest rate, a year" suffix="%" value={r} onChange={setR} max={40} decimals={2} slider={{ min: 5, max: 20, step: 0.05 }} />
          <NumField
            label="Tenure"
            suffix="years"
            value={y}
            onChange={setY}
            max={40}
            decimals={1}
            slider={{ min: 1, max: 30, step: 1 }}
            hint={months >= 1 ? `${grp(months)} monthly instalments. Type 1.5 for eighteen months.` : 'Type the tenure in years; 1.5 means eighteen months.'}
          />
        </form>
        <Assumptions>
          <li>Interest is charged every month on the balance still owed, at one-twelfth of the yearly rate (the “monthly reducing balance” method banks use for home, car and business loans).</li>
          <li>The rate stays fixed for the whole tenure and every instalment is paid on time. A floating rate will change the EMI or the tenure.</li>
          <li>Processing fees, insurance, prepayments and part-disbursals are left out.</li>
          <li>EMI = P × i × (1 + i)ⁿ ÷ ((1 + i)ⁿ − 1), where i is the monthly rate and n the number of instalments. Yearly figures are rounded to the rupee and add up exactly; a bank’s own schedule can differ by a few rupees.</li>
        </Assumptions>
      </div>
      <div className={s.right}>
        <div className={s.key} aria-live="polite">
          <p className={s.keyLabel}>Monthly instalment (EMI)</p>
          <p className={s.keyFig}>{e ? inr(Math.round(e.emi)) : '—'}</p>
          <p className={s.keySub}>{e ? `${grp(e.months)} instalments at ${pct(r!)}% a year` : 'Enter the amount, rate and tenure to see the working.'}</p>
        </div>
        <section className={s.working} aria-label="Working">
          {e ? (
            <>
              <div className={L.sheet}>
                <table className={L.ledger}>
                  <caption>What the loan costs</caption>
                  <tbody>
                    <tr>
                      <th scope="row">Loan amount</th>
                      <td className={L.rs}>{grp(e.principal)}</td>
                    </tr>
                    <tr>
                      <th scope="row">Interest over the tenure</th>
                      <td className={L.rs}>{grp(e.interest)}</td>
                    </tr>
                    <tr className={L.total}>
                      <th scope="row">Total you repay</th>
                      <td className={L.rs}>{grp(e.total)}</td>
                    </tr>
                  </tbody>
                </table>
                <div className={s.barWrap}>
                  <div className={s.bar} role="img" aria-label={`Of every rupee repaid, ${pct(Math.round(100 - share))} paise is principal and ${pct(Math.round(share))} paise is interest`}>
                    <span style={{ width: `${100 - share}%` }} />
                  </div>
                  <p className={s.barKey}>
                    <span>Principal {(100 - share).toFixed(1)}%</span>
                    <span>Interest {share.toFixed(1)}%</span>
                  </p>
                </div>
              </div>
              <div className={`${L.sheet} ${s.scroll}`}>
                <table className={L.ledger}>
                  <caption>Year by year</caption>
                  <thead>
                    <tr>
                      <th scope="col">Year</th>
                      <th scope="col" className={L.num}>
                        Principal ₹
                      </th>
                      <th scope="col" className={L.num}>
                        Interest ₹
                      </th>
                      <th scope="col" className={L.rs}>
                        Balance ₹
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {e.years.map((row) => (
                      <tr key={row.year}>
                        <th scope="row">
                          {row.year}
                          {row.months < 12 && <span className={s.rowSub}> ({row.months} mo)</span>}
                        </th>
                        <td className={L.num}>{grp(row.principal)}</td>
                        <td className={L.num}>{grp(row.interest)}</td>
                        <td className={L.rs}>{grp(row.balance)}</td>
                      </tr>
                    ))}
                    <tr className={L.total}>
                      <th scope="row">Total</th>
                      <td className={L.num}>{grp(e.principal)}</td>
                      <td className={L.num}>{grp(e.interest)}</td>
                      <td className={L.rs}>0</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <Tools />
            </>
          ) : (
            <div className={s.empty}>
              <p>Nothing to work out yet.</p>
              <p>Fill in all three figures; the instalment and the yearly schedule appear as you type.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
