'use client'
import { useMemo, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { lamps, bySlug, defaultChoice, priceOf, availability, TYPES, MATERIALS, ROOMS, type Choice } from '@/content/lamps'
import { shop } from '@/content/info'
import { lineId, useShop } from '@/lib/shop'
import { LampView, Switch, LampTile } from './Lamp'
import { Arrow, Tick } from './icons'
import ui from './ui.module.css'
import s from './shop.module.css'

export function Product({ slug }: { slug: string }) {
  const lamp = bySlug(slug)!
  const { add, cart, isLit } = useShop()
  const [choice, setChoice] = useState<Choice>(() => defaultChoice(lamp))
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(0)
  const price = priceOf(lamp, choice)
  const av = availability(lamp, choice)
  const max = av.left != null ? Math.max(1, Math.min(9, av.left)) : 9
  const inCart = cart.find((l) => l.id === lineId(lamp.slug, choice))?.qty ?? 0
  const full = inCart >= max
  const type = TYPES.find((t) => t.id === lamp.type)!
  const related = useMemo(() => {
    const score = (l: (typeof lamps)[number]) => (l.type === lamp.type ? 2 : 0) + l.materials.filter((m) => lamp.materials.includes(m)).length
    return lamps.filter((l) => l.slug !== lamp.slug).sort((a, b) => score(b) - score(a)).slice(0, 3)
  }, [lamp])
  const on = isLit(lamp.slug)

  return (
    <>
      <div className={s.product} style={{ '--n': lamp.name.length } as CSSProperties}>
        <p className={s.crumb}>
          <Link href="/shop/">All lamps</Link> / <Link href={`/shop/?type=${lamp.type}`}>{type.plural}</Link>
        </p>
        <h1 className={s.bigName} aria-label={lamp.name}>
          {lamp.name.split('').map((c, i) => <i key={i} aria-hidden="true" style={{ animationDelay: `${i * 50}ms` }}>{c}</i>)}
        </h1>
        <div className={s.stage}>
          <LampView lamp={lamp} priority sizes="(min-width: 900px) 52vw, 100vw" />
          <div className={s.stageSwitch}>
            <span className={s.hint}>{on ? 'On. This is the light you get.' : 'Off. Flick the switch.'}</span>
            <Switch lamp={lamp} big />
          </div>
        </div>
        <div className={s.info}>
          <p className={s.kind}>{lamp.kind}</p>
          <p className={s.line}>{lamp.line}</p>
          <p className={s.priceRow}>
            <span className={`${s.price} num`} aria-live="polite" data-clear>{formatINR(price * qty)}</span>
            <span className={s.tax}>{qty > 1 ? `${qty} × ${formatINR(price)} · ` : ''}GST included{price * qty >= shop.freeShippingFrom ? ' · free delivery' : ` · delivery ${formatINR(shop.shipping)}`}</span>
          </p>

          {lamp.groups.map((g) => {
            const sel = g.options.find((o) => o.id === choice[g.id]) ?? g.options[0]
            return (
              <fieldset key={g.id} className={s.opt}>
                <legend>{g.label} <span>{sel.label}</span></legend>
                <div className={s.choices}>
                  {g.options.map((o) => (
                    <label key={o.id} className={s.choice} data-out={o.stock === 0}>
                      <input type="radio" name={`${lamp.slug}-${g.id}`} checked={sel.id === o.id} onChange={() => { setChoice((c) => ({ ...c, [g.id]: o.id })); setQty(1); setAdded(0) }} />
                      <span>
                        {o.swatch && <i style={{ background: o.swatch }} />}
                        {o.label}
                        {o.add ? <em className="num">+{formatINR(o.add)}</em> : null}
                        {o.stock === 0 ? <em>sold out</em> : null}
                      </span>
                    </label>
                  ))}
                </div>
                <p className={s.note}>{sel.note ?? ''}</p>
              </fieldset>
            )
          })}

          <p className={s.avail} data-state={av.state} aria-live="polite">{av.text}</p>
          <div className={s.buy}>
            <div className={s.qty} role="group" aria-label="Quantity">
              <button type="button" aria-label="One fewer" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <output className="num" aria-live="polite">{qty}</output>
              <button type="button" aria-label="One more" disabled={qty >= max || av.state === 'out'} onClick={() => setQty((q) => Math.min(max, q + 1))}>+</button>
            </div>
            <button
              type="button"
              data-clear
              className={`${ui.btn} ${s.grow}`}
              disabled={av.state === 'out' || full}
              onClick={() => { add(lamp.slug, choice, qty); setAdded((n) => n + qty) }}
            >
              {av.state === 'out' ? 'Sold out in this shade' : full ? (av.left != null && av.left <= 9 ? `All ${max} are in your cart` : 'Nine is the most per order') : `Add to cart · ${formatINR(price * qty)}`}
            </button>
          </div>
          <p className={s.added} role="status">
            {added > 0 && (
              <>
                <Tick /> <span>{inCart} in your cart.</span>
                <Link href="/cart/" className={ui.textLink}>View cart <Arrow /></Link>
              </>
            )}
          </p>

          <div>
            <h2 className={s.sub}>About the {lamp.name}</h2>
            <p className={s.text}>{lamp.about}</p>
          </div>
          <dl className={s.specs}>
            <div><dt>Height</dt><dd>{lamp.height}</dd></div>
            <div><dt>Width</dt><dd>{lamp.width}</dd></div>
            <div><dt>Bulb holder</dt><dd>{lamp.holder} ({lamp.holder === 'B22' ? 'bayonet, push and twist' : 'screw cap'}), up to {lamp.maxWatt} W LED</dd></div>
            <div><dt>Made of</dt><dd>{lamp.materials.map((m) => MATERIALS.find((x) => x.id === m)!.label).join(', ')}</dd></div>
            <div><dt>Good in</dt><dd>{lamp.rooms.map((r) => ROOMS.find((x) => x.id === r)!.label).join(', ')}</dd></div>
            <div><dt>Weight</dt><dd>{lamp.weight}</dd></div>
          </dl>
          <div>
            <h2 className={s.sub}>Fitting it</h2>
            <p className={s.text}>{lamp.fitting}</p>
            <p className={s.text}>
              Free delivery above {formatINR(shop.freeShippingFrom)}, {shop.returnDays} days to return, {shop.warrantyMonths}-month warranty on the wiring. <Link href="/help/">Delivery, returns and bulbs in full</Link>.
            </p>
          </div>
        </div>
      </div>
      <section className={s.more} aria-labelledby="more">
        <h2 id="more">Goes with it</h2>
        <div className={s.grid}>
          {related.map((l) => (
            <LampTile key={l.slug} lamp={l} />
          ))}
        </div>
      </section>
    </>
  )
}
