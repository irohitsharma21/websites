'use client'
import { useMemo, useState } from 'react'
import { gst, type GstMode, type GstSupply } from '@/lib/calc'
import { inr, pct, rupeesInWords, split } from '@/lib/format'
import { num, useQuery } from '@/lib/useQuery'
import { Assumptions, Key, NumField, Seg, Tools } from './Field'
import L from '../ledger.module.css'
import s from './calc.module.css'

const RATES = ['5', '18', '40', '3', '0.25', 'other'] as const
type RateKey = (typeof RATES)[number]

function Row({ label, v, total, sub }: { label: string; v: number; total?: boolean; sub?: string }) {
  const [r, p] = split(v)
  return (
    <tr className={total ? L.total : undefined}>
      <th scope="row">
        {label}
        {sub && <span className={s.rowSub}> {sub}</span>}
      </th>
      <td className={L.rs}>{r}</td>
      <td className={L.ps}>{p}</td>
    </tr>
  )
}

export function GstCalc() {
  const [amount, setAmount] = useState<number | null>(100000)
  const [rateKey, setRateKey] = useState<RateKey>('18')
  const [other, setOther] = useState<number | null>(12)
  const [mode, setMode] = useState<GstMode>('add')
  const [supply, setSupply] = useState<GstSupply>('intra')
  const rate = rateKey === 'other' ? other : Number(rateKey)

  useQuery({ a: amount, r: rate, m: mode, s: supply }, (get) => {
    const a = num(get('a'), 0, 1e11)
    if (a !== undefined) setAmount(a)
    const r = num(get('r'), 0, 100)
    if (r !== undefined) {
      const k = RATES.find((x) => x !== 'other' && Number(x) === r)
      if (k) setRateKey(k)
      else {
        setRateKey('other')
        setOther(r)
      }
    }
    if (get('m') === 'remove') setMode('remove')
    if (get('s') === 'inter') setSupply('inter')
  })

  const ok = amount !== null && amount > 0 && rate !== null
  const g = useMemo(() => (ok ? gst(amount!, rate!, mode, supply) : null), [ok, amount, rate, mode, supply])
  const half = rate === null ? '' : pct(rate / 2)

  return (
    <div className={s.calc}>
      <div className={s.left}>
        <form className={s.inputs} onSubmit={(e) => e.preventDefault()} aria-label="GST inputs">
          <Seg
            legend="What is the amount you have?"
            name="gst-mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'add', label: 'Before GST', sub: 'add tax on top' },
              { value: 'remove', label: 'GST included', sub: 'take tax out' },
            ]}
          />
          <NumField label={mode === 'add' ? 'Taxable value' : 'Invoice total, GST included'} prefix="₹" value={amount} onChange={setAmount} max={1e11} decimals={2} size="lg" />
          <Seg
            legend="GST rate"
            name="gst-rate"
            value={rateKey}
            onChange={setRateKey}
            compact
            options={[
              { value: '5', label: '5%' },
              { value: '18', label: '18%' },
              { value: '40', label: '40%' },
              { value: '3', label: '3%' },
              { value: '0.25', label: '0.25%' },
              { value: 'other', label: 'Other' },
            ]}
          />
          {rateKey === 'other' && <NumField label="Rate you want to use" suffix="%" value={other} onChange={setOther} max={100} decimals={3} hint="For example 12 or 28 for an invoice dated before 22 September 2025." />}
          <Seg
            legend="Where is the buyer?"
            name="gst-supply"
            value={supply}
            onChange={setSupply}
            options={[
              { value: 'intra', label: 'Same state or UT', sub: 'CGST + SGST / UTGST' },
              { value: 'inter', label: 'Another state', sub: 'IGST' },
            ]}
          />
        </form>
        <Assumptions>
          <li>Rates offered are the main slabs in force on 25 December 2026: 5% and 18%, 40% for sin and luxury goods, 3% for gold and silver, 0.25% for rough diamonds. Slabs changed on 22 September 2025; use “Other” for older invoices.</li>
          <li>Within a state the tax splits equally into CGST and SGST. In Chandigarh and other Union Territories without a legislature the second half is UTGST.</li>
          <li>Each tax head is rounded to the nearest paisa on its own, as on an invoice. Cess, TCS and round-off of the invoice total are left out.</li>
          <li>The right rate depends on the HSN or SAC code of what you sell. If you are unsure, ask before you bill.</li>
        </Assumptions>
      </div>
      <div className={s.right}>
        <Key
          label={mode === 'add' ? 'Invoice total' : 'Taxable value'}
          value={g ? (mode === 'add' ? g.total : g.taxable) : null}
          paise
          sub={g ? `GST in it: ${inr(g.tax, 2)} at ${pct(rate!)}%` : 'Enter an amount to see the working.'}
          parts={
            g
              ? supply === 'intra'
                ? [
                    { label: 'Taxable', v: g.taxable },
                    { label: 'CGST', v: g.cgst },
                    { label: 'SGST/UTGST', v: g.sgst },
                  ]
                : [
                    { label: 'Taxable', v: g.taxable },
                    { label: 'IGST', v: g.igst },
                  ]
              : undefined
          }
        />
        <section className={s.working} aria-label="Working">
          {g ? (
            <>
              <div className={L.sheet}>
                <table className={L.ledger}>
                  <caption>Tax invoice working</caption>
                  <thead>
                    <tr>
                      <th scope="col">Particulars</th>
                      <th scope="col" className={L.rs}>
                        ₹
                      </th>
                      <th scope="col" className={L.ps}>
                        p
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <Row label="Taxable value" v={g.taxable} />
                    {supply === 'intra' ? (
                      <>
                        <Row label={`CGST at ${half}%`} v={g.cgst} />
                        <Row label={`SGST / UTGST at ${half}%`} v={g.sgst} />
                      </>
                    ) : (
                      <Row label={`IGST at ${pct(rate!)}%`} v={g.igst} />
                    )}
                    <Row label="Invoice total" v={g.total} total />
                  </tbody>
                </table>
                <p className={L.words}>{rupeesInWords(g.total)}</p>
              </div>
              <Tools />
            </>
          ) : (
            <div className={s.empty}>
              <p>Nothing to work out yet.</p>
              <p>Type an amount{rate === null ? ' and a rate' : ''}; the split appears here as you type.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
