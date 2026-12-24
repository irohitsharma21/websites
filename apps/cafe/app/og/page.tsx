import type { Metadata } from 'next'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import s from './og.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main className={s.og}>
      <p className={s.clock}>
        4:06<span>pm</span>
      </p>
      <div className={s.pic}>
        <Picture img={IMG['cut/puff']} alt="" sizes="700px" priority placeholder="none" imgClassName={s.img} />
      </div>
      <div className={s.text}>
        <p className={s.line}>
          Veg puffs came out <span>6 min ago.</span>
        </p>
        <p className={s.what}>Pehli Khep · bakery and café, Rajpur Road, Dehradun</p>
      </div>
    </main>
  )
}
