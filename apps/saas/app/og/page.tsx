import MapArt from '@/components/MapArt'
import Mark from '@/components/Mark'
import { INITIAL_STOPS } from '@/content/stops'
import { DEPOT, routePath, solveOne, xy } from '@/lib/route'
import s from '../misc.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  const order = solveOne(INITIAL_STOPS)
  const line = routePath(order, INITIAL_STOPS)
  const d = xy(DEPOT)
  return (
    <div className={s.og}>
      <div className={s.ogText}>
        <div className={s.ogBrand}>
          <Mark size={64} />
          pheri
        </div>
        <h1>Today’s delivery round, in the shortest order.</h1>
        <p>Route planning for shops that deliver in their own town.</p>
      </div>
      <div className={s.ogMap}>
        <MapArt>
          <path d={line.d} fill="none" stroke="#0d1117" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
          <rect x={d.x - 17} y={d.y - 17} width="34" height="34" rx="8" fill="#0d1117" stroke="#fff" strokeWidth="4" />
          {order.map((st, i) => {
            const p = xy(st)
            return (
              <g key={st.id}>
                <circle cx={p.x} cy={p.y} r="17" fill="#b6f000" stroke="#0d1117" strokeWidth="3" />
                <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0d1117">
                  {i + 1}
                </text>
              </g>
            )
          })}
        </MapArt>
      </div>
    </div>
  )
}
