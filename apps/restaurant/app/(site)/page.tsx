import Link from 'next/link'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import { MenuExperience } from '@/components/MenuExperience'
import { Service } from '@/components/Service'
import { Interlude } from '@/components/Interlude'
import { StatusNow, WeekChart } from '@/components/WeekChart'
import imagesJson from '@/content/images.json'
import { brand, hoursRows } from '@/content/site'
import { allDishes, tasting } from '@/content/menu'
import s from '@/components/Rest.module.css'

const images = imagesJson as unknown as Record<string, ImgEntry>
// one evening's nine, in the order they would come
const NINE = ['dahi', 'kakori', 'malai', 'nihari', 'saag', 'daldum', 'sheermal', 'biryani', 'phirni'].map((f) => allDishes.find((d) => d.frame === f)!)

// plates wider than a handi need the camera a little further back
const WIDE = new Set(['malai', 'kakori', 'dahi'])

export default function Home() {
  return (
    <>
      <Service />
      <MenuExperience />
      <Interlude />

      <div className={s.rest}>
        <section className={s.spread} aria-labelledby="h-long">
          <div className={s.spreadHead}>
            <h2 id="h-long">{tasting.name}</h2>
            <p className={s.big}>{tasting.line}</p>
          </div>
          <div className={s.runner}>
            <ul className={s.nine} aria-label="One evening’s nine dishes, as an example">
              {NINE.map((d) => (
                <li key={d.id}>
                  <span className={s.round} data-bread={d.frame === 'sheermal'} style={{ '--z': WIDE.has(d.frame) ? 1.78 : d.frame === 'sheermal' ? 3.05 : 2.22 } as React.CSSProperties}>
                    <img src={`${images[`table/${d.frame}`].src}-768.webp`} srcSet={`${images[`table/${d.frame}`].src}-480.webp 480w, ${images[`table/${d.frame}`].src}-768.webp 768w`} sizes="(min-width: 900px) 48vw, 440px" alt="" loading="lazy" decoding="async" width={images[`table/${d.frame}`].w} height={images[`table/${d.frame}`].h} />
                  </span>
                  <p>{d.name}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.spreadFoot}>
            <dl className={s.figs}>
              <div><dt>Per person</dt><dd className="tnum">{formatINR(tasting.price)}</dd></div>
              <div><dt>Vegetarian</dt><dd className="tnum">{formatINR(tasting.vegPrice)}</dd></div>
              <div><dt>Last order</dt><dd className="tnum">{tasting.lastOrder}</dd></div>
            </dl>
            <p className={s.small}>The nine change with the evening. Ask when you book, or at the table before you order. A Jain Dastarkhwan needs a day’s notice.</p>
          </div>
        </section>

        <section className={s.week} id="hours" aria-labelledby="h-hours">
          <div className={s.weekHead}>
            <h2 id="h-hours">Hours</h2>
            <StatusNow />
          </div>
          <div className={s.chartBox}><WeekChart /></div>
          <ul className={s.times}>
            {hoursRows.map((r) => (
              <li key={r.label}>
                <b>{r.label}</b>
                <span className={`${s.t} tnum`}>{r.time || r.days}</span>
                <span className={s.n}>{r.time ? `${r.days}. ${r.note}` : r.note}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.find} id="visit" aria-labelledby="h-visit">
          <div className={s.door}>
            {images['scene/door'] && <Picture img={images['scene/door']} alt="The front door at dusk: carved teak leaves under a jaali arch in a peacock-green wall, one leaf ajar, and a brass lamp burning beside it" sizes="(min-width: 900px) 60vw, 110vw" />}
          </div>
          <div className={s.findText}>
            <h2 id="h-visit">Find us</h2>
            <p className={s.where}>Look for the brass lamp by the door.</p>
            <p className={s.big}>{brand.address}. We are on the inner side of the market square, between the tea merchants and the antique dealers.</p>
            <ul className={s.ways}>
              <li><strong>By Metro</strong><span>Supreme Court station on the Blue Line is about a kilometre and a half away; an auto takes six or seven minutes. Khan Market on the Violet Line is a little further.</span></li>
              <li><strong>By car</strong><span>Turn in from Mathura Road at the Sunder Nagar crossing. Valet from 6:45 pm. The market car park is easy after eight.</span></li>
              <li><strong>On foot</strong><span>Five minutes from the Zoo gate and the Purana Qila lake.</span></li>
            </ul>
          </div>
        </section>

        <section className={s.long} id="private" aria-labelledby="h-private">
          {images['scene/baithak-tall'] && <div className={s.tableTall}><Picture img={images['scene/baithak-tall']} alt="The Baithak’s long table from above, laid for fourteen with brass thalis, copper handis and lit diyas" sizes="60vw" /></div>}
          <div className={s.longText}>
            <h2 id="h-private">The Baithak</h2>
            <p className={s.big}>One long table for nine to fourteen, behind a carved jaali screen. Your own captain, your own pace, and the dishes come whole.</p>
            <dl className={s.figs}>
              <div><dt>Set menus from</dt><dd className="tnum">{formatINR(4200)}<small> a person</small></dd></div>
              <div><dt>Minimum at dinner</dt><dd className="tnum">{formatINR(45000)}</dd></div>
              <div><dt>Seats</dt><dd className="tnum">9–14</dd></div>
            </dl>
            <p className={s.small}>For fifteen to forty guests we close the whole room, at weekday lunch only.</p>
            <Link href="/book/?party=10" className="btn">Ask for the Baithak</Link>
          </div>
          {images['scene/baithak-wide'] && <div className={s.tableWide}><Picture img={images['scene/baithak-wide']} alt="The Baithak’s long table from above, laid for fourteen with brass thalis, copper handis and lit diyas" sizes="115vw" /></div>}
        </section>

        <section className={s.cardSec} id="book" aria-labelledby="h-book">
          <div className={s.houseCard}>
            <h2 id="h-book">How to book</h2>
            <ul className={s.steps}>
              <li><strong>Up to thirty days ahead</strong>It takes a minute and you choose where you sit.</li>
              <li><strong>Held for fifteen minutes</strong>If you are running late, ring us and we will keep it.</li>
              <li><strong>Four tables for walk-ins</strong>Kept back every evening.</li>
              <li><strong>Or speak to someone</strong><span className="tnum">{brand.phone}</span>, 11 am to 10 pm.</li>
            </ul>
            <div className={s.cardActs}>
              <Link href="/book/" className={`btn ${s.cardBtn}`}>Book a table</Link>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
