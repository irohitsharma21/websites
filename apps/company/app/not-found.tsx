import Link from 'next/link'
import Arrow from '@/components/Arrow'
import ui from '@/components/ui.module.css'
import { nav } from '@/content/site'
import s from './not-found.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <section className={`${ui.frame} ${s.wrap}`}>
      <p className={s.code}>404</p>
      <h1 className={ui.h1}>This lane is not on our network.</h1>
      <p className={ui.lede}>The page may have moved, or the address may be mistyped. These are the routes that do run.</p>
      <ul className={s.list}>
        <li>
          <Link href="/">
            Home <Arrow />
          </Link>
        </li>
        {nav.map((n) => (
          <li key={n.href}>
            <Link href={n.href}>
              {n.label} <Arrow />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
