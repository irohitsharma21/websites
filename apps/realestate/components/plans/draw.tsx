// Shared drawing parts for the plans: the coordinate mapping, the core, dimension strings, north arrow,
// scale bar. Everything is drawn in centimetres (1 m = 100 units) so lettering sizes stay whole numbers.
import type { CSSProperties, ReactNode } from 'react'
import geometry from '@/content/geometry.json'
import type { Pt } from './plan-data'
import s from './plans.module.css'

export const U = 100

/** north: north is up (as built). east: the sheet is turned so east is up and north points left. */
export type Orient = 'north' | 'east'

export interface Frame {
  orient: Orient
  /** Plan → sheet coordinates. */
  T: (p: Pt) => Pt
  /** Sheet size in units, including the margins. */
  w: number
  h: number
  /** Sheet rectangle of the drawn bounds, without margins. */
  box: { x: number; y: number; w: number; h: number }
  /** Unit vector on the sheet that points north. */
  north: Pt
}

export function makeFrame(bounds: [number, number, number, number], orient: Orient, margin: { t: number; r: number; b: number; l: number }): Frame {
  const [x0, y0, x1, y1] = bounds
  const mt = margin.t * U
  const ml = margin.l * U
  if (orient === 'north') {
    const bw = (x1 - x0) * U
    const bh = (y1 - y0) * U
    return {
      orient,
      T: ([x, y]) => [ml + (x - x0) * U, mt + (y1 - y) * U],
      w: bw + ml + margin.r * U,
      h: bh + mt + margin.b * U,
      box: { x: ml, y: mt, w: bw, h: bh },
      north: [0, -1],
    }
  }
  const bw = (y1 - y0) * U
  const bh = (x1 - x0) * U
  return {
    orient,
    T: ([x, y]) => [ml + (y1 - y) * U, mt + (x1 - x) * U],
    w: bw + ml + margin.r * U,
    h: bh + mt + margin.b * U,
    box: { x: ml, y: mt, w: bw, h: bh },
    north: [-1, 0],
  }
}

export const pts = (f: Frame, poly: Pt[]) => poly.map((p) => f.T(p).map((v) => v.toFixed(1)).join(',')).join(' ')

export function rectPts(f: Frame, r: [number, number, number, number]) {
  const [x0, y0, x1, y1] = r
  return pts(f, [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ])
}

/** A rectangle given in plan metres, as sheet x/y/width/height. */
export function sheetRect(f: Frame, r: [number, number, number, number]) {
  const a = f.T([r[0], r[1]])
  const b = f.T([r[2], r[3]])
  return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), width: Math.abs(a[0] - b[0]), height: Math.abs(a[1] - b[1]) }
}

export function Seg({ f, a, b, className, style }: { f: Frame; a: Pt; b: Pt; className?: string; style?: CSSProperties }) {
  const p = f.T(a)
  const q = f.T(b)
  return <line x1={p[0].toFixed(1)} y1={p[1].toFixed(1)} x2={q[0].toFixed(1)} y2={q[1].toFixed(1)} className={className} style={style} pathLength={1} />
}

/** Diagonal hatch for open-air slabs. `id` must be unique on the page. */
export function HatchDefs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="34" className={s.hatchLine} />
      </pattern>
      <pattern id={`${id}-x`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="22" className={s.hatchLine} />
      </pattern>
    </defs>
  )
}

const C = geometry.core

/** Lifts, stairs and the lobby inside the core. Shared by the floor plate and the flat plans. */
export function Core({ f, label = { at: [0, 0], text: 'Lift lobby' } }: { f: Frame; label?: { at: Pt; text: string; rotate?: boolean } | null }) {
  const lifts: [number, number, number, number][] = [
    [-4.4, 1.35, -2.35, 3.65],
    [-2.2, 1.35, -0.15, 3.65],
    [0.15, 1.35, 2.2, 3.65],
    [2.35, 1.35, 4.4, 3.65],
  ]
  const service: [number, number, number, number] = [-1.25, -3.65, 1.05, -1.35]
  const stairs: [number, number, number, number][] = [
    [-4.65, -3.65, -1.55, -1.35],
    [2.35, -3.65, 4.65, -1.35],
  ]
  const treads = (r: [number, number, number, number]) => {
    const out: ReactNode[] = []
    const n = Math.round((r[2] - r[0]) / 0.28)
    for (let i = 1; i < n; i++) {
      const x = r[0] + ((r[2] - r[0]) * i) / n
      out.push(<Seg key={i} f={f} a={[x, r[1]]} b={[x, r[3]]} className={s.hair} />)
    }
    out.push(<Seg key="mid" f={f} a={[r[0], (r[1] + r[3]) / 2]} b={[r[2], (r[1] + r[3]) / 2]} className={s.thin} />)
    return out
  }
  const lc = f.T(label ? label.at : [0, 0])
  return (
    <g className={s.core} aria-hidden="true">
      <polygon points={rectPts(f, [C.x0, C.y0, C.x1, C.y1])} className={s.coreFill} />
      {/* shaft walls either side of the lobby */}
      <polygon points={rectPts(f, [C.x0, C.lobby.y1, C.x1, C.y1])} className={s.coreBlock} />
      <polygon points={rectPts(f, [C.x0, C.y0, C.x1, C.lobby.y0])} className={s.coreBlock} />
      {lifts.map((r, i) => (
        <g key={i}>
          <polygon points={rectPts(f, r)} className={s.shaft} />
          <Seg f={f} a={[r[0], r[1]]} b={[r[2], r[3]]} className={s.hair} />
          <Seg f={f} a={[r[0], r[3]]} b={[r[2], r[1]]} className={s.hair} />
        </g>
      ))}
      <polygon points={rectPts(f, service)} className={s.shaft} />
      <Seg f={f} a={[service[0], service[1]]} b={[service[2], service[3]]} className={s.hair} />
      <Seg f={f} a={[service[0], service[3]]} b={[service[2], service[1]]} className={s.hair} />
      {stairs.map((r, i) => (
        <g key={i}>
          <polygon points={rectPts(f, r)} className={s.shaft} />
          {treads(r)}
        </g>
      ))}
      {label && (
        <text x={lc[0]} y={lc[1]} className={`fig ${s.lobby}`} textAnchor="middle" dominantBaseline="central" transform={label.rotate ? `rotate(-90 ${lc[0]} ${lc[1]})` : undefined}>
          {label.text}
        </text>
      )}
    </g>
  )
}

/** A dimension string between two plan points, pushed `off` units away along `n` (sheet direction). */
export function Dim({ f, a, b, n, off = 130, text }: { f: Frame; a: Pt; b: Pt; n: Pt; off?: number; text: string }) {
  const p = f.T(a)
  const q = f.T(b)
  const ox = n[0] * off
  const oy = n[1] * off
  const p2: Pt = [p[0] + ox, p[1] + oy]
  const q2: Pt = [q[0] + ox, q[1] + oy]
  const horizontal = Math.abs(p2[1] - q2[1]) < 1
  const mid: Pt = [(p2[0] + q2[0]) / 2, (p2[1] + q2[1]) / 2]
  const tick = (c: Pt, key: string) => <line key={key} x1={c[0] - 22} y1={c[1] + 22} x2={c[0] + 22} y2={c[1] - 22} className={s.tick} />
  const ext = (c: Pt, c2: Pt, key: string) => <line key={key} x1={c[0] + n[0] * 40} y1={c[1] + n[1] * 40} x2={c2[0] + n[0] * 36} y2={c2[1] + n[1] * 36} className={s.hair} />
  return (
    <g className={s.dimGroup} aria-hidden="true">
      {ext(p, p2, 'e1')}
      {ext(q, q2, 'e2')}
      <line x1={p2[0]} y1={p2[1]} x2={q2[0]} y2={q2[1]} className={s.hair} />
      {tick(p2, 't1')}
      {tick(q2, 't2')}
      {horizontal ? (
        <text x={mid[0]} y={mid[1] + (n[1] < 0 ? -26 : 78)} className={`fig ${s.dimText}`} textAnchor="middle">
          {text}
        </text>
      ) : (
        <text
          x={mid[0] + (n[0] < 0 ? -30 : 30)}
          y={mid[1]}
          className={`fig ${s.dimText}`}
          textAnchor="middle"
          transform={`rotate(-90 ${mid[0] + (n[0] < 0 ? -30 : 30)} ${mid[1]})`}
          dominantBaseline={n[0] < 0 ? 'auto' : 'hanging'}
        >
          {text}
        </text>
      )}
    </g>
  )
}

/** 22.6 → "22 600" (millimetres, the way an architect letters them). */
export function mm(metres: number): string {
  const v = Math.round(metres * 1000)
  return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009')
}

export function NorthArrow({ f, x, y, r = 70 }: { f: Frame; x: number; y: number; r?: number }) {
  const angle = f.north[0] === 0 ? 0 : -90
  return (
    <g transform={`translate(${x} ${y})`} className={s.north} aria-hidden="true">
      <circle r={r} className={s.thin} />
      <g transform={`rotate(${angle})`}>
        <path d={`M0 ${-r * 0.78} L${r * 0.34} ${r * 0.5} L0 ${r * 0.22} L${-r * 0.34} ${r * 0.5} Z`} className={s.northFill} />
      </g>
      <text x={angle === 0 ? 0 : -r - 34} y={angle === 0 ? -r - 22 : 0} className={`fig ${s.northText}`} textAnchor="middle" dominantBaseline={angle === 0 ? 'auto' : 'central'}>
        N
      </text>
    </g>
  )
}

/** 0–5 m scale bar. */
export function ScaleBar({ x, y }: { x: number; y: number }) {
  const cells = [0, 1, 2, 3, 4]
  return (
    <g transform={`translate(${x} ${y})`} className={s.scale} aria-hidden="true">
      {cells.map((i) => (
        <rect key={i} x={i * U} y={0} width={U} height={18} className={i % 2 === 0 ? s.scaleOn : s.scaleOff} />
      ))}
      <text x={0} y={72} className={`fig ${s.scaleText}`} textAnchor="start">
        0
      </text>
      <text x={5 * U} y={72} className={`fig ${s.scaleText}`} textAnchor="end">
        5 m
      </text>
    </g>
  )
}
