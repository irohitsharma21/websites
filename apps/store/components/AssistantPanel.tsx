'use client'
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { createAssistant, type AssistantReply, type KbAction } from '@rohit/kit/assistant'
import { kb, assistantOptions } from '@/content/kb'
import { bySlug } from '@/content/lamps'
import { Close, Arrow } from './icons'
import s from './assistant.module.css'

interface Msg { id: number; from: 'bot' | 'you'; text: string; action?: KbAction; lamp?: string; chips?: { id: string; label: string }[]; cart?: boolean }

export default function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const engine = useMemo(() => createAssistant(kb, assistantOptions), [])
  const seq = useRef(1)
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: 0, from: 'bot', text: assistantOptions.greeting, chips: engine.starters() }])
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [msgs, typing])

  const push = (m: Omit<Msg, 'id'>) => setMsgs((p) => [...p, { ...m, id: seq.current++ }])
  const answer = (r: AssistantReply | null) => {
    if (!r) return
    setTyping(true)
    window.setTimeout(() => {
      setTyping(false)
      push({ from: 'bot', text: r.text, action: r.action, chips: r.suggestions, lamp: r.entryId?.startsWith('lamp-') ? r.entryId.slice(5) : undefined })
    }, 420)
  }
  const ask = (q: string) => {
    if (!q.trim() || typing) return
    push({ from: 'you', text: q.trim() })
    setText('')
    answer(engine.reply(q))
  }
  const chip = (c: { id: string; label: string }) => {
    if (typing) return
    push({ from: 'you', text: c.label })
    answer(engine.answerById(c.id))
  }
  const run = (a: KbAction) => {
    if (a.event) {
      window.dispatchEvent(new CustomEvent(a.event, { detail: a.data }))
      const lamp = a.data?.slug ? bySlug(a.data.slug) : null
      push({ from: 'bot', text: lamp ? `Done. One ${lamp.name} is in your cart in its standard finish. You can change the finish, cord and bulb on its page.` : 'Done.', cart: true, lamp: lamp?.slug })
    }
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
    }
    if (e.key === 'Tab' && box.current) {
      const els = box.current.querySelectorAll<HTMLElement>('button, a[href], input')
      const first = els[0]
      const last = els[els.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
  }
  const last = msgs[msgs.length - 1]

  return (
    <div ref={box} id="pb-assistant" className={s.panel} role="dialog" aria-label="Peeli Batti website assistant" onKeyDown={onKey}>
      <header className={s.head}>
        <div>
          <strong>Website assistant</strong>
          <span>Automated. Answers only from this site.</span>
        </div>
        <button type="button" onClick={onClose} aria-label="Close the assistant"><Close /></button>
      </header>
      <div ref={log} className={s.log} role="log" aria-live="polite">
        {msgs.map((m) => (
          <div key={m.id} className={m.from === 'bot' ? s.bot : s.you}>
            <p>{m.text}</p>
            {(m.action || m.lamp || m.cart) && (
              <div className={s.acts}>
                {m.action?.event && <button type="button" onClick={() => run(m.action!)}>{m.action.label}</button>}
                {m.action?.href && <Link href={m.action.href} onClick={onClose}>{m.action.label} <Arrow /></Link>}
                {m.lamp && !m.cart && <Link href={`/lamp/${m.lamp}/`} onClick={onClose}>Open its page <Arrow /></Link>}
                {m.cart && <Link href="/cart/" onClick={onClose}>Open your cart <Arrow /></Link>}
              </div>
            )}
          </div>
        ))}
        {typing && <div className={s.bot} aria-label="Looking that up"><p className={s.dots}><i /><i /><i /></p></div>}
      </div>
      {!typing && last.from === 'bot' && last.chips && last.chips.length > 0 && (
        <div className={s.chips}>
          {last.chips.map((c) => (
            <button key={c.id} type="button" onClick={() => chip(c)}>{c.label}</button>
          ))}
        </div>
      )}
      <form className={s.ask} onSubmit={(e: FormEvent) => { e.preventDefault(); ask(text) }}>
        <label htmlFor="pb-ask" className="vh">Your question</label>
        <input ref={input} id="pb-ask" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about a lamp, bulbs, delivery…" autoComplete="off" enterKeyHint="send" maxLength={200} />
        <button type="submit" disabled={!text.trim() || typing} aria-label="Send"><Arrow /></button>
      </form>
    </div>
  )
}
