import type { Metadata } from 'next'
import { Mark } from '../../components/Bar'
import s from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main id="main" className={s.og}>
      <p className={s.giant} aria-hidden="true">US PAAR</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.land} src="/img/stills/hero-wide-1920.webp" alt="" />
      <div className={s.shade} />
      <p className={s.brand}><Mark size={46} /> Us Paar</p>
      <h1 className={s.line}>Himalayan treks from Manali</h1>
    </main>
  )
}
