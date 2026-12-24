import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { project } from '@/content/project'
import { PRICE_NOTE } from '@/content/homes'
import { SLUG } from '@/site'
import { AskLink } from '@/components/assistant/AskLink'
import { OffOg } from './OffOg'
import s from './footer.module.css'

export function Footer() {
  const concept = conceptLink(SLUG)
  return (
    <OffOg>
      <footer className={s.footer} data-ground="deep">
        <div className={`wrap ${s.top}`}>
          <div className={s.brand}>
            <p className={s.mark}>Surmai</p>
            <p className={s.by}>by {project.developer}</p>
            <p className={s.line}>
              One tower, {project.homes} homes, three to a floor. Possession {project.possession}.
            </p>
          </div>
          <div className={s.cols}>
            <div>
              <h2 className={s.h}>Find us</h2>
              <address className={s.address}>
                {project.addressLines.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </address>
            </div>
            <div>
              <h2 className={s.h}>Sales gallery</h2>
              <p className={s.p}>
                {project.gallery.days}, {project.gallery.hours}
              </p>
              <p className={`fig ${s.phone}`}>{project.phone}</p>
            </div>
            <nav aria-label="Footer">
              <h2 className={s.h}>Pages</h2>
              <ul className={s.links}>
                <li>
                  <Link href="/residences/">Find a home</Link>
                </li>
                <li>
                  <Link href="/plans/three-bed/">3 BHK plan</Link>
                </li>
                <li>
                  <Link href="/plans/four-bed/">4 BHK plan</Link>
                </li>
                <li>
                  <Link href="/plans/sky-residence/">Sky residence plan</Link>
                </li>
                <li>
                  <Link href="/visit/">Book a visit</Link>
                </li>
                <li>
                  <AskLink />
                </li>
              </ul>
            </nav>
          </div>
        </div>
        <div className={`wrap ${s.base}`}>
          <p className={s.small}>
            {project.reraNote}. {PRICE_NOTE}
          </p>
          <p className={s.small}>
            © 2026 {project.developer}, a fictional developer.{' '}
            <a className={s.concept} href={concept.href} title={concept.title}>
              {concept.label}
            </a>
            . {concept.disclosure}
          </p>
        </div>
      </footer>
    </OffOg>
  )
}
