import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { Footer, Header } from '@/components/Chrome'
import { groups, services } from '@/content/salon'
import { fmtDuration } from '@/lib/slots'
import s from './prices.module.css'

export const metadata = {
  title: 'Price list',
  description: 'Every service at Gesu Salon & Spa, Ludhiana, with how long it takes and what it costs. Prices include GST.',
  alternates: { canonical: '/prices/' },
}

const NOTES = [
  'Prices include 18% GST. What you see is what you pay at the desk.',
  'Global colour and keratin are priced for hair up to the shoulder blades. Longer or very thick hair is quoted at the chair before we start, never after.',
  'Booking two or more services in one sitting does not change the price. It saves you the second trip.',
  'A patch test 48 hours before a first colour is free and takes five minutes.',
]

export default function Prices() {
  return (
    <>
      <a className="skip" href="#list">
        Skip to the list
      </a>
      <Header />
      <main className={s.main}>
        <div className={s.top}>
          <h1>Price list</h1>
          <p>Fourteen things we do well, how long each takes and what it costs. Nothing is “from”.</p>
        </div>
        <div className={s.cols} id="list">
          {groups.map((g) => (
            <section key={g.id} className={s.group} aria-labelledby={`p-${g.id}`}>
              <h2 id={`p-${g.id}`}>{g.name}</h2>
              <ul>
                {services
                  .filter((x) => x.group === g.id)
                  .map((sv) => (
                    <li key={sv.id}>
                      <span className={s.name}>{sv.name}</span>
                      <span className={s.dots} aria-hidden="true" />
                      <span className={s.min}>{fmtDuration(sv.min)}</span>
                      <span className={s.price}>{formatINR(sv.price)}</span>
                      <span className={s.note}>{sv.note}</span>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
        <div className={s.foot}>
          <ul className={s.notes}>
            {NOTES.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
          <Link href="/#what" className={s.book}>
            Book a visit
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
