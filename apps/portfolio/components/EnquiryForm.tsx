'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { kindOf, kinds } from '../content/site'
import { series } from '../content/frames'
import f from './EnquiryForm.module.css'

const initial = { name: '', phone: '', email: '', kind: '', when: '', place: '', message: '' }
type V = typeof initial

export default function EnquiryForm() {
  const form = useDemoForm<V>({
    initial,
    delay: 1100,
    validators: {
      name: all(rules.required('Tell her who is writing'), rules.minLength(2, 'That looks too short for a name')),
      phone: rules.phoneIN('Enter a 10-digit Indian mobile number, or leave this empty'),
      email: all(
        (v, vals) => (!v.trim() && !(vals as V).phone.trim() ? 'Give an email address or a mobile number so she can reply' : null),
        rules.email('That email address does not look complete'),
      ),
      kind: rules.required('Choose the kind of work'),
      when: rules.notPast('That date has passed. Choose a later one, or leave it empty'),
      message: all(rules.required('Say a little about the work'), rules.minLength(20, 'A sentence or two more, please: at least 20 characters'), rules.maxLength(1200)),
    },
  })
  const done = useRef<HTMLDivElement>(null)
  const { set } = form

  // /enquire/?about=hands starts the message for that series; ?kind=wedding chooses the kind of work.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const about = q.get('about')
    const kind = kindOf(q.get('kind'))
    if (kind) set('kind', kind)
    const sr = series.find((x) => x.id === about)
    if (sr) set('message', `I saw “${sr.name}” on your sheet and would like to talk about something similar. `)
  }, [set])
  useEffect(() => {
    if (form.status === 'success') done.current?.focus()
  }, [form.status])

  if (form.status === 'success') {
    return (
      <div className={f.done} ref={done} tabIndex={-1} role="status">
        <svg viewBox="0 0 120 60" className={f.tick} aria-hidden="true">
          <path d="M8 34 C 20 40, 30 50, 38 54 C 52 30, 80 12, 112 5" pathLength={1} />
        </svg>
        <h2>Marked. And nothing was sent.</h2>
        <p>
          This is a demo: nothing was sent and no booking was made. On a real site, {form.values.name.trim().split(' ')[0] || 'you'} would now have a copy of
          this enquiry by email, and Ira would reply within two working days.
        </p>
        <div className={f.doneActions}>
          <button type="button" className="btn" onClick={form.reset}>
            Write another
          </button>
          <Link href="/">Back to the sheet</Link>
        </div>
      </div>
    )
  }

  const busy = form.status === 'submitting'
  const err = (name: keyof V) =>
    form.errors[name] ? (
      <p className={f.err} id={`f-${name}-error`} role="alert">
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M8 1.5 15 14H1z" fill="#fff" />
          <path d="M8 6v4M8 11.6v.4" stroke="#000" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {form.errors[name]}
      </p>
    ) : null

  return (
    <form className={f.form} ref={form.formRef} onSubmit={form.submit} noValidate aria-busy={busy}>
      <div className={f.field}>
        <label htmlFor="f-name">Your name</label>
        <input type="text" autoComplete="name" {...form.field('name')} />
        {err('name')}
      </div>
      <div className={f.two}>
        <div className={f.field}>
          <label htmlFor="f-email">Email</label>
          <input type="email" autoComplete="email" inputMode="email" {...form.field('email')} />
          {err('email')}
        </div>
        <div className={f.field}>
          <label htmlFor="f-phone">
            Mobile <span>optional</span>
          </label>
          <input type="tel" autoComplete="tel" inputMode="tel" placeholder="98765 43210" {...form.field('phone')} />
          {err('phone')}
        </div>
      </div>
      <div className={f.two}>
        <div className={f.field}>
          <label htmlFor="f-kind">Kind of work</label>
          <div className={f.select}>
            <select {...form.field('kind')}>
              <option value="">Choose one</option>
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          {err('kind')}
        </div>
        <div className={f.field}>
          <label htmlFor="f-when">
            Date, if fixed <span>optional</span>
          </label>
          <input type="date" {...form.field('when')} />
          {err('when')}
        </div>
      </div>
      <div className={f.field}>
        <label htmlFor="f-place">
          Where <span>optional</span>
        </label>
        <input type="text" placeholder="Town or venue" {...form.field('place')} />
      </div>
      <div className={f.field}>
        <label htmlFor="f-message">What you have in mind</label>
        <textarea rows={5} {...form.field('message')} />
        {err('message')}
      </div>
      {form.status === 'error' && form.formError && (
        <p className={f.formErr} role="alert">
          {form.formError}
        </p>
      )}
      <div className={f.send}>
        <button type="submit" className="btn" disabled={busy}>
          {busy ? (
            <>
              Marking the sheet
              <span className={f.dots} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </>
          ) : (
            'Send enquiry'
          )}
        </button>
        <p className={f.demo}>
          <strong>Demo form.</strong> Nothing you type here is sent or stored anywhere.
        </p>
      </div>
    </form>
  )
}
