import type { CSSProperties } from 'react'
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
const pics = ['before-05', 'hands-02', 'hands-03', 'hands-08']
const SIZES = '(max-width: 759px) 46vw, 24vw'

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
        <ul className={h.cards}>
          {commissions.map((c, i) => {
            const f = frameById(pics[i])!
            return (
              <li key={c.name} className={h.card} style={{ '--k': i } as CSSProperties}>
                <div className={h.cardPic} style={{ backgroundColor: f.color }}>
                  <picture>
                    <source type="image/avif" srcSet={srcSet(f, 'avif')} sizes={SIZES} />
                    <source type="image/webp" srcSet={srcSet(f, 'webp')} sizes={SIZES} />
                    <img src={`${f.src}-640.webp`} alt={f.alt} width={f.w} height={f.h} loading="lazy" decoding="async" />
                  </picture>
                </div>
                <h3>{c.name}</h3>
                <p className={h.price}>
                  <strong>{formatINR(c.price)}</strong> {c.unit}
                </p>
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
