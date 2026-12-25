'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type FocusEvent } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { FN_BY_ID, FUNCTIONS, STUDIO, type Fn, type FnId } from '@/content/functions'
import { CITIES, DEFAULT_PLAN, encodePlan, estimate, FN_ORDER, GUESTS_MAX, GUESTS_MIN, group, moneyRange, type CityId, type Plan } from '@/lib/estimate'
import { Backdrop, Canopy, DiyaRow, Valance } from './Canopy'
import { Courtyard } from './Courtyard'
import { Parat } from './Parat'
import { Arrow, Footer, Glyph, Header, Money } from './Chrome'
import { useSeen, useSwing, useTween } from './motion'
import s from './home.module.css'

const EDGE: Record<FnId, string> = { haldi: '#B5124E', mehndi: '#8C3410', sangeet: '#FFC95C', reception: '#F0C35A' }
const TYPICAL: Plan = { ...DEFAULT_PLAN, guests: 150, city: 'jai', style: 2 }
const SOLO = Object.fromEntries(
  FN_ORDER.map((id) => {
    const e = estimate({ ...TYPICAL, fns: [id] })
    return [id, moneyRange(e.low, e.high)]
  }),
) as Record<FnId, string>
const CLOTH_MS = 860
const css = (o: Record<string, string | number>) => o as CSSProperties

/** One ceremony as a full-screen scene: it slides over the one before, already dressed. */
function Scene({ x, index }: { x: Fn; index: number }) {
  const ref = useRef<HTMLElement>(null)
  const [top, setTop] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    // a scene taller than the screen pins by its bottom edge, so nothing in it is ever cut off
    const measure = () => setTop(Math.min(0, window.innerHeight - el.offsetHeight))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [ref])
  const lower = x.name.toLowerCase()
  // the scenes are stacked, so a link reached by Tab can lie under the next scene: bring its own scene to the front
  const onFocus = (e: FocusEvent<HTMLElement>) => {
    const el = ref.current
    const box = el?.parentElement
    if (!el || !box || !e.target.matches(':focus-visible') || getComputedStyle(el).position !== 'sticky') return
    let y = window.scrollY + box.getBoundingClientRect().top
    for (let p = el.previousElementSibling; p; p = p.previousElementSibling) y += (p as HTMLElement).offsetHeight
    y += Math.max(0, el.offsetHeight - window.innerHeight)
    requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }))
  }
  return (
    <section ref={ref} className={`${s.scene} ${x.id === 'haldi' ? s.morning : ''}`} data-fn={x.id} style={css({ top: `${top}px`, zIndex: index + 1, '--fs': x.fs })} aria-labelledby={`scene-${x.id}`} onFocus={onFocus}>
      <div className="trim" />
      {x.id === 'haldi' ? <Parat className={s.parat} /> : <Canopy fn={x.id} dressed />}
      <div className={s.sceneIn}>
        <div className={s.sceneHead}>
          <p className={s.sceneWhen}>
            <Glyph id={x.id} size={22} />
            {x.id === 'haldi' ? 'The haldi morning' : `${x.when}. ${x.change}.`}
          </p>
          {/* the first screen has already said "Haldi" as large as it goes, so this scene shows the morning instead */}
          <h2 id={`scene-${x.id}`} className={s.sceneName}>
            {x.id === 'haldi' ? 'Yellow by eleven, done by lunch.' : x.name}
          </h2>
          {x.id !== 'haldi' && <p className={s.sceneLine}>{x.headline}</p>}
        </div>
        <ul className={s.putUp}>
          {x.putUp.slice(0, x.id === 'haldi' ? 3 : 4).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <ol className={s.hours}>
          {x.hours.map(([time, what]) => (
            <li key={time}>
              <span className={`${s.time} num`}>{time}</span>
              <span>{what}</span>
            </li>
          ))}
        </ol>
        <div className={s.sceneFoot}>
          <p>
            <span className={`${s.sceneSum} num`}>
              <Money>{SOLO[x.id]}</Money>
            </span>
            <small>typical for 150 guests in Jaipur, classic styling. An estimate, not a quote.</small>
          </p>
          <Link className="btn" href={`/plan/?f=${x.code}&g=150&c=jai&s=2`}>
            Plan a {lower}
            <Arrow />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  // A hard load always opens on haldi (what the server rendered). Coming back from the planner inside the
  // app, the page is still dressed for the last function, so start there.
  const [fn, setFn] = useState<FnId>(() => {
    if (typeof document === 'undefined') return 'haldi'
    const cur = document.documentElement.getAttribute('data-fn') as FnId | null
    return cur && cur in FN_BY_ID ? cur : 'haldi'
  })
  const [cloth, setCloth] = useState<FnId | null>(null)
  const [changes, setChanges] = useState(0)
  const timers = useRef<number[]>([])
  const tabsRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const f = FN_BY_ID[fn]
  useSwing(heroRef, fn)

  // flames, bulbs and rings rest while their section is far off screen, so they cost nothing until they are seen
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.toggleAttribute('data-away', !e.isIntersecting)), { rootMargin: '200px 0px' })
    document.querySelectorAll('#main section').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const apply = useCallback((next: FnId) => {
    setFn(next)
    setChanges((n) => n + 1)
    const root = document.documentElement
    if (next === 'haldi') root.removeAttribute('data-fn')
    else root.setAttribute('data-fn', next)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', FN_BY_ID[next].ground)
    try {
      sessionStorage.setItem('cr-fn', next)
    } catch {
      /* private mode */
    }
  }, [])

  const choose = useCallback(
    (next: FnId) => {
      if (next === fn || cloth) return
      if (prefersReducedMotion()) {
        apply(next)
        return
      }
      setCloth(next)
      timers.current.push(
        window.setTimeout(() => apply(next), CLOTH_MS / 2),
        window.setTimeout(() => setCloth(null), CLOTH_MS + 40),
      )
    },
    [apply, cloth, fn],
  )

  useEffect(() => {
    try {
      sessionStorage.setItem('cr-fn', document.documentElement.getAttribute('data-fn') ?? 'haldi')
    } catch {
      /* private mode */
    }
    const pending = timers.current
    return () => pending.forEach((t) => window.clearTimeout(t))
  }, [])

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = FN_ORDER.indexOf(fn)
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % 4
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i + 3) % 4
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = 3
    if (next < 0) return
    e.preventDefault()
    choose(FN_ORDER[next])
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus({ preventScroll: true })
  }

  // the cost block
  const [guests, setGuests] = useState(250)
  const [city, setCity] = useState<CityId>('jai')
  const quick: Plan = { ...DEFAULT_PLAN, guests, city }
  const q = estimate(quick)
  const lo = useTween(q.low)
  const hi = useTween(q.high)
  const [cardRef, cardSeen] = useSeen<HTMLDivElement>('0px 0px -25% 0px')
  const lower = f.name.toLowerCase()

  return (
    <div className={s.page}>
      <Header home />
      <main id="main">
        {/* the size of the name is set on the stage, so the ornaments can hang clear of the word */}
        <section className={s.hero} ref={heroRef} style={css({ '--fs': f.fs, '--fsm': f.fsm })}>
          <div className={`trim ${s.rail}`} />
          <Backdrop key={`b-${fn}`} fn={fn} late={changes > 0} />
          <h1 key={fn} className={s.name} aria-label={`${f.name}. ${f.headline}`}>
            {[f.name.slice(0, f.split), f.name.slice(f.split)].map((part, li) => (
              <span key={li} className={s.ln} aria-hidden="true">
                {part.split('').map((ch, i) => (
                  <span key={i} style={css({ '--i': i + li * f.split })}>
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <Canopy key={`c-${fn}`} fn={fn} stage live leaving={cloth !== null} late={changes > 0} />
          <div className={s.pitch} id="dressed" role="tabpanel" aria-labelledby={`tab-${fn}`}>
            <p className={s.line}>{f.headline}</p>
            <Link className="btn" href={`/plan/?f=${f.code}&g=150&c=jai&s=2`}>
              Estimate a {lower}
              <Arrow />
            </Link>
          </div>
          <div className={s.tabs} role="tablist" aria-label="Dress the page for a function" ref={tabsRef} onKeyDown={onTabKey}>
            {FUNCTIONS.map((x) => (
              <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={x.id === fn} aria-controls="dressed" tabIndex={x.id === fn ? 0 : -1} className={s.tab} onClick={() => choose(x.id)}>
                <span className={s.swatch} aria-hidden="true">
                  {x.swatch.map((col) => (
                    <i key={col} style={{ background: col }} />
                  ))}
                </span>
                <Glyph id={x.id} />
                <span className={s.tabText}>
                  <span className={s.tabName}>{x.name}</span>
                  <span className={s.tabNote}>
                    {x.when}. {x.change}.
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <div className={s.scenes} id="function">
          {FUNCTIONS.map((x, i) => (
            <Scene key={x.id} x={x} index={i} />
          ))}
        </div>

        <Courtyard />

        <section className={s.cost} id="cost">
          <div className="trim" />
          <Valance />
          <div className={s.costIn}>
            <h2>What will it cost?</h2>
            <p className={s.costSum}>
              <span className="num" aria-hidden="true">
                <Money>{moneyRange(lo, hi)}</Money>
              </span>
              <span className="sr-only" aria-live="polite">
                {moneyRange(q.low, q.high)}
              </span>
            </p>
            <p className={s.costNote}>All four functions, classic styling. An estimate, not a quote.</p>
            <div className={s.blocks}>
              <div className={s.block}>
                <label htmlFor="q-guests">
                  Guests
                  <output className="num" htmlFor="q-guests">
                    {group(guests)}
                  </output>
                </label>
                <input id="q-guests" type="range" min={GUESTS_MIN} max={GUESTS_MAX} step={10} value={guests} onChange={(e) => setGuests(Number(e.target.value))} style={css({ '--fill': `${((guests - GUESTS_MIN) / (GUESTS_MAX - GUESTS_MIN)) * 100}%` })} />
              </div>
              <fieldset className={`${s.block} ${s.cityBlock}`}>
                <legend>City</legend>
                <div className={s.cityRow}>
                  {CITIES.map((c) => (
                    <label key={c.id} className={s.city} data-on={city === c.id || undefined}>
                      <input type="radio" name="q-city" checked={city === c.id} onChange={() => setCity(c.id)} />
                      {c.name}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Link className={`${s.block} ${s.go}`} href={`/plan/?${encodePlan(quick)}`}>
                <span>
                  Open the full planner
                  <small>Eight lines to adjust, and a link to send to the family.</small>
                </span>
                <Arrow />
              </Link>
            </div>
          </div>
        </section>

        <section className={s.contact} id="contact">
          <DiyaRow />
          <div className={s.contactGrid}>
            <div className={s.contactSide}>
              <h2>Come by the studio, or start with a number.</h2>
              <p>The quickest way to a real conversation is a plan. Build one, then send it from the same page.</p>
              <Link className="btn" href="/plan/#enquiry">
                Plan and enquire
                <Arrow />
              </Link>
              <p className={s.fine}>This is a concept website: the studio is fictional, and the phone number and email here do not work.</p>
            </div>
            {/* the studio's details, printed like a wedding card that comes out of its envelope */}
            <div className={s.invite} ref={cardRef} data-in={cardSeen || undefined}>
              <div className={s.envBack} aria-hidden="true" />
              <div className={s.card}>
                <div className={s.cardTop} aria-hidden="true">
                  <svg className={s.cardArt} viewBox="0 0 320 120" aria-hidden="true" focusable="false">
                    <g fill="none" stroke="#FFD65C" strokeLinecap="round">
                      <path d="M6 118C8 92 30 88 34 72C54 76 60 58 76 52C92 58 108 40 120 34C136 38 150 24 160 8C170 24 184 38 200 34C212 40 228 58 244 52C260 58 266 76 286 72C290 88 312 92 314 118" strokeWidth="2.4" />
                      <path d="M18 118C20 100 38 98 43 83C62 86 68 69 82 63C98 67 112 51 124 45C140 48 152 37 160 24C168 37 180 48 196 45C208 51 222 67 238 63C252 69 258 86 277 83C282 98 300 100 302 118" strokeWidth="5" strokeDasharray=".1 9" />
                    </g>
                  </svg>
                  <span className={s.cardFlower} />
                </div>
                <p className={s.cardName}>{STUDIO.name}</p>
                <dl>
                  <div>
                    <dt>Studio</dt>
                    <dd>{STUDIO.address}</dd>
                  </div>
                  <div>
                    <dt>Hours</dt>
                    <dd>{STUDIO.hours}</dd>
                  </div>
                  <div>
                    <dt>Phone</dt>
                    <dd className="num">{STUDIO.phone}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{STUDIO.email}</dd>
                  </div>
                </dl>
              </div>
              <div className={s.envFront} aria-hidden="true">
                <i />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {cloth && <div className={s.cloth} style={{ background: FN_BY_ID[cloth].ground, color: FN_BY_ID[cloth].ground, borderColor: EDGE[cloth] }} aria-hidden="true" />}
    </div>
  )
}
