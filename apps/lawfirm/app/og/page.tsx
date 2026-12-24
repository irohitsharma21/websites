import type { Metadata } from 'next'
import o from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

// 1200 × 630, photographed by scripts/og.mjs into public/og.jpg.
export default function Og() {
  return (
    <div className={o.card}>
      <p className={o.top}>Advocates &amp; Solicitors</p>
      <p className={o.name}>
        Raizada Kidwai
        <br />
        <span className={o.amp}>&amp;</span> Bhalla
      </p>
      <div className={o.foot}>
        <p>Nizamuddin East, New Delhi</p>
        <p className={o.it}>Disputes, property, family, recovery, company</p>
      </div>
    </div>
  )
}
