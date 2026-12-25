'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { owner } from '@rohit/kit/owner'
import { IconChat } from '@/lib/icons'
import { ASKS, TRADES, buildChat, buildSections, briefText, clean, waText, type AskId, type Input, type Lang } from './templates'
import s from './builder.module.css'

/** Types `text` out a few characters at a time. Keeps what is already on the sheet when only the end changes. */
function useTyped(text: string, still: boolean): number {
  const [n, setN] = useState(0)
  const prev = useRef('')
  useEffect(() => {
    const p = prev.current
    prev.current = text
    if (still) {
      setN(text.length)
      return
    }
    let i = 0
    while (i < p.length && i < text.length && p[i] === text[i]) i++
    setN(i)
    if (i >= text.length) return
    const id = window.setInterval(() => {
      setN((v) => {
        if (v + 2 >= text.length) {
          window.clearInterval(id)
          return text.length
        }
        return v + 2
      })
    }, 16)
    return () => window.clearInterval(id)
  }, [text, still])
  return Math.min(n, text.length)
}

function Line({ text, still }: { text: string; still: boolean }) {
  const n = useTyped(text, still)
  return (
    <li>
      <span className={s.sr}>{text}</span>
      <span aria-hidden="true">
        {text.slice(0, n)}
        {n < text.length && <i className={s.caret} />}
        <span className={s.ghost}>{text.slice(n)}</span>
      </span>
    </li>
  )
}

const EXAMPLE = { trade: 'restaurant', name: 'Baarah Chulhe', hours: '12 noon to 11 pm, Tuesday closed', never: 'a free dish or a discount' }

export function Builder({ wa }: { wa: string }) {
  const [tradeId, setTradeId] = useState<string>('')
  const [name, setName] = useState('')
  const [hours, setHours] = useState('')
  const [ask, setAsk] = useState<AskId>('appointment')
  const [never, setNever] = useState('')
  const [lang, setLang] = useState<Lang>('en')
  const [still, setStill] = useState(false)
  const [copied, setCopied] = useState('')
  const [run, setRun] = useState(0)

  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setStill(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])

  const input: Input = useMemo(
    () => ({ trade: TRADES.find((t) => t.id === tradeId) ?? null, name: clean(name, 40), hours: clean(hours, 120), ask, never: clean(never, 120), lang }),
    [tradeId, name, hours, ask, never, lang],
  )
  const sections = useMemo(() => buildSections(input), [input])
  const done = [!!input.trade, !!input.name, !!input.hours].filter(Boolean).length
  const ready = done === 3
  const chat = useMemo(() => (ready ? buildChat(input) : []), [ready, input])
  const href = ready ? `${wa}?text=${encodeURIComponent(waText(input))}` : ''
  const askLabel = ASKS.find((a) => a.id === ask)?.label ?? ''

  const pickTrade = (id: string) => {
    setTradeId(id)
    const t = TRADES.find((x) => x.id === id)
    if (t) setAsk(t.ask)
  }
  const example = () => {
    pickTrade(EXAMPLE.trade)
    setName(EXAMPLE.name)
    setHours(EXAMPLE.hours)
    setNever(EXAMPLE.never)
  }
  const copy = async () => {
    const text = briefText(input)
    try {
      await navigator.clipboard.writeText(text)
      setCopied('Brief copied.')
    } catch {
      setCopied('Could not copy here. Select the sheet and copy it by hand.')
    }
  }

  return (
    <>
      <div className={s.work}>
        <form className={s.form} onSubmit={(e) => e.preventDefault()} autoComplete="off" aria-label="Describe your business">
          <fieldset className={s.set}>
            <legend>
              <b>1</b> Your trade
            </legend>
            <div className={s.chips}>
              {TRADES.map((t) => (
                <label key={t.id} className={s.chip}>
                  <input type="radio" name="trade" value={t.id} checked={tradeId === t.id} onChange={() => pickTrade(t.id)} />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={s.field}>
            <label htmlFor="b-name">
              <b>2</b> Business name
            </label>
            <input id="b-name" type="text" value={name} maxLength={40} placeholder="Baarah Chulhe" onChange={(e) => setName(e.target.value.slice(0, 40))} autoComplete="off" enterKeyHint="next" />
          </div>

          <div className={s.field}>
            <label htmlFor="b-hours">
              <b>3</b> Opening hours
            </label>
            <input id="b-hours" type="text" value={hours} maxLength={120} placeholder="10 am to 9 pm, Tuesday closed" onChange={(e) => setHours(e.target.value.slice(0, 120))} autoComplete="off" enterKeyHint="next" />
          </div>

          <fieldset className={s.set}>
            <legend>
              <b>4</b> What customers usually ask for
            </legend>
            <div className={s.chips}>
              {ASKS.map((a) => (
                <label key={a.id} className={s.chip}>
                  <input type="radio" name="ask" value={a.id} checked={ask === a.id} onChange={() => setAsk(a.id)} />
                  <span>{a.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={s.field}>
            <label htmlFor="b-never">
              <b>5</b> One thing it must never promise <i>optional</i>
            </label>
            <input id="b-never" type="text" value={never} maxLength={120} placeholder="same-day delivery" onChange={(e) => setNever(e.target.value.slice(0, 120))} autoComplete="off" enterKeyHint="done" />
          </div>

          <fieldset className={s.set}>
            <legend>
              <b>6</b> It greets in
            </legend>
            <div className={s.chips}>
              {(['en', 'hi'] as Lang[]).map((l) => (
                <label key={l} className={s.chip}>
                  <input type="radio" name="lang" value={l} checked={lang === l} onChange={() => setLang(l)} />
                  <span>{l === 'en' ? 'English' : 'Hinglish'}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="button" className={s.eg} onClick={example}>
            No time? Fill in an example
          </button>
        </form>

        <article className={s.sheet} aria-labelledby="sheet-h" data-ready={ready || undefined}>
          <header className={s.sheetTop}>
            <span>Agent brief</span>
            <span>Draft · written in your browser</span>
          </header>
          <h2 id="sheet-h" className={s.sheetH}>
            {input.name || 'Your business'}
            <small>{input.trade ? `${input.trade.label} · ${askLabel}` : 'Pick your trade. This sheet writes itself.'}</small>
          </h2>
          {ready && (
            <p className={s.stamp} key={tradeId}>
              <span>Brief</span> ready
            </p>
          )}
          <ol className={s.secs}>
            {sections.map((sec, n) => (
              <li key={sec.key} className={s.sec} data-on={sec.on || undefined}>
                <span className={s.no} aria-hidden="true">
                  {String(n + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{sec.title}</h3>
                  {sec.on ? (
                    <ul className={s.lines}>
                      {sec.lines.map((l, k) => (
                        <Line key={`${sec.key}-${tradeId}-${k}`} text={l} still={still} />
                      ))}
                    </ul>
                  ) : (
                    <p className={s.wait}>{sec.wait}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <p className={s.sheetFoot}>Assembled from fixed templates and what you typed. Not written by an AI model, not saved, not sent.</p>
        </article>
      </div>

      <section className={s.play} aria-labelledby="play-h">
        <div className={s.playIn}>
          <div className={s.playHead}>
            <h2 id="play-h" className={s.h2}>
              Now <span>hear it</span> work.
            </h2>
            <p>An example of how one chat could go with this brief. It is a sample, not a test result.</p>
            {ready && (
              <button type="button" className={s.eg} onClick={() => setRun((r) => r + 1)}>
                Play it again
              </button>
            )}
          </div>
          {ready && input.trade ? (
            <div className={s.stage} key={`${tradeId}-${ask}-${run}`}>
              <ol className={s.log} aria-label={`Sample chat with ${input.name}`}>
                {chat.map((m, k) => (
                  <li key={k} data-who={m.who} style={{ animationDelay: `${0.25 + k * 0.7}s` }}>
                    <span className={s.sr}>{m.who === 'c' ? 'Customer: ' : 'Agent: '}</span>
                    {m.text}
                  </li>
                ))}
              </ol>
              <div className={s.side}>
                <div className={s.card} style={{ animationDelay: '4.2s' }}>
                  <p className={s.cardTop}>Booking captured · example</p>
                  <dl>
                    <div>
                      <dt>What</dt>
                      <dd>{input.trade.what}</dd>
                    </div>
                    <div>
                      <dt>When</dt>
                      <dd>{input.trade.when}</dd>
                    </div>
                    <div>
                      <dt>Name</dt>
                      <dd>Anita, number from the chat</dd>
                    </div>
                    <div>
                      <dt>Checked against</dt>
                      <dd>{input.hours}</dd>
                    </div>
                  </dl>
                </div>
                <div className={s.gaps}>
                  <h3>Gaps the real build would ask you next</h3>
                  <ul>
                    {input.trade.gaps.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <p className={s.locked}>
              <b>{done} of 3</b> Pick a trade, then type your name and hours. The sample chat, the booking card and the open questions appear here.
            </p>
          )}
        </div>
      </section>

      <section className={s.send} aria-labelledby="send-h">
        <div className={s.sendIn}>
          <h2 id="send-h" className={s.sendH}>
            The last step <span>is a real one.</span>
          </h2>
          <p className={s.sendP}>
            Nothing has left this page. If you press the button, WhatsApp opens with your brief as the message, and you decide whether to send it. From there we write the real one and test it with a language model against your own price list and rules.
          </p>
          <div className={s.btns}>
            {ready ? (
              <a className="btn" href={href} target="_blank" rel="noopener" data-wa>
                <IconChat />
                Send this brief to {owner.brand} on WhatsApp
              </a>
            ) : (
              <p className={s.need}>Fill the trade, name and hours first: {done} of 3 done.</p>
            )}
            <button type="button" className={`btn btn--line ${s.copy}`} onClick={copy} disabled={!input.trade}>
              Copy the brief
            </button>
          </div>
          <p className={s.live} role="status" aria-live="polite">
            {copied}
          </p>
        </div>
      </section>

      <div className={s.bar}>
        <p>
          <b>{done}/3</b> {ready ? 'Brief ready' : 'answers in'}
        </p>
        {ready ? (
          <a className="btn" href={href} target="_blank" rel="noopener">
            <IconChat />
            Send to {owner.brand}
          </a>
        ) : (
          <span className={s.barHint}>Trade, name, hours</span>
        )}
      </div>
    </>
  )
}
