import Link from 'next/link'
import s from './misc.module.css'

export const metadata = { title: 'Page not found' }

// The 0 of 404 is a ring road, and the rider is still on it.
const RING = 'M150 40H190A110 110 0 0 1 300 150V310A110 110 0 0 1 190 420H150A110 110 0 0 1 40 310V150A110 110 0 0 1 150 40Z'

export default function NotFound() {
  return (
    <div data-wall="red" className={s.lost}>
      <p className={s.code} aria-hidden="true">
        <b>4</b>
        <svg viewBox="0 0 340 460" focusable="false">
          <path d={RING} fill="none" stroke="#f4f6f9" strokeWidth="80" />
          <path d={RING} fill="none" stroke="#10151d" strokeWidth="70" />
          <path d={RING} fill="none" stroke="#b6f000" strokeWidth="4" strokeDasharray="22 18" className={s.dash} />
          <g className={s.rider}>
            <image href="/img/go-top.webp" x="-66" y="-33" width="132" height="66" />
          </g>
        </svg>
        <b>4</b>
      </p>
      <div className={`wrap ${s.say}`}>
        <h1>This stop is not on today’s round.</h1>
        <div>
          <p>The address may have changed, or it was never on the list. Nothing is wrong at your end.</p>
          <div className={s.row}>
            <Link href="/" className="btn">
              Back to the planner
            </Link>
            <Link href="/docs/" className={`btn ${s.dark}`}>
              Open the docs
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
