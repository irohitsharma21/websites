import Link from 'next/link'
import { conceptLink } from '@rohit/kit/concept'
import { gym } from '@/content/gym'
import { SLUG } from '@/site'
import s from './Footer.module.css'

export default function Footer() {
  const c = conceptLink(SLUG)
  return (
    <footer className={`${s.foot} onInk`}>
      <div className={`wrap ${s.grid}`}>
        <p className={s.word} aria-hidden="true">BHAAR</p>
        <div>
          <h2 className={s.h}>Find us</h2>
          <p>{gym.full}</p>
          <p>{gym.address}</p>
          <p className="num">
            <span className={s.plus}>+</span>
            {gym.phone.replace('+', '')}
          </p>
        </div>
        <div>
          <h2 className={s.h}>Open</h2>
          {gym.hours.map((h) => (
            <p key={h.days}>
              {h.days}: <span className="num">{h.time}</span>
            </p>
          ))}
        </div>
        <nav aria-label="Footer">
          <h2 className={s.h}>Go to</h2>
          <ul>
            <li><Link className={s.a} href="/timetable/">Class timetable</Link></li>
            <li><Link className={s.a} href="/plans/">Plans and plan finder</Link></li>
            <li><Link className={s.a} href="/trial/">Book a free trial</Link></li>
            <li><Link className={s.a} href="/app/">Members’ app</Link></li>
          </ul>
        </nav>
        <p className={s.concept}>
          <a className={s.a} href={c.href} title={c.title}>{c.label}</a>
          <span>{c.disclosure} The phone number is not real.</span>
        </p>
      </div>
    </footer>
  )
}
