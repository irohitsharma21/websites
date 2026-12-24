import type { Metadata } from 'next'
import imagesJson from '@/content/images.json'
import type { ImgEntry } from '@rohit/kit/picture'
import s from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

const images = imagesJson as unknown as Record<string, ImgEntry>

/** The first screen in 1200 × 630: the name on the cloth, the setting laid over it, the brass cover still on. */
export default function Og() {
  return (
    <div className={s.card}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.cloth} src={`${images['cut/clothonly'].src}-1440.webp`} alt="" />
      <h1 className={s.word} aria-label="Saleeqa">{'SALEEQA'.split('').map((c, i) => <span key={i}>{c}</span>)}</h1>
      {['cut/statics', 'cut/empty', 'table/cover'].map((k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={k} className={s.layer} src={`${images[k].src}-1440.webp`} alt="" />
      ))}
      <div className={s.text}>
        <p className={s.line}>North Indian fine dining</p>
        <p className={s.where}>Sunder Nagar, New Delhi</p>
      </div>
    </div>
  )
}
