'use client'
import { useId, useState } from 'react'
import Link from 'next/link'
import { gst } from '@/lib/calc'
import { grp, split } from '@/lib/format'
import { Arrow } from './Shell'
import s from './QuickGst.module.css'

const RATES = [5, 18, 40]

function Fig({ label, v, strong }: { label: string; v: number | null; strong?: boolean }) {
  const [r, p] = v === null ? ['—', ''] : split(v)
  return (
    <div className={s.fig} data-strong={strong || undefined}>
      <dt>{label}</dt>
      <dd>
        {r}
        {p && <span className={s.ps}>.{p}</span>}
      </dd>
    </div>
  )
}

/** One line of working on the home page: type a figure, see the invoice. */
export function QuickGst() {
  const id = useId()
  const [text, setText] = useState('1,00,000')
  const [rate, setRate] = useState(18)
  const amount = text.trim() === '' ? null : Number(text.replace(/[^\d.]/g, ''))
  const ok = amount !== null && Number.isFinite(amount) && amount > 0
  const g = ok ? gst(amount!, rate, 'add', 'intra') : null
  return (
    <section className={s.strip} aria-labelledby={`${id}-t`}>
      <div className={s.inner}>
        <div className={s.ask}>
          <h2 id={`${id}-t`} className={s.title}>
            Try a figure
          </h2>
          <div className={s.controls}>
            <label className={s.amount}>
              <span className="sr">Amount before GST, in rupees</span>
              <span aria-hidden="true" className={s.rupee}>
                ₹
              </span>
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={text}
                onChange={(e) => {
                  const t = e.target.value.replace(/[^\d.]/g, '').slice(0, 12)
                  setText(t)
                }}
                onBlur={() => {
                  if (ok) setText(grp(amount!, Number.isInteger(amount) ? 0 : 2))
                }}
              />
            </label>
            <fieldset className={s.rates}>
              <legend className="sr">GST rate</legend>
              {RATES.map((r) => (
                <label key={r}>
                  <input type="radio" name={`${id}-rate`} checked={rate === r} onChange={() => setRate(r)} />
                  <span>{r}%</span>
                </label>
              ))}
            </fieldset>
          </div>
        </div>
        <dl className={s.figs} aria-live="polite">
          <Fig label="Taxable value" v={g ? g.taxable : null} />
          <Fig label={`CGST ${rate / 2}%`} v={g ? g.cgst : null} />
          <Fig label={`UTGST ${rate / 2}%`} v={g ? g.sgst : null} />
          <Fig label="Invoice total ₹" v={g ? g.total : null} strong />
        </dl>
        <Link className={s.link} href={ok ? `/calculators/gst/?a=${amount}&r=${rate}&m=add&s=intra` : '/calculators/gst/'}>
          <span>Full GST calculator: take tax out, IGST, other rates</span>
          <Arrow />
        </Link>
      </div>
    </section>
  )
}
