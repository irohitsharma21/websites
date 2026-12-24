'use client'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { needs } from '@/content/firm'
import s from './EnquiryForm.module.css'

const initial = { name: '', phone: '', need: '', message: '' }

export function EnquiryForm() {
  const f = useDemoForm({
    initial,
    validators: {
      name: all(rules.required('Tell us your name'), rules.minLength(2, 'Use at least 2 letters')),
      phone: all(rules.required('We need a number to call you back'), rules.phoneIN()),
      need: rules.required('Choose what you need help with'),
      message: rules.maxLength(600),
    },
  })
  if (f.status === 'success') {
    return (
      <div className={s.done} role="status">
        <h3>Thank you, {f.values.name.trim().split(' ')[0]}.</h3>
        <p>
          <strong>This is a demo: nothing was sent and no enquiry was made.</strong> On a real site, the office would call you back within one working day with a written fee note for “{f.values.need}”.
        </p>
        <button type="button" className={s.again} onClick={f.reset}>
          Start again
        </button>
      </div>
    )
  }
  const err = (k: keyof typeof initial) =>
    f.errors[k] ? (
      <p id={`enq-${k}-error`} className={s.error}>
        {f.errors[k]}
      </p>
    ) : null
  return (
    <form ref={f.formRef} className={s.form} onSubmit={f.submit} noValidate>
      <div className={s.field}>
        <label htmlFor="enq-name">Your name</label>
        <input type="text" autoComplete="name" {...f.field('name', 'enq')} />
        {err('name')}
      </div>
      <div className={s.field}>
        <label htmlFor="enq-phone">Mobile number</label>
        <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98xxx xxxxx" {...f.field('phone', 'enq')} />
        {err('phone')}
      </div>
      <div className={`${s.field} ${s.wide}`}>
        <label htmlFor="enq-need">What do you need help with?</label>
        <select {...f.field('need', 'enq')}>
          <option value="">Choose one</option>
          {needs.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        {err('need')}
      </div>
      <div className={`${s.field} ${s.wide}`}>
        <label htmlFor="enq-message">
          Anything we should know <span className={s.opt}>(optional)</span>
        </label>
        <textarea rows={4} {...f.field('message', 'enq')} />
        <p className={s.hint}>Turnover, number of staff, or the date on a notice helps us quote. Please do not type your PAN, Aadhaar or passwords here.</p>
        {err('message')}
      </div>
      {f.status === 'error' && (
        <p className={`${s.error} ${s.wide}`} role="alert">
          {f.formError}
        </p>
      )}
      <div className={`${s.actions} ${s.wide}`}>
        <button type="submit" className={s.submit} disabled={f.status === 'submitting'}>
          {f.status === 'submitting' ? 'Checking…' : 'Ask for a fee note'}
        </button>
        <p className={s.demo}>Demo form: nothing is sent or stored.</p>
      </div>
    </form>
  )
}
