'use client'
// The made things inside the service panels: each plays only while it is on screen.
// Without JavaScript or with reduced motion they show their final state.
import { useEffect, useRef, useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { IconChat, IconPhone, IconStreet } from '@/lib/icons'
import s from './Demos.module.css'

function useSteps<T extends Element>(count: number, ms: number, hold = 2800) {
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
    let n = 0
    let t = 0
    setStep(0)
    const tick = () => {
      n = n >= count ? 0 : n + 1
      setStep(n)
      t = window.setTimeout(tick, n >= count ? hold : ms)
    }
    t = window.setTimeout(tick, ms)
    return () => window.clearTimeout(t)
  }, [live, count, ms, hold])
  return { ref, step, live }
}

/** A laptop and a phone showing shopfronts from the street, one after another. */
export function SiteDemo({ shots }: { shots: { img: ImgEntry; name: string }[] }) {
  const { ref, step } = useSteps<HTMLDivElement>(Math.max(1, shots.length), 3200, 3200)
  const on = shots.length ? step % shots.length : 0
  return (
    <div className={s.site} ref={ref} aria-hidden="true">
      <div className={s.desk}>
        <span className={s.chrome} />
        <div className={s.view}>
          {shots.map((x, i) => (
            <div key={x.name} className={s.shot} data-on={i === on || undefined}>
              <Picture img={x.img} alt="" sizes="(min-width: 900px) 520px, 88vw" placeholder="none" imgClassName={s.shotImg} />
            </div>
          ))}
        </div>
      </div>
      <div className={s.handset}>
        {shots.map((x, i) => (
          <div key={x.name} className={s.shot} data-on={i === on || undefined}>
            <Picture img={x.img} alt="" sizes="(min-width: 900px) 240px, 40vw" placeholder="none" imgClassName={s.shotImg} />
          </div>
        ))}
      </div>
    </div>
  )
}

const chat: { who: 'c' | 'a'; text: string; show: number; typing?: number }[] = [
  { who: 'c', text: 'Are you open on Sunday?', show: 1 },
  { who: 'a', text: 'Yes, 10 am to 8 pm. Shall I book you a table?', typing: 2, show: 3 },
  { who: 'c', text: 'For four at 8', show: 4 },
  { who: 'a', text: 'Done. I have sent it to the owner on WhatsApp.', typing: 5, show: 6 },
]

/** A short exchange that plays itself. */
export function ChatDemo() {
  const { ref, step } = useSteps<HTMLElement>(6, 950, 3600)
  return (
    <figure className={s.chat} ref={ref}>
      <figcaption className={s.chatTop}>
        <span className={s.online} aria-hidden="true" />
        Example conversation
      </figcaption>
      {chat.map((m) => (
        <p key={m.text} className={s.msg} data-who={m.who} data-state={step >= m.show ? 'in' : step === m.typing ? 'typing' : 'out'}>
          <span className="vh">{m.who === 'c' ? 'Customer: ' : 'Assistant: '}</span>
          <span>{m.text}</span>
        </p>
      ))}
    </figure>
  )
}

const bars = [0.5, 0.85, 0.35, 1, 0.6, 0.9, 0.4, 0.75, 0.55, 0.95, 0.3, 0.8, 0.5, 0.7, 0.4, 0.9, 0.6, 0.35]

/** A phone call that the agent answers. */
export function CallDemo() {
  const { ref, step, live } = useSteps<HTMLElement>(4, 1300, 3600)
  return (
    <figure className={s.call} ref={ref} data-live={(live && step > 0) || undefined}>
      <figcaption className={s.callTop}>
        <span className={s.callIcon} data-ring={step === 0 || undefined} aria-hidden="true">
          <IconPhone />
        </span>
        <span>
          <span className={s.callLabel}>Example call</span>
          <span className={s.callState}>{step === 0 ? 'Ringing' : 'Answered by the agent'}</span>
        </span>
      </figcaption>
      <div className={s.wave} aria-hidden="true">
        {bars.map((h, i) => (
          <i key={i} style={{ ['--h' as string]: h, ['--n' as string]: i }} />
        ))}
      </div>
      <p className={s.line} data-state={step >= 2 ? 'in' : 'out'}>
        <b>Caller</b> Can I bring my car in tomorrow morning?
      </p>
      <p className={s.line} data-state={step >= 3 ? 'in' : 'out'}>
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

/** One enquiry travelling from the website to a booking in the owner's hands. */
export function FlowDemo() {
  const { ref, step } = useSteps<HTMLElement>(5, 850, 3400)
  return (
    <figure className={s.flow} ref={ref}>
      <figcaption className="vh">Example: an enquiry moves from the website, to the chat, to a call, and lands as a booking.</figcaption>
      <div className={s.nodesBox}>
        <span className={s.rail} aria-hidden="true">
          <i style={{ transform: `scaleX(${Math.min(1, Math.max(0, (step - 1) / 3))})` }} />
        </span>
        <ol className={s.nodes}>
          {flow.map((n, i) => (
            <li key={n.label} className={s.node} data-on={step > i || undefined}>
              <b aria-hidden="true">{n.icon}</b>
              {n.label}
            </li>
          ))}
        </ol>
      </div>
      <div className={s.booked} data-state={step >= 5 ? 'in' : 'out'}>
        <p className={s.bookedTop}>
          <span>New booking</span>
          <span>Example</span>
        </p>
        <p className={s.bookedMain}>Saturday, 8:00 pm, table for four</p>
        <p className={s.bookedSub}>Sent to your WhatsApp and added to your sheet</p>
      </div>
    </figure>
  )
}
