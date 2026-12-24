'use client'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { bySlug, priceOf, choiceLabel, availability } from '@/content/lamps'
import { shop } from '@/content/info'
import { useShop, type Line } from '@/lib/shop'
import { LampView } from './Lamp'
import { Arrow, Close } from './icons'
import ui from './ui.module.css'
import s from './buy.module.css'
import { HangLamp } from './Poster'

export function Lines({ lines, editable = false }: { lines: Line[]; editable?: boolean }) {
  const { setQty, remove } = useShop()
  return (
    <ul className={s.lines}>
      {lines.map((l) => {
        const lamp = bySlug(l.slug)
        if (!lamp) return null
        const each = priceOf(lamp, l.choice)
        const av = availability(lamp, l.choice)
        const max = av.left != null ? Math.max(1, Math.min(9, av.left)) : 9
        return (
          <li key={l.id} className={s.line}>
            <Link href={`/lamp/${lamp.slug}/`} className={s.thumb} aria-label={lamp.name} tabIndex={-1}>
              <LampView lamp={lamp} sizes="96px" />
            </Link>
            <div className={s.lineText}>
              <Link href={`/lamp/${lamp.slug}/`} className={s.lineName}>{lamp.name}</Link>
              <span className={s.lineKind}>{lamp.kind}</span>
              <span className={s.lineOpts}>{choiceLabel(lamp, l.choice)}</span>
              {editable && av.state !== 'in' && <span className={s.lineOpts}>{av.text}</span>}
            </div>
            <div className={s.lineEnd}>
              <span className={`${s.lineTotal} num`}>{formatINR(each * l.qty)}</span>
              {editable ? (
                <div className={s.qty} role="group" aria-label={`Quantity of ${lamp.name}`}>
                  <button type="button" aria-label="One fewer" disabled={l.qty <= 1} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
                  <output className="num">{l.qty}</output>
                  <button type="button" aria-label="One more" disabled={l.qty >= max} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
                </div>
              ) : (
                <span className={s.lineOpts}>Qty <span className="num">{l.qty}</span></span>
              )}
            </div>
            {editable && (
              <button type="button" className={s.remove} aria-label={`Remove ${lamp.name} from cart`} onClick={() => remove(l.id)}><Close /></button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function Totals({ subtotal, shipping, cod = 0 }: { subtotal: number; shipping: number; cod?: number }) {
  return (
    <dl className={s.totals}>
      <div><dt>Subtotal</dt><dd className="num">{formatINR(subtotal)}</dd></div>
      <div><dt>Delivery</dt><dd className="num">{shipping ? formatINR(shipping) : 'Free'}</dd></div>
      {cod > 0 && <div><dt>Cash on delivery charge</dt><dd className="num">{formatINR(cod)}</dd></div>}
      <div className={s.grand}><dt>Total <span>GST included</span></dt><dd className="num">{formatINR(subtotal + shipping + cod)}</dd></div>
    </dl>
  )
}

export function Cart() {
  const { cart, subtotal, shipping, ready, clear } = useShop()
  if (!ready) return <div className={s.page}><h1>Your cart</h1><p className={s.muted}>Looking for your cart…</p></div>
  if (!cart.length)
    return (
      <div className={s.page}>
        <HangLamp slug="ghanti" className={s.emptyLamp} sizes="(min-width: 900px) 20vw, 36vw" />
        <h1>Your cart is empty.</h1>
        <p className={s.muted} style={{ maxWidth: 'min(72%, 34ch)' }}>Nothing in here yet. Switch a few lamps on in the shop and bring home the one whose light you like.</p>
        <p><Link href="/shop/" className={ui.btn}>See all lamps <Arrow /></Link></p>
      </div>
    )
  const short = shop.freeShippingFrom - subtotal
  return (
    <div className={s.page}>
      <h1>Your cart</h1>
      <div className={s.two}>
        <div>
          <Lines lines={cart} editable />
          <button type="button" className={ui.textLink} onClick={clear}>Empty the cart</button>
        </div>
        <aside className={s.summary} aria-label="Order summary">
          <Totals subtotal={subtotal} shipping={shipping} />
          <p className={s.muted}>
            {short > 0 ? `Add ${formatINR(short)} more and delivery is free.` : 'Delivery is free on this order.'} The cart is kept on this device only.
          </p>
          <Link href="/checkout/" className={ui.btn}>Go to checkout <Arrow /></Link>
          <p className={s.demo}>Demo shop: checkout takes no payment and places no order.</p>
        </aside>
      </div>
    </div>
  )
}
