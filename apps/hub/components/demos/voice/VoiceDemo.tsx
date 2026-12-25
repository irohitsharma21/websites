'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import s from './voice.module.css'

type Who = 'agent' | 'caller'
type Line = { who: Who; text: string; say?: string; set?: Record<string, string> }
type Call = {
  id: string
  tab: string
  title: string
  fields: { key: string; label: string }[]
  lines: Line[]
  stamp: string
  tone: 'booked' | 'passed'
  endLine: string
  msgLabel: string
  msg: string
}

const BIZ = 'Baarah Chulhe'

const calls: Call[] = [
  {
    id: 'english',
    tab: 'English',
    title: 'A table for tomorrow',
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'people', label: 'People' },
      { key: 'day', label: 'Day' },
      { key: 'time', label: 'Time' },
    ],
    lines: [
      { who: 'agent', text: `Good evening, ${BIZ}. How can I help you?`, say: 'Good evening, Baarah Chulhay. How can I help you?' },
      { who: 'caller', text: 'Hi, I would like a table for tomorrow night.', set: { day: 'Tomorrow' } },
      { who: 'agent', text: 'Of course. For how many people?' },
      { who: 'caller', text: 'Four of us.', set: { people: '4' } },
      { who: 'agent', text: 'And what time would you like?' },
      { who: 'caller', text: 'Around eight.' },
      { who: 'agent', text: 'Eight is full, but I have a table at eight fifteen. Does that work?' },
      { who: 'caller', text: 'Yes, that is fine.', set: { time: '8:15 pm' } },
      { who: 'agent', text: 'May I have your name?' },
      { who: 'caller', text: 'Ananya.', set: { name: 'Ananya' } },
      { who: 'agent', text: 'Thank you, Ananya. A table for four, tomorrow at eight fifteen. I am sending the details on WhatsApp now. See you tomorrow.' },
    ],
    stamp: 'Booked',
    tone: 'booked',
    endLine: 'Booked. The confirmation goes to the caller on WhatsApp or SMS.',
    msgLabel: 'The message it would send to the caller',
    msg: `${BIZ}: your table for 4 is booked for tomorrow, 8:15 pm, in the name of Ananya. Reply 1 to confirm or 2 to change.`,
  },
  {
    id: 'hinglish',
    tab: 'Hinglish',
    title: 'Sunday lunch, chhe log',
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'people', label: 'People' },
      { key: 'day', label: 'Day' },
      { key: 'time', label: 'Time' },
    ],
    lines: [
      { who: 'agent', text: `Namaste, ${BIZ}. Bataiye, main kya madad kar sakti hoon?`, say: 'Namaste, Baarah Chulhay. Bataiye, main kya madad kar sakti hoon?' },
      { who: 'caller', text: 'Haan ji, Sunday lunch ke liye table chahiye.', set: { day: 'Sunday' } },
      { who: 'agent', text: 'Zaroor. Kitne log honge?' },
      { who: 'caller', text: 'Hum chhe log hain, do bachche bhi.', set: { people: '6 (2 children)' } },
      { who: 'agent', text: 'Theek hai. Kitne baje aana chahenge?' },
      { who: 'caller', text: 'Ek baje ke aas paas.' },
      { who: 'agent', text: 'Ek baje ki table mil jaayegi. Kis naam se book karoon?', set: { time: '1:00 pm' } },
      { who: 'caller', text: 'Imran ke naam se.', set: { name: 'Imran' } },
      { who: 'agent', text: 'Shukriya Imran ji. Sunday, ek baje, chhe log. Bachchon ke liye high chair bhi rakhwa deti hoon. Details WhatsApp par bhej rahi hoon.' },
    ],
    stamp: 'Booked',
    tone: 'booked',
    endLine: 'Booked. The confirmation goes to the caller on WhatsApp or SMS.',
    msgLabel: 'The message it would send to the caller',
    msg: `${BIZ}: Sunday, 1:00 pm, 6 log (2 bachche), Imran ji ke naam se table book hai. High chair rakhi jaayegi. Badalna ho to isi number par reply karein.`,
  },
  {
    id: 'handover',
    tab: 'Hand-over',
    title: 'A question it cannot answer',
    fields: [
      { key: 'name', label: 'Name' },
      { key: 'about', label: 'Asked about' },
      { key: 'people', label: 'People' },
      { key: 'day', label: 'Date' },
    ],
    lines: [
      { who: 'agent', text: `Good afternoon, ${BIZ}. How can I help you?`, say: 'Good afternoon, Baarah Chulhay. How can I help you?' },
      { who: 'caller', text: 'Do you do outdoor catering? It is for an office lunch, about sixty people.', set: { about: 'Outdoor catering', people: 'About 60' } },
      { who: 'agent', text: 'I do not have the catering details, and I do not want to guess. Let me pass you to our manager.' },
      { who: 'caller', text: 'Okay, sure.' },
      { who: 'agent', text: 'May I take your name and the date, so you do not have to repeat it?' },
      { who: 'caller', text: 'Meera. It is on the fourteenth of next month.', set: { name: 'Meera', day: '14th, next month' } },
      { who: 'agent', text: 'Thank you, Meera. I have sent this to the manager. Connecting you now. If the line is busy, she will call you back today.' },
    ],
    stamp: 'Passed to a person',
    tone: 'passed',
    endLine: 'Passed to a person. The manager gets the details on WhatsApp before picking up.',
    msgLabel: 'The message it would send to the manager',
    msg: 'Call for you: Meera asks about outdoor catering, office lunch, about 60 people, 14th of next month. Connecting her now. If you miss it, please call her back today.',
  },
]

const FEMALE = /female|veena|heera|neerja|swara|aditi|raveena|priya|lekha|isha|kalpana|sangeeta|samantha|zira|susan|karen|moira|tessa/i
const MALE = /\bmale\b|rishi|ravi|hemant|prabhat|madhur|kunal|daniel|david|george|alex|fred|aaron/i

function chooseVoices(all: SpeechSynthesisVoice[]) {
  const lang = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
  const ordered: SpeechSynthesisVoice[] = []
  for (const p of ['en-in', 'hi-in', 'en-gb', 'en-au', 'en-us', 'en']) {
    for (const v of all) if (lang(v).startsWith(p) && !ordered.includes(v)) ordered.push(v)
  }
  if (!ordered.length) return { agent: null, caller: null }
  const top = lang(ordered[0]).slice(0, 5)
  const pool = ordered.filter((v) => lang(v).startsWith(top))
  const agent = pool.find((v) => FEMALE.test(v.name)) ?? pool[0]
  const caller =
    pool.find((v) => v !== agent && MALE.test(v.name) && !FEMALE.test(v.name)) ??
    pool.find((v) => v !== agent) ??
    ordered.find((v) => v !== agent && MALE.test(v.name) && !FEMALE.test(v.name)) ??
    ordered.find((v) => v !== agent) ??
    agent
  return { agent, caller }
}

/** The waveform is the street's skyline: buildings rise and their windows light up with whoever is speaking. */
function Skyline({ speaking, kick }: { speaking: MutableRefObject<Who | null>; kick: MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rnd = (i: number) => {
      const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
      return x - Math.floor(x)
    }
    let w = 0
    let h = 0
    let dpr = 1
    let n = 0
    let base: number[] = []
    let amp: number[] = []
    let lvA = 0
    let lvC = 0
    let raf = 0
    let timer = 0
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = c.clientWidth
      h = c.clientHeight
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
      n = Math.max(22, Math.round(w / (w < 700 ? 15 : 22)))
      base = Array.from({ length: n }, (_, i) => 0.2 + 0.22 * rnd(i) + (i % 6 === 2 ? 0.14 * rnd(i * 3.7) : 0))
      amp = new Array(n).fill(0)
    }
    const draw = (t: number) => {
      const sec = t / 1000
      const who = speaking.current
      const k = kick.current
      kick.current = k * 0.88
      const syll = 0.5 + 0.5 * Math.abs(Math.sin(sec * 9.1) * Math.sin(sec * 3.3 + 1))
      const tgt = Math.min(1, syll + k * 0.35)
      const ease = reduce ? 1 : 0.16
      lvA += ((who === 'agent' ? (reduce ? 0.8 : tgt) : 0) - lvA) * ease
      lvC += ((who === 'caller' ? (reduce ? 0.8 : tgt) : 0) - lvC) * ease
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const bw = w / n
      for (let i = 0; i < n; i++) {
        const x = i / (n - 1)
        const eC = Math.exp(-((x - 0.2) ** 2) / 0.035)
        const eA = Math.exp(-((x - 0.8) ** 2) / 0.035)
        const wob = reduce ? 0.8 : 0.45 + 0.55 * Math.abs(Math.sin(sec * (5 + rnd(i) * 8) + i * 1.7))
        const a = lvC * eC * wob
        const b = lvA * eA * wob
        amp[i] += (a + b - amp[i]) * (reduce ? 1 : 0.35)
        const idle = reduce ? 0 : 0.012 * Math.sin(sec * 0.9 + i * 0.6)
        const bh = Math.min(h - 4, (base[i] + idle + amp[i] * 0.5) * h)
        const y = h - bh
        const x0 = Math.floor(i * bw)
        const wpx = Math.ceil(bw) - 2
        ctx.fillStyle = i % 2 ? '#0a1220' : '#0e1a2f'
        ctx.fillRect(x0, y, wpx, bh)
        const warm = a > b
        const lit = warm ? '240,138,75' : '255,181,46'
        const cols = wpx >= 16 ? 3 : 2
        const cw = (wpx - 4) / cols
        for (let r = 0; r * 9 + 8 < bh - 4; r++) {
          for (let q = 0; q < cols; q++) {
            const on = rnd(i * 31.3 + r * 7.1 + q * 13.7) < 0.1 + amp[i] * 1.1
            ctx.fillStyle = on ? `rgba(${amp[i] > 0.04 ? lit : '255,181,46'},${amp[i] > 0.04 ? 0.95 : 0.5})` : 'rgba(246,241,230,0.045)'
            ctx.fillRect(x0 + 2 + q * cw + 1, y + 5 + r * 9, Math.max(2, cw - 2), 4)
          }
        }
        if (amp[i] > 0.03) {
          ctx.fillStyle = `rgba(${lit},${Math.min(1, 0.35 + amp[i])})`
          ctx.fillRect(x0, y - 3, wpx, 3)
        }
      }
    }
    const loop = (t: number) => {
      draw(t)
      raf = requestAnimationFrame(loop)
    }
    size()
    const ro = new ResizeObserver(() => {
      size()
      draw(performance.now())
    })
    ro.observe(c)
    if (reduce) {
      draw(0)
      timer = window.setInterval(() => draw(0), 300)
    } else raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.clearInterval(timer)
      ro.disconnect()
    }
  }, [speaking, kick])
  return <canvas ref={ref} className={s.skyline} aria-hidden="true" />
}

type Status = 'idle' | 'playing' | 'paused' | 'done'

export function VoiceDemo() {
  const [ci, setCi] = useState(0)
  const [idx, setIdx] = useState(-1)
  const [status, setStatus] = useState<Status>('idle')
  const [muted, setMuted] = useState(false)
  const [voice, setVoice] = useState<'unknown' | 'ok' | 'none'>('unknown')

  const token = useRef(0)
  const timers = useRef<number[]>([])
  const mutedRef = useRef(false)
  const noVoice = useRef(false)
  const voices = useRef<{ agent: SpeechSynthesisVoice | null; caller: SpeechSynthesisVoice | null }>({ agent: null, caller: null })
  const speaking = useRef<Who | null>(null)
  const kick = useRef(0)
  const keep = useRef<SpeechSynthesisUtterance | null>(null)
  const logRef = useRef<HTMLDivElement>(null)

  const call = calls[ci]

  const hush = useCallback(() => {
    token.current++
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    speaking.current = null
    try {
      window.speechSynthesis?.cancel()
    } catch {}
  }, [])

  const playLine = useCallback((c: number, i: number) => {
    const lines = calls[c].lines
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    const my = ++token.current
    if (i >= lines.length) {
      speaking.current = null
      setStatus('done')
      return
    }
    const line = lines[i]
    setIdx(i)
    speaking.current = line.who
    const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))
    const next = () => {
      if (token.current !== my) return
      speaking.current = null
      later(() => token.current === my && playLine(c, i + 1), 420)
    }
    const silentMs = Math.max(1250, line.text.length * 50)
    const synth = 'speechSynthesis' in window ? window.speechSynthesis : null
    if (!synth || mutedRef.current || noVoice.current) {
      later(next, silentMs)
      return
    }
    const u = new SpeechSynthesisUtterance(line.say ?? line.text)
    const v = voices.current[line.who]
    if (v) {
      u.voice = v
      u.lang = v.lang
    } else u.lang = 'en-IN'
    u.pitch = line.who === 'agent' ? 1.12 : 0.8
    u.rate = line.who === 'agent' ? 1 : 0.93
    let started = false
    let ended = false
    const finish = () => {
      if (ended) return
      ended = true
      next()
    }
    const goSilent = () => {
      if (token.current !== my || ended) return
      ended = true
      noVoice.current = true
      setVoice('none')
      try {
        synth.cancel()
      } catch {}
      later(next, silentMs)
    }
    u.onstart = () => {
      started = true
      if (token.current === my) setVoice('ok')
    }
    u.onboundary = () => {
      kick.current = 1
    }
    u.onend = finish
    u.onerror = (e) => {
      if (token.current !== my || e.error === 'interrupted' || e.error === 'canceled') return
      goSilent()
    }
    keep.current = u
    try {
      if (synth.speaking || synth.pending) synth.cancel()
      synth.resume()
      synth.speak(u)
    } catch {
      goSilent()
      return
    }
    // no sound started: this browser has no voice to give, so carry on with the words only
    later(() => !started && goSilent(), 2200)
    // a voice that never says it has finished must not stop the call
    later(() => {
      if (token.current !== my || ended) return
      try {
        synth.cancel()
      } catch {}
      finish()
    }, silentMs * 2 + 3500)
  }, [])

  const play = () => {
    if (status === 'playing') {
      hush()
      setStatus('paused')
      return
    }
    setStatus('playing')
    if (status === 'paused' && idx >= 0) playLine(ci, idx)
    else {
      setIdx(-1)
      playLine(ci, 0)
    }
  }
  const stop = () => {
    hush()
    setIdx(-1)
    setStatus('idle')
  }
  const choose = (i: number) => {
    if (i === ci) return
    hush()
    setIdx(-1)
    setStatus('idle')
    setCi(i)
  }
  const toggleSound = () => {
    const m = !muted
    setMuted(m)
    mutedRef.current = m
    if (status === 'playing') {
      hush()
      playLine(ci, Math.max(0, idx))
    }
  }

  // voices arrive late in most browsers
  useEffect(() => {
    const synth = 'speechSynthesis' in window ? window.speechSynthesis : null
    if (!synth) {
      noVoice.current = true
      setVoice('none')
      return
    }
    const load = () => {
      voices.current = chooseVoices(synth.getVoices())
    }
    load()
    synth.addEventListener?.('voiceschanged', load)
    return () => synth.removeEventListener?.('voiceschanged', load)
  }, [])

  // leaving the page, or hiding the tab, must stop the voice
  useEffect(() => {
    const leave = () => hush()
    const hide = () => {
      if (document.hidden) {
        hush()
        setStatus((x) => (x === 'playing' ? 'paused' : x))
      }
    }
    window.addEventListener('pagehide', leave)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', hide)
      hush()
    }
  }, [hush])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [idx, status])

  const shown = idx < 0 ? [] : call.lines.slice(0, idx + 1)
  const filled: Record<string, string> = {}
  for (const l of shown) Object.assign(filled, l.set)
  const now: Who | null = status === 'playing' && idx >= 0 ? call.lines[idx].who : null
  const done = status === 'done'
  const silent = muted || voice === 'none'

  return (
    <>
      <section className={s.sky} data-state={status} aria-labelledby="voice-h1">
        <div className={`wrap ${s.top}`}>
          <p className={s.kicker}>
            <span className={s.dot} aria-hidden="true" /> Demo · voice agent on the phone
          </p>
          <h1 id="voice-h1" className={s.h1}>
            Hear your phone <span>answer itself.</span>
          </h1>
          <p className={s.sub}>
            Press play and listen to a customer ring <b>{BIZ}</b>, a made-up restaurant. The agent picks up, takes the booking and sends the confirmation.
          </p>

          <div className={s.pick} role="group" aria-label="Choose a call">
            {calls.map((c, i) => (
              <button key={c.id} type="button" className={s.tab} aria-pressed={i === ci} onClick={() => choose(i)}>
                <span className={s.tabNo} aria-hidden="true">
                  {i + 1}
                </span>
                <span className={s.tabText}>
                  <b>{c.tab}</b>
                  <span>{c.title}</span>
                </span>
              </button>
            ))}
          </div>

          <div className={s.controls}>
            <button type="button" className={s.play} onClick={play} data-on={status === 'playing' || undefined}>
              <span className={s.playIcon} aria-hidden="true">
                {status === 'playing' ? (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <rect x="5" y="4" width="5" height="16" rx="1" />
                    <rect x="14" y="4" width="5" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
                  </svg>
                )}
              </span>
              {status === 'playing' ? 'Pause' : status === 'paused' ? 'Carry on' : done ? 'Play it again' : 'Play the call'}
            </button>
            <button type="button" className={s.ctl} onClick={stop} disabled={status === 'idle'}>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="5" y="5" width="14" height="14" rx="2" />
              </svg>
              Stop
            </button>
            <button type="button" className={s.ctl} onClick={toggleSound} aria-pressed={!muted}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor" />
                {muted ? <path d="m16 9.5 5 5m0-5-5 5" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />}
              </svg>
              {muted ? 'Sound off' : 'Sound on'}
            </button>
          </div>
          <p className={s.silent} role="status">
            {voice === 'none'
              ? 'Your browser did not give a voice, so the call plays silently with the words on screen.'
              : muted
                ? 'Sound is off: the call plays silently with the words on screen.'
                : ''}
          </p>
        </div>

        <div className={s.city}>
          <Skyline speaking={speaking} kick={kick} />
          <span className={s.who} data-who="caller" data-on={now === 'caller' || undefined}>
            <i aria-hidden="true" /> Caller
          </span>
          <span className={s.who} data-who="agent" data-on={now === 'agent' || undefined}>
            <i aria-hidden="true" /> Agent
          </span>
        </div>
      </section>

      <section className={s.ground} aria-label="The call">
        <div className={`wrap ${s.stage}`}>
          <div className={s.talk}>
            <h2 className={s.small}>
              What is said{' '}
              {silent && status !== 'idle' ? <em>(playing without sound)</em> : null}
            </h2>
            <div className={s.log} ref={logRef} role="log" aria-live="polite" aria-label="Call transcript" tabIndex={0}>
              {shown.length === 0 ? <p className={s.empty}>Press play. Every line appears here as it is spoken.</p> : null}
              {shown.map((l, i) => (
                <p key={`${call.id}-${i}`} className={s.line} data-who={l.who} data-now={(i === idx && !done) || undefined}>
                  <b>{l.who === 'agent' ? 'Agent' : 'Caller'}</b>
                  <span>{l.text}</span>
                </p>
              ))}
              {done ? <p className={s.endLine}>{call.endLine}</p> : null}
            </div>
          </div>

          <div className={s.slip} data-done={done || undefined} data-tone={call.tone}>
            <p className={s.slipHead}>
              <span>{BIZ}</span>
              <span>{status === 'idle' ? 'Waiting for the call' : done ? 'Call ended' : 'Agent is noting it down'}</span>
            </p>
            <dl className={s.fields}>
              {call.fields.map((f) => (
                <div key={f.key} className={s.field} data-in={filled[f.key] ? true : undefined}>
                  <dt>{f.label}</dt>
                  <dd>{filled[f.key] ? <span key={filled[f.key]}>{filled[f.key]}</span> : <i aria-hidden="true" />}</dd>
                </div>
              ))}
            </dl>
            {done ? (
              <>
                <p className={s.stamp}>{call.stamp}</p>
                <div className={s.msg}>
                  <p className={s.msgLabel}>{call.msgLabel} (WhatsApp or SMS)</p>
                  <p className={s.bubble}>{call.msg}</p>
                </div>
              </>
            ) : null}
          </div>
        </div>
        <p className={`wrap ${s.honest}`}>
          <b>This is a demo.</b> The restaurant is made up and the call is a script read aloud by your browser&rsquo;s own voice. No AI model is called, and nothing is recorded or sent. A real agent uses a natural voice, speaks Hindi and English, and is connected to your business number.
        </p>
      </section>
    </>
  )
}
