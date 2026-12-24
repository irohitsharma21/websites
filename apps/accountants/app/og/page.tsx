import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <div className={s.og}>
      <p className={s.name}>Kathuria Bisht &amp; Co.</p>
      <p className={s.sub}>Chartered Accountants · Chandigarh</p>
      <p className={s.giant}>
        <span>₹</span>18,000
      </p>
      <div className={s.sheet}>
        <p className={s.head}>GST return, working</p>
        <p className={s.row}>
          <span>Sales</span>
          <span>1,00,000.00</span>
        </p>
        <p className={s.row}>
          <span>CGST at 9%</span>
          <span>9,000.00</span>
        </p>
        <p className={s.row}>
          <span>UTGST at 9%</span>
          <span>9,000.00</span>
        </p>
        <span className={s.stamp}>FILED</span>
      </div>
      <p className={s.line}>Know what you owe before it is due.</p>
    </div>
  )
}
