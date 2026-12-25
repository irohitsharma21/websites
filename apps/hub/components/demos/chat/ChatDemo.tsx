'use client'
// The chat demo: a phone the visitor can really use, and the shop's counter screen beside it updating live.
// Everything runs in the browser from engine.ts. No model, no network.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { GREETING, ITEMS, SHOP, START_CHIPS, respond, rupees, startCtx, type BoardEvent, type Bubble, type Ctx, type Order } from './engine'
import s from './chat.module.css'

interface Line extends Bubble {
  id: number
  at: string
}
interface Feed {
  id: number
  at: string
  text: string
  kind: 'ok' | 'order' | 'flag' | 'miss'
}

const clock = () => new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function OrderCard({ order, title }: { order: Order; title: string }) {
  return (
    <div className={s.card} data-status={order.status}>
      <p className={s.cardTop}>
        <strong>{title}</strong>
        <span>{order.no}</span>
      </p>
      <p className={s.cardItem}>
        {order.qty} {order.item}
      </p>
      <dl className={s.cardRows}>
        <div>
          <dt>Pickup</dt>
          <dd>
            {order.day}, {order.time}
          </dd>
        </div>
        <div>
          <dt>Name</dt>
          <dd>{order.name}</dd>
        </div>
        <div>
          <dt>To pay</dt>
          <dd>{order.amount} at the counter</dd>
        </div>
      </dl>
    </div>
  )
}

export function ChatDemo() {
  const ctx = useRef<Ctx>(startCtx())
  const seq = useRef(1)
  const timers = useRef<number[]>([])
  const log = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<Line[]>([{ id: 0, who: 'a', text: GREETING, at: '' }])
  const [chips, setChips] = useState<string[]>(START_CHIPS)
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [busy, setBusy] = useState(false)
  const [orders, setOrders] = useState<Order[]>([])
  const [feed, setFeed] = useState<Feed[]>([])
  const [handled, setHandled] = useState(0)
  const [handed, setHanded] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)

  useEffect(() => {
    setLines((l) => l.map((x) => (x.at ? x : { ...x, at: clock() })))
    const list = timers.current
    return () => list.forEach((t) => window.clearTimeout(t))
  }, [])
  useEffect(() => {
    const el = log.current
    if (el && (lines.length > 1 || typing)) el.scrollTo({ top: el.scrollHeight, behavior: still() ? 'auto' : 'smooth' })
  }, [lines, typing])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, still() ? 0 : ms))
  }
  const note = (text: string, kind: Feed['kind']) => setFeed((f) => [{ id: seq.current++, at: clock(), text, kind }, ...f].slice(0, 5))

  const apply = (events: BoardEvent[]) => {
    for (const e of events) {
      if (e.type === 'answered') {
        setHandled((n) => n + 1)
        note(`Answered: ${e.label}`, 'ok')
      } else if (e.type === 'order') {
        setHandled((n) => n + 1)
        setOrders((o) => [e.order, ...o])
        setFlash(e.order.no)
        note(`New order ${e.order.no} for ${e.order.name}`, 'order')
      } else if (e.type === 'changed') {
        setOrders((o) => o.map((x) => (x.no === e.order.no ? e.order : x)))
        setFlash(e.order.no)
        note(`${e.order.no} moved to ${e.order.day}, ${e.order.time}`, 'order')
      } else if (e.type === 'cancelled') {
        setOrders((o) => o.map((x) => (x.no === e.order.no ? e.order : x)))
        setFlash(e.order.no)
        note(`${e.order.no} cancelled by the customer`, 'order')
      } else if (e.type === 'handed') {
        setHanded(e.on ? clock() : null)
        note(e.on ? 'Customer asked for a person' : 'Chat back with the assistant', 'flag')
      } else if (e.type === 'missed') {
        note(`Could not answer: “${e.text.slice(0, 40)}”`, 'miss')
      }
    }
  }

  const send = (raw: string) => {
    const q = raw.trim().slice(0, 200)
    if (!q || busy) return
    setText('')
    setBusy(true)
    setLines((l) => [...l, { id: seq.current++, who: 'c', text: q, at: clock() }])
    const turn = respond(q, ctx.current, new Date())
    ctx.current = turn.ctx
    setChips([])
    let wait = 380
    turn.replies.forEach((r, i) => {
      const write = r.who === 'sys' ? 250 : 520 + Math.min((r.text ?? '').length * 9, 900)
      if (r.who !== 'sys') later(() => setTyping(true), wait)
      wait += write
      const last = i === turn.replies.length - 1
      later(() => {
        setTyping(false)
        setLines((l) => [...l, { ...r, id: seq.current++, at: clock() }])
        if (r.card || last) apply(turn.events.splice(0))
        if (last) {
          setChips(turn.chips)
          setBusy(false)
        }
      }, wait)
      wait += 260
    })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    send(text)
  }
  const takeBack = () => {
    if (busy) return
    ctx.current = { ...ctx.current, step: 'idle' }
    setHanded(null)
    setLines((l) => [...l, { id: seq.current++, who: 'sys', text: 'Staff marked this chat as done. The assistant is answering again.', at: clock() }])
    note('Staff marked the chat as done', 'flag')
    setChips(ctx.current.order && ctx.current.order.status !== 'cancelled' ? ['Change the time', 'Cancel my order', 'Price list'] : START_CHIPS)
  }

  return (
    <div className={s.stage}>
      <div className={s.phoneCol}>
        <section className={s.phone} data-busy={busy ? '' : undefined} aria-label={`Chat with ${SHOP.name}, a made-up shop`}>
          <header className={s.bar}>
            <span className={s.avatar} aria-hidden="true">
              {SHOP.short}
            </span>
            <p className={s.who}>
              <strong>{SHOP.name}</strong>
              <span>{handed ? 'Waiting for shop staff' : typing ? 'typing…' : 'Automated assistant · demo'}</span>
            </p>
            <span className={s.tagDemo}>Made-up shop</span>
          </header>
          <div className={s.log} ref={log} role="log" aria-label="Conversation" aria-live="polite" tabIndex={0}>
            {lines.map((m) =>
              m.who === 'sys' ? (
                <p key={m.id} className={s.sys}>
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className={s.msg} data-who={m.who}>
                  <span className="vh">{m.who === 'c' ? 'You: ' : 'Assistant: '}</span>
                  {m.text && <p>{m.text}</p>}
                  {m.prices && (
                    <ul className={s.prices}>
                      {ITEMS.map((i) => (
                        <li key={i.id}>
                          <span>{i.name}</span>
                          <b>{rupees(i.perKg)}</b>
                        </li>
                      ))}
                    </ul>
                  )}
                  {m.card && <OrderCard order={m.card} title={m.cardTitle ?? 'Order'} />}
                  <span className={s.at}>{m.at}</span>
                </div>
              ),
            )}
            {typing && (
              <div className={s.msg} data-who="a" data-typing aria-hidden="true">
                <span className={s.dots}>
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            )}
          </div>
          <div className={s.chips} role="group" aria-label="Quick replies">
            {chips.map((c) => (
              <button key={c} type="button" className={s.chip} onClick={() => send(c)}>
                {c}
              </button>
            ))}
          </div>
          <form className={s.composer} onSubmit={submit}>
            <label className="vh" htmlFor="chat-demo-text">
              Type a message to the shop
            </label>
            <input id="chat-demo-text" className={s.input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type here: “kaju katli kitne ki?”" autoComplete="off" enterKeyHint="send" maxLength={200} />
            <button className={s.send} type="submit" aria-label="Send">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14" />
                <path d="m13 6 6 6-6 6" />
              </svg>
            </button>
          </form>
        </section>
        <p className={s.under}>Runs in your browser from a fixed set of answers. No AI model is called. Nothing you type is sent anywhere.</p>
      </div>

      <section className={s.board} aria-label="What the shop owner sees">
        <header className={s.boardTop}>
          <p className={s.boardKicker}>The owner&rsquo;s side</p>
          <h2 className={s.boardH}>Counter screen</h2>
          <p className={s.live}>
            <i aria-hidden="true" />
            Live from the chat
          </p>
        </header>

        <div className={s.flag} data-on={handed ? '' : undefined} aria-live="polite">
          {handed ? (
            <>
              <p>
                <strong>Handed to staff</strong>
                <span>Customer asked for a person at {handed}. The assistant has stopped replying.</span>
              </p>
              <button type="button" className={s.flagBtn} onClick={takeBack}>
                Mark as done
              </button>
            </>
          ) : (
            <p>
              <strong>No chat is waiting for you</strong>
              <span>When a customer asks for a person, it lights up here.</span>
            </p>
          )}
        </div>

        <div className={s.tally}>
          <p className={s.num} key={handled} aria-live="polite">
            {handled}
          </p>
          <p className={s.numLabel}>
            handled without you
            <span>in this chat, counted as you go</span>
          </p>
        </div>

        <h3 className={s.sub}>Orders</h3>
        <ul className={s.orders}>
          {orders.length === 0 && (
            <li className={s.empty}>
              <span>Nothing yet. Order a box in the chat and it lands here.</span>
            </li>
          )}
          {orders.map((o) => (
            <li key={o.no} className={s.order} data-status={o.status} data-flash={flash === o.no ? '' : undefined} onAnimationEnd={() => setFlash(null)}>
              <span className={s.no}>{o.no}</span>
              <span className={s.what}>
                <strong>{o.name}</strong>
                {o.qty} {o.item} · {o.amount}
              </span>
              <span className={s.when}>
                {o.day}
                <b>{o.time}</b>
              </span>
              <span className={s.stamp}>{o.status === 'new' ? 'New' : o.status === 'changed' ? 'Changed' : 'Cancelled'}</span>
            </li>
          ))}
        </ul>

        <h3 className={s.sub}>Just now</h3>
        <ol className={s.feed}>
          {feed.length === 0 && <li className={s.feedEmpty}>Every question the assistant answers shows up here.</li>}
          {feed.map((f) => (
            <li key={f.id} data-kind={f.kind}>
              <time>{f.at}</time>
              {f.text}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
