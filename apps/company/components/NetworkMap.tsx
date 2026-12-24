'use client'
import { useMemo, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { MAP, cities, cityById, formatHours, laneKey, lanes, points, route, serviceNames, type Service } from '@/content/network'
import ui from './ui.module.css'
import s from './NetworkMap.module.css'

type Layer = 'all' | Exclude<Service, 'freight'>
const layerOptions: { id: Layer; label: string }[] = [
  { id: 'all', label: 'All points' },
  { id: 'warehouse', label: 'Warehousing' },
  { id: 'cold', label: 'Cold chain' },
  { id: 'lastmile', label: 'Last mile' },
]

const meridians = [76, 78, 80, 82]
const parallels = [26, 28, 30]
const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`)
const SCALE_100KM = 100 / 1.1132 // map units: 1 unit = 1/100 degree of latitude = 1.1132 km

interface Props {
  variant?: 'full' | 'compact' | 'og'
  /** Compact only: the introduction that sits beside the map. */
  children?: ReactNode
  /** Compact only: links under the planner. */
  after?: ReactNode
}

export default function NetworkMap({ variant = 'full', children, after }: Props) {
  const [from, setFrom] = useState('faridabad')
  const [to, setTo] = useState('kanpur')
  const [layer, setLayer] = useState<Layer>('all')
  const [view, setView] = useState<'map' | 'table'>('map')

  const r = useMemo(() => route(from, to), [from, to])
  const onRoute = useMemo(() => {
    const set = new Set<string>()
    if (r) for (let i = 1; i < r.path.length; i++) set.add(laneKey(r.path[i - 1], r.path[i]))
    return set
  }, [r])
  const routeD = r ? r.path.map((id, i) => `${i ? 'L' : 'M'}${points[id][0]} ${points[id][1]}`).join(' ') : ''
  const inLayer = (id: string) => layer === 'all' || cityById[id].services.includes(layer)
  const dest = cityById[to]
  const origin = cityById[from]

  function pick(id: string) {
    if (id !== from) setTo(id)
  }
  function onMapClick(e: MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const k = MAP.w / rect.width
    const x = (e.clientX - rect.left) * k
    const y = (e.clientY - rect.top) * k
    let best: string | null = null
    let bd = (30 * k) ** 2
    for (const c of cities) {
      const [px, py] = points[c.id]
      const d = (px - x) ** 2 + (py - y) ** 2
      if (d < bd) {
        bd = d
        best = c.id
      }
    }
    if (best) pick(best)
  }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const i = cities.findIndex((c) => c.id === to)
    let n = i
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = i + 1
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = i - 1
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = cities.length - 1
    else return
    e.preventDefault()
    const step = n >= i ? 1 : -1
    n = (n + cities.length) % cities.length
    if (cities[n].id === from) n = (n + step + cities.length) % cities.length
    setTo(cities[n].id)
  }

  const svg = (
    <svg
      className={s.svg}
      viewBox={`0 0 ${MAP.w} ${MAP.h}`}
      role="img"
      aria-label={`Map of the Uttarpath network: ${cities.length} cities from Amritsar to Varanasi joined by ${lanes.length} lanes.`}
      onClick={variant === 'og' ? undefined : onMapClick}
    >
      <g className={s.graticule}>
        {meridians.map((m) => {
          const x = (m - MAP.lon0) * MAP.kx
          return (
            <g key={m}>
              <line x1={x} y1={0} x2={x} y2={MAP.h} />
              <text x={x + 5} y={14}>{m}°E</text>
            </g>
          )
        })}
        {parallels.map((p) => {
          const y = (MAP.lat0 - p) * MAP.ky
          return (
            <g key={p}>
              <line x1={0} y1={y} x2={MAP.w} y2={y} />
              <text x={MAP.w - 6} y={y - 6} textAnchor="end">{p}°N</text>
            </g>
          )
        })}
      </g>

      <g className={s.scale} transform={`translate(28 ${MAP.h - 30})`}>
        <path d={`M0 -6 V0 H${SCALE_100KM.toFixed(1)} V-6 M${(SCALE_100KM / 2).toFixed(1)} -4 V0`} />
        <text x={SCALE_100KM + 8} y={1}>100 km</text>
      </g>
      {variant !== 'og' && (
      <g className={s.north} transform={`translate(${MAP.w - 40} ${MAP.h - 28})`}>
        <path d="M0 0 V-34 M-6 -24 L0 -36 L6 -24" />
        <text x={0} y={-42} textAnchor="middle">N</text>
      </g>
      )}

      <g className={r ? s.lanesDim : undefined}>
        {lanes.map((l) => {
          const [x1, y1] = points[l.a]
          const [x2, y2] = points[l.b]
          const on = onRoute.has(laneKey(l.a, l.b))
          return <line key={l.a + l.b} x1={x1} y1={y1} x2={x2} y2={y2} className={`${s.lane} ${l.trunk ? s.trunk : ''} ${on ? s.laneOn : ''}`} />
        })}
      </g>
      {r && variant !== 'og' && (
        <circle key={routeD} r={5.5} className={s.runner}>
          <animateMotion dur={`${Math.min(9, Math.max(3.5, r.km / 130)).toFixed(1)}s`} repeatCount="indefinite" path={routeD} />
        </circle>
      )}

      {cities.map((c) => {
        const [x, y] = points[c.id]
        const isTo = c.id === to
        const isFrom = c.id === from
        const cls = [s.city, c.hub ? s.hub : '', isTo ? s.to : '', isFrom ? s.from : '', inLayer(c.id) ? '' : s.off, layer === 'cold' && inLayer(c.id) ? s.coldOn : '']
          .filter(Boolean)
          .join(' ')
        return (
          <g key={c.id} transform={`translate(${x} ${y})`} className={cls}>
            <g className={s.mark}>
              <circle r={15} className={s.hit} />
              {(isTo || isFrom) && <circle r={c.hub ? 13 : 10} className={s.ring} />}
              {c.hub ? <rect x={-6.5} y={-6.5} width={13} height={13} className={s.dot} /> : <circle r={4.6} className={s.dot} />}
              <text x={c.label[0]} y={c.label[1]} textAnchor={c.label[2]} className={s.label}>
                {c.name}
              </text>
            </g>
          </g>
        )
      })}
    </svg>
  )

  if (variant === 'og') return <div className={s.sheet}>{svg}</div>

  const sheet = (
    <div className={s.sheetWrap}>
      <div
        className={s.sheet}
        tabIndex={0}
        role="group"
        aria-label="Network map. Press the arrow keys to move the destination from city to city. The same choices are in the From and To lists."
        onKeyDown={onKey}
      >
        {svg}
      </div>
      <div className={s.legend}>
        <span><i className={s.kHub} /> Hub</span>
        <span><i className={s.kDepot} /> Depot</span>
        <span><i className={s.kTrunk} /> Trunk lane</span>
        <span><i className={s.kBranch} /> Branch lane</span>
        <span><i className={s.kTo} /> Destination</span>
      </div>
      <p className={s.caption}>Plotted from each city’s latitude and longitude. Lanes are drawn as straight lines between depots, not as road alignments.</p>
    </div>
  )

  const planner = (
    <div className={s.planner}>
      <div className={s.pickers}>
        <div className={ui.field}>
          <label htmlFor={`${variant}-from`}>From</label>
          <select id={`${variant}-from`} className={ui.input} value={from} onChange={(e) => setFrom(e.target.value)}>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className={s.swap}
          onClick={() => {
            setFrom(to)
            setTo(from)
          }}
          aria-label="Swap From and To"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M2 6h13M11 2l4 4-4 4M16 12H3M7 8l-4 4 4 4" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <div className={ui.field}>
          <label htmlFor={`${variant}-to`}>To</label>
          <select id={`${variant}-to`} className={ui.input} value={to} onChange={(e) => setTo(e.target.value)}>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className={s.readout} aria-live="polite">
        {r ? (
          <>
            <p className={s.lane2}>
              {origin.name} to {dest.name}
            </p>
            <dl className={s.facts}>
              <div>
                <dt>Typical transit</dt>
                <dd className={s.big}>{r.transit}</dd>
              </div>
              <div>
                <dt>By road</dt>
                <dd className={s.big}>{r.km.toLocaleString('en-IN')} km</dd>
              </div>
              <div>
                <dt>Driving time</dt>
                <dd className={s.big}>{formatHours(r.driving)}</dd>
              </div>
            </dl>
            <p className={s.via}>
              {r.path.length > 2 ? <>Via {list(r.path.slice(1, -1).map((id) => cityById[id].name))}. </> : <>Direct lane. </>}
              {r.roads.length > 0 && (
                <>
                  Mostly on{' '}
                  {r.roads.map((rd, i) => (
                    <span key={rd}>
                      {i > 0 && ' and '}
                      <span className={ui.nb}>{rd}</span>
                    </span>
                  ))}
                  .{' '}
                </>
              )}
              {r.crossDocks.length > 0 && <>Cross-docked at {list(r.crossDocks.map((id) => cityById[id].name))}. </>}
            </p>
            <p className={s.at}>
              <strong>{dest.name}</strong> is a {dest.hub ? 'hub' : 'depot'} for {list(dest.services.map((v) => serviceNames[v].toLowerCase()))}.
            </p>
          </>
        ) : (
          <p className={s.lane2}>Choose two different cities to see the lane.</p>
        )}
      </div>
      <p className={s.note}>Typical door-to-door time for part loads booked before 6:00 pm. Full truck loads run direct and are usually quicker.</p>
    </div>
  )

  if (variant === 'compact') {
    return (
      <div className={`${ui.grid} ${s.hero}`}>
        <div className={s.intro}>{children}</div>
        <div className={s.heroMap}>
          {sheet}
          <div className={s.afterSide}>{after}</div>
        </div>
        <div className={s.heroPlan}>
          {planner}
          <div className={s.afterPlan}>{after}</div>
        </div>
      </div>
    )
  }

  const rows = cities.filter((c) => inLayer(c.id))
  return (
    <div className={s.full}>
      <div className={s.bar}>
        <fieldset className={s.seg}>
          <legend>Show</legend>
          <div>
            {layerOptions.map((o) => (
              <label key={o.id} className={layer === o.id ? s.segOn : undefined}>
                <input type="radio" name="layer" value={o.id} checked={layer === o.id} onChange={() => setLayer(o.id)} />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className={s.tabs} role="tablist" aria-label="View">
          <button type="button" role="tab" id="tab-map" aria-selected={view === 'map'} aria-controls="panel-map" className={view === 'map' ? s.tabOn : undefined} onClick={() => setView('map')}>
            Map
          </button>
          <button type="button" role="tab" id="tab-table" aria-selected={view === 'table'} aria-controls="panel-table" className={view === 'table' ? s.tabOn : undefined} onClick={() => setView('table')}>
            Table
          </button>
        </div>
      </div>
      <div className={`${ui.grid} ${s.work}`}>
        <div className={s.workMain}>
          <div id="panel-map" role="tabpanel" aria-labelledby="tab-map" hidden={view !== 'map'}>
            {sheet}
          </div>
          <div id="panel-table" role="tabpanel" aria-labelledby="tab-table" hidden={view !== 'table'}>
            <p className={s.tableNote} id="table-note">
              {rows.length} of {cities.length} cities{layer !== 'all' ? ` with ${serviceNames[layer].toLowerCase()}` : ''}. Distance and transit are from {origin.name}. Choose a city to make it the
              destination.
            </p>
            <div className={s.tableWrap} tabIndex={0} role="region" aria-label="Network table" aria-describedby="table-note">
              <table className={s.table}>
                <thead>
                  <tr>
                    <th scope="col">City</th>
                    <th scope="col" className={s.num}>km</th>
                    <th scope="col">Transit</th>
                    <th scope="col">Type</th>
                    <th scope="col">Besides road freight</th>
                    <th scope="col">State</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => {
                    const rr = route(from, c.id)
                    return (
                      <tr key={c.id} className={c.id === to ? s.rowOn : undefined}>
                        <th scope="row">
                          <button type="button" onClick={() => pick(c.id)} aria-pressed={c.id === to} disabled={c.id === from}>
                            {c.name}
                          </button>
                        </th>
                        <td className={s.num}>{rr ? rr.km.toLocaleString('en-IN') : '–'}</td>
                        <td className={s.nw}>{rr ? rr.transit : 'Origin'}</td>
                        <td>{c.hub ? 'Hub' : 'Depot'}</td>
                        <td className={s.nw}>{c.services.filter((v) => v !== 'freight').map((v) => serviceNames[v]).join(', ') || 'Road freight only'}</td>
                        <td className={s.nw}>{c.state}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className={s.workSide}>{planner}</div>
      </div>
    </div>
  )
}
