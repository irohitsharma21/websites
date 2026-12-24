import Booking from '@/components/Booking'
import { Footer, Header } from '@/components/Chrome'
import { business } from '@/content/salon'
import s from './page.module.css'

const CARE = [
  ['Combs, brushes, clips', 'Washed, then fifteen minutes in the UV cabinet after every client. Ask and we will open it for you.'],
  ['Towels and capes', 'One client, one wash at 60 °C. The strip round your neck is paper and goes in the bin.'],
  ['Files and buffers', 'New for each manicure and pedicure. Take yours home or watch us throw it away.'],
  ['Wax', 'One stick, one dip. A stick never goes back in the pot.'],
  ['Colour', 'Ammonia-free unless you ask otherwise. First colour with us? Come by 48 hours ahead for a patch test: five minutes, no charge.'],
  ['Massage oil', 'Cold-pressed coconut, almond or sesame, warmed to order. Tell us about a nut allergy and we switch.'],
] as const

const WEEK = [
  ['Monday', '10 am – 8 pm'],
  ['Tuesday', 'Closed'],
  ['Wednesday', '10 am – 8 pm'],
  ['Thursday', '10 am – 8 pm'],
  ['Friday', '10 am – 8 pm'],
  ['Saturday', '10 am – 8 pm'],
  ['Sunday', '10 am – 8 pm'],
] as const

export default function Home() {
  return (
    <>
      <a className="skip" href="#what">
        Skip to booking
      </a>
      <Header />
      <main>
        <section className={s.intro}>
          <h1>Everything done in one sitting.</h1>
          <p>
            Add what you would like: a cut, a colour, a facial, a champi. The ribbon gathers it into one appointment with one person, and keeps count of
            the time and the bill.
          </p>
        </section>
        <noscript>
          <p className={s.noscript}>The booking below needs JavaScript. Without it, call the desk on {business.phone} and we will write you in.</p>
        </noscript>

        <Booking />

        <section className={s.care} id="care" aria-labelledby="care-h">
          <div className={s.careIn}>
            <h2 id="care-h">What touches you is clean. You can ask to see it.</h2>
            <dl className={s.careList}>
              {CARE.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={s.visit} id="visit" aria-labelledby="visit-h">
          <div className={s.visitText}>
            <h2 id="visit-h">Come by.</h2>
            <p className={s.addr}>
              {business.full}
              <br />
              {business.address}
            </p>
            <p>
              Desk <span className={s.num}>{business.phone}</span>
            </p>
            <p>
              The lane beside us takes about six cars; the market parking is a two-minute walk. Pay at the desk by card, UPI or cash. Running late? Call,
              and we hold the chair for fifteen minutes.
            </p>
          </div>
          <table className={s.hours}>
            <caption>Opening hours. The last appointment starts at 7:30 pm.</caption>
            <tbody>
              {WEEK.map(([d, h]) => (
                <tr key={d} data-shut={h === 'Closed' || undefined}>
                  <th scope="row">{d}</th>
                  <td>{h}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
      <Footer clearBar />
    </>
  )
}
