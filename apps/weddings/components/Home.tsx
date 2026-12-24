'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { FN_BY_ID, FUNCTIONS, STEPS, STUDIO, type Fn, type FnId } from '@/content/functions'
import { CITIES, DEFAULT_PLAN, encodePlan, estimate, FN_ORDER, GUESTS_MAX, GUESTS_MIN, group, moneyRange, type CityId, type Plan } from '@/lib/estimate'
import { Backdrop, Canopy } from './Canopy'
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

/** One ceremony as a full-screen scene: it slides over the one before, and its ornaments arrive as you get there. */
function Scene({ x, index }: { x: Fn; index: number }) {
  const [ref, seen] = useSeen<HTMLElement>('0px 0px -35% 0px')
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
  return (
    <section ref={ref} className={s.scene} data-fn={x.id} data-seen={seen || undefined} style={css({ top: `${top}px`, zIndex: index + 1, '--fs': x.fs })} aria-labelledby={`scene-${x.id}`}>
      <div className="trim" />
      {seen && <Canopy fn={x.id} />}
      <div className={s.sceneIn}>
        <div className={s.sceneHead}>
          <p className={s.sceneWhen}>
            <Glyph id={x.id} size={22} />
            {x.when}. {x.change}.
          </p>
          <h2 id={`scene-${x.id}`} className={s.sceneName}>
            {x.name}
          </h2>
          <p className={s.sceneLine}>{x.headline}</p>
        </div>
        <ul className={s.putUp}>
          {x.putUp.slice(0, 4).map((item) => (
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
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }

  // the cost block
  const [guests, setGuests] = useState(250)
  const [city, setCity] = useState<CityId>('jai')
  const quick: Plan = { ...DEFAULT_PLAN, guests, city }
  const q = estimate(quick)
  const lo = useTween(q.low)
  const hi = useTween(q.high)
  const [howRef, howSeen] = useSeen<HTMLOListElement>()
  const lower = f.name.toLowerCase()

  return (
    <div className={s.page}>
      <Header home />
      <main id="main">
        <section className={s.hero} ref={heroRef}>
          <div className={`trim ${s.rail}`} />
          <Backdrop key={`b-${fn}`} fn={fn} late={changes > 0} />
          <h1 key={fn} className={s.name} aria-label={`${f.name}. ${f.headline}`} style={css({ '--fs': f.fs, '--fsm': f.fsm })}>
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

        <section className={s.how} id="how">
          <div className="trim" />
          <div className={s.howIn}>
            <h2>
              From the first call
              <br />
              to the last chair.
            </h2>
            <ol className={s.steps} ref={howRef} data-in={howSeen || undefined}>
              {STEPS.map((step, i) => (
                <li key={step.when} style={css({ '--i': i })}>
                  <span className={s.bead} aria-hidden="true" />
                  <h3>{step.when}</h3>
                  <p>{step.what}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={s.cost} id="cost">
          <div className="trim" />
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
          <h2>Come by the studio, or start with a number.</h2>
          <div className={s.contactGrid}>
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
            <div className={s.contactSide}>
              <p>The quickest way to a real conversation is a plan. Build one, then send it as an enquiry from the same page.</p>
              <Link className="btn" href="/plan/#enquiry">
                Plan and enquire
                <Arrow />
              </Link>
              <p className={s.fine}>This is a concept website: the studio is fictional, and the phone number and email above do not work.</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {cloth && <div className={s.cloth} style={{ background: FN_BY_ID[cloth].ground, color: FN_BY_ID[cloth].ground, borderColor: EDGE[cloth] }} aria-hidden="true" />}
    </div>
  )
}
