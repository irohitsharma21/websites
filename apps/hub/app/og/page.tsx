/* The share image: screenshot of this route at 1200x630 by `node scripts/og.mjs hub`. */
import type { Metadata } from 'next'
import { img } from '@/content/catalog'
import { Logo } from '@/components/brand/Logo'
import s from './og.module.css'

export const metadata: Metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  const street = img('og/street')
  const src = street ? `${street.src}-${street.widths[street.widths.length - 1]}.webp` : null
  return (
    <main id="main" className={s.og} data-dusk>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img className={s.street} src={src} alt="" width={street?.w} height={street?.h} />}
      <div className={s.text}>
        <p className={s.name}>
          <Logo className={s.logo} />
        </p>
        <p className={s.what}>Websites, chatbots and voice agents. See a finished sample for your kind of business.</p>
      </div>
    </main>
  )
}
