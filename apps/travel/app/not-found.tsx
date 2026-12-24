import Link from 'next/link'
import s from './not-found.module.css'

export const metadata = { title: 'Off the map' }

export default function NotFound() {
  return (
    <main id="main" className={`wrap ${s.page}`}>
      <div className={s.text}>
        <p className={`${s.alt} num`}>
          <span className="vh">Error </span>404<span className={s.unit}> m</span>
        </p>
        <h1 className={s.h1}>You’ve walked off the map.</h1>
        <p className={s.line}>
          There is no trail at this address. The link may be old, or a letter went missing on the way up. The way back is short and all downhill.
        </p>
        <div className={s.go}>
          <Link className="btn btn--tent" href="/">
            Back to the Hampta crossing
            <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
              <path d="M1 6h15M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <Link className="btn" href="/plan/">Plan a trip</Link>
        </div>
      </div>
      <svg className={s.sketch} viewBox="0 0 520 300" aria-hidden="true">
        <path d="M0 250 70 170l46 44 64-120 58 92 40-46 70 96 54-60 118 74" fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M0 268c60-10 120 6 190-4s130-12 200 0 90 6 130 2" fill="none" stroke="var(--line-2)" strokeWidth="1.5" />
        <path d="M0 284c70-8 130 6 200 0s140-10 320 2" fill="none" stroke="var(--line)" strokeWidth="1.5" />
        <path className={s.route} d="M18 262c40-30 70-12 96-40s40-96 64-122 44 60 62 84 36-34 46-42c40-34 70-58 96-64s50 10 70-6 28-36 40-46" fill="none" stroke="var(--tent)" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 9" />
        <circle cx="492" cy="26" r="7" fill="var(--tent)" stroke="var(--ink)" strokeWidth="2" />
      </svg>
    </main>
  )
}
