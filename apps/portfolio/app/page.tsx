import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import Hero from '../components/Hero'
import Runs from '../components/Runs'
import Sheet from '../components/Sheet'
import { frameById, srcSet } from '../content/frames'
import { commissions } from '../content/site'
import h from './home.module.css'

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12h15M13 5l7 7-7 7" />
  </svg>
)

// One picture for each kind of work she takes on (stock, credited like every other frame).
const pics = ['before-04', 'hands-02', 'hands-03', 'hands-08']
const at = ['50% 38%', '50% 40%', '40% 50%', '50% 50%']
const SIZES = '(max-width: 899px) 110vw, 85vh'

export default function Home() {
  return (
    <>
      <Hero />
      <Runs />
      <Sheet />

      <section className={h.book} aria-labelledby="book-h">
        <h2 id="book-h" className={h.h2}>
          Book her
        </h2>
        <ul className={h.doors}>
          {commissions.map((c, i) => {
            const f = frameById(pics[i])!
            return (
              <li key={c.name} className={h.door} style={{ backgroundColor: f.color }}>
                <Link href={`/enquire/?kind=${c.id}`} className={h.way} data-cursor="Ask">
                  <picture>
                    <source type="image/avif" srcSet={srcSet(f, 'avif')} sizes={SIZES} />
                    <source type="image/webp" srcSet={srcSet(f, 'webp')} sizes={SIZES} />
                    <img src={`${f.src}-1080.webp`} alt="" width={f.w} height={f.h} loading="lazy" decoding="async" style={{ objectPosition: at[i] }} />
                  </picture>
                  <span className={h.words}>
                    <strong className={h.job}>{c.name}</strong>
                    <span className={h.price}>
                      <b>{formatINR(c.price)}</b> {c.unit}
                    </span>
                    <span className={h.what}>{c.what}</span>
                    <span className={h.go}>
                      Ask about a date <Arrow />
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section className={h.ask} aria-label="Enquire">
        <Link href="/enquire/" className={h.askLink}>
          <span className={h.l1}>Tell her</span>
          <span className={h.l2}>
            the date <Arrow />
          </span>
        </Link>
        <p className={h.askNote}>
          Taking commissions for 2027. <Link href="/about/">How she works, and full rates</Link>
        </p>
      </section>
    </>
  )
}
