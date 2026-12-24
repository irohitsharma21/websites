'use client'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { conceptLink } from '@rohit/kit/concept'
import { person } from '../content/site'
import Cursor from './Cursor'
import c from './Chrome.module.css'

const nav = [
  { href: '/', label: 'Work' },
  { href: '/about/', label: 'About' },
  { href: '/enquire/', label: 'Enquire' },
]
const concept = conceptLink('portfolio')

export default function Chrome({ children }: { children: ReactNode }) {
  const path = usePathname() || '/'
  if (path.startsWith('/og')) return <>{children}</>
  const here = (href: string) => (href === '/' ? path === '/' : path.startsWith(href))
  return (
    <>
      <header className={c.head}>
        <Link href="/" className={c.mark} aria-label="Ira Dhanoa, home">
          Ira Dhanoa
        </Link>
        <nav aria-label="Main">
          <ul className={c.nav}>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={c.link} aria-current={here(n.href) ? 'page' : undefined}>
                  <span>{n.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="main">{children}</main>
      <Cursor />
      <footer className={c.foot}>
        <div className={c.footTop}>
          <p className={c.footName}>
            Ira Dhanoa
            <span>{person.role}</span>
          </p>
          <address className={c.addr}>
            {person.address}
            <br />
            {person.reach}
            <br />
            <span className={c.tel}>{person.phone}</span>
          </address>
          <ul className={c.footNav}>
            <li><Link href="/#sheet">The whole sheet</Link></li>
            <li><Link href="/about/">About and rates</Link></li>
            <li><Link href="/enquire/">Enquire</Link></li>
            <li><Link href="/credits/">Picture credits</Link></li>
          </ul>
        </div>
        <p className={c.concept}>
          <a href={concept.href} title={concept.title}>
            {concept.label}
          </a>
          <span>
            {' '}
            Ira Dhanoa is an invented photographer. The pictures are licensed stock by the photographers named on the{' '}
            <Link href="/credits/">credits page</Link>. Forms on this site are demos that send nothing.
          </span>
        </p>
      </footer>
    </>
  )
}
