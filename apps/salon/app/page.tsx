import { Picture } from '@rohit/kit/picture'
import Booking from '@/components/Booking'
import Care from '@/components/Care'
import Hero from '@/components/Hero'
import images from '@/content/images.json'
import { Footer, Header } from '@/components/Chrome'
import { business } from '@/content/salon'
import s from './page.module.css'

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
      <Header over />
      <main>
        <Hero />
        <noscript>
          <p className={s.noscript}>The booking below needs JavaScript. Without it, call the desk on {business.phone} and we will write you in.</p>
        </noscript>

        <Booking />

        <Care />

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
            <p>Six cars fit in the lane beside us. Pay at the desk by card, UPI or cash. Running late? Call, and we hold the chair for fifteen minutes.</p>
          </div>
          <div className={s.hands}>
            <Picture img={images.hands} alt="Hands fixing a clip over foils during a hair colour" sizes="(min-width: 900px) 44vw, 100vw" className={s.handsPic} />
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
