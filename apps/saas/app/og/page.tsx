import MapArt from '@/components/MapArt'
import { INITIAL_STOPS } from '@/content/stops'
import { routePath, solveOne, xy } from '@/lib/route'
import s from '../misc.module.css'

export const metadata = { title: 'Share image', robots: { index: false, follow: false } }

export default function Og() {
  const order = solveOne(INITIAL_STOPS)
  const line = routePath(order, INITIAL_STOPS)
  return (
    <div className={s.og}>
      <div className={s.ogWord}>pheri</div>
      <div className={s.ogMap}>
        <MapArt>
          <path d={line.d} fill="none" stroke="#b6f000" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
          {order.map((st) => {
            const p = xy(st)
            return <circle key={st.id} cx={p.x} cy={p.y} r="13" fill="#b6f000" stroke="#0d1117" strokeWidth="4" />
          })}
        </MapArt>
      </div>
      <p className={s.ogLine}>Today’s delivery round, in the shortest order.</p>
    </div>
  )
}
