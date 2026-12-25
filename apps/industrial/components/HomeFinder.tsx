'use client'
import Link from 'next/link'
import { useState } from 'react'
import { DN_SIZES, products, RATINGS, sizeLabel, TYPES, type TypeKey } from '@/content/products'
import { matches, NO_FILTERS, toQuery, type Filters } from '@/lib/filter'
import { changeThenFocus } from '@/lib/focus'
import s from './HomeFinder.module.css'

export function HomeFinder() {
  const [f, setF] = useState<Filters>(NO_FILTERS)
  const n = products.filter((p) => matches(p, f)).length
  const count = (k: keyof Filters, v: string) => products.filter((p) => matches(p, { ...f, [k]: v })).length
  const sel = (k: keyof Filters) => ({
    id: `hf-${k}`,
    className: 'select',
    value: f[k],
    'data-on': f[k] !== '',
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => setF({ ...f, [k]: e.target.value }),
  })
  return (
    <form className={`sheet ${s.finder}`} onSubmit={(e) => e.preventDefault()} aria-labelledby="hf-title">
      <h2 id="hf-title" className={s.title}>
        Find a valve
      </h2>
      <div className={s.fields}>
        <div className="field">
          <label htmlFor="hf-type">Type</label>
          <select {...sel('type')}>
            <option value="">Any type</option>
            {(Object.keys(TYPES) as TypeKey[]).map((t) => (
              <option key={t} value={t} disabled={count('type', t) === 0}>
                {TYPES[t]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="hf-dn">Size</label>
          <select {...sel('dn')}>
            <option value="">Any size</option>
            {DN_SIZES.map((d) => (
              <option key={d} value={d} disabled={count('dn', String(d)) === 0}>
                {sizeLabel(d)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="hf-pn">Pressure class</label>
          <select {...sel('pn')}>
            <option value="">Any class</option>
            {RATINGS.map((r) => (
              <option key={r} value={r} disabled={count('pn', r) === 0}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className={s.go}>
        {n > 0 ? (
          <Link href={`/products/${toQuery(f)}`} className="btn btn-primary">
            Show {n} {n === 1 ? 'series' : 'series'}
            <Arrow />
          </Link>
        ) : (
          <button type="button" className="btn" onClick={(e) => changeThenFocus(e, () => setF(NO_FILTERS), () => document.getElementById('hf-type'))}>
            Nothing matches. Reset
          </button>
        )}
        <p className={s.note} aria-live="polite">
          {n} of {products.length} series match
        </p>
      </div>
    </form>
  )
}

export function Arrow() {
  return (
    <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true" focusable="false">
      <path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}
