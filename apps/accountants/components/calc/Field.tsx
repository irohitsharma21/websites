'use client'
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { readEntry } from '@/lib/entry'
import { grp, inr } from '@/lib/format'
import { Odometer, odoUnits } from '../Odometer'
import s from './calc.module.css'

interface NumProps {
  label: string
  value: number | null
  onChange: (v: number | null) => void
  prefix?: string
  suffix?: string
  max: number
  decimals?: number
  hint?: ReactNode
  slider?: { min: number; max: number; step: number }
  size?: 'lg' | 'md'
}

/** A figure you type. Shows Indian grouping when you leave the field; never rejects a keystroke silently. */
export function NumField({ label, value, onChange, prefix, suffix, max, decimals = 0, hint, slider, size = 'md' }: NumProps) {
  const id = useId()
  const [focused, setFocused] = useState(false)
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const box = useRef<HTMLInputElement>(null)
  const shown = focused ? text : value === null ? '' : grp(value, Number.isInteger(value) ? 0 : Math.min(decimals, String(value).split('.')[1]?.length ?? 0))
  const unit = suffix ? (suffix === '%' ? '%' : ` ${suffix}`) : ''
  const say = (n: number) => `${prefix ?? ''}${grp(n, Number.isInteger(n) ? 0 : Math.min(decimals, String(n).split('.')[1]?.length ?? 0))}${unit}`
  // select the figure before the next key can arrive, so typing always replaces it
  useLayoutEffect(() => {
    if (focused) box.current?.select()
  }, [focused])
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.label}>
        {label}
      </label>
      <div className={s.inputWrap} data-size={size}>
        {prefix && (
          <span className={s.affix} aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          ref={box}
          id={id}
          className={s.input}
          type="text"
          inputMode={decimals ? 'decimal' : 'numeric'}
          autoComplete="off"
          value={shown}
          aria-describedby={hint || note ? `${id}-h` : undefined}
          onFocus={(e) => {
            const start = value === null ? '' : String(value)
            setText(start)
            setFocused(true)
            // a mouse click puts the caret back after focus: select again, unless something was typed meanwhile
            const el = e.currentTarget
            requestAnimationFrame(() => {
              if (el.value === start && document.activeElement === el) el.select()
            })
          }}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            const r = readEntry(e.target.value, shown)
            if (r.value === null) {
              setText(r.text)
              setNote(r.noFigure ? 'That had no figure in it. Type numbers only.' : '')
              onChange(null)
              return
            }
            // a whole-number field keeps the point on screen while you type: dropping it would turn 2.5 into 25
            const [whole, frac] = r.text.split('.')
            const kept = frac === undefined ? whole : `${whole}.${frac.slice(0, decimals || 2)}`
            let n = decimals ? Number(kept) : Math.trunc(r.value)
            let msg = ''
            if (r.minus) msg = `The minus sign is left out: ${say(Math.min(n, max))} is used.`
            else if (!decimals && r.value !== n) msg = `Whole ${prefix ? 'rupees' : (suffix ?? 'numbers')} only, so ${say(n)} is used.`
            else if (decimals && frac && /[1-9]/.test(frac.slice(decimals))) msg = `Up to ${decimals} decimal ${decimals === 1 ? 'place' : 'places'}, so ${say(n)} is used.`
            if (n > max) {
              n = max
              msg = `This works up to ${say(max)}, so that is what is used.`
              setText(String(max))
            } else setText(kept)
            setNote(msg)
            onChange(n)
          }}
        />
        {suffix && (
          <span className={s.affix} aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
      {slider && (
        <input
          className={s.range}
          type="range"
          aria-label={`${label}: slider`}
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={Math.min(slider.max, Math.max(slider.min, value ?? slider.min))}
          aria-valuetext={value === null ? 'No figure yet' : say(value)}
          onChange={(e) => {
            setNote('')
            onChange(Number(e.target.value))
          }}
          data-noprint
        />
      )}
      {(hint || note) && (
        <p id={`${id}-h`} className={s.hint} data-note={note ? '' : undefined}>
          {note || hint}
        </p>
      )}
    </div>
  )
}

interface SegProps<T extends string> {
  legend: string
  name: string
  value: T
  options: { value: T; label: string; sub?: string }[]
  onChange: (v: T) => void
  compact?: boolean
}
/** A choice between a few options: real radio buttons, drawn as ledger tabs. */
export function Seg<T extends string>({ legend, name, value, options, onChange, compact }: SegProps<T>) {
  return (
    <fieldset className={s.field}>
      <legend className={s.label}>{legend}</legend>
      <div className={s.seg} data-compact={compact || undefined}>
        {options.map((o) => (
          <label key={o.value} className={s.segOpt}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>
              {o.label}
              {o.sub && <small>{o.sub}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Copy the link to this working, or print it. */
export function Tools() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  return (
    <div className={s.tools} data-noprint>
      <button
        type="button"
        className={s.tool}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.href)
            setState('copied')
          } catch {
            setState('failed')
          }
          window.setTimeout(() => setState('idle'), 2600)
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M6.5 9.5l3-3M7 4.5l1.2-1.2a2.9 2.9 0 014.1 4.1L11 8.7M9 11.5l-1.2 1.2a2.9 2.9 0 01-4.1-4.1L5 7.3" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        {state === 'copied' ? 'Link copied' : 'Copy link to this working'}
      </button>
      <button type="button" className={s.tool} onClick={() => window.print()}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M4 6V1.5h8V6M4 11.5H1.5V6h13v5.5H12M4 9.5h8v5H4z" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        Print
      </button>
      <p className={s.toolNote} role="status">
        {state === 'copied' && 'The link carries the figures you entered, nothing else.'}
        {state === 'failed' && 'Could not copy. Copy the address from your browser’s address bar instead.'}
      </p>
    </div>
  )
}

export function Assumptions({ children, title = 'What this assumes' }: { children: ReactNode; title?: string }) {
  return (
    <section className={s.assume} aria-label={title}>
      <h2 className={s.assumeTitle}>{title}</h2>
      <ul>{children}</ul>
    </section>
  )
}

/** The answer: one big figure that rolls to each new value, and a bar that re-divides itself. */
export function Key({ label, value, paise, sub, parts }: { label: string; value: number | null; paise?: boolean; sub: string; parts?: { label: string; v: number }[] }) {
  const cents = value === null ? 0 : Math.round(value * 100)
  const whole = paise ? Math.floor(cents / 100) : Math.round(value ?? 0)
  return (
    <div className={s.key} style={{ '--u': odoUnits(whole, '₹') + (paise ? 0.85 : 0) } as CSSProperties}>
      <p className={s.keyLabel}>{label}</p>
      <p className={s.keyFig}>
        <span className="sr" aria-live="polite">
          {value === null ? 'No figure yet' : inr(value, paise ? 2 : 0)}
        </span>
        {value === null ? (
          <span aria-hidden="true">₹ —</span>
        ) : (
          <>
            <Odometer value={whole} prefix="₹" />
            {paise && (
              <span className={s.keyPaise} aria-hidden="true">
                .{String(cents % 100).padStart(2, '0')}
              </span>
            )}
          </>
        )}
      </p>
      {parts && value !== null && (
        <>
          <div className={s.split} aria-hidden="true">
            {parts.map((x, i) => (
              <i key={i} style={{ flexGrow: Math.max(x.v, 0.0001) }} />
            ))}
          </div>
          <p className={s.splitKey}>
            {parts.map((x) => (
              <span key={x.label}>
                {x.label} {inr(x.v)}
              </span>
            ))}
          </p>
        </>
      )}
      <p className={s.keySub}>{sub}</p>
    </div>
  )
}
