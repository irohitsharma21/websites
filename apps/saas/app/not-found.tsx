import Link from 'next/link'
import s from './misc.module.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className={`wrap ${s.lost}`}>
      <p className={`${s.code} num`}>404</p>
      <h1>This stop is not on today’s round.</h1>
      <p>The address may have changed, or it was never on the list. Nothing is wrong at your end.</p>
      <div className={s.row}>
        <Link href="/" className="btn">
          Back to the planner
        </Link>
        <Link href="/docs/" className="btn btnQuiet">
          Open the docs
        </Link>
      </div>
    </div>
  )
}
