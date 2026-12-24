import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { brand, hoursRows } from '@/content/site'
import { SLUG } from '@/site'
import s from './Chrome.module.css'

export function Wordmark({ large = false }: { large?: boolean }) {
  return (
    <span className={large ? s.markLarge : s.mark}>
      <span>{brand.name}</span>
      <span className={s.hindi} lang="hi" aria-hidden="true">{brand.hindi}</span>
    </span>
  )
}

export function Header() {
  return (
    <header className={s.header}>
      <Link href="/" className={s.home} aria-label="Saleeqa, home">
        <Wordmark />
      </Link>
      <nav className={s.nav} aria-label="Main">
        <Link href="/#menu" className={s.link}>Menu</Link>
        <Link href="/#private" className={`${s.link} ${s.wide}`}>Private dining</Link>
        <Link href="/#visit" className={s.link}>Find us</Link>
        <Link href="/book/" className={`btn ${s.book}`}><span>Book<span className={s.wide}> a table</span></span></Link>
      </nav>
    </header>
  )
}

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
