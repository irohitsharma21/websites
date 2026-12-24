'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Mark from './Mark'
import s from './Chrome.module.css'

export default function Header() {
  const path = usePathname()
  const at = (p: string) => (path?.startsWith(p) ? ('page' as const) : undefined)
  return (
    <header className={`${s.header} ${path === '/' ? s.onLime : ''}`}>
      <div className={`wrap ${s.bar}`}>
        <Link href="/" className={s.brand} aria-label="Pheri, home">
          <Mark />
          <span>pheri</span>
        </Link>
        <nav aria-label="Main" className={s.nav}>
          <Link href="/pricing/" className={s.link} aria-current={at('/pricing')}>
            Pricing
          </Link>
          <Link href="/docs/" className={s.link} aria-current={at('/docs')}>
            Docs
          </Link>
          <Link href="/start/" className={`btn ${s.cta}`}>
            Start free
          </Link>
        </nav>
      </div>
    </header>
  )
}
