'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import s from './chrome.module.css'

const links = [
  { href: '/admissions/', label: 'Admissions' },
  { href: '/fees/', label: 'Fees' },
  { href: '/timetable/', label: 'Timetable' },
  { href: '/coaching/', label: 'Coaching' },
]

export function NavLinks() {
  const path = usePathname() ?? '/'
  return (
    <nav className={s.nav} aria-label="Main">
      <ul>
        {links.map((l) => {
          const on = path.startsWith(l.href)
          return (
            <li key={l.href}>
              <Link href={l.href} aria-current={on ? 'page' : undefined} className={s.navLink}>
                {l.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
