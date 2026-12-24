import Link from 'next/link'
import { Arrow, Shell } from '@/components/Shell'
import s from './not-found.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <Shell>
      <div className={s.wrap}>
        <p className={s.code}>404</p>
        <h1>This entry is not in our books.</h1>
        <p className={s.lede}>The page may have moved, or the link was typed with a slip. Everything on this site is one step from here.</p>
        <ul className={s.list}>
          {[
            ['/', 'Home', 'Services, fees and the next due dates'],
            ['/calculators/', 'Calculators', 'GST, EMI and SIP, with their working'],
            ['/calendar/', 'Compliance calendar', 'Twelve months of due dates from today'],
            ['/#enquire', 'Enquire', 'Ask for a fee note'],
          ].map(([href, name, text]) => (
            <li key={href}>
              <Link href={href}>
                <span className={s.name}>{name}</span>
                <span className={s.text}>{text}</span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  )
}
