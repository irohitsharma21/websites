import css from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <div className={css.og}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/seq/og.webp" alt="" className={css.ring} />
      <div className={css.text}>
        <p className={css.mark}>
          Ratti <span>&amp;</span> Tola
        </p>
        <p className={css.line}>Rings made to order. Turn it, choose it, see the price.</p>
        <p className={css.where}>C-Scheme, Jaipur</p>
      </div>
    </div>
  )
}
