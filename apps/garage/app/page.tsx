import Link from 'next/link'
import { Corner } from '@/components/Corner'
import { Menu } from '@/components/Menu'
import { Torque } from '@/components/Torque'
import { BeforeAfter } from '@/components/BeforeAfter'
import { DetailingTable } from '@/components/DetailingTable'
import { Arrow } from '@/components/icons'
import { allJobs, business, PICKUP_FEE, PICKUP_FREE_ABOVE } from '@/content/services'
import { formatINR } from '@rohit/kit/inr'
import s from './home.module.css'

const day = [
  ['9:00', 'Drop it, or we collect it within 8 km.'],
  ['9:40', 'On the lift. Photos of every worn part on WhatsApp.'],
  ['Yes?', 'Nothing starts until you approve it, line by line.'],
  ['1:00', 'Old parts boxed and put in your boot.'],
  ['5:30', 'Test drive, wash, keys. The bill matches the estimate.'],
] as const

export default function Home() {
  return (
    <main id="main">
      <Corner />

      <section id="menu" className={s.menu} aria-labelledby="menu-h">
        <div className={s.menuHead}>
          <h2 id="menu-h" className={`display ${s.h2}`}>
            Price
            <br />
            list
          </h2>
          <p className={s.menuNote}>One card per part: its first job, priced for the car size you chose above. Parts and labour, before GST.</p>
        </div>
        <Menu />
        <div className={s.menuFoot}>
          <Link href="/estimate/" className="btn">
            All {allJobs.length} jobs, line by line <Arrow />
          </Link>
        </div>
      </section>

      <Torque />

      <section id="detailing" className={s.detail} aria-labelledby="detail-h">
        <div className={s.detailTop}>
          <h2 id="detail-h" className={`display ${s.h2}`}>
            Drag the
            <br />
            dirt <span className={s.hot}>off.</span>
          </h2>
          <div className={s.wipe}>
            <BeforeAfter />
            <p className={s.cap}>An illustration: one render of one wheel, dusty and clean. Detailing happens in two closed bays, walled off from the grinding.</p>
          </div>
        </div>
        <DetailingTable />
      </section>

      <section className={s.day} aria-labelledby="day-h">
        <h2 id="day-h" className={`display ${s.dayH}`}>
          One day, five moments
        </h2>
        <ol className={s.hours}>
          {day.map(([t, d]) => (
            <li key={t} className={s.hour}>
              <span className={`display ${s.time}`}>{t}</span>
              <p>{d}</p>
            </li>
          ))}
        </ol>
        <p className={s.pick}>
          Pick-up and drop {formatINR(PICKUP_FEE)}. Free on jobs above {formatINR(PICKUP_FREE_ABOVE)}.
        </p>
      </section>

      <section id="visit" className={s.visit} aria-labelledby="visit-h">
        <img className={s.tyre} src="/parts/tyre.webp" width={560} height={560} alt="" loading="lazy" decoding="async" />
        <h2 id="visit-h" className={`display ${s.visitH}`}>
          Sector 63
        </h2>
        <div className={s.visitGrid}>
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
            <Link href="/book/" className="btn ink">
              Book a bay slot <Arrow />
            </Link>
            <Link href="/estimate/" className={`btn ${s.btnRed}`}>
              Build an estimate <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
