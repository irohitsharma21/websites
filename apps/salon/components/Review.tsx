'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { formatINR } from '@rohit/kit/inr'
import { serviceById, type Stylist } from '@/content/salon'
import { fmtDuration, fmtTime } from '@/lib/slots'
import s from './Review.module.css'

const INITIAL = { name: '', phone: '' }
const VALIDATORS = {
  name: all<typeof INITIAL>(rules.required('Tell us whose name to put in the diary'), rules.minLength(2, 'That looks too short')),
  phone: all<typeof INITIAL>(rules.required('We confirm on this number'), rules.phoneIN()),
}

interface Props {
  open: boolean
  onClose: () => void
  onRestart: () => void
  picked: string[]
  stylist: Stylist | null
  dayLabel: string
  slot: number | null
  totalMin: number
  totalPrice: number
}

export default function Review({ open, onClose, onRestart, picked, stylist, dayLabel, slot, totalMin, totalPrice }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const inRef = useRef<HTMLDivElement>(null)
  // Keep the sheet the same height when the form gives way to the confirmation, so nothing jumps.
  const [lock, setLock] = useState<number | undefined>(undefined)
  const form = useDemoForm({ initial: INITIAL, validators: VALIDATORS, delay: 1000 })
  const { status, reset } = form

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])

  const close = () => {
    ref.current?.close()
  }
  const handleClose = () => {
    if (status === 'success') reset()
    setLock(undefined)
    onClose()
  }
  const submit = (e: FormEvent) => {
    setLock(inRef.current?.offsetHeight)
    form.submit(e)
  }

  const when = slot != null ? `${dayLabel}, ${fmtTime(slot)} – ${fmtTime(slot + totalMin)}` : ''
  const done = status === 'success'
  const busy = status === 'submitting'

  return (
    <dialog
      ref={ref}
      className={s.sheet}
      aria-labelledby="review-h"
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className={s.in} ref={inRef} style={lock ? { minHeight: lock } : undefined}>
        <button type="button" className={s.x} onClick={close} aria-label="Close">
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>

        <h2 id="review-h" className={s.title}>
          {done ? 'In the diary — in this demo.' : 'Your appointment'}
        </h2>
        <div className={s.slip}>
          <ul className={s.lines}>
            {picked.map((id) => {
              const sv = serviceById(id)
              return (
                <li key={id}>
                  <span>{sv.name}</span>
                  <span className={s.min}>{fmtDuration(sv.min)}</span>
                  <span className={s.amt}>{formatINR(sv.price)}</span>
                </li>
              )
            })}
          </ul>
          <dl className={s.facts}>
            <div>
              <dt>With</dt>
              <dd>{stylist?.name}</dd>
            </div>
            <div>
              <dt>When</dt>
              <dd>{when}</dd>
            </div>
            <div>
              <dt>In the chair</dt>
              <dd>{fmtDuration(totalMin)}</dd>
            </div>
            <div className={s.total}>
              <dt>To pay at the desk</dt>
              <dd>{formatINR(totalPrice)}</dd>
            </div>
          </dl>
        </div>

        {done ? (
          <div className={s.afterWrap}>
            <p className={s.demoDone} role="status">
              This is a demo: nothing was sent and no booking was made. On a live site {form.values.name.trim().split(' ')[0] || 'you'} would get a
              confirmation on WhatsApp, and the desk would see the slip above.
            </p>
            <div className={s.after}>
              <button type="button" className={s.primary} onClick={onRestart}>
                Start another
              </button>
              <button type="button" className={s.ghost} onClick={close}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <form ref={form.formRef} onSubmit={submit} noValidate className={s.form}>
            <div className={s.field}>
              <label htmlFor="bk-name">Your name</label>
              <input {...form.field('name', 'bk')} type="text" autoComplete="name" enterKeyHint="next" />
              <p className={s.err} id="bk-name-error">
                {form.errors.name ?? ''}
              </p>
            </div>
            <div className={s.field}>
              <label htmlFor="bk-phone">Mobile number</label>
              <input {...form.field('phone', 'bk')} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" enterKeyHint="done" />
              <p className={s.err} id="bk-phone-error">
                {form.errors.phone ?? ''}
              </p>
            </div>
            {form.formError ? (
              <p className={s.formErr} role="alert">
                {form.formError}
              </p>
            ) : null}
            <div className={s.submitRow}>
              <button type="submit" className={s.primary} disabled={busy} data-busy={busy || undefined}>
                {busy ? 'Writing it in…' : 'Confirm booking'}
              </button>
              <p className={s.demo}>Demo only. Nothing is sent, no chair is held and there is nothing to pay.</p>
            </div>
          </form>
        )}
      </div>
    </dialog>
  )
}
