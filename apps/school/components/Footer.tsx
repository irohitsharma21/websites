import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { school } from '@/content/school'
import { SLUG } from '@/site'
import { Leaflet } from './Sprig'
import s from './chrome.module.css'

export function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={s.footer}>
      <div className={`wrap ${s.footGrid}`}>
        <div>
          <p className={s.footName}>
            <Leaflet className={s.footLeaf} fill="#7fd0a3" />
            {school.name}
          </p>
          <p className={s.footLine}>Day school, Nursery to Class 10, with an evening coaching centre for Classes 6 to 10.</p>
        </div>
        <dl className={s.footFacts}>
          <div>
            <dt>Find us</dt>
            <dd>{school.address}</dd>
          </div>
          <div>
            <dt>Office</dt>
            <dd>{school.office}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{school.phone}</dd>
          </div>
        </dl>
        <ul className={s.footLinks}>
          <li>
            <Link href="/admissions/">Admission steps</Link>
          </li>
          <li>
            <Link href="/fees/">Fee estimator</Link>
          </li>
          <li>
            <Link href="/timetable/">Timetable and calendar</Link>
          </li>
          <li>
            <Link href="/coaching/">Coaching centre</Link>
          </li>
          <li>
            <Link href="/admissions/#visit">Book a visit</Link>
          </li>
        </ul>
      </div>
      <div className={`wrap ${s.footEnd}`}>
        <p>
          <a href={c.href} title={c.title} target="_blank" rel="noopener" className={s.concept}>
            {c.label}
          </a>
          <span> · {c.disclosure}</span>
        </p>
      </div>
    </footer>
  )
}
