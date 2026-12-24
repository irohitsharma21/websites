import type { Metadata } from 'next'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import images from '@/content/images.json'
import s from './og.module.css'

const IMG = images as unknown as Record<string, ImgEntry>

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <main className={s.og}>
      <div className={s.text}>
        <p className={s.name}>Pehli Khep</p>
        <p className={s.what}>Bakery and café, Dehradun</p>
        <p className={s.line}>
          Butter buns came out <span>4 min ago.</span>
        </p>
      </div>
      <div className={s.pic}>
        <Picture img={IMG['bakes/bun']} alt="" sizes="520px" priority imgClassName={s.img} />
      </div>
    </main>
  )
}
