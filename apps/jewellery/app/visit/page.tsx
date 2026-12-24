import Link from 'next/link'
import { TrayWindow } from '@/components/site/TrayWindow'
import css from './visit.module.css'

export const metadata = {
  title: 'Visit the atelier',
  description: 'Ratti & Tola is in C-Scheme, Jaipur. By appointment, Tuesday to Sunday, 11 am to 7 pm. What to bring and what a first visit is like.',
  alternates: { canonical: '/visit/' },
}

export default function Visit() {
  return (
    <main id="main" className={css.page}>
      <h1>
        <span>One room in C-Scheme,</span> <span>one bench,</span> <span>one visitor at a time.</span>
      </h1>
      <TrayWindow />
      <dl className={css.facts}>
        <div>
          <dt>Where</dt>
          <dd>
            First floor, <span className="nb">C-Scheme</span>
            <br />
            Jaipur, Rajasthan 302001
            <small>Near Statue Circle. Parking in the lane behind.</small>
          </dd>
        </div>
        <div>
          <dt>When</dt>
          <dd>
            Tuesday to Sunday
            <br />
            <span className="num">11 am – 7 pm</span>
            <small>Closed Mondays. By appointment, so the bench is free for you.</small>
          </dd>
        </div>
        <div>
          <dt>Call</dt>
          <dd>
            <span className="num">+91 141 555 0106</span>
            <small>An illustrative number: this is a concept site.</small>
          </dd>
        </div>
      </dl>

      <section className={css.cols}>
        <div>
          <h2>What a first visit is like</h2>
          <p>
            It takes about forty minutes. We size your finger properly, on the hand you will wear the ring, at the end of the day when fingers are at their largest.
          </p>
          <p>
            Then you see stones loose, on a white tray by the window, with a loupe and the lab report beside each one. Nothing is pre-set, so nothing has to be sold to you.
          </p>
          <p>If you have built a ring on this site, it will be on the table as a drawing when you arrive.</p>
        </div>
        <div>
          <h2>Bring, if you have them</h2>
          <ul className={css.list}>
            <li>A ring that fits the right finger, for sizing.</li>
            <li>A family stone you would like re-set. We will tell you honestly whether it is worth doing.</li>
            <li>Old gold for exchange. It is melted and assayed in front of you and credited at the day’s rate.</li>
          </ul>
        </div>
        <div>
          <h2>After you take it home</h2>
          <ul className={css.list}>
            <li>Cleaning and claw check, free, for as long as you own the ring.</li>
            <li>One resize within the first year at no charge.</li>
            <li>White gold is replated every two years, also free.</li>
          </ul>
        </div>
      </section>

      <p className={css.cta}>
        <Link href="/make/#enquire" className="go">
          Build a ring and send it ahead
          <svg viewBox="0 0 28 10" width="28" height="10" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
            <path d="M0 5h27M22 1l5 4-5 4" />
          </svg>
        </Link>
      </p>
    </main>
  )
}
