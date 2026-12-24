'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { firm, modes, windows } from '@/content/firm'
import { typeset } from '@/lib/typeset'
import c from './consult.module.css'

type Values = {
  matter: string
  about: string
  mode: string
  day: string
  slot: string
  name: string
  phone: string
  email: string
  other: string
  consent: string
}
const INITIAL: Values = { matter: '', about: '', mode: '', day: '', slot: '', name: '', phone: '', email: '', other: '', consent: '' }

// Days the courts and chambers are shut every year (month-day).
const HOLIDAYS = new Set(['01-26', '08-15', '10-02', '12-25'])
interface Day {
  iso: string
  wd: string
  d: number
  mon: string
  kind: 'weekday' | 'saturday' | 'closed'
  long: string
}
function nextDays(n: number): Day[] {
  const out: Day[] = []
  const t = new Date()
  for (let i = 1; i <= n; i++) {
    const x = new Date(t.getFullYear(), t.getMonth(), t.getDate() + i)
    const md = `${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
    const dow = x.getDay()
    out.push({
      iso: `${x.getFullYear()}-${md}`,
      wd: x.toLocaleDateString('en-IN', { weekday: 'short' }),
      d: x.getDate(),
      mon: x.toLocaleDateString('en-IN', { month: 'short' }),
      kind: dow === 0 || HOLIDAYS.has(md) ? 'closed' : dow === 6 ? 'saturday' : 'weekday',
      long: x.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    })
  }
  return out
}

export function ConsultForm({ matters, about }: { matters: { slug: string; name: string }[]; about: Record<string, [string, string]> }) {
  const [days, setDays] = useState<Day[] | null>(null)
  const [carried, setCarried] = useState<string | null>(null)
  const doneRef = useRef<HTMLHeadingElement>(null)

  const form = useDemoForm<Values>({
    initial: INITIAL,
    delay: 1100,
    validators: {
      matter: rules.required('Choose the nearest matter, or “Not sure”'),
      about: all(
        rules.required('Tell us in a sentence or two what has happened'),
        rules.minLength(20, 'A little more, please: at least 20 characters'),
        rules.maxLength(600, 'Keep it under 600 characters; the rest can wait for the meeting'),
      ),
      mode: rules.required('Choose how you would like to meet'),
      day: rules.required('Choose a day'),
      slot: (v, vals) => (!vals.day ? null : v ? null : 'Choose a time'),
      name: all(rules.required('Your name, please'), rules.minLength(2, 'Your full name, please')),
      phone: all(rules.required('A mobile number we can call'), rules.phoneIN('Enter a 10-digit Indian mobile number')),
      email: (v, vals) => (vals.mode === 'video' && !v.trim() ? 'An email address is needed to send the video link' : rules.email('Enter a valid email address')(v, vals)),
      other: rules.maxLength(120, 'Keep it under 120 characters'),
      consent: rules.required('Please confirm this before sending'),
    },
  })
  const { values, errors, set, blur, field, status } = form

  useEffect(() => {
    setDays(nextDays(16))
    const p = new URLSearchParams(window.location.search)
    const id = p.get('about')
    const m = p.get('matter')
    if (id && about[id]) {
      set('matter', about[id][0])
      set('about', `${about[id][1]} `)
      setCarried(about[id][1])
    } else if (m && matters.some((x) => x.slug === m)) {
      set('matter', m)
    }
    try {
      const draft = sessionStorage.getItem('rkb.consult.draft')
      if (draft) {
        if (!id) set('about', draft)
        sessionStorage.removeItem('rkb.consult.draft')
      }
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (status === 'success') doneRef.current?.focus()
  }, [status])

  const day = useMemo(() => days?.find((d) => d.iso === values.day) ?? null, [days, values.day])
  const slots = day ? windows.filter((x) => x.on === day.kind) : []
  const errorCount = Object.keys(errors).length
  const busy = status === 'submitting'

  if (status === 'success') {
    const slot = windows.find((x) => x.id === values.slot)
    const mode = modes.find((x) => x.id === values.mode)
    const matter = matters.find((x) => x.slug === values.matter)?.name ?? 'Not sure yet'
    return (
      <section className="spread" aria-labelledby="slip-h">
        <p className={`side ${c.crumb} noprint`}>Request noted</p>
        <div className="body">
          <div className={c.slip}>
            <h2 id="slip-h" ref={doneRef} tabIndex={-1} className={c.slipTitle}>
              Thank you, {values.name.trim().split(/\s+/)[0]}. This is what the clerk would have received.
            </h2>
            <p className={c.demo}>
              <b>Demonstration</b>
              Nothing was sent and no appointment was made. This is a concept website for a fictional firm.
            </p>
            <table className="table">
              <caption className="sr">Your request</caption>
              <tbody>
                <tr>
                  <th scope="row">Matter</th>
                  <td>{matter}</td>
                </tr>
                <tr>
                  <th scope="row">In your words</th>
                  <td>{values.about.trim()}</td>
                </tr>
                <tr>
                  <th scope="row">Meeting</th>
                  <td>
                    {mode?.label}, {mode?.detail}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Preferred time</th>
                  <td>
                    {day?.long}, {slot ? typeset(slot.label) : null}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Contact</th>
                  <td>
                    {values.name.trim()}, {values.phone.trim()}
                    {values.email.trim() ? `, ${values.email.trim()}` : ''}
                  </td>
                </tr>
                <tr>
                  <th scope="row">Other side</th>
                  <td>{values.other.trim() || 'None named'}</td>
                </tr>
              </tbody>
            </table>
            <h3 className={c.nextHead}>What would happen next, in a working firm</h3>
            <ol className="steps">
              <li>{typeset('The clerk checks the other side’s name against the firm’s clients, the same working day.')}</li>
              <li>{typeset('You are telephoned to confirm the time, or to be told that the firm cannot act and why.')}</li>
              <li>
                {typeset(
                  `You meet a partner or senior associate for up to ${firm.consultMinutes} minutes. The fee is ₹${firm.consultFee.toLocaleString('en-IN')}, set off against the bill if you engage the firm within 30 days.`,
                )}
              </li>
            </ol>
            <p className="actions gap1 noprint">
              <button type="button" className="btn" onClick={() => window.print()}>
                Print this slip
              </button>
              <button
                type="button"
                className="btn quiet"
                onClick={() => {
                  form.reset()
                  setCarried(null)
                  window.scrollTo({ top: 0 })
                }}
              >
                Start another request
              </button>
              <Link href="/find/">Back to the practice finder</Link>
            </p>
          </div>
        </div>
      </section>
    )
  }

  const err = (name: keyof Values) =>
    errors[name] ? (
      <p className={c.error} id={`f-${name}-error`}>
        {errors[name]}
      </p>
    ) : null

  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className={c.form} aria-label="Consultation request">
      <section className="spread" aria-labelledby="c-matter">
        <h2 className="side" id="c-matter">
          The matter
        </h2>
        <div className="body">
          {carried ? (
            <p className={c.carried}>
              Carried over from the practice finder: <i>“{carried}”</i>
            </p>
          ) : null}
          <div className={c.field}>
            <label htmlFor="f-matter">What kind of matter is it?</label>
            <div className={c.selectWrap}>
              <select {...field('matter')} className={c.control}>
                <option value="">Choose one</option>
                {matters.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
                <option value="unsure">Not sure, please advise</option>
              </select>
            </div>
            {err('matter')}
          </div>
          <aside className="note">
            <b>Not sure?</b>
            The <Link href="/find/">practice finder</Link> will place it for you and fill this in.
          </aside>
          <div className={c.field}>
            <label htmlFor="f-about">What has happened, in a sentence or two?</label>
            <p className={c.hint} id="f-about-hint">
              Dates and amounts help. Please leave out anything confidential for now.
            </p>
            <textarea {...field('about')} className={c.control} rows={4} maxLength={700} aria-describedby={errors.about ? 'f-about-error' : 'f-about-hint'} />
            <p className={c.count} aria-hidden="true">
              {values.about.length} of 600
            </p>
            {err('about')}
          </div>
        </div>
      </section>

      <section className="spread" aria-labelledby="c-meeting">
        <h2 className="side" id="c-meeting">
          The meeting
        </h2>
        <div className="body">
          <div className={c.field} role="radiogroup" aria-labelledby="l-mode" aria-describedby={errors.mode ? 'f-mode-error' : undefined}>
            <p className={c.legend} id="l-mode">
              How would you like to meet?
            </p>
            <div className={c.choices}>
              {modes.map((m) => (
                <label key={m.id} className={c.choice}>
                  <input type="radio" name="mode" value={m.id} checked={values.mode === m.id} onChange={() => set('mode', m.id)} onBlur={() => blur('mode')} />
                  <span>
                    {m.label}
                    <small>{m.detail}</small>
                  </span>
                </label>
              ))}
            </div>
            {err('mode')}
          </div>
          <aside className="note">
            <b>Hours</b>
            {typeset('Mornings are for court. Weekday meetings are from 4 pm, and Saturday mornings are open. The earliest day offered is tomorrow, because the conflict check comes first.')}
          </aside>

          <div className={c.field} role="radiogroup" aria-labelledby="l-day" aria-describedby={errors.day ? 'f-day-error' : undefined}>
            <p className={c.legend} id="l-day">
              Which day suits you?
            </p>
            <div className={c.days}>
              {(days ?? Array.from({ length: 16 }, () => null)).map((d, i) =>
                d ? (
                  <label key={d.iso} className={c.day} data-closed={d.kind === 'closed' || undefined}>
                    <input
                      type="radio"
                      name="day"
                      value={d.iso}
                      disabled={d.kind === 'closed'}
                      checked={values.day === d.iso}
                      onChange={() => {
                        set('day', d.iso)
                        const still = windows.find((x) => x.id === values.slot)?.on === d.kind
                        if (!still) set('slot', '')
                      }}
                      onBlur={() => blur('day')}
                      aria-label={d.kind === 'closed' ? `${d.long}, chambers closed` : d.long}
                    />
                    <span aria-hidden="true">
                      <small>{d.wd}</small>
                      <b>{d.d}</b>
                      <small>{d.kind === 'closed' ? 'closed' : d.mon}</small>
                    </span>
                  </label>
                ) : (
                  <span key={i} className={`${c.day} ${c.dayBlank}`} />
                ),
              )}
            </div>
            {err('day')}
          </div>

          <div className={c.field} role="radiogroup" aria-labelledby="l-slot" aria-describedby={errors.slot ? 'f-slot-error' : undefined}>
            <p className={c.legend} id="l-slot">
              At what time?
            </p>
            <div className={c.slots}>
              {day ? (
                slots.map((x) => (
                  <label key={x.id} className={c.choice}>
                    <input type="radio" name="slot" value={x.id} checked={values.slot === x.id} onChange={() => set('slot', x.id)} onBlur={() => blur('slot')} />
                    <span>{typeset(x.label)}</span>
                  </label>
                ))
              ) : (
                <p className={c.wait}>Choose a day first, and the times open on that day will appear here.</p>
              )}
            </div>
            {err('slot')}
          </div>
        </div>
      </section>

      <section className="spread" aria-labelledby="c-you">
        <h2 className="side" id="c-you">
          About you
        </h2>
        <div className="body">
          <div className={c.pair}>
            <div className={c.field}>
              <label htmlFor="f-name">Your name</label>
              <input {...field('name')} className={c.control} type="text" autoComplete="name" />
              {err('name')}
            </div>
            <div className={c.field}>
              <label htmlFor="f-phone">Mobile number</label>
              <input {...field('phone')} className={c.control} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" />
              {err('phone')}
            </div>
          </div>
          <div className={c.field}>
            <label htmlFor="f-email">
              Email <span className={c.opt}>{values.mode === 'video' ? 'needed for the video link' : 'optional'}</span>
            </label>
            <input {...field('email')} className={c.control} type="email" inputMode="email" autoComplete="email" />
            {err('email')}
          </div>
        </div>
      </section>

      <section className="spread" aria-labelledby="c-other">
        <h2 className="side" id="c-other">
          The other side
        </h2>
        <div className="body">
          <div className={c.field}>
            <label htmlFor="f-other">
              Name of the other person or company <span className={c.opt}>if there is one</span>
            </label>
            <input {...field('other')} className={c.control} type="text" autoComplete="off" />
            {err('other')}
          </div>
          <aside className="note">
            <b>Why we ask</b>
            An advocate may not act against a client of the firm. The name is checked before anyone hears your side of
            the matter.
          </aside>
        </div>
      </section>

      <section className="spread" aria-labelledby="c-send">
        <h2 className="side" id="c-send">
          Before you send
        </h2>
        <div className="body">
          <div className={c.field}>
            <label className={c.check}>
              <input
                type="checkbox"
                name="consent"
                checked={values.consent === 'yes'}
                onChange={(e) => set('consent', e.target.checked ? 'yes' : '')}
                onBlur={() => blur('consent')}
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? 'f-consent-error' : undefined}
              />
              <span>
                I am contacting the firm of my own accord. I understand that this request does not make me a client,
                and that I should not send confidential papers until the firm confirms in writing that it can act.
              </span>
            </label>
            {err('consent')}
          </div>
          <aside className="note">
            <b>Bar Council rules</b>
            Advocates may not solicit work. This confirmation records that the first approach was yours.
          </aside>

          {status === 'error' && form.formError ? (
            <p className={c.failed} role="alert">
              <b>Not sent</b>
              {form.formError}
            </p>
          ) : null}
          <p className={c.summary} role="status">
            {errorCount > 0 ? `${errorCount} ${errorCount === 1 ? 'answer needs' : 'answers need'} attention above.` : ''}
          </p>
          <div className={c.send}>
            <button type="submit" className="btn" disabled={busy} aria-disabled={busy}>
              {busy ? 'Sending to no one…' : 'Send the request'}
            </button>
            <p className={c.demoLine}>
              <b>Demonstration</b> This sends nothing and books nothing. Do not enter anything confidential.
            </p>
          </div>
        </div>
      </section>
    </form>
  )
}
