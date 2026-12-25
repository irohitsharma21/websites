'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { all, rules, useDemoForm } from '@rohit/kit/form'
import { byModel, ENDS, ENDS_SHORT, sizeLabel, type EndKey } from '@/content/products'
import { clearRfq, removeItem, updateItem, useHydrated, useLists, type RfqItem } from '@/lib/store'
import { changeThenFocus } from '@/lib/focus'
import { ValveDrawing } from './ValveDrawing'
import s from '@/app/inner.module.css'

const INCOTERMS = ['EXW Jalandhar', 'FCA ICD Ludhiana', 'FOB Nhava Sheva', 'FOB Mundra', 'CIF destination port', 'Delivered within India']
const INSPECTION = ['Varpal test certificates only', 'Buyer will witness tests at the works', 'Third-party inspection agency (buyer’s choice)']

const initial = { name: '', company: '', email: '', phone: '', country: 'India', destination: '', incoterm: INCOTERMS[0], inspection: INSPECTION[0], message: '' }

export function QuoteView() {
  const { rfq } = useLists()
  const ready = useHydrated()
  const [sent, setSent] = useState<RfqItem[] | null>(null)
  const [listError, setListError] = useState<string | null>(null)
  const form = useDemoForm({
    initial,
    validators: {
      name: rules.required('Enter your name'),
      company: rules.required('Enter your company name'),
      email: all(rules.required('Enter your work email'), rules.email()),
      phone: rules.pattern(/^\+?[\d\s\-()]{7,18}$/, 'Enter a phone number with country code'),
      country: rules.required('Enter the country'),
      message: rules.maxLength(800),
    },
    onSuccess: () => {
      setSent(rfq)
      clearRfq()
    },
  })
  // the form gives way to the confirmation: focus goes to its heading instead of falling to <body>
  useEffect(() => {
    if (form.status === 'success') document.getElementById('rfq-sent')?.focus()
  }, [form.status])
  const missing = rfq.filter((i) => i.dn == null).length
  const totalQty = rfq.reduce((n, i) => n + i.qty, 0)

  if (form.status === 'success' && sent) {
    return (
      <div className={`sheet ${s.success}`} role="status">
        <h2 id="rfq-sent" tabIndex={-1}>
          Demo complete: nothing was sent
        </h2>
        <p className="demo">
          This is a concept website for a fictional company. No enquiry was sent and nobody will reply. On a real site
          this list would reach the sales desk with the details below.
        </p>
        <table className={`data ${s.summary}`}>
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Size</th>
              <th scope="col">Ends</th>
              <th scope="col" className="num">
                Qty
              </th>
            </tr>
          </thead>
          <tbody>
            {sent.map((i) => (
              <tr key={i.id}>
                <th scope="row" className="model">
                  {i.model}
                </th>
                <td>{i.dn ? sizeLabel(i.dn) : ''}</td>
                <td>{ENDS_SHORT[i.ends as EndKey] ?? i.ends}</td>
                <td className="num">{i.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          For {form.values.company}, {form.values.country}. Price basis: {form.values.incoterm}. Inspection: {form.values.inspection}.
        </p>
        <Link href="/products/" className="btn btn-primary">
          Back to the catalogue
        </Link>
      </div>
    )
  }

  if (!ready) return <div className={`sheet ${s.emptyBox}`} aria-busy="true" style={{ minHeight: 220 }} />

  if (rfq.length === 0) {
    return (
      <div className={`sheet ${s.emptyBox}`}>
        <h2 id="rfq-empty" tabIndex={-1}>
          Your RFQ list is empty
        </h2>
        <p>
          Add series from the catalogue or from a datasheet. Each line carries a size, an end connection, a quantity and
          your notes. The list stays on this device until you send it.
        </p>
        <Link href="/products/" className="btn btn-primary">
          Open the catalogue
        </Link>
      </div>
    )
  }

  return (
    <div className={s.quoteGrid}>
      <section className="sheet" aria-labelledby="ql">
        <h2 id="ql" className={s.blockTitle}>
          Your list <small>{rfq.length} {rfq.length === 1 ? 'line' : 'lines'}, {totalQty.toLocaleString('en-IN')} {totalQty === 1 ? 'valve' : 'valves'}</small>
        </h2>
        <ul className={s.items}>
          {rfq.map((i) => {
            const p = byModel(i.model)
            if (!p) return null
            const needSize = i.dn == null && listError != null
            return (
              <li key={i.id} className={s.item}>
                <div className={s.itemHead}>
                  <ValveDrawing kind={p.drawing} ends={p.drawEnds} variant="thumb" />
                  <div>
                    <Link href={`/products/${p.slug}/`} className="model">
                      {p.model}
                    </Link>
                    <p>
                      {p.name}, {p.rating}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={s.remove}
                    data-line-remove={i.id}
                    onClick={(e) => {
                      // the line goes; focus moves to the remove button of the line that takes its place
                      const shown = rfq.filter((x) => byModel(x.model))
                      const rest = shown.filter((x) => x !== i)
                      const next = rest[Math.min(shown.indexOf(i), rest.length - 1)]
                      changeThenFocus(e, () => removeItem(i.id), () => (next ? document.querySelector<HTMLElement>(`[data-line-remove="${next.id}"]`) : document.getElementById('rfq-empty')))
                    }}
                    aria-label={`Remove ${p.model} from the list`}
                  >
                    <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
                      <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  </button>
                </div>
                <div className={s.itemGrid}>
                  <div className="field">
                    <label htmlFor={`dn-${i.id}`}>Size</label>
                    <select
                      id={`dn-${i.id}`}
                      className="select"
                      value={i.dn ?? ''}
                      aria-invalid={needSize ? true : undefined}
                      aria-describedby={needSize ? `dn-${i.id}-error` : undefined}
                      onChange={(e) => updateItem(i.id, { dn: e.target.value ? Number(e.target.value) : null })}
                    >
                      <option value="">Choose a size</option>
                      {p.sizes.map((d) => (
                        <option key={d} value={d}>
                          {sizeLabel(d)}
                        </option>
                      ))}
                    </select>
                    {needSize && (
                      <span className="error" id={`dn-${i.id}-error`}>
                        Choose a size for this line
                      </span>
                    )}
                  </div>
                  <div className="field">
                    <label htmlFor={`end-${i.id}`}>Ends</label>
                    <select id={`end-${i.id}`} className="select" value={i.ends} onChange={(e) => updateItem(i.id, { ends: e.target.value })}>
                      {p.ends.map((x) => (
                        <option key={x} value={x}>
                          {ENDS[x]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor={`qty-${i.id}`}>Quantity</label>
                    <Qty id={`qty-${i.id}`} value={i.qty} onChange={(qty) => updateItem(i.id, { qty })} />
                  </div>
                  <div className="field">
                    <label htmlFor={`n-${i.id}`}>Notes (optional)</label>
                    <input id={`n-${i.id}`} className="input" type="text" maxLength={160} value={i.notes} onChange={(e) => updateItem(i.id, { notes: e.target.value })} placeholder="Fluid, temperature, gear operator, special trim" />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        <div className={s.listFoot}>
          <Link href="/products/">Add more from the catalogue</Link>
          <button type="button" className="btn btn-quiet btn-sm" onClick={(e) => changeThenFocus(e, clearRfq, () => document.getElementById('rfq-empty'))}>
            Empty the list
          </button>
        </div>
      </section>

      <section className="sheet" aria-labelledby="qf">
        <h2 id="qf" className={s.blockTitle}>
          Company details
        </h2>
        <form
          ref={form.formRef}
          className={s.form}
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            if (missing > 0) {
              setListError(`${missing} ${missing === 1 ? 'line has' : 'lines have'} no size yet. Choose a size for each line in the list.`)
              document.querySelector<HTMLElement>('select[id^="dn-"][aria-invalid], select[id^="dn-"]')?.focus()
              return
            }
            setListError(null)
            form.submit(e)
          }}
        >
          <div className={s.formGrid}>
            <Field label="Your name" error={form.errors.name} id="f-name">
              <input className="input" type="text" autoComplete="name" {...form.field('name')} />
            </Field>
            <Field label="Company" error={form.errors.company} id="f-company">
              <input className="input" type="text" autoComplete="organization" {...form.field('company')} />
            </Field>
            <Field label="Work email" error={form.errors.email} id="f-email">
              <input className="input" type="email" autoComplete="email" inputMode="email" {...form.field('email')} />
            </Field>
            <Field label="Phone (optional)" error={form.errors.phone} id="f-phone">
              <input className="input" type="tel" autoComplete="tel" inputMode="tel" placeholder="+91 …" {...form.field('phone')} />
            </Field>
            <Field label="Country" error={form.errors.country} id="f-country">
              <input className="input" type="text" autoComplete="country-name" {...form.field('country')} />
            </Field>
            <Field label="Destination port or city (optional)" id="f-destination">
              <input className="input" type="text" {...form.field('destination')} />
            </Field>
            <Field label="Price basis" id="f-incoterm">
              <select className="select" {...form.field('incoterm')}>
                {INCOTERMS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Inspection" id="f-inspection">
              <select className="select" {...form.field('inspection')}>
                {INSPECTION.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <div className={`field ${s.full}`}>
              <label htmlFor="f-message">Anything else (optional)</label>
              <textarea className="textarea" {...form.field('message')} placeholder="Project, required delivery date, documents you need" />
              {form.errors.message && (
                <span className="error" id="f-message-error">
                  {form.errors.message}
                </span>
              )}
            </div>
          </div>
          {(listError || form.formError) && (
            <p className={s.formError} role="alert">
              {listError ?? form.formError}
            </p>
          )}
          <p className="demo">Demo form. This is a concept website: pressing the button sends nothing to anyone.</p>
          <button type="submit" className="btn btn-primary" disabled={form.status === 'submitting'}>
            {form.status === 'submitting' ? 'Checking the list…' : `Send RFQ for ${rfq.length} ${rfq.length === 1 ? 'line' : 'lines'} (demo)`}
          </button>
        </form>
      </section>
    </div>
  )
}

/** A quantity you can clear and retype: the list follows each valid figure, and the field tidies itself when you leave it. */
function Qty({ id, value, onChange }: { id: string; value: number; onChange: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null)
  return (
    <input
      id={id}
      className="input"
      type="number"
      inputMode="numeric"
      min={1}
      max={9999}
      value={text ?? value}
      onChange={(e) => {
        setText(e.target.value)
        const n = Math.floor(Number(e.target.value))
        if (n >= 1) onChange(Math.min(9999, n))
      }}
      onBlur={() => setText(null)}
    />
  )
}

function Field({ label, error, id, children }: { label: string; error?: string; id: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <span className="error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </div>
  )
}
