'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import Arrow from '@/components/Arrow'
import { DAY_NAMES, classes, clock, coachName, nowParts, planById, sessions, type PlanId, type Session } from '@/content/gym'
import s from './TrialForm.module.css'

const TOUR = 'tour'
/** The next date (from today) on which a weekly session runs and has not started yet. */
function nextDate(x: Session, now: Date): Date {
  const { day, mins } = nowParts(now)
  let ahead = (x.day - day + 7) % 7
  if (ahead === 0 && x.start <= mins) ahead = 7
  const d = new Date(now)
  d.setDate(d.getDate() + ahead)
  return d
}
const fmtDate = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })

export default function TrialForm() {
  const [now, setNow] = useState<Date | null>(null)
  const [plan, setPlan] = useState<PlanId | null>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const form = useDemoForm({
    initial: { session: '', name: '', phone: '', experience: '', note: '' },
    validators: {
      session: rules.required('Choose a class, or the walk round'),
      name: all(rules.required('Tell us your name'), rules.minLength(2, 'That looks too short')),
      phone: all(rules.required('We need a number to confirm on'), rules.phoneIN()),
      experience: rules.required('Choose the closest one'),
      note: rules.maxLength(300),
    },
    delay: 1000,
  })
  const { set } = form

  useEffect(() => {
    setNow(new Date())
    const q = new URLSearchParams(window.location.search)
    const sid = q.get('s')
    if (sid && sessions.some((x) => x.id === sid)) set('session', sid)
    const p = q.get('plan')
    if (p && ['floor', 'coached', 'unlimited', 'team', 'foundations'].includes(p)) {
      setPlan(p as PlanId)
      if (p === 'floor' && !sid) set('session', TOUR)
    }
  }, [set])
  useEffect(() => {
    if (form.status === 'success') doneRef.current?.focus()
  }, [form.status])

  const options = useMemo(() => {
    const list = sessions.map((x) => ({ x, date: now ? nextDate(x, now) : null }))
    if (now) list.sort((a, b) => a.date!.getTime() - b.date!.getTime() || a.x.start - b.x.start)
    return list
  }, [now])
  const chosen = sessions.find((x) => x.id === form.values.session)
  const err = (k: keyof typeof form.values) => form.errors[k] && <span className="err" id={`t-${k}-error`}>{form.errors[k]}</span>

  if (form.status === 'success') {
    return (
      <div className={s.done} ref={doneRef} tabIndex={-1} role="status">
        <h2 className="display2">That is how it would work, {form.values.name.trim().split(' ')[0]}.</h2>
        <p className={s.demoBig}>This is a demo: nothing was sent and no booking was made.</p>
        <dl className={s.sum}>
          <div>
            <dt>Session</dt>
            <dd>
              {chosen ? `${classes[chosen.cls].name}, ${now ? fmtDate(nextDate(chosen, now)) : DAY_NAMES[chosen.day]} at ${clock(chosen.start)} with ${coachName(chosen.coach)}` : 'A walk round and a go under an empty bar, any time we are open'}
            </dd>
          </div>
          <div>
            <dt>Mobile</dt>
            <dd className="num">{form.values.phone}</dd>
          </div>
          <div>
            <dt>Bring</dt>
            <dd>Flat shoes, water, and nothing else. Chalk is on us.</dd>
          </div>
        </dl>
        <p>On a real site you would get a WhatsApp confirmation here, and the coach would see your note before you arrive.</p>
        <div className={s.doneActions}>
          <button type="button" className="btn" onClick={form.reset}>Try the form again</button>
          <Link href="/timetable/" className="link tap">Back to the timetable</Link>
        </div>
      </div>
    )
  }

  const busy = form.status === 'submitting'
  return (
    <form ref={form.formRef} onSubmit={form.submit} noValidate className={s.form} aria-busy={busy}>
      {plan && (
        <p className={s.plan}>
          You were looking at <strong>{planById(plan).name}</strong>. The trial is free whichever plan you pick afterwards.
        </p>
      )}
      <div className="field">
        <label htmlFor="t-session">Which session?</label>
        <select {...form.field('session', 't')}>
          <option value="">Choose a class</option>
          <option value={TOUR}>No class: just a walk round and an empty bar</option>
          {options.map(({ x, date }) => (
            <option key={x.id} value={x.id}>
              {date ? fmtDate(date) : DAY_NAMES[x.day]} · {clock(x.start)} · {classes[x.cls].name} ({classes[x.cls].level})
            </option>
          ))}
        </select>
        {chosen && !form.errors.session && (
          <span className="help">
            {classes[chosen.cls].blurb} {chosen.mins} minutes with {coachName(chosen.coach)}, at most {chosen.spots} people.
          </span>
        )}
        {err('session')}
      </div>
      <div className={s.pair}>
        <div className="field">
          <label htmlFor="t-name">Your name</label>
          <input type="text" autoComplete="name" {...form.field('name', 't')} />
          {err('name')}
        </div>
        <div className="field">
          <label htmlFor="t-phone">Mobile number</label>
          <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" {...form.field('phone', 't')} />
          {err('phone')}
        </div>
      </div>
      <div className="field">
        <label htmlFor="t-experience">Have you lifted before?</label>
        <select {...form.field('experience', 't')}>
          <option value="">Choose one</option>
          <option value="none">Never touched a barbell</option>
          <option value="some">A little, under a year</option>
          <option value="mid">1 to 3 years</option>
          <option value="lots">More than 3 years</option>
        </select>
        {err('experience')}
      </div>
      <div className="field">
        <label htmlFor="t-note">
          Anything the coach should know? <span className={s.opt}>Optional</span>
        </label>
        <textarea rows={3} {...form.field('note', 't')} placeholder="An old injury, a lift you want to fix, a meet you have in mind" />
        {err('note')}
      </div>
      {form.formError && <p className={s.formErr} role="alert">{form.formError}</p>}
      <div className={s.submit}>
        <button type="submit" className="btn" disabled={busy}>
          {busy ? (
            <>
              <span className={s.spin} aria-hidden="true" /> Booking
            </>
          ) : (
            <>
              Book my free trial <Arrow />
            </>
          )}
        </button>
        <p className="demo">Demo form: it checks what you type, then shows the confirmation. Nothing is sent or stored, and nobody will call.</p>
      </div>
    </form>
  )
}
