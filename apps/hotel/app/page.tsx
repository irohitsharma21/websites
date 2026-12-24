import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import DayScene from '../components/day/DayScene'
import SiteFooter from '../components/SiteFooter'
import AskButton from '../components/AskButton'
import { rooms, food, reach, weather, walks, policies, resort, pricing } from '../content/stay'
import { pehars } from '../content/pehars'
import s from './page.module.css'

// Each room card shows the part of the same valley view that the room looks at.
const CROP: Record<string, { pos: string; zoom: number }> = {
  oak: { pos: '8% 88%', zoom: 1.7 },
  deodar: { pos: '50% 70%', zoom: 1.3 },
  himdarshan: { pos: '54% 56%', zoom: 2.3 },
  bagicha: { pos: '58% 76%', zoom: 1.8 },
}

export default function Home() {
  return (
    <>
      <main id="main">
        <DayScene />

        <section className={s.again} aria-labelledby="again-h">
          <div className={s.wrap}>
            <h2 id="again-h">Then it is six again, and somebody brings tea.</h2>
            <p>
              That is the whole programme. No activity desk, no DJ night, no infinity pool: fifteen rooms on an old orchard at {resort.altitude}, a kitchen garden,
              three walks and a very long view.
            </p>
          </div>
        </section>

        <section id="rooms" className={s.rooms} aria-labelledby="rooms-h">
          <div className={s.wrap}>
            <header className={s.head}>
              <h2 id="rooms-h">Fifteen rooms, four kinds</h2>
              <p>
                Tariffs are per night for two adults with breakfast, before GST. Friday and Saturday nights cost more; the monsoon costs less. The booking page prices
                every night separately.
              </p>
            </header>
            <ul className={s.roomList}>
              {rooms.map((r) => (
                <li key={r.id} className={s.room}>
                  <figure className={s.view}>
                    <div className={s.viewClip}>
                      <img
                        src={`/valley/l-${r.viewAt}-1280.webp`}
                        srcSet={`/valley/l-${r.viewAt}-1280.webp 1280w, /valley/l-${r.viewAt}-1920.webp 1920w`}
                        sizes="(min-width: 900px) 90vw, 180vw"
                        alt=""
                        width={1920}
                        height={1200}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: CROP[r.id].pos, transformOrigin: CROP[r.id].pos, transform: `scale(${CROP[r.id].zoom})` }}
                      />
                    </div>
                    <figcaption>What it looks at, at {pehars[r.viewAt].name.toLowerCase()}: {r.looksAt.charAt(0).toLowerCase() + r.looksAt.slice(1)}.</figcaption>
                  </figure>
                  <div className={s.roomText}>
                    <p className={s.kind}>{r.kind}</p>
                    <h3>{r.name}</h3>
                    <p className={s.blurb}>{r.blurb}</p>
                    <dl className={s.facts}>
                      <div><dt>Size</dt><dd className="num">{r.sizeSqFt} sq ft</dd></div>
                      <div><dt>Bed</dt><dd>{r.bed}</dd></div>
                      <div><dt>Sleeps</dt><dd>{r.maxAdults} adults{r.maxChildren ? `, ${r.maxChildren} ${r.maxChildren > 1 ? 'children' : 'child'}` : ''}</dd></div>
                      <div><dt>Where</dt><dd>{r.floor}</dd></div>
                    </dl>
                    <p className={s.price}>
                      <span className="num">{formatINR(r.weekday)}</span> a night
                      <span className={s.priceNote}> Sunday to Thursday · <span className="num">{formatINR(r.weekend)}</span> Friday and Saturday</span>
                    </p>
                    <Link href={`/book/?room=${r.id}`} className={s.bookRoom}>
                      Check dates for the {r.name}
                      <svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="table" className={s.table} aria-labelledby="table-h">
          <div className={`${s.wrap} ${s.tableGrid}`}>
            <div>
              <h2 id="table-h">The table</h2>
              <p className={s.lede}>{food.intro}</p>
              <p>{food.timings}</p>
              <p>{food.diet}</p>
              <p>{policies.alcohol}</p>
            </div>
            <div>
              <p className={s.menuHead}>On most days</p>
              <ul className={s.menu}>
                {food.dishes.map((d) => {
                  const [name, rest] = d.split(' (')
                  return (
                    <li key={d}>
                      <span className={s.dish}>{name}</span>
                      {rest ? <span className={s.dishNote}>{rest.replace(')', '')}</span> : null}
                    </li>
                  )
                })}
              </ul>
              <p className={s.menuFoot}>
                Dinner and all-meal plans are {formatINR(pricing.mealPlans[1].adult)} and {formatINR(pricing.mealPlans[2].adult)} per adult per night.
              </p>
            </div>
          </div>
        </section>

        <section id="reach" className={s.reach} aria-labelledby="reach-h">
          <div className={s.wrap}>
            <header className={s.head}>
              <h2 id="reach-h">Getting here</h2>
              <p>The last 60 km climb from the plains through Bhimtal and Ramgarh. It is a good road and a slow one; do it in daylight.</p>
            </header>
            <div className={s.scroll} tabIndex={0} role="region" aria-label="Distances and drive times">
              <table className={s.tbl}>
                <thead>
                  <tr><th scope="col">From</th><th scope="col" className={s.r}>Distance</th><th scope="col">Drive</th><th scope="col">Worth knowing</th></tr>
                </thead>
                <tbody>
                  {reach.map((r) => (
                    <tr key={r.from}>
                      <th scope="row">{r.from}</th>
                      <td className={`num ${s.r}`}>{r.km} km</td>
                      <td className={s.nw}>{r.time}</td>
                      <td>{r.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={s.two}>
              <div>
                <h3>When to come</h3>
                <ul className={s.plain}>
                  {weather.map((w) => (
                    <li key={w.months}>
                      <p className={s.rowHead}><span>{w.months}</span><span className="num">{w.temp}</span></p>
                      <p>{w.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Three walks from the gate</h3>
                <ul className={s.plain}>
                  {walks.map((w) => (
                    <li key={w.name}>
                      <p className={s.rowHead}><span>{w.name}</span><span className="num">{w.length} · {w.time}</span></p>
                      <p>{w.note}</p>
                    </li>
                  ))}
                </ul>
                <h3 className={s.gap}>Good to know</h3>
                <ul className={s.plain}>
                  <li><p className={s.rowHead}><span>Check-in {resort.checkIn}, check-out {resort.checkOut}</span></p><p>{policies.power}</p></li>
                  <li><p className={s.rowHead}><span>Children</span></p><p>{policies.children}</p></li>
                  <li><p className={s.rowHead}><span>Pets</span></p><p>{policies.pets}</p></li>
                  <li><p className={s.rowHead}><span>Cancelling</span></p><p>{policies.cancellation}</p></li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className={s.cta} aria-labelledby="cta-h">
          <img className={s.ctaImg} src="/valley/l-6-1280.webp" srcSet="/valley/l-6-1280.webp 1280w, /valley/l-6-1920.webp 1920w" sizes="100vw" alt="" width={1920} height={1200} loading="lazy" decoding="async" />
          <div className={`${s.wrap} ${s.ctaIn}`}>
            <h2 id="cta-h">Stay for all eight.</h2>
            <p>Two nights is the least that makes sense: one day to arrive, one to do nothing properly.</p>
            <p className={s.ctaLinks}>
              <Link href="/book/" className={s.sunBtn}>Check dates and prices</Link>
              <AskButton className={s.ghostBtn}>Ask the website assistant</AskButton>
            </p>
            <p className={s.demo}>Bookings on this site are a demo: nothing is sent and no room is held.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
