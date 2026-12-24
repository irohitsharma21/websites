import type { Metadata } from 'next'
import Link from 'next/link'
import { IconList, IconStreet } from '@/lib/icons'
import s from './not-found.module.css'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } }

export default function NotFound() {
  return (
    <main id="main" className={s.page} data-dusk>
      <div className={`wrap ${s.in}`}>
        <Link className={s.brand} href="/">
          Rohit Sharma
        </Link>
        <div className={s.middle}>
          <svg className={s.shutter} viewBox="0 0 104 80" aria-hidden="true" fill="none">
            <path d="M4 78V6h96v72" stroke="#5A7090" strokeWidth="4" />
            <path d="M2 78h100" stroke="#5A7090" strokeWidth="6" />
            <path d="M14 18h76M14 28h76M14 38h76M14 48h76M14 58h76M14 68h76" stroke="#213657" strokeWidth="6" />
          </svg>
          <h1 className={s.h1}>This shop isn&rsquo;t on the street.</h1>
          <p className={s.text}>The page you asked for does not exist, or the sample has moved. Everything else is open.</p>
          <div className={s.buttons}>
            <Link className="btn" href="/">
              <IconStreet />
              Back to the street
            </Link>
            <Link className="btn btn--line" href="/websites/">
              <IconList />
              See all samples
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
