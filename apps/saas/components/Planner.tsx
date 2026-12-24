'use client'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from 'react'
import MapArt from './MapArt'
import s from './Planner.module.css'
import { DEPOT, H, MAX_STOPS, W, XS, YS, crossing, fmtKm, fmtMin, fmtRs, measure, riderMessage, routePath, same, splitSolve, splitWritten, xy, type Cell, type Stop } from '@/lib/route'
import { ADD_ORDER, INITIAL_STOPS, NEW_STOPS } from '@/content/stops'

const RIDER = [s.r1, s.r2, s.r3]
const COLOUR = ['#0d1117', '#2b59ff', '#d63e17']
const HINT = 'Tap any crossing to add a stop. Drag a stop to move it, and watch the round change.'
const pct = (v: number, of: number) => `${(v / of) * 100}%`
const nearestIndex = (list: number[], v: number) => list.reduce((b, x, i) => (Math.abs(x - v) < Math.abs(list[b] - v) ? i : b), 0)

export default function Planner() {
  const [stops, setStops] = useState<Stop[]>(INITIAL_STOPS)
  const [riders, setRiders] = useState(1)
  const [view, setView] = useState<'solved' | 'written'>('solved')
  const [sel, setSel] = useState<number | null>(null)
  const [tab, setTab] = useState(0)
  const [dragging, setDragging] = useState<number | null>(null)
  const [ghost, setGhost] = useState<Cell | null>(null)
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('')
  const [say, setSay] = useState('')
  const [note, setNote] = useState('')
  const [focusId, setFocusId] = useState<number | null>(null)
  const nextId = useRef(INITIAL_STOPS.length + 1)
  const added = useRef(0)
  const mapRef = useRef<HTMLDivElement>(null)
  const btns = useRef(new Map<number, HTMLButtonElement>())
  const addBtn = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)
  const swallow = useRef(false)

  const solved = useMemo(() => splitSolve(stops, riders), [stops, riders])
  const written = useMemo(() => splitWritten(stops, riders), [stops, riders])
  const mS = useMemo(() => measure(solved), [solved])
  const mW = useMemo(() => measure(written), [written])
  const groups = view === 'solved' ? solved : written
  const m = view === 'solved' ? mS : mW
  const where = useMemo(() => {
    const map = new Map<number, { rider: number; seq: number }>()
    groups.forEach((g, r) => g.forEach((st, i) => map.set(st.id, { rider: r, seq: i + 1 })))
    return map
  }, [groups])
  const lines = useMemo(() => groups.map((g) => routePath(g, stops)), [groups, stops])

  useEffect(() => {
    if (focusId == null) return
    btns.current.get(focusId)?.focus()
    setFocusId(null)
  }, [focusId])
  useEffect(() => {
    if (!copied) return
    const t = window.setTimeout(() => setCopied(''), 2200)
    return () => window.clearTimeout(t)
  }, [copied])

  const free = (c: Cell, exceptId?: number) => !same(c, DEPOT) && !stops.some((st) => st.id !== exceptId && same(st, c))
  const cellAt = (cx: number, cy: number): Cell => {
    const r = mapRef.current!.getBoundingClientRect()
    return { ix: nearestIndex(XS, ((cx - r.left) / r.width) * W), iy: nearestIndex(YS, ((cy - r.top) / r.height) * H) }
  }
  const addAt = (c: Cell, focus: boolean) => {
    if (stops.length >= MAX_STOPS) {
      setNote(`This demo holds ${MAX_STOPS} stops. Remove one to add another.`)
      setSel(null)
      return
    }
    if (!free(c)) return
    const pick = NEW_STOPS[added.current++ % NEW_STOPS.length]
    const id = nextId.current++
    setStops((prev) => [...prev, { id, ...c, ...pick }])
    setSel(id)
    setNote('')
    setGhost(null)
    if (focus) setFocusId(id)
    setSay(`Added ${pick.name} at ${crossing(c)}.`)
  }
  const remove = (st: Stop, refocus: boolean) => {
    setStops((prev) => prev.filter((x) => x.id !== st.id))
    setSel(null)
    setNote('')
    setSay(`Removed ${st.name}.`)
    if (refocus) addBtn.current?.focus()
  }
  const moveTo = (id: number, c: Cell) => {
    if (!free(c, id)) return false
    setStops((prev) => prev.map((x) => (x.id === id ? { ...x, ...c } : x)))
    return true
  }
  const reset = () => {
    setStops(INITIAL_STOPS)
    setSel(null)
    setNote('')
    setSay('The map is back to the ten stops it started with.')
  }

  const onKey = (e: RKeyboardEvent, st: Stop) => {
    const dir = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]
    if (dir) {
      e.preventDefault()
      let c = { ix: st.ix + dir[0], iy: st.iy + dir[1] }
      const inside = (k: Cell) => k.ix >= 0 && k.ix < XS.length && k.iy >= 0 && k.iy < YS.length
      while (inside(c) && !free(c, st.id)) c = { ix: c.ix + dir[0], iy: c.iy + dir[1] }
      if (inside(c) && moveTo(st.id, c)) setSay(`${st.name} moved to ${crossing(c)}.`)
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      remove(st, true)
    }
  }
  const onDown = (e: RPointerEvent<HTMLButtonElement>, st: Stop) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: st.id, x: e.clientX, y: e.clientY, moved: false }
  }
  const onMove = (e: RPointerEvent<HTMLButtonElement>, st: Stop) => {
    const dr = drag.current
    if (!dr || dr.id !== st.id) return
    if (!dr.moved && Math.hypot(e.clientX - dr.x, e.clientY - dr.y) < 6) return
    if (!dr.moved) {
      dr.moved = true
      setDragging(st.id)
      setSel(st.id)
      setGhost(null)
    }
    const c = cellAt(e.clientX, e.clientY)
    if (!same(c, st)) moveTo(st.id, c)
  }
  const onUp = (st: Stop) => {
    const dr = drag.current
    drag.current = null
    if (dr?.moved) {
      swallow.current = true
      window.setTimeout(() => (swallow.current = false), 80)
      setDragging(null)
      setSay(`${st.name} moved to ${crossing(st)}.`)
    }
  }
  const onMapClick = (e: RMouseEvent) => {
    if (swallow.current) return
    const c = cellAt(e.clientX, e.clientY)
    const hit = stops.find((st) => same(st, c))
    if (hit) setSel(hit.id)
    else if (!same(c, DEPOT)) addAt(c, false)
  }
  const onMapHover = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse' || drag.current) return
    const c = cellAt(e.clientX, e.clientY)
    const next = free(c) && stops.length < MAX_STOPS ? c : null
    setGhost((g) => (g && next && same(g, next) ? g : next))
  }

  const t = Math.min(tab, groups.length - 1)
  const text = riderMessage(groups[t] ?? [], m.per[t], t + 1, groups.length)
  const selected = stops.find((st) => st.id === sel)
  const dKm = mW.km - mS.km
  const dMin = mW.minutes - mS.minutes
  const dRs = mW.rupees - mS.rupees
  const summary = `Pheri’s order: ${fmtKm(mS.km)}, ${fmtMin(mS.minutes)}, fuel ${fmtRs(mS.rupees)}. As written: ${fmtKm(mW.km)}.`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied('ok')
    } catch {
      setCopied('fail')
    }
  }

  return (
    <section id="planner" className={`wrap ${s.hero}`} aria-labelledby="h-planner">
      <div className={s.grid}>
        <div className={s.copy}>
          <h1 id="h-planner" className={s.h1}>
            Today’s delivery round, in the shortest order.
          </h1>
          <p className={s.lede}>
            Pheri orders the day’s stops, splits them between your riders and gives each rider a list on WhatsApp. The map here is the planner itself, on an invented neighbourhood.
          </p>
        </div>

        <div className={s.mapCol}>
          <div ref={mapRef} className={`${s.map} ${view === 'written' ? s.written : ''}`} onClick={onMapClick} onPointerMove={onMapHover} onPointerLeave={() => setGhost(null)}>
            <MapArt className={s.svg}>
              {lines.map((l, r) =>
                l.d ? (
                  <g key={r} style={{ color: view === 'written' ? '#6b7584' : COLOUR[r] }}>
                    <path className={s.route} d={l.d} />
                    {l.arrows.map((a, i) => (
                      <path key={i} d="M-4.5-5.5 5.5 0-4.5 5.5Z" fill="currentColor" transform={`translate(${a.x} ${a.y}) rotate(${a.rot})`} />
                    ))}
                  </g>
                ) : null,
              )}
            </MapArt>
            <div aria-hidden="true">
              <span className={s.lbl} style={{ left: pct(367, W), top: pct(135, H) }}>Mandi Road</span>
              <span className={s.lbl} style={{ left: pct(95, W), top: pct(300, H) }}>Halwai Gali</span>
              <span className={s.lbl} style={{ left: pct(277, W), top: pct(465, H) }}>Talab Road</span>
              <span className={`${s.lbl} ${s.lblV}`} style={{ left: pct(235, W), top: pct(508, H) }}>Tanki Road</span>
              <span className={`${s.lbl} ${s.lblV}`} style={{ left: pct(510, W), top: pct(258, H) }}>Bagh Road</span>
              <span className={`${s.lbl} ${s.place}`} style={{ left: pct(367, W), top: pct(425, H) }}>Gulmohar Park</span>
              <span className={`${s.lbl} ${s.place}`} style={{ left: pct(95, W), top: pct(540, H) }}>Talab</span>
              <span className={`${s.lbl} ${s.place}`} style={{ left: pct(277, W), top: pct(175, H) }}>Sabzi Mandi</span>
              <span className={`${s.lbl} ${s.place}`} style={{ left: pct(462, W), top: pct(120, H) }}>School</span>
              <span className={`${s.lbl} ${s.place}`} style={{ left: pct(122, W), top: pct(572, H) }}>500&nbsp;m</span>
            </div>
            <div className={s.depot} style={{ left: pct(XS[DEPOT.ix], W), top: pct(YS[DEPOT.iy], H) }}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 7.2 8 2.5l6 4.7V14H9.8v-3.6H6.2V14H2Z" fill="#fff" />
              </svg>
              <span className={s.depotTag}>Shop</span>
            </div>
            {ghost && (
              <span className={s.ghost} style={{ left: pct(XS[ghost.ix], W), top: pct(YS[ghost.iy], H) }} aria-hidden="true">
                +
              </span>
            )}
            {stops.map((st) => {
              const w = where.get(st.id) ?? { rider: 0, seq: 0 }
              const p = xy(st)
              const cls = [s.stop, view === 'written' ? s.rw : RIDER[w.rider], sel === st.id ? s.sel : '', dragging === st.id ? s.drag : '', st.ix === 0 ? s.left : st.ix === XS.length - 1 ? s.right : '', st.iy === 0 ? s.top : '']
              return (
                <button
                  key={st.id}
                  ref={(el) => {
                    if (el) btns.current.set(st.id, el)
                    else btns.current.delete(st.id)
                  }}
                  type="button"
                  className={cls.join(' ')}
                  style={{ left: pct(p.x, W), top: pct(p.y, H) }}
                  aria-label={`Stop ${w.seq}${groups.length > 1 ? `, rider ${w.rider + 1}` : ''}: ${st.name}, ${crossing(st)}`}
                  aria-describedby="planner-keys"
                  aria-pressed={sel === st.id}
                  onPointerDown={(e) => onDown(e, st)}
                  onPointerMove={(e) => onMove(e, st)}
                  onPointerUp={() => onUp(st)}
                  onPointerCancel={() => onUp(st)}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (!swallow.current) setSel(st.id)
                  }}
                  onFocus={() => setSel(st.id)}
                  onKeyDown={(e) => onKey(e, st)}
                >
                  <span className={s.dot}>{w.seq}</span>
                  <span className={s.tag}>{st.name}</span>
                </button>
              )
            })}
          </div>
          <div className={s.bar}>
            {selected ? (
              <>
                <p>
                  <strong>
                    Stop {where.get(selected.id)?.seq} · {selected.name}
                  </strong>
                  <br />
                  {crossing(selected)} · {selected.note}
                </p>
                <button type="button" className={`btn btnQuiet ${s.small}`} onClick={() => remove(selected, false)}>
                  Remove
                </button>
              </>
            ) : (
              <p>{note || (stops.length ? HINT : 'No stops yet. Tap any crossing to add the first one.')}</p>
            )}
          </div>
          <p id="planner-keys" className="vh">
            Arrow keys move this stop along the streets. Delete removes it.
          </p>
        </div>

        <div className={s.ctl}>
          <div className={s.switches}>
            <fieldset className={s.field}>
              <legend>Riders</legend>
              <div className={s.seg}>
                {[1, 2, 3].map((n) => (
                  <label key={n}>
                    <input
                      type="radio"
                      name="riders"
                      value={n}
                      checked={riders === n}
                      onChange={() => {
                        setRiders(n)
                        setTab(0)
                      }}
                    />
                    <span>{n}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className={s.field}>
              <legend>Show the round</legend>
              <div className={`${s.seg} ${s.segView}`}>
                <label>
                  <input type="radio" name="view" checked={view === 'written'} onChange={() => setView('written')} />
                  <span>As written</span>
                </label>
                <label className={s.limeOn}>
                  <input type="radio" name="view" checked={view === 'solved'} onChange={() => setView('solved')} />
                  <span>Pheri’s order</span>
                </label>
              </div>
            </fieldset>
          </div>

          <dl className={s.stats}>
            <div className={s.stat}>
              <dt>Distance</dt>
              <dd>
                <span className={`${s.big} num`}>{fmtKm(mS.km)}</span>
                <span className={`${s.was} num`}>was {fmtKm(mW.km)}</span>
              </dd>
            </div>
            <div className={s.stat}>
              <dt>{groups.length > 1 ? 'Last rider back' : 'Round time'}</dt>
              <dd>
                <span className={`${s.big} num`}>{fmtMin(mS.minutes)}</span>
                <span className={`${s.was} num`}>was {fmtMin(mW.minutes)}</span>
              </dd>
            </div>
            <div className={s.stat}>
              <dt>Fuel</dt>
              <dd>
                <span className={`${s.big} num`}>{fmtRs(mS.rupees)}</span>
                <span className={`${s.was} num`}>was {fmtRs(mW.rupees)}</span>
              </dd>
            </div>
          </dl>
          <p className={s.saved}>
            {dKm > 0.05 ? (
              <>
                <span className={`${s.chip} num`}>
                  {fmtKm(dKm)} shorter
                </span>
                <span className="num">
                  {dMin >= 1 ? `${fmtMin(dMin)} and ` : ''}
                  {fmtRs(dRs)} saved on this round. Over 26 working days that is about ₹{Math.round((dRs * 26) / 10) * 10} of petrol.
                </span>
              </>
            ) : (
              <span>{stops.length ? 'The list as written is already as short as Pheri can make it.' : 'Add a stop to see a round.'}</span>
            )}
          </p>
          <div className={s.tools}>
            <button ref={addBtn} type="button" className="btn" onClick={() => {
              const c = ADD_ORDER.find((k) => free(k))
              if (c) addAt(c, true)
            }}>
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              Add a stop
            </button>
            <button type="button" className="btn btnQuiet" onClick={reset}>
              Reset
            </button>
          </div>
          <p className={s.assume}>Worked out in your browser: 18 km/h in town, 4 minutes a stop, ₹2.10 a km for a scooter.</p>
        </div>

        <section className={s.list} aria-labelledby="h-list">
          <div className={s.listHead}>
            <h2 id="h-list">What the rider gets</h2>
            {groups.length > 1 && (
              <div className={s.tabs} role="group" aria-label="Choose a rider">
                {groups.map((g, r) => (
                  <button key={r} type="button" className={`${s.tabBtn} ${t === r ? s.tabOn : ''}`} aria-pressed={t === r} onClick={() => setTab(r)}>
                    <i className={s.swatch} style={{ background: r === 0 ? '#b6f000' : COLOUR[r], borderColor: COLOUR[r] }} />
                    Rider {r + 1}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className={s.chat}>
            <div className={s.bubble}>
              <p className={s.bTitle}>Pheri · today’s round{groups.length > 1 ? ` · Rider ${t + 1} of ${groups.length}` : ''}</p>
              {groups[t]?.length ? (
                <>
                  <p className={s.bSum}>
                    {m.per[t].stops} {m.per[t].stops === 1 ? 'stop' : 'stops'} · {fmtKm(m.per[t].km)} · about {fmtMin(m.per[t].minutes)}
                  </p>
                  <ol className={s.bList}>
                    {groups[t].map((st, i) => (
                      <li key={st.id} className={sel === st.id ? s.bSel : undefined}>
                        <span>{i + 1}.</span>
                        <span>
                          {st.name}, {crossing(st)} — {st.note}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <p>Then back to the shop.</p>
                </>
              ) : (
                <p>No stops yet.</p>
              )}
              <p className={s.bMeta}>
                7:42 am
                <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
                  <path d="m1 5.5 3 3 5.5-7M6.5 8.5l.6.4L13 1.5" fill="none" stroke="#2b59ff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </p>
            </div>
          </div>
          <div className={s.actions}>
            <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
              Open in WhatsApp
            </a>
            <button type="button" className="btn btnQuiet" onClick={copy}>
              {copied === 'ok' ? 'Copied' : copied === 'fail' ? 'Could not copy' : 'Copy the list'}
            </button>
            <p>WhatsApp opens with this list typed in; you choose who gets it. This site sends nothing itself.</p>
          </div>
        </section>
      </div>
      <p className="vh" role="status" aria-live="polite">
        {dragging == null ? `${say} ${summary}` : ''}
      </p>
    </section>
  )
}
