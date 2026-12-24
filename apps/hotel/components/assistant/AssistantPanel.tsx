'use client'
// The chat itself. Loaded on first open only. Answers come from lib/kb.ts (built from the site's content);
// nothing is fetched and nothing is sent.
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { createAssistant, type KbAction } from '@rohit/kit/assistant'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { assistantOptions, IDENTITY, kb } from '../../lib/kb'
import { enrichHref, parseStay, stayReply } from './parseStay'
import s from './AssistantPanel.module.css'

const engine = createAssistant(kb, assistantOptions)

interface Chip {
  id: string
  label: string
}
interface Msg {
  id: number
  from: 'bot' | 'you'
  text: string
  action?: KbAction
  chips?: Chip[]
}

const AFTER_DATES = ['tariffs', 'cancellation', 'meal-plans']
const chipsFor = (ids: string[]): Chip[] => ids.flatMap((id) => kb.filter((e) => e.id === id).map((e) => ({ id, label: e.label ?? e.ask[0] })))
const BOOKING_WORDS = /\b(book|booking|reserve|stay|room|rooms|night|nights|adult|adults|available|availability|suite|cottage)\b/i
const TOPICAL = /^(weather|seasons|best-time|pehar|walk)/

function answer(text: string, chipId?: string): Omit<Msg, 'id' | 'from'> {
  if (chipId) {
    const r = engine.answerById(chipId)
    if (r) return { text: r.text, action: r.action, chips: r.suggestions }
  }
  // "what is there to do" is all stop-words to the engine, so route it by hand
  if (/\b(things|what|anything|kya)\b.*\b(to do|karne)\b/i.test(text)) {
    const r = engine.answerById('walks')
    if (r) return { text: r.text, action: r.action, chips: r.suggestions }
  }
  // The kit's identity reply promises that a team will write back; nobody will from a concept site.
  if (engine.reply(text).kind === 'identity') {
    return { text: IDENTITY, action: assistantOptions.fallbackAction, chips: engine.starters() }
  }
  const stay = parseStay(text)
  const dated = stayReply(stay)
  const r = engine.reply(text)
  if (dated) {
    // A question that merely contains a date ("is 15 August peak season?") still gets its answer,
    // with the dates offered as a booking link.
    const ready = dated.label === 'Continue to booking'
    if (ready && r.kind === 'answer' && TOPICAL.test(r.entryId ?? '') && !BOOKING_WORDS.test(text)) {
      return { text: r.text, action: { label: 'Book these dates', href: dated.href }, chips: r.suggestions }
    }
    return { text: dated.text, action: { label: dated.label, href: dated.href }, chips: chipsFor(AFTER_DATES) }
  }
  const action = r.action?.href ? { ...r.action, href: enrichHref(r.action.href, stay) } : r.action
  return { text: r.text, action, chips: r.suggestions }
}

export default function AssistantPanel({ open, onClose }: { open: boolean; onClose: (refocus?: boolean) => void }) {
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: 0, from: 'bot', text: assistantOptions.greeting, chips: engine.starters() }])
  const [thinking, setThinking] = useState(false)
  const [draft, setDraft] = useState('')
  const nextId = useRef(1)
  const timer = useRef<number | undefined>(undefined)
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // On open: keyboard users land in the input; on touch we focus the title so the keyboard does not cover the chips.
  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => {
      const coarse = window.matchMedia('(pointer: coarse)').matches
      ;(coarse ? titleRef.current : inputRef.current)?.focus({ preventScroll: true })
    }, 60)
    return () => window.clearTimeout(t)
  }, [open])

  // Keep the start of the newest answer in view.
  useEffect(() => {
    const log = logRef.current
    if (!log) return
    const smooth = !prefersReducedMotion()
    const yous = log.querySelectorAll<HTMLElement>('[data-from="you"]')
    const lastYou = yous[yous.length - 1]
    const top = thinking || !lastYou ? log.scrollHeight : lastYou.offsetTop - 12
    log.scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' })
  }, [msgs, thinking])

  const send = useCallback(
    (text: string, chipId?: string) => {
      const clean = text.trim()
      if (!clean || thinking) return
      setMsgs((m) => [...m, { id: nextId.current++, from: 'you', text: clean }])
      setDraft('')
      setThinking(true)
      const reply = answer(clean, chipId)
      timer.current = window.setTimeout(
        () => {
          setMsgs((m) => [...m, { id: nextId.current++, from: 'bot', ...reply }])
          setThinking(false)
        },
        prefersReducedMotion() ? 0 : 380,
      )
    },
    [thinking],
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(draft)
    inputRef.current?.focus({ preventScroll: true })
  }

  const last = msgs[msgs.length - 1]

  return (
    <div className={s.panel}>
      <header className={s.head}>
        <div>
          <h2 className={s.title} ref={titleRef} tabIndex={-1}>
            Website assistant
          </h2>
          <p className={s.sub}>Automated. It answers only from this website.</p>
        </div>
        <button type="button" className={s.close} onClick={() => onClose()}>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
          </svg>
          <span className="vh">Close assistant</span>
        </button>
      </header>

      <div className={s.log} ref={logRef} role="log" aria-live="polite" aria-label="Conversation" tabIndex={0} data-lenis-prevent>
        {msgs.map((m) => (
          <div key={m.id} className={m.from === 'bot' ? s.bot : s.you} data-from={m.from}>
            <span className="vh">{m.from === 'bot' ? 'Assistant: ' : 'You: '}</span>
            <p className={s.text}>{m.text}</p>
            {m.action?.href ? (
              /^https?:/.test(m.action.href) ? (
                <a className={s.action} href={m.action.href} target="_blank" rel="noopener">
                  {m.action.label}
                  <Arrow out />
                </a>
              ) : (
                <Link className={s.action} href={m.action.href} onClick={() => onClose(false)}>
                  {m.action.label}
                  <Arrow />
                </Link>
              )
            ) : null}
          </div>
        ))}
        {thinking ? (
          <div className={s.thinking} role="status">
            <span className={s.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="vh">Looking it up on this website</span>
          </div>
        ) : null}
        {!thinking && last.from === 'bot' && last.chips?.length ? (
          <ul className={s.chips} aria-label="Suggested questions">
            {last.chips.map((c) => (
              <li key={c.id}>
                <button type="button" className={s.chip} onClick={() => send(c.label, c.id)}>
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <form className={s.form} onSubmit={onSubmit}>
        <label className="vh" htmlFor="assistant-q">
          Your question
        </label>
        <input
          id="assistant-q"
          ref={inputRef}
          className={s.input}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask, or type your dates"
          autoComplete="off"
          enterKeyHint="send"
          maxLength={240}
        />
        <button type="submit" className={s.send} aria-disabled={!draft.trim() || thinking} aria-label="Send">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5.5M6.5 11L12 5.5l5.5 5.5" />
          </svg>
        </button>
      </form>
      <p className={s.foot}>Answers come from this website only. Concept site: nothing is sent anywhere.</p>
    </div>
  )
}

function Arrow({ out = false }: { out?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {out ? <path d="M6 14L14 6M7.5 6H14v6.5" /> : <path d="M4 10h12M11 5l5 5-5 5" />}
    </svg>
  )
}
