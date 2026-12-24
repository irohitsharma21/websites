import Link from 'next/link'
import Planner from '@/components/Planner'
import s from './page.module.css'

const MORNING = [
  {
    time: '7:30 am',
    title: 'The orders are in three places.',
    body: 'Your notebook, last night’s WhatsApp messages and your own memory. Type today’s stops, paste them from a sheet, or keep a regular list and tick who needs a delivery today.',
  },
  {
    time: '7:32 am',
    title: 'Pheri puts them in order.',
    body: 'It starts at your shop, goes to the nearest stop each time, then keeps reversing stretches of the round until no change makes it shorter. With two or three riders it first divides the town like slices of a cake, so nobody crosses another rider’s area.',
  },
  {
    time: '7:33 am',
    title: 'Each rider gets a list on WhatsApp.',
    body: 'Numbered stops, the address and what to drop. The rider installs nothing and learns nothing new. If an order comes in at 9, add it and send the rest of the round again.',
  },
]

const TRADES = [
  ['Dairy', 'Morning and evening rounds are kept as two lists. Standing orders repeat on their own until you stop them.'],
  ['Water cans', 'Empties to collect are printed next to the fulls, so the count tallies when the rider is back.'],
  ['Gas cylinders', 'Pin the stops that must be done first; the rest of the round is ordered around them.'],
  ['Kirana', 'Add a stop while the rider is out. Only the stops still to be done are re-ordered.'],
  ['Pharmacy', 'Mark a stop urgent and it moves to the front of the nearest rider’s list.'],
  ['Laundry', 'Pick-ups and drops go in one round, each with the time the customer asked for.'],
]

const NOT = [
  ['It does not track your riders.', 'No live dots on a map and no app on the rider’s phone. If you need tracking, Pheri is the wrong tool.'],
  ['It does not know about traffic.', 'The order is worked out from road distance. A jam on Mandi Road at 9 am is something you know and it does not; pin a stop to work around it.'],
  ['It does not take payments.', 'No khata, no billing, no collection. The list can show an amount to collect, and that is all.'],
  ['It does not promise the perfect round.', 'It finds a very good one in under a second. On twelve stops that is usually the best there is; on eighty it may be a few hundred metres off.'],
]

export default function Home() {
  return (
    <>
      <Planner />

      <section className={`wrap ${s.section}`} aria-labelledby="h-morning">
        <h2 id="h-morning" className={s.h2}>
          Three minutes, before the first crate is loaded.
        </h2>
        <ol className={s.morning}>
          {MORNING.map((m) => (
            <li key={m.time}>
              <span className={`${s.time} num`}>{m.time}</span>
              <div>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`wrap ${s.section} ${s.split}`} aria-labelledby="h-trades">
        <div>
          <h2 id="h-trades" className={s.h2}>
            Made for shops that deliver in their own town.
          </h2>
          <p className={s.intro}>Twenty to two hundred stops a day, the same streets every morning, two-wheelers and tempos. Not courier networks, not trucks between cities.</p>
        </div>
        <dl className={s.trades}>
          {TRADES.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`wrap ${s.section} ${s.split}`} aria-labelledby="h-not">
        <div>
          <h2 id="h-not" className={s.h2}>
            What Pheri does not do.
          </h2>
          <p className={s.intro}>Better you read it here than find out in the second week.</p>
        </div>
        <ul className={s.not}>
          {NOT.map(([t, d]) => (
            <li key={t}>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={`wrap ${s.section}`} aria-labelledby="h-price">
        <div className={s.price}>
          <div>
            <h2 id="h-price" className={s.h2}>
              Free for one rider. <span className="num">₹199</span> a rider a month after that.
            </h2>
            <p className={s.intro}>Billed yearly; ₹249 if you pay month by month. One rider and 25 stops a round stay free for as long as you like.</p>
          </div>
          <div className={s.priceLinks}>
            <Link href="/start/" className="btn">
              Plan tomorrow’s round
            </Link>
            <Link href="/pricing/" className="btn btnQuiet">
              See what each plan includes
            </Link>
            <Link href="/docs/" className={s.textLink}>
              Or read how it works, in the docs
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
