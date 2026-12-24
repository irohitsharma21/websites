import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '@/site'
import s from './chrome.module.css'

export function Header() {
  return (
    <header className={s.header}>
      <Link href="/" className={`${s.word} display`} aria-label="Pehli Khep, home">
        Pehli Khep
      </Link>
      <nav className={s.nav} aria-label="Sections">
        <Link href="/#sheet">Bake sheet</Link>
        <Link href="/#counter">Counter</Link>
        <Link href="/#cafe">Café</Link>
        <Link href="/#visit">Find us</Link>
      </nav>
      <Link href="/pre-order/" className={s.order}>
        Pre-order
      </Link>
    </header>
  )
}

export function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.footer}>
      <p className={`${s.big} display`}>The first batch is at six.</p>
      <div className={s.cols}>
        <p>
          Pehli Khep
          <br />
          Rajpur Road, Dehradun, Uttarakhand 248001
        </p>
        <p>
          Shutter up 7:00 am, down 9:00 pm, every day
          <br />
          Counter phone +91 135 555 0112
        </p>
        <p className={s.links}>
          <Link href="/pre-order/">Pre-order for pickup</Link>
          <Link href="/#sheet">Today’s bake sheet</Link>
        </p>
      </div>
      <p className={s.concept}>
        <a href={c.href} title={c.title}>
          {c.label}
        </a>
        <span>{c.disclosure} Photographs are from Unsplash, the film from Pexels; the shopfront is a render.</span>
      </p>
    </footer>
  )
}
