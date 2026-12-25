'use client'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from 'react'
import MapArt from './MapArt'
import s from './Planner.module.css'
import type { Room, Town, TownRoute, TownStop } from './town'
import { DEPOT, H, MAX_STOPS, W, XS, YS, crossing, fmtKm, fmtMin, fmtRs, measure, riderMessage, routePath, routePoints, same, splitSolve, splitWritten, xy, type Cell, type Stop } from '@/lib/route'
import { ADD_ORDER, INITIAL_STOPS, NEW_STOPS } from '@/content/stops'

const RIDER = [s.r1, s.r2, s.r3]
const ROAD = ['#b6f000', '#6ea0ff', '#ff7a4d'] // route colours on the dark streets
const SWATCH = ['#b6f000', '#2b59ff', '#d63e17']
const GREY = '#aab3c0'
const PIN_H = 34
const HINT = 'Tap a crossing to drop a stop. Drag a stop and the round rewrites itself.'
const RACE = 'A race from the shop: grey rides the list as it was written, colour rides Pheri’s order.'
const pct = (v: number, of: number) => `${(v / of) * 100}%`
const nearestIndex = (list: number[], v: number) => list.reduce((b, x, i) => (Math.abs(x - v) < Math.abs(list[b] - v) ? i : b), 0)
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const escapeHtml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// layout effects do not run on the server and React says so; there the plain one is enough
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export default function Planner() {
  const [stops, setStops] = useState<Stop[]>(INITIAL_STOPS)
  const [riders, setRiders] = useState(1)
  const [view, setView] = useState<'solved' | 'written'>('solved')
  const [sel, setSel] = useState<number | null>(null)
  const [tab, setTab] = useState(0)
  const [dragging, setDragging] = useState<number | null>(null)
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('')
  const [say, setSay] = useState('')
  const [note, setNote] = useState('')
  const [focusId, setFocusId] = useState<number | null>(null)
  const [mode3d, setMode3d] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const argsRef = useRef<{ routes: TownRoute[]; stops: TownStop[] } | undefined>(undefined)
  const nextId = useRef(INITIAL_STOPS.length + 1)
  const added = useRef(0)
  const wrapRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const uiRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLDivElement>(null)
  const depotRef = useRef<HTMLDivElement>(null)
  const caps = useRef<(HTMLDivElement | null)[]>([])
  const typedRef = useRef<HTMLParagraphElement>(null)
  const kmRef = useRef<HTMLSpanElement>(null)
  const ghostRef = useRef<HTMLParagraphElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const townRef = useRef<Town | null>(null)
  const stopsRef = useRef(stops)
  const pRef = useRef(0)
  const btns = useRef(new Map<number, HTMLButtonElement>())
  const addBtn = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)
  const swallow = useRef(false)
  stopsRef.current = stops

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

  const t = Math.min(tab, groups.length - 1)
  const text = riderMessage(groups[t] ?? [], m.per[t], t + 1, groups.length)
  // on a phone the card shows one line a stop, so the whole round fits; the message that is sent keeps the streets
  // (and on any screen when the round is long: the text is first shortened, then set a little smaller, until it fits)
  const [fit, setFit] = useState({ short: false, size: 13.5 })
  const short = mode3d && (narrow || fit.short)
  const fullText = text.replace(/\*/g, '')
  const shortText = (groups[t] ?? []).reduce((a, st) => a.replace(`, ${crossing(st)} — `, ' — '), text).replace(/\*/g, '')
  const shownText = short ? shortText : fullText

  // ── the 3D town: loaded after first paint; the flat plan below is the still and the fallback ──
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let dead = false
    let town: Town | null = null
    const start = () =>
      import('./town')
        .then(async ({ createTown }) => {
          await new Promise((r) => setTimeout(r, 0))
          if (dead || !canvasRef.current || !stageRef.current || !boxRef.current) return
          let made: Town
          try {
            made = await createTown(canvasRef.current, stageRef.current, boxRef.current, window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760, argsRef.current)
          } catch {
            return
          }
          if (dead) {
            made.dispose()
            return
          }
          town = made
          townRef.current = town
          // offsets, not client rects: the captions are shifted by a transform while they fade
          town.rooms = () => {
            const W0 = window.innerWidth
            const H0 = stageRef.current?.clientHeight ?? window.innerHeight
            const boxOf = (el: HTMLElement | null | undefined) => el && { x0: el.offsetLeft, y0: el.offsetTop, x1: el.offsetLeft + el.offsetWidth, y1: el.offsetTop + el.offsetHeight }
            const text = caps.current[2]?.children[0] as HTMLElement | undefined
            const card = caps.current[2]?.children[1] as HTMLElement | undefined
            if (W0 < 760) {
              const above = (el: HTMLElement | null) => {
                const b = boxOf(el)
                return b ? { x0: 2, x1: W0 - 2, y0: 6, y1: b.y0 - 2 } : null
              }
              const rooms: (Room | null)[] = caps.current.slice(0, 3).map(above)
              if (caps.current[2]?.dataset.tight) rooms[2] = { x0: 0, x1: 0, y0: 0, y1: 0 }
              const c = copyRef.current
              const w = wordRef.current
              rooms[3] = c && w && { x0: 0, x1: W0, y0: w.offsetTop + w.offsetHeight * 0.52, y1: c.offsetTop - 6 }
              return rooms
            }
            const beside = (el: HTMLElement | null) => {
              const b = boxOf(el)
              if (!b) return null
              // an upright tablet has more room under the words than beside them
              return H0 > W0 ? { x0: 16, x1: W0 - 16, y0: b.y1 + 20, y1: H0 - 24 } : { x0: b.x1 + 16, x1: W0 - 16, y0: 24, y1: H0 - 24 }
            }
            const tb = boxOf(text)
            const cb = boxOf(card)
            // the card is centred with translateY(-50%), so only its left edge matters here
            const last = tb && cb ? { x0: 20, x1: cb.x0 - 28, y0: tb.y1 + 14, y1: H0 - 16 } : null
            return [beside(caps.current[0]), beside(caps.current[1]), last]
          }
          let ox = 0
          let oy = 0
          let seenW = 0
          let seenH = 0
          let pinSize = ''
          town.onFrame = (f) => {
            const box = boxRef.current
            if (!box) return
            // read once per window size: asking the page for its layout on every frame is slow
            if (seenW !== window.innerWidth || seenH !== window.innerHeight) {
              seenW = window.innerWidth
              seenH = window.innerHeight
              ox = box.offsetLeft
              oy = box.offsetTop
            }
            const list = stopsRef.current
            const total = Math.max(1, list.length)
            const story = f.p > 0.06
            const size = story ? Math.min(1, Math.max(0.64, f.scale / 0.74)).toFixed(3) : '1'
            if (size !== pinSize) box.style.setProperty('--pin', (pinSize = size))
            box.toggleAttribute('data-story', story)
            list.forEach((st, i) => {
              const el = btns.current.get(st.id)
              if (!el) return
              const q = f.project(XS[st.ix], YS[st.iy], PIN_H * f.intro)
              el.style.transform = `translate3d(${(q.x - ox).toFixed(1)}px,${(q.y - oy).toFixed(1)}px,0)`
              const on = !story || i / total < f.shown - 0.001
              el.style.opacity = on ? '1' : '0'
              el.style.visibility = on ? 'visible' : 'hidden'
            })
            const d = depotRef.current
            if (d) {
              const q = f.project(XS[DEPOT.ix], YS[DEPOT.iy], 0)
              d.style.transform = `translate3d(${(q.x - ox).toFixed(1)}px,${(q.y - oy).toFixed(1)}px,0)`
            }
          }
          setMode3d(true)
        })
        .catch(() => {})
    const id = window.setTimeout(start, 250)
    return () => {
      dead = true
      window.clearTimeout(id)
      town?.dispose()
      townRef.current = null
    }
  }, [])

  useEffect(() => {
    // "As written" plays as a race: grey scooters ride the list as it was written, the coloured ones ride Pheri's order
    const ridden = solved.map((g, r) => ({ pts: routePoints(g, stops), colour: ROAD[r] }))
    const args = {
      routes: view === 'written' ? [...written.map((g) => ({ pts: routePoints(g, stops), colour: GREY })), ...ridden] : ridden,
      stops: stops.map((st) => ({ id: st.id, x: XS[st.ix], y: YS[st.iy], colour: view === 'written' ? GREY : ROAD[where.get(st.id)?.rider ?? 0] })),
    }
    argsRef.current = args
    const town = townRef.current
    if (town && mode3d) town.setState(args.routes, args.stops)
  }, [solved, written, stops, view, mode3d, where])

  // the list must fit its card whole, however many stops there are; the town then takes the room that is left
  useIsoLayoutEffect(() => {
    if (!mode3d) return
    const ghost = ghostRef.current
    const chat = chatRef.current
    if (!ghost || !chat) return
    const run = () => {
      // a long list on a short phone takes the whole screen, and the town makes way
      const cap = caps.current[2]
      if (cap) {
        if (narrow && window.innerHeight < 780 && stopsRef.current.length > 10 * (groups.length || 1)) cap.dataset.tight = '1'
        else delete cap.dataset.tight
      }
      const typed = typedRef.current
      const was = typed?.textContent ?? ''
      if (typed) typed.textContent = ''
      const bubble = chat.firstElementChild as HTMLElement
      const fits = (isShort: boolean, size: number) => {
        ghost.textContent = isShort ? shortText : fullText
        bubble.style.fontSize = `${size}px`
        return chat.scrollHeight <= chat.clientHeight + 1
      }
      let isShort = narrow
      let size = 13.5
      while (!isShort && size >= 12.5 && !fits(false, size)) size -= 0.5
      if (!isShort && size < 12.5) {
        isShort = true
        size = 13.5
      }
      if (isShort) while (size > 10.5 && !fits(true, size)) size -= 0.5
      ghost.textContent = isShort ? shortText : fullText
      bubble.style.fontSize = `${size}px`
      if (typed) typed.textContent = was
      setFit((f) => (f.short === isShort && f.size === size ? f : { short: isShort, size }))
      townRef.current?.remeasure()
    }
    run()
    window.addEventListener('resize', run)
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(run)
    return () => window.removeEventListener('resize', run)
  }, [mode3d, narrow, fullText, shortText, groups.length])

  // ── scroll directs the camera and the three scenes ──
  useEffect(() => {
    if (!mode3d) return
    let lastN = -1
    const onScroll = () => {
      const w = wrapRef.current
      if (!w) return
      const r = w.getBoundingClientRect()
      const p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight))
      pRef.current = p
      townRef.current?.setScroll(p)
      const ui = uiRef.current
      if (ui) {
        const o = 1 - smooth(0.012, 0.06, p)
        ui.style.opacity = String(o)
        ui.style.visibility = o < 0.02 ? 'hidden' : 'visible'
      }
      if (wordRef.current) wordRef.current.style.opacity = String(1 - smooth(0.02, 0.1, p))
      const ranges = [
        [0.07, 0.29],
        [0.33, 0.6],
        [0.64, 2],
      ]
      caps.current.forEach((el, i) => {
        if (!el) return
        const o = smooth(ranges[i][0], ranges[i][0] + 0.05, p) * (1 - smooth(ranges[i][1], ranges[i][1] + 0.035, p))
        el.style.opacity = String(o)
        // the last scene holds the WhatsApp buttons: they stay in the tab order, and focusing one scrolls there
        el.style.visibility = o < 0.02 && i < 2 ? 'hidden' : 'visible'
        el.toggleAttribute('data-away', o < 0.02)
        el.style.transform = `translate3d(0,${((1 - o) * 28).toFixed(1)}px,0)`
      })
      if (kmRef.current) kmRef.current.textContent = fmtKm(mW.km + (mS.km - mW.km) * smooth(0.335, 0.4, p))
      const n = Math.floor(shownText.length * smooth(0.67, 0.88, p))
      if (typedRef.current && n !== lastN) {
        lastN = n
        typedRef.current.textContent = shownText.slice(0, n) + (n < shownText.length ? '▍' : '')
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [mode3d, shownText, mS.km, mW.km])

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 759px)')
    const set = () => setNarrow(mq.matches)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])
  useEffect(() => {
    if (focusId == null) return
    btns.current.get(focusId)?.focus()
    setFocusId(null)
  }, [focusId])
  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(''), 2200)
    return () => window.clearTimeout(id)
  }, [copied])

  const toPhone = () => {
    const w = wrapRef.current
    if (!w || !mode3d || pRef.current >= 0.72) return
    requestAnimationFrame(() => window.scrollTo({ top: window.scrollY + w.getBoundingClientRect().top + 0.97 * (w.offsetHeight - window.innerHeight), behavior: 'instant' }))
  }

  const free = (c: Cell, exceptId?: number) => !same(c, DEPOT) && !stops.some((st) => st.id !== exceptId && same(st, c))
  const cellAt = (cx: number, cy: number): Cell | null => {
    if (mode3d && townRef.current) return townRef.current.cellAt(cx, cy)
    const r = boxRef.current!.getBoundingClientRect()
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
    setSay('The town is back to the ten stops it started with.')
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
    }
    // the dot floats above its crossing in 3D, so aim at the street under it
    const c = cellAt(e.clientX, e.clientY + (mode3d ? 14 : 0))
    if (c && !same(c, st)) moveTo(st.id, c)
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
    if (swallow.current || pRef.current > 0.06) return
    const c = cellAt(e.clientX, e.clientY)
    if (!c) return
    const hit = stops.find((st) => same(st, c))
    if (hit) setSel(hit.id)
    else if (!same(c, DEPOT)) addAt(c, false)
  }

  const selected = stops.find((st) => st.id === sel)
  const dKm = mW.km - mS.km
  const dMin = Math.round(mW.minutes) - Math.round(mS.minutes)
  const dRs = Math.round(mW.rupees) - Math.round(mS.rupees)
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
    <section id="planner" ref={wrapRef} className={`${s.scroll} ${mode3d ? s.d3 : ''}`} aria-labelledby="h-planner">
      <div ref={stageRef} className={s.stage}>
        <div ref={wordRef} className={s.word} aria-hidden="true">
          pheri
        </div>
        <canvas ref={canvasRef} className={s.gl} onClick={onMapClick} aria-hidden="true" />
        <div ref={boxRef} className={`${s.town} ${view === 'written' ? s.written : ''}`} onClick={mode3d ? undefined : onMapClick}>
          <MapArt className={s.svg}>
            {lines.map((l, r) =>
              l.d ? <path key={r} className={s.route} d={l.d} style={{ color: view === 'written' ? GREY : ROAD[r] }} /> : null,
            )}
          </MapArt>
          <div ref={depotRef} className={s.depot} style={mode3d ? undefined : { left: pct(XS[DEPOT.ix], W), top: pct(YS[DEPOT.iy], H) }}>
            <span>Shop</span>
          </div>
          {stops.map((st) => {
            const w = where.get(st.id) ?? { rider: 0, seq: 0 }
            const p = xy(st)
            const cls = [s.stop, view === 'written' ? s.rw : RIDER[w.rider], sel === st.id ? s.sel : '', dragging === st.id ? s.drag : '']
            return (
              <button
                key={st.id}
                ref={(el) => {
                  if (el) btns.current.set(st.id, el)
                  else btns.current.delete(st.id)
                }}
                type="button"
                className={cls.join(' ')}
                style={mode3d ? undefined : { left: pct(p.x, W), top: pct(p.y, H) }}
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

        <div ref={uiRef} className={s.ui}>
          <div ref={copyRef} className={s.copy}>
            <h1 id="h-planner" className={s.h1}>
              Today’s delivery round, in the shortest order.
            </h1>
            <p className={s.lede}>This little town is the real planner. Drop a stop, drag one, send out more riders.</p>
          </div>

          <div className={s.chip}>
            {selected ? (
              <>
                <p>
                  <strong>
                    Stop {where.get(selected.id)?.seq} · {selected.name}
                  </strong>
                  <span>
                    {crossing(selected)} · {selected.note}
                  </span>
                </p>
                <button type="button" className={s.chipBtn} onClick={() => remove(selected, false)}>
                  Remove
                </button>
              </>
            ) : (
              <p>
                <span>{note || (!stops.length ? 'No stops yet. Tap any crossing to drop the first one.' : view === 'written' && mode3d ? RACE : HINT)}</span>
              </p>
            )}
          </div>
          <p id="planner-keys" className="vh">
            Arrow keys move this stop along the streets. Delete removes it.
          </p>

          <div className={s.dock}>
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
                <legend>The round</legend>
                <div className={s.seg}>
                  <label>
                    <input type="radio" name="view" checked={view === 'written'} onChange={() => setView('written')} />
                    <span>As written</span>
                  </label>
                  <label>
                    <input type="radio" name="view" checked={view === 'solved'} onChange={() => setView('solved')} />
                    <span>Pheri’s order</span>
                  </label>
                </div>
              </fieldset>
            </div>
            <dl className={s.stats}>
              <div>
                <dt>Distance</dt>
                <dd>
                  <b className="num">{fmtKm(mS.km)}</b>
                  <i>
                    <span>was </span>
                    {fmtKm(mW.km)}
                  </i>
                </dd>
              </div>
              <div>
                <dt>{groups.length > 1 ? 'Last rider back' : 'Round time'}</dt>
                <dd>
                  <b className="num">{fmtMin(mS.minutes)}</b>
                  <i>
                    <span>was </span>
                    {fmtMin(mW.minutes)}
                  </i>
                </dd>
              </div>
              <div>
                <dt>Fuel</dt>
                <dd>
                  <b className="num">{fmtRs(mS.rupees)}</b>
                  <i>
                    <span>was </span>
                    {fmtRs(mW.rupees)}
                  </i>
                </dd>
              </div>
            </dl>
            <div className={s.tools}>
              <button
                ref={addBtn}
                type="button"
                className={s.tool}
                aria-label="Add a stop"
                onClick={() => {
                  const c = ADD_ORDER.find((k) => free(k))
                  if (c) addAt(c, true)
                }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                <span>Add a stop</span>
              </button>
              <button type="button" className={`${s.tool} ${s.toolQuiet}`} aria-label="Reset the town" onClick={reset}>
                <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={s.story}>
        <div className={s.cap} ref={(el) => void (caps.current[0] = el)}>
          <p className={`${s.clock} num`}>7:30</p>
          <h2>The orders are in three places.</h2>
          <p>Your notebook, last night’s WhatsApp and your own head.</p>
        </div>
        <div className={s.cap} ref={(el) => void (caps.current[1] = el)}>
          <p className={`${s.clock} num`}>7:32</p>
          <h2>Pheri puts them in order.</h2>
          <p className={s.count}>
            <span ref={kmRef} className="num">
              {fmtKm(mS.km)}
            </span>
            <i>
              {dKm > 0.05 ? `was ${fmtKm(mW.km)} as written. ${dMin >= 1 ? `${fmtMin(dMin)} and ` : ''}${fmtRs(dRs)} of petrol saved today.` : 'The list as written was already the shortest.'}
            </i>
          </p>
        </div>
        <div className={`${s.cap} ${s.capPhone}`} ref={(el) => void (caps.current[2] = el)} onFocus={toPhone}>
          <div className={s.capText}>
            <p className={`${s.clock} num`}>7:33</p>
            <h2>Each rider gets a list on WhatsApp.</h2>
            <p>No app for the rider. You pick the chat; this site sends nothing itself.</p>
          </div>
          <div className={s.phone}>
            <div className={s.phoneTop}>
              <i className={s.avatar} style={{ background: SWATCH[t] }} />
              <p>
                <strong>{groups.length > 1 ? `Rider ${t + 1}` : 'Rider'}</strong>
                <span>{short ? 'The list you send has the streets too' : 'What the rider gets'}</span>
              </p>
              {groups.length > 1 && (
                <div className={s.tabs} role="group" aria-label="Choose a rider">
                  {groups.map((g, r) => (
                    <button key={r} type="button" className={t === r ? s.tabOn : undefined} aria-pressed={t === r} aria-label={`Rider ${r + 1}`} onClick={() => setTab(r)}>
                      <i style={{ background: SWATCH[r] }} />
                      {r + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div ref={chatRef} className={s.chat}>
              <div className={s.bubble} style={mode3d ? { fontSize: fit.size } : undefined}>
                <div className={s.typing}>
                  {mode3d && <p ref={ghostRef} className={s.typed} aria-hidden="true">{shownText}</p>}
                  <p ref={typedRef} className={s.typed} dangerouslySetInnerHTML={{ __html: escapeHtml(shownText) }} />
                </div>
                <p className={s.bMeta}>
                  7:33 am
                  <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true">
                    <path d="m1 5.5 3 3 5.5-7M6.5 8.5l.6.4L13 1.5" fill="none" stroke="#2b59ff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </p>
              </div>
            </div>
            <div className={s.actions}>
              <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
                Open in WhatsApp
              </a>
              <button type="button" onClick={copy}>
                {copied === 'ok' ? 'Copied' : copied === 'fail' ? 'Could not copy' : 'Copy the list'}
              </button>
            </div>
          </div>
        </div>
      </div>
      <p className="vh" role="status" aria-live="polite">
        {dragging == null ? `${say} ${summary}` : ''}
      </p>
    </section>
  )
}
