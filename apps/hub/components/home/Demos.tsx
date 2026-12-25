'use client'
// The made things inside the service panels: each plays only while it is on screen.
// Without JavaScript or with reduced motion they show their final state.
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createAssistant, type AssistantOptions, type AssistantReply, type KbEntry } from '@rohit/kit/assistant'
import { owner } from '@rohit/kit/owner'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { IconArrow, IconChat, IconPhone, IconStreet } from '@/lib/icons'
import s from './Demos.module.css'

/** Counts from `from` to `count` and round again. `from` is never an empty state, so no demo starts as a blank box. */
function useSteps<T extends Element>(count: number, ms: number, hold = 2800, from = 0) {
  const ref = useRef<T>(null)
  const [step, setStep] = useState(count)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!live) return
    let n = from
    let t = 0
    setStep(from)
    const tick = () => {
      n = n >= count ? from : n + 1
      setStep(n)
      t = window.setTimeout(tick, n >= count ? hold : ms)
    }
    t = window.setTimeout(tick, ms)
    return () => window.clearTimeout(t)
  }, [live, count, ms, hold, from])
  return { ref, step, live }
}

export interface SiteShot {
  name: string
  desk: ImgEntry
  phone?: ImgEntry
}

/** A laptop and a phone showing the sample websites, one after another. */
export function SiteDemo({ shots }: { shots: SiteShot[] }) {
  const { ref, step } = useSteps<HTMLDivElement>(Math.max(0, shots.length - 1), 3000, 3000)
  return (
    <div className={s.site} ref={ref} aria-hidden="true">
      <div className={s.desk}>
        <span className={s.chrome} />
        <div className={s.view}>
          {shots.map((x, i) => (
            <div key={x.name} className={s.shot} data-on={i === step || undefined}>
              <Picture img={x.desk} alt="" sizes="(min-width: 900px) 600px, 80vw" imgClassName={s.shotImg} />
            </div>
          ))}
        </div>
      </div>
      <div className={s.handset}>
        {shots.map((x, i) =>
          x.phone ? (
            <div key={x.name} className={s.shot} data-on={i === step || undefined}>
              <Picture img={x.phone} alt="" sizes="(min-width: 900px) 170px, 26vw" imgClassName={s.shotImg} />
            </div>
          ) : null,
        )}
      </div>
    </div>
  )
}

interface Line {
  who: 'c' | 'a'
  /** The first exchange is an example, not something the visitor typed. */
  example?: boolean
  text: string
  action?: AssistantReply['action']
}

/** The product itself: a small assistant that answers from the words on this site and says so when it cannot. */
export function ChatDemo({ kb, options, whatsapp }: { kb: KbEntry[]; options: AssistantOptions; whatsapp: string }) {
  const bot = useMemo(() => createAssistant(kb, options), [kb, options])
  const [lines, setLines] = useState<Line[]>(() => {
    const [first] = bot.starters()
    const said = bot.answerById(first.id)
    return [
      { who: 'a', text: options.greeting },
      { who: 'c', text: first.label, example: true },
      { who: 'a', text: said?.text ?? '', action: said?.action },
    ]
  })
  const [chips, setChips] = useState(() => bot.starters().slice(1))
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const log = useRef<HTMLDivElement>(null)
  const timer = useRef(0)

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    const el = log.current
    if (el && (lines.length > 3 || typing)) el.scrollTop = el.scrollHeight
  }, [lines, typing])

  const ask = (question: string, reply: AssistantReply | null) => {
    if (!reply) return
    // the kit's fixed words speak of a team; this site does not describe one, it names the person who replies
    const said = reply.kind === 'identity' ? `I am an automated assistant, not a person. I answer from what is written on this site. For anything else, ${owner.name}, who leads ${owner.brand}, replies himself.` : reply.text
    setLines((old) => [...old, { who: 'c', text: question }])
    setTyping(true)
    setText('')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(
      () => {
        setTyping(false)
        setLines((old) => [...old, { who: 'a', text: said, action: reply.action }])
        if (reply.suggestions.length) setChips(reply.suggestions)
      },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650,
    )
  }
  const send = (e: FormEvent) => {
    e.preventDefault()
    const q = text.trim()
    if (q && !typing) ask(q, bot.reply(q))
  }

  return (
    <section className={s.chat} aria-label="Try the assistant">
      <p className={s.chatTop}>
        <strong>Try it here</strong>
        <span>Automated assistant</span>
      </p>
      <div className={s.log} ref={log} role="log" aria-label="Conversation" tabIndex={0}>
        {lines.map((m, i) => (
          <div key={i} className={s.msg} data-who={m.who}>
            <span className="vh">{m.example ? 'Example question: ' : m.who === 'c' ? 'You: ' : 'Assistant: '}</span>
            {m.text}
            {m.action && (
              <a className={s.msgLink} href={m.action.href ?? whatsapp} {...((m.action.href ?? 'http').startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
                {m.action.label}
                <IconArrow />
              </a>
            )}
          </div>
        ))}
        {typing && (
          <div className={s.msg} data-who="a" data-state="typing">
            <span className="vh">The assistant is typing</span>
          </div>
        )}
      </div>
      <div className={s.chips}>
        {chips.map((c) => (
          <button key={c.id} type="button" disabled={typing} onClick={() => ask(c.label, bot.answerById(c.id))}>
            {c.label}
          </button>
        ))}
      </div>
      <form className={s.ask} onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Type a question" placeholder="Type a question" autoComplete="off" enterKeyHint="send" maxLength={200} />
        <button type="submit">Ask</button>
      </form>
    </section>
  )
}

const bars = [0.5, 0.85, 0.35, 1, 0.6, 0.9, 0.4, 0.75, 0.55, 0.95, 0.3, 0.8, 0.5, 0.7, 0.4, 0.9, 0.6, 0.35]

/** A phone call that the agent answers. */
export function CallDemo() {
  const { ref, step, live } = useSteps<HTMLElement>(4, 2200, 8000, 3)
  return (
    <figure className={s.call} ref={ref} data-live={live || undefined}>
      <figcaption className={s.callTop}>
        <span className={s.callIcon} aria-hidden="true">
          <IconPhone />
        </span>
        <span>
          <span className={s.callLabel}>Example call</span>
          <span className={s.callState}>Answered by the agent</span>
        </span>
      </figcaption>
      <div className={s.wave} aria-hidden="true">
        {bars.map((h, i) => (
          <i key={i} style={{ ['--h' as string]: h, ['--n' as string]: i }} />
        ))}
      </div>
      <p className={s.line}>
        <b>Caller</b> Can I bring my car in tomorrow morning?
      </p>
      <p className={s.line}>
        <b>Agent</b> Yes, 9:30 is free. Shall I book it?
      </p>
      <p className={s.sent} data-state={step >= 4 ? 'in' : 'out'}>
        Booking sent to the owner on WhatsApp
      </p>
    </figure>
  )
}

const flow = [
  { label: 'Website', icon: <IconStreet /> },
  { label: 'Chat', icon: <IconChat /> },
  { label: 'Call', icon: <IconPhone /> },
  {
    label: 'Booked',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    ),
  },
]

/** What the owner sees at each stop. */
const slips = [
  { top: 'New enquiry', main: 'Do you have a table on Saturday?', sub: 'Typed on the website at 11:40 pm' },
  { top: 'Answered in the chat', main: 'Yes. For how many, and at what time?', sub: 'The assistant replied from the booking sheet' },
  { top: 'Confirmed on a call', main: 'Four people, at 8 pm', sub: 'The voice agent picked up and noted it down' },
  { top: 'New booking', main: 'Saturday, 8:00 pm, table for four', sub: 'Sent to your WhatsApp and added to your sheet' },
]

/** One enquiry travelling from the website to a booking in the owner's hands. */
export function FlowDemo() {
  const { ref, step } = useSteps<HTMLElement>(3, 2300, 5200)
  const at = Math.min(step, 3)
  return (
    <figure className={s.flow} ref={ref}>
      <figcaption className="vh">Example: an enquiry moves from the website, to the chat, to a call, and lands as a booking.</figcaption>
      <div className={s.nodesBox}>
        <span className={s.rail} aria-hidden="true">
          <i style={{ transform: `scaleX(${at / 3})` }} />
        </span>
        <ol className={s.nodes}>
          {flow.map((n, i) => (
            <li key={n.label} className={s.node} data-on={at >= i || undefined}>
              <b aria-hidden="true">{n.icon}</b>
              {n.label}
            </li>
          ))}
        </ol>
      </div>
      <div className={s.slips}>
        {slips.map((x, i) => (
          <div key={x.top} className={s.booked} data-state={i === at ? 'in' : i < at ? 'past' : 'out'} aria-hidden={i !== at}>
            <p className={s.bookedTop}>
              <span>{x.top}</span>
              <span>Example</span>
            </p>
            <p className={s.bookedMain}>{x.main}</p>
            <p className={s.bookedSub}>{x.sub}</p>
          </div>
        ))}
      </div>
    </figure>
  )
}

const slots = ['9:30', '10:15', '11:00', '4:30', '5:15', '6:00']
const picked = 2
const dayList = [
  { time: '9:30', who: 'Asha', what: 'Haircut' },
  { time: '10:15', who: 'Imran', what: 'Beard trim' },
]

/** An app on the customer's phone and the owner's screen beside it: a booking made on one lands on the other. */
export function AppDemo() {
  // 0 choosing a time, 1 time chosen, 2 booked on the phone, 3 on the owner's screen
  const { ref, step } = useSteps<HTMLElement>(3, 1500, 4600)
  return (
    <figure className={s.app} ref={ref}>
      <figcaption className="vh">Example: a customer picks 11:00 in the app, and the booking appears on the owner’s screen.</figcaption>
      <div className={s.admin} aria-hidden="true">
        <p className={s.adminTop}>
          <strong>Today</strong>
          <span>Example</span>
        </p>
        <p className={s.count}>
          <b>{step >= 3 ? 3 : 2}</b> bookings
        </p>
        <ul className={s.rows}>
          {dayList.map((r) => (
            <li key={r.time}>
              <b>{r.time}</b>
              <span>{r.who}</span>
              <span>{r.what}</span>
            </li>
          ))}
          <li className={s.newRow} data-state={step >= 3 ? 'in' : 'out'}>
            <b>11:00</b>
            <span>Neha</span>
            <span>Hair colour</span>
          </li>
        </ul>
      </div>
      <div className={s.phone} aria-hidden="true">
        <span className={s.phoneBar} />
        <p className={s.phoneTitle}>Hair colour</p>
        <p className={s.phoneSub}>Pick a time</p>
        <div className={s.slots}>
          {slots.map((t, i) => (
            <span key={t} data-on={(i === picked && step >= 1) || undefined} data-gone={i < picked || undefined}>
              {t}
            </span>
          ))}
        </div>
        <span className={s.book} data-on={step >= 2 || undefined}>
          {step >= 2 ? 'Booked' : 'Book'}
        </span>
      </div>
    </figure>
  )
}

const chores = [
  { what: 'Backup saved', when: 'Every week' },
  { what: 'Updates installed', when: 'Every month' },
  { what: 'Enquiry form tested', when: 'Every month' },
  { what: 'Assistant’s answers read and corrected', when: 'Every month' },
  { what: 'New prices put up', when: 'When you ask' },
]

/** A month of looking after a site, ticked off line by line. */
export function CareDemo() {
  const { ref, step } = useSteps<HTMLElement>(chores.length, 900, 4200, 1)
  return (
    <figure className={s.care} ref={ref}>
      <figcaption className={s.careTop}>
        <strong>This month</strong>
        <span>Example</span>
      </figcaption>
      <ul className={s.chores}>
        {chores.map((c, i) => (
          <li key={c.what} data-on={step > i || undefined}>
            <span className={s.tick} aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12.5 4.5 4.5L19 7.5" pathLength="1" />
              </svg>
            </span>
            <span className={s.choreWhat}>{c.what}</span>
            <span className={s.choreWhen}>{c.when}</span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
