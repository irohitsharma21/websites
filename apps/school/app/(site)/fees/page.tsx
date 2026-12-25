import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { FeeEstimator } from '@/components/FeeEstimator'
import { PageHead } from '@/components/PageHead'
import { Bit } from '@/components/Scene'
import { feeGroups, oneTime } from '@/content/school'
import s from './fees.module.css'

export const metadata = {
  title: 'Fees and fee estimator',
  description:
    'Work out the fees for your child at Sheesham Grove School: class, bus zone, sibling concession and evening coaching, with term and year totals and what is included.',
}

export default function Fees() {
  return (
    <>
      <PageHead title="What it will cost, to the rupee.">
        Fees are paid in three terms: April, August and December. Choose the class and what you need, and the totals
        change as you go.
      </PageHead>

      <section className="section">
        <div className="wrap">
          <FeeEstimator />
        </div>
      </section>

      <section className="section soft">
        <div className={`wrap ${s.cols}`}>
          <div>
            <h2>The whole fee card</h2>
            <p className="lede">For parents who would rather read a table. Session 2027–28.</p>
            <div className="side">
              <Bit name="cards/coins" sizes="(min-width: 900px) 38vw, 100vw" />
            </div>
          </div>
          <div className={s.tableWrap}>
            <table className={s.card}>
              <thead>
                <tr>
                  <th scope="col">Classes</th>
                  <th scope="col">Tuition a term</th>
                  <th scope="col">Activities and exams, a year</th>
                </tr>
              </thead>
              <tbody>
                {feeGroups.map((g) => (
                  <tr key={g.id}>
                    <th scope="row">{g.label}</th>
                    <td>{formatINR(g.tuition)}</td>
                    <td>{formatINR(g.annual)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className={s.notes}>
              <li>
                New admissions pay {formatINR(oneTime.admission)} once, and a deposit of {formatINR(oneTime.deposit)} that
                is returned in full when the child leaves the school.
              </li>
              <li>Each term is due by the 10th of its first month. After the 20th, ₹50 a day is added, up to ₹500.</li>
              <li>Pay at the office by cheque, bank transfer or UPI. The school does not take cash above ₹5,000.</li>
              <li>If a child leaves mid-term, the remaining full months of bus and coaching fees are returned.</li>
            </ul>
            <p className={s.next}>
              <Link href="/admissions/" className="go">
                Admission steps and dates
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
