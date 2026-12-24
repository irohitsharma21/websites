'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { bands, jobCities, jobFunctions, jobs } from '@/content/jobs'
import Arrow from './Arrow'
import ui from './ui.module.css'
import s from './JobBoard.module.css'

const empty = { fn: '', city: '', band: '' }
type Filters = typeof empty

export default function JobBoard() {
  const [f, setF] = useState<Filters>(empty)

  // Filters live in the address bar so a filtered list can be shared.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const next = { fn: q.get('function') ?? '', city: q.get('city') ?? '', band: q.get('experience') ?? '' }
    if (next.fn || next.city || next.band) setF(next)
  }, [])
  function update(patch: Partial<Filters>) {
    const next = { ...f, ...patch }
    setF(next)
    const q = new URLSearchParams()
    if (next.fn) q.set('function', next.fn)
    if (next.city) q.set('city', next.city)
    if (next.band) q.set('experience', next.band)
    const qs = q.toString()
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname)
  }

  const list = jobs
    .filter((j) => (!f.fn || j.fn === f.fn) && (!f.city || j.city === f.city) && (!f.band || j.band === f.band))
    .sort((a, b) => Date.parse(b.posted) - Date.parse(a.posted))
  const active = Boolean(f.fn || f.city || f.band)

  return (
    <div className={s.board}>
      <form className={s.filters} onSubmit={(e) => e.preventDefault()} aria-label="Filter openings">
        <div className={ui.field}>
          <label htmlFor="jf-fn">Function</label>
          <select id="jf-fn" className={ui.input} value={f.fn} onChange={(e) => update({ fn: e.target.value })}>
            <option value="">All functions</option>
            {jobFunctions.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        <div className={ui.field}>
          <label htmlFor="jf-city">City</label>
          <select id="jf-city" className={ui.input} value={f.city} onChange={(e) => update({ city: e.target.value })}>
            <option value="">All cities</option>
            {jobCities.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        <div className={ui.field}>
          <label htmlFor="jf-band">Experience</label>
          <select id="jf-band" className={ui.input} value={f.band} onChange={(e) => update({ band: e.target.value })}>
            <option value="">Any experience</option>
            {bands.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        <button type="button" className={`${ui.btn} ${ui.btnQuiet} ${s.clear}`} onClick={() => update(empty)} disabled={!active}>
          Clear filters
        </button>
      </form>

      <p className={s.count} role="status">
        {list.length === jobs.length ? `All ${jobs.length} openings` : `${list.length} of ${jobs.length} openings`}
      </p>

      {list.length ? (
        <ul className={s.list}>
          {list.map((j) => (
            <li key={j.slug}>
              <Link href={`/careers/${j.slug}/`}>
                <span className={s.title}>{j.title}</span>
                <span className={s.sum}>{j.summary}</span>
                <span className={s.meta}>{j.fn}</span>
                <span className={s.meta}>{j.city}</span>
                <span className={s.meta}>{j.band}</span>
                <span className={s.posted}>Posted {j.posted}</span>
                <Arrow size={18} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={s.none}>
          <h2 className={ui.h3}>No openings match all three filters.</h2>
          <p>Try removing one of them. New roles are added most weeks, usually at the hubs first.</p>
          <button type="button" className={ui.btn} onClick={() => update(empty)}>
            Show all {jobs.length} openings
          </button>
        </div>
      )}
    </div>
  )
}
