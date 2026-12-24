'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { formatINR } from '@rohit/kit/inr'
import { useInView } from '@rohit/kit/in-view'
import { addOns, treks, type Grade } from '../../content/treks'
import {
  DEFAULT_STATE,
  FITNESS,
  GROUP_MAX,
  GROUP_MIN,
  MONTHS,
  MONTHS_SHORT,
  addOnAvailable,
  advice,
  clampState,
  decode,
  describe,
  encode,
  itinerary,
  price,
  trekOf,
  withTrek,
  type Advice,
  type PlanDay,
  type TripState,
} from '../../lib/trip'
import s from './Planner.module.css'

const metres = (n: number) => `${n.toLocaleString('en-IN')} m`
const hoursText = (h: number) => (h === 1 ? '1 hour' : `${h} hours`)

type Enquiry = { name: string; phone: string; email: string; start: string; note: string }
const INITIAL: Enquiry = { name: '', phone: '', email: '', start: '', note: '' }
const VALIDATORS = {
  name: all<Enquiry>(rules.required('Tell us your name'), rules.minLength(2, 'That looks too short for a name')),
  phone: all<Enquiry>(rules.required('We need a mobile number to call you back'), rules.phoneIN()),
  email: rules.email('That email address does not look right'),
  start: all<Enquiry>(rules.required('Pick a rough start date'), rules.notPast('Choose today or a later date')),
  note: rules.maxLength(500, 'Keep the note under 500 characters'),
}

/** Number that eases to its new value (jumps when the visitor prefers reduced motion). */
function useEased(target: number) {
  const [value, setValue] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    if (from === target) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = target
      setValue(target)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 480)
      const now = Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3)))
      current.current = now
      setValue(now)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return value
}

function Peaks({ grade }: { grade: Grade }) {
  const n = grade === 'Easy' ? 1 : grade === 'Moderate' ? 2 : 3
  return (
    <svg width="27" height="12" viewBox="0 0 27 12" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${1 + i * 8.5} 11l4-9.5 4 9.5z`} fill={i < n ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      ))}
    </svg>
  )
}
const Arrow = () => (
  <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
    <path d="M1 6h15M11 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const Warn = () => (
  <svg className={s.tipIcon} width="18" height="16" viewBox="0 0 18 16" aria-hidden="true">
    <path d="M9 1.5 17 15H1z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M9 6.2v4.2M9 12.4v.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
)

function Tips({ list, about }: { list: Advice[]; about: Advice['about'] }) {
  const mine = list.filter((t) => t.about === about)
  return (
    <div className={s.tips} aria-live="polite">
      {mine.map((t) => (
        <p key={t.text} className={s.tip} data-tone={t.tone}>
          {t.tone === 'warn' && <Warn />}
          <span>{t.text}</span>
        </p>
      ))}
    </div>
  )
}

function Stepper(p: { id: string; label: string; value: number; min: number; max: number; one: string; many: string; onChange: (n: number) => void; hint?: string }) {
  return (
    <div className={s.stepper} role="group" aria-labelledby={`${p.id}-label`}>
      <span id={`${p.id}-label`} className={s.legend}>{p.label}</span>
      <div className={s.stepRow}>
        <button type="button" className={s.stepBtn} onClick={() => p.onChange(p.value - 1)} disabled={p.value <= p.min} aria-label={`One ${p.one} fewer`}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <output className={`${s.stepVal} num`} aria-live="polite">
          <b key={p.value}>{p.value}</b> <span>{p.value === 1 ? p.one : p.many}</span>
        </output>
        <button type="button" className={s.stepBtn} onClick={() => p.onChange(p.value + 1)} disabled={p.value >= p.max} aria-label={`One ${p.one} more`}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
      <p className={s.hint}>{p.hint ?? `${p.min} to ${p.max} ${p.many}`}</p>
    </div>
  )
}

/** Altitude through the trip: start town, each day's high point (if any) and each night's stop.
 *  The line is an SVG stretched to the box; dots and labels are HTML so they stay round and readable at any width. */
function Profile({ plan, start, name }: { plan: PlanDay[]; start: number; name: string }) {
  const alts = [start, ...plan.flatMap((d) => [d.highM ?? d.altM, d.altM])]
  const lo = Math.floor(Math.min(...alts) / 500) * 500
  const hi = Math.max(...alts)
  const x = (i: number) => (100 * i) / plan.length
  const y = (a: number) => 100 * (1 - (a - lo) / Math.max(1, hi - lo))
  const pts: [number, number][] = [[x(0), y(start)]]
  let peak = { x: x(0), y: y(start), alt: start }
  plan.forEach((d, i) => {
    if (d.highM && d.highM > d.altM) {
      pts.push([x(i + 0.5), y(d.highM)])
      if (d.highM > peak.alt) peak = { x: x(i + 0.5), y: y(d.highM), alt: d.highM }
    }
    pts.push([x(i + 1), y(d.altM)])
    if (d.altM > peak.alt) peak = { x: x(i + 1), y: y(d.altM), alt: d.altM }
  })
  const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(2)} ${py.toFixed(2)}`).join(' ')
  return (
    <div className={s.profile} role="img" aria-label={`Altitude through the ${plan.length} days of ${name}: highest point ${metres(peak.alt)}, lowest ${metres(Math.min(...alts))}.`}>
      <div className={s.pBox}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={`${line} L100 100 L0 100Z`} fill="var(--ice-2)" />
          {plan.slice(1).map((d, i) => (
            <path key={d.day} d={`M${x(i + 1)} 0V100`} stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          ))}
          <path d="M0 100H100" stroke="var(--line-2)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path d={line} fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {plan.map((d, i) => (
          <i key={d.day} className={s.pDot} style={{ left: `${x(i + 1)}%`, top: `${y(d.altM)}%` }} />
        ))}
        <i className={s.pPeak} style={{ left: `${peak.x}%`, top: `${peak.y}%` }} />
        <span className={`${s.pPeakLabel} num`} data-side={peak.x > 80 ? 'left' : peak.x < 20 ? 'right' : 'mid'} style={{ left: `${peak.x}%`, top: `${peak.y}%` }}>
          {metres(peak.alt)}
        </span>
      </div>
      <div className={`${s.pDays} num`} aria-hidden="true">
        {plan.map((d) => (
          <span key={d.day}>{plan.length > 6 ? d.day : `Day ${d.day}`}</span>
        ))}
      </div>
    </div>
  )
}

function dayMeta(d: PlanDay) {
  const out: string[] = []
  if (d.kind === 'road') out.push(`By road, about ${hoursText(d.hours)}`)
  else if (d.km > 0) out.push(`${d.km} km`, hoursText(d.hours))
  else out.push('No walking')
  if (d.highM && d.highM > d.altM) out.push(`high point ${metres(d.highM)}`)
  out.push(`night at ${metres(d.altM)}`)
  return out
}
const dayTitle = (d: PlanDay) => (d.kind === 'rest' ? d.title.replace(' → ', ' at ') : d.title)

export function Planner() {
  const [state, setState] = useState<TripState>(DEFAULT_STATE)
  const [ready, setReady] = useState(false)
  const [origin, setOrigin] = useState('')
  const [today, setToday] = useState('')
  const dirty = useRef(false)

  // The URL is the saved state: read it once after mount, write it back on every change.
  useEffect(() => {
    dirty.current = window.location.search.length > 1
    setState(decode(window.location.search))
    setOrigin(window.location.origin)
    const t = new Date()
    setToday(`${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`)
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready || !dirty.current) return
    const q = `?${encode(state)}`
    if (window.location.search !== q) window.history.replaceState(null, '', `${window.location.pathname}${q}${window.location.hash}`)
  }, [state, ready])

  const update = useCallback((patch: Partial<TripState>) => {
    dirty.current = true
    setState((prev) => clampState({ ...prev, ...patch }))
  }, [])
  const pickTrek = useCallback((slug: string) => {
    dirty.current = true
    setState((prev) => withTrek(prev, slug))
  }, [])
  const toggleAddOn = useCallback((id: string) => {
    dirty.current = true
    setState((prev) => clampState({ ...prev, addOns: prev.addOns.includes(id) ? prev.addOns.filter((a) => a !== id) : [...prev.addOns, id] }))
  }, [])

  const trek = trekOf(state)
  const plan = useMemo(() => itinerary(state), [state])
  const cost = useMemo(() => price(state), [state])
  const tips = useMemo(() => advice(state), [state])
  const eased = useEased(cost.perPerson)
  const shareUrl = `${origin}/plan/?${encode(state)}`
  const warnings = tips.filter((t) => t.tone === 'warn')
  const planKey = `${state.trek}-${state.days}-${state.addOns.includes('acclim')}`
  const topOf = (d: PlanDay) => d.highM ?? d.altM
  const lowest = Math.min(trek.startAltM ?? plan[0].altM, ...plan.map((d) => d.altM))
  const highest = Math.max(...plan.map(topOf))

  // Share link
  const [copied, setCopied] = useState<'idle' | 'done' | 'manual'>('idle')
  const linkRef = useRef<HTMLInputElement>(null)
  const copyTimer = useRef(0)
  const copy = useCallback(async () => {
    let result: 'done' | 'manual' = 'done'
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      const el = linkRef.current
      el?.focus()
      el?.select()
      try {
        result = document.execCommand('copy') ? 'done' : 'manual'
      } catch {
        result = 'manual'
      }
    }
    setCopied(result)
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied('idle'), result === 'done' ? 2600 : 6000)
  }, [shareUrl])
  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  // Enquiry (demo: useDemoForm sends nothing)
  const [sent, setSent] = useState<{ trip: TripState; values: Enquiry } | null>(null)
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
  }, [state])
  const form = useDemoForm<Enquiry>({ initial: INITIAL, validators: VALIDATORS, delay: 1100, onSuccess: (values) => setSent({ trip: latest.current, values }) })
  const doneRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (form.status === 'success') doneRef.current?.focus()
  }, [form.status])

  // Phone: the price dock hides while the full cost or the enquiry is on screen.
  const costRef = useRef<HTMLElement>(null)
  const enquireRef = useRef<HTMLElement>(null)
  const costSeen = useInView(costRef, { once: false, rootMargin: '0px', threshold: 0.15 })
  const enquireSeen = useInView(enquireRef, { once: false, rootMargin: '0px', threshold: 0.05 })
  const dockHidden = costSeen || enquireSeen

  // Desktop: the sticky summary scrolls inside itself only when it is taller than the window.
  const [sumScrolls, setSumScrolls] = useState(false)
  useEffect(() => {
    const el = costRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const check = () => setSumScrolls(el.scrollHeight > el.clientHeight + 1)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const el = costRef.current
    if (el) setSumScrolls(el.scrollHeight > el.clientHeight + 1)
  }, [cost, tips, copied])

  const sentTrip = sent ? { trek: trekOf(sent.trip), cost: price(sent.trip) } : null

  return (
    <div className={`wrap ${s.page}`}>
      <header className={s.head}>
        <h1 className={s.h1}>Build your trek</h1>
        <p className={s.lede}>
          Pick a route, the days you have and who is coming. You get the plan day by day and an honest price per person, with nothing sent anywhere until you ask.
        </p>
      </header>

      <div className={s.grid}>
        <div className={s.controls}>
          <fieldset className={s.field}>
            <legend className={s.legend}>Which trek?</legend>
            <div className={s.treks}>
              {treks.map((t) => (
                <label key={t.slug} className={s.trek} data-on={state.trek === t.slug}>
                  <input className={s.native} type="radio" name="trek" value={t.slug} checked={state.trek === t.slug} onChange={() => pickTrek(t.slug)} />
                  <span className={s.dot} aria-hidden="true" />
                  <span className={s.trekMain}>
                    <span className={s.trekName}>{t.name}</span>
                    <span className={s.trekWhere}>{t.region}, {t.state}</span>
                  </span>
                  <span className={`${s.trekFacts} num`}>
                    <span>{t.days} days · {metres(t.maxAltM)}</span>
                    <span className={s.grade}><Peaks grade={t.grade} /> {t.grade}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className={s.blurb} key={trek.slug}>{trek.blurb} <span className={s.season}>Season: {trek.season.charAt(0).toLowerCase() + trek.season.slice(1)}.</span></p>
            <Tips list={tips} about="trek" />
          </fieldset>

          <div className={s.pair}>
            <div>
              <Stepper
                id="days"
                label="How many days?"
                value={state.days}
                min={trek.minDays}
                max={trek.maxDays}
                one="day"
                many="days"
                onChange={(n) => update({ days: n })}
                hint={
                  trek.minDays === trek.maxDays
                    ? `Always ${trek.days} days`
                    : `Usually ${trek.days}. ${trek.minDays} to ${trek.maxDays} possible${state.addOns.includes('acclim') ? `; ${cost.days} with the acclimatisation day` : ''}`
                }
              />
              <Tips list={tips} about="days" />
            </div>
            <div>
              <Stepper id="group" label="How many people?" value={state.group} min={GROUP_MIN} max={GROUP_MAX} one="person" many="people" onChange={(n) => update({ group: n })} hint="2 to 12. The price is set for six" />
              <Tips list={tips} about="group" />
            </div>
          </div>

          <fieldset className={s.field}>
            <legend className={s.legend}>How fit is the group?</legend>
            <p className={s.sub}>Answer for the least experienced person. The trek moves at their pace.</p>
            <div className={s.rows}>
              {FITNESS.map((f) => (
                <label key={f.id} className={s.row} data-on={state.fitness === f.id}>
                  <input className={s.native} type="radio" name="fitness" value={f.id} checked={state.fitness === f.id} onChange={() => update({ fitness: f.id })} />
                  <span className={s.dot} aria-hidden="true" />
                  <span className={s.rowMain}>
                    <span className={s.rowName}>{f.name}</span>
                    <span className={s.rowLine}>{f.line}</span>
                  </span>
                </label>
              ))}
            </div>
            <Tips list={tips} about="fitness" />
          </fieldset>

          <fieldset className={s.field}>
            <legend className={s.legend}>Which month?</legend>
            <div className={s.months}>
              {MONTHS.map((name, i) => {
                const n = i + 1
                const open = trek.months.includes(n)
                return (
                  <label key={name} className={s.month} data-on={state.month === n} data-open={open}>
                    <input className={s.native} type="radio" name="month" value={n} checked={state.month === n} onChange={() => update({ month: n })} />
                    <span aria-hidden="true">{MONTHS_SHORT[i]}</span>
                    <span className="vh">{name}{open ? '' : ', not in season'}</span>
                  </label>
                )
              })}
            </div>
            <p className={s.hint}><span className={s.hatch} aria-hidden="true" /> Hatched months are outside the season for {trek.name}.</p>
            <Tips list={tips} about="month" />
          </fieldset>

          <fieldset className={s.field}>
            <legend className={s.legend}>Anything extra?</legend>
            <div className={s.rows}>
              {addOns.map((a) => {
                const blocked = addOnAvailable(trek, a.id)
                const on = state.addOns.includes(a.id)
                return (
                  <label key={a.id} className={s.row} data-on={on} data-off={blocked ? true : undefined}>
                    <input className={s.native} type="checkbox" checked={on} disabled={Boolean(blocked)} onChange={() => toggleAddOn(a.id)} />
                    <span className={s.box} aria-hidden="true">
                      <svg width="14" height="11" viewBox="0 0 14 11"><path d="M1.5 5.5 5 9l7.5-7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                    <span className={s.rowMain}>
                      <span className={s.rowName}>{a.name}</span>
                      <span className={s.rowLine}>{blocked ?? a.note}</span>
                    </span>
                    <span className={`${s.rowPrice} num`}>
                      <b>{formatINR(a.pricePP)}</b>
                      <span>{a.unit}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        </div>

        <aside id="cost" ref={costRef} className={s.sum} aria-labelledby="cost-h" {...(sumScrolls ? { 'data-lenis-prevent': '' } : {})}>
          <h2 id="cost-h" className={s.sumH}>Your trip</h2>
          <p className={s.sumLine}>{describe(state)}</p>
          <p className={s.priceBlock}>
            <span className={s.price} aria-hidden="true">{formatINR(eased)}</span>
            <span className={s.per}>per person, GST included</span>
            <span className="vh" aria-live="polite" aria-atomic="true">{formatINR(cost.perPerson)} per person, GST included</span>
          </p>
          <table className={`${s.table} num`}>
            <caption className="vh">Cost per person</caption>
            <tbody>
              {cost.lines.map((l) => (
                <tr key={l.id}>
                  <th scope="row">
                    {l.label}
                    {l.detail && <small>{l.detail}</small>}
                  </th>
                  <td>{formatINR(l.perPerson)}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">GST at 5%</th>
                <td>{formatINR(cost.gstPP)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Per person</th>
                <td>{formatINR(cost.perPerson)}</td>
              </tr>
              <tr>
                <th scope="row">All {cost.group} of you</th>
                <td>{formatINR(cost.total)}</td>
              </tr>
            </tfoot>
          </table>
          {warnings.length > 0 && (
            <ul className={s.sumWarn}>
              {warnings.map((w) => (
                <li key={w.text}><Warn /> <span>{w.text.split('. ')[0]}.</span></li>
              ))}
            </ul>
          )}
          <p className={s.notIn}>Not included: travel to {trek.startTown ?? 'the start'}, personal insurance, and meals on the road days.</p>
          <div className={s.actions}>
            <a className="btn btn--tent" href="#enquire">Send as an enquiry <Arrow /></a>
            <button type="button" className="btn" onClick={copy} data-done={copied === 'done' ? true : undefined}>
              {copied === 'done' ? (
                <>
                  <svg width="14" height="11" viewBox="0 0 14 11" aria-hidden="true"><path d="M1.5 5.5 5 9l7.5-7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Link copied
                </>
              ) : (
                'Copy share link'
              )}
            </button>
          </div>
          <label className={s.share}>
            <span>Link to this exact plan</span>
            <input ref={linkRef} className="num" readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} />
          </label>
          <p className={s.shareNote} role="status">
            {copied === 'done' ? 'Copied. Paste it in your trek group chat.' : copied === 'manual' ? 'Could not copy on this browser. The link is selected: copy it by hand.' : ''}
          </p>
        </aside>

        <section className={s.plan} aria-labelledby="plan-h">
          <h2 id="plan-h" className={s.h2}>Day by day</h2>
          <p className={s.sub}>{trek.name}: {cost.days} days from {trek.startTown ?? 'the start'}, up to {metres(highest)}.</p>
          <Profile plan={plan} start={trek.startAltM ?? plan[0].altM} name={trek.name} />
          <ol className={s.days} key={planKey}>
            {plan.map((d, i) => (
              <li key={d.day} className={s.day} data-kind={d.kind} data-added={d.added ? true : undefined} style={{ ['--i' as string]: i }}>
                <span className={`${s.dayN} num`}>Day {d.day}</span>
                <div className={s.dayBody}>
                  <h3 className={s.dayTitle}>{dayTitle(d)}{d.added && <span className={s.addedTag}>added</span>}</h3>
                  <p className={`${s.dayMeta} num`}>{dayMeta(d).join(' · ')}</p>
                  <p className={s.dayNote}>{d.note}</p>
                </div>
                <span className={s.dayBar} aria-hidden="true">
                  <i data-top={topOf(d) === highest ? true : undefined} style={{ height: `${Math.max(6, Math.round(100 * ((topOf(d) - lowest) / Math.max(1, highest - lowest))))}%` }} />
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section id="enquire" ref={enquireRef} className={s.enquire} aria-labelledby="enquire-h">
          {form.status === 'success' && sent && sentTrip ? (
            <div className={s.done}>
              <h2 id="enquire-h" ref={doneRef} tabIndex={-1} className={s.h2}>That is the enquiry we would get.</h2>
              <p className={s.demoDone}>This is a demo: nothing was sent and no booking was made.</p>
              <dl className={`${s.recap} num`}>
                <div><dt>Trek</dt><dd>{describe(sent.trip)}</dd></div>
                <div><dt>Fitness</dt><dd>{FITNESS.find((f) => f.id === sent.trip.fitness)?.name}</dd></div>
                <div><dt>Extras</dt><dd>{sent.trip.addOns.length ? addOns.filter((a) => sent.trip.addOns.includes(a.id)).map((a) => a.name).join(', ') : 'None'}</dd></div>
                <div><dt>Price</dt><dd>{formatINR(sentTrip.cost.perPerson)} per person, {formatINR(sentTrip.cost.total)} for {sentTrip.cost.group}</dd></div>
                <div><dt>Name</dt><dd>{sent.values.name}</dd></div>
                <div><dt>Mobile</dt><dd>{sent.values.phone}</dd></div>
                {sent.values.email && <div><dt>Email</dt><dd>{sent.values.email}</dd></div>}
                <div><dt>Start date</dt><dd>{new Date(`${sent.values.start}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</dd></div>
                {sent.values.note && <div><dt>Note</dt><dd>{sent.values.note}</dd></div>}
              </dl>
              <button type="button" className="btn" onClick={() => { form.reset(); setSent(null) }}>Change something and try again</button>
            </div>
          ) : (
            <>
              <h2 id="enquire-h" className={s.h2}>Send this plan to us</h2>
              <p className={s.sub}>The plan above goes with it: {describe(state)}, {formatINR(cost.perPerson)} per person.</p>
              <form ref={form.formRef} className={s.form} onSubmit={form.submit} noValidate>
                <div className={s.f}>
                  <label htmlFor="e-name">Your name</label>
                  <input {...form.field('name', 'e')} type="text" autoComplete="name" />
                  {form.errors.name && <p id="e-name-error" className={s.err}>{form.errors.name}</p>}
                </div>
                <div className={s.f}>
                  <label htmlFor="e-phone">Mobile number</label>
                  <input {...form.field('phone', 'e')} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" />
                  {form.errors.phone && <p id="e-phone-error" className={s.err}>{form.errors.phone}</p>}
                </div>
                <div className={s.f}>
                  <label htmlFor="e-email">Email <span className={s.opt}>optional</span></label>
                  <input {...form.field('email', 'e')} type="email" autoComplete="email" />
                  {form.errors.email && <p id="e-email-error" className={s.err}>{form.errors.email}</p>}
                </div>
                <div className={s.f}>
                  <label htmlFor="e-start">Rough start date</label>
                  <input {...form.field('start', 'e')} type="date" min={today || undefined} />
                  {form.errors.start && <p id="e-start-error" className={s.err}>{form.errors.start}</p>}
                </div>
                <div className={`${s.f} ${s.wide}`}>
                  <label htmlFor="e-note">Anything we should know <span className={s.opt}>optional</span></label>
                  <textarea {...form.field('note', 'e')} rows={3} placeholder="Ages, a bad knee, vegetarian or Jain food, a birthday on the pass…" />
                  {form.errors.note && <p id="e-note-error" className={s.err}>{form.errors.note}</p>}
                </div>
                {form.status === 'error' && form.formError && <p className={`${s.formErr} ${s.wide}`} role="alert">{form.formError}</p>}
                <div className={`${s.submit} ${s.wide}`}>
                  <button type="submit" className="btn btn--tent" disabled={form.status === 'submitting'} data-busy={form.status === 'submitting' ? true : undefined}>
                    {form.status === 'submitting' ? (<><span className={s.spin} aria-hidden="true" /> Checking the plan…</>) : (<>Send enquiry <Arrow /></>)}
                  </button>
                  <p className={s.demo}>Demo form: nothing is sent.</p>
                </div>
              </form>
            </>
          )}
        </section>
      </div>

      <div className={s.dock} data-hidden={dockHidden ? true : undefined} aria-hidden={dockHidden}>
        <p className="num"><b>{formatINR(cost.perPerson)}</b> <span>per person · {cost.days} days · {cost.group} people</span></p>
        <a className="btn btn--ink" href="#cost" tabIndex={dockHidden ? -1 : undefined}>See the cost</a>
      </div>
    </div>
  )
}
