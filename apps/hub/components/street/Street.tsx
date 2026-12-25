'use client'
// The street at dusk: a poster you can walk. The strip of shopfronts is pinned and moves with the page scroll;
// the big line sits behind the rooftops. Without JavaScript, with reduced motion, or on a weak device it is a
// still band you can swipe sideways, every shop lit.
import Link from 'next/link'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react'
import type { ImgEntry } from '@rohit/kit/picture'
import { detectQuality } from '@rohit/kit/quality'
import { sendFilter } from '@/lib/filter'
import { IconArrow, IconBack, IconChat, IconDown, IconMail, IconOut, IconPhone } from '@/lib/icons'
import { ViewLink } from '@/components/view/ViewLink'
import { Logo } from '@/components/brand/Logo'
import s from './Street.module.css'

export interface Shop {
  slug: string
  name: string
  type: string
  pitch: string
  real: boolean
  /** the studio's own shop: leads to the About section and WhatsApp, not to a sample */
  own?: boolean
  url: string
  w: number
  off: ImgEntry
  on: ImgEntry
  spill?: ImgEntry
}
export interface StreetProps {
  shops: Shop[]
  capLeft?: ImgEntry
  capRight?: ImgEntry
  capW: number
  H: number
  base: number
  ground: number
  spillW: number
  sprites: { name: string; img: ImgEntry; w: number; x: number }[]
  /** the line, cut into four pieces: two rows on wide screens, four on a phone */
  line: [string, string, string, string]
  lede: string
  /** the studio's name, for the labels of the call and email buttons */
  brand: string
  contact: { wa: string; tel: string; mail: string }
  groups: { title: string; items: { slug: string; label: string }[] }[]
}

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
/** Where the "current shop" line stands: mid-screen for most of the walk. It starts on the first shop and ends on the
    last one, because on a wide screen the shops at both ends never pass the middle. */
const midAt = (g: { mid: number; midStart: number; midEnd: number }, prog: number) =>
  g.mid + (g.midStart - g.mid) * clamp(1 - prog / 0.25, 0, 1) + (g.midEnd - g.mid) * clamp((prog - 0.75) / 0.25, 0, 1)
const set = (img: ImgEntry, ext: 'avif' | 'webp') => img.widths.map((w) => `${img.src}-${w}.${ext} ${w}w`).join(', ')

function Layer({ img, className, eager, sizes }: { img: ImgEntry; className?: string; eager?: boolean; sizes: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={set(img, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set(img, 'webp')} sizes={sizes} />
      <img
        className={className}
        src={`${img.src}-${img.widths[img.widths.length - 1]}.webp`}
        alt=""
        width={img.w}
        height={img.h}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : 'auto'}
        draggable={false}
      />
    </picture>
  )
}

function Scooter() {
  return (
    <svg viewBox="-260 0 470 190" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="st-beam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="st-head">
          <stop offset="0" stopColor="#fff7dc" />
          <stop offset="0.35" stopColor="#ffd98a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffb52e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="st-tail">
          <stop offset="0" stopColor="#ff5a3c" />
          <stop offset="1" stopColor="#ff2a1a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="st-pool">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="-70" cy="176" rx="170" ry="11" fill="url(#st-pool)" />
      <path d="M30 86 L-250 112 L-250 180 L30 100 Z" fill="url(#st-beam)" />
      <g fill="#050a14">
        <circle cx="40" cy="152" r="22" />
        <circle cx="152" cy="152" r="22" />
        <path d="M36 150 L46 92 L40 74 L56 68 L60 86 L72 132 L112 132 L118 104 L176 100 L186 116 L176 150 L128 150 L122 138 L70 140 L62 150 Z" />
        <path d="M112 98 L170 94 L172 104 L112 106 Z" />
        <circle cx="112" cy="26" r="15" />
        <path d="M100 42 L126 40 L146 96 L118 100 Z" />
        <path d="M104 50 L58 72 L62 80 L112 64 Z" />
        <path d="M118 92 L84 100 L74 132 L86 134 L96 108 L128 104 Z" />
      </g>
      <circle cx="34" cy="88" r="26" fill="url(#st-head)" />
      <circle cx="186" cy="108" r="12" fill="url(#st-tail)" />
    </svg>
  )
}

export function Street(p: StreetProps) {
  const { shops } = p
  const hasStreet = shops.length > 0
  const walk = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const street = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const fg = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLSpanElement>(null)
  const geo = useRef({ top: 0, L: 0, travel: 0, start: 0, viewW: 0, line: 0, mid: 0, midStart: 0, midEnd: 0, ratio: 1.2, edges: [] as number[], widths: [] as number[] })
  const litRef = useRef(-1)
  const actRef = useRef(-1)
  const movedRef = useRef(false)
  const raf = useRef(0)
  const drag = useRef<{ x: number; y: number; last: number; active: boolean; id: number } | null>(null)
  const swallow = useRef(false)
  const [mode, setMode] = useState<'static' | 'walk'>('static')
  const [lit, setLit] = useState(0)
  const [act, setAct] = useState(0)
  const [moved, setMoved] = useState(false)
  const [intro, setIntro] = useState(true)
  const [live, setLive] = useState(true)
  const [type, setType] = useState('')

  const apply = useCallback(() => {
    raf.current = 0
    const g = geo.current
    if (!strip.current) return
    const y = window.scrollY - g.top
    const prog = g.L > 0 ? clamp(y / g.L, 0, 1) : 0
    const x = g.start + prog * g.travel
    strip.current.style.transform = `translate3d(${-x}px,0,0)`
    if (fg.current) fg.current.style.transform = `translate3d(${-x * 1.14}px,0,0)`
    if (rail.current) rail.current.style.transform = `scaleX(${prog})`
    let n = 0
    let a = 0
    const mid = midAt(g, prog)
    if (g.travel === 0) n = g.edges.length
    else
      for (let i = 0; i < g.edges.length; i++) {
        if (g.edges[i] - x < g.line) n++
        if (g.edges[i] - x < mid) a = i
      }
    if (n !== litRef.current) {
      litRef.current = n
      setLit(n)
    }
    if (a !== actRef.current) {
      actRef.current = a
      setAct(a)
    }
    const m = y > 14
    if (m !== movedRef.current) {
      movedRef.current = m
      setMoved(m)
    }
  }, [])

  const measure = useCallback(() => {
    const w = walk.current
    const st = street.current
    const sp = strip.current
    if (!w || !st || !sp) return
    const viewW = st.clientWidth
    const els = Array.from(sp.querySelectorAll<HTMLElement>('[data-shop]'))
    const edges = els.map((e) => e.offsetLeft)
    const widths = els.map((e) => e.offsetWidth)
    const narrow = viewW < 700
    const start = narrow && edges.length ? Math.max(0, edges[0] - viewW * 0.16) : edges.length ? Math.max(0, edges[0] - viewW * 0.1) : 0
    const travel = Math.max(0, sp.scrollWidth - viewW - start)
    const ratio = narrow ? 1.45 : 1.2
    const L = Math.round(travel / ratio)
    w.style.setProperty('--travel', `${L}px`)
    st.toggleAttribute('data-short', travel === 0)
    const mid = viewW * 0.46
    const last = edges.length - 1
    const midEnd = last >= 0 ? Math.max(mid, edges[last] - (start + travel) + widths[last] * 0.3) : mid
    const midStart = last >= 0 ? Math.min(mid, edges[0] - start + widths[0] * 0.5) : mid
    geo.current = { top: w.offsetTop, L, travel, start, viewW, line: viewW * (narrow ? 0.86 : 0.9), mid, midStart, midEnd, ratio, edges, widths }
    apply()
  }, [apply])

  // decide once whether the street may take over the scroll
  useIso(() => {
    if (!hasStreet) return
    let saved: string | null = null
    try {
      saved = window.localStorage.getItem('hub:view')
    } catch {}
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce && saved !== 'list' && detectQuality() !== 'low') setMode('walk')
  }, [hasStreet])

  useEffect(() => {
    const t = window.setTimeout(() => setIntro(false), 3200)
    return () => window.clearTimeout(t)
  }, [])

  // nothing on the poster animates while it is off screen
  useEffect(() => {
    const el = stage.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (mode !== 'walk') {
      if (strip.current) strip.current.style.transform = ''
      if (fg.current) fg.current.style.transform = ''
      walk.current?.style.removeProperty('--travel')
      return
    }
    measure()
    const onScroll = () => {
      if (!raf.current) raf.current = requestAnimationFrame(apply)
    }
    const ro = new ResizeObserver(() => measure())
    if (street.current) ro.observe(street.current)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (raf.current) cancelAnimationFrame(raf.current)
      raf.current = 0
    }
  }, [mode, measure, apply])

  const goTo = useCallback((i: number, smooth = true) => {
    const g = geo.current
    if (!g.edges.length) return
    const k = clamp(i, 0, g.edges.length - 1)
    // how far to walk until the middle of shop k meets the line
    const want = g.edges[k] + g.widths[k] / 2
    let lo = 0
    let hi = 1
    for (let n = 0; n < 24; n++) {
      const m = (lo + hi) / 2
      if (g.start + m * g.travel + midAt(g, m) < want) lo = m
      else hi = m
    }
    const prog = g.travel > 0 ? hi : 0
    window.scrollTo({ top: g.top + Math.max(prog * g.L, 18), behavior: smooth ? 'smooth' : 'auto' })
  }, [])

  const active = mode === 'walk' ? act : 0
  const shop = shops[active]
  const showCaption = mode === 'walk' && moved && !!shop

  // arrow keys walk the street while it is on screen
  useEffect(() => {
    if (mode !== 'walk') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return
      const g = geo.current
      const y = window.scrollY
      if (y < g.top - 80 || y > g.top + g.L + 80) return
      e.preventDefault()
      goTo(Math.max(0, actRef.current) + (e.key === 'ArrowRight' ? 1 : -1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, goTo])

  const toList = () => {
    try {
      window.localStorage.setItem('hub:view', 'list')
    } catch {}
    setMode('static')
    // the pinned street gives its scroll length back, so jump (not glide) to the list once the page has settled
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const el = document.getElementById('samples')
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'auto' })
      }),
    )
  }
  const toStreet = () => {
    try {
      window.localStorage.setItem('hub:view', 'street')
    } catch {}
    setMode('walk')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const pick = (slug: string) => {
    setType(slug)
    const i = shops.findIndex((x) => x.slug === slug)
    if (mode === 'walk' && i >= 0) {
      goTo(i)
      return
    }
    sendFilter(slug || null)
    document.getElementById('samples')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // drag or swipe sideways = walk
  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (mode !== 'walk' || (e.pointerType === 'mouse' && e.button !== 0)) return
    drag.current = { x: e.clientX, y: e.clientY, last: e.clientX, active: false, id: e.pointerId }
  }
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.active && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      d.active = true
      street.current?.setPointerCapture(e.pointerId)
      street.current?.setAttribute('data-dragging', '')
    }
    if (d.active) {
      window.scrollBy(0, -(e.clientX - d.last) / geo.current.ratio)
      d.last = e.clientX
    }
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    street.current?.removeAttribute('data-dragging')
    if (d?.active) {
      swallow.current = true
      window.setTimeout(() => (swallow.current = false), 60)
    }
  }

  const vars = { '--H': p.H, '--base': p.base, '--capw': p.capLeft ? p.capW : 0 } as CSSProperties
  const sz = (w: number) => `(min-width: 900px) ${Math.round(w * 0.42)}px, ${Math.round(w * 0.3)}px`

  return (
    <div className={s.walk} ref={walk} data-mode={mode} data-empty={!hasStreet || undefined} data-live={live} data-dusk>
      <div className={s.stage} ref={stage}>
        <div className={s.stars} aria-hidden="true" />
        <header className={s.bar}>
          <Link href="/" className={s.brand}>
            <Logo className={s.logo} />
            <span className={s.brandLine}>Websites · chatbots · voice agents</span>
          </Link>
          <nav className={s.nav} aria-label="Sections">
            <a href="#samples">Samples</a>
            <a href="#services">Services</a>
            <a href="#process">How we work</a>
            <a href="#about">About</a>
          </nav>
          <div className={s.reach}>
            <a className={s.iconBtn} href={p.contact.tel} aria-label={`Call ${p.brand}`}>
              <IconPhone />
              <span>Call</span>
            </a>
            <a className={s.iconBtn} href={p.contact.mail} aria-label={`Email ${p.brand}`}>
              <IconMail />
              <span>Email</span>
            </a>
            <a className={`btn ${s.wa}`} href={p.contact.wa} target="_blank" rel="noopener">
              <IconChat />
              WhatsApp
            </a>
          </div>
        </header>

        <div className={s.poster} data-away={showCaption || undefined}>
          <h1 className={s.line}>
            <span className={s.row}>
              <span className={s.seg}>{p.line[0]} </span>
              <span className={s.seg}>{p.line[1]} </span>
            </span>
            <span className={s.row}>
              <span className={s.seg}>{p.line[2]} </span>
              <span className={s.seg}>{p.line[3]}</span>
            </span>
          </h1>
          <p className={s.sells}>Websites, apps, chatbots and voice agents for small businesses.</p>
        </div>

        <div className={s.caption} data-hidden={!showCaption || undefined} inert={!showCaption} aria-live="polite">
          {shop && (
            <div key={shop.slug} className={s.capIn}>
              <p className={s.capType}>
                {shop.type}
                {!shop.own && <span className={shop.real ? s.tagReal : s.tag}>{shop.real ? 'Real work' : 'Concept'}</span>}
              </p>
              <p className={s.capName}>{shop.name}</p>
              <p className={s.capPitch}>{shop.pitch}</p>
              <div className={s.capActions}>
                {shop.own ? (
                  <>
                    <a className="btn" href={shop.url} target="_blank" rel="noopener">
                      WhatsApp us
                      <IconChat />
                    </a>
                    <a className="btn btn--line" href="#about">
                      About us
                      <IconArrow />
                    </a>
                  </>
                ) : (
                  <>
                    <Link className="btn" href={`/websites/${shop.slug}/`}>
                      See this sample
                      <IconArrow />
                    </Link>
                    <ViewLink className="btn btn--line" slug={shop.slug} aria-label={`View the ${shop.name} website`}>
                      View website
                      <IconOut />
                    </ViewLink>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {hasStreet && (
          <div
            className={s.street}
            ref={street}
            style={vars}
            data-intro={intro || undefined}
            data-nocap={p.capLeft ? undefined : ''}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onClickCapture={(e) => {
              if (swallow.current) {
                e.preventDefault()
                e.stopPropagation()
              }
            }}
          >
            <div className={s.strip} ref={strip}>
              {p.capLeft && (
                <div className={s.cap} style={{ '--w': p.capW } as CSSProperties} aria-hidden="true">
                  <Layer img={p.capLeft} className={s.off} eager sizes={sz(p.capW)} />
                </div>
              )}
              {shops.map((x, i) => {
                const isLit = mode !== 'walk' || i < lit
                return (
                  <Link
                    key={x.slug}
                    href={x.own ? '#about' : `/websites/${x.slug}/`}
                    className={s.shop}
                    data-shop
                    data-lit={isLit || undefined}
                    data-ignite={i % 3}
                    style={{ '--w': x.w, '--i': Math.min(i, 9) } as CSSProperties}
                    aria-label={x.own ? `${x.name}: about us` : `${x.name}: ${x.type} sample`}
                    onFocus={(e) => {
                      if (mode === 'walk' && e.currentTarget.matches(':focus-visible')) goTo(i)
                    }}
                    draggable={false}
                  >
                    <Layer img={x.off} className={s.off} eager={i < 3} sizes={sz(x.w)} />
                    <Layer img={x.on} className={s.on} eager={i < 3} sizes={sz(x.w)} />
                    {x.spill && (
                      <span className={s.spill} style={{ '--sw': x.w + 2 * p.spillW, '--sm': p.spillW, '--g': p.ground } as CSSProperties}>
                        <Layer img={x.spill} sizes={sz(x.w + 2 * p.spillW)} />
                      </span>
                    )}
                    <span className={s.open} aria-hidden="true">
                      {x.type}
                      <IconArrow />
                    </span>
                  </Link>
                )
              })}
              {p.capRight && (
                <div className={s.cap} style={{ '--w': p.capW } as CSSProperties} aria-hidden="true">
                  <Layer img={p.capRight} className={s.off} sizes={sz(p.capW)} />
                </div>
              )}
            </div>
            <div className={s.haze} aria-hidden="true" />
            <div className={s.scooter} aria-hidden="true">
              <Scooter />
            </div>
            <div className={s.fg} ref={fg} aria-hidden="true">
              {p.sprites.map((sp, i) => (
                <span key={i} className={s.sprite} data-name={sp.name} style={{ '--w': sp.w, '--x': sp.x } as CSSProperties}>
                  <Layer img={sp.img} sizes={sz(sp.w)} />
                </span>
              ))}
            </div>
          </div>
        )}

        <div className={s.console}>
          <p className={s.lede}>{p.lede}</p>
          <div className={s.controls}>
            {hasStreet ? (
              <div className={s.switch} role="group" aria-label="How to browse the samples">
                <button type="button" aria-pressed={mode === 'walk'} onClick={toStreet}>
                  Street
                </button>
                <button type="button" aria-pressed={mode !== 'walk'} onClick={toList}>
                  List
                </button>
              </div>
            ) : (
              <a className={`btn ${s.toList}`} href="#samples">
                See the samples
                <IconDown />
              </a>
            )}
            <label className={s.pick}>
              <span className="vh">Business type</span>
              <select value={type} onChange={(e) => pick(e.target.value)}>
                <option value="">Your business type</option>
                {p.groups.map((g) => (
                  <optgroup key={g.title} label={g.title}>
                    {g.items.map((it) => (
                      <option key={it.slug} value={it.slug}>
                        {it.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <IconDown />
            </label>
            {hasStreet && (
              <div className={s.steps}>
                <button type="button" onClick={() => goTo(active - 1)} aria-label="Previous shop" disabled={mode !== 'walk' || !moved}>
                  <IconBack />
                </button>
                <button type="button" onClick={() => goTo(moved ? active + 1 : Math.max(1, active))} aria-label="Next shop" disabled={mode !== 'walk' || active >= shops.length - 1}>
                  <IconArrow />
                </button>
              </div>
            )}
          </div>
          {hasStreet && (
            <p className={s.hint} data-hidden={moved || mode !== 'walk' || undefined} aria-hidden="true">
              Scroll to walk the street
              <IconDown />
            </p>
          )}
        </div>
        <span className={s.rail} aria-hidden="true">
          <span ref={rail} />
        </span>
      </div>
    </div>
  )
}
