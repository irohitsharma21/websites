import css from './og.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  return (
    <div className={css.og}>
      <p className={css.name}>
        <span>RATTI</span>
        <span>
          <i>&amp;</i> TOLA
        </span>
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/seq/og.webp" alt="" className={css.ring} />
      <p className={css.line}>Rings made to order, C-Scheme, Jaipur. Turn it, choose it, see the price.</p>
    </div>
  )
}
