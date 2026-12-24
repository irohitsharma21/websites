import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '@/site'
import { brand, nav } from '@/content/site'
import ui from './ui.module.css'
import s from './Footer.module.css'

export default function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.footer}>
      <div className={`${ui.frame} ${ui.grid} ${s.top}`}>
        <div className={s.who}>
          <p className={s.name}>{brand.group}</p>
          <p>{brand.address}</p>
          <p>
            {brand.phone} <span className={s.sep}>·</span> {brand.hours}
          </p>
        </div>
        <nav aria-label="Footer" className={s.links}>
          <ul>
            <li>
              <Link href="/">Home</Link>
            </li>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={`${ui.frame} ${s.base}`}>
        <p>
          <a href={c.href} title={c.title} target="_blank" rel="noopener">
            {c.label}
          </a>
        </p>
        <p className={s.disc}>{c.disclosure} The phone number is not real.</p>
      </div>
    </footer>
  )
}
