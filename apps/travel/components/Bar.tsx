'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import s from './Bar.module.css'

export function Mark({ size = 30 }: { size?: number }) {
  // A ridge with a low saddle; the orange dot has crossed to the other side.
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <path d="M2 23 9.5 8l5 8.5 3.5-4L28 23" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="22.5" cy="9" r="2.6" fill="var(--tent)" />
    </svg>
  )
}

export function Bar() {
  // Over the full-bleed terrain the bar is clear; once the pinned scene lets go and its words scroll up, it turns solid.
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => {
      const stage = document.querySelector<HTMLElement>('[data-hero]')
      setSolid(!stage || stage.getBoundingClientRect().top < -60)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  return (
    <>
      <header className={s.bar} data-solid={solid}>
        <Link href="/" className={s.brand}>
          <Mark />
          <span className={s.name}>Us Paar</span>
          <span className={s.desc}>Himalayan treks</span>
          <span className="vh">, home</span>
        </Link>
        <nav className={s.nav} aria-label="Main">
          <Link href="/#dates" className={s.navLink}>Dates</Link>
          <Link href="/#days" className={s.navLink}>The crossing</Link>
          <Link href="/#treks" className={s.navLink}>Other treks</Link>
          <Link href="/plan/" className={`btn btn--tent ${s.cta}`}>Plan a trip</Link>
        </nav>
      </header>
      <div className={s.spacer} />
    </>
  )
}
