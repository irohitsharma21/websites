import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { SLUG } from '@/site'
import css from './Footer.module.css'

export function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={css.footer}>
      <div className={css.top}>
        <p className={css.mark}>
          Ratti <span>&amp;</span> Tola
        </p>
        <p className={css.where}>
          C-Scheme, Jaipur, Rajasthan 302001
          <br />
          By appointment, Tuesday to Sunday, 11 am – 7 pm
          <br />
          <span className="numText">+91 141 555 0106</span>
        </p>
        <ul className={css.links}>
          <li>
            <Link href="/">The ring</Link>
          </li>
          <li>
            <Link href="/make/">Make yours</Link>
          </li>
          <li>
            <Link href="/visit/">Visit the atelier</Link>
          </li>
        </ul>
      </div>
      <p className={css.concept}>
        <a href={c.href} title={c.title} target="_blank" rel="noopener">
          {c.label}
        </a>
        <span>{c.disclosure} The phone number and rates shown are illustrative.</span>
      </p>
    </footer>
  )
}
