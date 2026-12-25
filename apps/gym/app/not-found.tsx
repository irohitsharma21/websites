import Link from 'next/link'
import Arrow from '@/components/Arrow'
import SiteFrame from '@/components/SiteFrame'
import s from './not-found.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <SiteFrame>
    <section className={`${s.nf} onCobalt`}>
      <div className="wrap">
        <p className={s.big} aria-hidden="true">
          <span>4</span>
          <span className={s.plate}>0</span>
          <span>4</span>
        </p>
        <h1 className="display2">No lift. This page is not on the bar.</h1>
        <p className="lede">The link is wrong or the page was taken off. Everything real is one of these.</p>
        <div className={s.links}>
          <Link href="/" className="btn chalk">Back to the gym <Arrow /></Link>
          <Link href="/timetable/" className="link tap">Timetable</Link>
          <Link href="/plans/" className="link tap">Plans</Link>
          <Link href="/trial/" className="link tap">Free trial</Link>
        </div>
      </div>
    </section>
    </SiteFrame>
  )
}
