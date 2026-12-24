import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import DayScene from '../components/day/DayScene'
import SiteFooter from '../components/SiteFooter'
import AskButton from '../components/AskButton'
import RoomSpread from '../components/rooms/RoomSpread'
import { Picture } from '@rohit/kit/picture'
import { img, PHOTO_NOTE } from '../content/photos'
import { rooms, food, reach, weather, walks, policies, resort, pricing } from '../content/stay'
import s from './page.module.css'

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
            <p className={s.photoNote}>{PHOTO_NOTE}</p>
          </div>
        </section>

        <section id="rooms" className={s.rooms} aria-labelledby="rooms-h">
          <h2 id="rooms-h" className="vh">Rooms and tariffs</h2>
          {rooms.map((r) => <RoomSpread key={r.id} room={r} />)}
        </section>

        <section id="table" className={s.table} aria-labelledby="table-h">
          <div className={s.spread}>
            <div className={s.tableIn}>
              <h2 id="table-h">The table</h2>
              <p className={s.lede}>{food.intro}</p>
            </div>
            <div className={s.marquee} aria-hidden="true" data-read>
              <div className={s.track}>{[...dishes, ...dishes].map((d, i) => <span key={i}>{d}</span>)}</div>
              <div className={`${s.track} ${s.back}`}>{[...dishes.slice(3), ...dishes.slice(0, 3), ...dishes.slice(3), ...dishes.slice(0, 3)].map((d, i) => <span key={i}>{d}</span>)}</div>
            </div>
            <figure className={s.plate}>
              <span className={s.plateShade} aria-hidden="true" />
              <Picture img={img['table/thali']} alt="A steel thali seen from above: roti with white butter, spiced potatoes and beans, a mixed vegetable and boondi raita" sizes="(min-width: 900px) 58vw, 116vw" imgClassName={s.plateImg} />
            </figure>
          </div>
          <ul className="vh">{food.dishes.map((d) => <li key={d}>{d}</li>)}</ul>
          <div className={s.dinner}>
            <Picture img={img['table/hand']} alt="A hand tearing roti over dal at a dark wooden table, a steel thali beside it" sizes="(min-width: 900px) 60vw, 100vw" className={s.dinnerPic} imgClassName={s.dinnerImg} />
            <div className={s.tableFacts}>
              <p><strong>Hours</strong>{food.timings}</p>
              <p><strong>Kitchen</strong>{food.diet}</p>
              <p><strong>Meal plans</strong>Breakfast is in every tariff. Dinner adds {formatINR(pricing.mealPlans[1].adult)} and all meals {formatINR(pricing.mealPlans[2].adult)} per adult per night. {policies.alcohol}</p>
            </div>
          </div>
        </section>

        <section id="walks" className={s.walks} aria-labelledby="walks-h">
          <div className={s.gate}>
            <div className={s.gateBack}>
              <Picture img={img['land/ridge']} alt="Blue Himalayan ridges and a snow peak in evening light, seen past a slope of tall pines" sizes="(orientation: portrait) 190vw, 100vw" imgClassName={s.gateImg} />
            </div>
            <h2 id="walks-h">Out of the gate</h2>
            <div className={s.gateFront}>
              <Picture img={img['land/ridge-front']} alt="" sizes="(orientation: portrait) 190vw, 100vw" imgClassName={s.gateImg} />
            </div>
          </div>
          <div className={s.trail}>
            <ul className={s.walkList}>
              {walks.map((w) => (
                <li key={w.name}>
                  <h3>{w.name}</h3>
                  <p className={s.walkLen}><span className="num">{w.length}</span>, {w.time}</p>
                  <p className={s.walkNote}>{w.note}</p>
                </li>
              ))}
            </ul>
            <figure className={s.forest}>
              <Picture img={img['land/forest']} alt="A meadow, a wall of tall forest and a line of snow peaks above the cloud" sizes="(min-width: 900px) 38vw, 82vw" className={s.forestPic} imgClassName={s.forestImg} />
              <figcaption>Forest under the snow line, in the Himalaya</figcaption>
            </figure>
          </div>
        </section>

        <section id="reach" className={s.reach} aria-labelledby="reach-h">
          <div className={s.village}>
            <Picture img={img['land/village']} alt="A hill village in Uttarakhand catching the last sun, dark forest all round it" sizes="(orientation: portrait) 160vw, 100vw" className={s.villagePic} imgClassName={s.villageImg} />
            <h2 id="reach-h">Up from the plains</h2>
          </div>
          <div className={s.wrap}>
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
                <h3>Good to know</h3>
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
            <p className={s.demo} data-clear>Bookings on this site are a demo: nothing is sent and no room is held.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
