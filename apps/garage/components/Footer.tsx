import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '@/site'
import { business } from '@/content/services'
import s from './Footer.module.css'

export function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.foot}>
      <p className={s.big} aria-hidden>
        Girari Garage
      </p>
      <div className={s.cols}>
        <div>
          <h2 className={s.h}>Workshop</h2>
          <p>
            {business.name}
            <br />
            {business.address}
          </p>
          <p className={s.num}>{business.phone}</p>
        </div>
        <div>
          <h2 className={s.h}>Open</h2>
          {business.hours.map(([d, t]) => (
            <p key={d}>
              {d}
              <br />
              <span className={s.num}>{t}</span>
            </p>
          ))}
        </div>
        <div>
          <h2 className={s.h}>Go to</h2>
          <ul className={s.list}>
            <li>
              <Link href="/">The wheel, part by part</Link>
            </li>
            <li>
              <Link href="/estimate/">Build an estimate</Link>
            </li>
            <li>
              <Link href="/book/">Book a bay slot</Link>
            </li>
            <li>
              <Link href="/#detailing">Detailing prices</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className={s.base}>
        <p>
          <a href={c.href} title={c.title} className={s.concept}>
            {c.label}
          </a>
          <span className={s.disc}>{c.disclosure}</span>
        </p>
        <p className={s.disc}>The phone number is not real. Prices are part of the concept.</p>
      </div>
    </footer>
  )
}
