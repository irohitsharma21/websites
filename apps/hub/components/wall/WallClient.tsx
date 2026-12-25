'use client'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { whatsappLink } from '@rohit/kit/whatsapp'
import { FILTER_EVENT, type FilterDetail } from '@/lib/filter'
import { IconChat, IconOut } from '@/lib/icons'
import { layout, type Shape, type Slot } from '@/lib/layout'
import { ViewLink } from '@/components/view/ViewLink'
import s from './wall.module.css'

export interface Card {
  slug: string
  shop: string
  name: string
  businessType: string
  typeNoun: string
  pitch: string
  /** The one thing to try first: shown on the big cards. */
  moment: string
  status: 'concept' | 'real'
  url: string
  sector: string
  category: string
  /** Lower-case text the search box looks in. */
  hay: string
  /** The sample's signature colour: the card's own ground. */
  color: string
  /** Silent recording of the sample. */
  clip?: { mp4: string; webm?: string; poster?: string }
  /** First screen on a laptop (also the still shown before and after the recording). */
  shot?: ImgEntry
  /** First screen on a phone (tall cards only). */
  phone?: ImgEntry
  /** The lit shopfront from the street: only while a sample has no capture yet. */
  shopOn?: ImgEntry
}
interface Props {
  cards: Card[]
  categories: { id: string; title: string; blurb: string }[]
  sectors: { id: string; title: string }[]
  wa: string
  waNumber: string
  /** the studio's name: the typed-business WhatsApp message greets it */
  brand: string
  compact?: boolean
  wide?: boolean
  id?: string
}

const useIso = typeof window === 'undefined' ? useEffect : useLayoutEffect
const SIZES: Record<Shape, string> = {
  big: '(min-width: 1040px) 62vw, 94vw',
  bigR: '(min-width: 1040px) 62vw, 94vw',
  screen: '(min-width: 1040px) 31vw, (min-width: 640px) 46vw, 94vw',
  duo: '(min-width: 1040px) 28vw, (min-width: 640px) 42vw, 84vw',
}

const BACK = `addEventListener('pagereveal',function(e){try{if(!e.viewTransition||!window.navigation||!navigation.activation||!navigation.activation.from)return;var m=/\\/websites\\/([a-z0-9-]+)\\/$/.exec(new URL(navigation.activation.from.url).pathname);if(!m)return;var c=document.querySelector('[data-cell="'+m[1]+'"]');var el=c&&!c.hidden&&c.querySelector('[data-screen]');if(!el)return;c.setAttribute('data-in','');el.style.viewTransitionName='sample-'+m[1];e.viewTransition.finished.then(function(){el.style.viewTransitionName=''},function(){el.style.viewTransitionName=''})}catch(_){}})`

const AHEAD = JSON.stringify({ prefetch: [{ where: { href_matches: '/websites/*/' }, eagerness: 'moderate' }] })

/** Recordings play only where they are welcome: not on data saver, weak phones or reduced motion. */
function motionAllowed(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
  if (nav.connection?.saveData) return false
  if (nav.deviceMemory && nav.deviceMemory <= 2) return false
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** "dentists" finds "dentist", "bakerys" finds "bakery": forgiving, but never a wild guess ("dentist" must not find "denting"). */
function hit(hay: string, t: string): boolean {
  if (hay.includes(t)) return true
  if (t.length > 3 && t.endsWith('s') && hay.includes(t.slice(0, -1))) return true
  if (t.length > 4 && t.endsWith('es') && hay.includes(t.slice(0, -2))) return true
  if (t.length <= 5) return false
  // one letter off the end, and only where a word begins
  const cut = t.slice(0, -1)
  return hay.split(/[^a-z0-9]+/).some((w) => w.startsWith(cut))
}

/** One preview. `live` = the visitor is on it (pointer, keyboard) or it is in the middle of the screen. */
function Tile({ c, shape, live, hot, named, eager }: { c: Card; shape: Shape; live: boolean; hot: boolean; named: boolean; eager: boolean }) {
  const big = shape === 'big' || shape === 'bigR'
  const duo = shape === 'duo' && Boolean(c.phone)
  const video = useRef<HTMLVideoElement>(null)
  const [armed, setArmed] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!c.clip) return
    if (live && !armed) {
      if (motionAllowed()) setArmed(true)
      return
    }
    const v = video.current
    if (!v) return
    if (live) {
      v.play().catch(() => {})
      return
    }
    v.pause()
    // once it has faded back to the still, let the player go: only the cards in play hold a video
    const t = window.setTimeout(() => setArmed(false), 700)
    return () => window.clearTimeout(t)
  }, [live, armed, c.clip])

  const vt = named ? ({ viewTransitionName: `sample-${c.slug}` } as CSSProperties) : undefined
  const tint = { '--tint': c.color } as CSSProperties
  const clip =
    c.clip && armed ? (
      <video
        ref={video}
        className={s.clip}
        data-playing={playing || undefined}
        muted
        playsInline
        loop
        preload="none"
        poster={c.clip.poster}
        tabIndex={-1}
        aria-hidden="true"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        {c.clip.webm && <source src={c.clip.webm} type="video/webm" />}
        <source src={c.clip.mp4} type="video/mp4" />
      </video>
    ) : null
  const still = c.shot ? <Picture img={c.shot} alt="" sizes={SIZES[shape]} className={s.layer} imgClassName={s.shot} priority={eager} draggable={false} /> : null

  return (
    <article className={s.card} data-live={live || undefined} data-hot={hot || undefined} data-noclip={!c.clip || undefined}>
      <a className={s.open} href={`/websites/${c.slug}/`}>
        {!c.shot ? (
          <div className={s.media} data-shape="poster" style={{ ...tint, ...vt }} data-screen>
            {c.shopOn ? (
              <Picture img={c.shopOn} alt="" sizes={SIZES.screen} className={s.layer} imgClassName={s.tile} placeholder="none" draggable={false} />
            ) : (
              <span className={s.word} aria-hidden="true">
                {c.name}
              </span>
            )}
          </div>
        ) : duo ? (
          <div className={s.media} data-shape="duo" style={tint}>
            <div className={s.win}>
              <span className={s.bar} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <div className={s.winScreen} style={vt} data-screen>
                {still}
                {clip}
              </div>
            </div>
            {c.phone && (
              <div className={s.phone}>
                <Picture img={c.phone} alt="" sizes="(min-width: 1040px) 14vw, (min-width: 640px) 21vw, 42vw" className={s.layer} imgClassName={s.shot} draggable={false} />
              </div>
            )}
          </div>
        ) : (
          <div className={s.media} data-shape={big ? 'big' : 'screen'} style={{ ...tint, ...vt }} data-screen>
            {still}
            {clip}
          </div>
        )}
        <div className={s.label}>
          <h3 className={s.type}>{c.businessType}</h3>
          <p className={s.who}>
            <span className={s.name}>{c.name}</span>{' '}
            <span className={s.mark} data-status={c.status}>
              {c.status === 'real' ? 'Real work' : 'Concept'}
            </span>
          </p>
        </div>
      </a>
      <div className={s.under}>
        <div className={s.about}>
          <p className={s.pitch}>{c.pitch}</p>
          {big && (
            <p className={s.moment}>
              <strong>Try this first.</strong> {c.moment}
            </p>
          )}
        </div>
        <ViewLink className={s.visit} slug={c.slug} aria-label={`${c.category === 'apps' ? 'Open' : 'Visit'} the ${c.name}${c.category === 'websites' ? ' website' : ''}`}>
          Visit site
          <IconOut />
        </ViewLink>
      </div>
    </article>
  )
}

export function WallClient({ cards, categories, sectors, wa, waNumber, brand, compact = false, wide = false, id }: Props) {
  const inputId = useId()
  const root = useRef<HTMLDivElement>(null)
  const badge = useRef<HTMLSpanElement>(null)
  const tabbed = categories.length > 1
  const [cat, setCat] = useState<string | null>(tabbed ? categories[0].id : null)
  const [sector, setSector] = useState<string>('all')
  const [q, setQ] = useState('')
  /** A single sample chosen with the business-type picker on the first screen. */
  const [only, setOnly] = useState<string | null>(null)
  /** The card the visitor is on (pointer or keyboard), and the cards in the middle of the screen. */
  const [hot, setHot] = useState<string | null>(null)
  const [seen, setSeen] = useState<Record<string, boolean>>({})
  const [touch, setTouch] = useState(false)
  /** The card that will grow into the sample page (shared-element move). */
  const [named, setNamed] = useState<string | null>(null)
  /** True while the cards are being re-arranged by a filter, so each one glides to its new place. */
  const [flip, setFlip] = useState(false)
  const [js, setJs] = useState(false)

  useEffect(() => {
    const onFilter = (e: Event) => {
      const slug = (e as CustomEvent<FilterDetail>).detail?.slug ?? null
      setOnly(slug)
      if (slug) {
        setQ('')
        setSector('all')
      }
    }
    window.addEventListener(FILTER_EVENT, onFilter)
    const fromUrl = new URLSearchParams(window.location.search).get('type')
    if (fromUrl) setOnly(fromUrl)
    return () => window.removeEventListener(FILTER_EVENT, onFilter)
  }, [])

  // cards arrive as you reach them; the ones in the middle of the screen come alive
  useIso(() => {
    const el = root.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const cells = Array.from(el.querySelectorAll<HTMLElement>('[data-cell]'))
    const vh = window.innerHeight
    for (const c of cells) if (c.getBoundingClientRect().top < vh * 0.95) c.setAttribute('data-in', '')
    setJs(true)
    setTouch(window.matchMedia('(hover: none)').matches)
    // A recording starts when the visitor stops on a card, not while the page is flying past it: creating players in
    // the middle of a scroll costs frames, and nobody can watch them then.
    const now: Record<string, boolean> = {}
    let rest = 0
    const settle = () => {
      setSeen((old) => {
        let same = true
        for (const k in now) if (Boolean(old[k]) !== now[k]) same = false
        return same ? old : { ...old, ...now }
      })
    }
    const wait = () => {
      window.clearTimeout(rest)
      rest = window.setTimeout(settle, 180)
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const t = e.target as HTMLElement
          if (e.isIntersecting) t.setAttribute('data-in', '')
          now[t.dataset.cell as string] = e.isIntersecting && e.intersectionRatio >= 0.6
        }
        wait()
      },
      { threshold: [0.05, 0.6] },
    )
    cells.forEach((c) => io.observe(c))
    window.addEventListener('scroll', wait, { passive: true })
    return () => {
      io.disconnect()
      window.clearTimeout(rest)
      window.removeEventListener('scroll', wait)
    }
  }, [])

  // the "Open" badge that follows the pointer over a card
  useEffect(() => {
    const el = root.current
    const b = badge.current
    if (!el || !b) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let x = 0
    let y = 0
    let on = false
    const paint = () => {
      raf = 0
      b.style.transform = `translate3d(${x}px, ${y}px, 0)`
      b.toggleAttribute('data-on', on)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x = e.clientX
      y = e.clientY
      on = Boolean((e.target as HTMLElement).closest?.('[data-openable]'))
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const leave = () => {
      on = false
      if (!raf) raf = requestAnimationFrame(paint)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    window.addEventListener('scroll', leave, { passive: true })
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      window.removeEventListener('scroll', leave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  /** Change the filter with the cards gliding to their new places (browsers with view transitions). */
  const swap = (fn: () => void) => {
    type VT = { finished: Promise<void>; ready: Promise<void>; updateCallbackDone: Promise<void> }
    const d = document as Document & { startViewTransition?: (cb: () => void) => VT }
    if (!d.startViewTransition || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return fn()
    flushSync(() => setFlip(true))
    const t = d.startViewTransition(() => flushSync(fn))
    // a skipped transition (tab hidden, another one started) still applies the change: nothing to report
    t.ready?.catch(() => {})
    t.updateCallbackDone?.catch(() => {})
    t.finished.catch(() => {}).then(() => setFlip(false))
  }

  const inCat = useMemo(() => cards.filter((r) => !cat || r.category === cat), [cards, cat])
  const sectorChoices = useMemo(
    () => sectors.map((x) => ({ ...x, n: inCat.filter((r) => r.sector === x.id).length })).filter((x) => x.n > 0),
    [sectors, inCat],
  )
  const onlyCard = only ? cards.find((r) => r.slug === only || r.shop === only) : undefined
  const tokens = q.toLowerCase().split(/[\s,]+/).filter(Boolean)
  const shown = (r: Card) =>
    onlyCard
      ? r.slug === onlyCard.slug
      : (tokens.length > 0 || !cat || r.category === cat) && (sector === 'all' || r.sector === sector) && tokens.every((t) => hit(r.hay, t))
  const count = cards.filter(shown).length
  const plan = useMemo(() => layout(count), [count])
  const total = onlyCard || tokens.length ? cards.length : inCat.length
  const filtered = Boolean(onlyCard) || sector !== 'all' || tokens.length > 0
  const reset = () => {
    setOnly(null)
    setQ('')
    setSector('all')
  }
  const typed = q.trim()
  const askWa = typed
    ? whatsappLink(waNumber, `Hi ${brand}, I saw your website samples. My business: ${typed}. What would you build for it?`)
    : wa
  let at = -1

  return (
    <div className={s.root} id={id} ref={root} data-dusk data-compact={compact || undefined} data-wide={wide || undefined} data-js={js || undefined}>
      <h2 className="vh">All samples</h2>
      <noscript>
        <style>{'[data-needs-js]{display:none!important}'}</style>
      </noscript>
      <div className={s.filters} data-needs-js>
        {tabbed && (
          <div className={s.tabs} role="group" aria-label="Kind of sample">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={s.tab}
                aria-pressed={cat === c.id}
                onClick={() =>
                  swap(() => {
                    setCat(c.id)
                    setSector('all')
                    setOnly(null)
                  })
                }
              >
                {c.title}
              </button>
            ))}
          </div>
        )}
        {tabbed && <p className={s.blurb}>{categories.find((c) => c.id === cat)?.blurb}</p>}
        <div className={s.find}>
          <label className="vh" htmlFor={inputId}>
            Your business
          </label>
          <svg className={s.glass} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          <input
            id={inputId}
            className={s.input}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Try dentist, boutique…"
            value={q}
            onChange={(e) => {
              // typing looks through every sample, whatever chip was on
              setQ(e.target.value)
              setOnly(null)
              if (e.target.value.trim()) setSector('all')
            }}
          />
        </div>
        {sectorChoices.length >= 2 && (
          <div className={s.sectors} role="group" aria-label="Filter by kind of business">
            <button
              type="button"
              className={s.chip}
              aria-pressed={sector === 'all' && !onlyCard}
              onClick={() =>
                swap(() => {
                  setSector('all')
                  setOnly(null)
                })
              }
            >
              All <span className={s.n}>{inCat.length}</span>
            </button>
            {sectorChoices.map((x) => (
              <button
                key={x.id}
                type="button"
                className={s.chip}
                aria-pressed={sector === x.id && !onlyCard}
                onClick={() =>
                  swap(() => {
                    setSector(x.id)
                    setOnly(null)
                  })
                }
              >
                {x.title} <span className={s.n}>{x.n}</span>
              </button>
            ))}
          </div>
        )}
        <div className={s.status}>
          <p className={s.count} aria-live="polite">
            {onlyCard ? (
              <>
                Showing <strong>{onlyCard.businessType}</strong>
              </>
            ) : filtered ? (
              <>
                <strong>{count}</strong> of {tokens.length > 0 && total > inCat.length ? 'all ' : ''}
                {total} {total === 1 ? 'sample' : 'samples'}
              </>
            ) : (
              <>
                <strong>{total}</strong> {total === 1 ? 'sample, ready to use' : 'samples, each one ready to use'}
              </>
            )}
          </p>
          {filtered && (
            <button type="button" className={s.reset} onClick={() => swap(reset)}>
              Show all
            </button>
          )}
        </div>
      </div>

      <ul className={s.wall}>
        {cards.map((c) => {
          const visible = shown(c)
          if (visible) at++
          const slot: Slot = (visible && plan[at]) || { shape: 'screen', block: 1 }
          const eager = visible && at === 0
          const big = slot.shape === 'big' || slot.shape === 'bigR'
          return (
            <li
              key={c.slug}
              className={s.cell}
              hidden={!visible}
              data-cell={c.slug}
              data-shape={slot.shape}
              data-block={slot.block}
              data-openable
              style={flip ? ({ viewTransitionName: `cell-${c.slug}` } as CSSProperties) : undefined}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setHot(c.slug)
                setNamed(c.slug)
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') setHot((h) => (h === c.slug ? null : h))
              }}
              onPointerDown={() => setNamed(c.slug)}
              onFocus={() => {
                setHot(c.slug)
                setNamed(c.slug)
              }}
              onBlur={() => setHot((h) => (h === c.slug ? null : h))}
            >
              <Tile c={c} shape={slot.shape} hot={hot === c.slug} live={visible && (hot === c.slug || (Boolean(seen[c.slug]) && (touch || big)))} named={named === c.slug && !flip} eager={eager} />
            </li>
          )
        })}
      </ul>

      <div className={s.empty} hidden={count > 0}>
        <p className={s.emptyBig}>
          {typed ? (
            <>
              No sample for <q>{typed}</q> yet.
            </>
          ) : (
            'No sample here yet.'
          )}
        </p>
        <p className={s.emptyText}>That only means we have not made a concept for it. Send us the name of your business and we will tell you what we would build.</p>
        <div className={s.emptyActions}>
          <a className="btn" href={askWa} target="_blank" rel="noopener">
            <IconChat />
            {typed ? 'Ask us on WhatsApp' : 'WhatsApp us'}
          </a>
          <button type="button" className="btn btn--line" onClick={() => swap(reset)}>
            Show all samples
          </button>
        </div>
      </div>
      {/* coming back from a sample's page: its picture shrinks back into its card (browsers with view transitions) */}
      <script dangerouslySetInnerHTML={{ __html: BACK }} />
      {/* a sample's page is fetched ahead when a card is pressed or pointed at, so it opens at once */}
      <script type="speculationrules" dangerouslySetInnerHTML={{ __html: AHEAD }} />
      <span className={s.badge} ref={badge} aria-hidden="true">
        Open
      </span>
    </div>
  )
}
