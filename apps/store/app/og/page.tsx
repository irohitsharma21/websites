import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <div className={s.og}>
      <div className={s.text}>
        <p className={s.name}>Peeli Batti</p>
        <p className={s.line}>Lamps from Moradabad. Every one has a switch.</p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/lamps/chatai-on-900.webp" alt="" width={630} height={630} />
    </div>
  )
}
