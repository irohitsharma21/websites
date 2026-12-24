import Link from 'next/link'
import NotDo from '@/components/NotDo'
import Planner from '@/components/Planner'
import Trades from '@/components/Trades'
import s from './page.module.css'

export default function Home() {
  return (
    <>
      <Planner />
      <Trades />
      <NotDo />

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
