import { clinic } from '@/content/data'
import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

// 1200 × 630 layout that scripts/og.mjs photographs into public/og.jpg.
export default function Og() {
  return (
    <div className={s.card}>
      <p className={s.word}>Tasalli</p>
      <p className={s.wordHi} lang="hi">
        तसल्ली
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.still} src="/still.webp" alt="" width={677} height={547} />
      <p className={s.q}>
        What is troubling you today?
        <span lang="hi">आज क्या तकलीफ़ है?</span>
      </p>
      <p className={s.where}>
        {clinic.kind.en} · {clinic.locality.en}
      </p>
    </div>
  )
}
