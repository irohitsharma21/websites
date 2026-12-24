'use client'
import { useEffect, useMemo, useState } from 'react'
import { lamps, TYPES, MATERIALS, ROOMS, PRICES } from '@/content/lamps'
import { useShop } from '@/lib/shop'
import { LampTile } from './Lamp'
import { HangLamp } from './Poster'
import { Search, Close } from './icons'
import ui from './ui.module.css'
import s from './shop.module.css'

type Sort = 'featured' | 'low' | 'high' | 'name'
interface Filters { q: string; type: string[]; material: string[]; room: string[]; price: string; sort: Sort }
const EMPTY: Filters = { q: '', type: [], material: [], room: [], price: '', sort: 'featured' }

function read(): Filters {
  const p = new URLSearchParams(window.location.search)
  const list = (k: string) => (p.get(k) ?? '').split(',').filter(Boolean)
  const sort = p.get('sort') as Sort | null
  return { q: p.get('q') ?? '', type: list('type'), material: list('material'), room: list('room'), price: p.get('price') ?? '', sort: sort && ['low', 'high', 'name'].includes(sort) ? sort : 'featured' }
}
function write(f: Filters) {
  const p = new URLSearchParams()
  if (f.q.trim()) p.set('q', f.q.trim())
  for (const k of ['type', 'material', 'room'] as const) if (f[k].length) p.set(k, f[k].join(','))
  if (f.price) p.set('price', f.price)
  if (f.sort !== 'featured') p.set('sort', f.sort)
  const qs = p.toString()
  window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
}

export function Listing() {
  const { lit, allOn, allOff } = useShop()
  const [f, setF] = useState<Filters>(EMPTY)
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    setF(read())
    setLoaded(true)
  }, [])
  useEffect(() => {
    if (loaded) write(f)
  }, [f, loaded])

  const results = useMemo(() => {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean)
    const price = PRICES.find((p) => p.id === f.price)
    const out = lamps.filter((l) => {
      if (f.type.length && !f.type.includes(l.type)) return false
      if (f.material.length && !f.material.some((m) => (l.materials as string[]).includes(m))) return false
      if (f.room.length && !f.room.some((r) => (l.rooms as string[]).includes(r))) return false
      if (price && (l.price < price.min || l.price > price.max)) return false
      if (words.length) {
        const hay = `${l.name} ${l.kind} ${l.type} ${l.materials.join(' ')} ${l.rooms.join(' ')} ${l.line} ${l.holder}`.toLowerCase()
        if (!words.every((w) => hay.includes(w))) return false
      }
      return true
    })
    if (f.sort === 'low') out.sort((a, b) => a.price - b.price)
    if (f.sort === 'high') out.sort((a, b) => b.price - a.price)
    if (f.sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name))
    return out
  }, [f])

  const active = f.type.length + f.material.length + f.room.length + (f.price ? 1 : 0)
  const flip = (k: 'type' | 'material' | 'room', id: string) => setF((p) => ({ ...p, [k]: p[k].includes(id) ? p[k].filter((x) => x !== id) : [...p[k], id] }))
  const reset = () => setF({ ...EMPTY, sort: f.sort })

  const group = (label: string, k: 'type' | 'material' | 'room', opts: { id: string; label: string }[]) => (
    <fieldset className={s.group}>
      <legend>{label}</legend>
      <div className={s.chips}>
        {opts.map((o) => (
          <label key={o.id} className={s.chip}>
            <input type="checkbox" checked={f[k].includes(o.id)} onChange={() => flip(k, o.id)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )

  return (
    <div className={s.listing}>
      <div className={s.top}>
        <HangLamp slug="teen" className={s.h0} sizes="(min-width: 900px) 17vw, 40vw" />
        <HangLamp slug="chatai" className={s.h1} sizes="(min-width: 900px) 22vw, 0px" />
        <h1>All twelve.</h1>
        <p>A lamp is its light, not its picture. Switch a few on before you choose.</p>
      </div>
      <div className={s.tools}>
        <label className={s.search}>
          <span className="vh">Search lamps</span>
          <Search />
          <input type="search" placeholder="Search: cane, bedside, E27…" value={f.q} onChange={(e) => setF((p) => ({ ...p, q: e.target.value }))} enterKeyHint="search" />
          {f.q && (
            <button type="button" aria-label="Clear search" onClick={() => setF((p) => ({ ...p, q: '' }))}><Close /></button>
          )}
        </label>
        <button type="button" className={s.filterBtn} aria-expanded={open} aria-controls="filters" onClick={() => setOpen((o) => !o)}>
          Filters{active ? <span className={ui.badge}>{active}</span> : null}
        </button>
        <label className={s.sort}>
          <span>Sort</span>
          <select value={f.sort} onChange={(e) => setF((p) => ({ ...p, sort: e.target.value as Sort }))}>
            <option value="featured">Our order</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <div className={s.cols}>
        <aside id="filters" className={s.filters} data-open={open} aria-label="Filters">
          {group('Kind', 'type', TYPES.map((t) => ({ id: t.id, label: t.plural })))}
          {group('Made of', 'material', MATERIALS)}
          {group('Room', 'room', ROOMS)}
          <fieldset className={s.group}>
            <legend>Price</legend>
            <div className={s.chips}>
              {PRICES.map((p) => (
                <label key={p.id} className={s.chip}>
                  <input type="checkbox" checked={f.price === p.id} onChange={() => setF((x) => ({ ...x, price: x.price === p.id ? '' : p.id }))} />
                  <span className="num">{p.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {active > 0 && (
            <button type="button" className={ui.textLink} onClick={reset}>Clear all filters</button>
          )}
          <button type="button" className={`${ui.btn} ${s.done}`} onClick={() => setOpen(false)}>
            Show <span className="num">{results.length}</span> {results.length === 1 ? 'lamp' : 'lamps'}
          </button>
        </aside>
        <div className={s.results}>
          <div className={s.countRow}>
            <p className={s.count} aria-live="polite">
              <span className="num">{results.length}</span> {results.length === 1 ? 'lamp' : 'lamps'}
              {active || f.q ? ' match' + (results.length === 1 ? 'es' : '') : ''}
            </p>
            <button type="button" className={ui.textLink} onClick={lit.length >= lamps.length ? allOff : allOn}>
              {lit.length >= lamps.length ? 'Switch all off' : lit.length ? 'Switch the rest on' : 'Switch them all on'}
            </button>
          </div>
          {results.length ? (
            <div className={s.grid}>
              {results.map((l) => (
                <LampTile key={l.slug} lamp={l} sizes="(min-width: 1000px) 26vw, (min-width: 520px) 46vw, 92vw" />
              ))}
            </div>
          ) : (
            <div className={s.empty}>
              <h2>Nothing lit up for that.</h2>
              <p>No lamp matches {f.q ? `“${f.q}”` : 'those filters'}{f.q && active ? ' with those filters' : ''}. Try a material such as brass or cane, or a room.</p>
              <button type="button" className={`${ui.btn}`} onClick={() => setF({ ...EMPTY, sort: f.sort })}>Show all twelve</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
