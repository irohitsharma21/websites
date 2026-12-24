'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { useLocalState } from '@rohit/kit/storage'
import images from '@/content/images.json'
import { BAKES, LAST_PICKUP, OPEN, batchOutBy, type Bake } from '@/content/bakes'
import { fmtClock, fmtSpan, istDate } from '@/lib/time'
import { SOLO } from '@/content/trays'
import { useClock } from './clock'
import s from './order.module.css'

const IMG = images as unknown as Record<string, ImgEntry>
const NOON = 12 * 60
const ceil30 = (m: number) => Math.ceil(m / 30) * 30
const INITIAL = { name: '', phone: '', note: '' }
const DAY_NAMES = ['Today', 'Tomorrow', 'Day after']

type Avail = { ok: true; note: string } | { ok: false; why: string; fix: { label: string; day: number; slot: number } }

function availability(b: Bake, day: number, slot: number): Avail {
  if (b.cake) {
    if (day === 0) return { ok: false, why: 'Baked to order, so it needs a day’s notice.', fix: { label: 'Collect tomorrow at 12 noon', day: 1, slot: Math.max(slot, NOON) } }
    if (slot < NOON) return { ok: false, why: 'Whole cakes are ready from 12 noon.', fix: { label: 'Move pickup to 12 noon', day, slot: NOON } }
    return { ok: true, note: 'Baked for you that morning, boxed and tied' }
  }
  const batch = batchOutBy(b, slot)
  if (batch == null) {
    const first = ceil30(b.outs[0])
    return { ok: false, why: `The first batch comes out at ${fmtClock(b.outs[0])}.`, fix: { label: `Move pickup to ${fmtClock(first)}`, day, slot: first } }
  }
  const age = slot - batch
  return { ok: true, note: `From the ${fmtClock(batch)} batch · ${age < 10 ? 'straight out of the oven' : `${fmtSpan(age)} old at pickup`}` }
}

interface Ticket {
  no: string
  when: string
  name: string
  lines: { name: string; qty: number; amount: number }[]
  total: number
}

export function Order() {
  const { liveMin, ready, setPreview } = useClock()
  useEffect(() => setPreview(null), [setPreview])

  const [cart, setCart, cartReady] = useLocalState<Record<string, number>>('pehli-khep-tray', {})
  const [dayPick, setDay] = useState<number | null>(null)
  const [slotPick, setSlot] = useState<number | null>(null)
  const [trayError, setTrayError] = useState<string | null>(null)
  const [bump, setBump] = useState<string | null>(null)
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const ticketRef = useRef<HTMLDivElement>(null)

  const minToday = Math.max(OPEN, ceil30(liveMin + 20))
  const todayOk = minToday <= LAST_PICKUP
  const dates = useMemo(() => (ready ? [0, 1, 2].map((d) => `${istDate(d).short} ${istDate(d).date}`) : ['', '', '']), [ready])
  // Day and time are derived, so a slot that has slipped into the past corrects itself as the clock moves.
  const day = dayPick == null || (dayPick === 0 && !todayOk) ? (todayOk ? 0 : 1) : dayPick
  const minSlot = day === 0 ? minToday : OPEN
  const slot = Math.min(LAST_PICKUP, Math.max(minSlot, slotPick ?? minSlot))
  const pickDay = (d: number) => {
    setDay(d)
    setTrayError(null)
  }
  // A radio group is one Tab stop; the arrows move inside it.
  const onDayKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const all = Array.from(e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
    const to = all[(all.indexOf(e.currentTarget) + dir + all.length) % all.length]
    to.focus()
    to.click()
  }
  const moveSlot = (m: number) => {
    setSlot(Math.min(LAST_PICKUP, Math.max(minSlot, m)))
    setTrayError(null)
  }

  const rows = useMemo(() => BAKES.map((b) => ({ b, a: availability(b, day, slot), qty: cart[b.id] ?? 0 })), [cart, day, slot])
  const inCart = rows.filter((r) => r.qty > 0)
  const blocked = inCart.filter((r) => !r.a.ok)
  const count = inCart.reduce((n, r) => n + r.qty, 0)
  const total = inCart.reduce((n, r) => n + r.qty * r.b.price, 0)
  // What sits on the drawn tray: up to three of each bake, fourteen in all.
  const pieces = inCart.flatMap((r) => Array.from({ length: Math.min(r.qty, 3) }, (_, n) => ({ key: `${r.b.id}-${n}`, id: r.b.id }))).slice(0, 14)
  const whenText = `${DAY_NAMES[day]}${dates[day] ? `, ${dates[day]}` : ''} at ${fmtClock(slot)}`

  const setQty = (b: Bake, q: number) => {
    if (q > b.limit) {
      setBump(b.id)
      window.setTimeout(() => setBump((x) => (x === b.id ? null : x)), 2600)
      return
    }
    setTrayError(null)
    setCart((prev) => {
      const next = { ...prev }
      if (q <= 0) delete next[b.id]
      else next[b.id] = q
      return next
    })
  }

  const form = useDemoForm({
    initial: INITIAL,
    validators: {
      name: rules.required('Tell us whose name to write on the bag'),
      phone: all(rules.required('We need a number to call if a batch runs late'), rules.phoneIN('Enter a 10-digit mobile number')),
      note: rules.maxLength(140, 'Keep the note under 140 characters'),
    },
    delay: 380,
    onSuccess: (v) => {
      setTicket({
        no: `PK-${String(Math.floor(slot / 30)).padStart(2, '0')}${String(((count * 7 + total) % 90) + 10)}`,
        when: whenText,
        name: v.name.trim(),
        lines: inCart.map((r) => ({ name: r.b.name, qty: r.qty, amount: r.qty * r.b.price })),
        total,
      })
      setCart({})
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
  })

  useEffect(() => {
    if (ticket) ticketRef.current?.focus()
  }, [ticket])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (count === 0) {
      setTrayError('The tray is empty. Add at least one thing before you place the order.')
      window.requestAnimationFrame(() => document.getElementById('tray-empty')?.focus())
      return
    }
    if (blocked.length) {
      const r = blocked[0]
      setTrayError(`${r.b.name} cannot be collected ${DAY_NAMES[day].toLowerCase()} at ${fmtClock(slot)}. ${r.a.ok ? '' : r.a.why} Change the pickup time or take it off the tray.`)
      return
    }
    form.submit(e)
  }

  if (ticket)
    return (
      <div className={s.done} ref={ticketRef} tabIndex={-1} role="status">
        <p className={s.doneLead}>That is how it works.</p>
        <div className={s.ticket}>
          <p className={`${s.ticketNo} display`}>{ticket.no}</p>
          <p className={s.ticketWhen}>
            {ticket.name}, collect {ticket.when.charAt(0).toLowerCase() + ticket.when.slice(1)}
          </p>
          <ul>
            {ticket.lines.map((l) => (
              <li key={l.name}>
                <span>
                  {l.qty} × {l.name}
                </span>
                <span>{formatINR(l.amount)}</span>
              </li>
            ))}
          </ul>
          <p className={s.ticketTotal}>
            <span>To pay at the counter</span>
            <strong>{formatINR(ticket.total)}</strong>
          </p>
        </div>
        <p className={s.demo}>
          This is a demo: nothing was sent and no order was placed. On a real site this ticket would reach the bakery’s counter and your phone.
        </p>
        <div className={s.doneActions}>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setTicket(null)
              form.reset()
            }}
          >
            Start another order
          </button>
          <Link href="/" className="btn btnLine">
            Back to the oven
          </Link>
        </div>
      </div>
    )

  if (!ready || !cartReady)
    return (
      <p className={s.loading} aria-busy="true">
        Reading the clock in India…
      </p>
    )

  const submitting = form.status === 'submitting'
  return (
    <form className={s.form} onSubmit={onSubmit} ref={form.formRef} noValidate>
      <div className={s.steps}>
        <fieldset className={s.step}>
          <legend className="display">When will you collect?</legend>
          <div className={s.days} role="radiogroup" aria-label="Pickup day">
            {DAY_NAMES.map((n, d) => {
              const off = d === 0 && ready && !todayOk
              return (
                <button key={n} type="button" role="radio" aria-checked={day === d} tabIndex={day === d ? 0 : -1} disabled={off} className={s.day} onClick={() => pickDay(d)} onKeyDown={onDayKey}>
                  <strong>{n}</strong>
                  <span>{off ? 'Last pickup was 8:30 pm' : dates[d] || ' '}</span>
                </button>
              )
            })}
          </div>
          <div className={s.clock}>
            <button type="button" className={s.nudge} onClick={() => moveSlot(slot - 30)} disabled={slot <= minSlot} aria-label="Half an hour earlier">
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path d="M5 12h14" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
              </svg>
            </button>
            <output className={`${s.slot} display`} htmlFor="pickup-range" aria-live="polite">
              {fmtClock(slot)}
            </output>
            <button type="button" className={s.nudge} onClick={() => moveSlot(slot + 30)} disabled={slot >= LAST_PICKUP} aria-label="Half an hour later">
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                <path d="M5 12h14M12 5v14" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <input
            id="pickup-range"
            className={s.range}
            type="range"
            min={minSlot}
            max={LAST_PICKUP}
            step={30}
            value={slot}
            onChange={(e) => moveSlot(Number(e.target.value))}
            aria-label="Pickup time"
            aria-valuetext={fmtClock(slot)}
          />
          <p className={s.rangeEnds} aria-hidden="true">
            <span>{fmtClock(minSlot)}</span>
            <span>{fmtClock(LAST_PICKUP)}</span>
          </p>
          <p className={s.help}>Pickup is on the half hour, from shutter up at 7:00 am to 8:30 pm. Today’s slots start 20 minutes from now.</p>
        </fieldset>

        <fieldset className={s.step}>
          <legend className="display">What goes on the tray?</legend>
          <p className={s.help}>You can only take what will be out of the oven by your pickup time. Limits are per order, so one person cannot empty a batch.</p>
          {trayError && count === 0 && (
            <p className={s.error} id="tray-empty" role="alert" tabIndex={-1}>
              {trayError}
            </p>
          )}
          <ul className={s.items} id="tray-list">
            {rows.map(({ b, a, qty }) => (
              <li key={b.id} className={s.item} data-ok={a.ok} data-in={qty > 0}>
                <span className={s.thumb}>
                  <Picture img={IMG[SOLO[b.id]]} alt="" sizes="150px" placeholder="none" imgClassName={s.thumbImg} />
                </span>
                <div className={s.itemText}>
                  <p className={s.itemName}>
                    <strong>{b.name}</strong>
                    <span>
                      {formatINR(b.price)} · {b.unit}
                    </span>
                  </p>
                  {a.ok ? (
                    <p className={s.itemNote}>{a.note}</p>
                  ) : (
                    <p className={s.itemWhy}>
                      {a.why}{' '}
                      <button
                        type="button"
                        className={s.fix}
                        onClick={() => {
                          setDay(a.fix.day)
                          setSlot(a.fix.slot)
                          setTrayError(null)
                        }}
                      >
                        {a.fix.label}
                      </button>
                    </p>
                  )}
                  {bump === b.id && (
                    <p className={s.limit} role="status">
                      {b.limit} is the most one order can take from a batch of {b.batch}.
                    </p>
                  )}
                </div>
                <div className={s.stepper}>
                  <button type="button" onClick={() => setQty(b, qty - 1)} disabled={qty === 0} aria-label={`One less ${b.name}`}>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                      <path d="M5 12h14" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
                    </svg>
                  </button>
                  <span aria-live="polite">
                    <span aria-hidden="true">{qty}</span>
                    <span className="vh">
                      {qty} {b.name}
                    </span>
                  </span>
                  <button type="button" onClick={() => setQty(b, qty + 1)} disabled={!a.ok} aria-label={`One more ${b.name}`}>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                      <path d="M5 12h14M12 5v14" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </fieldset>

        <fieldset className={s.step}>
          <legend className="display">Who is collecting?</legend>
          <div className={s.fields}>
            <label className={s.field} htmlFor="o-name">
              <span>Name</span>
              <input type="text" autoComplete="name" placeholder="Name for the bag" {...form.field('name', 'o')} />
              {form.errors.name && (
                <em id="o-name-error" role="alert">
                  {form.errors.name}
                </em>
              )}
            </label>
            <label className={s.field} htmlFor="o-phone">
              <span>Mobile number</span>
              <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" {...form.field('phone', 'o')} />
              {form.errors.phone && (
                <em id="o-phone-error" role="alert">
                  {form.errors.phone}
                </em>
              )}
            </label>
            <label className={`${s.field} ${s.wide}`} htmlFor="o-note">
              <span>Note for the counter (optional)</span>
              <textarea rows={2} placeholder="Slice the bread thick, no chilli in the puffs…" {...form.field('note', 'o')} />
              {form.errors.note && (
                <em id="o-note-error" role="alert">
                  {form.errors.note}
                </em>
              )}
            </label>
          </div>
        </fieldset>
      </div>

      <aside className={s.summary} id="summary" aria-label="Your tray">
        <h2 className="display">Your tray</h2>
        <div className={s.tray} aria-hidden="true">
          <div className={s.bed} data-empty={pieces.length === 0}>
            {pieces.map((p, i) => (
              <span
                key={p.key}
                className={s.piece}
                style={{ left: `${4 + ((i * 37) % 62)}%`, top: `${2 + ((i * 53) % 44)}%`, rotate: `${((i * 47) % 44) - 22}deg`, zIndex: i }}
              >
                <Picture img={IMG[SOLO[p.id]]} alt="" sizes="140px" placeholder="none" imgClassName={s.pieceImg} />
              </span>
            ))}
          </div>
        </div>
        <p className={s.when}>
          Collect <strong>{ready ? whenText.charAt(0).toLowerCase() + whenText.slice(1) : '…'}</strong>
        </p>
        {inCart.length === 0 ? (
          <p className={s.empty}>Nothing on the tray yet. Use the plus buttons to add bakes for your pickup time.</p>
        ) : (
          <ul className={s.lines}>
            {inCart.map((r) => (
              <li key={r.b.id} data-ok={r.a.ok}>
                <span>
                  {r.qty} × {r.b.name}
                  {!r.a.ok && <em>Not out by {fmtClock(slot)}</em>}
                </span>
                <span>{formatINR(r.qty * r.b.price)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className={s.total}>
          <span>To pay at the counter</span>
          <strong>{formatINR(total)}</strong>
        </p>
        {trayError && count > 0 && (
          <p className={s.error} role="alert">
            {trayError}
          </p>
        )}
        {form.formError && (
          <p className={s.error} role="alert">
            {form.formError}
          </p>
        )}
        <button type="submit" className={`btn ${s.submit}`} disabled={submitting}>
          {submitting ? 'Writing your ticket…' : 'Place pre-order'}
        </button>
        <p className={s.demo}>This is a demo: nothing is sent, no order is placed and no payment is taken. The bakery is fictional.</p>
      </aside>
    </form>
  )
}
