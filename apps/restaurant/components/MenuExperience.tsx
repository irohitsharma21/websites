'use client'
// The menu is the hero. The dish you are on decides what is laid on the table beside it.
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Picture, srcSet, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import imagesJson from '@/content/images.json'
import { ALLERGENS, NO_FILTERS, SPICE_WORD, activeCount, allDishes, courses, matches, type Allergen, type Diet, type Dish, type Filters, type Spice } from '@/content/menu'
import { nowIST, statusLine } from '@/lib/time'
import s from './MenuExperience.module.css'

const images = imagesJson as unknown as Record<string, ImgEntry>
const frame = (k: string) => images[`table/${k}`]
const SIZES = '(min-width: 1000px) 52vw, 100vw'
const EASE = 'cubic-bezier(.2,.8,.2,1)'
const TAB: Record<string, string> = { sigri: 'Sigri', handi: 'Handi', dal: 'Dal', tandoor: 'Tandoor', dum: 'Dum', meetha: 'Meetha' }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

type Cover = 'none' | 'lift' | 'drop'
interface Req { key: string; cover: Cover }

function VegMark({ veg }: { veg: boolean }) {
  return (
    <svg className={s.vm} viewBox="0 0 16 16" width="16" height="16" role="img" aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}>
      <rect x="0.75" y="0.75" width="14.5" height="14.5" rx="1.5" fill="#f4ede0" stroke={veg ? '#2f9e4f' : '#a4472a'} strokeWidth="1.5" />
      {veg ? <circle cx="8" cy="8" r="3.4" fill="#2f9e4f" /> : <path d="M8 4.1 12 11.4H4z" fill="#a4472a" />}
    </svg>
  )
}
function Heat({ level }: { level: Spice }) {
  return (
    <span className={s.heat} role="img" aria-label={`${SPICE_WORD[level]} heat`}>
      {[1, 2, 3].map((i) => (
        <svg key={i} viewBox="0 0 10 14" width="9" height="13" aria-hidden="true" className={i <= level ? s.heatOn : s.heatOff}>
          <path d="M5 1C5.5 3.5 8.5 5 8.5 8.8A3.5 3.5 0 0 1 1.5 8.8C1.5 7 2.5 6 3.2 5.2 3.6 6.2 4.1 6.7 4.7 6.9 4.3 5 4.4 3 5 1Z" />
        </svg>
      ))}
    </span>
  )
}

/** The table: a fixed-camera picture that cross-fades between registered frames, and a brass cover that lifts. */
function useTable() {
  const layers = useRef<(HTMLImageElement | null)[]>([null, null])
  const coverEl = useRef<HTMLImageElement | null>(null)
  const shadeEl = useRef<HTMLDivElement | null>(null)
  const st = useRef({ front: -1, key: 'arrival', z: 2, busy: false, pending: null as Req | null, ext: 'webp' as 'avif' | 'webp' })

  useEffect(() => {
    const probe = new Image()
    probe.onload = () => { if (probe.width > 0) st.current.ext = 'avif' }
    probe.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A='
  }, [])

  const load = useCallback(async (el: HTMLImageElement, key: string) => {
    const f = frame(key)
    if (!f) return false
    el.sizes = SIZES
    el.srcset = srcSet(f, st.current.ext)
    el.src = `${f.src}-${f.widths[Math.min(1, f.widths.length - 1)]}.${st.current.ext}`
    try { await el.decode() } catch { /* shown when it arrives */ }
    return true
  }, [])

  const playCover = useCallback((kind: 'lift' | 'drop') => {
    const c = coverEl.current
    const sh = shadeEl.current
    if (!c || !sh) return 0
    c.getAnimations().forEach((a) => a.cancel())
    sh.getAnimations().forEach((a) => a.cancel())
    const up = { transform: 'translate(13%, -17%) scale(1.62)', opacity: 0 }
    const mid = { transform: 'translate(3%, -4.5%) scale(1.2)', opacity: 1, offset: 0.45 }
    const rest = { transform: 'translate(0, 0) scale(1)', opacity: 1 }
    if (kind === 'lift') {
      c.animate([rest, mid, up], { duration: 950, easing: EASE, fill: 'forwards' })
      sh.animate([{ opacity: 0.5, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.45)' }], { duration: 800, easing: EASE, fill: 'forwards' })
      return 0
    }
    c.animate([up, { ...mid, offset: 0.55 }, rest], { duration: 380, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' })
    sh.animate([{ opacity: 0, transform: 'scale(1.45)' }, { opacity: 0.5, transform: 'scale(1)' }], { duration: 380, easing: 'ease-in', fill: 'forwards' })
    return 380
  }, [])

  const pump = useCallback(async () => {
    const t = st.current
    if (t.busy) return
    const req = t.pending
    if (!req) return
    t.pending = null
    if (req.key === t.key) return
    t.busy = true
    const reduced = prefersReducedMotion()
    const dur = reduced ? 160 : 460
    try {
      if (req.key === 'arrival') {
        for (const el of layers.current) if (el) { el.style.transition = `opacity ${dur}ms ${EASE}`; el.style.opacity = '0' }
        coverEl.current?.getAnimations().forEach((a) => a.cancel())
        await sleep(dur)
        t.front = -1
        t.key = 'arrival'
      } else {
        const idx = t.front === 0 ? 1 : 0
        const el = layers.current[idx]
        if (el) {
          await load(el, req.key)
          if (!t.pending) {
            let wait = 0
            if (!reduced && req.cover === 'drop') wait = playCover('drop')
            if (wait) await sleep(wait)
            el.style.transition = 'none'
            el.style.opacity = '0'
            el.style.zIndex = String(++t.z)
            void el.offsetWidth
            const d = req.cover === 'drop' ? 200 : dur
            el.style.transition = `opacity ${d}ms ${EASE}`
            el.style.opacity = '1'
            if (!reduced && req.cover !== 'none') {
              if (req.cover === 'drop') await sleep(120)
              playCover('lift')
            }
            await sleep(req.cover === 'none' ? Math.min(d, 300) : d)
            const old = layers.current[1 - idx]
            if (old && t.front !== -1) { window.setTimeout(() => { if (st.current.front === idx) { old.style.transition = 'none'; old.style.opacity = '0' } }, d) }
            t.front = idx
            t.key = req.key
          }
        }
      }
    } finally {
      t.busy = false
      if (t.pending) void pump()
    }
  }, [load, playCover])

  const show = useCallback((key: string, cover: Cover = 'none') => {
    st.current.pending = { key, cover }
    void pump()
  }, [pump])

  const warm = useCallback((keys: string[]) => {
    for (const k of keys) {
      const f = frame(k)
      if (!f) continue
      const im = new Image()
      im.sizes = SIZES
      im.srcset = srcSet(f, st.current.ext)
    }
  }, [])

  return useMemo(() => ({ layers, coverEl, shadeEl, show, warm }), [show, warm])
}

export function MenuExperience() {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [status, setStatus] = useState<{ open: boolean; text: string } | null>(null)
  const table = useTable()
  const listRef = useRef<HTMLDivElement | null>(null)
  const toolsRef = useRef<HTMLDivElement | null>(null)
  const tabsRef = useRef<HTMLDivElement | null>(null)
  const mode = useRef<'scroll' | 'pointer' | 'key'>('scroll')
  const pointer = useRef({ x: -1, y: -1 })
  const last = useRef({ id: null as string | null, course: '', at: 0, revealed: false })

  const shown = useMemo(() => courses.map((c) => ({ ...c, dishes: c.dishes.filter((d) => matches(d, filters)) })).filter((c) => c.dishes.length), [filters])
  const flat = useMemo(() => shown.flatMap((c) => c.dishes.map((d) => ({ d, course: c.id }))), [shown])
  const flatRef = useRef(flat)
  flatRef.current = flat
  const total = allDishes.length
  const count = flat.length
  const nActive = activeCount(filters)
  const active = activeId ? flat.find((x) => x.d.id === activeId) ?? null : null

  useEffect(() => { setStatus(statusLine(nowIST())) }, [])

  const activate = useCallback((id: string | null) => {
    const L = last.current
    if (id === L.id) return
    const item = id ? flatRef.current.find((x) => x.d.id === id) : null
    if (!item) {
      L.id = null
      setActiveId(null)
      table.show('arrival')
      return
    }
    const now = performance.now()
    const first = !L.revealed
    const newCourse = L.course !== '' && L.course !== item.course
    const calm = now - L.at > 650
    table.show(item.d.frame, first ? 'lift' : newCourse && calm ? 'drop' : 'none')
    L.id = id
    L.course = item.course
    L.at = now
    L.revealed = true
    setActiveId(id)
    const i = flatRef.current.findIndex((x) => x.d.id === id)
    table.warm(flatRef.current.slice(i + 1, i + 3).map((x) => x.d.frame))
  }, [table])

  // which dish sits on the reading line (or under the mouse)
  const pick = useCallback(() => {
    const list = listRef.current
    if (!list) return
    if (mode.current === 'key') {
      if (list.contains(document.activeElement)) return
      mode.current = 'scroll'
    }
    const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-dish]'))
    if (!rows.length) return
    const lr = list.getBoundingClientRect()
    if (lr.bottom < 80 || lr.top > window.innerHeight) return
    if (mode.current === 'pointer' && pointer.current.x >= 0) {
      const el = document.elementFromPoint(pointer.current.x, pointer.current.y)?.closest<HTMLElement>('[data-dish]')
      if (el) { activate(el.dataset.dish!); return }
    }
    const tb = toolsRef.current?.getBoundingClientRect().bottom ?? 0
    const wide = window.matchMedia('(min-width: 1000px)').matches
    const y = wide ? window.innerHeight * 0.44 : tb + (window.innerHeight - tb) * 0.3
    let best: HTMLElement | null = null
    let bestD = Infinity
    for (const r of rows) {
      const b = r.getBoundingClientRect()
      const d = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0
      if (d < bestD) { bestD = d; best = r }
    }
    if (best) activate(best.dataset.dish!)
  }, [activate])

  useEffect(() => {
    let raf = 0
    let started = false
    const onScroll = () => {
      if (!started) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(pick)
    }
    const begin = () => { if (!started) { started = true; pick() } }
    const wake = () => { if (mode.current === 'key') mode.current = 'scroll'; begin() }
    const timer = window.setTimeout(begin, prefersReducedMotion() ? 300 : 1500)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', wake, { passive: true })
    window.addEventListener('touchmove', wake, { passive: true })
    window.addEventListener('resize', onScroll)
    table.warm(['galouti'])
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', wake)
      window.removeEventListener('touchmove', wake)
      window.removeEventListener('resize', onScroll)
    }
  }, [pick, table])

  // after a filter change: keep the dish if it survived, otherwise take the reading line again
  useEffect(() => {
    if (!last.current.revealed) return
    if (!flat.length) { activate(null); return }
    if (!flat.some((x) => x.d.id === last.current.id)) {
      const m = mode.current
      mode.current = 'scroll'
      last.current.id = null
      requestAnimationFrame(() => { pick(); if (!last.current.id) activate(flatRef.current[0]?.d.id ?? null); mode.current = m === 'key' ? 'scroll' : m })
    }
  }, [flat, activate, pick])

  // keep the course tab in view on narrow screens
  const activeCourse = active?.course ?? shown[0]?.id ?? ''
  useEffect(() => {
    const strip = tabsRef.current
    const tab = strip?.querySelector<HTMLElement>(`[data-tab="${activeCourse}"]`)
    if (strip && tab) strip.scrollTo({ left: tab.offsetLeft - 16, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [activeCourse])

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End']
    if (!keys.includes(e.key)) return
    const i = flat.findIndex((x) => x.d.id === activeId)
    const n = e.key === 'ArrowDown' ? Math.min(flat.length - 1, i + 1) : e.key === 'ArrowUp' ? Math.max(0, i - 1) : e.key === 'Home' ? 0 : flat.length - 1
    const next = flat[n]
    if (!next) return
    e.preventDefault()
    mode.current = 'key'
    activate(next.d.id)
    const btn = listRef.current?.querySelector<HTMLElement>(`[data-dish="${next.d.id}"] button`)
    btn?.focus({ preventScroll: true })
    const row = btn?.closest<HTMLElement>('[data-dish]')
    if (row) {
      const tb = toolsRef.current?.getBoundingClientRect().bottom ?? 0
      const wide = window.matchMedia('(min-width: 1000px)').matches
      const y = wide ? window.innerHeight * 0.4 : tb + 40
      window.scrollTo({ top: window.scrollY + row.getBoundingClientRect().top - y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    }
  }

  const setDiet = (diet: Diet) => setFilters((f) => ({ ...f, diet }))
  const setSpice = (maxSpice: Spice) => setFilters((f) => ({ ...f, maxSpice }))
  const toggle = (a: Allergen) => setFilters((f) => ({ ...f, without: f.without.includes(a) ? f.without.filter((x) => x !== a) : [...f.without, a] }))
  const clear = () => setFilters(NO_FILTERS)

  const arrival = frame('arrival')
  const cover = frame('cover')
  const caption = active ? active.d : null
  const tabFocusId = activeId ?? flat[0]?.d.id

  return (
    <section className={s.wrap} id="menu" aria-label="Menu">
      <div className={s.intro}>
        <h2 className={s.h1}>Every dish gets its own table.</h2>
        <p className={s.lede}>
          Twenty-eight dishes. Move through them and the table beside you is laid for the one you are on.
        </p>
        <p className={s.status} aria-live="off">
          <span className={status?.open ? s.dotOn : s.dot} aria-hidden="true" />
          <span>{status ? status.text : 'Dinner Tuesday to Sunday from 7:00 pm'}</span>
          <span className={s.where}>Sunder Nagar Market, New Delhi</span>
        </p>
      </div>

      <figure className={s.table}>
        <div className={s.stage}>
          {arrival && <Picture img={arrival} alt="The table before service: a hammered brass cover on a thali, a folded napkin, brass cutlery, a lit diya and a tumbler of water on a peacock-green cloth" sizes={SIZES} priority className={s.base} placeholder="none" />}
          {[0, 1].map((i) => (
            <img key={i} ref={(el) => { table.layers.current[i] = el }} className={s.layer} alt="" aria-hidden="true" width={arrival?.w} height={arrival?.h} decoding="async" />
          ))}
          <div ref={table.shadeEl} className={s.shade} aria-hidden="true" />
          {cover && <img ref={table.coverEl} className={s.cover} alt="" aria-hidden="true" width={cover.w} height={cover.h} loading="lazy" decoding="async" sizes={SIZES} srcSet={srcSet(cover, 'webp')} src={`${cover.src}-${cover.widths[0]}.webp`} />}
        </div>
        <figcaption className={s.caption}>
          {caption ? (
            <>
              <span className={s.capFor}>Laid for <strong>{caption.name}</strong></span>
              <span className={s.capWhat}>{caption.laid}</span>
            </>
          ) : (
            <>
              <span className={s.capFor}>{count ? 'The table before service' : 'Nothing to uncover yet'}</span>
              <span className={s.capWhat}>{count ? 'A brass cover waits on the thali. Pick a dish and it lifts.' : 'Clear a filter and the cover lifts again.'}</span>
            </>
          )}
        </figcaption>
      </figure>

      <div className={s.tools} ref={toolsRef}>
        <div className={s.toolRow}>
          <div className={s.tabs} ref={tabsRef} role="navigation" aria-label="Courses">
            {courses.map((c) => {
              const has = shown.some((x) => x.id === c.id)
              return has ? (
                <a key={c.id} href={`#${c.id}`} data-tab={c.id} className={c.id === activeCourse ? s.tabOn : s.tab} aria-current={c.id === activeCourse ? 'true' : undefined}>{TAB[c.id] ?? c.title}</a>
              ) : (
                <span key={c.id} className={s.tabOff} aria-hidden="true">{TAB[c.id] ?? c.title}</span>
              )
            })}
          </div>
          <button type="button" className={nActive ? s.filterOn : s.filterBtn} aria-expanded={open} aria-controls="filters" onClick={() => setOpen((o) => !o)}>
            <svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true"><path d="M1 3h9M14 3h3M1 11h3M8 11h9" stroke="currentColor" strokeWidth="1.5" fill="none" /><circle cx="12" cy="3" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="6" cy="11" r="2" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
            <span>Filter</span>
            {nActive > 0 && <span className={s.badge}>{nActive}</span>}
          </button>
        </div>
        <div id="filters" className={s.panel} hidden={!open} onKeyDown={(e) => { if (e.key === 'Escape') { setOpen(false); toolsRef.current?.querySelector<HTMLElement>('button[aria-controls="filters"]')?.focus() } }}>
          <fieldset className={s.group}>
            <legend>Diet</legend>
            <div className={s.opts}>
              {([['all', 'Everything'], ['veg', 'Vegetarian'], ['jain', 'Jain'], ['nonveg', 'Non-veg']] as [Diet, string][]).map(([v, label]) => (
                <label key={v} className={s.opt}>
                  <input type="radio" name="diet" value={v} checked={filters.diet === v} onChange={() => setDiet(v)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className={s.group}>
            <legend>Heat</legend>
            <div className={s.opts}>
              {([[3, 'Any'], [2, 'Up to medium'], [1, 'Mild only']] as [Spice, string][]).map(([v, label]) => (
                <label key={v} className={s.opt}>
                  <input type="radio" name="spice" value={v} checked={filters.maxSpice === v} onChange={() => setSpice(v)} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className={s.group}>
            <legend>Leave out</legend>
            <div className={s.opts}>
              {ALLERGENS.map((a) => (
                <label key={a.id} className={s.opt}>
                  <input type="checkbox" name="without" value={a.id} checked={filters.without.includes(a.id)} onChange={() => toggle(a.id)} />
                  <span>{a.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className={s.panelFoot}>
            <p className="tnum" role="status">{count} of {total} dishes</p>
            <button type="button" className={s.textBtn} onClick={clear} disabled={!nActive}>Clear filters</button>
            <button type="button" className={`btn ${s.done}`} onClick={() => setOpen(false)}>Show {count === total ? 'the menu' : `${count} ${count === 1 ? 'dish' : 'dishes'}`}</button>
          </div>
        </div>
      </div>

      <div className={s.list} ref={listRef} onKeyDown={onKey}
        onPointerMove={(e) => { if (e.pointerType === 'mouse') { mode.current = 'pointer'; pointer.current = { x: e.clientX, y: e.clientY } } }}
        onPointerLeave={() => { if (mode.current === 'pointer') mode.current = 'scroll'; pointer.current = { x: -1, y: -1 } }}>
        {nActive > 0 && count > 0 && (
          <p className={s.note} role="status">
            Showing {count} of {total} dishes. <button type="button" className={s.textBtn} onClick={clear}>Clear filters</button>
          </p>
        )}
        {count === 0 && (
          <div className={s.empty}>
            <h2>Nothing on tonight’s menu fits all of that.</h2>
            <p>Try leaving one filter off. The kitchen can usually adapt a dish, so tell us what you avoid when you book and we will cook around it.</p>
            <div className={s.emptyActs}>
              <button type="button" className="btn" onClick={clear}>Clear filters</button>
              <Link href="/book/" className="btn btn-line">Book and tell us</Link>
            </div>
          </div>
        )}
        {shown.map((c) => (
          <section key={c.id} id={c.id} className={s.course} aria-labelledby={`h-${c.id}`}>
            <header className={s.courseHead}>
              <h2 id={`h-${c.id}`}>
                {c.title} <span className={s.hi} lang="hi">{c.hindi}</span>
              </h2>
              <p>{c.line}</p>
            </header>
            <ul>
              {c.dishes.map((d: Dish) => {
                const on = d.id === activeId
                return (
                  <li key={d.id} data-dish={d.id} className={on ? s.dishOn : s.dish}
                    onPointerEnter={(e) => { if (e.pointerType === 'mouse') { mode.current = 'pointer'; pointer.current = { x: e.clientX, y: e.clientY }; activate(d.id) } }}
                    onClick={() => activate(d.id)}>
                    <span className={s.thumb} aria-hidden="true">
                      {frame(d.frame) && <img src={`${frame(d.frame).src}-480.webp`} alt="" loading="lazy" decoding="async" width={480} height={384} />}
                    </span>
                    <div className={s.body}>
                    <div className={s.top}>
                      <VegMark veg={d.veg} />
                      <h3>
                        <button type="button" tabIndex={d.id === tabFocusId ? 0 : -1} aria-pressed={on} aria-describedby={`d-${d.id}`}
                          onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) { mode.current = 'key'; activate(d.id) } }}>
                          {d.name}
                        </button>
                      </h3>
                      <span className={`${s.price} tnum`}>{formatINR(d.price)}</span>
                    </div>
                    <p className={s.desc} id={`d-${d.id}`}>{d.desc}</p>
                    <p className={s.meta}>
                      <Heat level={d.spice} />
                      <span>{SPICE_WORD[d.spice]}</span>
                      {d.jain && <span className={s.tag}>{d.jain === true ? 'Jain' : 'Jain on request'}</span>}
                      <span className={s.has}>{d.allergens.length ? `Contains ${d.allergens.join(', ')}` : 'No listed allergens'}</span>
                      {d.note && <span className={s.season}>{d.note}</span>}
                    </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        <p className={s.foot}>
          Prices are in rupees; 5% GST is added to the bill and there is no service charge. We cook with ghee, butter, mustard oil and nuts in one kitchen, so tell us about any allergy.{' '}
          <Link href="/menu/">Open the menu on one page to print</Link>.
        </p>
      </div>
    </section>
  )
}
