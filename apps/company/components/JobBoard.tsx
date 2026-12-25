'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { bands, jobCities, jobFunctions, jobs } from '@/content/jobs'
import { cities } from '@/content/network'
import Arrow from './Arrow'
import ui from './ui.module.css'
import s from './JobBoard.module.css'

const empty = { fn: '', city: '', band: '' }
type Filters = typeof empty

// The openings are set out along the road, north to south, the way the trucks run.
const stops = cities.filter((c) => jobCities.includes(c.name)).sort((a, b) => b.lat - a.lat)

export default function JobBoard() {
  const [f, setF] = useState<Filters>(empty)
  const first = useRef<HTMLSelectElement | null>(null)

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
  // Clearing takes away the button that was pressed: one goes disabled, the other leaves with the empty state.
  // Focus is handed to the first filter, so a keyboard is not dropped back at the top of the page.
  // A click made with a key has detail 0 and may scroll to that filter; a mouse or a finger leaves the page where it is.
  function clear(e: MouseEvent<HTMLButtonElement>) {
    update(empty)
    first.current?.focus({ preventScroll: e.detail > 0 })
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
          <select id="jf-fn" ref={first} className={ui.input} value={f.fn} onChange={(e) => update({ fn: e.target.value })}>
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
        <button type="button" className={`${ui.btn} ${ui.btnQuiet} ${s.clear}`} onClick={clear} disabled={!active}>
          Clear filters
        </button>
      </form>

      <p className={s.count} role="status">
        {list.length === jobs.length ? `All ${jobs.length} openings` : `${list.length} of ${jobs.length} openings`}
      </p>

      {list.length ? (
        <ol className={s.road}>
          {stops
            .map((c) => ({ c, here: list.filter((j) => j.city === c.name) }))
            .filter((x) => x.here.length > 0)
            .map(({ c, here }) => (
              <li key={c.id} className={s.stop}>
                <div className={s.place}>
                  <h2>{c.name}</h2>
                  <p>
                    {here.length === 1 ? '1 opening' : `${here.length} openings`}
                    {c.hub ? '. We run a hub here.' : ''}
                  </p>
                </div>
                <ul className={s.list}>
                  {here.map((j) => (
                    <li key={j.slug}>
                      <Link href={`/careers/${j.slug}/`}>
                        <span className={s.title}>{j.title}</span>
                        <span className={s.sum}>{j.summary}</span>
                        <span className={s.meta}>
                          <span>{j.fn}</span> <span>{j.band}</span> <span>{j.ctc}</span>
                        </span>
                        <span className={s.posted}>Posted {j.posted}</span>
                        <Arrow size={22} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
        </ol>
      ) : (
        <div className={s.none}>
          <h2 className={ui.h3}>No openings match all three filters.</h2>
          <p>Try removing one of them. New roles are added most weeks, usually at the hubs first.</p>
          <button type="button" className={ui.btn} onClick={clear}>
            Show all {jobs.length} openings
          </button>
        </div>
      )}
    </div>
  )
}
