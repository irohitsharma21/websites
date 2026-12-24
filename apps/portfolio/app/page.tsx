import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import Sheet from '../components/Sheet'
import { commissions } from '../content/site'
import h from './home.module.css'

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12h15M13 5l7 7-7 7" />
  </svg>
)

export default function Home() {
  return (
    <>
      <div className={h.hero}>
        <h1 className={h.title}>
          <span>Hill towns out of season,</span> <span>hands at work,</span> <span>and the hour before a wedding.</span>
        </h1>
        <div className={h.intro}>
          <p>
            Ira Dhanoa is a documentary and portrait photographer in Landour, Mussoorie. This is her working sheet, printed on the grey she edits against,
            so the only colour here is in the pictures.
          </p>
          <Link href="/enquire/" className={h.cta}>
            Taking commissions for 2027 <Arrow />
          </Link>
        </div>
      </div>

      <Sheet />

      <section className={h.work} aria-labelledby="work-h">
        <h2 id="work-h" className={h.h2}>
          What she takes on
        </h2>
        <ul className={h.rows}>
          {commissions.map((c) => (
            <li key={c.name} className={h.row}>
              <h3>{c.name}</h3>
              <p>{c.what}</p>
              <p className={h.price}>
                <strong>{formatINR(c.price)}</strong> {c.unit}
              </p>
            </li>
          ))}
        </ul>
        <div className={h.after}>
          <Link href="/enquire/" className="btn">
            Ask about a date <Arrow />
          </Link>
          <Link href="/about/" className={h.more}>
            How she works, and full rates
          </Link>
        </div>
      </section>
    </>
  )
}
