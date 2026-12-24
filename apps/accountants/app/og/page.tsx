import { gst } from '@/lib/calc'
import { split } from '@/lib/format'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  const g = gst(100000, 18, 'add', 'intra')
  const rows: [string, number][] = [
    ['Taxable value', g.taxable],
    ['CGST at 9%', g.cgst],
    ['UTGST at 9%', g.sgst],
  ]
  return (
    <div className={s.og}>
      <div className={s.left}>
        <p className={s.name}>Kathuria Bisht &amp; Co.</p>
        <p className={s.sub}>
          Chartered Accountants
          <br />
          Sector 34, Chandigarh
        </p>
        <p className={s.line}>Know what you owe before it is due.</p>
      </div>
      <div className={s.sheet}>
        {rows.map(([l, v]) => {
          const [r, p] = split(v)
          return (
            <div key={l} className={s.row}>
              <span>{l}</span>
              <span className={s.rs}>{r}</span>
              <span className={s.ps}>{p}</span>
            </div>
          )
        })}
        <div className={`${s.row} ${s.total}`}>
          <span>Total ₹</span>
          <span className={s.rs}>{split(g.total)[0]}</span>
          <span className={s.ps}>{split(g.total)[1]}</span>
        </div>
      </div>
    </div>
  )
}
