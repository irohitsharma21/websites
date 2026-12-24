import type { Metadata } from 'next'
import imagesJson from '@/content/images.json'
import type { ImgEntry } from '@rohit/kit/picture'
import s from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  const img = (imagesJson as unknown as Record<string, ImgEntry>)['table/nihari']
  return (
    <div className={s.card}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.pic} src={`${img.src}-1440.webp`} alt="" />
      <div className={s.text}>
        <p className={s.hindi} lang="hi">सलीक़ा</p>
        <h1>Saleeqa</h1>
        <p className={s.line}>North Indian fine dining</p>
        <p className={s.where}>Sunder Nagar, New Delhi</p>
      </div>
    </div>
  )
}
