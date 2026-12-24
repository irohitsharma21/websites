import s from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

// og-poster.jpg is the first screen of the home page itself, photographed at 1200 x 630 with all four lamps on.
export default function Og() {
  return (
    <div className={s.og}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/og-poster.jpg" alt="" width={1200} height={630} />
      <p className={s.line}>Lamps from Moradabad. Every one has a switch.</p>
    </div>
  )
}
