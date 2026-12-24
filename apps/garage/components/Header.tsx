'use client'
import Link from 'next/link'
import { useEstimate } from '@/lib/estimate'
import { Cog } from './icons'
import s from './Header.module.css'

export function Header() {
  const { jobs } = useEstimate()
  return (
    <header className={s.bar}>
      <Link href="/" className={s.mark} aria-label="Girari Garage, home">
        <Cog className={s.cog} />
        <span>
          Girari <span className={s.thin}>Garage</span>
        </span>
      </Link>
      <nav className={s.nav} aria-label="Main">
        <Link href="/#detailing" className={s.link}>
          Detailing
        </Link>
        <Link href="/#visit" className={s.link}>
          Visit
        </Link>
        <Link href="/book/" className={`${s.link} ${s.always}`}>
          Book<span className={s.more}>&nbsp;a slot</span>
        </Link>
        <Link href="/estimate/" className={s.cta}>
          Estimate
          <span className={s.count} data-on={jobs.length > 0} aria-label={`${jobs.length} jobs added`}>
            {jobs.length}
          </span>
        </Link>
      </nav>
    </header>
  )
}
