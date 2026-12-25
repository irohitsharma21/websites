import Link from 'next/link'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { HeadScene } from '@/components/Scene'
import s from './missing.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className={s.main}>
        <div className={`wrap ${s.in}`}>
          <h1>This page has gone home for the day.</h1>
          <p>The address may be mistyped, or the page was moved when the new session’s dates went up. These will get you where you were going.</p>
          <ul className={s.links}>
            <li>
              <Link href="/" className="go">
                What parents ask first
              </Link>
            </li>
            <li>
              <Link href="/admissions/" className="go">
                Admission steps and dates
              </Link>
            </li>
            <li>
              <Link href="/fees/" className="go">
                Fee estimator
              </Link>
            </li>
            <li>
              <Link href="/timetable/" className="go">
                Timetable and calendar
              </Link>
            </li>
          </ul>
        </div>
        <HeadScene name="head/night" className={s.scene} />
      </main>
      <Footer />
    </>
  )
}
