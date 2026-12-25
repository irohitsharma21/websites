'use client'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import Scoot, { Road } from './Scoot'
import type { TradeId } from './toys'
import s from './StartForm.module.css'

const TRADES = ['Dairy', 'Water cans', 'Gas cylinders', 'Kirana', 'Pharmacy', 'Laundry', 'Something else']

const LOAD: Record<string, TradeId> = { Dairy: 'dairy', 'Water cans': 'water', 'Gas cylinders': 'gas', Kirana: 'kirana', Pharmacy: 'pharmacy', Laundry: 'laundry' }

/** The form paints the shop: its name goes on the board, its trade on the scooters, its riders on the road. */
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
  const done = f.status === 'success'
  const name = f.values.shop.trim().slice(0, 26)
  const board = name || 'Your shop'
  const load = LOAD[f.values.trade] ?? 'dairy'
  const count = Math.min(5, parseInt(f.values.riders, 10) || 5)
  const thanks = (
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
  const err = (k: 'shop' | 'name' | 'phone' | 'trade') =>
    f.errors[k] ? (
      <p id={`s-${k}-error`} className={s.error}>
        {f.errors[k]}
      </p>
    ) : null
  const form = (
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
  return (
    <div data-wall="lime" className={s.hero}>
      <div className={`wrap ${s.grid}`}>
        <h1>Plan tomorrow’s round tonight.</h1>
        <div className={s.shop} aria-hidden="true">
          <img src="/img/shop.webp" width={1200} height={1147} alt="" fetchPriority="high" />
          <p className={s.board} style={{ '--len': Math.max(5, board.length) } as CSSProperties}>
            <span key={name ? 'named' : 'blank'}>{board}</span>
          </p>
        </div>
        <div className={s.riders} style={{ '--n': count } as CSSProperties} aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <Scoot key={`${load}-${i}`} load={load} className={done ? s.off : s.in} style={{ '--i': i } as CSSProperties} />
          ))}
        </div>
        <div className={s.panel}>{done ? thanks : form}</div>
      </div>
      <Road className={s.road} />
    </div>
  )
}
