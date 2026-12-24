import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '@/site'
import Mark from './Mark'
import s from './Chrome.module.css'

export default function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.footGrid}`}>
        <div>
          <Link href="/" className={s.brand} aria-label="Pheri, home">
            <Mark size={24} />
            <span>pheri</span>
          </Link>
          <p className={s.footNote}>A pheri is a round: what a hawker or a delivery boy does every day. The software plans it.</p>
        </div>
        <nav aria-label="Footer" className={s.footNav}>
          <Link href="/#planner">The planner</Link>
          <Link href="/pricing/">Pricing</Link>
          <Link href="/docs/">Docs</Link>
          <Link href="/start/">Start free</Link>
        </nav>
        <address className={s.address}>
          Pheri
          <br />
          Sector 44, Gurugram, Haryana 122003
          <br />
          +91 124 555 0119
        </address>
      </div>
      <div className="wrap">
        <p className={s.legal}>
          <a href={c.href} title={c.title} className={s.concept}>
            {c.label}
          </a>
          <span> · {c.disclosure}</span>
        </p>
      </div>
    </footer>
  )
}
