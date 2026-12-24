import Link from 'next/link'
import css from './Header.module.css'

export function Header() {
  return (
    <header className={css.header}>
      <Link href="/" className={css.mark} aria-label="Ratti & Tola, home">
        Ratti <span>&amp;</span> Tola
      </Link>
      <nav aria-label="Main" className={css.nav}>
        <Link href="/make/">Make yours</Link>
        <Link href="/visit/">Visit</Link>
      </nav>
    </header>
  )
}
