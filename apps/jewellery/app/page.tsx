import Link from 'next/link'
import { Story } from '@/components/home/Story'
import { HomeSlip } from '@/components/home/HomeSlip'
import css from './home.module.css'

const Arrow = () => (
  <svg viewBox="0 0 28 10" width="28" height="10" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
    <path d="M0 5h27M22 1l5 4-5 4" />
  </svg>
)

export default function Home() {
  return (
    <main id="main">
      <Story />

      <section className={css.price} aria-labelledby="price-h">
        <div className={css.priceText}>
          <h2 id="price-h">The price, the way a jeweller’s slip should read.</h2>
          <p>
            Gold is sold by weight at the day’s rate. The stone has a price of its own. Making is a stated percentage of the metal, not a mystery number. GST is 3%.
            That is the whole bill, and you see it before you ask anyone anything.
          </p>
          <p>The slip here follows the ring above. Change the metal and it changes with you.</p>
          <Link href="/make/" className="go onPaper">
            Change stone, size or engraving <Arrow />
          </Link>
        </div>
        <HomeSlip />
      </section>

      <section className={css.name} aria-labelledby="name-h">
        <h2 id="name-h">Two old measures, and a promise.</h2>
        <div className={css.measures}>
          <div className={css.measure}>
            <p className={css.big}>
              <span className="num">1</span> ratti
            </p>
            <p className={css.eq}>
              about <span className="num">0.91</span> carat
            </p>
            <p>The gemstone measure of the Indian trade, named for the red gunja seed that dealers once used as a counterweight.</p>
          </div>
          <div className={css.measure}>
            <p className={css.big}>
              <span className="num">1</span> tola
            </p>
            <p className={css.eq}>
              <span className="num">11.66</span> grams
            </p>
            <p>The gold measure across North India. Your grandmother’s bangles were ordered in tolas, and the bullion market still quotes them.</p>
          </div>
        </div>
        <p className={css.promise}>The name says what happens at our counter: stones and gold, weighed in front of you.</p>
      </section>

      <section className={css.days} aria-labelledby="days-h">
        <h2 id="days-h">Three weeks, from choice to finger.</h2>
        <ol className={css.steps}>
          <li>
            <span className="num">Day 1</span>
            <div>
              <h3>You choose</h3>
              <p>Here or at the atelier. We confirm the exact stone and share its certificate details before any money moves.</p>
            </div>
          </li>
          <li>
            <span className="num">Day 3</span>
            <div>
              <h3>A wax model in your size</h3>
              <p>Try it on. Height of the setting and width of the band are easiest to change now.</p>
            </div>
          </li>
          <li>
            <span className="num">Day 6 – 14</span>
            <div>
              <h3>Cast, filed and set</h3>
              <p>One bench jeweller makes the whole ring. The stone is set last, under a loupe.</p>
            </div>
          </li>
          <li>
            <span className="num">Day 18 – 21</span>
            <div>
              <h3>Hallmarked and handed over</h3>
              <p>Hallmarked gold, lab-certified stone, a weighed final bill. Collect it in C-Scheme or have it sent by insured courier.</p>
            </div>
          </li>
        </ol>
      </section>

      <section className={css.visit} aria-labelledby="visit-h">
        <h2 id="visit-h">Come and hold one.</h2>
        <p>
          The atelier is a first-floor room in C-Scheme, Jaipur, near Statue Circle. Visits are by appointment so the bench is free for you, Tuesday to Sunday, 11 am to
          7 pm.
        </p>
        <Link href="/visit/" className="go">
          Plan a visit <Arrow />
        </Link>
      </section>
    </main>
  )
}
