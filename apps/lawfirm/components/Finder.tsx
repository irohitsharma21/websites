'use client'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { areaFor, rank, type Matchable } from '@/lib/match'
import { typeset } from '@/lib/typeset'
import s from './finder.module.css'

export interface FinderEntry extends Matchable {
  said: string
  practice: string
  forum: string
}

const TRY = ['cheque bounce ho gaya', 'landlord wants me to vacate', 'partner wants to exit the business', 'father died without a will']
const KEY = 'rkb.finder.q'

const SAY = ['my tenant has stopped paying rent', 'cheque bounce ho gaya', 'my father died without a will', 'the builder has not given possession', 'salary not paid for three months']

export function Finder({ entries, areas, big }: { entries: FinderEntry[]; areas: Record<string, string>; big?: boolean }) {
  const [q, setQ] = useState('')
  const [ghost, setGhost] = useState(SAY[0])
  const input = useRef<HTMLInputElement>(null)
  const router = useRouter()

  // what was typed comes back when the reader returns from a note (kept in this tab only)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KEY)
      if (saved) setQ(saved)
    } catch {
      /* storage unavailable */
    }
  }, [])
  // in the big setting the examples type themselves into the empty field, one after another
  useEffect(() => {
    if (!big || q || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let line = 0
    let n = SAY[0].length
    let hold = 26
    let dir = -1
    const id = window.setInterval(() => {
      if (document.activeElement === input.current || document.hidden) return
      if (hold > 0) {
        hold--
        return
      }
      n += dir
      if (n <= 0) {
        dir = 1
        line = (line + 1) % SAY.length
      } else if (n >= SAY[line].length) {
        dir = -1
        hold = 30
      }
      setGhost(SAY[line].slice(0, Math.max(1, n)))
    }, 55)
    return () => window.clearInterval(id)
  }, [big, q])
  const update = (v: string) => {
    setQ(v)
    try {
      sessionStorage.setItem(KEY, v)
    } catch {
      /* ignore */
    }
  }

  const asked = q.trim().length >= 3
  const found = useMemo(() => (asked ? rank(q, entries) : []), [asked, q, entries])
  const byId = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries])
  const area = asked && found.length === 0 ? areaFor(q) : null

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (found[0]) router.push(`/find/${found[0].id}/`)
  }
  const carry = () => {
    try {
      sessionStorage.setItem('rkb.consult.draft', q.trim())
    } catch {
      /* ignore */
    }
  }

  return (
    <div className={`${s.finder} ${big ? s.big : ''} wide`}>
      <form onSubmit={submit} role="search" className={s.form}>
        <label htmlFor="finder-q" className={s.label}>
          Describe it in a few words
        </label>
        <div className={s.row}>
          <input
            ref={input}
            id="finder-q"
            className={s.input}
            type="text"
            inputMode="text"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={160}
            placeholder={big ? ghost : 'my tenant has stopped paying'}
            data-filled={q ? true : undefined}
            value={q}
            onChange={(e) => update(e.target.value)}
            aria-describedby="finder-hint"
          />
          {q ? (
            <button
              type="button"
              className={s.clear}
              onClick={() => {
                update('')
                input.current?.focus()
              }}
            >
              Clear
            </button>
          ) : null}
        </div>
        <p id="finder-hint" className={s.hint}>
          English or Hinglish. Matched on this page; nothing you type is sent anywhere.
        </p>
        {!asked && !big ? (
          <p className={s.try}>
            <span>For example</span>
            {TRY.map((t) => (
              <button key={t} type="button" onClick={() => update(t)}>
                {t}
              </button>
            ))}
          </p>
        ) : null}
      </form>

      <div className={s.out} aria-live="polite">
        {asked && found.length > 0 ? (
          <>
            <p className={s.count}>
              {found.length === 1 ? 'The nearest note' : `The ${found.length} nearest notes`}
            </p>
            <ol className={s.results}>
              {found.map((r, i) => {
                const e = byId.get(r.id)!
                return (
                  <li key={r.id} className={s.result}>
                    <Link href={`/find/${r.id}/`} className={`${s.rSaid} hang`}>
                      “{e.said}”
                    </Link>
                    <p className={s.rMeta}>
                      {e.practice}
                      <span> · heard by {typeset(e.forum)}</span>
                    </p>
                    {i === 0 ? <p className={s.rGo}>Press Enter, or choose the sentence, to read the note.</p> : null}
                  </li>
                )
              })}
            </ol>
          </>
        ) : null}

        {asked && found.length === 0 && area ? (
          <div className={s.empty}>
            <p>
              No written note fits those words exactly, but it sounds like a matter of{' '}
              <Link href={`/practice/${area}/`}>{areas[area]}</Link>. Try naming who or what is involved (tenant,
              cheque, employer, will), or put it to the clerk as it is.
            </p>
            <p className={s.emptyActions}>
              <Link href={`/consult/?matter=${area}`} className="btn quiet" onClick={carry}>
                Ask about this in a consultation
              </Link>
            </p>
          </div>
        ) : null}

        {asked && found.length === 0 && !area ? (
          <div className={s.empty}>
            <p>
              I could not place that. Try naming who or what is involved (tenant, cheque, employer, will), choose from
              the sentences below, or simply ask.
            </p>
            <p className={s.emptyActions}>
              <Link href="/consult/" className="btn quiet" onClick={carry}>
                Put it to the clerk instead
              </Link>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
