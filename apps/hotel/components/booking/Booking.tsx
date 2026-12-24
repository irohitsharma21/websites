'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { formatINR } from '@rohit/kit/inr'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { Picture } from '@rohit/kit/picture'
import styles from './Booking.module.css'
import DateRange from './DateRange'
import { policies, pricing, resort, rooms, type Room, type RoomId } from '../../content/stay'
import { img, looks, PHOTO_NOTE } from '../../content/photos'
import { addDays, diffNights, formatLong, formatRange, isValidISO, todayISO, type ISODate } from '../../lib/dates'
import { bookingRef, firstSoldOut, fromRate, getRoom, isRoomId, isSoldOut, quote, type PlanId, type Quote } from '../../lib/pricing'

const INITIAL = { name: '', phone: '', email: '', note: '' }
type Details = typeof INITIAL

interface Done {
  ref: string
  q: Quote
  checkIn: ISODate
  checkOut: ISODate
  adults: number
  kids: number
  tots: number
  pet: boolean
  name: string
  phone: string
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const int = (v: string | null, min: number, max: number, fallback: number) => {
  const n = v == null || v === '' ? NaN : Number(v)
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback
}

function guestLine(adults: number, kids: number, tots: number, pet: boolean) {
  const parts = [plural(adults, 'adult', 'adults')]
  if (kids) parts.push(plural(kids, 'child (6–12)', 'children (6–12)'))
  if (tots) parts.push(plural(tots, 'child under 6', 'children under 6'))
  if (pet) parts.push('one pet')
  return parts.join(', ')
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="m2.5 7.4 3 3 6-6.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Stepper({ label, hint, value, min, max, onChange }: { label: string; hint: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const low = value <= min
  const high = value >= max
  return (
    <div className={styles.stepRow}>
      <div>
        <p className={styles.stepLabel}>{label}</p>
        <p className={styles.stepHint}>{hint}</p>
      </div>
      <div className={styles.stepper} role="group" aria-label={label}>
        <button type="button" onClick={() => !low && onChange(value - 1)} aria-disabled={low || undefined} aria-label={`One fewer: ${label.toLowerCase()}`}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
        <output className="num" aria-live="polite">{value}</output>
        <button type="button" onClick={() => !high && onChange(value + 1)} aria-disabled={high || undefined} aria-label={`One more: ${label.toLowerCase()}`}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </div>
  )
}

function Summary({ room, q, checkIn, checkOut, adults, kids, tots, pet }: { room: Room; q: Quote | null; checkIn: string; checkOut: string; adults: number; kids: number; tots: number; pet: boolean }) {
  const blocked = q ? q.unavailable.length > 0 : false
  return (
    <>
      <Picture key={room.id} img={img[looks[room.id].side.key]} alt="" sizes="(min-width: 960px) 392px, 100vw" className={styles.sumPic} />
      <h2 className={styles.sumTitle} id="summary-title">Your stay</h2>
      <p className={styles.sumRoom}>{room.name}</p>
      <p className={styles.sumMeta}>
        {q ? `${formatRange(checkIn, checkOut)} · ${plural(q.nightCount, 'night', 'nights')}` : checkIn ? `Arriving ${formatLong(checkIn)}` : room.kind}
        <br />
        {guestLine(adults, kids, tots, pet)}
      </p>

      {!q ? (
        <div className={styles.sumEmpty}>
          <p className={styles.sumEmptyLead}>Choose your dates to see the price.</p>
          <p>
            The {room.name} starts at <span className="num">{formatINR(fromRate(room))}</span> a night in the monsoon and is{' '}
            <span className="num">{formatINR(room.weekday)}</span> on a regular weekday, for {room.maxAdults === 4 ? 'four' : 'two'} adults with breakfast.
          </p>
        </div>
      ) : (
        <div className={styles.sumBody}>
          <details className={styles.nights} open={q.nightCount <= 5} key={q.nightCount <= 5 ? 'open' : 'shut'}>
            <summary>
              <span>{plural(q.nightCount, 'night', 'nights')}, room with breakfast</span>
              <span className="num">{formatINR(q.roomSubtotal)}</span>
            </summary>
            <ul>
              {q.nights.map((n) => (
                <li key={n.date} data-sold={n.soldOut ? '' : undefined}>
                  <span>
                    {formatLong(n.date).replace(/ \d{4}$/, '')}
                    <small> · {n.label}{n.season !== 'regular' ? ` · ${n.seasonLabel.toLowerCase()}` : ''}{n.soldOut ? ' · sold out' : ''}</small>
                  </span>
                  <span className="num">{formatINR(n.rate)}</span>
                </li>
              ))}
            </ul>
          </details>
          <dl className={styles.lines}>
            {q.childrenCharge > 0 ? (
              <div><dt>Extra bed, {plural(kids, 'child', 'children')} × {plural(q.nightCount, 'night', 'nights')}</dt><dd className="num">{formatINR(q.childrenCharge)}</dd></div>
            ) : null}
            {q.mealCharge > 0 ? (
              <div><dt>{q.plan.label}</dt><dd className="num">{formatINR(q.mealCharge)}</dd></div>
            ) : (
              <div><dt>Breakfast</dt><dd>included</dd></div>
            )}
            {q.petCharge > 0 ? (
              <div><dt>Pet, {plural(q.nightCount, 'night', 'nights')}</dt><dd className="num">{formatINR(q.petCharge)}</dd></div>
            ) : null}
            {q.taxes.map((t) => (
              <div key={t.id} className={styles.tax}><dt>{t.label}</dt><dd className="num">{formatINR(t.amount)}</dd></div>
            ))}
          </dl>
          <div className={styles.total}>
            <span>Total for the stay</span>
            <strong className="num" aria-live="polite">{formatINR(q.total)}</strong>
          </div>
          {blocked ? <p className={styles.sumWarn}>One of these nights is sold out for this room. Please choose other dates.</p> : null}
          <p className={styles.assume}>{pricing.gst.assumption}</p>
        </div>
      )}

      <p className={styles.times}>Check-in {resort.checkIn} · Check-out {resort.checkOut}</p>
      <details className={styles.policy}>
        <summary>Cancellation and payment</summary>
        <p>{policies.cancellation}</p>
        <p>{policies.payment}</p>
      </details>
    </>
  )
}

export default function Booking() {
  const [today, setToday] = useState<ISODate | null>(null)
  const [roomId, setRoomId] = useState<RoomId>(rooms[0]!.id)
  const [checkIn, setCheckIn] = useState<ISODate | ''>('')
  const [checkOut, setCheckOut] = useState<ISODate | ''>('')
  const [adults, setAdults] = useState(2)
  const [kids, setKids] = useState(0)
  const [tots, setTots] = useState(0)
  const [plan, setPlan] = useState<PlanId>('breakfast')
  const [pet, setPet] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [datesMissing, setDatesMissing] = useState(false)
  const [done, setDone] = useState<Done | null>(null)
  const [barOn, setBarOn] = useState(false)
  const summaryRef = useRef<HTMLElement | null>(null)
  const doneRef = useRef<HTMLHeadingElement | null>(null)

  const room = getRoom(roomId)

  // Read the link we were opened with (the assistant and the home page carry room, dates and guests over).
  useEffect(() => {
    const t = todayISO()
    const p = new URLSearchParams(window.location.search)
    const rid = p.get('room')
    const r = isRoomId(rid) ? getRoom(rid) : rooms[0]!
    setRoomId(r.id)
    setAdults(int(p.get('adults'), 1, r.maxAdults, Math.min(2, r.maxAdults)))
    const k = int(p.get('children'), 0, r.maxChildren, 0)
    setKids(k)
    setTots(int(p.get('under6'), 0, r.maxChildren - k, 0))
    const pl = p.get('plan')
    if (pl === 'half' || pl === 'full') setPlan(pl)
    if (p.get('pet') === '1' && r.pets) setPet(true)
    const i = p.get('in')
    const o = p.get('out')
    const last = addDays(t, pricing.windowDays)
    if (isValidISO(i) && i >= t && i < last && !isSoldOut(r.id, i)) {
      setCheckIn(i)
      if (isValidISO(o) && o > i && o <= last && diffNights(i, o) <= pricing.maxNights) {
        const b = firstSoldOut(r.id, i, o)
        if (!b) setCheckOut(o)
        else setNotice(`The ${r.name} is sold out on the night of ${formatLong(b)}. Your check-in is kept; choose a new day to leave.`)
      }
    } else if (isValidISO(i) && i >= t && i < last) {
      setNotice(`The ${r.name} is sold out on ${formatLong(i)}. Choose other dates, or look at another room.`)
    }
    setToday(t)
  }, [])

  // Keep the address shareable.
  useEffect(() => {
    if (!today) return
    const q = new URLSearchParams()
    q.set('room', roomId)
    if (checkIn) q.set('in', checkIn)
    if (checkIn && checkOut) q.set('out', checkOut)
    q.set('adults', String(adults))
    if (kids) q.set('children', String(kids))
    if (tots) q.set('under6', String(tots))
    if (plan !== 'breakfast') q.set('plan', plan)
    if (pet) q.set('pet', '1')
    window.history.replaceState(window.history.state, '', `${window.location.pathname}?${q.toString()}${window.location.hash}`)
  }, [today, roomId, checkIn, checkOut, adults, kids, tots, plan, pet])

  const q = useMemo(
    () => (checkIn && checkOut ? quote({ roomId, checkIn, checkOut, adults, children6to12: kids, childrenUnder6: tots, plan, pet }) : null),
    [roomId, checkIn, checkOut, adults, kids, tots, plan, pet],
  )
  const bookable = Boolean(q && q.unavailable.length === 0)

  const chooseRoom = useCallback(
    (id: RoomId) => {
      const r = getRoom(id)
      setRoomId(id)
      setAdults((a) => Math.min(a, r.maxAdults))
      const k = Math.min(kids, r.maxChildren)
      setKids(k)
      setTots(Math.min(tots, r.maxChildren - k))
      if (!r.pets) setPet(false)
      setNotice(null)
      if (!checkIn) return
      if (isSoldOut(id, checkIn)) {
        setCheckIn('')
        setCheckOut('')
        setNotice(`The ${r.name} is sold out on ${formatLong(checkIn)}. Please choose your dates again.`)
      } else if (checkOut) {
        const b = firstSoldOut(id, checkIn, checkOut)
        if (b) {
          setCheckOut('')
          setNotice(`The ${r.name} is sold out on the night of ${formatLong(b)}. Your check-in is kept; choose a new day to leave.`)
        }
      }
    },
    [checkIn, checkOut, kids, tots],
  )

  const onDates = useCallback((i: ISODate | '', o: ISODate | '') => {
    setCheckIn(i)
    setCheckOut(o)
    setNotice(null)
    if (i && o) setDatesMissing(false)
  }, [])

  const form = useDemoForm<Details>({
    initial: INITIAL,
    validators: {
      name: all(rules.required('Please tell us whose name the room is in'), rules.minLength(2, 'That looks too short for a name')),
      phone: all(rules.required('We confirm by phone, so we need a mobile number'), rules.phoneIN()),
      email: rules.email(),
      note: rules.maxLength(300, 'Keep the note under 300 characters'),
    },
    delay: 1100,
    onSuccess: (v) => {
      if (!q || !checkIn || !checkOut) return
      setDone({ ref: bookingRef(roomId, checkIn, checkOut), q, checkIn, checkOut, adults, kids, tots, pet: pet && room.pets, name: v.name.trim(), phone: v.phone.trim() })
    },
  })

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!bookable) {
      setDatesMissing(true)
      setNotice(q ? 'One of these nights is sold out for this room. Please choose other dates.' : 'Choose your dates before sending the enquiry.')
      const when = document.getElementById('when')
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      when?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
      window.setTimeout(() => when?.querySelector<HTMLButtonElement>('button[data-date][tabindex="0"]')?.focus({ preventScroll: true }), 450)
      return
    }
    form.submit(e)
  }

  useEffect(() => {
    if (done) {
      window.scrollTo({ top: 0 })
      doneRef.current?.focus({ preventScroll: true })
    }
  }, [done])

  // Phone: a bar with the running total until the summary itself is on screen.
  useEffect(() => {
    const el = summaryRef.current
    if (!el || done) return
    const io = new IntersectionObserver(([entry]) => {
      if (!entry) return
      setBarOn(!entry.isIntersecting && entry.boundingClientRect.top > 0)
    }, { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [done])

  const startAgain = () => {
    form.reset()
    setDone(null)
    setCheckIn('')
    setCheckOut('')
    setNotice(null)
    setDatesMissing(false)
  }

  if (done && form.status === 'success') {
    const d = done
    return (
      <div className={styles.wrap}>
        <section className={styles.done} aria-labelledby="done-title">
          <Picture img={img[looks[d.q.room.id].main.key]} alt={looks[d.q.room.id].main.alt} sizes="(min-width: 800px) 760px, 100vw" className={styles.donePic} />
          <p className={styles.doneRef}>Enquiry reference <strong className="num">{d.ref}</strong></p>
          <h1 className={styles.doneTitle} id="done-title" tabIndex={-1} ref={doneRef}>
            Thank you, {d.name.split(/\s+/)[0]}. That is how a booking would begin.
          </h1>
          <p className={styles.demo} role="status">
            This is a demo: nothing was sent and no booking was made.
          </p>
          <dl className={styles.doneList}>
            <div><dt>Room</dt><dd>{d.q.room.name}<small>{d.q.room.kind}</small></dd></div>
            <div><dt>Arrive</dt><dd>{formatLong(d.checkIn)}<small>from {resort.checkIn}</small></dd></div>
            <div><dt>Leave</dt><dd>{formatLong(d.checkOut)}<small>by {resort.checkOut} · {plural(d.q.nightCount, 'night', 'nights')}</small></dd></div>
            <div><dt>Guests</dt><dd>{guestLine(d.adults, d.kids, d.tots, d.pet)}</dd></div>
            <div><dt>Meals</dt><dd>{d.q.plan.label}</dd></div>
            <div><dt>Total</dt><dd><span className={`${styles.doneTotal} num`}>{formatINR(d.q.total)}</span><small>including {formatINR(d.q.taxTotal)} estimated GST</small></dd></div>
          </dl>
          <p className={styles.doneNote}>
            At a real resort, someone from the front desk would now call <span className="num">{d.phone}</span> to confirm the room and take a 25% advance by bank transfer. Here, the
            dates above were never held.
          </p>
          <div className={styles.doneActions}>
            <button type="button" className={styles.primary} onClick={startAgain}>Start another</button>
            <Link className={styles.textLink} href="/">Back to the valley</Link>
          </div>
        </section>
      </div>
    )
  }

  const maxKidsLeft = room.maxChildren - tots
  const maxTotsLeft = room.maxChildren - kids
  const busy = form.status === 'submitting'

  return (
    <div className={styles.wrap}>
      <header className={styles.head}>
        <h1>Book a stay</h1>
        <p>Fifteen rooms of four kinds. Pick a room and your nights; every night&rsquo;s tariff and the estimated GST are shown before you send anything.</p>
      </header>

      <form
        className={styles.layout}
        onSubmit={onSubmit}
        ref={form.formRef}
        noValidate
        aria-label="Booking enquiry"
        onKeyDown={(e) => {
          // Enter on a room or meal choice must not send the form.
          const t = e.target as HTMLElement
          if (e.key === 'Enter' && t instanceof HTMLInputElement && (t.type === 'radio' || t.type === 'checkbox')) e.preventDefault()
        }}
      >
        <fieldset className={styles.section}>
          <legend className={styles.h2}>Choose a room</legend>
          <div className={styles.rooms}>
            {rooms.map((r, i) => {
              const on = r.id === roomId
              const look = looks[r.id]
              return (
                <label key={r.id} className={styles.room} data-on={on ? '' : undefined}>
                  <input type="radio" name="room" value={r.id} checked={on} onChange={() => chooseRoom(r.id)} className="vh" />
                  <span className={styles.roomPic}>
<Picture img={img[look.main.key]} alt={look.main.alt} sizes="(min-width: 960px) 340px, (min-width: 620px) 48vw, 94vw" priority={i === 0} style={{ objectPosition: look.wide }} />
                  </span>
                  <span className={styles.roomBody}>
                    <span className={styles.roomTop}>
                      <span className={styles.roomName}>{r.name}</span>
                      <span className={styles.tick} aria-hidden="true"><Check /></span>
                    </span>
                    <span className={styles.roomKind}>{r.kind} · <span className="num">{r.sizeSqFt}</span> sq ft · {r.bed}</span>
                    <span className={styles.roomLooks}>{r.looksAt}.</span>
                    <span className={styles.roomFacts}>
                      Up to {r.maxAdults} adults{r.maxChildren ? ` and ${plural(r.maxChildren, 'child', 'children')}` : ''} · {r.pets ? 'Pets welcome' : 'No pets'}
                    </span>
                    <span className={styles.roomFoot}>
                      <span className={styles.roomPrice}>from <strong className="num">{formatINR(fromRate(r))}</strong> a night</span>
                    </span>
                  </span>
                </label>
              )
            })}
          </div>
          <p className={styles.photoNote}>{PHOTO_NOTE}</p>
        </fieldset>

        <section className={styles.section} id="when" aria-labelledby="when-title">
          <h2 className={styles.h2} id="when-title">When</h2>
          <p className={styles.lede}>
            Tap the night you arrive, then the morning you leave. Stays are {pricing.minNights} to {pricing.maxNights} nights; arrow keys move through the calendar.
          </p>
          {today ? (
            <DateRange room={room} today={today} checkIn={checkIn} checkOut={checkOut} onChange={onDates} notice={notice} invalid={datesMissing} />
          ) : (
            <div className={styles.calWait} aria-hidden="true" />
          )}
        </section>

        <section className={styles.section} aria-labelledby="who-title">
          <h2 className={styles.h2} id="who-title">Who is coming</h2>
          <div className={styles.steps}>
            <Stepper label="Adults" hint={`Aged 13 and over · up to ${room.maxAdults} in the ${room.name}`} value={adults} min={1} max={room.maxAdults} onChange={setAdults} />
            <Stepper label="Children, 6 to 12" hint={`Extra bed at ${formatINR(pricing.childWithBed)} a night`} value={kids} min={0} max={Math.max(0, maxKidsLeft)} onChange={setKids} />
            <Stepper label="Children under 6" hint="Stay and eat free; a cot is free on request" value={tots} min={0} max={Math.max(0, maxTotsLeft)} onChange={setTots} />
          </div>
          {room.pets ? (
            <label className={styles.pet} data-on={pet ? '' : undefined}>
              <input type="checkbox" className="vh" checked={pet} onChange={(e) => setPet(e.target.checked)} />
              <span className={styles.box} aria-hidden="true"><Check /></span>
              <span>
                We are bringing a dog or a cat
                <small>{formatINR(pricing.petPerNight)} a night. Not allowed in the dining room.</small>
              </span>
            </label>
          ) : (
            <p className={styles.petNo}>Travelling with a pet? Dogs and cats stay in the Oak Rooms and the Bagicha Cottage, which open onto the orchard.</p>
          )}

          <fieldset className={styles.plans}>
            <legend className={styles.h3}>Meals</legend>
            {pricing.mealPlans.map((m) => {
              const on = m.id === plan
              return (
                <label key={m.id} className={styles.plan} data-on={on ? '' : undefined}>
                  <input type="radio" name="plan" value={m.id} checked={on} onChange={() => setPlan(m.id)} className="vh" />
                  <span className={styles.dot} aria-hidden="true" />
                  <span className={styles.planText}>
                    {m.label}
                    <small>{m.note}</small>
                  </span>
                  <span className={`${styles.planPrice} num`}>
                    {m.adult === 0 ? 'Included' : <>+{formatINR(m.adult)}<small> per adult, per night</small></>}
                  </span>
                </label>
              )
            })}
          </fieldset>
        </section>

        <section className={styles.summary} id="summary" ref={summaryRef} aria-labelledby="summary-title">
          <Summary room={room} q={q} checkIn={checkIn} checkOut={checkOut} adults={adults} kids={kids} tots={tots} pet={pet && room.pets} />
        </section>

        <section className={styles.section} aria-labelledby="you-title">
          <h2 className={styles.h2} id="you-title">Your details</h2>
          <div className={styles.fields}>
            <div className={styles.field}>
              <label htmlFor="b-name">Full name</label>
              <input type="text" autoComplete="name" {...form.field('name', 'b')} />
              {form.errors.name ? <p className={styles.err} id="b-name-error">{form.errors.name}</p> : null}
            </div>
            <div className={styles.field}>
              <label htmlFor="b-phone">Mobile number</label>
              <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98xxx xxxxx" {...form.field('phone', 'b')} />
              {form.errors.phone ? <p className={styles.err} id="b-phone-error">{form.errors.phone}</p> : null}
            </div>
            <div className={styles.field}>
              <label htmlFor="b-email">Email <span>optional</span></label>
              <input type="email" inputMode="email" autoComplete="email" {...form.field('email', 'b')} />
              {form.errors.email ? <p className={styles.err} id="b-email-error">{form.errors.email}</p> : null}
            </div>
            <div className={`${styles.field} ${styles.wide}`}>
              <label htmlFor="b-note">Anything we should know <span>optional</span></label>
              <textarea rows={3} maxLength={320} placeholder="Arriving by the Shatabdi, an anniversary, no onion or garlic…" {...form.field('note', 'b')} />
              <p className={`${styles.count} num`} data-over={form.values.note.length > 300 ? '' : undefined}>{form.values.note.length}/300</p>
              {form.errors.note ? <p className={styles.err} id="b-note-error">{form.errors.note}</p> : null}
            </div>
          </div>

          {form.status === 'error' && form.formError ? (
            <p className={styles.formErr} role="alert">{form.formError}</p>
          ) : null}

          <div className={styles.send}>
            <button type="submit" className={styles.primary} data-busy={busy ? '' : undefined} aria-disabled={busy || undefined}>
              <span>{busy ? 'Checking the room' : q ? `Send enquiry · ${formatINR(q.total)}` : 'Send booking enquiry'}</span>
              <i aria-hidden="true" />
            </button>
            <p className={styles.demoNote}>This is a demo: nothing is sent and no booking is made. We never ask for card or UPI details here.</p>
          </div>
        </section>
      </form>

      <div className={styles.bar} data-on={barOn ? '' : undefined} aria-hidden={!barOn}>
        <p>
          {q ? (
            <>
              <strong className="num">{formatINR(q.total)}</strong>
              <span>{plural(q.nightCount, 'night', 'nights')} · {room.name}</span>
            </>
          ) : (
            <>
              <strong className="num">from {formatINR(fromRate(room))}</strong>
              <span>a night · {room.name}</span>
            </>
          )}
        </p>
        <a href="#summary" tabIndex={barOn ? 0 : -1}>Review</a>
      </div>
    </div>
  )
}
