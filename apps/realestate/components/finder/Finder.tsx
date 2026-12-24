'use client'
// The flat finder: an availability chart of the whole tower (the sheet a broker would send on WhatsApp,
// made live), with filters, a list view, and a sheet for the chosen home. Filters and the chosen home
// live in the URL so any state can be shared.
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  facingLabel,
  formatCr,
  formatSqft,
  homeBands,
  homeById,
  homeTypes,
  homes,
  statusLabel,
  summaryOf,
  totals,
  type Home,
  type HomeType,
} from '@/content/homes'
import { DEFAULT_STATE, parseQuery, toQuery, type FacingFilter, type FinderState, type SortKey, type TypeFilter } from '@/lib/query'
import { FlatSheet } from './FlatSheet'
import s from './finder.module.css'

const BUDGET_MIN = 7.5
const BUDGET_MAX = 38
const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'A', label: '3 BHK' },
  { value: 'B', label: '4 BHK' },
  { value: 'S', label: 'Sky' },
]
const FACING_OPTIONS: { value: FacingFilter; label: string }[] = [
  { value: 'all', label: 'Any' },
  { value: 'north-east', label: 'North-east' },
  { value: 'south-east', label: 'South-east' },
  { value: 'west', label: 'West' },
]
const COLUMNS: { unit: '03' | '02' | '01'; facing: string; type: HomeType }[] = [
  { unit: '03', facing: 'West', type: 'B' },
  { unit: '02', facing: 'South-east', type: 'A' },
  { unit: '01', facing: 'North-east', type: 'A' },
]

function matches(h: Home, st: FinderState): boolean {
  if (st.type !== 'all' && h.type !== st.type) return false
  if (st.facing !== 'all' && h.facing !== st.facing && h.facing !== 'all') return false
  if (st.band !== 'all' && h.band !== st.band) return false
  if (st.max != null && h.price > st.max * 1e7 + 1) return false
  if (st.avail && h.status !== 'available') return false
  return true
}

// The spoken name starts with the words that are printed on the cell, so voice control can say what it sees.
function cellLabel(h: Home, match: boolean, wide = false): string {
  const t = homeTypes[h.type]
  const shown = h.status === 'available' ? formatCr(h.price) : statusLabel(h.status)
  const rest = `${t.name}, ${facingLabel(h.facing).toLowerCase()}, level ${h.level}${h.status === 'available' ? ', available' : h.status === 'hold' ? `, ${formatCr(h.price)}` : ''}${match ? '' : ', outside your filters'}`
  return wide ? `${h.id} ${shown}, ${rest}` : `${shown}, home ${h.id}, ${rest}`
}

function Cell({ home, match, selected, onPick, wide }: { home: Home; match: boolean; selected: boolean; onPick: (id: string, el: HTMLElement) => void; wide?: boolean }) {
  return (
    <button
      type="button"
      className={s.cell}
      data-home={home.id}
      data-status={home.status}
      data-match={match}
      data-wide={wide ? 'true' : undefined}
      aria-pressed={selected}
      aria-label={cellLabel(home, match, wide)}
      onClick={(e) => onPick(home.id, e.currentTarget)}
      style={{ ['--r' as string]: home.level - 2 }}
    >
      {wide && <span className={s.cellId}>{home.id}</span>}
      {/* a real space, so the printed words and the spoken name read the same */}
      {wide && ' '}
      <span className={`fig ${s.cellText}`}>{home.status === 'available' ? formatCr(home.price) : statusLabel(home.status)}</span>
    </button>
  )
}

export function Finder() {
  const [st, setSt] = useState<FinderState>(DEFAULT_STATE)
  const [ready, setReady] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [wide, setWide] = useState(false)
  const lastFlat = useRef<string | null>(null)
  const fromPop = useRef(false)
  const opener = useRef<HTMLElement | null>(null)

  // read the URL once on mount, and again when the visitor uses Back / Forward
  useEffect(() => {
    const read = () => {
      const next = parseQuery(window.location.search)
      if (next.flat && !homeById(next.flat)) next.flat = null
      fromPop.current = true
      lastFlat.current = next.flat
      setSt(next)
    }
    read()
    setReady(true)
    window.addEventListener('popstate', read)
    const mq = window.matchMedia('(min-width: 1024px)')
    const onMq = () => setWide(mq.matches)
    onMq()
    mq.addEventListener('change', onMq)
    return () => {
      window.removeEventListener('popstate', read)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  // write the URL when state changes (opening a home adds a history entry so Back closes it)
  useEffect(() => {
    if (!ready) return
    if (fromPop.current) {
      fromPop.current = false
      return
    }
    const url = `${window.location.pathname}${toQuery(st)}`
    if (url === `${window.location.pathname}${window.location.search}`) return
    if (st.flat && !lastFlat.current) window.history.pushState(null, '', url)
    else window.history.replaceState(null, '', url)
    lastFlat.current = st.flat
  }, [st, ready])

  const set = useCallback((patch: Partial<FinderState>) => setSt((prev) => ({ ...prev, ...patch })), [])
  const matched = useMemo(() => homes.filter((h) => matches(h, st)), [st])
  const matchIds = useMemo(() => new Set(matched.map((h) => h.id)), [matched])
  const matchedAvailable = matched.filter((h) => h.status === 'available')
  const fromPrice = matchedAvailable.length ? Math.min(...matchedAvailable.map((h) => h.price)) : null
  const activeCount = Number(st.facing !== 'all') + Number(st.band !== 'all') + Number(st.max != null) + Number(st.avail)
  const anyFilter = activeCount > 0 || st.type !== 'all'
  const selected = st.flat ? (homeById(st.flat) ?? null) : null

  // the assistant's launcher makes itself small while a home is open, so it never sits on the sheet
  useEffect(() => {
    const root = document.documentElement
    if (selected) root.setAttribute('data-flat-open', 'true')
    else root.removeAttribute('data-flat-open')
    return () => root.removeAttribute('data-flat-open')
  }, [selected])

  const pick = useCallback(
    (id: string, el?: HTMLElement) => {
      if (el) opener.current = el
      set({ flat: id })
    },
    [set],
  )
  const close = useCallback(() => {
    // opened from a link, there is no opener: the home's own cell takes the focus instead
    const known = opener.current && document.contains(opener.current) ? opener.current : null
    const el = known ?? document.querySelector<HTMLElement>(`button[data-home="${st.flat}"]`)
    set({ flat: null })
    if (el) requestAnimationFrame(() => el.focus({ preventScroll: true }))
  }, [set, st.flat])
  const clear = useCallback(() => set({ type: 'all', facing: 'all', band: 'all', max: null, avail: false }), [set])

  const sorted = useMemo(() => {
    const list = matched.slice()
    const k = st.sort
    list.sort((a, b) => (k === 'price' ? a.price - b.price || a.level - b.level : a.level - b.level || a.unit.localeCompare(b.unit)))
    if (st.dir === 'desc') list.reverse()
    return list
  }, [matched, st.sort, st.dir])
  const sortBy = (k: SortKey) => set(st.sort === k ? { dir: st.dir === 'asc' ? 'desc' : 'asc' } : { sort: k, dir: 'asc' })

  const budgetValue = st.max ?? BUDGET_MAX
  const summaryLine =
    matched.length === 0
      ? 'No home matches all of these'
      : `${matched.length} ${matched.length === 1 ? 'home matches' : 'homes match'} · ${matchedAvailable.length} available${fromPrice ? ` · from ${formatCr(fromPrice)}` : ''}`

  return (
    <div className={s.finder} data-ready={ready}>
      <div className={s.bar}>
        <div className={`wrap ${s.barInner}`}>
          <div className={s.group} role="group" aria-label="Type of home">
            {TYPE_OPTIONS.map((o) => (
              <button key={o.value} type="button" className={s.seg} aria-pressed={st.type === o.value} onClick={() => set({ type: o.value })}>
                {o.label}
              </button>
            ))}
          </div>

          <button type="button" className={s.more} aria-expanded={filtersOpen} aria-controls="finder-more" onClick={() => setFiltersOpen((v) => !v)}>
            Filters
            {activeCount > 0 && <span className={`fig ${s.count}`}>{activeCount}</span>}
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={s.chev}>
              <path d="M2 4.2 6 8l4-3.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>

          <div id="finder-more" className={s.moreBody} data-open={filtersOpen}>
            <div className={s.field}>
              <span className={s.fieldLabel} id="f-facing">
                Facing
              </span>
              <div className={s.group} role="group" aria-labelledby="f-facing">
                {FACING_OPTIONS.map((o) => (
                  <button key={o.value} type="button" className={s.seg} aria-pressed={st.facing === o.value} onClick={() => set({ facing: o.value })}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.field}>
              <label className={s.fieldLabel} htmlFor="f-band">
                Floors
              </label>
              <div className={s.selectWrap}>
                <select id="f-band" className={s.select} value={st.band} onChange={(e) => set({ band: e.target.value })}>
                  <option value="all">All floors, 2 to 32</option>
                  {homeBands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.id === 'sky' ? 'Sky residences' : b.name}, {b.from} to {b.to}
                    </option>
                  ))}
                </select>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={s.selectChev}>
                  <path d="M2 4.2 6 8l4-3.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            <div className={`${s.field} ${s.budget}`}>
              <label className={s.fieldLabel} htmlFor="f-budget">
                Budget up to <output className={`fig ${s.budgetValue}`}>{st.max == null ? 'any' : formatCr(st.max * 1e7)}</output>
              </label>
              <input
                id="f-budget"
                className={s.range}
                type="range"
                min={BUDGET_MIN}
                max={BUDGET_MAX}
                step={0.25}
                value={budgetValue}
                aria-valuetext={st.max == null ? 'Any budget' : formatCr(st.max * 1e7)}
                onChange={(e) => {
                  const v = Number(e.target.value)
                  set({ max: v >= BUDGET_MAX ? null : v })
                }}
                style={{ ['--fill' as string]: `${((budgetValue - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100}%` }}
              />
            </div>

            <label className={s.check}>
              <input type="checkbox" checked={st.avail} onChange={(e) => set({ avail: e.target.checked })} />
              <span className={s.box} aria-hidden="true" />
              Available only
            </label>
          </div>

          <div className={`${s.group} ${s.view}`} role="group" aria-label="View">
            <button type="button" className={s.seg} aria-pressed={st.view === 'chart'} onClick={() => set({ view: 'chart' })}>
              Chart
            </button>
            <button type="button" className={s.seg} aria-pressed={st.view === 'list'} onClick={() => set({ view: 'list' })}>
              List
            </button>
          </div>
        </div>
      </div>

      <div className={`wrap ${s.body}`}>
        <div className={s.main}>
          <div className={s.status}>
            <p className={s.summary} aria-live="polite" role="status">
              {summaryLine}
            </p>
            {anyFilter && (
              <button type="button" className={s.clear} onClick={clear}>
                Clear filters
              </button>
            )}
          </div>

          {matched.length === 0 && (
            <div className={s.empty}>
              <p className={s.emptyTitle}>Nothing in the tower fits all of these at once.</p>
              <p>
                The least expensive home on sale is {formatCr(totals.availableFrom)}; 4 BHK homes start at {formatCr(summaryOf('B').from)}. Try a higher budget or another floor band.
              </p>
              <button type="button" className="btn btn--ink" onClick={clear}>
                Clear filters
              </button>
            </div>
          )}

          {st.view === 'chart' ? (
            <div className={s.chartWrap}>
              <ul className={s.legend} aria-label="Key">
                <li>
                  <span className={s.key} data-status="available" aria-hidden="true" />
                  Available <span className="fig">{totals.available}</span>
                </li>
                <li>
                  <span className={s.key} data-status="hold" aria-hidden="true" />
                  On hold <span className="fig">{totals.hold}</span>
                </li>
                <li>
                  <span className={s.key} data-status="sold" aria-hidden="true" />
                  Sold <span className="fig">{totals.sold}</span>
                </li>
              </ul>
              <table className={s.chart}>
                <caption className="visually-hidden">Availability of every home, by level and position. Level 32 is at the top.</caption>
                <thead>
                  <tr>
                    <th scope="col" className={s.levelHead}>
                      <span className="visually-hidden">Level</span>
                    </th>
                    {COLUMNS.map((c) => (
                      <th key={c.unit} scope="col" className={s.colHead}>
                        <span className={`fig ${s.colUnit}`}>{c.unit}</span>
                        <span className={s.colFacing}>{c.facing}</span>
                        <span className={s.colType}>{homeTypes[c.type].name}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                {homeBands
                  .slice()
                  .reverse()
                  .map((band) => {
                    const levels: number[] = []
                    for (let l = band.to; l >= band.from; l--) levels.push(l)
                    return (
                      <tbody key={band.id}>
                        <tr className={s.bandRow}>
                          <th colSpan={4} scope="rowgroup">
                            <span className={s.bandName}>{band.id === 'sky' ? 'Sky residences' : band.name}</span>
                            <span className={`fig ${s.bandLevels}`}>
                              Levels {band.from}–{band.to}
                            </span>
                          </th>
                        </tr>
                        {levels.map((level) => {
                          const row = homes.filter((h) => h.level === level)
                          return (
                            <tr key={level}>
                              <th scope="row" className={`fig ${s.level}`}>
                                {level}
                              </th>
                              {row.length === 1 ? (
                                <td colSpan={3}>
                                  <Cell home={row[0]} match={matchIds.has(row[0].id)} selected={st.flat === row[0].id} onPick={pick} wide />
                                </td>
                              ) : (
                                COLUMNS.map((c) => {
                                  const h = row.find((x) => x.unit === c.unit) as Home
                                  return (
                                    <td key={c.unit}>
                                      <Cell home={h} match={matchIds.has(h.id)} selected={st.flat === h.id} onPick={pick} />
                                    </td>
                                  )
                                })
                              )}
                            </tr>
                          )
                        })}
                      </tbody>
                    )
                  })}
              </table>
              <p className={s.note}>West is on the left, as on the floor plate. Tap any home, lit or not, to open it.</p>
            </div>
          ) : (
            matched.length > 0 && (
              <div className={s.listWrap}>
                <table className={s.list}>
                  <caption className="visually-hidden">Homes that match your filters</caption>
                  <thead>
                    <tr>
                      <th scope="col">Home</th>
                      <th scope="col" aria-sort={st.sort === 'level' ? (st.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={s.hideSm}>
                        <button type="button" className={s.sort} onClick={() => sortBy('level')} data-active={st.sort === 'level'} data-dir={st.dir}>
                          Level
                          <SortMark />
                        </button>
                      </th>
                      <th scope="col">Type</th>
                      <th scope="col" className={s.hideSm}>
                        Facing
                      </th>
                      <th scope="col" className={`${s.num} ${s.hideSm}`}>
                        Carpet
                      </th>
                      <th scope="col" className={s.num} aria-sort={st.sort === 'price' ? (st.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                        <button type="button" className={s.sort} onClick={() => sortBy('price')} data-active={st.sort === 'price'} data-dir={st.dir}>
                          Price
                          <SortMark />
                        </button>
                      </th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((h) => (
                      <tr key={h.id} data-selected={st.flat === h.id} data-status={h.status}>
                        <th scope="row">
                          <button type="button" data-home={h.id} className={`fig ${s.rowBtn}`} onClick={(e) => pick(h.id, e.currentTarget)} aria-label={`${h.id}, ${homeTypes[h.type].name}, ${facingLabel(h.facing).toLowerCase()}, level ${h.level}, ${statusLabel(h.status).toLowerCase()}, ${formatCr(h.price)}`}>
                            {h.id}
                          </button>
                        </th>
                        <td className={`fig ${s.hideSm}`}>{h.level}</td>
                        <td>
                          {homeTypes[h.type].name}
                          <span className={s.subFacing}>{facingLabel(h.facing)}</span>
                        </td>
                        <td className={s.hideSm}>{facingLabel(h.facing)}</td>
                        <td className={`fig ${s.num} ${s.hideSm}`}>{formatSqft(h.carpet)}</td>
                        <td className={`fig ${s.num}`}>{formatCr(h.price)}</td>
                        <td>
                          <span className={s.state} data-status={h.status}>
                            <span className={s.key} data-status={h.status} aria-hidden="true" />
                            {statusLabel(h.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>

        <aside className={s.side} aria-label="Chosen home">
          {!selected || !wide ? (
            <div className={s.guide}>
              <h2 className={s.guideTitle}>Three kinds of home</h2>
              <ul className={s.types}>
                {(['A', 'B', 'S'] as HomeType[]).map((t) => {
                  const info = homeTypes[t]
                  const sum = summaryOf(t)
                  return (
                    <li key={t}>
                      <div className={s.typeHead}>
                        <h3>{info.name}</h3>
                        <span className={`fig ${s.typeFrom}`}>from {formatCr(sum.from)}</span>
                      </div>
                      <p className={s.typeLine}>{info.line}.</p>
                      <p className={`fig ${s.typeFacts}`}>
                        {formatSqft(info.carpet)} carpet · {sum.available} of {sum.total} available
                      </p>
                      <div className={s.typeLinks}>
                        <button type="button" className="link" onClick={() => set({ type: t, avail: true })}>
                          Show available
                        </button>
                        <Link className="link" href={`/plans/${info.slug}/`}>
                          See the plan
                        </Link>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}
          {selected && <FlatSheet key={selected.id} home={selected} modal={!wide} onClose={close} onPick={(id) => pick(id)} />}
        </aside>
      </div>
    </div>
  )
}

function SortMark() {
  return (
    <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true" className={s.sortMark}>
      <path d="M5 1v10M1.5 7.5 5 11l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}
