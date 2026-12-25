'use client'
import Link from 'next/link'
import { useState } from 'react'
import { byModel, ENDS_SHORT, inchRange, MATERIALS, ratingsOf, SERVICES, sizeRange, testPressures, TYPES, type Product } from '@/content/products'
import { clearCompare, MAX_COMPARE, toggleCompare, useHydrated, useLists } from '@/lib/store'
import { changeThenFocus } from '@/lib/focus'
import { ValveDrawing } from './ValveDrawing'
import { AddButton } from './Lists'
import { ScrollX } from './ScrollX'
import s from '@/app/inner.module.css'

const ROWS: { label: string; get: (p: Product) => string }[] = [
  { label: 'Type', get: (p) => TYPES[p.type] },
  { label: 'Pattern', get: (p) => p.pattern },
  { label: 'Body material', get: (p) => MATERIALS[p.material] },
  { label: 'Body grade', get: (p) => p.grade },
  { label: 'Size range', get: (p) => `${sizeRange(p)} (${inchRange(p)})` },
  { label: 'Pressure rating', get: (p) => ratingsOf(p).join(', ') },
  { label: 'Working pressure', get: (p) => `${testPressures(p.rating).cwp} bar` },
  { label: 'Shell test', get: (p) => `${testPressures(p.rating).shell} bar` },
  { label: 'Ends', get: (p) => p.ends.map((e) => ENDS_SHORT[e]).join(', ') },
  { label: 'Design standard', get: (p) => p.design },
  { label: 'Face to face', get: (p) => p.faceToFace },
  { label: 'Trim', get: (p) => p.trim },
  { label: 'Temperature', get: (p) => p.temp },
  { label: 'Operation', get: (p) => p.operation },
  { label: 'Service', get: (p) => p.services.map((x) => SERVICES[x]).join(', ') },
]

export function CompareView() {
  const { compare } = useLists()
  const ready = useHydrated()
  const [onlyDiff, setOnlyDiff] = useState(false)
  const list = compare.map(byModel).filter((p): p is Product => Boolean(p))

  if (!ready) return <div className={`sheet ${s.emptyBox}`} aria-busy="true" style={{ minHeight: 220 }} />
  if (list.length === 0) {
    return (
      <div className={`sheet ${s.emptyBox}`}>
        <h2 id="cmp-empty" tabIndex={-1}>
          Nothing to compare yet
        </h2>
        <p>
          Tick “Compare” on up to {MAX_COMPARE} series in the catalogue. They are kept on this device, so you can come
          back to this page later.
        </p>
        <Link href="/products/" className="btn btn-primary">
          Open the catalogue
        </Link>
        <p>
          Or start with a common question:
          <button
            type="button"
            className={`btn btn-quiet ${s.askBtn}`}
            onClick={(e) => changeThenFocus(e, () => ['VG-150-CS', 'VG-300-CS', 'VG-600-CS'].forEach((m) => toggleCompare(m)), () => document.getElementById('cmp-diff'))}
          >
            Cast steel gate valves: Class 150 against 300 and 600
          </button>
        </p>
      </div>
    )
  }

  const rows = ROWS.map((r) => {
    const vals = list.map(r.get)
    return { ...r, vals, diff: list.length > 1 && new Set(vals).size > 1 }
  })
  const shown = onlyDiff ? rows.filter((r) => r.diff) : rows
  const nDiff = rows.filter((r) => r.diff).length

  return (
    <>
      <div className={s.cmpBar}>
        {list.length > 1 ? (
          <>
            <label className={s.switch}>
              <input id="cmp-diff" type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} />
              Differences only
            </label>
            <span className={s.key}>
              <i aria-hidden="true" /> {nDiff} of {rows.length} rows differ
            </span>
          </>
        ) : (
          <p className={s.key}>Add at least one more series to see differences.</p>
        )}
        <span style={{ flex: 1 }} />
        {list.length < MAX_COMPARE && (
          <Link href="/products/" className="btn btn-sm">
            Add another series
          </Link>
        )}
        <button type="button" className="btn btn-quiet btn-sm" onClick={(e) => changeThenFocus(e, clearCompare, () => document.getElementById('cmp-empty'))}>
          Clear all
        </button>
      </div>
      <ScrollX className="sheet" label="Comparison table">
        <table className={`data ${s.cmpTable}`} style={{ minWidth: 112 + list.length * 172 }}>
          <thead>
            <tr>
              <th scope="col">
                <span className="vh">Attribute</span>
              </th>
              {list.map((p, n) => (
                <th scope="col" key={p.model}>
                  <div className={s.cmpHead}>
                    <span className={s.cmpThumb}>
                      <ValveDrawing kind={p.drawing} ends={p.drawEnds} variant="thumb" />
                    </span>
                    <Link href={`/products/${p.slug}/`} className="model">
                      {p.model}
                    </Link>
                    <span>
                      {p.name}, {p.rating}
                    </span>
                    <div className={s.cmpActions}>
                      <AddButton model={p.model} ends={p.ends[0]} small label="Add to RFQ" />
                      <button
                        type="button"
                        className="btn btn-quiet btn-sm"
                        data-col-remove={p.model}
                        onClick={(e) => {
                          // the column goes; focus moves to the Remove button of the column that takes its place
                          const rest = list.filter((x) => x !== p)
                          const next = rest[Math.min(n, rest.length - 1)]
                          changeThenFocus(e, () => toggleCompare(p.model), () => (next ? document.querySelector<HTMLElement>(`[data-col-remove="${next.model}"]`) : document.getElementById('cmp-empty')))
                        }}
                      >
                        Remove<span className="vh"> {p.model}</span>
                      </button>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.label} className={r.diff ? s.diff : undefined}>
                <th scope="row">
                  {r.label}
                  {r.diff && <span className="vh"> (differs)</span>}
                </th>
                {r.vals.map((v, i) => (
                  <td key={list[i].model}>{v}</td>
                ))}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <th scope="row">Result</th>
                <td colSpan={list.length}>These series are identical on every row listed.</td>
              </tr>
            )}
          </tbody>
        </table>
      </ScrollX>
    </>
  )
}
