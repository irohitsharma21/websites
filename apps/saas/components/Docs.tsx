'use client'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { SECTIONS, sectionText } from '@/content/docs'
import s from './Docs.module.css'

const INDEX = SECTIONS.map((sec) => ({ sec, text: sectionText(sec) }))
const TRY = ['CSV', 'WhatsApp', 'limit', 'traffic', 'rider']
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export default function Docs() {
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const tokens = useMemo(() => q.toLowerCase().split(/\s+/).filter((t) => t.length > 1), [q])
  const found = useMemo(() => (tokens.length ? INDEX.filter((i) => tokens.every((t) => i.text.includes(t))) : INDEX), [tokens])
  const re = useMemo(() => (tokens.length ? new RegExp(`(${tokens.map(esc).join('|')})`, 'gi') : null), [tokens])
  const hl = (text: string): ReactNode => (re ? text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part)) : text)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement
      const typing = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // the parts are stops on a round: the rider stands at the one being read
  const [at, setAt] = useState(0)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      let i = 0
      found.forEach(({ sec }, k) => {
        const el = document.getElementById(sec.id)
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) i = k
      })
      if (window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 320 && found.length) i = found.length - 1
      setAt(i)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', on)
    }
  }, [found])

  return (
    <>
      <header data-wall="lime" className={s.head}>
        <h1>Docs</h1>
        <img className={s.town} src="/img/og-town.webp" alt="" fetchPriority="high" />
        <div className={`wrap ${s.find}`}>
        <p>Everything about planning a round with Pheri, on one page. Search it, or jump to a part.</p>
        <div className={s.search} role="search">
          <label htmlFor="docs-q" className="vh">
            Search the docs
          </label>
          <svg className={s.glass} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="m12.2 12.2 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <input
            id="docs-q"
            ref={input}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQ('')
            }}
            placeholder="Search: CSV, WhatsApp, limits…"
            autoComplete="off"
            spellCheck={false}
            aria-describedby="docs-count"
          />
          {q ? (
            <button type="button" className={s.clear} onClick={() => { setQ(''); input.current?.focus() }} aria-label="Clear the search">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m2 2 10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          ) : (
            <kbd className={s.kbd} aria-hidden="true">/</kbd>
          )}
        </div>
        <p id="docs-count" className={s.count} role="status" aria-live="polite">
          {tokens.length ? (found.length ? `${found.length} of ${SECTIONS.length} parts mention “${q.trim()}”.` : `Nothing in the docs mentions “${q.trim()}”.`) : `${SECTIONS.length} parts. Press / to search.`}
        </p>
        </div>
      </header>

      <div className={`wrap ${s.body}`}>
        <nav className={s.toc} aria-label="On this page">
          <ul style={{ '--at': at, '--of': Math.max(1, found.length - 1) } as CSSProperties}>
            {found.length > 0 && <li className={s.bike} aria-hidden="true"><img src="/img/go-top.webp" width={300} height={150} alt="" /></li>}
            {found.map(({ sec }, i) => (
              <li key={sec.id}>
                <a href={`#${sec.id}`} className={i <= at ? s.past : undefined} aria-current={i === at ? 'location' : undefined}>
                  <i aria-hidden="true" />
                  {sec.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={s.content}>
          {found.length === 0 && (
            <div className={s.empty}>
              <h2>No part of the docs matches that.</h2>
              <p>Search looks for whole words or parts of words on this page only. Try one of these:</p>
              <div className={s.tries}>
                {TRY.map((t) => (
                  <button key={t} type="button" className="btn btnQuiet" onClick={() => setQ(t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
          {found.map(({ sec }) => (
            <section key={sec.id} id={sec.id} className={s.sec} aria-labelledby={`${sec.id}-h`}>
              <h2 id={`${sec.id}-h`}>
                <a href={`#${sec.id}`} className={s.anchor} aria-label={`Link to ${sec.title}`}>
                  #
                </a>
                {hl(sec.title)}
              </h2>
              {sec.blocks.map((b, i) => {
                if ('p' in b) return <p key={i}>{hl(b.p)}</p>
                if ('ul' in b)
                  return (
                    <ul key={i} className={s.ul}>
                      {b.ul.map((x) => (
                        <li key={x}>{hl(x)}</li>
                      ))}
                    </ul>
                  )
                if ('ol' in b)
                  return (
                    <ol key={i} className={s.ol}>
                      {b.ol.map((x) => (
                        <li key={x}>{hl(x)}</li>
                      ))}
                    </ol>
                  )
                if ('code' in b)
                  return (
                    <figure key={i} className={s.code}>
                      <figcaption>{hl(b.label)}</figcaption>
                      <pre tabIndex={0}>
                        <code>{hl(b.code)}</code>
                      </pre>
                    </figure>
                  )
                return (
                  <div key={i} className={s.tableWrap}>
                    <table className={s.table}>
                      <thead>
                        <tr>
                          {b.table.head.map((h, j) => (
                            <th key={j} scope="col">
                              {h ? hl(h) : <span className="vh">Limit</span>}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {b.table.rows.map((r) => (
                          <tr key={r[0]}>
                            {r.map((c, j) => (j === 0 ? <th key={j} scope="row">{hl(c)}</th> : <td key={j}>{hl(c)}</td>))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              })}
            </section>
          ))}
        </div>
      </div>
    </>
  )
}
