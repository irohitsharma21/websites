'use client'
// Table booking (demo). Slots follow the opening hours and India time; nothing is sent anywhere.
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { BAITHAK_FROM, CLOSED_DAY, MAX_PARTY, brand, occasions, seating } from '@/content/site'
import { addDays, clock, dateParts, dayOf, isBookable, niceDate, nowIST, slotsFor, type Now, type Slot } from '@/lib/time'
import s from './BookingForm.module.css'

type V = { date: string; time: string; party: string; occasion: string; seat: string; name: string; phone: string; notes: string }
const INITIAL: V = { date: '', time: '', party: '2', occasion: occasions[0], seat: 'main', name: '', phone: '', notes: '' }
const STATE_WORD: Record<Slot['state'], string> = { open: '', few: '2 left', full: 'Full', passed: 'Gone', large: 'Not for 7–8' }

function Err({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null
  return (
    <p className={s.err} id={id} role="alert">
      <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M8 1.5 15 14H1z" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M8 6.2v3.6M8 11.6v.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
      {msg}
    </p>
  )
}

export function BookingForm() {
  const [now, setNow] = useState<Now | null>(null)
  const [copied, setCopied] = useState(false)
  const [canShare, setCanShare] = useState(false)
  const doneRef = useRef<HTMLHeadingElement | null>(null)
  const nowRef = useRef<Now | null>(null)
  nowRef.current = now

  const form = useDemoForm<V>({
    initial: INITIAL,
    delay: 1100,
    validators: {
      date: all(rules.required('Choose a date'), (v) => (v && dayOf(v) === CLOSED_DAY ? 'We are closed on Mondays' : null)),
      time: (v, vals) => {
        if (!v) return 'Choose a time'
        const n = nowRef.current
        if (!n || !vals.date) return null
        const slot = slotsFor(vals.date, Number(vals.party), n).find((x) => String(x.minutes) === v)
        return slot && isBookable(slot.state) ? null : 'That time is no longer available. Choose another'
      },
      name: all(rules.required('Tell us whose name the table is under'), rules.minLength(2, 'That looks too short for a name')),
      phone: all(rules.required('We need a number in case the table changes'), rules.phoneIN('Enter a 10-digit Indian mobile number')),
      notes: rules.maxLength(280, 'Keep the note under 280 characters'),
    },
    failWhen: (vals) => {
      const slot = slotsFor(vals.date, Number(vals.party), nowIST()).find((x) => String(x.minutes) === vals.time)
      return slot && isBookable(slot.state) ? null : 'That table time has just passed. Choose a later one and book again.'
    },
  })
  const { values, set } = form
  const party = Number(values.party)

  // clock + defaults + link parameters (date, party, time only: nothing personal goes in a URL)
  useEffect(() => {
    const n = nowIST()
    setNow(n)
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
    const q = new URLSearchParams(window.location.search)
    const p = Math.max(1, Math.min(MAX_PARTY, Number(q.get('party')) || 2))
    let d = q.get('date') && /^\d{4}-\d{2}-\d{2}$/.test(q.get('date')!) && q.get('date')! >= n.date && q.get('date')! <= addDays(n.date, 29) ? q.get('date')! : ''
    if (!d) {
      for (let i = 0; i < 30; i++) {
        const c = addDays(n.date, i)
        if (slotsFor(c, p, n).some((x) => isBookable(x.state))) { d = c; break }
      }
    }
    set('party', String(p))
    set('date', d)
    if (p >= BAITHAK_FROM) set('seat', 'baithak')
    const t = q.get('time')
    if (t && slotsFor(d, p, n).some((x) => String(x.minutes) === t && isBookable(x.state))) set('time', t)
    const id = window.setInterval(() => setNow(nowIST()), 60000)
    return () => clearInterval(id)
  }, [set])

  const dates = useMemo(() => (now ? Array.from({ length: 30 }, (_, i) => addDays(now.date, i)) : []), [now])
  const slots = useMemo(() => (now && values.date ? slotsFor(values.date, party, now) : []), [now, values.date, party])
  const lunch = slots.filter((x) => x.service === 'lunch')
  const dinner = slots.filter((x) => x.service === 'dinner')
  const anyOpen = slots.some((x) => isBookable(x.state))
  const chosen = slots.find((x) => String(x.minutes) === values.time)

  // a change of date or party can take the chosen time away
  useEffect(() => {
    if (values.time && now && !(chosen && isBookable(chosen.state))) set('time', '')
  }, [values.time, chosen, now, set])
  useEffect(() => {
    if (party >= BAITHAK_FROM && values.seat !== 'baithak') set('seat', 'baithak')
    if (party < BAITHAK_FROM && values.seat === 'baithak') set('seat', 'main')
  }, [party, values.seat, set])
  useEffect(() => {
    if (form.status === 'success') doneRef.current?.focus()
  }, [form.status])

  const nextOpen = useMemo(() => {
    if (!now || !values.date) return ''
    for (let i = 1; i < 30; i++) {
      const c = addDays(values.date, i)
      if (c > addDays(now.date, 29)) break
      if (slotsFor(c, party, now).some((x) => isBookable(x.state))) return c
    }
    return ''
  }, [now, values.date, party])

  const seat = seating.find((x) => x.id === values.seat)
  const when = values.date ? niceDate(values.date, true) : ''
  const at = chosen ? chosen.label : ''
  const ref = values.date && values.time ? `SLQ-${values.date.slice(8, 10)}${values.date.slice(5, 7)}-${String(Math.floor(Number(values.time) / 60)).padStart(2, '0')}${String(Number(values.time) % 60).padStart(2, '0')}` : ''
  const shareText = `Table at ${brand.name} (demo booking)\n${when} at ${at || clock(Number(values.time || 0))}\n${party} ${party === 1 ? 'guest' : 'guests'} · ${seat?.label ?? ''}${values.occasion !== occasions[0] ? ' · ' + values.occasion : ''}\n${brand.address}\nRef ${ref}`

  const ics = () => {
    const [y, m, d] = values.date.split('-').map(Number)
    const start = new Date(Date.UTC(y, m - 1, d, 0, Number(values.time) - 330))
    const end = new Date(start.getTime() + 2 * 3600000)
    const f = (t: Date) => t.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Saleeqa concept//EN', 'BEGIN:VEVENT', `UID:${ref}@saleeqa.concept`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
      `SUMMARY:Table at ${brand.name} (demo booking)`, `LOCATION:${brand.address.replace(/,/g, '\\,')}`, `DESCRIPTION:${party} guests\\, ${seat?.label}. Demo booking from a concept website: no table was booked.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
    const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'saleeqa-table.ics'
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(shareText); setCopied(true); window.setTimeout(() => setCopied(false), 2200) } catch { setCopied(false) }
  }

  if (form.status === 'success') {
    return (
      <div className={s.done}>
        <div className={s.slip}>
          <p className={s.slipTop}><span>{brand.name}</span><span className="tnum">{ref}</span></p>
          <h2 ref={doneRef} tabIndex={-1}>Your table is held, {values.name.trim().split(/\s+/)[0]}.</h2>
          <dl className={s.rows}>
            <div><dt>Date</dt><dd>{when}</dd></div>
            <div><dt>Time</dt><dd className="tnum">{at}</dd></div>
            <div><dt>Guests</dt><dd className="tnum">{party}</dd></div>
            <div><dt>Table</dt><dd>{seat?.label}</dd></div>
            {values.occasion !== occasions[0] && <div><dt>Occasion</dt><dd>{values.occasion}</dd></div>}
            {values.notes.trim() && <div><dt>Note</dt><dd>{values.notes.trim()}</dd></div>}
          </dl>
          <p className={s.demoDone}>This is a demo: nothing was sent and no table was booked. {brand.name} is a concept website.</p>
        </div>
        <div className={s.after}>
          <p>We would hold it for fifteen minutes past the hour. Send the details to whoever is coming with you.</p>
          <div className={s.acts}>
            {canShare && <button type="button" className="btn" onClick={() => { navigator.share({ title: `Table at ${brand.name}`, text: shareText }).catch(() => {}) }}>Share</button>}
            <a className={canShare ? 'btn btn-line' : 'btn'} href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
            <button type="button" className="btn btn-line" onClick={copy}>{copied ? 'Copied' : 'Copy details'}</button>
            <button type="button" className="btn btn-line" onClick={ics}>Add to calendar</button>
          </div>
          <p className={s.again}>
            <button type="button" className={s.linkBtn} onClick={form.reset}>Book another table</button>
            <Link href="/#menu" className={s.linkBtn}>Read the menu</Link>
          </p>
          <span className="vh" role="status">{copied ? 'Booking details copied' : ''}</span>
        </div>
      </div>
    )
  }

  const busy = form.status === 'submitting'
  const slotGroup = (label: string, list: Slot[]) =>
    list.length > 0 && (
      <div className={s.service}>
        <p className={s.serviceName}>{label}</p>
        <div className={s.slots}>
          {list.map((x) => {
            const ok = isBookable(x.state)
            return (
              <label key={x.minutes} className={ok ? s.slot : s.slotOff}>
                <input type="radio" name="time" value={x.minutes} disabled={!ok} checked={values.time === String(x.minutes)} onChange={() => set('time', String(x.minutes))} />
                <span className="tnum">{x.label}{STATE_WORD[x.state] && <small>{STATE_WORD[x.state]}</small>}</span>
              </label>
            )
          })}
        </div>
      </div>
    )

  return (
    <form className={s.form} ref={form.formRef} onSubmit={form.submit} noValidate aria-busy={busy}>
      <div className={s.fields}>
        <fieldset className={s.set} aria-describedby={form.errors.date ? 'b-date-error' : undefined}>
          <legend>When</legend>
          <div className={s.dates} role="presentation">
            {dates.length === 0 && Array.from({ length: 8 }, (_, i) => <span key={i} className={s.dateGhost} aria-hidden="true" />)}
            {dates.map((d) => {
              const p = dateParts(d)
              const closed = dayOf(d) === CLOSED_DAY
              return (
                <label key={d} className={closed ? s.dateOff : s.date}>
                  <input type="radio" name="date" value={d} disabled={closed} checked={values.date === d} onChange={() => set('date', d)} />
                  <span>
                    <small>{now && d === now.date ? 'Today' : p.wd}</small>
                    <b className="tnum">{p.day}</b>
                    <small>{closed ? 'Closed' : p.mon}</small>
                  </span>
                </label>
              )
            })}
          </div>
          <Err id="b-date-error" msg={form.errors.date} />
        </fieldset>

        <fieldset className={s.set}>
          <legend>How many</legend>
          <div className={s.party} role="group" aria-label="Number of guests">
            <button type="button" className={s.step} onClick={() => set('party', String(Math.max(1, party - 1)))} disabled={party <= 1} aria-label="One guest fewer">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8h10" stroke="currentColor" strokeWidth="1.6" /></svg>
            </button>
            <output className={`${s.count} tnum`} aria-live="polite">{party}<small>{party === 1 ? 'guest' : 'guests'}</small></output>
            <button type="button" className={s.step} onClick={() => set('party', String(Math.min(MAX_PARTY, party + 1)))} disabled={party >= MAX_PARTY} aria-label="One guest more">
              <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="1.6" /></svg>
            </button>
          </div>
          {party >= BAITHAK_FROM ? (
            <p className={s.hint}>Nine or more sit in the Baithak, our private room. Set menus from ₹4,200 a person; the minimum at dinner is ₹45,000.</p>
          ) : party >= 7 ? (
            <p className={s.hint}>Tables for seven or eight are seated at 7:00, 7:30 or from 9:30 pm.</p>
          ) : null}
        </fieldset>

        <fieldset className={s.set} aria-describedby={form.errors.time ? 'b-time-error' : undefined}>
          <legend>What time <span className={s.legendNote}>{values.date ? niceDate(values.date) : ''}</span></legend>
          {!now ? (
            <div className={s.slots} aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <span key={i} className={s.slotGhost} />)}</div>
          ) : anyOpen ? (
            <>
              {slotGroup('Lunch', lunch)}
              {slotGroup('Dinner', dinner)}
            </>
          ) : (
            <div className={s.none}>
              <svg viewBox="0 0 48 32" width="48" height="32" aria-hidden="true"><path d="M5 26h38M9 26c0-9 6.5-15 15-15s15 6 15 15M24 11V7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="24" cy="5.5" r="1.8" fill="currentColor" /></svg>
              <p>
                <strong>{slots.length === 0 ? 'We are closed that day.' : slots.every((x) => x.state === 'passed') ? 'The last table for today has gone.' : 'Every table is taken that day.'}</strong>
                {nextOpen ? ` The next free table is on ${niceDate(nextOpen, true)}.` : ' Try another date.'}
              </p>
              {nextOpen && <button type="button" className="btn btn-line" onClick={() => set('date', nextOpen)}>See {dateParts(nextOpen).wdLong}</button>}
            </div>
          )}
          <Err id="b-time-error" msg={form.errors.time} />
        </fieldset>

        <fieldset className={s.set}>
          <legend>Where you would like to sit</legend>
          <div className={s.seats}>
            {seating.map((x) => {
              const off = party >= BAITHAK_FROM ? x.id !== 'baithak' : x.id === 'baithak'
              return (
                <label key={x.id} className={off ? s.seatOff : s.seat}>
                  <input type="radio" name="seat" value={x.id} disabled={off} checked={values.seat === x.id} onChange={() => set('seat', x.id)} />
                  <span><b>{x.label}</b><small>{x.line}</small></span>
                </label>
              )
            })}
          </div>
          <p className={s.hint}>A preference, not a promise: we will do our best.</p>
        </fieldset>

        <fieldset className={s.set}>
          <legend>Your details</legend>
          <div className={s.grid}>
            <div className={s.field}>
              <label htmlFor="b-name">Name</label>
              <input type="text" autoComplete="name" placeholder="Table under the name of" {...form.field('name', 'b')} />
              <Err id="b-name-error" msg={form.errors.name} />
            </div>
            <div className={s.field}>
              <label htmlFor="b-phone">Mobile number</label>
              <input type="tel" inputMode="tel" autoComplete="tel" placeholder="98xxx xxxxx" {...form.field('phone', 'b')} />
              <Err id="b-phone-error" msg={form.errors.phone} />
            </div>
            <div className={s.field}>
              <label htmlFor="b-occasion">Occasion</label>
              <select {...form.field('occasion', 'b')}>{occasions.map((o) => <option key={o}>{o}</option>)}</select>
            </div>
            <div className={`${s.field} ${s.wide}`}>
              <label htmlFor="b-notes">Anything we should know <span className={s.opt}>optional</span></label>
              <textarea rows={3} placeholder="Allergies, a high chair, a cake to keep cold" {...form.field('notes', 'b')} />
              <Err id="b-notes-error" msg={form.errors.notes} />
            </div>
          </div>
        </fieldset>
      </div>

      <aside className={s.side} aria-label="Your booking">
        <div className={s.slip}>
          <p className={s.slipTop}><span>{brand.name}</span><span>Table request</span></p>
          <dl className={s.rows}>
            <div><dt>Date</dt><dd>{when || <i>Choose a date</i>}</dd></div>
            <div><dt>Time</dt><dd className="tnum">{at || <i>Choose a time</i>}</dd></div>
            <div><dt>Guests</dt><dd className="tnum">{party}</dd></div>
            <div><dt>Table</dt><dd>{seat?.label}</dd></div>
            {values.occasion !== occasions[0] && <div><dt>Occasion</dt><dd>{values.occasion}</dd></div>}
          </dl>
          {form.status === 'error' && form.formError && <p className={s.formErr} role="alert">{form.formError}</p>}
          <button type="submit" className={`btn ${s.submit}`} disabled={busy}>
            {busy ? <><span className={s.spin} aria-hidden="true" />Holding your table</> : 'Book this table'}
          </button>
          <p className={s.demo}>Demo form: nothing is sent and no table is booked.</p>
        </div>
      </aside>
    </form>
  )
}
