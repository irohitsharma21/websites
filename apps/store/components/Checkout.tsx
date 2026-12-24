'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { formatINR } from '@rohit/kit/inr'
import { useDemoForm, rules, all } from '@rohit/kit/form'
import { shop, zoneFor } from '@/content/info'
import { useShop } from '@/lib/shop'
import { Lines, Totals } from './Cart'
import { Arrow } from './icons'
import ui from './ui.module.css'
import { HangLamp } from './Poster'
import s from './buy.module.css'

const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other state or UT']
const PAY = [
  { id: 'upi', label: 'UPI', note: 'On a real shop you would approve the amount in your UPI app.' },
  { id: 'card', label: 'Debit or credit card', note: 'On a real shop the card page would open next. This demo never asks for card details.' },
  { id: 'cod', label: 'Cash on delivery', note: `Pay the courier in cash. ${formatINR(shop.codFee)} handling charge.` },
]
const initial = { name: '', phone: '', email: '', line1: '', city: '', state: '', pin: '' }

export function Checkout() {
  const router = useRouter()
  const { cart, subtotal, shipping, ready, clear, setOrder } = useShop()
  const [pay, setPay] = useState('upi')
  const codAllowed = subtotal <= shop.codLimit
  const cod = pay === 'cod' && codAllowed ? shop.codFee : 0
  const form = useDemoForm({
    initial,
    validators: {
      name: all(rules.required('Tell us who the parcel is for'), rules.minLength(2)),
      phone: all(rules.required('The courier needs a mobile number'), rules.phoneIN()),
      email: rules.email(),
      line1: all(rules.required('Enter the house number and street'), rules.minLength(6, 'Add a little more of the address')),
      city: rules.required('Enter the town or city'),
      state: rules.required('Choose a state'),
      pin: all(rules.required('Enter the 6-digit PIN code'), rules.pattern(/^[1-8]\d{5}$/, 'A PIN code has 6 digits and starts with 1 to 8')),
    },
    failWhen: () => (pay === 'cod' && !codAllowed ? `Cash on delivery is only for orders up to ${formatINR(shop.codLimit)}. Choose UPI or card.` : null),
    onSuccess: (v) => {
      const now = new Date()
      setOrder({
        no: `PB-DEMO-${String(now.getTime()).slice(-6)}`,
        when: now.toISOString(),
        lines: cart,
        name: v.name.trim(), phone: v.phone.trim(),
        address: `${v.line1.trim()}, ${v.city.trim()}, ${v.state}`, pin: v.pin,
        pay: PAY.find((p) => p.id === pay)!.label,
        subtotal, shipping, cod, total: subtotal + shipping + cod,
        days: zoneFor(v.pin)?.days ?? '4–8 days',
      })
      clear()
      router.push('/order/')
    },
  })
  const zone = /^[1-8]\d{5}$/.test(form.values.pin) ? zoneFor(form.values.pin) : null
  const busy = form.status === 'submitting' || form.status === 'success'

  if (ready && !cart.length && !busy)
    return (
      <div className={s.page}>
        <h1>Nothing to check out.</h1>
        <p className={s.muted}>Your cart is empty, so there is no order to place.</p>
        <p><Link href="/shop/" className={ui.btn}>See all lamps <Arrow /></Link></p>
      </div>
    )

  const F = (name: keyof typeof initial, label: string, props: Record<string, string> = {}, hint?: string) => {
    const f = form.field(name, 'co')
    const err = form.errors[name]
    const { wide, ...rest } = props
    return (
      <div className={s.field} data-wide={wide}>
        <label htmlFor={f.id}>{label}</label>
        <input {...f} {...rest} />
        {err ? <p id={`${f.id}-error`} className={s.err}>{err}</p> : hint ? <p className={s.hintText}>{hint}</p> : null}
      </div>
    )
  }

  return (
    <div className={s.page}>
      <h1>Checkout</h1>
      <p className={s.banner}>This checkout is a demo. Nothing is sent anywhere, no order is placed and no money is taken.</p>
      <div className={s.two}>
        <form ref={form.formRef} onSubmit={form.submit} noValidate className={s.form}>
          <fieldset className={s.set} disabled={busy}>
            <legend>Where should it go?</legend>
            <div className={s.fields}>
              {F('name', 'Full name', { autoComplete: 'name', wide: 'true' })}
              {F('phone', 'Mobile number', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '98xxxxxx10' }, 'For the courier only.')}
              {F('email', 'Email (optional)', { type: 'email', inputMode: 'email', autoComplete: 'email' })}
              {F('line1', 'House number, street, locality', { autoComplete: 'street-address', wide: 'true' })}
              {F('city', 'Town or city', { autoComplete: 'address-level2' })}
              <div className={s.field}>
                <label htmlFor="co-state">State</label>
                <select {...form.field('state', 'co')} autoComplete="address-level1">
                  <option value="">Choose…</option>
                  {STATES.map((x) => <option key={x}>{x}</option>)}
                </select>
                {form.errors.state && <p id="co-state-error" className={s.err}>{form.errors.state}</p>}
              </div>
              {F('pin', 'PIN code', { inputMode: 'numeric', autoComplete: 'postal-code', maxLength: '6', placeholder: '244001' })}
              <p className={s.zone} aria-live="polite">
                {zone ? `Delivery to ${form.values.pin}: ${zone.days} after it leaves the workshop.` : 'Enter a PIN code to see the delivery time.'}
              </p>
            </div>
          </fieldset>
          <fieldset className={s.set} disabled={busy}>
            <legend>How would you pay?</legend>
            <p className={s.muted}>Choose a method only. We never ask for card numbers or a UPI ID here.</p>
            <div className={s.pays}>
              {PAY.map((p) => (
                <label key={p.id} className={s.pay} data-off={p.id === 'cod' && !codAllowed}>
                  <input type="radio" name="pay" value={p.id} checked={pay === p.id} disabled={p.id === 'cod' && !codAllowed} onChange={() => setPay(p.id)} />
                  <span>
                    <b>{p.label}</b>
                    <small>{p.id === 'cod' && !codAllowed ? `Not available above ${formatINR(shop.codLimit)}.` : p.note}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {form.status === 'error' && <p className={s.err} role="alert">{form.formError}</p>}
          <div className={s.submit}>
            <button type="submit" className={ui.btn} disabled={busy}>
              {form.status === 'submitting' ? 'Placing demo order…' : form.status === 'success' ? 'Done' : `Place demo order · ${formatINR(subtotal + shipping + cod)}`}
            </button>
            <p className={s.demo}>Demo: pressing this sends nothing and charges nothing. You will see a sample order summary.</p>
          </div>
        </form>
        <aside className={s.summary} aria-label="Order summary">
          <h2>In this order</h2>
          <Lines lines={cart} />
          <Totals subtotal={subtotal} shipping={shipping} cod={cod} />
          <Link href="/cart/" className={ui.textLink}>Change the cart</Link>
        </aside>
      </div>
    </div>
  )
}

export function OrderSummary() {
  const { order, ready } = useShop()
  if (!ready) return <div className={s.page}><h1>Order</h1><p className={s.muted}>Looking for your order…</p></div>
  if (!order)
    return (
      <div className={s.page}>
        <HangLamp slug="teen" className={s.emptyLamp} sizes="(min-width: 900px) 20vw, 36vw" />
        <h1>No order here.</h1>
        <p className={s.muted}>This page shows the summary after a demo checkout. Nothing has been checked out on this device yet.</p>
        <p><Link href="/shop/" className={ui.btn}>See all lamps <Arrow /></Link></p>
      </div>
    )
  const d = new Date(order.when)
  const when = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
  return (
    <div className={s.page}>
      <h1>That is how an order would look.</h1>
      <p className={s.banner}>This is a demo: nothing was sent, no order was placed and no money was taken. The summary below is kept on this device only.</p>
      <div className={s.two}>
        <div>
          <dl className={s.meta}>
            <div><dt>Demo order</dt><dd className="num">{order.no}</dd></div>
            <div><dt>Placed</dt><dd className="num">{when}</dd></div>
            <div><dt>For</dt><dd>{order.name}, <span className="num">{order.phone}</span></dd></div>
            <div><dt>Deliver to</dt><dd>{order.address} <span className="num">{order.pin}</span></dd></div>
            <div><dt>Payment method</dt><dd>{order.pay} (not charged)</dd></div>
            <div><dt>Would arrive</dt><dd>{order.days} after leaving the workshop in Moradabad</dd></div>
          </dl>
          <p><Link href="/shop/" className={ui.btn}>Back to the lamps <Arrow /></Link></p>
        </div>
        <aside className={s.summary} aria-label="Items">
          <h2>Items</h2>
          <Lines lines={order.lines} />
          <Totals subtotal={order.subtotal} shipping={order.shipping} cod={order.cod} />
        </aside>
      </div>
    </div>
  )
}
