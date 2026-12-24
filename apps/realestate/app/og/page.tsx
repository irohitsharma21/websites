// The share image is a screenshot of this route (scripts/og.mjs): 1200 × 630, nothing small.
// The right-hand slot shows /img/og-tower.jpg when that file exists; until then it shows the tower drawn
// from the availability data, so the image is never empty.
import fs from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { homes } from '@/content/homes'
import { project } from '@/content/project'
import s from './og.module.css'

export const metadata: Metadata = {
  title: 'Share image',
  robots: { index: false, follow: false },
}

const hasPhoto = fs.existsSync(path.join(process.cwd(), 'public/img/og-tower.jpg'))

// elevation: three bays to a floor, west on the left, as on the availability chart
const FLOOR = 15
const BAY = 54
const X0 = 190
const BASE = 566
const COL: Record<string, number> = { '03': 0, '02': 1, '01': 2 }

export default function OgPage() {
  return (
    <main id="main" className={s.og} data-ground="blue">
      <svg className={s.grid} viewBox="0 0 1200 630" aria-hidden="true">
        <path d="M64 96H1136M64 534H1136" />
        <path d="M64 86V106M1136 86V106M64 524V544M1136 524V544" />
        <path d="M58 102l12-12M1130 102l12-12M58 540l12-12M1130 540l12-12" className={s.tick} />
      </svg>
      <div className={s.text}>
        <p className={s.by}>{project.developer}</p>
        <p className={s.name}>{project.name}</p>
        <p className={s.line}>
          {project.homes} homes · Golf Course Extension Road, Gurugram
        </p>
      </div>
      <div className={s.slot}>
        <svg viewBox="0 0 540 630" className={s.tower} aria-hidden="true">
          <path d={`M${X0 - 70} ${BASE}H${X0 + 3 * BAY + 70}`} className={s.ground} />
          <rect x={X0 - 46} y={BASE - 34} width={3 * BAY + 92} height={34} className={s.podium} />
          {homes.map((h) => {
            const span = h.type === 'S' ? 3 : 1
            const x = X0 + (h.type === 'S' ? 0 : COL[h.unit]) * BAY
            const y = BASE - 34 - (h.level - 1) * FLOOR
            return <rect key={h.id} x={x + 2} y={y + 2} width={span * BAY - 4} height={FLOOR - 4} className={s.bay} data-status={h.status} />
          })}
          <rect x={X0 + 34} y={BASE - 34 - 33 * FLOOR + 3} width={3 * BAY - 68} height={FLOOR - 3} className={s.crown} />
          <rect x={X0} y={BASE - 34 - 32 * FLOOR} width={3 * BAY} height={32 * FLOOR} className={s.outline} />
        </svg>
        {hasPhoto && <div className={s.photo} style={{ backgroundImage: 'url(/img/og-tower.jpg)' }} />}
      </div>
    </main>
  )
}
