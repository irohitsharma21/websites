import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '../site'
import { Mark } from './Bar'
import s from './Foot.module.css'

export function Foot() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.foot}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.who}>
          <p className={s.brand}><Mark size={26} /> Us Paar</p>
          <p className={s.mean}>“Us paar” is Hindi for the other side. Every pass is that: up one valley, down another.</p>
        </div>
        <address className={s.addr}>
          Vashisht, Manali, Kullu district,<br />Himachal Pradesh 175103
          <span className={`${s.phone} num`}>+91 1902 555 0107 <em>(demo number)</em></span>
        </address>
        <ul className={s.links}>
          <li><Link href="/#days">The Hampta crossing</Link></li>
          <li><Link href="/#treks">Other treks</Link></li>
          <li><Link href="/plan/">Plan a trip</Link></li>
        </ul>
      </div>
      <div className={`wrap ${s.base}`}>
        <p>
          <a className={s.concept} href={c.href} title={c.title}>{c.label}</a>
          <span> · {c.disclosure}</span>
        </p>
        <p>The camp photographs are illustrative Himalayan scenes from Unsplash, not pictures of the exact camps. Terrain: Mapzen / AWS open elevation tiles (SRTM and others). No boundaries are shown on any map.</p>
      </div>
    </footer>
  )
}
