import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { MenuExperience } from '@/components/MenuExperience'
import { Service } from '@/components/Service'
import { Interlude } from '@/components/Interlude'
import { Plate } from '@/components/Plate'
import { brand, hoursRows } from '@/content/site'
import { tasting } from '@/content/menu'
import s from './page.module.css'

export default function Home() {
  return (
    <>
      <Service />
      <MenuExperience />
      <Interlude />

      <div className={s.rest}>
        <section className={s.band} aria-labelledby="h-long">
          <div className={s.lead}>
            <h2 id="h-long">{tasting.name}, the long menu</h2>
            <Plate frame="korma" alt="Purani Dilli korma in a copper handi, from above" />
          </div>
          <div className={s.col}>
            <p className={s.big}>{tasting.line}</p>
            <dl className={s.figs}>
              <div><dt>Per person</dt><dd className="tnum">{formatINR(tasting.price)}</dd></div>
              <div><dt>Vegetarian</dt><dd className="tnum">{formatINR(tasting.vegPrice)}</dd></div>
              <div><dt>Last order</dt><dd className="tnum">{tasting.lastOrder}</dd></div>
            </dl>
            <p className={s.small}>Ask for it when you book, or at the table before you order. A Jain Dastarkhwan needs a day’s notice.</p>
          </div>
        </section>

        <section className={s.band} id="hours" aria-labelledby="h-hours">
          <div className={s.lead}>
            <h2 id="h-hours">Hours</h2>
            <Plate frame="arrival" alt="A brass cover waiting on a thali before service" />
          </div>
          <div className={s.col}>
            <table className={s.hours}>
              <tbody>
                {hoursRows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td>{r.days}</td>
                    <td className="tnum">{r.time}</td>
                    <td className={s.dim}>{r.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={s.band} id="visit" aria-labelledby="h-visit">
          <div className={s.lead}>
            <h2 id="h-visit">Find us</h2>
            <Plate frame="khameeri" alt="Khameeri roti in a cloth-lined basket" />
          </div>
          <div className={s.col}>
            <p className={s.big}>
              {brand.address}. We are on the inner side of the market square, between the tea merchants and the antique dealers. Look for the brass lamp by the door.
            </p>
            <ul className={s.ways}>
              <li><strong>By Metro</strong><span>Supreme Court station on the Blue Line is about a kilometre and a half away; an auto takes six or seven minutes. Khan Market on the Violet Line is a little further.</span></li>
              <li><strong>By car</strong><span>Turn in from Mathura Road at the Sunder Nagar crossing. Valet from 6:45 pm. The market car park is easy after eight.</span></li>
              <li><strong>On foot</strong><span>Five minutes from the Zoo gate and the Purana Qila lake.</span></li>
            </ul>
          </div>
        </section>

        <section className={s.band} id="private" aria-labelledby="h-private">
          <div className={s.lead}>
            <h2 id="h-private">The Baithak, for private dinners</h2>
            <Plate frame="tehri" alt="A lagan of tehri with raita beside it" />
          </div>
          <div className={s.col}>
            <p className={s.big}>One long table for nine to fourteen, behind a carved jaali screen off the main room. Your own captain, your own pace, and the kitchen sends the dishes whole to be served at the table.</p>
            <dl className={s.figs}>
              <div><dt>Set menus from</dt><dd className="tnum">{formatINR(4200)}<small> a person</small></dd></div>
              <div><dt>Minimum at dinner</dt><dd className="tnum">{formatINR(45000)}</dd></div>
              <div><dt>Seats</dt><dd className="tnum">9–14</dd></div>
            </dl>
            <p className={s.small}>For fifteen to forty guests we close the whole room, at weekday lunch only.</p>
            <Link href="/book/?party=10" className="btn btn-line">Ask about the Baithak</Link>
          </div>
        </section>

        <section className={`${s.band} ${s.last}`} id="book" aria-labelledby="h-book">
          <div className={s.lead}>
            <h2 id="h-book">How to book</h2>
            <Plate frame="phirni" alt="Two clay shikoras of kesar phirni" />
          </div>
          <div className={s.col}>
            <ol className={s.rules}>
              <li>Book online up to thirty days ahead. It takes a minute and you choose where you sit.</li>
              <li>We hold a table for fifteen minutes. If you are running late, ring us and we will keep it.</li>
              <li>Four tables are kept back every evening for people who walk in.</li>
              <li>Prefer to speak to someone? Call <span className="tnum">{brand.phone}</span> between 11 am and 10 pm.</li>
            </ol>
            <Link href="/book/" className="btn">Book a table</Link>
          </div>
        </section>
      </div>
    </>
  )
}
