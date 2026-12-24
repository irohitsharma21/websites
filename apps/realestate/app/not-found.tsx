import type { Metadata } from 'next'
import Link from 'next/link'
import s from './not-found.module.css'

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'This page is not part of the Surmai website. Go back to the homes, the floor plans or the visit form.',
}

const FLOORS = [
  { y: 392, label: 'Level 30' },
  { y: 336, label: 'Level 31 · Sky residence' },
  { y: 280, label: 'Level 32 · Sky residence' },
  { y: 224, label: 'Level 33 · Sky lounge' },
  { y: 168, label: 'Roof' },
]

export default function NotFound() {
  return (
    <main id="main" data-ground="blue" className={s.page}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.text}>
          <p className={`fig ${s.code}`}>Error 404</p>
          <h1 className={s.h1}>This floor is not on the drawings</h1>
          <p className={s.lede}>The page you asked for does not exist, or it has moved. The tower stops at level 33; everything that is real is below.</p>
          <div className={s.actions}>
            <Link className="btn btn--lamp" href="/residences/">
              Find a home
            </Link>
            <Link className="btn" href="/plans/three-bed/">
              Floor plans
            </Link>
            <Link className="btn" href="/visit/">
              Book a visit
            </Link>
          </div>
          <Link className={`link ${s.home}`} href="/">
            Back to the start
          </Link>
        </div>

        <svg className={s.drawing} viewBox="0 0 600 440" role="img" aria-label="Section through the top of the tower. Levels 30 to 33 and the roof are drawn solid. A dashed floor above the roof is marked: level 34, not on the drawings.">
          {/* the tower, cut */}
          <path d="M70 440V168M290 440V168" className={s.wall} />
          {FLOORS.map((f) => (
            <g key={f.label}>
              <path d={`M70 ${f.y}H290`} className={f.label === 'Roof' ? s.wall : s.slab} />
              <path d={`M290 ${f.y}H326`} className={s.leader} />
              <text x="336" y={f.y + 6} className={`fig ${s.tag}`}>
                {f.label}
              </text>
            </g>
          ))}
          {/* lit windows on the floors that exist */}
          <rect x="84" y="290" width="58" height="38" className={s.lit} />
          <rect x="218" y="346" width="58" height="38" className={s.lit} />
          <rect x="151" y="234" width="58" height="38" className={s.lit} />
          {/* the floor that is not there */}
          <path d="M70 168V88H290V168" className={s.ghost} />
          <path d="M290 88H326" className={s.ghostLeader} />
          <text x="336" y="82" className={`fig ${s.tag} ${s.ghostTag}`}>
            Level 34
          </text>
          <text x="336" y="106" className={`fig ${s.tag} ${s.ghostTag}`}>
            Not on the drawings
          </text>
          {/* dimension string */}
          <path d="M40 88V168M28 88H52M28 168H52" className={s.dim} />
          <path d="M34 94l12-12M34 174l12-12" className={s.tick} />
          <text x="24" y="128" transform="rotate(-90 24 128)" textAnchor="middle" className={`fig ${s.dimText}`}>
            404
          </text>
        </svg>
      </div>
    </main>
  )
}
