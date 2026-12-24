'use client'
// The plan of one home, drawn from the room layout in plan-data.ts and the building geometry.
// Two sheets are rendered (a wide one and a narrow one, turned where that reads better); CSS container
// queries show whichever suits the space, so lettering stays readable on a phone.
import { useId, useMemo, useRef } from 'react'
import { useInView } from '@rohit/kit/in-view'
import geometry from '@/content/geometry.json'
import { homeTypes, facingLabel, type HomeType, type Unit } from '@/content/homes'
import { Core, Dim, HatchDefs, NorthArrow, ScaleBar, Seg, U, makeFrame, mm, pts, type Frame, type Orient } from './draw'
import { columnsIn, layoutFor, roomBox, roomPoly, sizeFt, wallsOf, type Door, type PlanLayout, type Pt, type Room, type Wall } from './plan-data'
import s from './plans.module.css'

export interface FlatPlanProps {
  type: HomeType
  unit?: Unit
  className?: string
  /** Rooms respond to hover and tap, and report through onRoom. */
  interactive?: boolean
  activeRoom?: string | null
  onRoom?: (id: string | null) => void
  /** Draw the lines once when the sheet scrolls into view. */
  animate?: boolean
}

const P = geometry.plate

function drawBounds(type: HomeType, unit?: Unit): [number, number, number, number] {
  if (type === 'A') return unit === '02' ? [-5, P.y0, P.x1, 0] : [-5, 0, P.x1, P.y1]
  if (type === 'B') return [P.x0, P.y0, -2.2, P.y1]
  return [P.x0, P.y0, P.x1, P.y1]
}

/** Take the door openings out of the wall runs. */
function cutWalls(walls: Wall[], doors: Door[]): Wall[] {
  const out: Wall[] = []
  for (const w of walls) {
    const vertical = Math.abs(w.a[0] - w.b[0]) < 1e-6
    const c = vertical ? w.a[0] : w.a[1]
    const lo = vertical ? Math.min(w.a[1], w.b[1]) : Math.min(w.a[0], w.b[0])
    const hi = vertical ? Math.max(w.a[1], w.b[1]) : Math.max(w.a[0], w.b[0])
    const gaps: [number, number][] = []
    for (const d of doors) {
      const dv = Math.abs(d.a[0] - d.b[0]) < 1e-6
      if (dv !== vertical) continue
      const dc = dv ? d.a[0] : d.a[1]
      if (Math.abs(dc - c) > 1e-4) continue
      const dlo = dv ? Math.min(d.a[1], d.b[1]) : Math.min(d.a[0], d.b[0])
      const dhi = dv ? Math.max(d.a[1], d.b[1]) : Math.max(d.a[0], d.b[0])
      if (dhi <= lo || dlo >= hi) continue
      gaps.push([Math.max(lo, dlo), Math.min(hi, dhi)])
    }
    gaps.sort((p, q) => p[0] - q[0])
    let at = lo
    const push = (p: number, q: number) => {
      if (q - p < 0.02) return
      out.push(vertical ? { a: [c, p], b: [c, q], kind: w.kind } : { a: [p, c], b: [q, c], kind: w.kind })
    }
    for (const [g0, g1] of gaps) {
      push(at, g0)
      at = Math.max(at, g1)
    }
    push(at, hi)
  }
  return out
}

function arcPoints(center: Pt, from: Pt, to: Pt, steps = 10): Pt[] {
  const a0 = Math.atan2(from[1] - center[1], from[0] - center[0])
  let a1 = Math.atan2(to[1] - center[1], to[0] - center[0])
  let da = a1 - a0
  if (da > Math.PI) da -= 2 * Math.PI
  if (da < -Math.PI) da += 2 * Math.PI
  a1 = a0 + da
  const r = Math.hypot(from[0] - center[0], from[1] - center[1])
  const out: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (da * i) / steps
    out.push([center[0] + Math.cos(a) * r, center[1] + Math.sin(a) * r])
  }
  return out
}

interface SheetProps {
  layout: PlanLayout
  bounds: [number, number, number, number]
  orient: Orient
  /** Lettering height in metres. */
  ls: number
  title: string
  shortTitle: string
  lobbyLabel: { at: Pt; text: string }
  /** Narrow sheets put the title on its own line under the scale bar. */
  stack: boolean
  uid: string
  className: string
  interactive: boolean
  activeRoom: string | null
  onRoom?: (id: string | null) => void
}

function Sheet({ layout, bounds, orient, ls, title, shortTitle, lobbyLabel, stack, uid, className, interactive, activeRoom, onRoom }: SheetProps) {
  const bottom = stack ? (470 + 0.9 * ls * U) / U : 3.9
  const f: Frame = useMemo(() => makeFrame(bounds, orient, { t: 1.0, r: 0.9, b: bottom, l: 2.0 }), [bounds, orient, bottom])
  const walls = useMemo(() => cutWalls(wallsOf(layout), layout.doors), [layout])
  const inside = layout.rooms.filter((r) => r.kind !== 'out')
  const outside = layout.rooms.filter((r) => r.kind === 'out')
  const cols = columnsIn(bounds).filter(([x, y]) => !(x > geometry.core.x0 && x < geometry.core.x1 && y > geometry.core.y0 && y < geometry.core.y1))
  const L = ls * U
  const half = geometry.column.size / 2

  // slab edges: the sides of the drawn bounds that are real edges of the plate
  const edges: [Pt, Pt][] = []
  const [bx0, by0, bx1, by1] = bounds
  if (Math.abs(by1 - P.y1) < 1e-6) edges.push([[bx0, by1], [bx1, by1]])
  if (Math.abs(by0 - P.y0) < 1e-6) edges.push([[bx0, by0], [bx1, by0]])
  if (Math.abs(bx1 - P.x1) < 1e-6) edges.push([[bx1, by0], [bx1, by1]])
  if (Math.abs(bx0 - P.x0) < 1e-6) edges.push([[bx0, by0], [bx0, by1]])

  const label = (r: Room) => {
    const [x0, y0, x1, y1] = roomBox(r)
    const at: Pt = r.labelAt ?? [(x0 + x1) / 2, (y0 + y1) / 2]
    const c = f.T(at)
    // size of the room on the sheet (turned sheets swap width and depth)
    const rw = (orient === 'north' ? x1 - x0 : y1 - y0) * U
    const rh = (orient === 'north' ? y1 - y0 : x1 - x0) * U
    const availW = (r.labelAt ? Math.min(rw, 760) : rw) - 36
    const est = (t: string, size: number) => t.length * size * 0.68
    let text = r.name
    if (est(text, L) > availW && r.abbr) text = r.abbr
    let size = L
    if (est(text, size) > availW) size = Math.max(L * 0.7, (availW / est(text, L)) * L)
    if (est(text, size) > availW + 8 || rh < size * 1.15) return null
    const dimText = sizeFt(r)
    const showDims = Boolean(r.dims) && rh > size * 2.7 && dimText.length * size * 0.82 * 0.5 < availW
    const cls = r.kind === 'out' ? s.outName : s.name
    return (
      <g key={r.id} className={s.fade}>
        <text x={c[0].toFixed(1)} y={(c[1] + (showDims ? -size * 0.2 : size * 0.34)).toFixed(1)} className={`fig ${cls}`} textAnchor="middle" style={size !== L ? { fontSize: `${size.toFixed(1)}px` } : undefined}>
          {text}
        </text>
        {showDims && (
          <text x={c[0].toFixed(1)} y={(c[1] + size * 0.95).toFixed(1)} className={`fig ${s.dims}`} textAnchor="middle" style={size !== L ? { fontSize: `${(size * 0.82).toFixed(1)}px` } : undefined}>
            {dimText}
          </text>
        )}
      </g>
    )
  }

  const door = (d: Door, i: number) => {
    if (d.kind === 'opening' || !d.swing) return null
    const hinge = d.hinge === 'b' ? d.b : d.a
    const free = d.hinge === 'b' ? d.a : d.b
    const w = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1])
    const open: Pt = [hinge[0] + d.swing[0] * w, hinge[1] + d.swing[1] * w]
    const arc = arcPoints(hinge, open, free)
    const mid: Pt = [(d.a[0] + d.b[0]) / 2 - d.swing[0] * 0.75, (d.a[1] + d.b[1]) / 2 - d.swing[1] * 0.75]
    const tip: Pt = [(d.a[0] + d.b[0]) / 2 - d.swing[0] * 0.28, (d.a[1] + d.b[1]) / 2 - d.swing[1] * 0.28]
    const side: Pt = [-d.swing[1], d.swing[0]]
    return (
      <g key={i} className={s.fade}>
        <polyline points={pts(f, arc)} className={s.swing} />
        <Seg f={f} a={hinge} b={open} className={s.leaf} />
        {d.kind === 'entry' && (
          <polygon
            className={s.entryMark}
            points={pts(f, [tip, [mid[0] + side[0] * 0.3, mid[1] + side[1] * 0.3], [mid[0] - side[0] * 0.3, mid[1] - side[1] * 0.3]])}
          />
        )}
      </g>
    )
  }

  // overall dimension strings: across and along the heated interior
  const ib = inside.map(roomBox)
  const ix0 = Math.min(...ib.map((b) => b[0]))
  const ix1 = Math.max(...ib.map((b) => b[2]))
  const iy0 = Math.min(...ib.map((b) => b[1]))
  const iy1 = Math.max(...ib.map((b) => b[3]))
  const sheetBottom = f.box.y + f.box.h
  const sheetLeft = f.box.x

  return (
    <svg
      className={`${s.svg} ${className}`}
      viewBox={`0 0 ${f.w.toFixed(0)} ${f.h.toFixed(0)}`}
      role="img"
      aria-label={title}
      style={{ ['--ls' as string]: `${L.toFixed(0)}px`, aspectRatio: `${f.w.toFixed(0)} / ${f.h.toFixed(0)}` }}
      onPointerLeave={interactive ? () => onRoom?.(null) : undefined}
    >
      <HatchDefs id={`${uid}-hatch`} />
      <defs>
        <clipPath id={`${uid}-clip`}>
          <rect x={f.box.x} y={f.box.y} width={f.box.w} height={f.box.h} />
        </clipPath>
      </defs>

      {outside.map((r) => (
        <polygon key={r.id} points={pts(f, roomPoly(r))} fill={`url(#${uid}-hatch)`} className={s.outFill} />
      ))}
      {edges.map(([a, b], i) => (
        <Seg key={i} f={f} a={a} b={b} className={s.slabEdge} />
      ))}
      <g clipPath={`url(#${uid}-clip)`}>
        <Core f={f} label={{ ...lobbyLabel, rotate: orient === 'east' }} />
      </g>

      {inside.map((r) => (
        <polygon key={r.id} points={pts(f, roomPoly(r))} className={r.kind === 'wet' ? s.wetFill : undefined} fill={r.kind === 'wet' ? undefined : 'none'} />
      ))}
      {inside.map((r) => (
        <polygon key={r.id} points={pts(f, roomPoly(r))} className={s.roomFill} data-active={activeRoom === r.id} />
      ))}

      {walls.filter((w) => w.kind === 'glass').map((w, i) => (
        <g key={`g${i}`}>
          <Seg f={f} a={w.a} b={w.b} className={s.glassOuter} style={{ ['--i' as string]: i }} />
          <Seg f={f} a={w.a} b={w.b} className={s.glassInner} />
          <Seg f={f} a={w.a} b={w.b} className={s.glassMid} />
        </g>
      ))}
      {walls.filter((w) => w.kind === 'inner').map((w, i) => (
        <Seg key={`i${i}`} f={f} a={w.a} b={w.b} className={s.wallInner} style={{ ['--i' as string]: i + 6 }} />
      ))}
      {walls.filter((w) => w.kind === 'heavy').map((w, i) => (
        <Seg key={`h${i}`} f={f} a={w.a} b={w.b} className={s.wallHeavy} style={{ ['--i' as string]: i }} />
      ))}
      {cols.map(([x, y], i) => (
        <polygon key={i} points={pts(f, [[x - half, y - half], [x + half, y - half], [x + half, y + half], [x - half, y + half]])} className={`${s.column} ${s.fade}`} />
      ))}
      {layout.doors.map(door)}

      {outside.map(label)}
      {inside.map(label)}

      <g className={s.fade}>
        <Dim f={f} a={orient === 'north' ? [ix0, iy0] : [ix0, iy1]} b={orient === 'north' ? [ix1, iy0] : [ix0, iy0]} n={[0, 1]} off={(orient === 'north' ? iy0 - by0 : ix0 - bx0) * U + 96} text={mm(orient === 'north' ? ix1 - ix0 : iy1 - iy0)} />
        <Dim f={f} a={orient === 'north' ? [ix0, iy1] : [ix1, iy1]} b={orient === 'north' ? [ix0, iy0] : [ix0, iy1]} n={[-1, 0]} off={(orient === 'north' ? ix0 - bx0 : by1 - iy1) * U + 96} text={mm(orient === 'north' ? iy1 - iy0 : ix1 - ix0)} />
        <ScaleBar x={sheetLeft} y={sheetBottom + 284} />
        <text x={stack ? sheetLeft : sheetLeft + 5 * U + 110} y={stack ? sheetBottom + 284 + 150 + L * 0.7 : sheetBottom + 284 + 20} className={`fig ${s.title}`}>
          {shortTitle}
        </text>
        <NorthArrow f={f} x={f.w - 0.9 * U - L * 1.5} y={sheetBottom + 310} r={L * 1.3} />
      </g>

      {interactive &&
        inside.map((r) => (
          <polygon
            key={r.id}
            points={pts(f, roomPoly(r))}
            className={s.roomHit}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') onRoom?.(r.id)
            }}
            onClick={(e) => onRoom?.((e.nativeEvent as PointerEvent).pointerType === 'mouse' || activeRoom !== r.id ? r.id : null)}
          />
        ))}
    </svg>
  )
}

export function FlatPlan({ type, unit, className, interactive = false, activeRoom = null, onRoom, animate = false }: FlatPlanProps) {
  const uid = useId().replace(/[:«»]/g, '')
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { rootMargin: '0px 0px -12% 0px' })
  const u: Unit | undefined = type === 'A' ? (unit ?? '01') : type === 'B' ? '03' : undefined
  const layout = useMemo(() => layoutFor(type, u), [type, u])
  const bounds = useMemo(() => drawBounds(type, u), [type, u])
  const info = homeTypes[type]
  const title =
    type === 'A'
      ? `Plan, 3 BHK, ${facingLabel(u === '02' ? 'south-east' : 'north-east')} (unit ${u})`
      : type === 'B'
        ? 'Plan, 4 BHK, west (unit 03)'
        : 'Plan, sky residence, whole floor'
  // lettering heights tuned so text lands at about 10–12 px in each sheet's usual width
  const sizes = { A: { wide: 0.43, narrow: 0.47 }, B: { wide: 0.46, narrow: 0.6 }, S: { wide: 0.62, narrow: 0.8 } }[type]
  const narrowOrient: Orient = type === 'B' ? 'north' : 'east'
  const shortTitle = type === 'A' ? `3 BHK · ${facingLabel(u === '02' ? 'south-east' : 'north-east')} · ${u}` : type === 'B' ? '4 BHK · West · 03' : 'Sky residence · Levels 31–32'
  const lobbyLabel: { at: Pt; text: string } = type === 'A' ? { at: [2.4, u === '02' ? -0.55 : 0.55], text: 'Lobby' } : type === 'B' ? { at: [-3.3, 0], text: 'Lobby' } : { at: [0, 0], text: 'Lift lobby' }
  const shared = { layout, bounds, title, shortTitle, lobbyLabel, interactive, activeRoom, onRoom }
  return (
    <div
      ref={ref}
      className={`${s.sheet} ${animate ? s.animate : ''} ${className ?? ''}`}
      data-inview={inView}
      data-plan={info.slug}
    >
      <Sheet {...shared} orient="north" ls={sizes.wide} stack={false} uid={`${uid}w`} className={s.wide} />
      <Sheet {...shared} orient={narrowOrient} ls={sizes.narrow} stack uid={`${uid}n`} className={s.narrow} />
    </div>
  )
}
