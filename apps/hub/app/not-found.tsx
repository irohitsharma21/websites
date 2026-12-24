import type { Metadata } from 'next'
import Link from 'next/link'
import { Picture } from '@rohit/kit/picture'
import { SiteHeader } from '@/components/SiteHeader'
import { img } from '@/content/catalog'
import { IconList, IconStreet } from '@/lib/icons'
import s from './not-found.module.css'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } }

/** The street with one shop still dark: the page that is not there. */
const row = ['street/on/cafe', 'street/on/weddings', 'street/off/store', 'street/on/hotel', 'street/on/restaurant', 'street/on/jewellery']

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className={s.page} data-dusk>
        <div className={`wrap ${s.words}`}>
          <h1 className={s.h1}>This shop isn&rsquo;t on the street.</h1>
          <p className={s.text}>The page you asked for does not exist, or the sample has moved. Everything else is open.</p>
          <div className={s.buttons}>
            <Link className="btn" href="/">
              <IconStreet />
              Back to the street
            </Link>
            <Link className="btn btn--line" href="/websites/">
              <IconList />
              See all samples
            </Link>
          </div>
        </div>
        <div className={s.street} aria-hidden="true">
          {row.map((key) => {
            const shop = img(key)
            return shop ? <Picture key={key} img={shop} alt="" sizes="(min-width: 900px) 24vw, 12rem" placeholder="none" className={s.shop} imgClassName={s.shopImg} /> : null
          })}
        </div>
      </main>
    </>
  )
}
