'use client'
import Link from 'next/link'
import { emi, gst, sip } from '@/lib/calc'
import { inr } from '@/lib/format'
import { useSeen } from '@/lib/scroll'
import { Arrow } from './Shell'
import s from './CalcShow.module.css'

/** The three calculators, each with its answer drawn as something that moves when it comes into view. */
export function CalcShow() {
  const [ref, seen] = useSeen<HTMLUListElement>()
  const g = gst(100000, 18, 'add', 'intra')
  const e = emi(2500000, 8.5, 240)
  const v = sip(10000, 12, 15)
  const share = Math.round((e.interest / e.total) * 1000) / 10
  const top = v.value
  const n = v.years.length
  const pt = (i: number, val: number) => `${((i / n) * 100).toFixed(2)},${(40 - (val / top) * 37).toFixed(2)}`
  const val = ['0,40', ...v.years.map((y, i) => pt(i + 1, y.value))]
  const inv = ['0,40', ...v.years.map((y, i) => pt(i + 1, y.invested))]
  return (
    <ul className={s.show} ref={ref} data-in={seen || undefined}>
      <li>
        <Link href="/calculators/gst/" className={s.panel}>
          <span className={s.name}>GST</span>
          <span className={s.given}>₹1,00,000 at 18%, sold within Chandigarh</span>
          <span className={s.viz} aria-hidden="true">
            <span className={s.gbar}>
              <i style={{ flexGrow: g.taxable }} />
              <i style={{ flexGrow: g.cgst }} />
              <i style={{ flexGrow: g.sgst }} />
            </span>
            <span className={s.gkey}>
              <span>Taxable 1,00,000</span>
              <span>CGST 9,000</span>
              <span>UTGST 9,000</span>
            </span>
          </span>
          <span className={s.fig}>
            <small>Invoice total</small>
            {inr(g.total, 2)}
          </span>
          <span className={s.go}>
            Open the GST calculator <Arrow />
          </span>
        </Link>
      </li>
      <li>
        <Link href="/calculators/emi/" className={s.panel}>
          <span className={s.name}>EMI</span>
          <span className={s.given}>₹25,00,000 at 8.5% for 20 years</span>
          <span className={s.viz} aria-hidden="true">
            <svg className={s.donut} viewBox="0 0 120 120" focusable="false">
              <circle cx="60" cy="60" r="46" className={s.ringBase} />
              <circle cx="60" cy="60" r="46" pathLength={100} className={s.ringInt} style={{ strokeDasharray: `${share} 100`, ['--len' as string]: share }} />
            </svg>
            <span className={s.dkey}>
              <b>{share}%</b> of what you repay is interest
            </span>
          </span>
          <span className={s.fig}>
            <small>Every month</small>
            {inr(Math.round(e.emi))}
          </span>
          <span className={s.go}>
            Open the EMI calculator <Arrow />
          </span>
        </Link>
      </li>
      <li>
        <Link href="/calculators/sip/" className={s.panel}>
          <span className={s.name}>SIP</span>
          <span className={s.given}>₹10,000 a month for 15 years, at 12%</span>
          <span className={s.viz} aria-hidden="true">
            <svg className={s.curve} viewBox="0 0 100 40" preserveAspectRatio="none" focusable="false">
              <path d={`M${val.join(' L')} L100,40 Z`} className={s.area} />
              <path d={`M${inv.join(' L')}`} className={s.inv} />
              <path d={`M${val.join(' L')}`} className={s.val} />
            </svg>
          </span>
          <span className={s.fig}>
            <small>Estimated value, not guaranteed</small>
            {inr(v.value)}
          </span>
          <span className={s.go}>
            Open the SIP calculator <Arrow />
          </span>
        </Link>
      </li>
    </ul>
  )
}
