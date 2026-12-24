import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { STUDIO } from '@/content/functions'
import type { FnId } from '@/content/functions'
import { SLUG } from '@/site'
import s from './chrome.module.css'

export function Glyph({ id, size = 26 }: { id: FnId; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 28 28', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  if (id === 'haldi')
    return (
      <svg {...common}>
        <circle cx="14" cy="14" r="3.2" fill="currentColor" stroke="none" />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2
          return <circle key={i} cx={Number((14 + 8 * Math.cos(a)).toFixed(2))} cy={Number((14 + 8 * Math.sin(a)).toFixed(2))} r="3.4" />
        })}
      </svg>
    )
  if (id === 'mehndi')
    return (
      <svg {...common}>
        <path d="M17.5 7.5c1.6 1.6 4 .2 3.6-2.2-.4-2.6-3.6-3-5.4-1.2C12 7.800 6.200 10.400 5.200 16c-.9 5 2.400 9.200 8 9.200s9-4.200 8-9.200c-.7-3.400-2.900-4.600-4.300-6.200" />
        <circle cx="13.2" cy="17.5" r="2.6" />
      </svg>
    )
  if (id === 'sangeet')
    return (
      <svg {...common}>
        <path d="M14 2.5L25.5 14L14 25.500L2.500 14Z" />
        <circle cx="14" cy="14" r="4.6" />
        <path d="M11.800 13.600a2.600 2.600 0 0 1 1.900-1.900" />
      </svg>
    )
  return (
    <svg {...common}>
      <path d="M14 2.500c2.600 3.800 4.400 5.800 4.400 8.400a4.400 4.400 0 0 1-8.800 0c0-2.600 1.800-4.600 4.400-8.400Z" />
      <path d="M14 15.300v2.200M9.500 17.500h9v8h-9z" />
    </svg>
  )
}

/** A rupee range set in the display face, with the en dash drawn in the text face so it stays visible. */
export function Money({ children }: { children: string }) {
  const parts = children.split('–')
  if (parts.length !== 2) return <>{children}</>
  return (
    <>
      {parts[0]}
      <span className="dash">–</span>
      {parts[1]}
    </>
  )
}

export function Arrow() {
  return (
    <svg width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 6h17M13 1l5 5-5 5" />
    </svg>
  )
}

export function Header({ home = false }: { home?: boolean }) {
  const base = home ? '' : '/'
  return (
    <header className={s.bar}>
      <Link href="/" className={s.mark} aria-label="Chaar Rasmein, home">
        <span className={s.name}>Chaar Rasmein</span>
        <span className={s.desc}>{STUDIO.descriptor} · Jaipur</span>
      </Link>
      <nav className={s.nav} aria-label="Main">
        <a href={`${base}#function`} className={s.wide}>
          Functions
        </a>
        <a href={`${base}#how`} className={s.wide}>
          How we work
        </a>
        <a href={`${base}#contact`} className={s.wide}>
          Contact
        </a>
        <Link href="/plan/" className={s.plan} aria-current={home ? undefined : 'page'}>
          Budget planner
        </Link>
      </nav>
    </header>
  )
}

export function Footer() {
  const concept = conceptLink(SLUG)
  return (
    <footer className={s.foot}>
      <div className="trim" />
      <div className={s.footIn}>
        <div>
          <p className={s.footName}>Chaar Rasmein</p>
          <p>
            {STUDIO.descriptor}. Design, decor and coordination for every function.
          </p>
        </div>
        <div>
          <p>{STUDIO.address}</p>
          <p className="num">
            {STUDIO.phone} · {STUDIO.email}
          </p>
          <p>{STUDIO.hours}</p>
        </div>
        <div className={s.concept}>
          <a href={concept.href} title={concept.title} className="link">
            {concept.label}
          </a>
          <p>{concept.disclosure} The phone number and email are not real.</p>
        </div>
      </div>
    </footer>
  )
}
