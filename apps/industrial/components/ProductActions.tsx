'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ENDS, sizeLabel, type EndKey } from '@/content/products'
import { addItem, useLists } from '@/lib/store'
import s from '@/app/inner.module.css'

export function PrintButton() {
  return (
    <button type="button" className="btn btn-sm" onClick={() => window.print()}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4 6V1.5h8V6M4 12H1.5V6h13v6H12M4 9.5h8v5H4z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      Print datasheet
    </button>
  )
}

export function AddToList({ model, sizes, ends }: { model: string; sizes: number[]; ends: EndKey[] }) {
  const { rfq } = useLists()
  const [dn, setDn] = useState('')
  const [end, setEnd] = useState<string>(ends[0])
  const [qty, setQty] = useState('1')
  const [notes, setNotes] = useState('')
  const [tried, setTried] = useState(false)
  const [added, setAdded] = useState<string | null>(null)
  const q = Number(qty)
  const qtyBad = !Number.isInteger(q) || q < 1 || q > 9999
  const inList = rfq.filter((i) => i.model === model).length
  return (
    <form
      className={s.addForm}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!dn || qtyBad) {
          setAdded(null)
          return
        }
        addItem({ model, dn: Number(dn), ends: end, qty: q, notes: notes.trim() })
        setAdded(`${q} × ${model}, ${sizeLabel(Number(dn))}, added.`)
        setTried(false)
        setNotes('')
      }}
    >
      <div className={s.addGrid}>
        <div className="field">
          <label htmlFor="a-dn">Size</label>
          <select id="a-dn" className="select" value={dn} onChange={(e) => setDn(e.target.value)} aria-invalid={tried && !dn ? true : undefined} aria-describedby={tried && !dn ? 'a-dn-error' : undefined}>
            <option value="">Choose a size</option>
            {sizes.map((d) => (
              <option key={d} value={d}>
                {sizeLabel(d)}
              </option>
            ))}
          </select>
          {tried && !dn && (
            <span className="error" id="a-dn-error">
              Choose a size first
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="a-end">Ends</label>
          <select id="a-end" className="select" value={end} onChange={(e) => setEnd(e.target.value)}>
            {ends.map((x) => (
              <option key={x} value={x}>
                {ENDS[x]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="a-qty">Quantity</label>
          <input id="a-qty" className="input" type="number" inputMode="numeric" min={1} max={9999} value={qty} onChange={(e) => setQty(e.target.value)} aria-invalid={tried && qtyBad ? true : undefined} aria-describedby={tried && qtyBad ? 'a-qty-error' : undefined} />
          {tried && qtyBad && (
            <span className="error" id="a-qty-error">
              1 to 9,999
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor="a-notes">Notes for this line (optional)</label>
          <input id="a-notes" className="input" type="text" maxLength={160} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Fluid, temperature, gear operator, special trim" />
        </div>
      </div>
      <div className={s.addFoot}>
        <button type="submit" className="btn btn-primary">
          Add to RFQ list
        </button>
        <p className={s.live} role="status">
          {added ? (
            <>
              {added} <Link href="/quote/">Open the list</Link>
            </>
          ) : inList > 0 ? (
            <>
              {inList} {inList === 1 ? 'line' : 'lines'} of this series in your list. <Link href="/quote/">Open the list</Link>
            </>
          ) : (
            'Kept on this device until you send it.'
          )}
        </p>
      </div>
    </form>
  )
}
