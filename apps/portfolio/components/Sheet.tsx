'use client'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { flushSync } from 'react-dom'
import { frames as ALL, series as SERIES, srcSet, type Frame, type SeriesId } from '../content/frames'
import { EASE, fitBox, reducedMotion } from '../lib/fit'
import Viewer, { type ViewerApi } from './Viewer'
import s from './Sheet.module.css'

type Filter = 'all' | SeriesId
const listFor = (a: Filter) => (a === 'all' ? ALL : ALL.filter((f) => f.series === a))
const isSeries = (v: string | null): v is SeriesId => !!v && SERIES.some((x) => x.id === v)
const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect

const options: { id: Filter; name: string; count: number }[] = [
  { id: 'all', name: 'All', count: ALL.length },
  ...SERIES.map((x) => ({ id: x.id as Filter, name: x.name, count: ALL.filter((f) => f.series === x.id).length })),
]

/** A grease-pencil box around a select. Drawn to the frame's own proportions so the wax keeps its weight. */
function Mark({ ar, seed, order }: { ar: number; seed: number; order: number }) {
  const W = Math.round(100 * ar)
  const H = 100
  const j = (k: number) => Number((Math.sin(seed * 12.9898 + k * 78.233) * 2.2).toFixed(1))
  const d =
    `M ${5 + j(1)} ${8 + j(2)} C ${W * 0.3} ${3 + j(3)}, ${W * 0.7} ${6 + j(4)}, ${W - 4 + j(5)} ${4 + j(6)} ` +
    `C ${W - 1 + j(7)} ${H * 0.3}, ${W - 5 + j(8)} ${H * 0.7}, ${W - 3 + j(9)} ${H - 5 + j(10)} ` +
    `C ${W * 0.7} ${H - 1 + j(11)}, ${W * 0.3} ${H - 6 + j(12)}, ${5 + j(13)} ${H - 3 + j(14)} ` +
    `C ${1 + j(15)} ${H * 0.7}, ${5 + j(16)} ${H * 0.3}, ${3 + j(17)} ${4 + j(18)} L ${14 + j(19)} 2.5`
  return (
    <svg className={s.mark} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" style={{ '--o': order } as CSSProperties}>
      <path d={d} pathLength={1} />
    </svg>
  )
}

export default function Sheet() {
  const [active, setActive] = useState<Filter>('all')
  const [viewer, setViewer] = useState<{ index: number; animate: boolean } | null>(null)
  const [rove, setRove] = useState(0)
  const [ring, setRing] = useState<{ left: number; top: number; width: number; height: number } | null>(null)
  const [ringMoves, setRingMoves] = useState(false)
  const els = useRef(new Map<string, HTMLAnchorElement>())
  const btns = useRef(new Map<Filter, HTMLButtonElement>())
  const bar = useRef<HTMLDivElement>(null)
  const api = useRef<ViewerApi | null>(null)
  const pushed = useRef(false)
  const busy = useRef(false)
  const extRef = useRef<'avif' | 'webp' | null>(null)
  const warmed = useRef(new Map<string, HTMLImageElement>())
  const viewerRef = useRef(viewer)
  viewerRef.current = viewer
  const activeRef = useRef(active)
  activeRef.current = active

  const visible = useMemo(() => listFor(active), [active])
  const openId = viewer ? visible[viewer.index]?.id ?? null : null
  const blurb = active === 'all' ? null : SERIES.find((x) => x.id === active)!

  /** Where a picture was opened from when that was not the wall: a tile in a series run. It goes back there. */
  const origin = useRef<{ id: string; el: HTMLImageElement } | null>(null)
  const sheetEl = useRef<HTMLDivElement>(null)
  const prox = useRef({ raf: 0, x: 0, y: 0 })
  const thumbOf = useCallback((id: string) => {
    const o = origin.current
    if (o && o.id === id && o.el.isConnected) return o.el
    return els.current.get(id)?.querySelector('img') ?? null
  }, [])
  const ext = useCallback((): 'avif' | 'webp' => {
    if (extRef.current) return extRef.current
    for (const el of els.current.values()) {
      const src = el.querySelector('img')?.currentSrc
      if (src) return (extRef.current = /\.avif(\?|$)/.test(src) ? 'avif' : 'webp')
    }
    return 'webp'
  }, [])

  /** Fetch and decode the full-screen file before the move starts, so nothing pops in afterwards. */
  const warm = useCallback(
    (f: Frame) => {
      if (warmed.current.has(f.id)) return
      const box = fitBox(f.w / f.h, document.documentElement.clientWidth, window.innerHeight)
      const im = new Image()
      im.decoding = 'async'
      im.sizes = `${Math.ceil(box.w)}px`
      im.srcset = srcSet(f, ext())
      im.src = `${f.src}-1080.${ext()}`
      im.decode?.().catch(() => {})
      warmed.current.set(f.id, im)
    },
    [ext],
  )

  const urlFor = (a: Filter, f?: string | null) => {
    const p = new URLSearchParams()
    if (a !== 'all') p.set('series', a)
    if (f) p.set('f', f)
    const q = p.toString()
    return window.location.pathname + (q ? `?${q}` : '')
  }

  const open = useCallback(
    (id: string, from?: HTMLImageElement | null) => {
      if (viewerRef.current) return
      let list = listFor(activeRef.current)
      let index = list.findIndex((f) => f.id === id)
      if (index < 0) {
        flushSync(() => setActive('all'))
        activeRef.current = 'all'
        list = ALL
        index = list.findIndex((f) => f.id === id)
      }
      if (index < 0) return
      origin.current = from ? { id, el: from } : null
      warm(list[index])
      const rect = thumbOf(id)?.getBoundingClientRect()
      // the picture travels from where it is; if that is out of sight, the viewer fades in instead
      setViewer({ index, animate: !!rect && rect.bottom > 0 && rect.top < window.innerHeight })
      setRove(index)
      // Back closes the viewer; the page must not jump back to where it was scrolled when the picture was opened.
      try {
        window.history.scrollRestoration = 'manual'
      } catch {}
      window.history.pushState(null, '', urlFor(activeRef.current, id))
      pushed.current = true
    },
    [warm, thumbOf],
  )

  const onIndex = useCallback((index: number) => {
    const list = listFor(activeRef.current)
    setViewer({ index, animate: false })
    setRove(index)
    window.history.replaceState(null, '', urlFor(activeRef.current, list[index].id))
  }, [])

  const onClosed = useCallback(() => {
    const list = listFor(activeRef.current)
    const id = viewerRef.current ? list[viewerRef.current.index]?.id : null
    const o = origin.current
    origin.current = null
    setViewer(null)
    if (id)
      requestAnimationFrame(() => {
        const back = o && o.id === id ? o.el.closest<HTMLElement>('a, button') : els.current.get(id)
        back?.focus({ preventScroll: true })
      })
    window.setTimeout(() => {
      try {
        window.history.scrollRestoration = 'auto'
      } catch {}
    }, 400)
    if (pushed.current) {
      pushed.current = false
      window.history.back()
    } else if (new URLSearchParams(window.location.search).has('f')) {
      window.history.replaceState(null, '', urlFor(activeRef.current))
    }
  }, [])

  // Pictures elsewhere on the page (the first screen, the series runs) open in the same viewer.
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ id?: string; el?: HTMLImageElement | null }>).detail
      if (d?.id) open(d.id, d.el ?? null)
    }
    window.addEventListener('ira:open', on)
    return () => window.removeEventListener('ira:open', on)
  }, [open])

  // While a picture from a run is full screen, its tile is empty.
  useEffect(() => {
    const o = origin.current
    if (!o) return
    o.el.toggleAttribute('data-away', openId === o.id)
    return () => o.el.removeAttribute('data-away')
  }, [openId])

  // The wall answers the pointer: what is near it keeps its colour and comes forward, the rest steps back.
  const onProx = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return
    const p = prox.current
    p.x = e.clientX
    p.y = e.clientY
    if (p.raf) return
    p.raf = requestAnimationFrame(() => {
      p.raf = 0
      const box = sheetEl.current
      if (!box) return
      box.dataset.live = ''
      els.current.forEach((el) => {
        const r = el.getBoundingClientRect()
        const dx = Math.max(r.left - p.x, 0, p.x - r.right)
        const dy = Math.max(r.top - p.y, 0, p.y - r.bottom)
        el.style.setProperty('--p', Math.max(0, 1 - Math.hypot(dx, dy) / 240).toFixed(3))
      })
    })
  }
  const offProx = () => {
    cancelAnimationFrame(prox.current.raf)
    prox.current.raf = 0
    if (sheetEl.current) delete sheetEl.current.dataset.live
  }

  // Deep links: ?series=hands and ?f=hands-03, and the browser's Back button.
  useEffect(() => {
    const fromUrl = (first: boolean) => {
      const p = new URLSearchParams(window.location.search)
      const f = p.get('f')
      const sr = p.get('series')
      const frame = f ? ALL.find((x) => x.id === f) : undefined
      if (first) {
        let a: Filter = isSeries(sr) ? sr : 'all'
        if (frame && a !== 'all' && frame.series !== a) a = 'all'
        if (a !== activeRef.current) setActive(a)
        if (frame) {
          activeRef.current = a
          setViewer({ index: listFor(a).findIndex((x) => x.id === frame.id), animate: false })
          setRove(listFor(a).findIndex((x) => x.id === frame.id))
        }
        return
      }
      if (!frame && viewerRef.current) {
        pushed.current = false
        api.current?.close()
      } else if (frame && !viewerRef.current) {
        const index = listFor(activeRef.current).findIndex((x) => x.id === frame.id)
        if (index >= 0) setViewer({ index, animate: false })
      }
    }
    fromUrl(true)
    const pop = () => fromUrl(false)
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])

  // The wax ring that travels to the chosen series.
  useIsoLayout(() => {
    const place = () => {
      const b = btns.current.get(active)
      if (!b) return
      setRing({ left: b.offsetLeft - 4, top: b.offsetTop + 3, width: b.offsetWidth + 8, height: b.offsetHeight - 6 })
    }
    place()
    // the first placement is instant; after that the ring travels
    const t = window.setTimeout(() => setRingMoves(true), 600)
    const ro = new ResizeObserver(place)
    if (bar.current) ro.observe(bar.current)
    document.fonts?.ready.then(place).catch(() => {})
    return () => {
      ro.disconnect()
      window.clearTimeout(t)
    }
  }, [active])

  // The sheet always ends on a full strip: of the frame heights near the designed one, take the one whose last row is fullest.
  useIsoLayout(() => {
    const box = sheetEl.current
    if (!box) return
    const fill = () => {
      box.style.removeProperty('--h')
      const W = box.clientWidth
      const base = parseFloat(getComputedStyle(box).getPropertyValue('--h'))
      if (!W || !base) return
      const ars = listFor(active).map((f) => f.w / f.h)
      let best = base
      let score = -1
      let last = 0
      for (let k = -22; k <= 14; k++) {
        const t = base * (1 + k / 100)
        let row = 0
        for (const ar of ars) {
          const w = ar * t + 6
          row = row + w > W ? w : row + w
        }
        const s = Math.min(row / W, 0.94) - Math.abs(k) * 0.004
        if (s > score) [score, best, last] = [s, t, row / W]
      }
      box.style.setProperty('--h', `${best.toFixed(1)}px`)
      // more than half full: let the last frames grow to the edge instead of leaving blank film
      box.toggleAttribute('data-full', last > 0.5)
    }
    fill()
    let w = box.clientWidth
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === w) return
      w = box.clientWidth
      fill()
    })
    ro.observe(box)
    return () => ro.disconnect()
  }, [active])

  /** Filter: frames that leave fade out, the rest travel to their new places (FLIP), new ones print in. */
  const choose = async (next: Filter) => {
    if (next === active || busy.current) return
    const still = reducedMotion()
    const keep = new Set(listFor(next).map((f) => f.id))
    const first = new Map<string, DOMRect>()
    els.current.forEach((el, id) => first.set(id, el.getBoundingClientRect()))
    if (!still) {
      busy.current = true
      const leaving = [...els.current].filter(([id]) => !keep.has(id)).map(([, el]) => el)
      await Promise.all(
        leaving.map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards' }).finished),
      ).catch(() => {})
    }
    flushSync(() => {
      setActive(next)
      setRove(0)
    })
    window.history.replaceState(null, '', urlFor(next))
    if (still) return
    const vh = window.innerHeight
    const off = (r: DOMRect) => r.bottom < -240 || r.top > vh + 240
    let entering = 0
    els.current.forEach((el, id) => {
      const last = el.getBoundingClientRect()
      const f = first.get(id)
      if (f) {
        if (off(last) && off(f)) return
        const dx = f.left - last.left
        const dy = f.top - last.top
        const sx = f.width / last.width
        const sy = f.height / last.height
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01) return
        el.animate(
          [
            { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
            { transformOrigin: '0 0', transform: 'none' },
          ],
          { duration: 640, easing: EASE },
        )
      } else if (!off(last)) {
        el.animate(
          [
            { opacity: 0, transform: 'scale(0.94)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 480, delay: 120 + Math.min(entering++, 12) * 22, easing: EASE, fill: 'backwards' },
        )
      }
    })
    busy.current = false
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const t = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-id]')
    if (!t) return
    const ids = visible.map((f) => f.id)
    const i = ids.indexOf(t.dataset.id!)
    let n = i
    if (e.key === 'ArrowRight') n = i + 1
    else if (e.key === 'ArrowLeft') n = i - 1
    else if (e.key === 'Home') n = 0
    else if (e.key === 'End') n = ids.length - 1
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const dir = e.key === 'ArrowDown' ? 1 : -1
      const me = t.getBoundingClientRect()
      const cx = me.left + me.width / 2
      let best = -1
      let bestRow = Infinity
      let bestX = Infinity
      ids.forEach((id, k) => {
        const r = els.current.get(id)?.getBoundingClientRect()
        if (!r) return
        const dy = (r.top - me.top) * dir
        if (dy < 8) return
        const dxx = Math.abs(r.left + r.width / 2 - cx)
        if (dy < bestRow - 8 || (Math.abs(dy - bestRow) <= 8 && dxx < bestX)) {
          bestRow = dy
          bestX = dxx
          best = k
        }
      })
      if (best >= 0) n = best
    } else if (e.key === ' ') {
      e.preventDefault()
      open(ids[i])
      return
    } else return
    e.preventDefault()
    n = Math.max(0, Math.min(ids.length - 1, n))
    if (n !== i) {
      setRove(n)
      els.current.get(ids[n])?.focus()
    }
  }

  let picks = 0
  return (
    <section className={s.wrap} aria-labelledby="wall-h" id="sheet">
      <h2 className={s.h2} id="wall-h">
        The whole sheet
      </h2>
      <div className={s.controls}>
        <div className={s.filters} role="group" aria-label="Show a series" ref={bar} data-ringed={ring ? '' : undefined}>
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              className={s.filter}
              aria-pressed={active === o.id}
              onClick={() => choose(o.id)}
              ref={(el) => {
                if (el) btns.current.set(o.id, el)
                else btns.current.delete(o.id)
              }}
            >
              {o.name}
              <sup aria-hidden="true">{o.count}</sup>
              <span className="vh">, {o.count} frames</span>
            </button>
          ))}
          <svg
            className={s.ring}
            data-moves={ringMoves ? '' : undefined}
            viewBox="0 0 100 40"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={ring ? { left: ring.left, top: ring.top, width: ring.width, height: ring.height, opacity: 1 } : undefined}
          >
            <path d="M 9 23 C 6 9, 29 3, 52 3 C 78 3, 97 9, 96 21 C 95 33, 71 38, 46 37 C 22 36, 3 32, 5 19 C 6 11, 17 6, 31 4" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
        <p className={s.blurb} key={active} aria-live="polite">
          {blurb ? (
            <>
              <strong>
                {blurb.name}, {blurb.years}.
              </strong>{' '}
              {blurb.blurb}
            </>
          ) : (
            <>
              <strong>{ALL.length} frames, nothing cropped.</strong> The white boxes are her selects. Open one, then use the arrow keys or swipe.
            </>
          )}
        </p>
      </div>

      <div
        className={s.sheet}
        ref={sheetEl}
        role="group"
        aria-label={`${visible.length} frames. Arrow keys move between frames, Enter opens one.`}
        onKeyDown={onKey}
        onPointerMove={onProx}
        onPointerLeave={offProx}
      >
        {visible.map((f, i) => {
          const ar = f.w / f.h
          const sizes = ar > 1 ? '(max-width: 759px) 48vw, (max-width: 1199px) 27vw, (max-width: 1799px) 318px, 380px' : '(max-width: 759px) 22vw, (max-width: 1199px) 12vw, (max-width: 1799px) 142px, 170px'
          return (
            <a
              key={f.id}
              ref={(el) => {
                if (el) els.current.set(f.id, el)
                else els.current.delete(f.id)
              }}
              href={`/?f=${f.id}`}
              className={s.frame}
              style={{ '--ar': ar.toFixed(4) } as CSSProperties}
              data-id={f.id}
              data-cursor="Open"
              data-away={openId === f.id ? '' : undefined}
              tabIndex={i === rove ? 0 : -1}
              aria-label={`Frame ${f.n}, ${f.title}. Open full screen.`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
                e.preventDefault()
                open(f.id)
              }}
              onPointerEnter={() => warm(f)}
              onTouchStart={() => warm(f)}
              onFocus={() => {
                warm(f)
                if (rove !== i) setRove(i)
              }}
            >
              <picture className={s.pic}>
                <source type="image/avif" srcSet={srcSet(f, 'avif')} sizes={sizes} />
                <source type="image/webp" srcSet={srcSet(f, 'webp')} sizes={sizes} />
                <img
                  src={`${f.src}-640.webp`}
                  alt=""
                  width={f.w}
                  height={f.h}
                  loading={i < 8 ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={i < 2 ? 'high' : 'auto'}
                  style={{ backgroundColor: f.color }}
                  draggable={false}
                />
              </picture>
              <span className={s.num} data-n={f.n} aria-hidden="true" />
              <span className={s.numA} data-n={`${f.n}A`} aria-hidden="true" />
              {f.pick && <Mark ar={ar} seed={f.n} order={picks++} />}
            </a>
          )
        })}
        <span className={s.tail} aria-hidden="true" />
      </div>

      {viewer && visible[viewer.index] && (
        <Viewer list={visible} index={viewer.index} animateIn={viewer.animate} ext={ext()} thumbOf={thumbOf} onIndex={onIndex} onClosed={onClosed} api={api} />
      )}
    </section>
  )
}
