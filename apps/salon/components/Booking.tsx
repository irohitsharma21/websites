'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { useQuality } from '@rohit/kit/quality'
import { usePrefersReducedMotion } from '@rohit/kit/reduced-motion'
import { EXAMPLE, groups, serviceById, services, stylists, type Stylist } from '@/content/salon'
import { Ribbon, type Pt, type RibbonLayout } from '@/lib/ribbon'
import { STARTS, busyBlocks, fmtDuration, fmtTime, nextDays, slotState, type Day } from '@/lib/slots'
import Monogram from './Monogram'
import Review from './Review'
import s from './Booking.module.css'

function listNames(ids: string[]): string {
  const n = ids.map((id) => serviceById(id).name)
  if (n.length <= 1) return n.join('')
  return `${n.slice(0, -1).join(', ')} or ${n[n.length - 1]}`
}

function useRolling(value: number, animate: boolean): number {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (!animate) {
      from.current = value
      setShown(value)
      return
    }
    const start = from.current
    if (start === value) return
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 480)
      const e = 1 - Math.pow(1 - p, 3)
      const x = Math.round(start + (value - start) * e)
      from.current = x
      setShown(x)
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, animate])
  return shown
}

export default function Booking() {
  const quality = useQuality()
  const reduced = usePrefersReducedMotion()
  const [picked, setPicked] = useState<string[]>([])
  const [stylistId, setStylistId] = useState<string | null>(null)
  const [days, setDays] = useState<Day[] | null>(null)
  const [dayIdx, setDayIdx] = useState(0)
  const [slot, setSlot] = useState<number | null>(null)
  const [why, setWhy] = useState<string | null>(null)
  const [example, setExample] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [engineNo, setEngineNo] = useState(0)
  const [barOn, setBarOn] = useState(false)

  const wrapRef = useRef<HTMLDivElement>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const band1Ref = useRef<HTMLDivElement>(null)
  const band2Ref = useRef<HTMLDivElement>(null)
  const tilesRef = useRef<HTMLDivElement>(null)
  const slotsRef = useRef<HTMLDivElement>(null)
  const nodeRefs = useRef<Record<string, HTMLElement | null>>({})
  const tileRefs = useRef<Record<string, HTMLElement | null>>({})
  const slotRefs = useRef<Record<number, HTMLElement | null>>({})
  const engineRef = useRef<Ribbon | null>(null)

  useEffect(() => {
    const d = nextDays(6)
    setDays(d)
    setDayIdx(Math.max(0, d.findIndex((x) => !x.closed)))
  }, [])

  const totalMin = useMemo(() => picked.reduce((a, id) => a + serviceById(id).min, 0), [picked])
  const totalPrice = useMemo(() => picked.reduce((a, id) => a + serviceById(id).price, 0), [picked])
  const eligible = useMemo(() => stylists.filter((st) => picked.every((id) => st.does.includes(id))), [picked])
  const stylist = stylistId ? (stylists.find((x) => x.id === stylistId) ?? null) : null
  const day = days?.[dayIdx] ?? null
  const blocks = useMemo(() => (stylistId && totalMin && day && !day.closed ? busyBlocks(stylistId, day.key) : null), [stylistId, totalMin, day])
  const states = useMemo(() => STARTS.map((t) => (blocks ? slotState(t, totalMin, blocks) : 'none')), [blocks, totalMin])
  const freeCount = states.filter((x) => x === 'free').length

  const shownMin = useRolling(totalMin, !reduced)
  const shownPrice = useRolling(totalPrice, !reduced)

  /* ───────── actions ───────── */
  const toggleService = (id: string) => {
    const next = services.filter((x) => (x.id === id ? !picked.includes(id) : picked.includes(x.id))).map((x) => x.id)
    setPicked(next)
    setWhy(null)
    setExample(false)
    let keep = stylist
    if (keep) {
      const missing = next.filter((x) => !keep!.does.includes(x))
      if (missing.length) {
        setWhy(`${keep.name} doesn’t do ${listNames(missing)}. The ribbon is loose again.`)
        keep = null
        setStylistId(null)
        setSlot(null)
      }
    }
    if (keep && next.length === 0) setSlot(null)
    else if (keep && slot != null && day) {
      const min = next.reduce((a, x) => a + serviceById(x).min, 0)
      if (slotState(slot, min, busyBlocks(keep.id, day.key)) !== 'free') setSlot(null)
    }
  }

  const chooseStylist = (st: Stylist) => {
    const missing = picked.filter((x) => !st.does.includes(x))
    if (missing.length) {
      setWhy(`${st.name} doesn’t do ${listNames(missing)}.`)
      return
    }
    setWhy(null)
    setExample(false)
    if (stylistId === st.id) {
      setStylistId(null)
      setSlot(null)
      return
    }
    setStylistId(st.id)
    if (slot != null && day && slotState(slot, totalMin, busyBlocks(st.id, day.key)) !== 'free') setSlot(null)
  }

  const chooseDay = (i: number) => {
    setDayIdx(i)
    setSlot(null)
    setExample(false)
  }

  const reset = () => {
    setPicked([])
    setStylistId(null)
    setSlot(null)
    setWhy(null)
    setExample(false)
  }

  // A whole sitting, filled in and labelled as an example: two services, one person, her first free time after eleven.
  const showExample = () => {
    const min = EXAMPLE.picks.reduce((a, id) => a + serviceById(id).min, 0)
    let at: [number, number] | null = null
    for (let i = 0; days && i < days.length && !at; i++) {
      if (days[i].closed) continue
      const b = busyBlocks(EXAMPLE.stylist, days[i].key)
      const t = STARTS.find((x) => x >= 11 * 60 && slotState(x, min, b) === 'free')
      if (t != null) at = [i, t]
    }
    setPicked(EXAMPLE.picks)
    setStylistId(EXAMPLE.stylist)
    if (at) setDayIdx(at[0])
    setSlot(at ? at[1] : null)
    setWhy(null)
    setExample(true)
  }

  const goTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  /* ───────── ribbon ───────── */
  useEffect(() => {
    if (!quality || !canvasRef.current) return
    const dpr = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : quality === 'mid' ? 1.5 : 1)
    const engine = new Ribbon(canvasRef.current, {
      dpr,
      sway: !reduced && quality !== 'low',
      animate: !reduced,
      swayEvery: 2,
    })
    engineRef.current = engine
    setEngineNo((n) => n + 1)
    return () => {
      engine.destroy()
      engineRef.current = null
    }
  }, [quality, reduced])

  const measure = useCallback(() => {
    const engine = engineRef.current
    const board = boardRef.current
    if (!engine || !board || !band1Ref.current || !band2Ref.current || !tilesRef.current || !slotsRef.current) return
    const br = board.getBoundingClientRect()
    engine.resize(Math.round(br.width), Math.round(br.height))
    const vertical = getComputedStyle(board).getPropertyValue('--flow').trim() !== 'h'
    const at = (el: Element, fx: number, fy: number): Pt => {
      const r = el.getBoundingClientRect()
      return { x: r.left - br.left + r.width * fx, y: r.top - br.top + r.height * fy }
    }
    const unit = quality === 'high' ? 2.2 : quality === 'mid' ? 3.2 : 5.5
    const cap = quality === 'high' ? 260 : quality === 'mid' ? 170 : 90
    const sources: RibbonLayout['sources'] = []
    for (const id of picked) {
      const el = nodeRefs.current[id]
      if (!el) continue
      const p = at(el, 0.5, 0.5)
      sources.push({ id, x: p.x, y: p.y, n: Math.max(5, Math.round(serviceById(id).min / unit)) })
    }
    const sum = sources.reduce((a, x) => a + x.n, 0)
    if (sum > cap) for (const x of sources) x.n = Math.max(5, Math.round((x.n * cap) / sum))
    const tile = stylistId ? tileRefs.current[stylistId] : null
    const slotEl = slot != null ? slotRefs.current[slot] : null
    const b1 = band1Ref.current.getBoundingClientRect()
    const b2 = band2Ref.current.getBoundingClientRect()
    const tr = tilesRef.current.getBoundingClientRect()
    const sr = slotsRef.current.getBoundingClientRect()
    let layout: RibbonLayout
    if (vertical) {
      const nodeX = br.width * 0.8
      const a = tile ? at(tile, 0.5, 0) : null
      const b = tile ? at(tile, 0.5, 1) : null
      const z = slotEl ? at(slotEl, 0.5, 0) : null
      layout = {
        vertical: true,
        sources,
        trunk: { x: nodeX, y: b1.top - br.top + 4 },
        stylist: a && b ? { a: { x: a.x, y: a.y + 4 }, b: { x: b.x, y: b.y - 4 } } : null,
        tail1: { x: br.width * 0.42, y: b1.bottom - br.top - 6 },
        slot: z ? { x: z.x, y: z.y + 4 } : null,
        tail2: { x: b ? b.x + (br.width * 0.5 - b.x) * 0.4 : br.width * 0.5, y: b2.bottom - br.top - 2 },
        slotSpread: slotEl ? slotEl.getBoundingClientRect().width * 0.5 : 20,
      }
    } else {
      const midY = sources.length ? sources.reduce((q, x) => q + x.y, 0) / sources.length : 120
      const tilesMid = tr.top - br.top + tr.height * 0.5
      const slotsMid = sr.top - br.top + sr.height * 0.5
      const a = tile ? at(tile, 0, 0.5) : null
      const b = tile ? at(tile, 1, 0.5) : null
      const z = slotEl ? at(slotEl, 0, 0.5) : null
      layout = {
        vertical: false,
        sources,
        trunk: null,
        stylist: a && b ? { a: { x: a.x + 4, y: a.y }, b: { x: b.x - 4, y: b.y } } : null,
        tail1: { x: tr.left - br.left - 20, y: midY * 0.45 + tilesMid * 0.55 },
        slot: z ? { x: z.x + 4, y: z.y } : null,
        tail2: { x: sr.left - br.left - 20, y: b ? b.y * 0.55 + slotsMid * 0.45 : slotsMid },
        slotSpread: slotEl ? slotEl.getBoundingClientRect().height * 0.6 : 20,
      }
    }
    engine.set(layout)
  }, [picked, stylistId, slot, quality])

  const measureRef = useRef(measure)
  measureRef.current = measure

  useEffect(() => {
    measure()
  }, [measure, days, dayIdx, why, engineNo])

  useEffect(() => {
    const board = boardRef.current
    if (!board) return
    const ro = new ResizeObserver(() => measureRef.current())
    ro.observe(board)
    document.fonts?.ready.then(() => measureRef.current()).catch(() => {})
    // who and when are sticky on wide screens: when they move against the board, the ribbon follows
    let raf = 0
    let seen = -1
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const tiles = tilesRef.current
        if (!tiles) return
        const y = Math.round(tiles.getBoundingClientRect().top - board.getBoundingClientRect().top)
        if (y === seen) return
        seen = y
        measureRef.current()
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => setBarOn(e.isIntersecting),
      { rootMargin: '0px 0px -35% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /* ───────── words ───────── */
  let whoLine: string
  if (why) whoLine = why
  else if (picked.length === 0) whoLine = stylist ? `${stylist.name} it is. Now add what you want done.` : 'Five people. Pick a favourite, or start with the services.'
  else if (eligible.length === 0) {
    const drop = picked.find((id) => stylists.some((st) => picked.filter((x) => x !== id).every((x) => st.does.includes(x))))
    whoLine = drop
      ? `No one person does all of these. Take off ${serviceById(drop).name} and the rest fits one chair.`
      : 'No one person does all of these. Split them into two visits.'
  } else if (stylist) whoLine = `${stylist.name} — ${stylist.role.toLowerCase()}. Tap again to let go.`
  else whoLine = `${eligible.length} of ${stylists.length} can do everything on your list.`

  let whenLine: string
  if (picked.length === 0) whenLine = 'Days fill in once we know how long you need.'
  else if (!stylist) whenLine = 'Choose who first. The diary below is theirs.'
  else if (day?.closed) whenLine = 'We are closed on Tuesdays. Try another day.'
  else if (freeCount === 0) whenLine = `${stylist.name} has nothing long enough on ${day?.label}. Try another day.`
  else if (slot != null) whenLine = `${fmtTime(slot)} to ${fmtTime(slot + totalMin)} with ${stylist.name}.`
  else whenLine = `${stylist.name}’s diary: ${freeCount} starts fit your ${fmtDuration(totalMin)}.`

  const complete = picked.length > 0 && stylist != null && slot != null && day != null
  const cta =
    picked.length === 0
      ? { label: 'Add a service', run: () => goTo('what') }
      : !stylist
        ? { label: 'Choose who', run: () => goTo('who') }
        : slot == null
          ? { label: 'Choose a time', run: () => goTo('when') }
          : { label: 'Review booking', run: () => setReviewOpen(true) }
  const sub = [
    `${example ? 'Example: ' : ''}${picked.length} ${picked.length === 1 ? 'service' : 'services'}`,
    stylist ? stylist.name : null,
    slot != null && day ? `${day.label}, ${fmtTime(slot)}` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <>
    <div className={s.wrap} ref={wrapRef}>
      <header className={s.lead}>
        <h2>Build your sitting.</h2>
        <div className={s.leadSide}>
          <p>Tap what you want done. The ribbon gathers it into one appointment, with one person, and keeps count.</p>
          <button type="button" className={s.example} onClick={() => (picked.length ? reset() : showExample())}>
            {picked.length ? 'Clear and start again' : 'Show me an example'}
          </button>
        </div>
      </header>
      <div className={s.board} ref={boardRef}>
        <canvas className={s.canvas} ref={canvasRef} aria-hidden="true" />

        <section className={s.col} id="what" aria-labelledby="what-h">
          <div className={s.head}>
            <h3 id="what-h">What</h3>
            <p aria-live="polite">
              <span>{example ? 'This is only an example. Change anything, or clear it.' : 'Add as many as you like.'}</span>
            </p>
          </div>
          {groups.map((g) => (
            <div key={g.id} className={s.group} role="group" aria-labelledby={`g-${g.id}`}>
              <h4 id={`g-${g.id}`} className={s.groupName}>
                <span>{g.name}</span>
              </h4>
              {services
                .filter((x) => x.group === g.id)
                .map((sv) => {
                  const on = picked.includes(sv.id)
                  return (
                    <button key={sv.id} type="button" className={s.svc} aria-pressed={on} data-svc={sv.id} onClick={() => toggleService(sv.id)}>
                      <span className={s.svcName}>{sv.name}</span>
                      <span className={s.svcMin}>{fmtDuration(sv.min)}</span>
                      <span className={s.svcPrice}>{formatINR(sv.price)}</span>
                      <span
                        className={s.node}
                        ref={(el) => {
                          nodeRefs.current[sv.id] = el
                        }}
                      >
                        <svg viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                          <path className={s.plus} d="M7 2.5v9M2.5 7h9" />
                          <path className={s.tick} d="M3 7.4l2.7 2.6L11 4.4" />
                        </svg>
                      </span>
                    </button>
                  )
                })}
            </div>
          ))}
        </section>

        <section className={`${s.col} ${s.stay}`} id="who" aria-labelledby="who-h">
          <div className={s.head}>
            <h3 id="who-h">Who</h3>
            <p aria-live="polite" data-tone={why || eligible.length === 0 ? 'warn' : undefined}>
              <span>{whoLine}</span>
            </p>
          </div>
          <div className={s.band} ref={band1Ref} aria-hidden="true" />
          <div className={s.tiles} ref={tilesRef}>
            {stylists.map((st) => {
              const can = picked.every((id) => st.does.includes(id))
              return (
                <button
                  key={st.id}
                  type="button"
                  className={s.tile}
                  aria-pressed={stylistId === st.id}
                  aria-disabled={!can}
                  data-stylist={st.id}
                  ref={(el) => {
                    tileRefs.current[st.id] = el
                  }}
                  onClick={() => chooseStylist(st)}
                >
                  <Monogram stylist={st} />
                  <span className={s.tileText}>
                    <span className={s.tileName}>{st.name}</span>
                    <span className={s.tileRole}>{st.role}</span>
                    <span className={s.tileDoes}>{st.does.map((id) => serviceById(id).short).join(', ')}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className={`${s.col} ${s.stay}`} id="when" aria-labelledby="when-h">
          <div className={s.band2} ref={band2Ref} aria-hidden="true" />
          <div className={s.head}>
            <h3 id="when-h">When</h3>
            <p aria-live="polite">
              <span>{whenLine}</span>
            </p>
          </div>
          <div className={s.days} role="group" aria-label="Day">
            {(days ?? Array.from({ length: 6 }, () => null)).map((d, i) => (
              <button
                key={d ? d.key : i}
                type="button"
                className={s.day}
                aria-pressed={d != null && i === dayIdx}
                disabled={!d || d.closed}
                onClick={() => chooseDay(i)}
              >
                <span className={s.dayWk}>{d ? d.wk : '···'}</span>{' '}
                <span className={s.dayNum}>{d ? d.num : '–'}</span>{' '}
                <span className={s.say}>{d ? d.label.split(' ').pop() : ''}</span>
                {d?.closed ? <span className={s.dayShut}>shut</span> : null}
              </button>
            ))}
          </div>
          <div className={s.slots} ref={slotsRef} role="group" aria-label="Start time">
            {STARTS.map((t, i) => {
              const st = states[i]
              const covered = slot != null && t > slot && t < slot + totalMin
              return (
                <button
                  key={t}
                  type="button"
                  className={s.slot}
                  data-slot={t}
                  data-state={st}
                  data-covered={covered || undefined}
                  aria-pressed={slot === t}
                  disabled={st !== 'free'}
                  aria-label={`${fmtTime(t)}${st === 'busy' ? ', taken' : st === 'late' ? ', would run past closing' : ''}`}
                  ref={(el) => {
                    slotRefs.current[t] = el
                  }}
                  onClick={() => {
                    setSlot(slot === t ? null : t)
                    setExample(false)
                  }}
                >
                  {fmtTime(t).replace(' ', '\u00a0')}
                </button>
              )
            })}
          </div>
          <p className={s.legend}>
            <span>
              <i className={s.keyBusy} aria-hidden="true" /> taken
            </span>
            <span>
              <i className={s.keyLate} aria-hidden="true" /> would run past 8 pm
            </span>
            <span>
              <i className={s.keyCover} aria-hidden="true" /> your time in the chair
            </span>
          </p>
          <div className={s.plan} data-empty={picked.length === 0 || undefined}>
            <h4>{example ? 'How it would run (an example)' : 'How it will run'}</h4>
            {picked.length ? (
              <ol>
                {picked.map((id, i) => {
                  const before = picked.slice(0, i).reduce((a, x) => a + serviceById(x).min, 0)
                  return (
                    <li key={id}>
                      <span className={s.planAt}>{slot != null ? fmtTime(slot + before) : i === 0 ? 'First' : 'Then'}</span>
                      <span>{serviceById(id).name}</span>
                      <span className={s.planMin}>{fmtDuration(serviceById(id).min)}</span>
                    </li>
                  )
                })}
                <li className={s.planEnd}>
                  <span className={s.planAt}>{slot != null ? fmtTime(slot + totalMin) : 'Done'}</span>
                  <span>{slot != null ? 'All done' : `in ${fmtDuration(totalMin)}`}</span>
                  <span className={s.planMin}>{formatINR(totalPrice)}</span>
                </li>
              </ol>
            ) : (
              <p>Services land here in the order we do them.</p>
            )}
          </div>
        </section>
      </div>

      </div>

      <section className={s.sitting} aria-labelledby="sit-h">
        <div className={s.sitIn}>
          <h2 id="sit-h" className={s.sitLabel}>
            Your sitting
          </h2>
          {picked.length ? (
            <p className={s.bigRow}>
              <span className={s.big}>{fmtDuration(shownMin)}</span>
              <span className={`${s.big} ${s.bigPrice}`}>{formatINR(shownPrice)}</span>
            </p>
          ) : (
            <p className={s.bigRow}>
              <span className={s.big}>The chair</span> <span className={`${s.big} ${s.bigPrice}`}>is free.</span>
            </p>
          )}
          <p className={s.sitLine}>
            {example ? 'Example: ' : ''}
            {picked.length ? picked.map((id) => serviceById(id).name).join(' + ') : 'Your time and your total land here as you add services.'}
            {picked.length && stylist ? `, with ${stylist.name}` : ''}
            {slot != null && day ? `, ${day.label} at ${fmtTime(slot)}` : ''}
            {picked.length ? '.' : ''}
          </p>
          <button type="button" className={s.sitCta} data-review={complete || undefined} onClick={cta.run}>
            {cta.label}
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d={complete ? 'M3 8h10M9 4l4 4-4 4' : 'M8 13V3M4 7l4-4 4 4'} />
            </svg>
          </button>
        </div>
      </section>

      <div className={s.bar} role="region" aria-label="Your booking so far" data-on={barOn || undefined} inert={!barOn}>
        <div className={s.barIn}>
          <div className={s.sum}>
            {picked.length ? (
              <p className={s.sumMain}>
                <span>{fmtDuration(shownMin)}</span>
                <span className={s.sumPrice}>{formatINR(shownPrice)}</span>
              </p>
            ) : (
              <p className={s.sumMain}>
                <span>Nothing yet</span>
              </p>
            )}
            <p className={s.sumSub}>{picked.length ? sub : 'Tap a service to start the ribbon.'}</p>
          </div>
          <button type="button" className={s.cta} data-ready={complete || undefined} onClick={cta.run}>
            {complete ? 'Review' : cta.label}
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d={complete ? 'M3 8h10M9 4l4 4-4 4' : 'M8 3v10M4 9l4 4 4-4'} />
            </svg>
          </button>
        </div>
      </div>

      <Review
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        onRestart={() => {
          reset()
          setReviewOpen(false)
          goTo('what')
        }}
        picked={picked}
        stylist={stylist}
        dayLabel={day?.label ?? ''}
        slot={slot}
        totalMin={totalMin}
        totalPrice={totalPrice}
      />
    </>
  )
}
