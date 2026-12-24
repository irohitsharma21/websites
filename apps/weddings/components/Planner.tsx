'use client'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { FUNCTIONS, type FnId } from '@/content/functions'
import {
  ADJ_MAX,
  ADJ_MIN,
  CITIES,
  DEFAULT_PLAN,
  decodePlan,
  encodePlan,
  estimate,
  FN_ORDER,
  group,
  GUESTS_MAX,
  GUESTS_MIN,
  moneyRange,
  planSentence,
  STYLES,
  type LineId,
  type Plan,
} from '@/lib/estimate'
import { SITE_URL } from '@/site'
import { Arrow, Glyph, Money } from './Chrome'
import { useTween } from './motion'
import s from './planner.module.css'

const QUICK_GUESTS = [100, 250, 400, 600]
const FORM_INITIAL = { name: '', phone: '', when: '', note: '' }

export default function Planner() {
  const [plan, setPlan] = useState<Plan>(DEFAULT_PLAN)
  const [ready, setReady] = useState(false)
  const [fromLink, setFromLink] = useState(false)
  const [copy, setCopy] = useState<'idle' | 'done' | 'failed'>('idle')
  const [canShare, setCanShare] = useState(false)
  const [formH, setFormH] = useState(0)

  useEffect(() => {
    const p = decodePlan(window.location.search)
    if (p) {
      setPlan(p)
      setFromLink(true)
    }
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
    // the planner wears whatever the home page was last dressed in
    try {
      const f = sessionStorage.getItem('cr-fn')
      if (f === 'mehndi' || f === 'sangeet' || f === 'reception') document.documentElement.setAttribute('data-fn', f)
      else document.documentElement.removeAttribute('data-fn')
    } catch {
      /* private mode */
    }
    setReady(true)
  }, [])
  const query = encodePlan(plan)
  useEffect(() => {
    if (!ready) return
    window.history.replaceState(null, '', `${window.location.pathname}?${query}${window.location.hash}`)
  }, [query, ready])

  const e = useMemo(() => estimate(plan), [plan])
  const url = `${ready ? window.location.origin : SITE_URL}/plan/?${query}`
  const sentence = planSentence(plan)
  const total = moneyRange(e.low, e.high)
  const none = plan.fns.length === 0
  const runLow = useTween(e.low)
  const runHigh = useTween(e.high)
  const touched = Object.values(plan.adj).some((n) => n) || plan.off.length > 0
  const shareText = `Wedding budget estimate from Chaar Rasmein: ${sentence}. About ${total}.`

  const set = (patch: Partial<Plan>) => {
    setPlan((p) => ({ ...p, ...patch }))
    setCopy('idle')
  }
  const toggleFn = (id: FnId) => set({ fns: plan.fns.includes(id) ? plan.fns.filter((x) => x !== id) : FN_ORDER.filter((x) => x === id || plan.fns.includes(x)) })
  const nudge = (id: LineId, by: number) => {
    const next = Math.max(ADJ_MIN, Math.min(ADJ_MAX, (plan.adj[id] ?? 0) + by))
    set({ adj: { ...plan.adj, [id]: next } })
  }
  const toggleLine = (id: LineId) => set({ off: plan.off.includes(id) ? plan.off.filter((x) => x !== id) : [...plan.off, id] })

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopy('done')
    } catch {
      const field = document.getElementById('share-url') as HTMLInputElement | null
      field?.focus()
      field?.select()
      setCopy('failed')
    }
  }
  const nativeShare = async () => {
    try {
      await navigator.share({ title: 'Wedding budget plan', text: shareText, url })
    } catch {
      /* closed by the visitor */
    }
  }

  const form = useDemoForm({
    initial: FORM_INITIAL,
    validators: {
      name: rules.required('Tell us your name'),
      phone: all(rules.required('Add a mobile number we can call'), rules.phoneIN()),
      when: rules.required('A month and year is enough'),
      note: rules.maxLength(600),
    },
  })

  return (
    <div className={s.wrap}>
      <div className={s.head}>
        <h1>Budget planner</h1>
        <p>
          Pick the functions, the guest count, the city and how far you want to go. Every figure is an <strong>estimate</strong> built from typical vendor rates in north India. It is not a quote.
        </p>
        {fromLink && (
          <p className={s.notice} role="status">
            This plan was opened from a link. Change anything you like: the link at the bottom updates as you go.
          </p>
        )}
      </div>

      <div className={s.grid}>
        <div className={s.controls}>
          <fieldset className={s.set}>
            <legend>Functions</legend>
            <div className={s.fns}>
              {FUNCTIONS.map((f) => {
                const on = plan.fns.includes(f.id)
                return (
                  <label key={f.id} className={s.fn} data-on={on || undefined}>
                    <input type="checkbox" checked={on} onChange={() => toggleFn(f.id)} />
                    <Glyph id={f.id} size={24} />
                    <span className={s.fnName}>{f.name}</span>
                    <span className={s.fnWhen}>{f.when}</span>
                    <span className={s.tick} aria-hidden="true" />
                  </label>
                )
              })}
            </div>
          </fieldset>

          <fieldset className={s.set}>
            <legend>Guests</legend>
            <div className={s.guests}>
              <label htmlFor="p-guests" className={s.sr}>
                Number of guests
              </label>
              <output htmlFor="p-guests" className={`${s.big} num`}>
                {group(plan.guests)}
              </output>
              <input
                id="p-guests"
                className={s.range}
                type="range"
                min={GUESTS_MIN}
                max={GUESTS_MAX}
                step={10}
                value={plan.guests}
                onChange={(ev) => set({ guests: Number(ev.target.value) })}
                style={{ '--fill': `${((plan.guests - GUESTS_MIN) / (GUESTS_MAX - GUESTS_MIN)) * 100}%` } as CSSProperties}
              />
              <div className={s.chips}>
                {QUICK_GUESTS.map((n) => (
                  <button key={n} type="button" className={s.chip} aria-pressed={plan.guests === n} onClick={() => set({ guests: n })}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </fieldset>

          <fieldset className={s.set}>
            <legend>City</legend>
            <div className={s.cities}>
              {CITIES.map((c) => (
                <label key={c.id} className={s.opt} data-on={plan.city === c.id || undefined}>
                  <input type="radio" name="city" checked={plan.city === c.id} onChange={() => set({ city: c.id })} />
                  <span>{c.name}</span>
                </label>
              ))}
            </div>
            <p className={s.note}>{CITIES.find((c) => c.id === plan.city)?.note}</p>
          </fieldset>

          <fieldset className={s.set}>
            <legend>Style</legend>
            <div className={s.styles}>
              {STYLES.map((st) => (
                <label key={st.id} className={`${s.opt} ${s.style}`} data-on={plan.style === st.id || undefined}>
                  <input type="radio" name="style" checked={plan.style === st.id} onChange={() => set({ style: st.id })} />
                  <span className={s.styleName}>{st.name}</span>
                  <span className={s.styleNote}>{st.note}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <section className={s.bill} id="estimate" aria-labelledby="bill-h">
          <div className="trim" />
          <div className={s.billIn}>
            <h2 id="bill-h">Your estimate</h2>
            <p className={s.sentence}>{sentence}.</p>

            {none ? (
              <p className={s.empty}>Choose at least one function and the eight lines will fill in.</p>
            ) : (
              <ul className={s.lines}>
                {e.lines.map((l) => {
                  const dead = !l.applies
                  const pct = l.step === 0 ? 'as estimated' : `${l.step > 0 ? '+' : '−'}${Math.abs(l.step) * 10}%`
                  return (
                    <li key={l.id} className={s.line} data-off={l.off || dead || undefined}>
                      <div className={s.lineTop}>
                        <span className={s.lineName}>{l.label}</span>
                        <span className={`${s.lineSum} num`}>{dead ? 'not included' : l.off ? 'left out' : <Money>{moneyRange(l.low, l.high)}</Money>}</span>
                      </div>
                      <p className={s.lineNote}>{l.note}</p>
                      {!dead && (
                        <div className={s.lineCtl}>
                          <div className={s.stepper} role="group" aria-label={`Adjust ${l.label.toLowerCase()}`}>
                            <button type="button" onClick={() => nudge(l.id, -1)} disabled={l.off || l.step <= ADJ_MIN} aria-label={`Lower ${l.label.toLowerCase()} by 10%`}>
                              <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <path d="M2 7h10" />
                              </svg>
                            </button>
                            <span className="num" aria-live="polite">
                              {pct}
                            </span>
                            <button type="button" onClick={() => nudge(l.id, 1)} disabled={l.off || l.step >= ADJ_MAX} aria-label={`Raise ${l.label.toLowerCase()} by 10%`}>
                              <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                                <path d="M2 7h10M7 2v10" />
                              </svg>
                            </button>
                          </div>
                          <label className={s.switch}>
                            <input type="checkbox" checked={!l.off} onChange={() => toggleLine(l.id)} />
                            <span className={s.track} aria-hidden="true" />
                            <span>Include</span>
                          </label>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}

            <div className={s.total}>
              <span>Total estimate</span>
              <strong className="num" aria-hidden="true">
                {none ? '₹0' : <Money>{moneyRange(runLow, runHigh)}</Money>}
              </strong>
              <span className="sr-only" aria-live="polite">
                {none ? 'Nothing chosen yet' : total}
              </span>
              {!none && (
                <small className="num">
                  About {moneyRange(e.perGuestLow, e.perGuestHigh)} a guest
                </small>
              )}
            </div>
            <p className={s.small}>
              Estimates only. A real quote depends on the date, the venue and what the flower market is doing that week. Rooms, travel, outfits, jewellery and gifts are not included.
            </p>
            {touched && (
              <button type="button" className={`link ${s.reset}`} onClick={() => set({ adj: {}, off: [] })}>
                Reset my adjustments
              </button>
            )}
          </div>
        </section>
      </div>

      <div className={s.lower}>
        <section className={s.share} aria-labelledby="share-h">
          <h2 id="share-h">Share this plan</h2>
          <p>The whole plan lives in the link. Whoever opens it sees these numbers and can change them.</p>
          <label htmlFor="share-url" className={s.sr}>
            Link to this plan
          </label>
          <input id="share-url" className={s.url} readOnly value={url} onFocus={(ev) => ev.currentTarget.select()} />
          <div className={s.shareRow}>
            <button type="button" className="btn" onClick={copyLink}>
              {copy === 'done' ? 'Link copied' : 'Copy link'}
            </button>
            {canShare && (
              <button type="button" className={s.ghost} onClick={nativeShare}>
                Share…
              </button>
            )}
            <a className={s.ghost} href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp
            </a>
          </div>
          <p className={s.status} role="status">
            {copy === 'done' ? 'Copied. Paste it into a message to the family.' : copy === 'failed' ? 'Copying is blocked here. The link is selected: copy it by hand.' : ''}
          </p>
        </section>

        <section className={s.enquiry} id="enquiry" aria-labelledby="enq-h">
          <h2 id="enq-h">Send it as an enquiry</h2>
          {form.status === 'success' ? (
            <div className={s.doneWrap} style={{ minHeight: formH || undefined }}>
            <div className={s.done} role="status">
              <h3>Thank you, {form.values.name.trim().split(' ')[0]}.</h3>
              <p>
                <strong>This is a demo: nothing was sent and no enquiry was made.</strong> On a real site the studio would now have your plan ({sentence}, about {total}) and would call you within a working day.
              </p>
              <button type="button" className="link" onClick={form.reset}>
                Start another enquiry
              </button>
            </div>
            </div>
          ) : (
            <form
              ref={form.formRef}
              onSubmit={(ev) => {
                setFormH(form.formRef.current?.offsetHeight ?? 0)
                form.submit(ev)
              }}
              noValidate
              className={s.form}
            >
              <p className={s.attached}>
                Attached: {sentence}, about <span className="num">{total}</span>.
              </p>
              <div className={s.f}>
                <label htmlFor="e-name">Your name</label>
                <input type="text" autoComplete="name" {...form.field('name', 'e')} />
                {form.errors.name && (
                  <p className={s.err} id="e-name-error">
                    {form.errors.name}
                  </p>
                )}
              </div>
              <div className={s.f}>
                <label htmlFor="e-phone">Mobile number</label>
                <input type="tel" inputMode="tel" autoComplete="tel" placeholder="10 digits" {...form.field('phone', 'e')} />
                {form.errors.phone && (
                  <p className={s.err} id="e-phone-error">
                    {form.errors.phone}
                  </p>
                )}
              </div>
              <div className={s.f}>
                <label htmlFor="e-when">When is the wedding?</label>
                <input type="text" placeholder="e.g. November 2027" {...form.field('when', 'e')} />
                {form.errors.when && (
                  <p className={s.err} id="e-when-error">
                    {form.errors.when}
                  </p>
                )}
              </div>
              <div className={s.f}>
                <label htmlFor="e-note">
                  Anything we should know <span className={s.optional}>(optional)</span>
                </label>
                <textarea rows={3} {...form.field('note', 'e')} />
                {form.errors.note && (
                  <p className={s.err} id="e-note-error">
                    {form.errors.note}
                  </p>
                )}
              </div>
              {form.formError && (
                <p className={s.err} role="alert">
                  {form.formError}
                </p>
              )}
              <div className={s.submit}>
                <button type="submit" className="btn" disabled={form.status === 'submitting'}>
                  {form.status === 'submitting' ? 'Sending…' : 'Send enquiry'}
                  <Arrow />
                </button>
                <p className={s.small}>Demo form: nothing is sent or stored, and nobody will call.</p>
              </div>
            </form>
          )}
        </section>
      </div>

      <a className={s.sticky} href="#estimate" data-foot-bar="">
        <span>Estimate</span>
        <strong className="num">{none ? 'Choose a function' : <Money>{total}</Money>}</strong>
      </a>
    </div>
  )
}
