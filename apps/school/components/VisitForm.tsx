'use client'
import { useEffect, useRef, useState } from 'react'
import { all, rules, useDemoForm, type Validator } from '@rohit/kit/form'
import { classNames } from '@/content/school'
import s from './admissions.module.css'

const slots = ['9:00 am', '9:45 am', '10:30 am', '11:15 am', '12:00 noon']
const initial = { parent: '', phone: '', cls: '', date: '', slot: slots[0], note: '' }
type V = typeof initial

function parse(v: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v)
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null
}
const notSunday: Validator<V> = (v) => {
  const d = parse(v)
  return d && d.getDay() === 0 ? 'The school is closed on Sundays. Choose a weekday or a Saturday.' : null
}
function secondSaturday(v: string): boolean {
  const d = parse(v)
  return !!d && d.getDay() === 6 && d.getDate() >= 8 && d.getDate() <= 14
}
function nice(v: string): string {
  const d = parse(v)
  return d ? d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }) : v
}

export function VisitForm() {
  const [min, setMin] = useState<string | undefined>(undefined)
  const doneRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const t = new Date()
    setMin(`${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`)
  }, [])
  const f = useDemoForm<V>({
    initial,
    delay: 450,
    validators: {
      parent: all(rules.required('Tell us your name'), rules.minLength(2, 'Use your full name')),
      phone: all(rules.required('We need a number to confirm the time'), rules.phoneIN()),
      cls: rules.required('Choose the class you are asking about'),
      date: all(rules.required('Choose a day'), rules.notPast(), notSunday),
      note: rules.maxLength(400),
    },
    failWhen: (v) =>
      secondSaturday(v.date) ? 'The school is closed on the second Saturday of every month. Please choose another day.' : null,
  })
  useEffect(() => {
    if (f.status === 'success') doneRef.current?.focus()
  }, [f.status])

  if (f.status === 'success') {
    return (
      <div className={s.done} ref={doneRef} tabIndex={-1} role="status">
        <h3>Thank you, {f.values.parent.trim().split(/\s+/)[0]}. That is how a visit request would look.</h3>
        <dl className={s.doneFacts}>
          <div>
            <dt>Visit</dt>
            <dd>
              {nice(f.values.date)}, {f.values.slot}
            </dd>
          </div>
          <div>
            <dt>Class</dt>
            <dd>{f.values.cls}</dd>
          </div>
          <div>
            <dt>We would confirm on</dt>
            <dd>{f.values.phone}</dd>
          </div>
        </dl>
        <p className={s.doneNote}>
          This is a demo: nothing was sent and no visit was booked. Sheesham Grove School is a fictional school on a concept
          website.
        </p>
        <button type="button" className="btn btnGhost" onClick={f.reset}>
          Fill the form again
        </button>
      </div>
    )
  }

  const busy = f.status === 'submitting'
  const err = (name: keyof V) =>
    f.errors[name] ? (
      <p className={s.err} id={`visit-${name}-error`}>
        {f.errors[name]}
      </p>
    ) : null

  return (
    <form className={s.form} ref={f.formRef} onSubmit={f.submit} noValidate>
      <div className={s.row}>
        <label htmlFor="visit-parent">Your name</label>
        <input type="text" autoComplete="name" {...f.field('parent', 'visit')} />
        {err('parent')}
      </div>
      <div className={s.row}>
        <label htmlFor="visit-phone">Mobile number</label>
        <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" {...f.field('phone', 'visit')} />
        {err('phone')}
      </div>
      <div className={s.row}>
        <label htmlFor="visit-cls">Class you are asking about</label>
        <div className={s.selectWrap}>
          <select {...f.field('cls', 'visit')}>
            <option value="">Choose a class</option>
            {classNames.slice(0, 12).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        {err('cls')}
      </div>
      <div className={s.two}>
        <div className={s.row}>
          <label htmlFor="visit-date">Day of the visit</label>
          <input type="date" min={min} {...f.field('date', 'visit')} />
          {err('date')}
        </div>
        <div className={s.row}>
          <label htmlFor="visit-slot">Time</label>
          <div className={s.selectWrap}>
            <select {...f.field('slot', 'visit')}>
              {slots.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className={s.row}>
        <label htmlFor="visit-note">
          Anything you would like us to know <span className={s.opt}>(optional)</span>
        </label>
        <textarea rows={3} {...f.field('note', 'visit')} />
        {err('note')}
      </div>
      {f.formError ? (
        <p className={s.formErr} role="alert">
          {f.formError}
        </p>
      ) : null}
      <div className={s.submit}>
        <button type="submit" className="btn btnRed" disabled={busy}>
          {busy ? 'Sending…' : 'Request this visit'}
        </button>
        <p className="demo">Demo form: nothing is sent anywhere and no visit is booked.</p>
      </div>
    </form>
  )
}
