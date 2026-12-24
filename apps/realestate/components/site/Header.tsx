'use client'
// Fixed top bar. It takes the colours of whatever section is under it, hides while the visitor scrolls
// down and returns the moment they scroll up. No menu button at any width: there are only four places to go.
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import s from './header.module.css'

type Ground = 'photo' | 'blue' | 'deep' | 'paper'

const LINKS = [
  { href: '/residences/', label: 'Residences', match: '/residences', wide: false },
  { href: '/plans/three-bed/', label: 'Plans', match: '/plans', wide: true },
  { href: '/#location', label: 'Location', match: '#', wide: true },
]

export function Header() {
  const pathname = usePathname() ?? '/'
  const ref = useRef<HTMLElement>(null)
  const [ground, setGround] = useState<Ground>(pathname === '/' ? 'photo' : 'paper')
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [clear, setClear] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let lastY = window.scrollY
    let isHidden = false
    const root = document.documentElement
    const read = () => {
      raf = 0
      const y = window.scrollY
      // which section is under the bar's middle line
      const probeY = el.offsetHeight / 2
      let g: Ground = 'paper'
      let isClear = false
      for (const node of document.elementsFromPoint(window.innerWidth / 2, probeY)) {
        if (el.contains(node)) continue
        const host = (node as HTMLElement).closest?.('[data-ground]') as HTMLElement | null
        if (host && !el.contains(host)) {
          g = (host.dataset.ground as Ground) ?? 'paper'
          // a section can ask for a see-through bar: <section data-ground="blue" data-header="clear">
          isClear = host.dataset.header === 'clear'
          break
        }
      }
      setGround(g)
      setClear(isClear)
      setScrolled(y > 8)
      const focusInside = el.contains(document.activeElement)
      if (y < 120 || focusInside) isHidden = false
      else if (y > lastY + 6) isHidden = true
      else if (y < lastY - 6) isHidden = false
      if (Math.abs(y - lastY) > 6) lastY = y
      setHidden(isHidden)
      root.style.setProperty('--header-visible', isHidden ? '0' : '1')
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const onFocus = () => onScroll()
    el.addEventListener('focusin', onFocus)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      el.removeEventListener('focusin', onFocus)
      if (raf) cancelAnimationFrame(raf)
      root.style.removeProperty('--header-visible')
    }
  }, [pathname])

  if (pathname.startsWith('/og')) return null

  return (
    <header ref={ref} className={s.header} data-ground={ground} data-hidden={hidden} data-scrolled={scrolled} data-clear={clear}>
      <div className={`wrap ${s.inner}`}>
        <Link href="/" className={s.mark} aria-label="Surmai, home" aria-current={pathname === '/' ? 'page' : undefined}>
          Surmai
        </Link>
        <nav className={s.nav} aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`${s.link} ${l.wide ? s.wideOnly : ''}`} aria-current={pathname.startsWith(l.match) ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
          <Link href="/visit/" className={`btn ${s.cta}`} aria-current={pathname.startsWith('/visit') ? 'page' : undefined}>
            <span className={s.full}>Book a visit</span>
            <span className={s.short} aria-hidden="true">
              Visit
            </span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
