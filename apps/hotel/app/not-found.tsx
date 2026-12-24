import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '../site'
import s from './not-found.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  const concept = conceptLink(SLUG)
  return (
    <div className={s.page}>
      {/* The valley at midnight: the same view as the home page, eight hours on. */}
      <img className={s.bg} src="/valley/l-6-1280.webp" alt="" width={1280} height={800} decoding="async" />
      <header className={s.top}>
        <Link className={s.mark} href="/">
          Aath Pehar
        </Link>
      </header>
      <main id="main" className={s.main}>
        <p className={s.code}>Error 404</p>
        <h1 className={s.h}>Lost between two ridges</h1>
        <p className={s.p}>This path is not on our map. The house is back the way you came, and the bukhari is still lit.</p>
        <div className={s.ways}>
          <Link className={s.back} href="/">
            Back to the valley
          </Link>
          <Link className={s.book} href="/book/">
            Book a stay
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10h12M11 5l5 5-5 5" />
            </svg>
          </Link>
        </div>
      </main>
      <footer className={s.foot}>
        <a href={concept.href} title={concept.title} rel="noopener">
          {concept.label}
        </a>
        <span>{concept.disclosure}</span>
      </footer>
    </div>
  )
}
