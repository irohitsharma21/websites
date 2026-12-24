import Link from 'next/link'
import { Arrow } from '@/components/icons'
import s from './lost.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main id="main" className={s.lost}>
      <div className={s.stripe} aria-hidden />
      <div className={s.in}>
        <h1 className={`display ${s.h1}`}>
          This bay
          <br />
          is empty.
        </h1>
        <p className={s.p}>The page you asked for is not in the workshop. It may have been moved, or the link was typed wrong.</p>
        <div className={s.row}>
          <Link href="/" className="btn">
            Back to the wheel <Arrow />
          </Link>
          <Link href="/estimate/" className="btn ink">
            Build an estimate <Arrow />
          </Link>
        </div>
      </div>
      <img className={s.img} src="/seq/s/f_000.webp" width={640} height={640} alt="" loading="lazy" />
    </main>
  )
}
