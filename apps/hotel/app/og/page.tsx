import type { Metadata } from 'next'
import s from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main id="main" className={s.og}>
      <img src="/valley/l-0-1920.webp" alt="" width={1920} height={1200} />
      <div className={s.text}>
        <p className={s.name}>Aath Pehar</p>
        <p className={s.line}>A hill resort near Mukteshwar, Kumaon</p>
      </div>
    </main>
  )
}
