import type { ReactNode } from 'react'
import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '@/site'
import { firm } from '@/content/firm'
import s from './Shell.module.css'

export type Section = 'home' | 'calculators' | 'calendar' | 'none'
const concept = conceptLink(SLUG)

export function Arrow() {
  return (
    <svg className={s.arrow} width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" focusable="false">
      <path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function Shell({ current = 'none', children }: { current?: Section; children: ReactNode }) {
  const nav: { href: string; label: string; key: Section | 'services' }[] = [
    { href: '/#services', label: 'Services', key: 'services' },
    { href: '/calculators/', label: 'Calculators', key: 'calculators' },
    { href: '/calendar/', label: 'Due dates', key: 'calendar' },
  ]
  return (
    <>
      <a className={s.skip} href="#main">
        Skip to content
      </a>
      <header className={s.header} data-noprint>
        <div className={s.bar} data-wide={current === 'home' || undefined}>
          <Link href="/" className={s.brand} aria-label={`${firm.name}, ${firm.style}: home`}>
            <span className={s.brandName}>{firm.name}</span>
            <span className={s.brandSub}>
              {firm.style}
              <span className={s.brandWhere}> · {firm.locality}</span>
            </span>
          </Link>
          <nav className={s.nav} aria-label="Main">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={s.navLink} aria-current={current === n.key ? 'page' : undefined}>
                {n.label}
                {n.key === 'services' && <span className={s.navMore}>&nbsp;and fees</span>}
              </Link>
            ))}
          </nav>
          <Link href="/#enquire" className={s.enquire}>
            Enquire
          </Link>
        </div>
      </header>
      <div className={s.printHead} aria-hidden="true">
        {firm.name}, {firm.style} · {firm.address} · concept website
      </div>
      <main id="main" className={s.main}>
        {children}
      </main>
      <footer className={s.footer} data-noprint>
        <div className={s.footGrid}>
          <div>
            <p className={s.footName}>{firm.name}</p>
            <p className={s.footMuted}>{firm.style}</p>
            <p className={s.footLine}>
              {firm.address}
              <br />
              {firm.phone}
            </p>
          </div>
          <div>
            <p className={s.footHead}>Office hours</p>
            <dl className={s.hours}>
              {firm.hours.map(([d, h]) => (
                <div key={d}>
                  <dt>{d}</dt>
                  <dd>{h}</dd>
                </div>
              ))}
            </dl>
          </div>
          <nav aria-label="Footer">
            <p className={s.footHead}>On this site</p>
            <ul className={s.footNav}>
              <li><Link href="/#services">Services and fees</Link></li>
              <li><Link href="/calculators/gst/">GST calculator</Link></li>
              <li><Link href="/calculators/emi/">EMI calculator</Link></li>
              <li><Link href="/calculators/sip/">SIP calculator</Link></li>
              <li><Link href="/calendar/">Compliance calendar</Link></li>
              <li><Link href="/#enquire">Enquire</Link></li>
            </ul>
          </nav>
        </div>
        <div className={s.concept}>
          <p>
            {concept.disclosure}{' '}
            <a href={concept.href} title={concept.title} target="_blank" rel="noopener">
              {concept.label}
            </a>
          </p>
          <p>Calculators and dates here are for illustration and are not professional advice.</p>
        </div>
      </footer>
    </>
  )
}
