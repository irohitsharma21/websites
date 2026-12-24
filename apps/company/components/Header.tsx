'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { nav } from '@/content/site'
import Mark from './Mark'
import ui from './ui.module.css'
import s from './Header.module.css'

/** Full header at the top of the page; scrolled, it folds into one low bar that stays: mark, menu, enquiry in amber. */
export default function Header() {
  const path = usePathname()
  const mark = useRef<HTMLSpanElement | null>(null)
  const [low, setLow] = useState(false)
  useEffect(() => {
    const el = mark.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setLow(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <>
      <span ref={mark} className={s.sentinel} aria-hidden="true" />
      <header className={s.header} data-low={low || undefined}>
        <div className={`${ui.frame} ${s.row}`}>
          <Link href="/" className={s.brand} aria-label="Uttarpath Group, home">
            <Mark />
            <span className={s.word}>
              Uttarpath<span> Group</span>
            </span>
          </Link>
          <nav aria-label="Main" className={s.nav}>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} aria-current={path === n.href ? 'page' : path.startsWith(n.href) ? 'true' : undefined} className={n.href === '/contact/' ? s.ask : undefined}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
    </>
  )
}
