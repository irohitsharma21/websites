'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import s from './Header.module.css'

const links = [
  { href: '/timetable/', label: 'Timetable' },
  { href: '/plans/', label: 'Plans' },
]

export default function Header() {
  const path = usePathname()
  return (
    <header className={`${s.bar} onCobalt`} data-home={path === '/' || path === '/og/' ? '' : undefined}>
      <div className={`wrap ${s.in}`}>
        <Link href="/" className={s.mark} aria-label="Bhaar, home">
          <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true">
            <rect y="8" width="26" height="2.4" fill="var(--signal)" />
            <rect x="2" y="1" width="3.4" height="16" rx="1" fill="currentColor" />
            <rect x="20.6" y="1" width="3.4" height="16" rx="1" fill="currentColor" />
          </svg>
          <span>BHAAR</span>
        </Link>
        <nav aria-label="Main" className={s.nav}>
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={s.a} aria-current={path === l.href ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
          <Link href="/trial/" className={s.cta} aria-current={path === '/trial/' ? 'page' : undefined}>
            <span className={s.long}>Book a trial</span>
            <span className={s.short}>Trial</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
