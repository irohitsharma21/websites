'use client'
import Link from 'next/link'
import { useEffect, useId, useMemo, useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { FILTER_EVENT, type FilterDetail } from '@/lib/filter'
import { IconArrow, IconChat, IconOut } from '@/lib/icons'
import s from './SampleList.module.css'

export interface Row {
  slug: string
  shop: string
  name: string
  businessType: string
  place: string
  pitch: string
  kind: string
  status: 'concept' | 'real'
  url: string
  sector: string
  category: string
  /** Lower-case text the search box looks in. */
  hay: string
  thumb: { kind: 'desktop' | 'shop'; img: ImgEntry } | null
}
interface Props {
  rows: Row[]
  categories: { id: string; title: string; blurb: string }[]
  sectors: { id: string; title: string }[]
  wa: string
  compact?: boolean
  id?: string
}

export function SampleListClient({ rows, categories, sectors, wa, compact = false, id }: Props) {
  const inputId = useId()
  const tabbed = categories.length > 1
  const [cat, setCat] = useState<string | null>(tabbed ? categories[0].id : null)
  const [sector, setSector] = useState<string>('all')
  const [q, setQ] = useState('')
  /** A single sample chosen with the business-type picker on the first screen. */
  const [only, setOnly] = useState<string | null>(null)

  useEffect(() => {
    const onFilter = (e: Event) => {
      const slug = (e as CustomEvent<FilterDetail>).detail?.slug ?? null
      setOnly(slug)
      if (slug) {
        setQ('')
        setSector('all')
      }
    }
    window.addEventListener(FILTER_EVENT, onFilter)
    const fromUrl = new URLSearchParams(window.location.search).get('type')
    if (fromUrl) setOnly(fromUrl)
    return () => window.removeEventListener(FILTER_EVENT, onFilter)
  }, [])

  const inCat = useMemo(() => rows.filter((r) => !cat || r.category === cat), [rows, cat])
  const sectorChoices = useMemo(() => sectors.filter((x) => inCat.some((r) => r.sector === x.id)), [sectors, inCat])
  const onlyRow = only ? rows.find((r) => r.slug === only || r.shop === only) : undefined
  const tokens = q.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = (r: Row) =>
    onlyRow
      ? r.slug === onlyRow.slug
      : (!cat || r.category === cat) && (sector === 'all' || r.sector === sector) && tokens.every((t) => r.hay.includes(t))
  const count = rows.filter(shown).length
  const total = onlyRow ? rows.length : inCat.length
  const filtered = Boolean(onlyRow) || sector !== 'all' || tokens.length > 0
  const reset = () => {
    setOnly(null)
    setQ('')
    setSector('all')
  }

  return (
    <div className={s.root} id={id} data-compact={compact || undefined}>
      <h2 className="vh">List of samples</h2>
      <noscript>
        <style>{'[data-needs-js]{display:none!important}'}</style>
      </noscript>
      <div className={s.filters} data-needs-js>
        {tabbed && (
          <div className={s.tabs} role="group" aria-label="Kind of sample">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={s.tab}
                aria-pressed={cat === c.id}
                onClick={() => {
                  setCat(c.id)
                  setSector('all')
                  setOnly(null)
                }}
              >
                {c.title}
              </button>
            ))}
          </div>
        )}
        {tabbed && <p className={s.blurb}>{categories.find((c) => c.id === cat)?.blurb}</p>}
        <div className={s.find}>
          <label className={s.label} htmlFor={inputId}>
            Your business
          </label>
          <input
            id={inputId}
            className={s.input}
            type="search"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="e.g. dentist, boutique, coaching"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setOnly(null)
            }}
          />
        </div>
        {sectorChoices.length >= 2 && (
          <div className={s.sectors} role="group" aria-label="Filter by kind of business">
            <button
              type="button"
              className={s.chip}
              aria-pressed={sector === 'all' && !onlyRow}
              onClick={() => {
                setSector('all')
                setOnly(null)
              }}
            >
              All
            </button>
            {sectorChoices.map((x) => (
              <button
                key={x.id}
                type="button"
                className={s.chip}
                aria-pressed={sector === x.id && !onlyRow}
                onClick={() => {
                  setSector(x.id)
                  setOnly(null)
                }}
              >
                {x.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={s.status} data-needs-js>
        <p className={s.count} aria-live="polite">
          {onlyRow ? (
            <>
              Showing: <strong>{onlyRow.businessType}</strong>
            </>
          ) : (
            <>
              <strong>{count}</strong> of {total} {total === 1 ? 'sample' : 'samples'}
            </>
          )}
        </p>
        {filtered && (
          <button type="button" className={s.reset} onClick={reset}>
            Show all
          </button>
        )}
      </div>

      <ul className={s.list}>
        {rows.map((r, i) => (
          <li key={r.slug} className={s.row} hidden={!shown(r)}>
            <article className={s.item}>
              <div className={s.thumb} data-kind={r.thumb?.kind ?? 'none'}>
                {r.thumb && (
                  <Picture
                    img={r.thumb.img}
                    alt=""
                    sizes="(min-width: 900px) 22vw, 104px"
                    imgClassName={s.thumbImg}
                    placeholder={r.thumb.kind === 'desktop' ? 'color' : 'none'}
                    priority={false}
                    draggable={false}
                  />
                )}
              </div>
              <div className={s.head}>
                <h3 className={s.type}>{r.businessType}</h3>
                <p className={s.name}>
                  {r.name} <span aria-hidden="true">·</span> {r.place}
                </p>
                <p className={s.badge} data-status={r.status}>
                  {r.status === 'real' ? 'Real work' : 'Concept'}
                </p>
              </div>
              <div className={s.body}>
                <p className={s.pitch}>{r.pitch}</p>
                <p className={s.kind}>{r.kind}</p>
              </div>
              <div className={s.actions}>
                <Link
                  className={`btn btn--ink ${s.details}`}
                  href={`/websites/${r.slug}/`}
                  aria-label={`See details: ${r.businessType}, ${r.name}`}
                  prefetch={i < 4 ? undefined : false}
                >
                  See details
                  <IconArrow />
                </Link>
                <a
                  className={`btn btn--line ${s.out}`}
                  href={r.url}
                  target="_blank"
                  rel="noopener"
                  aria-label={`View the ${r.name} website (opens in a new tab)`}
                >
                  View website
                  <IconOut />
                </a>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <div className={s.empty} hidden={count > 0}>
        <p>No sample for that yet. Tell me your business on WhatsApp and I will show you what I would build.</p>
        <div className={s.emptyActions}>
          <a className="btn" href={wa} target="_blank" rel="noopener">
            <IconChat />
            WhatsApp me
          </a>
          <button type="button" className="btn btn--line" onClick={reset}>
            Show all samples
          </button>
        </div>
      </div>
    </div>
  )
}
