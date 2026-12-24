import Link from 'next/link'
import Planner from '@/components/Planner'
import s from './page.module.css'

const TRADES = [
  ['Dairy', 'Morning and evening rounds kept as two lists. Standing orders repeat on their own.'],
  ['Water cans', 'Empties to collect are printed next to the fulls, so the count tallies.'],
  ['Gas cylinders', 'Pin the stops that must be done first; the rest is ordered around them.'],
  ['Kirana', 'Add a stop while the rider is out. Only what is left gets re-ordered.'],
  ['Pharmacy', 'Mark a stop urgent and it jumps to the front of the nearest rider’s list.'],
  ['Laundry', 'Pick-ups and drops in one round, each with the time the customer asked for.'],
]

const NOT = [
  ['Tracking', 'No live dots, no app on the rider’s phone.'],
  ['Traffic', 'It measures roads, not jams. Pin a stop to work around what you know.'],
  ['Payments', 'No khata, no billing. The list can show an amount to collect, that is all.'],
  ['Miracles', 'A very good round in under a second, not a promise of the perfect one.'],
]

export default function Home() {
  return (
    <>
      <Planner />

      <section className={s.trades} aria-labelledby="h-trades">
        <div className={s.marquee} aria-hidden="true">
          <div>
            {[0, 1].map((k) => (
              <span key={k}>
                {TRADES.map(([t], i) => (
                  <b key={t} className={i % 2 ? s.fill : undefined}>
                    {t}
                  </b>
                ))}
              </span>
            ))}
          </div>
        </div>
        <div className={`wrap ${s.tradesBody}`}>
          <h2 id="h-trades" className={s.h2}>
            Made for shops that deliver in their own town.
          </h2>
          <dl className={s.tradeList}>
            {TRADES.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`wrap ${s.not}`} aria-labelledby="h-not">
        <h2 id="h-not" className={s.h2}>
          What Pheri does not do.
        </h2>
        <ul>
          {NOT.map(([t, d]) => (
            <li key={t}>
              <h3>
                <span>{t}</span>
              </h3>
              <p>{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={s.price} aria-labelledby="h-price">
        <div className={`wrap ${s.priceIn}`}>
          <p className={s.rupee} aria-hidden="true">
            ₹199
          </p>
          <div>
            <h2 id="h-price">Free for one rider. ₹199 a rider a month after that.</h2>
            <p>Billed yearly; ₹249 month by month. One rider and 25 stops a round stay free for as long as you like.</p>
            <div className={s.priceLinks}>
              <Link href="/start/" className={s.dark}>
                Plan tomorrow’s round
              </Link>
              <Link href="/pricing/" className={s.line}>
                See the plans
              </Link>
              <Link href="/docs/" className={s.line}>
                Read the docs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
