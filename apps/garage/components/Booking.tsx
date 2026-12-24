'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { formatINR } from '@rohit/kit/inr'
import { sizes, totals, timeLabel } from '@/content/services'
import { estimate, useEstimate } from '@/lib/estimate'
import { Arrow, Check } from './icons'
import s from './Tool.module.css'

const HOURS = [9, 10, 11, 12, 14, 15, 16, 17]
const hourLabel = (h: number) => `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'pm' : 'am'}`
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
function hash(str: string) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}
/** Bays free for an hour: steady for a given date, so the page looks the same on every visit that day. */
function baysFree(day: string, hour: number, sunday: boolean) {
  const n = hash(`${day}-${hour}`) % 7
  const free = n < 2 ? 0 : n < 4 ? 1 : n < 6 ? 2 : 3
  return sunday ? Math.min(free, 2) : free
}
const longDate = (d: Date) => d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })

type V = { name: string; phone: string; car: string; reg: string; address: string; notes: string; slot: string }
const initial: V = { name: '', phone: '', car: '', reg: '', address: '', notes: '', slot: '' }

export function Booking() {
  const est = useEstimate()
  const sum = totals(est.jobs, est.size, est.pickup)
  const [days, setDays] = useState<Date[]>([])
  const [day, setDay] = useState('')
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const t = new Date()
    const list = Array.from({ length: 10 }, (_, i) => new Date(t.getFullYear(), t.getMonth(), t.getDate() + i))
    setDays(list)
    setNow(t)
  }, [])
  const onlyDetailing = sum.lines.length > 0 && sum.lines.every((l) => l.job.detailing)
  const blocked = (d: Date) => d.getDay() === 0 && sum.lines.length > 0 && !onlyDetailing

  const validators = useMemo(
    () => ({
      slot: rules.required('Choose a day and a time first'),
      name: all<V>(rules.required('Tell us your name'), rules.minLength(2)),
      phone: all<V>(rules.required('We need a number to confirm the slot'), rules.phoneIN()),
      car: rules.required('Which car is it? For example: 2019 petrol hatchback'),
      reg: rules.pattern(/^[A-Za-z]{2}[ -]?\d{1,2}[ -]?[A-Za-z]{0,3}[ -]?\d{1,4}$/, 'That does not look like a registration number, e.g. UP 16 AB 1234'),
      address: ((v: string) => (est.pickup && !v.trim() ? 'Where should we collect the car from?' : null)) as never,
    }),
    [est.pickup],
  )
  // a short pretend-send: the confirmation replaces the form while the tap is still fresh
  const form = useDemoForm<V>({ initial, validators, delay: 380 })
  const { values, errors, status } = form

  useEffect(() => {
    if (!day && days.length) {
      const first = days.find((d) => !blocked(d) && HOURS.some((h) => slotOpen(d, h)))
      if (first) setDay(iso(first))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days])

  function slotOpen(d: Date, h: number) {
    if (blocked(d)) return false
    if (d.getDay() === 0 && (h < 10 || h > 15)) return false
    if (now && iso(d) === iso(now) && h <= now.getHours()) return false
    return baysFree(iso(d), h, d.getDay() === 0) > 0
  }
  const doneRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (status !== 'success' || !doneRef.current) return
    const top = doneRef.current.getBoundingClientRect().top + window.scrollY - 104 // header, a gap, and the distance the card still has to rise
    window.scrollTo({ top, behavior: 'auto' })
    doneRef.current.focus({ preventScroll: true })
  }, [status])
  const current = days.find((d) => iso(d) === day)
  const [slotDay, slotHour] = values.slot ? values.slot.split('T') : ['', '']
  const chosenDate = days.find((d) => iso(d) === slotDay)

  if (status === 'success' && chosenDate) {
    return (
      <div className={s.done} role="status" ref={doneRef} tabIndex={-1}>
        <div className={s.doneMark} aria-hidden>
          <Check width={34} height={34} />
        </div>
        <h2 className={`display ${s.doneH}`}>Slot requested</h2>
        <p className={s.doneNote}>This is a demo: nothing was sent and no booking was made.</p>
        <dl className={s.doneFacts}>
          <div>
            <dt>When</dt>
            <dd>
              {longDate(chosenDate)}, {hourLabel(Number(slotHour))}
            </dd>
          </div>
          <div>
            <dt>How</dt>
            <dd>{est.pickup ? `We collect from ${values.address}` : 'You drive in to Sector 63'}</dd>
          </div>
          <div>
            <dt>Car</dt>
            <dd>
              {values.car}
              {values.reg ? `, ${values.reg.toUpperCase()}` : ''}
            </dd>
          </div>
          <div>
            <dt>Estimate</dt>
            <dd>{sum.lines.length ? `${sum.lines.length} ${sum.lines.length === 1 ? 'job' : 'jobs'}, ${formatINR(sum.total)} with GST` : 'Inspection first, estimate after'}</dd>
          </div>
        </dl>
        <p className={s.doneNext}>On a real site, {values.name.split(' ')[0]} would now get a WhatsApp message confirming the bay, and a reminder the evening before.</p>
        <div className={s.doneRow}>
          <Link href="/" className="btn ink">
            Back to the wheel <Arrow />
          </Link>
          <button type="button" className={s.clear} onClick={() => form.reset()}>
            Book another slot
          </button>
        </div>
      </div>
    )
  }

  if (days.length === 0) return <div className={s.wait} aria-busy="true" aria-label="Loading the bay diary" />

  return (
    <form ref={form.formRef} className={s.book} onSubmit={form.submit} noValidate>
      <section className={s.step} aria-labelledby="b-what">
        <h2 id="b-what" className={`display ${s.stepH}`}>
          The work
        </h2>
        {sum.lines.length ? (
          <div className={s.work}>
            <ul className={s.workList}>
              {sum.lines.map((l) => (
                <li key={l.job.id}>
                  <span>{l.job.name}</span>
                  <span className="num">{formatINR(l.parts + l.labour)}</span>
                </li>
              ))}
            </ul>
            <p className={s.workSum}>
              <span>
                {sizes.find((z) => z.id === est.size)?.name} · {timeLabel(sum.hours, sum.nights)}
              </span>
              <b className="num">{formatINR(sum.total)} with GST</b>
            </p>
            <Link href="/estimate/" className={s.edit}>
              Change the estimate
            </Link>
          </div>
        ) : (
          <div className={s.work}>
            <p className={s.empty}>No jobs chosen. That is fine: book an inspection slot and we will write the estimate with the car on the lift.</p>
            <Link href="/estimate/" className={s.edit}>
              Or build an estimate first
            </Link>
          </div>
        )}
      </section>

      <section className={s.step} aria-labelledby="b-how">
        <h2 id="b-how" className={`display ${s.stepH}`}>
          Getting it here
        </h2>
        <div className={s.modes} role="radiogroup" aria-label="How the car reaches us">
          <button type="button" role="radio" aria-checked={!est.pickup} className={s.mode} onClick={() => estimate.setPickup(false)}>
            <b>I will drive in</b>
            <span>Sector 63, Noida. Tea is on us.</span>
          </button>
          <button type="button" role="radio" aria-checked={est.pickup} className={s.mode} onClick={() => estimate.setPickup(true)}>
            <b>Collect it from me</b>
            <span>Within 8 km. {sum.lines.length && sum.pickup === 0 && est.pickup ? 'Free on this estimate.' : `${formatINR(299)}, free above ${formatINR(5000)}.`}</span>
          </button>
        </div>
      </section>

      <section className={s.step} aria-labelledby="b-when">
        <h2 id="b-when" className={`display ${s.stepH}`}>
          Day and hour
        </h2>
        {
          <>
            <div className={s.days} role="radiogroup" aria-label="Day">
              {days.map((d, i) => {
                const k = iso(d)
                const off = blocked(d) || !HOURS.some((h) => slotOpen(d, h))
                return (
                  <button key={k} type="button" role="radio" aria-checked={day === k} disabled={off} className={s.dayBtn} onClick={() => setDay(k)}>
                    <span>{i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' })}</span>
                    <b>{d.getDate()}</b>
                    <span>{d.toLocaleDateString('en-IN', { month: 'short' })}</span>
                  </button>
                )
              })}
            </div>
            {current ? (
              <div className={s.slots} role="radiogroup" aria-label={`Time on ${longDate(current)}`}>
                {HOURS.map((h) => {
                  const closed = current.getDay() === 0 && (h < 10 || h > 15)
                  const free = closed ? 0 : baysFree(day, h, current.getDay() === 0)
                  const open = slotOpen(current, h)
                  const val = `${day}T${h}`
                  return (
                    <button key={h} type="button" name="slot" role="radio" aria-checked={values.slot === val} disabled={!open} className={s.slot} data-free={free} onClick={() => form.set('slot', val)}>
                      <b className="num">{hourLabel(h)}</b>
                      <span>{closed ? 'Closed' : !open ? (free === 0 ? 'Full' : 'Gone') : free === 1 ? 'Last bay' : `${free} bays free`}</span>
                    </button>
                  )
                })}
              </div>
            ) : null}
            {days.some(blocked) ? <p className={s.hint}>Sunday is for detailing only, so it is switched off for this estimate.</p> : null}
            {errors.slot ? (
              <p className={s.error} id="f-slot-error" role="alert">
                {errors.slot}
              </p>
            ) : null}
          </>
        }
      </section>

      <section className={s.step} aria-labelledby="b-you">
        <h2 id="b-you" className={`display ${s.stepH}`}>
          You and the car
        </h2>
        <div className={s.fields}>
          <Field label="Your name" error={errors.name} id="f-name">
            <input type="text" autoComplete="name" {...form.field('name')} />
          </Field>
          <Field label="Mobile number" error={errors.phone} id="f-phone" hint="10 digits. Used only for this demo screen.">
            <input type="tel" inputMode="tel" autoComplete="tel" {...form.field('phone')} />
          </Field>
          <Field label="Car" error={errors.car} id="f-car" hint="Year, fuel and body, or the model name.">
            <input type="text" {...form.field('car')} />
          </Field>
          <Field label="Registration number (optional)" error={errors.reg} id="f-reg">
            <input type="text" autoCapitalize="characters" {...form.field('reg')} />
          </Field>
          {est.pickup ? (
            <Field label="Pick-up address" error={errors.address} id="f-address" wide>
              <input type="text" autoComplete="street-address" {...form.field('address')} />
            </Field>
          ) : null}
          <Field label="Anything we should know (optional)" id="f-notes" wide>
            <textarea rows={3} {...form.field('notes')} />
          </Field>
        </div>
      </section>

      <div className={s.send}>
        {status === 'error' ? (
          <p className={s.error} role="alert">
            {form.formError}
          </p>
        ) : null}
        <button type="submit" className="btn" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Checking the bay…' : chosenDate ? `Request ${hourLabel(Number(slotHour))}, ${chosenDate.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}` : 'Request this slot'}
          <Arrow />
        </button>
        <p className={s.demo}>This is a demo form. Nothing you type leaves this page, and no booking is made.</p>
      </div>
    </form>
  )
}

function Field({ label, error, hint, id, wide, children }: { label: string; error?: string; hint?: string; id: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={s.f} data-wide={wide} data-bad={Boolean(error)}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p className={s.error} id={`${id}-error`}>
          {error}
        </p>
      ) : hint ? (
        <p className={s.fHint}>{hint}</p>
      ) : null}
    </div>
  )
}
