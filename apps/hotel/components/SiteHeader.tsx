import Link from 'next/link'
import s from './SiteHeader.module.css'

/** `scene` sits on the valley picture and takes its ink from the hour; `page` sits on the mist surface. */
export default function SiteHeader({ variant = 'page' }: { variant?: 'scene' | 'page' }) {
  return (
    <header className={`${s.header} ${variant === 'scene' ? s.scene : s.page}`}>
      <Link href="/" className={s.mark} aria-label="Aath Pehar, home">
        <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
          <circle cx="14" cy="14" r="12.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M14 1.75v24.5M1.75 14h24.5M5.35 5.35l17.3 17.3M22.65 5.35l-17.3 17.3" stroke="currentColor" strokeWidth="1" opacity=".55" />
          <path d="M14 14 14 1.75A12.25 12.25 0 0 1 22.65 5.35Z" fill="currentColor" />
        </svg>
        <span>Aath Pehar</span>
      </Link>
      <nav className={s.nav} aria-label="Main">
        <Link href="/#rooms" className={s.link}>Rooms</Link>
        <Link href="/#reach" className={`${s.link} ${s.wide}`}>Getting here</Link>
        <Link href="/book/" className={s.book}>Book a stay</Link>
      </nav>
    </header>
  )
}
