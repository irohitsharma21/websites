// What one floor holds: its plan, its homes, their sizes and prices. Shown beside the floor a visitor points at.
import geometry from '@/content/geometry.json'
import { bandOfLevel, facingLabel, formatCr, formatSqft, homeTypes, homesOnLevel, statusLabel } from '@/content/homes'
import s from './hero.module.css'

const P = geometry.plate
const G = geometry.glass
const C = geometry.core
type FlatGeo = { outline: number[][]; deck: number[][] }
const FLATS = geometry.flats as unknown as Record<string, FlatGeo>
const AT: Record<string, [number, number]> = { '01': [11.3, 6.6], '02': [11.3, -6.6], '03': [-11.3, 0] }
// metres to drawing units, north up
const X = (x: number) => (x - P.x0) * 10
const Y = (y: number) => (P.y1 - y) * 10
const poly = (q: number[][]) => q.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')
const rect = (x0: number, y0: number, x1: number, y1: number) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])

function MiniPlate({ level }: { level: number }) {
  const list = homesOnLevel(level)
  const sky = list.length === 1
  return (
    <svg className={s.plate} viewBox="-8 -8 416 300" aria-hidden="true">
      <polygon points={rect(P.x0, P.y0, P.x1, P.y1)} className={s.pSlab} />
      {list.map((h) => (
        <g key={h.id} data-status={h.status}>
          <polygon points={sky ? rect(G.west, G.south, G.east, G.north) : poly(FLATS[h.unit].outline)} className={s.pHome} />
          <text x={X(sky ? -11.3 : AT[h.unit][0])} y={Y(sky ? 0 : AT[h.unit][1])} className={`fig ${s.pId}`} textAnchor="middle" dominantBaseline="central">
            {h.id}
          </text>
        </g>
      ))}
      <polygon points={rect(C.x0, C.y0, C.x1, C.y1)} className={s.pCore} />
      <path d={`M${X(C.x0)} ${Y(C.y0)} L${X(C.x1)} ${Y(C.y1)} M${X(C.x0)} ${Y(C.y1)} L${X(C.x1)} ${Y(C.y0)}`} className={s.pLine} />
      {geometry.gridX.flatMap((gx) => geometry.gridY.map((gy) => <rect key={gx.id + gy.id} x={X(gx.x) - 3} y={Y(gy.y) - 3} width={6} height={6} className={s.pCol} />))}
      <path d={`M0 268 H400 M0 262 V274 M400 262 V274`} className={s.pLine} />
      <text x={200} y={284} className={`fig ${s.pDim}`} textAnchor="middle">
        {(P.x1 - P.x0).toFixed(1)} m
      </text>
      <path d="M386 -2 V22 M386 -2 L381 8 M386 -2 L391 8" className={s.pLine} />
      <text x={372} y={12} className={`fig ${s.pDim}`} textAnchor="middle">
        N
      </text>
    </svg>
  )
}

export default function FloorCard({ level, on, onOpen }: { level: number; on: boolean; onOpen: (level: number) => void }) {
  const list = homesOnLevel(level)
  const open = list.filter((h) => h.status === 'available').length
  return (
    <>
      <span className={s.lead} data-on={on || undefined} aria-hidden="true" />
      <aside className={s.card} data-card="" data-on={on || undefined} aria-hidden={!on} aria-label={`Level ${level}`}>
        <p className={s.cardTop}>
          <b className="fig">Level {level}</b>
          <span>
            {bandOfLevel(level).name}
            <br />
            {open === 0 ? 'Nothing on sale' : `${open} of ${list.length} on sale`}
          </span>
        </p>
        <div className={s.cardBody}>
          <MiniPlate level={level} />
          <ul className={s.cardHomes}>
            {list.map((h) => (
              <li key={h.id} data-status={h.status}>
                <b className="fig">{h.id}</b>
                <span>
                  {homeTypes[h.type].short} · {facingLabel(h.facing)}
                </span>
                <strong className="fig">{h.status === 'sold' ? 'Sold' : formatCr(h.price)}</strong>
                <em className="fig">
                  {formatSqft(h.carpet)}
                  {h.status === 'sold' ? '' : ` · ${statusLabel(h.status)}`}
                </em>
              </li>
            ))}
          </ul>
        </div>
        <button type="button" className={`btn btn--lamp ${s.cardGo}`} tabIndex={on ? 0 : -1} onClick={() => onOpen(level)}>
          Open this floor’s plan
        </button>
        <p className={s.cardHint}>Click the floor to open its plan.</p>
      </aside>
    </>
  )
}
