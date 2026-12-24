'use client'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { formatINR } from '@rohit/kit/inr'
import styles from './DateRange.module.css'
import { pricing, type Room } from '../../content/stay'
import {
  WEEKDAYS, addDays, addMonthsISO, compareMonth, diffNights, formatDate, formatDay, formatLong, formatSpoken, monthGrid, monthLabel,
  shiftMonth, weekday, yearMonthOf, type ISODate, type YearMonth,
} from '../../lib/dates'
import { firstSoldOut, isSoldOut, isWeekendNight, nightRate, seasonFor } from '../../lib/pricing'

interface Props {
  room: Room
  today: ISODate
  checkIn: ISODate | ''
  checkOut: ISODate | ''
  onChange: (checkIn: ISODate | '', checkOut: ISODate | '') => void
  /** A message from the page, e.g. after a room change cleared the dates. */
  notice?: string | null
  /** Set when the visitor tried to send the form without dates. */
  invalid?: boolean
}

/** Always six rows, so the calendar keeps its height from month to month. */
function sixWeeks(ym: YearMonth): (ISODate | null)[][] {
  const weeks = monthGrid(ym)
  while (weeks.length < 6) weeks.push([null, null, null, null, null, null, null])
  return weeks
}

const compactRate = (n: number) => `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d={dir === 'left' ? 'M11 3.5 5.5 9l5.5 5.5' : 'M7 3.5 12.5 9 7 14.5'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function DateRange({ room, today, checkIn, checkOut, onChange, notice, invalid }: Props) {
  const uid = useId()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const wantFocus = useRef(false)
  const maxDate = useMemo(() => addDays(today, pricing.windowDays), [today])
  const minMonth = useMemo(() => yearMonthOf(today), [today])
  const maxMonth = useMemo(() => yearMonthOf(maxDate), [maxDate])

  const [months, setMonths] = useState(1)
  const [view, setView] = useState<YearMonth>(() => yearMonthOf(checkIn || today))
  const [focusDate, setFocusDate] = useState<ISODate>(checkIn || today)
  const [hover, setHover] = useState<ISODate | null>(null)
  const [focusInside, setFocusInside] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 700px)')
    const apply = () => setMonths(mq.matches ? 2 : 1)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  // When dates arrive from outside (query string, room change), show them.
  const lastIn = useRef(checkIn)
  useEffect(() => {
    if (checkIn && checkIn !== lastIn.current) {
      const ym = yearMonthOf(checkIn)
      setView((v) => (compareMonth(ym, v) < 0 || compareMonth(ym, shiftMonth(v, months - 1)) > 0 ? ym : v))
      setFocusDate(checkIn)
    }
    lastIn.current = checkIn
  }, [checkIn, months])

  // Keep the last visible month inside the booking window.
  useEffect(() => {
    setView((v) => {
      const lastFirst = shiftMonth(maxMonth, -(months - 1))
      if (compareMonth(v, lastFirst) > 0 && compareMonth(lastFirst, minMonth) >= 0) return lastFirst
      return v
    })
  }, [months, maxMonth, minMonth])

  useEffect(() => {
    if (!wantFocus.current) return
    wantFocus.current = false
    rootRef.current?.querySelector<HTMLButtonElement>(`button[data-date="${focusDate}"]`)?.focus()
  }, [focusDate, view])

  const picking = Boolean(checkIn) && !checkOut
  /** While choosing a check-out: the last day the stay may end. */
  const maxOut = useMemo(() => {
    if (!checkIn) return ''
    let limit = addDays(checkIn, pricing.maxNights)
    if (limit > maxDate) limit = maxDate
    const blocked = firstSoldOut(room.id, checkIn, limit)
    return blocked ?? limit
  }, [checkIn, maxDate, room.id])

  const ensureVisible = useCallback(
    (date: ISODate) => {
      const ym = yearMonthOf(date)
      setView((v) => {
        if (compareMonth(ym, v) < 0) return ym
        if (compareMonth(ym, shiftMonth(v, months - 1)) > 0) return shiftMonth(ym, -(months - 1))
        return v
      })
    },
    [months],
  )

  const pick = useCallback(
    (d: ISODate) => {
      if (d < today || d > maxDate) {
        setMessage(`Bookings are open from today until ${formatDate(maxDate)}.`)
        return
      }
      const finishing = Boolean(checkIn) && !checkOut && d > checkIn
      if (!finishing) {
        if (d === checkIn && !checkOut) return
        if (isSoldOut(room.id, d)) {
          setMessage(`The ${room.name} is sold out on ${formatLong(d)}. Choose another night to arrive.`)
          return
        }
        if (d >= maxDate) {
          setMessage(`${formatLong(d)} is the last day of our booking window, so a stay cannot start on it.`)
          return
        }
        setMessage(null)
        onChange(d, '')
        return
      }
      const nights = diffNights(checkIn, d)
      if (nights > pricing.maxNights) {
        setMessage(`Online bookings are for up to ${pricing.maxNights} nights. For a longer stay, please call us.`)
        return
      }
      const blocked = firstSoldOut(room.id, checkIn, d)
      if (blocked) {
        setMessage(`The ${room.name} is sold out on the night of ${formatLong(blocked)}, so this stay cannot run past it. Leave on or before that day, or choose new dates.`)
        return
      }
      setMessage(null)
      onChange(checkIn, d)
    },
    [checkIn, checkOut, maxDate, onChange, room.id, room.name, today],
  )

  const moveFocus = useCallback(
    (next: ISODate) => {
      const clamped = next < today ? today : next > maxDate ? maxDate : next
      wantFocus.current = true
      ensureVisible(clamped)
      setFocusDate(clamped)
    },
    [ensureVisible, maxDate, today],
  )

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, d: ISODate) => {
      const dow = (weekday(d) + 6) % 7 // Monday = 0
      let next: ISODate | null = null
      switch (e.key) {
        case 'ArrowLeft': next = addDays(d, -1); break
        case 'ArrowRight': next = addDays(d, 1); break
        case 'ArrowUp': next = addDays(d, -7); break
        case 'ArrowDown': next = addDays(d, 7); break
        case 'Home': next = addDays(d, -dow); break
        case 'End': next = addDays(d, 6 - dow); break
        case 'PageUp': next = addMonthsISO(d, e.shiftKey ? -12 : -1); break
        case 'PageDown': next = addMonthsISO(d, e.shiftKey ? 12 : 1); break
        case 'Escape':
          if (checkIn && !checkOut) {
            e.preventDefault()
            onChange('', '')
            setMessage('Dates cleared.')
          }
          return
        default:
          return
      }
      e.preventDefault()
      moveFocus(next)
    },
    [checkIn, checkOut, moveFocus, onChange],
  )

  const page = useCallback(
    (n: number) => {
      const next = shiftMonth(view, n)
      if (compareMonth(next, minMonth) < 0 || compareMonth(shiftMonth(next, months - 1), maxMonth) > 0) return
      setView(next)
      setFocusDate((f) => {
        const moved = addMonthsISO(f, n)
        return moved < today ? today : moved > maxDate ? maxDate : moved
      })
    },
    [maxDate, maxMonth, minMonth, months, today, view],
  )

  const visible = useMemo(() => Array.from({ length: months }, (_, i) => shiftMonth(view, i)), [view, months])
  const canPrev = compareMonth(view, minMonth) > 0
  const canNext = compareMonth(shiftMonth(view, months - 1), maxMonth) < 0

  // The one cell that takes Tab focus must be on screen.
  const tabDate = useMemo(() => {
    const first = visible[0]!
    const last = visible[visible.length - 1]!
    const ym = yearMonthOf(focusDate)
    if (compareMonth(ym, first) >= 0 && compareMonth(ym, last) <= 0) return focusDate
    const firstDay = `${first.year}-${String(first.month + 1).padStart(2, '0')}-01`
    return firstDay < today ? today : firstDay
  }, [focusDate, today, visible])

  const previewEnd = picking ? (hover ?? (focusInside ? focusDate : null)) : null
  const bandEnd = checkOut || (previewEnd && previewEnd > checkIn && previewEnd <= maxOut ? previewEnd : '')

  const status = !checkIn
    ? 'Choose the night you arrive.'
    : !checkOut
      ? `Arriving ${formatDay(checkIn)}. Now choose the day you leave.`
      : `${diffNights(checkIn, checkOut)} ${diffNights(checkIn, checkOut) === 1 ? 'night' : 'nights'}, ${formatDay(checkIn)} to ${formatLong(checkOut).replace(',', '')}`

  const shown = message ?? notice ?? null

  return (
    <div className={styles.root} ref={rootRef} data-invalid={invalid && !checkOut ? '' : undefined}>
      <div className={styles.bar}>
        <button type="button" className={styles.nav} onClick={() => page(-1)} aria-disabled={!canPrev} aria-label="Earlier months" data-off={!canPrev ? '' : undefined}>
          <Chevron dir="left" />
        </button>
        <p className={styles.status} aria-live="polite">{status}</p>
        <button type="button" className={styles.nav} onClick={() => page(1)} aria-disabled={!canNext} aria-label="Later months" data-off={!canNext ? '' : undefined}>
          <Chevron dir="right" />
        </button>
      </div>

      <div
        className={styles.months}
        data-months={months}
        onMouseLeave={() => setHover(null)}
        onFocus={() => setFocusInside(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false)
        }}
      >
        {visible.map((ym) => {
          const labelId = `${uid}-m-${ym.year}-${ym.month}`
          return (
            <div className={styles.month} key={labelId}>
              <h3 className={styles.monthName} id={labelId}>{monthLabel(ym)}</h3>
              <table className={styles.grid} role="grid" aria-labelledby={labelId}>
                <thead>
                  <tr>
                    {WEEKDAYS.map((w) => (
                      <th key={w.long} scope="col" abbr={w.long}>{w.short}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sixWeeks(ym).map((week, wi) => (
                    <tr key={wi}>
                      {week.map((d, di) => {
                        if (!d) return <td key={di} className={styles.pad} />
                        const outside = d < today || d > maxDate
                        const sold = !outside && isSoldOut(room.id, d)
                        const weekend = isWeekendNight(d)
                        const season = seasonFor(d)
                        const isIn = d === checkIn
                        const isOut = d === checkOut
                        const inBand = Boolean(checkIn && bandEnd && d > checkIn && d < bandEnd)
                        const isPreviewEnd = !checkOut && bandEnd === d
                        // While finishing a range, a sold-out day can still be the morning you leave.
                        const okAsOut = picking && d > checkIn && d <= maxOut
                        const beyond = picking && d > maxOut && !outside
                        const blocked = outside || beyond || (sold && !okAsOut)
                        const rate = nightRate(room, d)
                        const bits = [formatSpoken(d)]
                        if (outside) bits.push('not open for booking')
                        else if (sold) bits.push(okAsOut ? 'sold out that night, but you can leave this morning' : 'sold out')
                        else {
                          bits.push(`${formatINR(rate)} a night`)
                          if (weekend) bits.push('weekend rate')
                          if (season.id !== 'regular') bits.push(season.label.toLowerCase())
                        }
                        if (isIn) bits.push('your check-in')
                        if (isOut) bits.push('your check-out')
                        if (inBand && checkOut) bits.push('in your stay')
                        if (beyond) bits.push('too far from your check-in')
                        const cls = [styles.cell]
                        if (inBand) cls.push(styles.band)
                        if (isIn && bandEnd) cls.push(styles.bandStart)
                        if ((isOut || isPreviewEnd) && checkIn) cls.push(styles.bandEnd)
                        if (!checkOut && bandEnd) cls.push(styles.preview)
                        return (
                          <td key={di} role="gridcell" className={cls.join(' ')} aria-selected={isIn || isOut || (inBand && Boolean(checkOut)) ? true : undefined}>
                            <button
                              type="button"
                              className={styles.day}
                              data-date={d}
                              data-end={isIn || isOut ? '' : undefined}
                              data-ghost={isPreviewEnd ? '' : undefined}
                              data-sold={sold ? '' : undefined}
                              data-outside={outside ? '' : undefined}
                              data-blocked={blocked ? '' : undefined}
                              data-today={d === today ? '' : undefined}
                              tabIndex={d === tabDate ? 0 : -1}
                              aria-disabled={blocked || undefined}
                              onClick={() => {
                                setFocusDate(d)
                                pick(d)
                              }}
                              onFocus={() => setFocusDate(d)}
                              onMouseEnter={() => setHover(d)}
                              onKeyDown={(e) => onKeyDown(e, d)}
                            >
                              <span className="vh">{bits.join(', ')}</span>
                              <span className={styles.marks} aria-hidden="true">
                                {!outside && !sold && weekend ? <i className={styles.wk} /> : null}
                                {!outside && !sold && season.id === 'peak' ? <i className={styles.pk} /> : null}
                              </span>
                              <span className={`${styles.n} num`} aria-hidden="true">{Number(d.slice(8))}</span>
                              <span className={`${styles.r} num`} aria-hidden="true">{outside ? '' : sold ? 'full' : compactRate(rate)}</span>
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        })}
      </div>

      <div className={styles.foot}>
        <ul className={styles.legend}>
          <li><i className={styles.wk} aria-hidden="true" /> Friday and Saturday nights: weekend rate</li>
          <li><i className={styles.pk} aria-hidden="true" /> Peak season ({pricing.seasons[0]?.note})</li>
          <li><s className="num" aria-hidden="true">12</s> Sold out for this room</li>
          <li><span className={`${styles.kEx} num`} aria-hidden="true">8.9k</span> The night&rsquo;s tariff in thousands of rupees, before tax</li>
        </ul>
        {checkIn ? (
          <button
            type="button"
            className={styles.clear}
            onClick={() => {
              onChange('', '')
              setMessage(null)
            }}
          >
            Clear dates
          </button>
        ) : null}
      </div>

      <p className={styles.message} role="alert" data-show={shown ? '' : undefined}>
        {shown}
      </p>
    </div>
  )
}
