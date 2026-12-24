import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { business } from '@/content/salon'
import { SLUG } from '@/site'
import s from './Chrome.module.css'

export function Header({ over = false }: { over?: boolean }) {
  return (
    <header className={s.header} data-over={over || undefined}>
      <Link href="/" className={s.brand}>
        <span className={s.word}>
          Gesu
          <svg viewBox="0 0 44 18" aria-hidden="true" focusable="false">
            <path d="M1 5c12 0 14 9 26 9 6 0 10-2 16-6" />
            <path d="M1 8c12 0 14 8 26 8 6 0 10-3 16-5" />
            <path d="M1 11c11 0 15 6 26 6 7 0 10-4 16-3" />
          </svg>
        </span>
        <span className={s.tag}>Salon &amp; Spa · {business.locality}, {business.city}</span>
      </Link>
      <nav className={s.nav} aria-label="Main">
        <Link href="/prices/">Price list</Link>
        <Link href="/#visit" className={s.wide}>
          Hours &amp; visit
        </Link>
      </nav>
    </header>
  )
}

export function Footer({ clearBar = false }: { clearBar?: boolean }) {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.footer} data-clear={clearBar || undefined}>
      <div className={s.fGrid}>
        <div>
          <p className={s.fWord}>Gesu</p>
          <p>
            Salon &amp; Spa
            <br />
            {business.address}
          </p>
        </div>
        <div>
          <p>
            {business.hours}
            <br />
            {business.closed}
          </p>
          <p>Desk {business.phone}</p>
        </div>
        <nav className={s.fNav} aria-label="Footer">
          <Link href="/#what">Book a visit</Link>
          <Link href="/prices/">Price list</Link>
          <Link href="/#care">How we keep it clean</Link>
        </nav>
      </div>
      <p className={s.concept}>
        <a href={c.href} title={c.title}>
          {c.label}
        </a>
        <span>{c.disclosure}</span>
      </p>
    </footer>
  )
}
