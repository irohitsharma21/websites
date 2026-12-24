import Link from 'next/link'
import { Arrow, Shell } from '@/components/Shell'
import { emi, gst, sip } from '@/lib/calc'
import { grp, split } from '@/lib/format'
import L from '@/components/ledger.module.css'
import s from './index.module.css'

export const metadata = {
  title: 'Calculators: GST, EMI and SIP',
  description: 'Three calculators that show their working and state what they assume: GST, loan EMI and SIP.',
  alternates: { canonical: '/calculators/' },
}

export default function Page() {
  const g = gst(118000, 18, 'remove', 'intra')
  const e = emi(800000, 9.25, 60)
  const v = sip(5000, 12, 20)
  const [gr, gp] = split(g.taxable)
  const [tr, tp] = split(g.cgst)
  const [ir, ip] = split(g.total)
  return (
    <Shell current="calculators">
      <div className={s.wrap}>
        <header className={s.head}>
          <h1>Work out the figure yourself</h1>
          <p>Three calculators, each on one page. They update as you type, say plainly what they assume, print cleanly, and keep your figures in the link so you can send the working to someone.</p>
        </header>
        <ul className={s.list}>
          <li>
            <Link href="/calculators/gst/" className={s.item}>
              <div className={s.text}>
                <h2>GST</h2>
                <p>Add GST to a price or take it out of a total. CGST and SGST/UTGST or IGST, to the paisa, with the amount in words.</p>
                <span className={s.go}>
                  Open the GST calculator <Arrow />
                </span>
              </div>
              <div className={`${L.sheet} ${s.sheet}`}>
                <table className={L.ledger}>
                  <caption>₹1,18,000 with 18% GST inside it</caption>
                  <tbody>
                    <tr><th scope="row">Taxable value</th><td className={L.rs}>{gr}</td><td className={L.ps}>{gp}</td></tr>
                    <tr><th scope="row">CGST at 9%</th><td className={L.rs}>{tr}</td><td className={L.ps}>{tp}</td></tr>
                    <tr><th scope="row">SGST / UTGST at 9%</th><td className={L.rs}>{tr}</td><td className={L.ps}>{tp}</td></tr>
                    <tr className={L.total}><th scope="row">Invoice total</th><td className={L.rs}>{ir}</td><td className={L.ps}>{ip}</td></tr>
                  </tbody>
                </table>
              </div>
            </Link>
          </li>
          <li>
            <Link href="/calculators/emi/" className={s.item}>
              <div className={s.text}>
                <h2>EMI</h2>
                <p>The monthly instalment on a home, car or business loan, the interest over its life, and a schedule for every year.</p>
                <span className={s.go}>
                  Open the EMI calculator <Arrow />
                </span>
              </div>
              <div className={`${L.sheet} ${s.sheet}`}>
                <table className={L.ledger}>
                  <caption>₹8,00,000 car loan at 9.25% for 5 years</caption>
                  <tbody>
                    <tr><th scope="row">Monthly instalment</th><td className={L.rs}>{grp(Math.round(e.emi))}</td></tr>
                    <tr><th scope="row">Loan amount</th><td className={L.rs}>{grp(e.principal)}</td></tr>
                    <tr><th scope="row">Interest over 5 years</th><td className={L.rs}>{grp(e.interest)}</td></tr>
                    <tr className={L.total}><th scope="row">Total you repay</th><td className={L.rs}>{grp(e.total)}</td></tr>
                  </tbody>
                </table>
              </div>
            </Link>
          </li>
          <li>
            <Link href="/calculators/sip/" className={s.item}>
              <div className={s.text}>
                <h2>SIP</h2>
                <p>What a monthly investment could grow to at the return you assume, year by year, with an optional yearly step-up. Returns are not guaranteed.</p>
                <span className={s.go}>
                  Open the SIP calculator <Arrow />
                </span>
              </div>
              <div className={`${L.sheet} ${s.sheet}`}>
                <table className={L.ledger}>
                  <caption>₹5,000 a month for 20 years, if it earns 12%</caption>
                  <tbody>
                    <tr><th scope="row">You put in</th><td className={L.rs}>{grp(v.invested)}</td></tr>
                    <tr><th scope="row">Estimated growth</th><td className={L.rs}>{grp(v.gain)}</td></tr>
                    <tr className={L.total}><th scope="row">Estimated value</th><td className={L.rs}>{grp(v.value)}</td></tr>
                  </tbody>
                </table>
              </div>
            </Link>
          </li>
        </ul>
      </div>
    </Shell>
  )
}
