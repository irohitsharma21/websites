import type { Metadata } from 'next'
import s from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

// The first screen as a still: the name stands in the dawn sky, behind the snow range.
export default function Og() {
  return (
    <main id="main" className={s.og}>
      <img src="/valley/sl-0-1920.webp" alt="" width={1920} height={1200} />
      <p className={s.name} aria-hidden="true">{'AATH PEHAR'.split('').map((c, i) => <span key={i}>{c === ' ' ? '\u00a0' : c}</span>)}</p>
      <img src="/valley/gl-0-1920.webp" alt="" width={1920} height={1200} />
      <h1 className={s.line}>A hill resort near Mukteshwar, Kumaon</h1>
    </main>
  )
}
