'use client'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import { gst } from '@/lib/calc'
import { readEntry } from '@/lib/entry'
import { grp, pct, split } from '@/lib/format'
import { DAYS, daysBetween, fromIso, isoOf, longDate, monShort, shortDate, startOfDay, upcoming } from '@/lib/calendar'
import { Odometer, odoUnits } from './Odometer'
import { Arrow } from './Shell'
import s from './Poster.module.css'

const RATES = [5, 18, 40]
/** Names short enough to be read in full on the part of the sheet that stays in view. */
const SHORT: Record<string, string> = {
  'gstr1-q': 'GSTR-1',
  'gstr3b-q': 'GSTR-3B',
  gstr9: 'GSTR-9',
  'tds-pay': 'TDS',
  'tds-ret': 'TDS',
  'tds-cert': 'Form 16',
  advance: 'Advance tax',
  'itr-ind': 'ITR',
  'itr-biz': 'ITR',
  'itr-audit': 'ITR',
  'itr-late': 'Late ITR',
  'tax-audit': 'Tax audit',
  'pf-esi': 'PF, ESI',
  llp11: 'Form 11',
  llp8: 'Form 8',
  agm: 'AGM',
  mgt7: 'MGT-7',
}
const MAX_SALES = 99999999

function Amt({ v }: { v: number }) {
  const [r, p] = split(v)
  return (
    <span className={s.amt}>
      {r}
      <i>.{p}</i>
    </span>
  )
}

/**
 * The first screen: what you owe (one giant rolling figure) and by when (counted from today),
 * with the firm's ledger lying across it. `asOn` is the build date, used until the page wakes up.
 */
export function Poster({ asOn }: { asOn: string }) {
  const [today, setToday] = useState(() => fromIso(asOn))
  const [text, setText] = useState('1,00,000')
  const [rate, setRate] = useState(18)
  const [capped, setCapped] = useState(false)
  const [focused, setFocused] = useState(false)
  const box = useRef<HTMLInputElement>(null)
  const stack = useRef<HTMLDivElement>(null)
  // select the old figure before the next key can arrive, so typing always replaces it
  useLayoutEffect(() => {
    if (focused) box.current?.select()
  }, [focused])
  useEffect(() => {
    const now = startOfDay(new Date())
    if (isoOf(now) !== asOn) setToday(now)
  }, [asOn])

  const typed = Math.trunc(Number(text.replace(/[^\d.]/g, '')))
  const sales = text.trim() === '' || !Number.isFinite(typed) ? 0 : Math.min(typed, MAX_SALES)
  const g = gst(sales, rate, 'add', 'intra')
  const owe = Math.round(g.tax)

  const dues = useMemo(() => upcoming(today, 4), [today])
  const pay = dues.find((d) => d.rule.id === 'gstr3b') ?? dues[0]
  const days = daysBetween(today, pay.date)
  const rows = dues.slice(0, 6)

  return (
    <section
      className={s.poster}
      style={{ '--u': Math.max(odoUnits(owe, '₹'), 3.64) } as CSSProperties}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !stack.current) return
        const r = e.currentTarget.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5
        const y = (e.clientY - r.top) / r.height - 0.5
        stack.current.style.setProperty('--tx', `${(x * 9).toFixed(2)}deg`)
        stack.current.style.setProperty('--ty', `${(y * -7).toFixed(2)}deg`)
      }}
      onPointerLeave={() => {
        stack.current?.style.setProperty('--tx', '0deg')
        stack.current?.style.setProperty('--ty', '0deg')
      }}
    >
      <div className={s.top}>
        <h1 className={s.h1}>Know what you owe before it is due.</h1>
        <form className={s.ask} onSubmit={(e) => e.preventDefault()}>
          <label className={s.money}>
            <span className={s.askText}>GST on sales of</span>
            <span className={s.moneyBox}>
              <span aria-hidden="true">₹</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-label="Your sales for the month, in rupees"
                value={text}
                ref={box}
                aria-describedby={capped ? 'sales-cap' : undefined}
                onChange={(e) => {
                  const r = readEntry(e.target.value, text)
                  const over = r.value !== null && Math.trunc(r.value) > MAX_SALES
                  setCapped(over)
                  setText(over ? String(MAX_SALES) : r.text)
                }}
                onFocus={(e) => {
                  const start = sales ? String(sales) : ''
                  setText(start)
                  setFocused(true)
                  const el = e.currentTarget
                  requestAnimationFrame(() => {
                    if (el.value === start && document.activeElement === el) el.select()
                  })
                }}
                onBlur={() => {
                  setFocused(false)
                  setText(sales ? grp(sales) : '')
                }}
              />
            </span>
          </label>
          <fieldset className={s.rates}>
            <legend className="sr">GST rate</legend>
            <span className={s.askText} aria-hidden="true">
              at
            </span>
            {RATES.map((r) => (
              <label key={r}>
                <input type="radio" name="poster-rate" checked={rate === r} onChange={() => setRate(r)} />
                <span>{r}%</span>
              </label>
            ))}
          </fieldset>
          {capped && (
            <p id="sales-cap" className={s.cap} role="status">
              This poster stops at ₹{grp(MAX_SALES)}. The <Link href="/calculators/gst/">GST calculator</Link> goes further.
            </p>
          )}
        </form>
      </div>

      <p className={s.giant}>
        <span className="sr" aria-live="polite">
          You owe ₹{grp(owe)}
        </span>
        <Odometer value={owe} prefix="₹" />
      </p>

      <div className={s.desk}>
        <div className={s.stack} ref={stack}>
          <div className={`${s.sheet} ${s.back}`}>
            <p className={s.sheetHead}>
              <b>Due next</b>
            </p>
            <p className={s.colHead}>
              <span>Days</span>
              <span>Date</span>
            </p>
            {rows.map((d) => {
              const n = daysBetween(today, d.date)
              return (
                <p key={d.rule.id + d.iso} className={s.row}>
                  <span className={s.amt} data-soon={n <= 7 || undefined}>
                    {n}
                  </span>
                  <span>
                    <b>
                      {String(d.date.getDate()).padStart(2, '0')} {monShort(d.date.getMonth())}
                    </b>{' '}
                    {SHORT[d.rule.id] ?? d.rule.title}
                  </span>
                </p>
              )
            })}
          </div>
          <div className={`${s.sheet} ${s.front}`}>
            <p className={s.sheetHead}>
              <b>GST return, working</b>
              <span>specimen</span>
            </p>
            <p className={s.colHead}>
              <span>Particulars</span>
              <span>₹</span>
            </p>
            <p className={s.row}>
              <span>Sales, taxable value</span>
              <Amt v={g.taxable} />
            </p>
            <p className={s.row}>
              <span>CGST at {pct(rate / 2)}%</span>
              <Amt v={g.cgst} />
            </p>
            <p className={s.row}>
              <span>UTGST at {pct(rate / 2)}%</span>
              <Amt v={g.sgst} />
            </p>
            <p className={`${s.row} ${s.totalRow}`}>
              <span>Tax to pay</span>
              <Amt v={g.tax} />
              <span className={s.penLine} aria-hidden="true" />
            </p>
            <p className={s.row}>
              <span>Pay by</span>
              <span className={s.amt}>
                {pay.date.getDate()} {monShort(pay.date.getMonth())}
              </span>
            </p>
            <span className={s.stamp} aria-hidden="true">
              READY
              <small>TO FILE</small>
            </span>
            <svg className={s.pen} viewBox="0 0 320 36" aria-hidden="true" focusable="false">
              <path d="M0 18 L40 9 V27 Z" fill="#C9A24B" />
              <path d="M6 18 H30" stroke="#7A5E1E" strokeWidth="1.2" />
              <path d="M40 8 H84 V28 H40 Z" fill="#0A1F18" />
              <path d="M84 6 H92 V30 H84 Z" fill="#C9A24B" />
              <path d="M92 5 H300 a13 13 0 0 1 0 26 H92 Z" fill="#B3261A" />
              <path d="M98 9 H296" stroke="#E46A55" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
              <path d="M150 5 H262 a3 3 0 0 1 0 6 H150 Z" fill="#C9A24B" />
            </svg>
          </div>
        </div>
      </div>

      <div className={s.red}>
        <p className={s.left}>
          <span className={s.leftN}>{days === 0 ? 'Today' : days}</span>
          {days !== 0 && <span className={s.leftW}>{days === 1 ? 'day left' : 'days left'}</span>}
        </p>
        <p className={s.detail}>
          to pay it with {pay.rule.title} for {pay.period}: {DAYS[pay.date.getDay()]}, {shortDate(pay.date)}. Counted from today, {longDate(today)}.
        </p>
        <p className={s.pitch}>Kathuria Bisht &amp; Co., chartered accountants in Sector 34, Chandigarh. We keep the books, file the returns and tell you the figure a week ahead.</p>
        <div className={s.actions}>
          <Link href="/#enquire" className={s.btn}>
            Ask for a fee note <Arrow />
          </Link>
          <Link href="/calendar/" className={s.textLink}>
            Every due date this year
          </Link>
        </div>
        <p className={s.small}>Figure shown is tax on sales before input credit. Dates are the usual statutory dates.</p>
      </div>
    </section>
  )
}
