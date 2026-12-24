import type { Metadata } from 'next'
import { frameById } from '../../content/frames'
import o from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

// 1200 x 630, photographed by scripts/og.mjs into public/og.jpg: the first poster of the home page.
export default function Og() {
  const f = frameById('hands-01')!
  return (
    <div className={o.card}>
      <img src={`${f.src}-1600.webp`} alt="" />
      <p className={o.name}>IRA DHANOA</p>
      <img src="/hero/hands-01-fg-1600.webp" alt="" />
      <p className={o.role}>Photographer, Landour</p>
    </div>
  )
}
