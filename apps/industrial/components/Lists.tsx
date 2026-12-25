'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { addItem, clearCompare, MAX_COMPARE, toggleCompare, useHydrated, useLists } from '@/lib/store'
import { changeThenFocus, firstShown } from '@/lib/focus'
import s from './Chrome.module.css'

const NAV = [
  { href: '/products/', label: 'Products' },
  { href: '/compare/', label: 'Compare' },
  { href: '/export/', label: 'Export' },
]

export function NavLinks() {
  const path = usePathname() ?? '/'
  return (
    <>
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} className={s.navLink} aria-current={path.startsWith(n.href) ? 'page' : undefined}>
          {n.label}
        </Link>
      ))}
    </>
  )
}

export function RfqLink() {
  const { rfq } = useLists()
  const n = rfq.length
  return (
    <Link href="/quote/" className={s.rfq}>
      RFQ list
      <span className={s.count} data-on={n > 0}>
        {n}
      </span>
      <span className="vh">{n === 1 ? ' item' : ' items'}</span>
    </Link>
  )
}

/** Adds one line to the RFQ list and confirms in place. */
export function AddButton({
  model,
  dn = null,
  ends,
  qty = 1,
  notes = '',
  small,
  primary,
  label = 'Add to RFQ',
}: {
  model: string
  dn?: number | null
  ends: string
  qty?: number
  notes?: string
  small?: boolean
  primary?: boolean
  label?: string
}) {
  const [done, setDone] = useState(false)
  const t = useRef<number | null>(null)
  useEffect(() => () => void (t.current && window.clearTimeout(t.current)), [])
  return (
    <button
      type="button"
      className={`btn ${small ? 'btn-sm' : ''} ${primary ? 'btn-primary' : ''} ${s.add}`}
      data-done={done}
      onClick={() => {
        addItem({ model, dn, ends, qty, notes })
        setDone(true)
        if (t.current) window.clearTimeout(t.current)
        t.current = window.setTimeout(() => setDone(false), 1600)
      }}
    >
      <span aria-live="polite">{done ? 'Added to list' : label}</span>
      <span className="vh"> {model}</span>
    </button>
  )
}

export function CompareToggle({ model, label = 'Compare' }: { model: string; label?: string }) {
  const { compare } = useLists()
  const on = compare.includes(model)
  const full = !on && compare.length >= MAX_COMPARE
  return (
    <label className={s.cmp} title={full ? 'Four series are already in the compare tray' : undefined}>
      <input type="checkbox" checked={on} disabled={full} data-compare={model} onChange={() => toggleCompare(model)} />
      <span>
        {label}
        <span className="vh"> {model}</span>
      </span>
    </label>
  )
}

export function CompareTray() {
  const { compare } = useLists()
  const ready = useHydrated()
  const path = usePathname() ?? '/'
  const tray = useRef<HTMLElement>(null)
  if (!ready || compare.length === 0 || path.startsWith('/compare') || path.startsWith('/quote') || path.startsWith('/og')) return null
  // A chip leaves the tray when its series is removed, and the tray leaves the page with the last one.
  // Focus moves to the next chip; when the tray has gone, to that series' own Compare box if this page shows it.
  const box = (models: string[]) => models.map((m) => firstShown(`input[data-compare="${m}"]`)).find(Boolean)
  const remove = (m: string, e: MouseEvent) => {
    const rest = compare.filter((x) => x !== m)
    const next = rest[Math.min(compare.indexOf(m), rest.length - 1)]
    changeThenFocus(e, () => toggleCompare(m), () => (next ? tray.current?.querySelector<HTMLElement>(`[data-tray-remove="${next}"]`) : box([m])))
  }
  return (
    <>
      <div className={`${s.spacer} no-print`} aria-hidden="true" />
      <aside ref={tray} className={`${s.tray} light no-print`} aria-label="Compare tray">
        <div className={`wrap ${s.trayIn}`}>
          <p className={s.trayTitle}>
            Compare {compare.length} of {MAX_COMPARE}
          </p>
          <ul className={s.trayList}>
            {compare.map((m) => (
              <li key={m} className={s.chip}>
                {m}
                <button type="button" data-tray-remove={m} onClick={(e) => remove(m, e)} aria-label={`Remove ${m} from compare`}>
                  <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className={`btn btn-quiet btn-sm ${s.trayClear}`} onClick={(e) => changeThenFocus(e, clearCompare, () => box(compare))}>
            Clear
          </button>
          <Link href="/compare/" className="btn btn-primary">
            {compare.length < 2 ? 'Open compare' : `Compare ${compare.length} side by side`}
          </Link>
        </div>
      </aside>
    </>
  )
}
