'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Wordmark } from './Wordmark'
import s from './Chrome.module.css'

/** Clear over the first-screen poster on the home page, solid everywhere else. */
export function Header() {
  const home = usePathname() === '/'
  const [solid, setSolid] = useState(!home)
  useEffect(() => {
    const poster = document.querySelector<HTMLElement>('[data-poster]')
    if (!poster) { setSolid(true); return }
    const check = () => setSolid(poster.getBoundingClientRect().bottom <= 72)
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check) }
  }, [home])
  return (
    <header className={s.header} data-solid={solid ? 'true' : 'false'}>
      <Link href="/" className={s.home}>
        <Wordmark />
      </Link>
      <nav className={s.nav} aria-label="Main">
        <Link href="/#menu" className={s.link}>Menu</Link>
        <Link href="/#private" className={`${s.link} ${s.wide}`}>Private dining</Link>
        <Link href="/#visit" className={s.link}>Find us</Link>
        <Link href="/book/" className={`btn ${s.book}`}><span>Book<span className={s.wide}> a table</span></span></Link>
      </nav>
    </header>
  )
}
