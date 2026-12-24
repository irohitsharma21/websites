import Link from 'next/link'
import { Wordmark } from './Wordmark'
import { conceptLink } from '@rohit/kit/concept'
import { brand, hoursRows } from '@/content/site'
import { SLUG } from '@/site'
import s from './Chrome.module.css'

export function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.footer}>
      <div className={s.fTop}>
        <div>
          <Wordmark large />
          <p className={s.fLine}>{brand.descriptor}. {brand.address}.</p>
        </div>
        <dl className={s.fHours}>
          {hoursRows.map((r) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd>{r.days}{r.time ? `, ${r.time}` : ''}</dd>
            </div>
          ))}
          <div>
            <dt>Telephone</dt>
            <dd className="tnum">{brand.phone}</dd>
          </div>
        </dl>
        <ul className={s.fLinks}>
          <li><Link href="/#menu">The menu</Link></li>
          <li><Link href="/menu/">Menu to print</Link></li>
          <li><Link href="/book/">Book a table</Link></li>
          <li><Link href="/#private">Private dining</Link></li>
        </ul>
      </div>
      <p className={s.concept}>
        <a href={c.href} title={c.title}>{c.label}</a>
        <span>{c.disclosure}</span>
      </p>
    </footer>
  )
}
