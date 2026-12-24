import Link from 'next/link'
import { RfqLink, NavLinks } from './Lists'
import s from './Chrome.module.css'

export function Mark({ size = 28 }: { size?: number }) {
  // The gate-valve symbol from a piping diagram: two triangles meeting at the seat, stem and handwheel above.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M3 13v14l13-7zM29 13v14l-13-7z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="miter" />
      <path d="M16 20V7M9 7h14" fill="none" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  )
}

export function Header() {
  return (
    <header className={`${s.header} no-print`}>
      <div className={`wrap ${s.bar}`}>
        <Link href="/" className={s.brand} aria-label="Varpal Valves, home">
          <Mark />
          <span>
            Varpal <b>Valves</b>
          </span>
        </Link>
        <nav className={s.nav} aria-label="Main">
          <NavLinks />
        </nav>
        <RfqLink />
      </div>
    </header>
  )
}
