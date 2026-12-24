'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { FN_BY_ID, FUNCTIONS, STEPS, STUDIO, type FnId } from '@/content/functions'
import { CITIES, DEFAULT_PLAN, encodePlan, estimate, FN_ORDER, GUESTS_MAX, GUESTS_MIN, group, moneyRange, type CityId, type Plan } from '@/lib/estimate'
import { Canopy } from './Canopy'
import { Arrow, Footer, Glyph, Header, Money } from './Chrome'
import s from './home.module.css'

const EDGE: Record<FnId, string> = { haldi: '#B5124E', mehndi: '#8C3410', sangeet: '#FFC95C', reception: '#9E1045' }
const TYPICAL: Plan = { ...DEFAULT_PLAN, guests: 150, city: 'jai', style: 2 }
const SOLO = Object.fromEntries(
  FN_ORDER.map((id) => {
    const e = estimate({ ...TYPICAL, fns: [id] })
    return [id, moneyRange(e.low, e.high)]
  }),
) as Record<FnId, string>
const ALL_FOUR = (() => {
  const e = estimate(TYPICAL)
  return moneyRange(e.low, e.high)
})()
const CLOTH_MS = 860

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
  const f = FN_BY_ID[fn]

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

  // sections arrive once, each in its own way (see [data-reveal] in the stylesheet)
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.setAttribute('data-in', '1'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute('data-in', '1')
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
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

  // the small estimator
  const [guests, setGuests] = useState(250)
  const [city, setCity] = useState<CityId>('jai')
  const quick: Plan = { ...DEFAULT_PLAN, guests, city }
  const q = estimate(quick)
  const lower = f.name.toLowerCase()

  return (
    <div className={s.page}>
      <Header home />
      <main id="main">
        <section className={s.hero}>
          <div className={`trim ${s.rail}`} />
          <Canopy key={fn} fn={fn} leaving={cloth !== null} late={changes > 0} />
          <div className={s.heroText} id="dressed" role="tabpanel" aria-labelledby={`tab-${fn}`}>
            <h1>{f.headline}</h1>
            <p className={s.lede}>{f.lede}</p>
            <div className={s.actions}>
              <Link className="btn" href={`/plan/?f=${f.code}&g=150&c=jai&s=2`}>
                Estimate a {lower}
                <Arrow />
              </Link>
              <a className="link" href="#function">
                What goes up
              </a>
            </div>
            <p className={s.hint}>
              <svg width="12" height="16" viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 1v13M1 9l5 5 5-5" />
              </svg>
              Choose a function below and the page is dressed for it.
            </p>
          </div>
        </section>

        <section id="function" className={s.sheet}>
          <div className={s.sheetHead}>
            <h2>{f.putUpTitle}</h2>
            <p className={s.typical}>
              For 150 guests in Jaipur with classic styling, a {lower} usually comes to <strong className="num">{SOLO[fn]}</strong>. That is an estimate, not a quote.
            </p>
            <Link className="link" href={`/plan/?f=${f.code}&g=150&c=jai&s=2`}>
              Change the numbers in the planner
            </Link>
          </div>
          <ul className={s.putUp} data-reveal="list">
            {f.putUp.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className={s.hours} data-reveal="hours">
            <h3>{f.hoursTitle}</h3>
            <ol>
              {f.hours.map(([time, what]) => (
                <li key={time}>
                  <span className={`${s.time} num`}>{time}</span>
                  <span>{what}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="trim" />
        <section className={s.all} id="four">
          <div className={s.allHead}>
            <h2>Four functions, one team</h2>
            <p>Book one function or all four. Figures are for 150 guests in Jaipur with classic styling, and they are estimates. Tap a name to see the page dressed for it.</p>
          </div>
          <div className={s.rows} data-reveal="rows">
            {FUNCTIONS.map((x) => (
              <div key={x.id} className={s.row} data-on={x.id === fn || undefined}>
                <button type="button" className={s.rowName} onClick={() => choose(x.id)} aria-pressed={x.id === fn}>
                  <Glyph id={x.id} size={28} />
                  {x.name}
                </button>
                <span className={s.rowWhen}>
                  {x.when}. {x.change}.
                </span>
                <span className={`${s.rowSum} num`}>{SOLO[x.id]}</span>
                <Link className={`link ${s.rowLink}`} href={`/plan/?f=${x.code}&g=150&c=jai&s=2`}>
                  Plan it<span className="sr-only"> for the {x.name.toLowerCase()}</span>
                </Link>
              </div>
            ))}
            <div className={`${s.row} ${s.rowTotal}`}>
              <span className={s.rowName}>All four</span>
              <span className={s.rowWhen}>One planning fee across the lot.</span>
              <span className={`${s.rowSum} num`}>{ALL_FOUR}</span>
              <Link className={`link ${s.rowLink}`} href={`/plan/?${encodePlan(TYPICAL)}`}>
                Plan it<span className="sr-only"> for all four functions</span>
              </Link>
            </div>
          </div>
        </section>

        <section className={s.how} id="how">
          <h2>How we work, by the calendar</h2>
          <ol className={s.steps} data-reveal="steps">
            {STEPS.map((step) => (
              <li key={step.when}>
                <h3>{step.when}</h3>
                <p>{step.what}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.quick} id="cost">
          <div className="trim" />
          <div className={s.quickIn}>
            <div>
              <h2>What will it cost? Roughly this.</h2>
              <p className={s.quickLede}>Move the guest count and pick a city. The full planner breaks it into eight lines you can adjust, and gives you a link to send to the family.</p>
            </div>
            <div className={s.quickBox}>
              <div className={s.field}>
                <label htmlFor="q-guests">
                  Guests <output className="num" htmlFor="q-guests">{group(guests)}</output>
                </label>
                <input
                  id="q-guests"
                  type="range"
                  min={GUESTS_MIN}
                  max={GUESTS_MAX}
                  step={10}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  style={{ '--fill': `${((guests - GUESTS_MIN) / (GUESTS_MAX - GUESTS_MIN)) * 100}%` } as CSSProperties}
                />
              </div>
              <div className={s.field}>
                <label htmlFor="q-city">City</label>
                <select id="q-city" value={city} onChange={(e) => setCity(e.target.value as CityId)}>
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <p className={s.quickTotal} aria-live="polite">
                <span className="num">
                  <Money>{moneyRange(q.low, q.high)}</Money>
                </span>
                <small>all four functions, classic styling. An estimate, not a quote.</small>
              </p>
              <Link className="btn" href={`/plan/?${encodePlan(quick)}`}>
                Open the full planner
                <Arrow />
              </Link>
            </div>
          </div>
          <div className={`trim ${s.flip}`} />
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
              <p>The quickest way to a real conversation is a plan. Build one in the planner, then send it as an enquiry from the same page.</p>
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

      {cloth && <div className={s.cloth} style={{ background: FN_BY_ID[cloth].ground, color: FN_BY_ID[cloth].ground, borderColor: EDGE[cloth] }} aria-hidden="true" />}
    </div>
  )
}
