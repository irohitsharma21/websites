'use client'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createAssistant, type KbEntry } from '@rohit/kit/assistant'
import { entries, isEmergency, isOtherService, MEDICAL_RE, STARTERS, TEXT, type Entry } from '@/content/kb'
import type { L } from '@/content/data'
import { T, TL } from './T'
import { ArrowRight, Close } from './Icons'
import s from './assistant.module.css'

interface Msg {
  from: 'bot' | 'me'
  text: L | string
  action?: Entry['action']
  chips?: string[]
}

const HI_STOP = new Set('है हैं क्या का की के को में से पर और या तो भी हूँ मुझे मेरा मेरी मेरे आप यह वह कि कब कैसे कौन सा सी होता होती करें करना करनी लिए जी'.split(' '))
const byId = new Map(entries.map((e) => [e.id, e]))
const SYN = {
  doctor: ['dr', 'daktar', 'doctors', 'specialist'],
  report: ['reports', 'result', 'results'],
  test: ['tests', 'jaanch', 'janch', 'checkup'],
}

export default function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: TEXT.greeting, chips: STARTERS }])

  const engines = useMemo(() => {
    const opts = { business: 'Tasalli Clinic', unknown: '', greeting: '', starters: STARTERS, synonyms: SYN }
    const en: KbEntry[] = entries.map((e) => ({ id: e.id, ask: e.ask, keywords: e.keywords, answer: e.id, label: e.label.en }))
    const hi: KbEntry[] = entries.map((e) => ({ id: e.id, ask: e.askHi, keywords: e.keywordsHi, answer: e.id, label: e.label.hi }))
    return { en: createAssistant(en, opts), hi: createAssistant(hi, opts) }
  }, [])

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      input.current?.focus()
    } else if (!open && d.open) d.close()
  }, [open])

  useEffect(() => {
    const el = log.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs])

  function answer(q: string): Msg {
    // First, before every other rule: no booking button and no suggestions on this answer.
    if (isEmergency(q)) return { from: 'bot', text: TEXT.emergency }
    if (isOtherService(q) && !MEDICAL_RE.test(q.replace(/\b(treat|treatment|ilaj|ilaaj)\b|इलाज/gi, ' '))) {
      return { from: 'bot', text: TEXT.otherService, action: byId.get('book')!.action, chips: ['departments', 'contact', 'tests'] }
    }
    if (MEDICAL_RE.test(q.replace(/(general|family) medicine|medicine (doctor|department)|medical store|जनरल मेडिसिन|दवा (की )?दुकान/gi, ' '))) {
      return { from: 'bot', text: TEXT.medical, action: byId.get('book')!.action, chips: ['departments', 'emergency'] }
    }
    const devanagari = /[\u0900-\u097f]/.test(q)
    const cleaned = devanagari
      ? q
          .replace(/[।?!.,]/g, ' ')
          .split(/\s+/)
          .filter((w) => !HI_STOP.has(w))
          .join(' ')
      : q
    let r = (devanagari ? engines.hi : engines.en).reply(cleaned)
    if (r.kind === 'unknown' && devanagari) r = engines.en.reply(q)
    if (r.kind === 'greeting') return { from: 'bot', text: TEXT.greeting, chips: STARTERS }
    if (r.kind === 'identity') return { from: 'bot', text: TEXT.identity, chips: STARTERS }
    if (r.kind === 'thanks') return { from: 'bot', text: TEXT.thanks, chips: STARTERS }
    const e = r.entryId ? byId.get(r.entryId) : undefined
    if (r.kind === 'unknown' || !e) return { from: 'bot', text: TEXT.unknown, action: byId.get('book')!.action, chips: STARTERS }
    return { from: 'bot', text: e.answer, action: e.action, chips: e.next ?? STARTERS }
  }

  function send(e: FormEvent) {
    e.preventDefault()
    const q = text.trim()
    if (!q) return
    setMsgs((m) => [...m, { from: 'me', text: q }, answer(q)])
    setText('')
  }
  function pick(id: string) {
    const e = byId.get(id)
    if (!e) return
    setMsgs((m) => [...m, { from: 'me', text: e.label }, { from: 'bot', text: e.answer, action: e.action, chips: e.next ?? STARTERS }])
    input.current?.focus({ preventScroll: true })
  }

  const last = msgs.length - 1
  return (
    <dialog
      ref={dlg}
      className={s.dialog}
      aria-labelledby="as-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dlg.current) onClose()
      }}
    >
      <div className={s.panel}>
        <header className={`${s.top} onDark`}>
          <div>
            <h2 id="as-title">
              <T en="Clinic assistant" hi="क्लिनिक सहायक" />
            </h2>
            <p>
              <T en="Automated. Not a person, not a doctor." hi="स्वचालित। न इंसान, न डॉक्टर।" />
            </p>
          </div>
          <button type="button" className={s.close} onClick={onClose}>
            <Close />
            <span>
              <T en="Close" hi="बंद करें" />
            </span>
          </button>
        </header>

        <div className={s.log} ref={log} role="log" aria-live="polite" tabIndex={0} aria-label="Conversation">
          {msgs.map((m, i) => (
            <div key={i} className={m.from === 'bot' ? s.bot : s.me}>
              <p>{typeof m.text === 'string' ? m.text : <TL t={m.text} />}</p>
              {m.action && (
                <a href={m.action.href} className={s.action}>
                  <TL t={m.action.label} />
                  <ArrowRight />
                </a>
              )}
              {m.chips && i === last && (
                <ul className={s.chips}>
                  {m.chips.map((id) => {
                    const e = byId.get(id)
                    return e ? (
                      <li key={id}>
                        <button type="button" onClick={() => pick(id)}>
                          <TL t={e.label} />
                        </button>
                      </li>
                    ) : null
                  })}
                </ul>
              )}
            </div>
          ))}
        </div>

        <form className={s.ask} onSubmit={send}>
          <label htmlFor="as-q">
            <T en="Your question" hi="आपका सवाल" />
          </label>
          <div className={s.askRow}>
            <input id="as-q" ref={input} type="text" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" enterKeyHint="send" maxLength={200} />
            <button type="submit" className="btn btnPrimary" disabled={!text.trim()}>
              <T en="Send" hi="भेजें" />
            </button>
          </div>
          <p className={s.note}>
            <T en="Answers come only from this website. Nothing you type is sent anywhere." hi="जवाब सिर्फ़ इसी वेबसाइट से आते हैं। आपका लिखा कहीं नहीं भेजा जाता।" />
          </p>
        </form>
      </div>
    </dialog>
  )
}
