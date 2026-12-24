'use client'
import { formatINR } from '@rohit/kit/inr'
import { priceOf, type Design } from '@/lib/design'
import css from './Slip.module.css'

export function Slip({ design, id }: { design: Design; id?: string }) {
  const slip = priceOf(design)
  return (
    <section className={css.slip} id={id} aria-label="Price slip">
      <header className={css.head}>
        <p className={css.house}>
          Ratti <span>&amp;</span> Tola
        </p>
        <p className={css.kind}>Estimate, not a tax invoice</p>
      </header>
      <dl className={css.lines}>
        {slip.lines.map((l) => (
          <div key={l.key} className={css.line}>
            <dt>
              {l.label}
              <small>{l.detail}</small>
            </dt>
            <dd className="num">{l.amount === 0 ? 'No charge' : formatINR(l.amount)}</dd>
          </div>
        ))}
        <div className={css.line}>
          <dt>
            GST
            <small>3% on {formatINR(slip.subtotal)}</small>
          </dt>
          <dd className="num">{formatINR(slip.gst)}</dd>
        </div>
      </dl>
      <p className={css.total} aria-live="polite">
        <span>Total</span>
        <strong className="num" key={slip.total}>
          {formatINR(slip.total)}
        </strong>
      </p>
      <p className={css.small}>Rates are illustrative figures for this concept site, not today’s market rates. A real quote is weighed and priced on the day.</p>
    </section>
  )
}
