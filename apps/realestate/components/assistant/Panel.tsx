'use client'
// The assistant's window. It answers only from content/kb.ts (built from the site's own data), says
// plainly that it is automated, and hands over to real links: the finder, a plan, or the visit form.
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createAssistant, type KbAction } from '@rohit/kit/assistant'
import { answerFromData, assistantOptions, kb } from '@/content/kb'
import { useModal } from '@/lib/dialog'
import s from './assistant.module.css'

interface Message {
  id: number
  from: 'visitor' | 'assistant'
  text: string
  actions?: KbAction[]
}
type Chip = { id: string; label: string }

export function Panel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const engine = useMemo(() => createAssistant(kb, assistantOptions), [])
  const ref = useRef<HTMLDivElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextId = useRef(1)
  const timer = useRef<number | null>(null)
  const [messages, setMessages] = useState<Message[]>(() => [{ id: 0, from: 'assistant', text: assistantOptions.greeting }])
  const [chips, setChips] = useState<Chip[]>(() => engine.starters())
  const [draft, setDraft] = useState('')
  const [writing, setWriting] = useState(false)
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)')
    const on = () => setPhone(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  useModal(ref, open, onClose, { lockScroll: phone, trap: true })
  useEffect(() => () => void (timer.current && window.clearTimeout(timer.current)), [])

  useEffect(() => {
    const el = logRef.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [messages, writing, open])

  const answer = (text: string, chipId?: string) => {
    const q = text.trim()
    if (!q || writing) return
    setMessages((m) => [...m, { id: nextId.current++, from: 'visitor', text: q }])
    setDraft('')
    setWriting(true)
    const local = chipId ? null : answerFromData(q)
    const reply = local ? null : chipId ? (engine.answerById(chipId) ?? engine.reply(q)) : engine.reply(q)
    const out: Message = local
      ? { id: nextId.current++, from: 'assistant', text: local.text, actions: local.actions }
      : { id: nextId.current++, from: 'assistant', text: reply!.text, actions: reply!.action ? [reply!.action] : [] }
    const nextChips = local ? local.suggestions : reply!.suggestions
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(
      () => {
        setMessages((m) => [...m, out])
        setChips(nextChips.length ? nextChips : engine.starters())
        setWriting(false)
      },
      reduce ? 0 : 420,
    )
  }
  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    answer(draft)
    inputRef.current?.focus()
  }

  return (
    <div ref={ref} className={s.panel} data-open={open} data-assistant data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="assistant-title" hidden={!open} tabIndex={-1}>
      <div className={s.head}>
        <div>
          <h2 id="assistant-title" className={s.title} tabIndex={-1} data-autofocus={phone ? true : undefined}>
            Ask about Surmai
          </h2>
          <p className={s.sub}>Automated assistant. It answers only from this website.</p>
        </div>
        <button type="button" className={s.close} onClick={onClose} aria-label="Close the assistant">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M3 3l12 12M15 3 3 15" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </div>

      <div ref={logRef} className={s.log} role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation" tabIndex={0}>
        {messages.map((m) => (
          <div key={m.id} className={s.msg} data-from={m.from}>
            <span className="visually-hidden">{m.from === 'visitor' ? 'You: ' : 'Assistant: '}</span>
            <p>{m.text}</p>
            {m.actions && m.actions.length > 0 && (
              <div className={s.actions}>
                {m.actions.map(
                  (a) =>
                    a.href && (
                      <Link key={a.href + a.label} href={a.href} className={`btn ${s.action}`} onClick={onClose}>
                        {a.label}
                        <svg width="20" height="10" viewBox="0 0 20 10" aria-hidden="true">
                          <path d="M0 5h18M14 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
                        </svg>
                      </Link>
                    ),
                )}
              </div>
            )}
          </div>
        ))}
        {writing && (
          <div className={s.writing} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        )}
      </div>

      <div className={s.foot}>
        <ul className={s.chips} aria-label="Suggested questions">
          {chips.map((c) => (
            <li key={c.id}>
              <button type="button" className={s.chip} onClick={() => answer(c.label, c.id)} disabled={writing}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
        <form className={s.ask} onSubmit={onSubmit}>
          <label htmlFor="assistant-input" className="visually-hidden">
            Your question
          </label>
          <input
            id="assistant-input"
            ref={inputRef}
            data-autofocus={phone ? undefined : true}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Is 1703 available?"
            autoComplete="off"
            enterKeyHint="send"
            maxLength={200}
          />
          <button type="submit" className={s.send} aria-label="Send" disabled={!draft.trim() || writing}>
            <svg width="20" height="12" viewBox="0 0 20 12" aria-hidden="true">
              <path d="M0 6h18M13 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}
