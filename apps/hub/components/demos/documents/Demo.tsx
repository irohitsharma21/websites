'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { ask, COMPANY, DOCS, PASSAGES, SUGGESTED, type Result } from './engine'
import s from './demo.module.css'

const STEPS = [
  { t: 'Split', d: `${PASSAGES.length} passages` },
  { t: 'Score', d: 'each one, against your words' },
  { t: 'Pull', d: 'the best off the shelf' },
  { t: 'Answer', d: 'with the page it came from' },
]
type Open = { doc: number; page: number; marks: string[] }

export function Demo() {
  const [q, setQ] = useState(SUGGESTED[0])
  const [res, setRes] = useState<Result | null>(null)
  const [phase, setPhase] = useState(0)
  const [run, setRun] = useState(0)
  const [open, setOpen] = useState<Open | null>(null)
  const timers = useRef<number[]>([])
  const workRef = useRef<HTMLDivElement>(null)
  const dlg = useRef<HTMLDialogElement>(null)

  const go = useCallback((text: string, byUser: boolean) => {
    const question = text.trim()
    if (!question) return
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setRes(ask(question))
    setRun((n) => n + 1)
    if (still) setPhase(4)
    else {
      setPhase(1)
      timers.current = [window.setTimeout(() => setPhase(2), 750), window.setTimeout(() => setPhase(3), 1750), window.setTimeout(() => setPhase(4), 2550)]
    }
    if (byUser) workRef.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
  }, [])

  useEffect(() => {
    const t = window.setTimeout(() => go(SUGGESTED[0], false), 500)
    return () => {
      window.clearTimeout(t)
      timers.current.forEach((x) => window.clearTimeout(x))
    }
  }, [go])

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (open) d.querySelector('mark')?.scrollIntoView({ block: 'center' })
  }, [open])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    go(q, true)
  }
  const hitDocs = new Set(phase >= 3 && res ? res.pulled.map((x) => x.p.doc) : [])
  const rows = res ? (phase >= 3 ? res.ranked : PASSAGES.map((p) => res.ranked.find((r) => r.p.id === p.id)!)) : PASSAGES.map((p) => ({ p, score: 0, pct: 0 }))
  const pulledIds = new Set(res?.pulled.map((x) => x.p.id))
  const picked = new Set(res?.answer.map((a) => `${a.pid}:${a.line}`))
  const done = phase >= 4 && res

  return (
    <>
      <section className={s.hero}>
        <div className={s.glow} aria-hidden="true" />
        <p className={s.tag}>
          <b>Working demo</b> The company is made up
        </p>
        <h1 className={s.h1}>
          Ask the files. <span>See the page.</span>
        </h1>
        <div className={s.shelf} data-busy={phase >= 3 || undefined}>
          <ul className={s.docs}>
            {DOCS.map((d, i) => (
              <li key={d.code} style={{ '--tone': d.tone, '--i': i } as CSSProperties}>
                <button type="button" className={s.doc} data-hit={hitDocs.has(i) || undefined} onClick={() => setOpen({ doc: i, page: 1, marks: [] })} aria-label={`Open ${d.title}, ${d.pages.length} pages`}>
                  <span className={s.docBand}>{d.code}</span>
                  <span className={s.docTitle}>{d.title}</span>
                  <span className={s.docLines} aria-hidden="true" />
                  <span className={s.docPages}>{d.pages.length} pages</span>
                </button>
              </li>
            ))}
          </ul>
          <div className={s.plank} aria-hidden="true" />
        </div>
        <div className={s.askWrap}>
          <p className={s.lede}>
            Five documents from {COMPANY}, a courier firm I invented. Ask anything. Watch the search happen, then open the page behind every line of the answer.
          </p>
          <form className={s.ask} onSubmit={submit}>
            <label htmlFor="docq" className="vh">
              Your question for the documents
            </label>
            <input id="docq" className={s.input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a question" autoComplete="off" enterKeyHint="search" maxLength={160} />
            <button type="submit" className={`btn ${s.go}`}>
              Ask
            </button>
          </form>
          <ul className={s.chips} aria-label="Questions to try">
            {SUGGESTED.map((x) => (
              <li key={x}>
                <button
                  type="button"
                  className={s.chip}
                  aria-pressed={res?.q === x}
                  onClick={() => {
                    setQ(x)
                    go(x, true)
                  }}
                >
                  {x}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.work} ref={workRef} aria-label="The search, step by step">
        <ol className={s.steps}>
          {STEPS.map((st, i) => (
            <li key={st.t} data-on={phase > i || undefined} data-now={phase === i + 1 || undefined}>
              <span className={s.stepN}>{i + 1}</span>
              <span className={s.stepT}>{st.t}</span>
              <span className={s.stepD}>{st.d}</span>
            </li>
          ))}
        </ol>

        <div className={s.cols}>
          <div className={s.boardBox}>
            <h2 className={s.small}>
              Every passage, scored <span>{res ? `for “${res.q}”` : ''}</span>
            </h2>
            <ul className={s.board} key={`b${run}-${phase >= 3 ? 's' : 'u'}`} data-phase={phase}>
              {rows.map((r, i) => (
                <li key={r.p.id} className={s.cell} data-pulled={(phase >= 3 && pulledIds.has(r.p.id)) || undefined} data-zero={(phase >= 2 && r.score === 0) || undefined} style={{ '--tone': DOCS[r.p.doc].tone, '--i': i, '--w': phase >= 2 ? r.pct : 0 } as CSSProperties}>
                  <span className={s.cellTop}>
                    <b>{DOCS[r.p.doc].code}</b> p.{r.p.page} · {r.p.head}
                  </span>
                  <span className={s.bar} aria-hidden="true">
                    <i />
                  </span>
                  <span className={s.num}>{phase >= 2 ? r.score.toFixed(1) : '–'}</span>
                </li>
              ))}
            </ul>
            {phase >= 3 && res && (
              <p className={s.rest}>
                {res.ranked.filter((r) => r.score === 0).length} of {PASSAGES.length} passages share no words with the question and score 0.
              </p>
            )}
          </div>

          <div className={s.desk}>
            {phase >= 3 && res && res.pulled.length > 0 && (
              <ul className={s.pulled} key={`p${run}`} aria-label="Passages pulled from the shelf">
                {res.pulled.map((x, i) => (
                  <li key={x.p.id} className={s.slip} style={{ '--tone': DOCS[x.p.doc].tone, '--i': i } as CSSProperties}>
                    <span className={s.slipHead}>
                      <b>{DOCS[x.p.doc].title}</b> page {x.p.page} <em>{x.score.toFixed(1)}</em>
                    </span>
                    <span className={s.slipTitle}>{x.p.head}</span>
                    <span className={s.slipText}>
                      {x.p.lines.map((l, li) => (picked.has(`${x.p.id}:${li}`) ? <mark key={li}>{l} </mark> : <span key={li}>{l} </span>))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className={s.answer} data-ready={done ? true : undefined} data-none={done && !res.found ? true : undefined}>
              <p className={s.answerLabel}>{done ? (res.found ? 'Answer, from the pages' : 'No answer, on purpose') : phase > 0 ? 'Searching the shelf…' : 'Ask a question'}</p>
              <div aria-live="polite" role="status" key={`a${run}`}>
                {done &&
                  (res.found ? (
                    <ol className={s.lines}>
                      {res.answer.map((a, i) => (
                        <li key={i} style={{ '--i': i } as CSSProperties}>
                          <span>{a.text}</span>{' '}
                          <button type="button" className={s.cite} onClick={() => setOpen({ doc: a.doc, page: a.page, marks: res.answer.filter((b) => b.doc === a.doc && b.page === a.page).map((b) => `${b.pid}:${b.line}`) })}>
                            <span className="vh">Open the source: </span>
                            {DOCS[a.doc].title}, p.{a.page}
                          </button>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <>
                      <p className={s.none}>That is not in these documents.</p>
                      <p className={s.noneWhy}>
                        The closest passages covered only {Math.round(res.coverage * 100)}% of what you asked, so nothing was pulled. Saying so is better than guessing.
                      </p>
                    </>
                  ))}
              </div>
            </div>
            <p className={s.honest}>
              Here the search runs in your browser over these sample pages, and the answer is put together from the lines it found. No AI model is called and nothing is sent anywhere. A real build adds a language model to word the answer, and works on your own files.
            </p>
          </div>
        </div>
      </section>

      <dialog
        ref={dlg}
        className={s.reader}
        aria-labelledby="readerTitle"
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === dlg.current) dlg.current?.close()
        }}
      >
        {open && (
          <div className={s.sheet} style={{ '--tone': DOCS[open.doc].tone } as CSSProperties}>
            <header className={s.sheetHead}>
              <p>
                {COMPANY} · sample document
                <strong id="readerTitle">{DOCS[open.doc].title}</strong>
              </p>
              <button type="button" className={s.close} onClick={() => dlg.current?.close()}>
                Close
              </button>
            </header>
            <div className={s.tabs} role="group" aria-label="Pages">
              {DOCS[open.doc].pages.map((_, i) => (
                <button key={i} type="button" aria-pressed={open.page === i + 1} onClick={() => setOpen({ ...open, page: i + 1 })}>
                  Page {i + 1}
                </button>
              ))}
            </div>
            <div className={s.page} key={`${open.doc}-${open.page}`}>
              {DOCS[open.doc].pages[open.page - 1].map((blk, bi) => (
                <div key={bi}>
                  <h3>{blk.head}</h3>
                  <p>
                    {blk.lines.map((l, li) => (open.marks.includes(`${DOCS[open.doc].code}-${open.page}-${bi + 1}:${li}`) ? <mark key={li}>{l} </mark> : <span key={li}>{l} </span>))}
                  </p>
                </div>
              ))}
              <p className={s.folio}>
                {open.marks.length > 0 ? 'The marked lines are the ones the answer used. ' : ''}Page {open.page} of {DOCS[open.doc].pages.length}
              </p>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
