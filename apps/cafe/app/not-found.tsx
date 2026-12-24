import Link from 'next/link'
import s from './not-found.module.css'

export const metadata = { title: 'Nothing on this tray' }

export default function NotFound() {
  return (
    <main id="main" className={s.page}>
      <svg className={s.tray} viewBox="0 0 320 120" aria-hidden="true">
        <rect x="6" y="34" width="308" height="62" rx="16" fill="none" stroke="currentColor" strokeWidth="6" />
        <path d="M40 66h240" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 14" />
        <circle cx="96" cy="60" r="3" fill="currentColor" />
        <circle cx="214" cy="74" r="3" fill="currentColor" />
        <circle cx="160" cy="56" r="2.5" fill="currentColor" />
      </svg>
      <h1 className="display">This tray is empty.</h1>
      <p>Only crumbs here. The page you asked for is not on the site, or that batch has sold out.</p>
      <div className={s.actions}>
        <Link href="/" className="btn">
          See what is out of the oven
        </Link>
        <Link href="/pre-order/" className="btn btnLine">
          Pre-order for pickup
        </Link>
      </div>
    </main>
  )
}
