'use client'
// The whole floor in plan: slab edge, columns on their grid, the core, and the homes on that level as
// regions that can be chosen. Drawn from content/geometry.json; availability from content/homes.ts.
import { useId, type KeyboardEvent, type ReactNode } from 'react'
import geometry from '@/content/geometry.json'
import { facingLabel, formatCr, homeTypes, homesOnLevel, statusLabel, type Home } from '@/content/homes'
import { project } from '@/content/project'
import { Core, Dim, HatchDefs, NorthArrow, Seg, U, makeFrame, mm, pts, rectPts, type Frame } from './draw'
import type { Pt } from './plan-data'
import s from './plans.module.css'

export interface FloorPlateProps {
  level: number
  selected?: string | null
  onSelect?: (homeId: string) => void
  showStatus?: boolean
  className?: string
  /** Homes to light up when status is not shown (used on the plan pages). */
  highlight?: string[]
}

const P = geometry.plate
const G = geometry.glass
const C = geometry.core
type FlatGeo = { outline: number[][]; deck: number[][] }
const FLATS = geometry.flats as unknown as Record<string, FlatGeo>
// between the column lines, so lettering never sits on a column
const LABEL_AT: Record<string, Pt> = { '01': [13.3, 5.1], '02': [13.3, -5.1], '03': [-13.5, 0] }

function loggiaRect(l: (typeof geometry.loggias)[number]): [number, number, number, number] {
  return l.face === 'south' ? [l.x0, G.south, l.x1, G.south + l.depth] : [l.x0, G.north - l.depth, l.x1, G.north]
}

function HomeRegion({ f, home, shape, at, selected, lit, onSelect, showStatus, hatch }: { f: Frame; home: Home; shape: ReactNode; at: Pt; selected: boolean; lit: boolean; onSelect?: (id: string) => void; showStatus: boolean; hatch: ReactNode }) {
  const t = homeTypes[home.type]
  const c = f.T(at)
  const first = home.type === 'S' ? t.name : t.short
  const rest = home.type === 'S' ? ` · ${t.short}` : ` · ${facingLabel(home.facing)}`
  const lines: string[] = []
  if (showStatus) {
    lines.push(statusLabel(home.status))
    if (home.status !== 'sold') lines.push(formatCr(home.price))
  }
  const label = `Home ${home.id}, ${t.name}, ${facingLabel(home.facing).toLowerCase()}${showStatus ? `, ${statusLabel(home.status).toLowerCase()}${home.status !== 'sold' ? `, ${formatCr(home.price)}` : ''}` : ''}`
  const interactive = Boolean(onSelect)
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect?.(home.id)
    }
  }
  return (
    <g
      className={s.home}
      data-status={showStatus ? home.status : lit ? 'lit' : 'plain'}
      data-selected={selected}
      data-interactive={interactive}
      {...(interactive ? { role: 'button', tabIndex: 0, 'aria-pressed': selected, 'aria-label': label, onClick: () => onSelect?.(home.id), onKeyDown: onKey } : {})}
    >
      {shape}
      {showStatus && home.status === 'sold' ? hatch : null}
      <text x={c[0].toFixed(0)} y={c[1].toFixed(0)} textAnchor="middle" aria-hidden={interactive ? true : undefined}>
        <tspan className={s.homeId} x={c[0].toFixed(0)} dy={lines.length === 2 ? '-0.8em' : lines.length === 1 ? '-0.42em' : '-0.05em'}>
          {home.id}
        </tspan>
        <tspan className={`fig ${s.homeSub}`} x={c[0].toFixed(0)} dy="1.32em">
          {first}
          <tspan className={s.wideText}>{rest}</tspan>
        </tspan>
        {lines.map((line, i) => (
          <tspan key={i} className={`fig ${s.homeSub}`} x={c[0].toFixed(0)} dy="1.32em">
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

export function FloorPlate({ level, selected = null, onSelect, showStatus = true, className, highlight }: FloorPlateProps) {
  const uid = useId().replace(/[:«»]/g, '')
  const f = makeFrame([P.x0, P.y0, P.x1, P.y1], 'north', { t: 4.0, r: 2.6, b: 2.6, l: 4.0 })
  const homes = homesOnLevel(level)
  const isSky = homes.length === 1 && homes[0].type === 'S'
  const residential = homes.length > 0
  const half = geometry.column.size / 2
  const skip = new Set(geometry.column.skip)
  const top = f.box.y
  const left = f.box.x
  const skyPath = () => {
    const o = [
      [G.west, G.south],
      [G.east, G.south],
      [G.east, G.north],
      [G.west, G.north],
    ].map((p) => f.T(p as Pt))
    const i = [
      [C.x0, C.y0],
      [C.x0, C.y1],
      [C.x1, C.y1],
      [C.x1, C.y0],
    ].map((p) => f.T(p as Pt))
    const d = (q: Pt[]) => `M${q.map((p) => p.map((v) => v.toFixed(0)).join(' ')).join(' L')} Z`
    return `${d(o)} ${d(i)}`
  }
  const amenity = level >= geometry.levels.lounge ? project.amenities[0] : level === 1 ? project.amenities[1] : project.amenities[2]
  const title = residential
    ? `Floor plate, level ${level}: ${homes.map((h) => `home ${h.id} ${statusLabel(h.status).toLowerCase()}`).join(', ')}`
    : `Floor plate, ${amenity.level}: ${amenity.title}`

  return (
    <div className={`${s.sheet} ${s.plate} ${className ?? ''}`}>
      <svg className={s.svg} viewBox={`0 0 ${f.w.toFixed(0)} ${f.h.toFixed(0)}`} style={{ aspectRatio: `${f.w.toFixed(0)} / ${f.h.toFixed(0)}`, ['--ls' as string]: '84px' }} {...(onSelect && residential ? { role: 'group', 'aria-label': title } : { role: 'img', 'aria-label': title })}>
        <HatchDefs id={`${uid}-hatch`} />

        {/* structural grid */}
        <g aria-hidden="true">
          {geometry.gridX.map((g) => {
            const a = f.T([g.x, P.y1])
            const b = f.T([g.x, P.y0])
            return (
              <g key={g.id}>
                <line x1={a[0]} y1={top - 150} x2={b[0]} y2={b[1] + 60} className={s.gridLine} />
                <circle cx={a[0]} cy={top - 270} r={82} className={s.bubble} />
                <text x={a[0]} y={top - 270} className={`fig ${s.gridText}`} textAnchor="middle" dominantBaseline="central">
                  {g.id}
                </text>
              </g>
            )
          })}
          {geometry.gridY.map((g) => {
            const a = f.T([P.x0, g.y])
            const b = f.T([P.x1, g.y])
            return (
              <g key={g.id}>
                <line x1={left - 150} y1={a[1]} x2={b[0] + 60} y2={a[1]} className={s.gridLine} />
                <circle cx={left - 270} cy={a[1]} r={82} className={s.bubble} />
                <text x={left - 270} y={a[1]} className={`fig ${s.gridText}`} textAnchor="middle" dominantBaseline="central">
                  {g.id}
                </text>
              </g>
            )
          })}
        </g>

        {/* open-air slab: the decks at the two ends and the ledge along the long faces */}
        <polygon points={rectPts(f, [P.x0, P.y0, P.x1, P.y1])} fill={`url(#${uid}-hatch)`} className={s.outFill} />
        <polygon points={rectPts(f, [G.west, G.south, G.east, G.north])} className={s.paperFill} />

        {residential && !isSky &&
          homes.map((h) => {
            const geo = FLATS[h.unit]
            return (
              <HomeRegion
                key={h.id}
                f={f}
                home={h}
                at={LABEL_AT[h.unit]}
                selected={selected === h.id}
                lit={Boolean(highlight?.includes(h.id))}
                onSelect={onSelect}
                showStatus={showStatus}
                shape={<polygon points={pts(f, geo.outline as Pt[])} className={s.homeShape} />}
                hatch={<polygon points={pts(f, geo.outline as Pt[])} fill={`url(#${uid}-hatch-x)`} className={s.homeSoldHatch} />}
              />
            )
          })}
        {isSky && (
          <HomeRegion
            f={f}
            home={homes[0]}
            at={[-13.5, 0]}
            selected={selected === homes[0].id}
            lit={Boolean(highlight?.includes(homes[0].id))}
            onSelect={onSelect}
            showStatus={showStatus}
            shape={<path d={skyPath()} fillRule="evenodd" className={s.homeShape} />}
            hatch={<path d={skyPath()} fillRule="evenodd" fill={`url(#${uid}-hatch-x)`} className={s.homeSoldHatch} />}
          />
        )}
        {!residential && (
          <g>
            <polygon points={rectPts(f, [G.west, G.south, G.east, G.north])} className={s.homeShape} />
            <text x={f.T([-13.5, 0])[0]} y={f.T([-13.5, 0])[1]} textAnchor="middle">
              <tspan className={s.homeId} x={f.T([-13.5, 0])[0]} dy="-0.2em">
                {amenity.title}
              </tspan>
              <tspan className={`fig ${s.homeSub}`} x={f.T([-13.5, 0])[0]} dy="1.4em">
                {amenity.level}
              </tspan>
            </text>
          </g>
        )}

        {/* loggias cut into the long faces */}
        {residential &&
          geometry.loggias.map((l, i) => {
            const r = loggiaRect(l)
            return (
              <g key={i} aria-hidden="true">
                <polygon points={rectPts(f, r)} className={s.paperFill} />
                <polygon points={rectPts(f, r)} fill={`url(#${uid}-hatch)`} className={s.thin} />
              </g>
            )
          })}

        <polygon points={rectPts(f, [P.x0, P.y0, P.x1, P.y1])} className={s.slabEdge} />
        <Core f={f} />

        <g aria-hidden="true">
          {geometry.gridX.flatMap((gx) =>
            geometry.gridY.map((gy) =>
              skip.has(`${gx.id}${gy.id}`) ? null : (
                <polygon key={`${gx.id}${gy.id}`} points={pts(f, [[gx.x - half, gy.y - half], [gx.x + half, gy.y - half], [gx.x + half, gy.y + half], [gx.x - half, gy.y + half]])} className={s.column} />
              ),
            ),
          )}
          {geometry.fins.flatMap((x) => [
            <Seg key={`n${x}`} f={f} a={[x, G.north]} b={[x, P.y1]} className={s.wallHeavy} />,
            <Seg key={`s${x}`} f={f} a={[x, P.y0]} b={[x, G.south]} className={s.wallHeavy} />,
          ])}
        </g>

        <Dim f={f} a={[P.x0, P.y0]} b={[P.x1, P.y0]} n={[0, 1]} off={110} text={mm(P.x1 - P.x0)} />
        <Dim f={f} a={[P.x1, P.y1]} b={[P.x1, P.y0]} n={[1, 0]} off={110} text={mm(P.y1 - P.y0)} />
        <NorthArrow f={f} x={f.w - 130} y={190} r={84} />
      </svg>
    </div>
  )
}
