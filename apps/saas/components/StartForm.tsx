'use client'
import Link from 'next/link'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import s from './StartForm.module.css'

const TRADES = ['Dairy', 'Water cans', 'Gas cylinders', 'Kirana', 'Pharmacy', 'Laundry', 'Something else']

export default function StartForm() {
  const f = useDemoForm({
    initial: { shop: '', name: '', phone: '', trade: '', riders: '1' },
    validators: {
      shop: rules.required('Tell us what the shop is called'),
      name: rules.required('Your name, so we know whom to ask for'),
      phone: all(rules.required('A WhatsApp number is how the first round reaches you'), rules.phoneIN()),
      trade: rules.required('Choose the closest one'),
    },
  })
  if (f.status === 'success') {
    return (
      <div className={s.done} role="status">
        <h2>That is where the demo ends.</h2>
        <p>
          <strong>This is a demo: nothing was sent and no account was made.</strong> Pheri is a fictional company. On the real product, {f.values.shop || 'your shop'} would now get a WhatsApp message with a link to its first round.
        </p>
        <div className={s.row}>
          <Link href="/#planner" className="btn">
            Back to the planner
          </Link>
          <button type="button" className="btn btnQuiet" onClick={f.reset}>
            Fill it in again
          </button>
        </div>
      </div>
    )
  }
  const err = (k: 'shop' | 'name' | 'phone' | 'trade') =>
    f.errors[k] ? (
      <p id={`s-${k}-error`} className={s.error}>
        {f.errors[k]}
      </p>
    ) : null
  return (
    <form ref={f.formRef} onSubmit={f.submit} noValidate className={s.form}>
      <div className={s.fieldRow}>
        <label htmlFor="s-shop">Shop or business name</label>
        <input {...f.field('shop', 's')} type="text" autoComplete="organization" placeholder="e.g. Gopal Dairy" />
        {err('shop')}
      </div>
      <div className={s.fieldRow}>
        <label htmlFor="s-name">Your name</label>
        <input {...f.field('name', 's')} type="text" autoComplete="name" />
        {err('name')}
      </div>
      <div className={s.fieldRow}>
        <label htmlFor="s-phone">WhatsApp number</label>
        <input {...f.field('phone', 's')} type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile number" />
        {err('phone')}
      </div>
      <div className={s.two}>
        <div className={s.fieldRow}>
          <label htmlFor="s-trade">What do you deliver?</label>
          <select {...f.field('trade', 's')}>
            <option value="">Choose one</option>
            {TRADES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {err('trade')}
        </div>
        <div className={s.fieldRow}>
          <label htmlFor="s-riders">Riders</label>
          <select {...f.field('riders', 's')}>
            {['1', '2', '3', '4', '5', '6 to 10', 'More than 10'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      {f.status === 'error' && (
        <p className={s.error} role="alert">
          {f.formError}
        </p>
      )}
      <button type="submit" className={`btn ${s.submit}`} disabled={f.status === 'submitting'}>
        {f.status === 'submitting' ? 'Setting up…' : 'Create my account'}
      </button>
      <p className={s.demo}>This is a demo form. Nothing you type is sent or stored, and no account is made.</p>
    </form>
  )
}
