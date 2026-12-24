import Link from 'next/link'
import { formatINR, groupIN } from '@rohit/kit/inr'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '../content/images.json'
import { Flight } from '../components/flight/Flight'
import { RouteMap } from '../components/RouteMap'
import { Seen } from '../components/Seen'
import { treks } from '../content/treks'
import views from '../content/views.json'
import s from './page.module.css'

const IMG = images as unknown as Record<string, ImgEntry>
const hampta = treks[0]
const others = treks.slice(1)
// Published heights; where each summit stands in the picture comes from the renderer (content/views.json).
const summits = [
  { name: 'Indrasan', m: 6221, at: views['pass'].marks['Indrasan'] },
  { name: 'Deo Tibba', m: 6001, at: views['pass'].marks['Deo Tibba'] },
]
// Each poster has its own sky, the ground it fades into, and how far down the ridge starts.
const posters: Record<string, { sky: string; low: string; top: number }> = {
  'bhrigu-lake': { sky: '#2f86c4', low: '#22330f', top: 2 },
  'beas-kund': { sky: '#14508c', low: '#1d3416', top: 13 },
  'pin-bhaba-pass': { sky: '#ff5a1f', low: '#14141c', top: 1 },
  'markha-valley': { sky: '#0e6f86', low: '#3b2013', top: -10 },
  kedarkantha: { sky: '#c94a4f', low: '#23273c', top: 3 },
  'valley-of-flowers': { sky: '#1f6b5c', low: '#182c12', top: 14 },
}
const Arrow = () => (
  <svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M0 7h19M13.5 1l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
)
// 2027 season, Saturday starts. Plain facts about a fictional company.
const departures: { d: string; mon: string; m: number; end: string; note: string }[] = [
  { d: '12', mon: 'June', m: 6, end: 'Wed 16 Jun', note: 'Snow on the pass' },
  { d: '26', mon: 'June', m: 6, end: 'Wed 30 Jun', note: 'Snow bridges, long days' },
  { d: '10', mon: 'July', m: 7, end: 'Wed 14 Jul', note: 'Monsoon green, wet afternoons' },
  { d: '14', mon: 'August', m: 8, end: 'Wed 18 Aug', note: 'Flowers in the meadows' },
  { d: '4', mon: 'September', m: 9, end: 'Wed 8 Sep', note: 'Clear mornings' },
  { d: '18', mon: 'September', m: 9, end: 'Wed 22 Sep', note: 'Steadiest weather of the year' },
  { d: '2', mon: 'October', m: 10, end: 'Wed 6 Oct', note: 'Last crossing, cold nights' },
]
const facts: [string, string][] = [
  ['12 walkers', 'at most, and one guide for every six.'],
  ['4 crew', 'guide, cook, helper and mule man, all from Vashisht and Prini.'],
  ['2 to a tent', 'in three-person tents, with a dining tent and a dry toilet tent.'],
  ['11 am', 'is turn-back time on pass day, whoever you are. Oxygen and a stretcher go with every group.'],
]

export default function Home() {
  return (
    <main id="main">
      <Flight />

      <section id="dates" className={s.dates} aria-labelledby="dates-h">
        <div className={s.scene}>
          <h2 id="dates-h" className={s.datesH}>Hampta <span className={s.keep}>Pass 2027</span></h2>
          <div className={s.range}>
            <div className={s.far}>
              <Picture img={IMG['views/pass-far']} alt="Two snow summits, Indrasan and Deo Tibba, at the head of a glacier valley" sizes="(max-width: 759px) 215vw, 100vw" />
              {summits.map((p) => (
                <p key={p.name} className={s.summit} style={{ left: `${p.at.x * 100}%`, top: `${p.at.y * 100}%` }}>
                  {p.name}<span>{groupIN(p.m)} m</span>
                </p>
              ))}
            </div>
            <div className={s.near}><Picture img={IMG['views/pass-near']} alt="" sizes="(max-width: 759px) 215vw, 100vw" /></div>
          </div>
          <div className={s.price}>
            <p className={s.priceNum}>{formatINR(hampta.pricePP)}</p>
            <p className={s.priceSub}>a person in a group of six. Five days, Manali to Manali. GST extra.</p>
            <p className={s.sceneNote}>Looking south from the air above Hampta Pass, drawn from elevation data.</p>
          </div>
        </div>
        <Seen as="ul" className={s.run}>
          {departures.map((x, i) => (
            <li key={x.d + x.mon} style={{ ['--n' as string]: i }}>
              <Link href={`/plan/?t=hampta-pass&m=${x.m}`} className={s.dep}>
                <span className={s.depSat}>Saturday</span>
                <span className={`${s.depD} num`}>{x.d}</span>
                <span className={s.depM}>{x.mon}</span>
                <span className={s.depEnd}>back {x.end}</span>
                <span className={s.depNote}>{x.note}</span>
                <span className={s.depGo}>Plan it <Arrow /></span>
              </Link>
            </li>
          ))}
          <li style={{ ['--n' as string]: departures.length }}>
            <Link href="/plan/" className={`${s.dep} ${s.own}`}>
              <span className={s.depSat}>Four or more of you?</span>
              <span className={s.ownBig}>Your own dates</span>
              <span className={s.depNote}>Any week from mid-June to mid-October, same crew, same price rules.</span>
              <span className={s.depGo}>Build it <Arrow /></span>
            </Link>
          </li>
        </Seen>
      </section>

      <section id="days" className={s.days}>
        <div className={`wrap ${s.daysIn}`}>
          <h2 className={s.h2}>Five days,<br />drawn on the real ground</h2>
          <div className={s.cols}>
            <RouteMap />
            <ol className={s.list}>
              {hampta.itinerary.map((d, i) => (
                <li key={d.title} className={s.day}>
                  <p className={`${s.dayN} num`}>{i + 1}</p>
                  <div>
                    <h3 className={s.dayT}>{d.title}</h3>
                    <p className={`${s.dayFig} num`}>
                      {d.km > 0 ? <span>{d.km} km</span> : <span>By road</span>}
                      <span>{d.hours} hours</span>
                      <span>sleep at {groupIN(d.altM)} m</span>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className={s.crew} aria-labelledby="crew-h">
        <Seen className={s.crewPic}>
          {IMG['photos/night'] ? <Picture img={IMG['photos/night']} alt="A lit tent under the Milky Way at a high camp" sizes="(max-width: 899px) 100vw, 1400px" placeholder="color" /> : null}
        </Seen>
        <div className={s.crewTxt}>
          <h2 id="crew-h" className={s.h2}>How we run a trek</h2>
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

      <section id="treks" className={s.treks}>
        <div className={`wrap ${s.treksTop}`}>
          <h2 className={s.h2}>Other treks we run</h2>
          <p>Every picture here is that trek’s own ground, drawn from elevation data. The number is how high you go.</p>
        </div>
        <ul className={s.posters}>
          {others.map((t) => {
            const v = posters[t.slug]
            return (
              <li key={t.slug} style={{ ['--sky' as string]: v.sky, ['--low' as string]: v.low, ['--top' as string]: `${v.top}cqw` }}>
                <Link href={`/plan/?t=${t.slug}`} className={s.poster}>
                  <span className={s.alt}>{groupIN(t.maxAltM)}<small>m</small></span>
                  <span className={s.ground}><Picture img={IMG[`views/${t.slug}`]} alt="" sizes="(max-width: 699px) 100vw, (max-width: 1099px) 50vw, 34vw" /></span>
                  <span className={s.pTxt}>
                    <span className={s.pName}>{t.name}</span>
                    <span className={s.pWhere}>{t.region}, {t.state}</span>
                    <span className={s.pMeta}>{t.days} days, {t.grade.toLowerCase()}<br />{t.season}</span>
                    <span className={s.pPrice}>from {formatINR(t.pricePP)} <Arrow /></span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className={s.cta}>
        <div className={s.ctaPic}>{IMG['photos/river'] ? <Picture img={IMG['photos/river']} alt="" sizes="(max-width: 899px) 250vw, 100vw" placeholder="color" /> : null}</div>
        <div className={`wrap ${s.ctaIn}`}>
          <h2 className={s.ctaH}>See you on the other side.</h2>
          <Link href="/plan/" className={`btn btn--tent ${s.ctaBtn}`}>Build your trek <Arrow /></Link>
        </div>
      </section>
    </main>
  )
}
