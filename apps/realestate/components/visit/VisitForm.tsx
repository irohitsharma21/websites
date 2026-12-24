'use client'
// Demo enquiry for a visit to the sales gallery. Built on the kit's demo-form logic, which never sends
// anything anywhere. The form says so next to the button and again after "sending".
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { facingLabel, formatCr, homeById, homeTypes, homes, nearestAvailable, ordinal, statusLabel } from '@/content/homes'
import { project } from '@/content/project'
import s from './visit.module.css'

export interface VisitFormProps {
  flatId?: string
  compact?: boolean
}

const DEMO_BEFORE = 'This is a demo: nothing is sent and no visit is booked.'
const DEMO_AFTER = 'This is a demo: nothing was sent and no visit was booked.'

const SLOTS: { value: string; label: string }[] = []
for (let h: number = project.gallery.open; h < project.gallery.close; h++) {
  SLOTS.push({ value: String(h), label: h === 12 ? '12 noon' : h < 12 ? `${h} am` : `${h - 12} pm` })
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** "2026-12-26" → "Saturday, 26 Dec 2026" */
function niceDate(value: string): string {
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return ''
  const date = new Date(y, m - 1, d)
  return `${DAYS[date.getDay()]}, ${String(d).padStart(2, '0')} ${MONTHS[m - 1]} ${y}`
}
const slotLabel = (v: string) => SLOTS.find((x) => x.value === v)?.label ?? ''

type Values = { name: string; mobile: string; email: string; day: string; slot: string; flat: string; message: string }
const INITIAL: Values = { name: '', mobile: '', email: '', day: '', slot: '', flat: '', message: '' }
const GENERAL = [
  { value: '', label: 'Not decided yet' },
  { value: 'A', label: 'A 3 BHK' },
  { value: 'B', label: 'A 4 BHK' },
  { value: 'S', label: 'A sky residence' },
]
const interestLabel = (v: string) => {
  const h = homeById(v)
  if (h) return `Home ${h.id}, ${homeTypes[h.type].name}, ${ordinal(h.level)} floor`
  return GENERAL.find((g) => g.value === v && v)?.label ?? ''
}

export function VisitForm({ flatId, compact = false }: VisitFormProps) {
  const [today, setToday] = useState('')
  const [last, setLast] = useState('')
  const doneRef = useRef<HTMLHeadingElement>(null)
  const [held, setHeld] = useState(0)
  const errorRef = useRef<HTMLParagraphElement>(null)
  const idp = compact ? 'vc' : 'v'

  const validators = useMemo(
    () => ({
      name: all<Values>(rules.required('Tell us your name'), rules.minLength(2, 'That looks too short for a name'), rules.maxLength(60)),
      mobile: all<Values>(rules.required('We need a mobile number to confirm the time'), rules.phoneIN('Enter a 10-digit Indian mobile number')),
      email: rules.email('That email address does not look right'),
      day: all<Values>(rules.required('Choose a day'), rules.notPast('Choose today or a later day'), (v) => (last && v > last ? 'Choose a day within the next 60 days' : null)),
      slot: rules.required('Choose a time'),
      message: rules.maxLength(500, 'Keep the note under 500 characters'),
    }),
    [last],
  )
  const form = useDemoForm<Values>({
    initial: INITIAL,
    validators,
    delay: 1100,
    failWhen: (v) => {
      const now = new Date()
      if (v.day === iso(now) && Number(v.slot) <= now.getHours()) return `${slotLabel(v.slot)} today has already gone. Choose a later time, or another day.`
      return null
    },
  })
  const { values, errors, status, formError, field, set, submit, reset, formRef } = form

  // dates and the ?flat= value are only known in the browser
  useEffect(() => {
    const now = new Date()
    setToday(iso(now))
    const end = new Date(now)
    end.setDate(end.getDate() + 60)
    setLast(iso(end))
    const fromUrl = new URLSearchParams(window.location.search).get('flat')
    const id = flatId ?? fromUrl ?? ''
    if (id && homeById(id)) set('flat', id)
    else if (fromUrl && ['A', 'B', 'S'].includes(fromUrl.toUpperCase())) set('flat', fromUrl.toUpperCase())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flatId])

  useEffect(() => {
    // remember how tall the form was, so the page below does not jump when the result replaces it
    if (status === 'submitting' && formRef.current) setHeld(formRef.current.offsetHeight)
    if (status === 'success') doneRef.current?.focus({ preventScroll: false })
    if (status === 'error') errorRef.current?.focus()
  }, [status])

  const chosen = homeById(values.flat)
  const near = chosen && chosen.status !== 'available' ? nearestAvailable(chosen) : undefined
  const open = useMemo(() => homes.filter((h) => h.status !== 'sold'), [])
  const busy = status === 'submitting'

  if (status === 'success') {
    return (
      <div className={s.done} data-compact={compact} style={held ? { minHeight: held } : undefined}>
        <svg className={s.doneMark} width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
          <rect x="0.5" y="0.5" width="43" height="43" fill="none" stroke="currentColor" />
          <path d="M11 22.5l7.5 7.5L33 15" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <h2 ref={doneRef} tabIndex={-1} className={s.doneTitle}>
          Thank you, {values.name.trim().split(/\s+/)[0]}. That is how a visit request would look.
        </h2>
        <p className={s.demoAfter} role="status">
          {DEMO_AFTER}
        </p>
        <dl className={s.summary}>
          <div>
            <dt>Day</dt>
            <dd className="fig">{niceDate(values.day)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd className="fig">{slotLabel(values.slot)}</dd>
          </div>
          {interestLabel(values.flat) && (
            <div>
              <dt>Home</dt>
              <dd>{interestLabel(values.flat)}</dd>
            </div>
          )}
          <div>
            <dt>Where</dt>
            <dd>{project.addressLines.slice(0, 2).join(', ')}</dd>
          </div>
        </dl>
        <p className={s.doneNote}>On a real project you would get a confirmation on WhatsApp and a call from the gallery within working hours.</p>
        <div className={s.doneActions} data-held={held > 0}>
          <button type="button" className="btn" onClick={reset}>
            Start again
          </button>
          <Link className="btn btn--ink" href={chosen ? `/residences/?flat=${chosen.id}` : '/residences/'}>
            {chosen ? `Back to home ${chosen.id}` : 'Look at the homes'}
          </Link>
        </div>
      </div>
    )
  }

  const err = (name: keyof Values) =>
    errors[name] ? (
      <p className={s.error} id={`${idp}-${name}-error`}>
        {errors[name]}
      </p>
    ) : null

  return (
    <form ref={formRef} className={s.form} onSubmit={submit} noValidate data-compact={compact} aria-label="Book a visit (demo)">
      <div className={s.row}>
        <div className={s.field}>
          <label htmlFor={`${idp}-name`}>Your name</label>
          <input {...field('name', idp)} type="text" autoComplete="name" autoCapitalize="words" enterKeyHint="next" disabled={busy} />
          {err('name')}
        </div>
        <div className={s.field}>
          <label htmlFor={`${idp}-mobile`}>Mobile number</label>
          <div className={s.prefixed}>
            <span className={`fig ${s.prefix}`} aria-hidden="true">
              +91
            </span>
            <input {...field('mobile', idp)} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" enterKeyHint="next" disabled={busy} />
          </div>
          {err('mobile')}
        </div>
      </div>

      {!compact && (
        <div className={s.field}>
          <label htmlFor={`${idp}-email`}>
            Email <span className={s.optional}>optional</span>
          </label>
          <input {...field('email', idp)} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} enterKeyHint="next" disabled={busy} />
          {err('email')}
        </div>
      )}

      <div className={s.row}>
        <div className={s.field}>
          <label htmlFor={`${idp}-day`}>Preferred day</label>
          <input {...field('day', idp)} type="date" min={today || undefined} max={last || undefined} disabled={busy} aria-describedby={errors.day ? `${idp}-day-error` : `${idp}-day-hint`} />
          {err('day') ?? (
            <p className={s.hint} id={`${idp}-day-hint`}>
              {values.day ? niceDate(values.day) : `The gallery is open ${project.gallery.days.toLowerCase()}, ${project.gallery.hours}.`}
            </p>
          )}
        </div>
        <div className={s.field}>
          <label htmlFor={`${idp}-flat`}>Home you want to see</label>
          <div className={s.selectWrap}>
            <select {...field('flat', idp)} disabled={busy} aria-describedby={chosen && chosen.status !== 'available' ? `${idp}-flat-hint` : undefined}>
              {GENERAL.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
              {chosen && chosen.status === 'sold' && <option value={chosen.id}>{`${chosen.id} · ${homeTypes[chosen.type].name} · sold`}</option>}
              <optgroup label="A particular home">
                {open.map((h) => (
                  <option key={h.id} value={h.id}>
                    {`${h.id} · ${homeTypes[h.type].name} · ${facingLabel(h.facing)} · ${formatCr(h.price)}${h.status === 'hold' ? ' · on hold' : ''}`}
                  </option>
                ))}
              </optgroup>
            </select>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={s.selectChev}>
              <path d="M2 4.2 6 8l4-3.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
          {chosen && chosen.status !== 'available' && (
            <p className={s.hint} id={`${idp}-flat-hint`}>
              {chosen.id} is {statusLabel(chosen.status).toLowerCase()}.{near ? ` We would also show you ${near.id}, the closest home still available.` : ''}
            </p>
          )}
        </div>
      </div>

      <fieldset className={s.slots} disabled={busy} aria-describedby={errors.slot ? `${idp}-slot-error` : undefined}>
        <legend>Time</legend>
        <div className={s.slotGrid}>
          {SLOTS.map((o) => (
            <label key={o.value} className={s.slot}>
              <input type="radio" name="slot" value={o.value} checked={values.slot === o.value} onChange={() => set('slot', o.value)} aria-invalid={errors.slot ? true : undefined} />
              <span className="fig">{o.label}</span>
            </label>
          ))}
        </div>
        {err('slot')}
      </fieldset>

      {!compact && (
        <div className={s.field}>
          <label htmlFor={`${idp}-message`}>
            Anything we should know <span className={s.optional}>optional</span>
          </label>
          <textarea {...field('message', idp)} rows={3} disabled={busy} placeholder="For example: coming with parents, need wheelchair access" />
          {err('message')}
        </div>
      )}

      {(busy || (status === 'error' && formError)) && (
        <div className={s.statusSlot} data-state={busy ? 'busy' : 'error'}>
          {busy ? (
            <p className={s.sending} aria-hidden="true">
              Sending your request to the gallery
            </p>
          ) : (
            <p ref={errorRef} tabIndex={-1} className={s.formError} role="alert">
              {formError}
            </p>
          )}
        </div>
      )}

      <div className={s.submitRow}>
        <button type="submit" className={`btn btn--ink ${s.submit}`} aria-disabled={busy} data-busy={busy}>
          <span>{busy ? 'Sending' : status === 'error' ? 'Try again' : 'Request this visit'}</span>
          {busy && (
            <span className={s.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
        </button>
        <p className={s.demo}>{DEMO_BEFORE}</p>
      </div>
      <p className="visually-hidden" role="status">
        {busy ? 'Sending your request' : ''}
      </p>
    </form>
  )
}
