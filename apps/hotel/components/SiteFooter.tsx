import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '../site'
import { resort } from '../content/stay'
import s from './SiteFooter.module.css'

export default function SiteFooter() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div className={s.brand}>
          <p className={s.name}>Aath Pehar</p>
          <p>{resort.line}, Kumaon</p>
          <p className={s.addr}>{resort.address}</p>
        </div>
        <div>
          <h2 className={s.h}>Reservations</h2>
          <p className="num">{resort.phone}</p>
          <p>{resort.email}</p>
          <p className={s.small}>A fictional number and address: this is a concept site.</p>
        </div>
        <nav aria-label="Footer">
          <h2 className={s.h}>The house</h2>
          <ul>
            <li><Link href="/#rooms">Rooms and tariffs</Link></li>
            <li><Link href="/#table">The table</Link></li>
            <li><Link href="/#walks">Walks</Link></li>
            <li><Link href="/#reach">Getting here</Link></li>
            <li><Link href="/book/">Book a stay</Link></li>
          </ul>
        </nav>
      </div>
      <div className={s.base}>
        <p>{c.disclosure} The photographs are illustrative and do not show a real hotel.</p>
        <a href={c.href} title={c.title} rel="noopener" className={s.concept}>{c.label}<span aria-hidden="true"> ↗</span></a>
      </div>
    </footer>
  )
}
