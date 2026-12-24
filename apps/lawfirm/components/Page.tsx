import type { ReactNode } from 'react'
import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { firm, hours } from '@/content/firm'
import { practices } from '@/content/practices'
import { typeset } from '@/lib/typeset'
import { SLUG } from '@/site'
import s from './chrome.module.css'

export type NavKey = 'practice' | 'find' | 'firm' | 'consult'

const NAV: { key: NavKey; href: string; long: string; short: string }[] = [
  { key: 'practice', href: '/practice/', long: 'Practice areas', short: 'Practice' },
  { key: 'find', href: '/find/', long: 'Find your matter', short: 'Finder' },
  { key: 'firm', href: '/firm/', long: 'The firm', short: 'The firm' },
  { key: 'consult', href: '/consult/', long: 'Consultation', short: 'Consult' },
]

function Header({ current, poster }: { current?: NavKey; poster?: boolean }) {
  return (
    <header className={`${s.head} ${poster ? s.onPoster : ''} noprint`}>
      <div className={s.headIn}>
        <Link href="/" className={s.name}>
          Raizada Kidwai <span className={s.amp}>&amp;</span> Bhalla
        </Link>
        <nav aria-label="Main" className={s.nav}>
          <ul>
            {NAV.map((n) => (
              <li key={n.key}>
                <Link href={n.href} aria-current={current === n.key ? 'page' : undefined}>
                  <span className={s.long}>{n.long}</span>
                  <span className={s.short}>{n.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

/** `bare` leaves out the address and hours, on pages whose last section has just given them. */
function Footer({ bare }: { bare?: boolean }) {
  const concept = conceptLink(SLUG)
  return (
    <footer className={`dark ${s.foot}`}>
      <div className={`${s.footIn} ${bare ? s.footBare : ''} noprint`}>
        <nav aria-label="Contents" className={s.fCol}>
          <h2 className={s.fHead}>Contents</h2>
          <ul className={s.fList}>
            <li>
              <Link prefetch={false} href="/">Title page</Link>
            </li>
            <li>
              <Link prefetch={false} href="/practice/">Practice areas</Link>
              <ul className={s.fSub}>
                {practices.map((p) => (
                  <li key={p.slug}>
                    <Link prefetch={false} href={`/practice/${p.slug}/`}>{p.name}</Link>
                  </li>
                ))}
              </ul>
            </li>
            <li>
              <Link prefetch={false} href="/find/">Find where your matter belongs</Link>
            </li>
            <li>
              <Link prefetch={false} href="/consult/">Request a consultation</Link>
            </li>
            <li>
              <Link prefetch={false} href="/firm/">The firm, fees and chambers</Link>
            </li>
            <li>
              <Link prefetch={false} href="/notice/">Notice to the reader</Link>
            </li>
          </ul>
        </nav>
        {bare ? null : (
          <div className={s.fCol}>
            <h2 className={s.fHead}>Chambers</h2>
            <p>
              {firm.name}
              <br />
              {firm.style}
              <br />
              {firm.locality}, {firm.city} {firm.pin}
            </p>
            <dl className={s.fHours}>
              {hours.map((h) => (
                <div key={h.days}>
                  <dt>{h.days}</dt>
                  <dd>{typeset(h.time)}</dd>
                </div>
              ))}
            </dl>
            <p>
              Telephone <span className="nowrap">{firm.phone}</span>
              <br />
              <span className={s.fDim}>A demonstration number. It does not ring anywhere.</span>
            </p>
          </div>
        )}
        <div className={s.fCol}>
          <h2 className={s.fHead}>Notice</h2>
          <p>
            Advocates in India may not advertise or solicit work. This website is published for information only, and
            nothing on it is legal advice. <Link prefetch={false} href="/notice/">Read the notice in full.</Link>
          </p>
          <h2 className={`${s.fHead} ${s.fHead2}`}>Colophon</h2>
          <p>
            Set in Newsreader, in one weight, roman and italic, with small capitals taken from its six-point master. The
            still life on the title page is modelled and lit in the browser; the files, the door and the desk on the
            other pages are modelled and rendered for this site. No tracking, nothing loaded from elsewhere.
          </p>
        </div>
      </div>
      <p className={s.concept}>
        <a href={concept.href} title={concept.title} className="noprint">
          {concept.label}
        </a>
        <span className="noprint"> · </span>
        <span>{concept.disclosure}</span>
      </p>
    </footer>
  )
}

export function Page({ current, poster, bare, flush, children }: { current?: NavKey; poster?: boolean; bare?: boolean; /** the last section runs into the footer */ flush?: boolean; children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to the text
      </a>
      <Header current={current} poster={poster} />
      <p className={`printonly ${s.printHead}`}>
        {firm.name}, {firm.style} · {firm.locality}, {firm.city} {firm.pin}
      </p>
      <main id="main" tabIndex={-1} className={`${s.main} ${poster ? s.mainPoster : ''} ${bare || flush ? s.mainBare : ''}`}>
        {children}
      </main>
      <Footer bare={bare} />
    </>
  )
}
