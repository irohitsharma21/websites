import Link from 'next/link'
import { formatINR, groupIN } from '@rohit/kit/inr'
import { Flight } from '../components/flight/Flight'
import { RouteMap } from '../components/RouteMap'
import { treks } from '../content/treks'
import s from './page.module.css'

const hampta = treks[0]
const others = treks.slice(1)
const Arrow = () => (
  <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M0 6h15M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
)
const facts: [string, string][] = [
  ['Group', 'Twelve walkers at most, and one guide for every six. If only four of you sign up, we still go.'],
  ['Crew', 'Guide, cook, a helper and the mule man. All four are from Vashisht and Prini and have walked this pass for years.'],
  ['Tents', 'Two people in a three-person tent, a dining tent with stools, and a dry toilet tent dug well away from the stream.'],
  ['Food', 'Vegetarian, cooked fresh at camp: dal, rice, sabzi, roti, something sweet. Eggs at breakfast if you want them.'],
  ['Safety', 'Oximeter readings every morning and evening, an oxygen cylinder and a stretcher with every group. Turn-back time on pass day is 11 am, whoever you are.'],
  ['Not in the price', 'Getting to Manali, your insurance, and whatever you eat at the dhabas in Chhatru.'],
]

export default function Home() {
  return (
    <main id="main">
      <Flight />

      <section id="days" className={`wrap ${s.days}`}>
        <div className={s.head}>
          <h2 className={s.h2}>The crossing, day by day</h2>
          <p className={s.sum}>
            {hampta.grade} · {hampta.days} days · {hampta.season} · from <strong className="num">{formatINR(hampta.pricePP)}</strong> a person in a group of six
          </p>
        </div>
        <div className={s.cols}>
          <RouteMap />
          <ol className={s.list}>
            {hampta.itinerary.map((d, i) => (
              <li key={d.title} className={s.day}>
                <p className={s.dayN}>Day {i + 1}</p>
                <div>
                  <h3 className={s.dayT}>{d.title}</h3>
                  <p className={s.dayNote}>{d.note}</p>
                  <p className={`${s.dayFig} num`}>
                    {d.km > 0 ? <span>{d.km} km on foot</span> : <span>By road</span>}
                    <span>about {d.hours} hours</span>
                    <span>sleep at {groupIN(d.altM)} m</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={s.run} aria-labelledby="run-h">
        <div className={`wrap ${s.runIn}`}>
          <h2 id="run-h" className={s.h2}>How we run a trek</h2>
          <dl className={s.facts}>
            {facts.map(([k, v]) => (
              <div key={k} className={s.fact}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="treks" className={`wrap ${s.treks}`}>
        <div className={s.head}>
          <h2 className={s.h2}>Other treks we run</h2>
          <p className={s.sum}>Same crew, same rules. Pick one and the planner works out the days and the cost.</p>
        </div>
        <ul className={s.rows}>
          {others.map((t) => (
            <li key={t.slug}>
              <Link href={`/plan/?t=${t.slug}`} className={s.row}>
                <span className={s.rowName}>{t.name}<small>{t.region}, {t.state}</small></span>
                <span className={`${s.rowAlt} num`}>{groupIN(t.maxAltM)}<small>m</small></span>
                <span className={s.rowMeta}>{t.days} days · {t.grade}<small>{t.season}</small></span>
                <span className={`${s.rowPrice} num`}><small>from</small> {formatINR(t.pricePP)}</span>
                <span className={s.rowGo} aria-hidden="true"><Arrow /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={`wrap ${s.cta}`}>
        <h2 className={s.ctaH}>Tell us your dates and how many of you are coming.</h2>
        <p className={s.ctaP}>The planner gives you the days and the cost per head straight away, and tells you honestly if you have picked the wrong month.</p>
        <Link href="/plan/" className="btn btn--tent">Open the trip planner <Arrow /></Link>
      </section>
    </main>
  )
}
