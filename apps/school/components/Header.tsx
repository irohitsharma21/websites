import Link from 'next/link'
import { Mark } from './Sprig'
import { NavLinks } from './NavLinks'
import s from './chrome.module.css'

export function Header() {
  return (
    <header className={s.header} data-site-header>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className={`wrap ${s.bar}`}>
        <Link href="/" className={s.brand}>
          <Mark className={s.mark} />
          <span className={s.brandText}>
            <span className={s.brandName}>Sheesham Grove School</span>
            <span className={s.brandPlace}>Shastri Nagar, Meerut</span>
          </span>
        </Link>
        <NavLinks />
        <Link href="/admissions/#visit" className={`btn btnRed ${s.enquire}`}>
          Enquire
        </Link>
      </div>
    </header>
  )
}
