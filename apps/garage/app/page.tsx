import Link from 'next/link'
import { Corner } from '@/components/Corner'
import { DetailingTable } from '@/components/DetailingTable'
import { Arrow } from '@/components/icons'
import { business, PICKUP_FEE, PICKUP_FREE_ABOVE } from '@/content/services'
import { formatINR } from '@rohit/kit/inr'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import s from './home.module.css'

const day = [
  ['9:00 am', 'Drop the car', `Or we collect it from anywhere within 8 km: ${formatINR(PICKUP_FEE)}, free on jobs above ${formatINR(PICKUP_FREE_ABOVE)}.`],
  ['9:40 am', 'It goes up on the lift', 'You get photographs of every worn part on WhatsApp, each with its line in the estimate.'],
  ['You decide', 'Nothing starts without a yes', 'Approve the whole estimate or only some lines. We do not open, order or replace anything else.'],
  ['1:00 pm', 'Old parts go in your boot', 'Boxed and labelled. You paid for the new ones, so you see what came off.'],
  ['5:30 pm', 'Test drive, wash, handover', 'The bill matches the estimate line by line. If something changed, you heard about it before we did it.'],
] as const

export default function Home() {
  return (
    <main id="main">
      <Corner />

      <section id="detailing" className={s.detail}>
        <div className={s.detailHead}>
          <div>
            <h2 className={`display ${s.h2}`}>
              The part of
              <br />
              the job you
              <br />
              can <span className={s.red}>see.</span>
            </h2>
            <p className={s.copy}>
              Detailing happens in two closed bays at the back, lit like a paint booth and kept away from the grinding. A ceramic coat laid down next to an angle grinder is money wasted, so we built a wall.
            </p>
          </div>
          <Picture
            img={(images as Record<string, ImgEntry>)['detail/alloy']}
            alt="The same wheel close up after detailing: clean alloy spokes, a red caliper behind them and a dressed tyre"
            sizes="(min-width: 860px) 42vw, 100vw"
            className={s.shot}
            placeholder="color"
          />
        </div>
        <DetailingTable />
      </section>

      <section className={s.day} aria-labelledby="day-h">
        <h2 id="day-h" className={`display ${s.h2}`}>
          One day at Girari
        </h2>
        <ol className={s.hours}>
          {day.map(([t, h, d]) => (
            <li key={h} className={s.hour}>
              <span className={`display ${s.time}`}>{t}</span>
              <div>
                <h3 className={s.h3}>{h}</h3>
                <p>{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="visit" className={s.visit}>
        <div className={s.stripe} aria-hidden />
        <div className={s.visitGrid}>
          <h2 className={`display ${s.h2} ${s.visitH}`}>
            Sector 63,
            <br />
            Noida
          </h2>
          <dl className={s.facts}>
            <div>
              <dt>Workshop</dt>
              <dd>{business.address}</dd>
            </div>
            {business.hours.map(([d, t]) => (
              <div key={d}>
                <dt>{d}</dt>
                <dd className="num">{t}</dd>
              </div>
            ))}
            <div>
              <dt>Bays</dt>
              <dd>{business.bays}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd className="num">{business.phone}</dd>
            </div>
          </dl>
          <div className={s.visitCta}>
            <Link href="/book/" className="btn">
              Book a bay slot <Arrow />
            </Link>
            <Link href="/estimate/" className="btn ink">
              Build an estimate <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
