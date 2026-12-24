'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { STARTERS, TEXT, type Entry } from '@/content/kb'
import type { L } from '@/content/data'
import { answer, byId, type Voice } from '@/lib/ask'
import { getLang } from '@/lib/prefs'
import { T, TL } from './T'
import { ArrowRight, Close } from './Icons'
import s from './assistant.module.css'

interface Msg {
  from: 'bot' | 'me'
  text: L | string
  /** the language the visitor typed in; without it the message follows the page */
  voice?: Voice
  action?: Entry['action']
  chips?: string[]
}

/** An answer keeps the language and the script of the question, whichever language the page is in. */
function Say({ t, voice }: { t: L; voice?: Voice }) {
  if (!voice) return <TL t={t} />
  if (voice === 'hg') return t.hg ? <span lang="hi-Latn">{t.hg}</span> : <span lang="en">{t.en}</span>
  return <span lang={voice}>{t[voice]}</span>
}

export default function AssistantPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: TEXT.greeting, chips: STARTERS }])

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

  function send(e: FormEvent) {
    e.preventDefault()
    const q = text.trim()
    if (!q) return
    setMsgs((m) => [...m, { from: 'me', text: q }, { from: 'bot', ...answer(q, getLang()) }])
    setText('')
  }
  function pick(id: string) {
    const e = byId.get(id)
    if (!e) return
    // a suggestion is written, and answered, in the language of the answer it stands under
    setMsgs((m) => {
      const voice = m[m.length - 1]?.voice
      return [...m, { from: 'me', text: e.label, voice }, { from: 'bot', text: e.answer, voice, action: e.action, chips: e.next ?? STARTERS }]
    })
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
              <p>{typeof m.text === 'string' ? m.text : <Say t={m.text} voice={m.voice} />}</p>
              {m.action && (
                <a href={m.action.href} className={s.action}>
                  <Say t={m.action.label} voice={m.voice} />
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
                          <Say t={e.label} voice={m.voice} />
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
