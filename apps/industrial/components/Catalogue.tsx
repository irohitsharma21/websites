'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import {
  DN_SIZES, ENDS, ENDS_SHORT, MATERIALS, products, RATINGS, SERVICES, sizeLabel, sizeRange, inchRange, TYPES, ratingsOf,
  type EndKey, type MaterialKey, type Product, type ServiceKey, type TypeKey,
} from '@/content/products'
import { activeCount, FILTER_KEYS, fromQuery, matches, NO_FILTERS, sortProducts, toQuery, type Filters, type SortKey } from '@/lib/filter'
import { changeThenFocus } from '@/lib/focus'
import { ValveDrawing } from './ValveDrawing'
import { AddButton, CompareToggle } from './Lists'
import s from './Catalogue.module.css'

const LABELS: Record<keyof Filters, string> = { type: 'Type', body: 'Body material', dn: 'Size', pn: 'Pressure class', ends: 'End connection', svc: 'Service' }
const SORTS: { key: SortKey; label: string }[] = [
  { key: 'type', label: 'Type' },
  { key: 'model', label: 'Model' },
  { key: 'body', label: 'Body material' },
  { key: 'size', label: 'Largest size' },
  { key: 'rating', label: 'Pressure rating' },
]

function optionsFor(k: keyof Filters): { value: string; label: string }[] {
  switch (k) {
    case 'type':
      return (Object.keys(TYPES) as TypeKey[]).map((v) => ({ value: v, label: TYPES[v] }))
    case 'body':
      return (Object.keys(MATERIALS) as MaterialKey[]).map((v) => ({ value: v, label: MATERIALS[v] }))
    case 'dn':
      return DN_SIZES.map((d) => ({ value: String(d), label: sizeLabel(d) }))
    case 'pn':
      return RATINGS.map((r) => ({ value: r, label: r }))
    case 'ends':
      return (Object.keys(ENDS) as EndKey[]).map((v) => ({ value: v, label: ENDS[v] }))
    case 'svc':
      return (Object.keys(SERVICES) as ServiceKey[]).map((v) => ({ value: v, label: SERVICES[v] }))
  }
}
const valueLabel = (k: keyof Filters, v: string) => optionsFor(k).find((o) => o.value === v)?.label ?? v
const endsText = (p: Product) => p.ends.map((e) => ENDS_SHORT[e]).join(', ')
const svcText = (p: Product) => p.services.map((x) => SERVICES[x]).join(', ')
const ratingText = (p: Product) => ratingsOf(p).join(', ')

export function Catalogue() {
  const [f, setF] = useState<Filters>(NO_FILTERS)
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'type', dir: 1 })
  const [synced, setSynced] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setF(fromQuery(window.location.search))
    setSynced(true)
  }, [])
  useEffect(() => {
    if (!synced) return
    window.history.replaceState(null, '', `${window.location.pathname}${toQuery(f)}`)
  }, [f, synced])

  const list = useMemo(() => sortProducts(products.filter((p) => matches(p, f)), sort.key, sort.dir), [f, sort])
  const n = activeCount(f)
  const dn = f.dn ? Number(f.dn) : null
  const addEnds = (p: Product) => (f.ends && p.ends.some((e) => e === f.ends) ? f.ends : p.ends[0])
  const setSortKey = (key: SortKey) => setSort((cur) => (cur.key === key ? { key, dir: cur.dir === 1 ? -1 : 1 } : { key, dir: 1 }))
  const ariaSort = (key: SortKey) => (sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none')
  const at = (sel: string) => root.current?.querySelector<HTMLElement>(sel)
  // Removing a filter takes its chip off the page, and with the last one the whole chip row or the "no match" box.
  // Focus moves to the chip that takes its place, or to the filter's own select when no chip is left.
  const drop = (k: keyof Filters, e: MouseEvent) => {
    const on = FILTER_KEYS.filter((x) => f[x])
    const rest = on.filter((x) => x !== k)
    const next = rest[Math.min(on.indexOf(k), rest.length - 1)]
    changeThenFocus(e, () => setF({ ...f, [k]: '' }), () => at(next ? `[data-chip="${next}"]` : `#f-${k}`))
  }
  const clearAll = (e: MouseEvent) => changeThenFocus(e, () => setF(NO_FILTERS), () => at(`#f-${FILTER_KEYS[0]}`))

  const Th = ({ k, children, num }: { k: SortKey; children: React.ReactNode; num?: boolean }) => (
    <th scope="col" aria-sort={ariaSort(k)} className={num ? 'num' : undefined}>
      <button type="button" className={s.sort} onClick={() => setSortKey(k)} data-on={sort.key === k}>
        {children}
        <svg width="9" height="14" viewBox="0 0 9 14" aria-hidden="true">
          <path d="M4.5 0L9 5.5H0z" opacity={sort.key === k && sort.dir === 1 ? 1 : 0.3} fill="currentColor" />
          <path d="M4.5 14L0 8.5h9z" opacity={sort.key === k && sort.dir === -1 ? 1 : 0.3} fill="currentColor" />
        </svg>
      </button>
    </th>
  )

  return (
    <div className={s.cat} ref={root}>
      <form className={`sheet ${s.filters}`} onSubmit={(e) => e.preventDefault()} aria-label="Filter the catalogue">
        {FILTER_KEYS.map((k) => (
          <div className="field" key={k}>
            <label htmlFor={`f-${k}`}>{LABELS[k]}</label>
            <select id={`f-${k}`} className="select" value={f[k]} data-on={f[k] !== ''} onChange={(e) => setF({ ...f, [k]: e.target.value })}>
              <option value="">Any</option>
              {optionsFor(k).map((o) => {
                const c = products.filter((p) => matches(p, { ...f, [k]: o.value })).length
                return (
                  <option key={o.value} value={o.value} disabled={c === 0 && f[k] !== o.value}>
                    {o.label} ({c})
                  </option>
                )
              })}
            </select>
          </div>
        ))}
      </form>

      <div className={s.status}>
        <p className={s.count} role="status">
          <b>{list.length}</b> of {products.length} series
          {dn ? <span> available in {sizeLabel(dn)}</span> : null}
        </p>
        {n > 0 && (
          <ul className={s.chips} aria-label="Active filters">
            {FILTER_KEYS.filter((k) => f[k]).map((k) => (
              <li key={k}>
                <button type="button" className={s.chip} data-chip={k} onClick={(e) => drop(k, e)}>
                  <span className="vh">Remove filter: </span>
                  {valueLabel(k, f[k])}
                  <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.8" />
                  </svg>
                </button>
              </li>
            ))}
            <li>
              <button type="button" className="btn btn-quiet btn-sm" onClick={clearAll}>
                Clear all
              </button>
            </li>
          </ul>
        )}
        <div className={`field ${s.sortSel}`}>
          <label htmlFor="sortby">Sort by</label>
          <select
            id="sortby"
            className="select light"
            value={`${sort.key}:${sort.dir}`}
            onChange={(e) => {
              const [key, dir] = e.target.value.split(':')
              setSort({ key: key as SortKey, dir: dir === '-1' ? -1 : 1 })
            }}
          >
            {SORTS.flatMap((o) => [
              <option key={`${o.key}1`} value={`${o.key}:1`}>
                {o.label}, {o.key === 'size' || o.key === 'rating' ? 'low to high' : 'A to Z'}
              </option>,
              <option key={`${o.key}-1`} value={`${o.key}:-1`}>
                {o.label}, {o.key === 'size' || o.key === 'rating' ? 'high to low' : 'Z to A'}
              </option>,
            ])}
          </select>
        </div>
      </div>

      {list.length === 0 ? (
        <div className={`sheet ${s.empty}`}>
          <h2>No series matches all {n} filters</h2>
          <p>We may still make it to order. Loosen one filter, or tell us what you need in the RFQ notes.</p>
          <div className={s.emptyBtns}>
            {FILTER_KEYS.filter((k) => f[k]).map((k) => {
              const c = products.filter((p) => matches(p, { ...f, [k]: '' })).length
              return (
                <button key={k} type="button" className="btn" onClick={(e) => drop(k, e)}>
                  Drop “{valueLabel(k, f[k])}” ({c} series)
                </button>
              )
            })}
            <button type="button" className="btn btn-primary" onClick={clearAll}>
              Clear all filters
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={`sheet ${s.tableWrap}`}>
            <table className={`data ${s.table}`}>
              <caption className="vh">Valve series. Column headers with buttons sort the table.</caption>
              <thead>
                <tr>
                  <th scope="col">
                    <span className="vh">Compare</span>
                  </th>
                  {Th({ k: 'model', children: 'Model' })}
                  {Th({ k: 'type', children: 'Series' })}
                  {Th({ k: 'body', children: 'Body' })}
                  {Th({ k: 'size', children: 'Sizes' })}
                  {Th({ k: 'rating', children: 'Rating' })}
                  <th scope="col">Ends</th>
                  <th scope="col">Design standard</th>
                  <th scope="col">Service</th>
                  <th scope="col">
                    <span className="vh">Add to RFQ list</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.model}>
                    <td className={s.cCmp}>
                      <CompareToggle model={p.model} label="" />
                    </td>
                    <th scope="row" className={s.cModel}>
                      <Link href={`/products/${p.slug}/`} className={s.modelLink}>
                        <span className={s.thumb}>
                          <ValveDrawing kind={p.drawing} ends={p.drawEnds} variant="thumb" />
                        </span>
                        <span className="model">{p.model}</span>
                      </Link>
                    </th>
                    <td>
                      <b className={s.name}>{p.name}</b>
                      <span className={s.pattern}>{p.pattern}</span>
                    </td>
                    <td>{MATERIALS[p.material]}</td>
                    <td className={s.nowrap}>
                      <b className={s.size}>{sizeRange(p)}</b>
                      <span className={s.pattern}>{inchRange(p)}</span>
                    </td>
                    <td className={s.nowrap}>
                      <b className={s.size}>{p.rating}</b>
                      {p.alsoRated ? <span className={s.pattern}>also {p.alsoRated.join(', ')}</span> : null}
                    </td>
                    <td>{endsText(p)}</td>
                    <td>{p.design}</td>
                    <td>{svcText(p)}</td>
                    <td className={s.cAdd}>
                      <AddButton model={p.model} dn={dn} ends={addEnds(p)} small label={dn ? `Add DN ${dn}` : 'Add to RFQ'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className={s.cards}>
            {list.map((p) => (
              <li key={p.model} className={`sheet ${s.card}`}>
                <Link href={`/products/${p.slug}/`} className={s.cardHead}>
                  <span className={s.cardThumb}>
                    <ValveDrawing kind={p.drawing} ends={p.drawEnds} variant="thumb" />
                  </span>
                  <span>
                    <span className={`model ${s.cardModel}`}>{p.model}</span>
                    <span className={s.cardName}>{p.name}</span>
                    <span className={s.pattern}>{p.pattern}</span>
                  </span>
                </Link>
                <dl className={s.cardSpecs}>
                  <div>
                    <dt>Sizes</dt>
                    <dd>
                      {sizeRange(p)} ({inchRange(p)})
                    </dd>
                  </div>
                  <div>
                    <dt>Rating</dt>
                    <dd>{ratingText(p)}</dd>
                  </div>
                  <div>
                    <dt>Ends</dt>
                    <dd>{endsText(p)}</dd>
                  </div>
                  <div>
                    <dt>Standard</dt>
                    <dd>{p.design}</dd>
                  </div>
                  <div>
                    <dt>Service</dt>
                    <dd>{svcText(p)}</dd>
                  </div>
                </dl>
                <div className={s.cardFoot}>
                  <CompareToggle model={p.model} />
                  <AddButton model={p.model} dn={dn} ends={addEnds(p)} small label={dn ? `Add DN ${dn} to RFQ` : 'Add to RFQ'} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
