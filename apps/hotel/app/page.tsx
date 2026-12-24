import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import DayScene from '../components/day/DayScene'
import SiteFooter from '../components/SiteFooter'
import AskButton from '../components/AskButton'
import { rooms, food, reach, weather, walks, policies, resort, pricing } from '../content/stay'
import { pehars } from '../content/pehars'
import s from './page.module.css'

// Each room is shown by what it looks at: the same valley, at the hour that suits it, framed differently.
const FRAME: Record<string, { origin: string; zoom: number; ink: string; dark: boolean }> = {
  oak: { origin: '6% 78%', zoom: 1.3, ink: '#10243a', dark: false },
  deodar: { origin: '50% 60%', zoom: 1.06, ink: '#11263a', dark: false },
  himdarshan: { origin: '56% 52%', zoom: 1.45, ink: '#2a1f3d', dark: false },
  bagicha: { origin: '60% 72%', zoom: 1.22, ink: '#e8eef8', dark: true },
}

const STOPS = [
  { name: 'Delhi', m: 216, x: 3, y: 293 },
  { name: 'Moradabad', m: 198, x: 25, y: 295 },
  { name: 'Haldwani', m: 424, x: 43, y: 267 },
  { name: 'Kathgodam', m: 554, x: 50, y: 251 },
  { name: 'Bhimtal', m: 1370, x: 64, y: 150 },
  { name: 'Bhowali', m: 1654, x: 74, y: 115 },
  { name: 'Ramgarh', m: 1789, x: 85, y: 98 },
  { name: 'Sitla', m: 2100, x: 96.5, y: 60 },
]
const PROFILE = 'M30 293 C120 296 180 296 250 295 S380 280 430 267 S480 258 500 251 C560 232 590 176 640 150 S700 126 740 115 S810 106 850 98 S930 74 965 60'

export default function Home() {
  const dishes = food.dishes.map((d) => d.split(' (')[0])
  return (
    <>
      <main id="main">
        <DayScene />

        <section className={s.again} aria-labelledby="again-h">
          <svg className={s.dial} viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M100 4v192M4 100h192M32.1 32.1l135.8 135.8M167.9 32.1 32.1 167.9" stroke="currentColor" strokeWidth="0.8" opacity=".5" />
            <path d="M100 100V4a96 96 0 0 1 67.9 28.1Z" fill="currentColor" />
          </svg>
          <div className={s.wrap}>
            <h2 id="again-h">Then it is six again, and somebody brings tea.</h2>
            <p>That is the whole programme. Fifteen rooms on an old orchard at {resort.altitude}, a kitchen garden, three walks and a very long view.</p>
          </div>
        </section>

        <section id="rooms" className={s.rooms} aria-labelledby="rooms-h">
          <h2 id="rooms-h" className="vh">Rooms and tariffs</h2>
          {rooms.map((r) => {
            const f = FRAME[r.id]
            return (
              <article key={r.id} className={`${s.room} ${f.dark ? s.roomDark : ''}`} style={{ ['--ink' as string]: f.ink }}>
                <div className={s.pic} aria-hidden="true">
                  <picture>
                    <source media="(orientation: portrait)" srcSet={`/valley/p-${r.viewAt}-720.webp 720w, /valley/p-${r.viewAt}-1080.webp 1080w`} sizes="150vw" />
                    <img src={`/valley/l-${r.viewAt}-1280.webp`} srcSet={`/valley/l-${r.viewAt}-1280.webp 1280w, /valley/l-${r.viewAt}-1920.webp 1920w`} sizes="150vw" alt="" width={1920} height={1200} loading="lazy" decoding="async" style={{ transformOrigin: f.origin, ['--z' as string]: f.zoom }} />
                  </picture>
                </div>
                <div className={s.roomTop}>
                  <p className={s.kind}>{r.kind} · the view at {pehars[r.viewAt].name.toLowerCase()}</p>
                  <h3>{r.name}</h3>
                  <p className={s.blurb}>{r.blurb}</p>
                </div>
                <div className={s.roomFoot}>
                  <p className={s.price}>
                    <span className={s.fig}>{formatINR(r.weekday)}</span>
                    <span className={s.per}>a night, Sunday to Thursday<br /><span className="num">{formatINR(r.weekend)}</span> on Friday and Saturday</span>
                  </p>
                  <ul className={s.facts}>
                    <li><span className="num">{r.sizeSqFt}</span> sq ft</li>
                    <li>{r.bed}</li>
                    <li>{r.maxAdults} adults{r.maxChildren ? ` + ${r.maxChildren} ${r.maxChildren > 1 ? 'children' : 'child'}` : ''}</li>
                    <li>{r.features[0]}</li>
                  </ul>
                  <Link href={`/book/?room=${r.id}`} className={s.bookRoom}>
                    Check dates
                    <svg viewBox="0 0 20 12" width="20" height="12" aria-hidden="true"><path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                  </Link>
                </div>
              </article>
            )
          })}
        </section>

        <section id="table" className={s.table} aria-labelledby="table-h">
          <div className={s.wrap}>
            <h2 id="table-h">The table</h2>
            <p className={s.lede}>{food.intro}</p>
          </div>
          <div className={s.marquee} aria-hidden="true">
            <div className={s.track}>{[...dishes, ...dishes].map((d, i) => <span key={i}>{d}</span>)}</div>
            <div className={`${s.track} ${s.back}`}>{[...dishes.slice(3), ...dishes.slice(0, 3), ...dishes.slice(3), ...dishes.slice(0, 3)].map((d, i) => <span key={i}>{d}</span>)}</div>
          </div>
          <ul className="vh">{food.dishes.map((d) => <li key={d}>{d}</li>)}</ul>
          <div className={`${s.wrap} ${s.tableFacts}`}>
            <p><strong>Hours</strong>{food.timings}</p>
            <p><strong>Kitchen</strong>{food.diet}</p>
            <p><strong>Meal plans</strong>Breakfast is in every tariff. Dinner adds {formatINR(pricing.mealPlans[1].adult)} and all meals {formatINR(pricing.mealPlans[2].adult)} per adult per night. {policies.alcohol}</p>
          </div>
        </section>

        <section id="reach" className={s.reach} aria-labelledby="reach-h">
          <div className={s.wrap}>
            <h2 id="reach-h">Up from the plains</h2>
            <p className={s.lede}>345 km from Delhi, and the last 60 do all the climbing. Do them in daylight.</p>
            <figure className={s.profile}>
              <svg viewBox="0 0 1000 340" preserveAspectRatio="none" aria-hidden="true">
                <path className={s.fill} d={`${PROFILE} L965 340 L30 340 Z`} />
                <path className={s.road} d={PROFILE} pathLength={1} />
              </svg>
              <ol>
                {STOPS.map((p, i) => (
                  <li key={p.name} className={i === 0 || i === 3 || i === 7 ? s.key : ''} style={{ left: `${p.x}%`, top: `${(p.y / 340) * 100}%` }}>
                    <span className={s.dot} />
                    <span className={s.stopLabel}>{p.name}<span className="num"> {p.m.toLocaleString('en-IN')} m</span></span>
                  </li>
                ))}
              </ol>
              <figcaption>The road to Sitla. Heights are approximate; the plains are squeezed to fit.</figcaption>
            </figure>
            <ul className={s.from}>
              {reach.map((r) => (
                <li key={r.from}>
                  <p className={s.km}><span className="num">{r.km}</span> km</p>
                  <p className={s.fromName}>{r.from}</p>
                  <p className={s.fromTime}>{r.time}</p>
                  <p className={s.fromNote}>{r.note}</p>
                </li>
              ))}
            </ul>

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
                <div className={s.know}>
                  <details><summary>Check-in {resort.checkIn}, check-out {resort.checkOut}</summary><p>{policies.power}</p></details>
                  <details><summary>Children</summary><p>{policies.children}</p></details>
                  <details><summary>Pets</summary><p>{policies.pets}</p></details>
                  <details><summary>Cancelling</summary><p>{policies.cancellation}</p></details>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={s.cta} aria-labelledby="cta-h">
          <picture>
            <source media="(orientation: portrait)" srcSet="/valley/p-6-720.webp 720w, /valley/p-6-1080.webp 1080w" sizes="100vw" />
            <img className={s.ctaImg} src="/valley/l-6-1280.webp" srcSet="/valley/l-6-1280.webp 1280w, /valley/l-6-1920.webp 1920w" sizes="100vw" alt="" width={1920} height={1200} loading="lazy" decoding="async" />
          </picture>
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
