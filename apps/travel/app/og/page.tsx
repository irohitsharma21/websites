import type { Metadata } from 'next'
import { R, RELIEF, RELIEF_LINE, CAMP_I } from '../../content/hampta'
import { Mark } from '../../components/Bar'
import s from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main id="main" className={s.og}>
      <div className={s.map}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/relief-1700.webp" alt="" />
        <svg viewBox={`0 0 ${RELIEF.w} ${RELIEF.h}`} aria-hidden="true">
          <polyline points={RELIEF_LINE} fill="none" stroke="#fff" strokeWidth="16" strokeLinejoin="round" strokeLinecap="round" />
          <polyline points={RELIEF_LINE} fill="none" stroke="#ff5a1f" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
          {CAMP_I.map((ci, i) => (
            <circle key={i} cx={R.reliefUV[ci][0] * RELIEF.w} cy={R.reliefUV[ci][1] * RELIEF.h} r="14" fill="#fff" stroke="#0f2029" strokeWidth="6" />
          ))}
        </svg>
      </div>
      <div className={s.txt}>
        <p className={s.brand}><Mark size={54} /> Us Paar</p>
        <h1>Himalayan treks from Manali</h1>
        <p className={s.sub}>Fly the Hampta Pass route, camp by camp</p>
      </div>
    </main>
  )
}
