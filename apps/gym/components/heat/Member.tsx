'use client'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { conceptLink } from '@rohit/kit/concept'
import { DAY_NAMES, classes, clock, coachName, gym, nowParts } from '@/content/gym'
import type { ThermalHandle } from '@/lib/heat/thermal'
import { WEEK_LIMIT, bigTime, canBook, dayAt, endOf, fillOf, heatColor, icsFor, phaseOf, platesFor, slotOf, slotsOn, startOf, usedInWeek, waitText, type Lift, type Slot } from '@/lib/heat/club'
import { SLUG } from '@/site'
import DayStrip from './DayStrip'
import HeatBar from './HeatBar'
import * as I from './Icons'
import Install from './Install'
import Thermal from './Thermal'
import { firstDay, type Club } from './useClub'
import s from './Member.module.css'

type Tab = 'book' | 'mine' | 'lift'
const first = (id: Parameters<typeof coachName>[0]) => coachName(id).split(' ')[0]
const dayName = (d: Date, now: Date) => {
  const n = Math.round((d.getTime() - dayAt(now, 0).getTime()) / 864e5)
  return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : DAY_NAMES[nowParts(d).day]
}
const placesText = (free: number) => (free === 0 ? 'Full' : free === 1 ? 'Last place' : `${free} places left`)

export default function Member({ club, onFocus, onDay }: { club: Club; onFocus?: (key: string) => void; onDay?: (d: number) => void }) {
  const { st, act, now } = club
  const [tab, setTab] = useState<Tab>('book')
  const [day, setDayRaw] = useState<number | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [bloom, setBloom] = useState<{ x: number; y: number; n: number } | null>(null)
  const [say, setSay] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const thermal = useRef<ThermalHandle | null>(null)
  const from = useRef<HTMLElement | null>(null)
  const prev = useRef<Record<string, 'in' | 'wait'> | null>(null)

  const shownDay = day ?? (now ? firstDay(now) : 0)
  const setDay = (d: number) => {
    setDayRaw(d)
    onDay?.(d)
  }
  const go = (t: Tab) => {
    setTab(t)
    setOpen(null)
    scroll.current?.scrollTo({ top: 0 })
  }

  // what can still be booked comes first; finished classes go to the end
  const list = useMemo(() => {
    const all = now ? slotsOn(dayAt(now, shownDay)) : []
    return now ? [...all.filter((x) => phaseOf(x, now) !== 'over'), ...all.filter((x) => phaseOf(x, now) === 'over')] : all
  }, [now, shownDay])
  const nextUp = useMemo(() => {
    if (!now) return null
    const all = Array.from({ length: 7 }, (_, i) => slotsOn(dayAt(now, i))).flat().filter((x) => phaseOf(x, now) === 'open')
    return all.find((x) => st.mine[x.key] === 'in') ?? all[0] ?? null
  }, [now, st.mine])
  const dayHeat = list.length ? list.reduce((n, x) => n + fillOf(x, st).heat, 0) / list.length : 0
  const used = now ? Object.entries(st.mine).filter(([k, v]) => v === 'in' && phaseOf(slotOf(k)!, now) !== 'over').length : 0

  // when the desk frees a place, the waiting list moves and the member hears about it
  useEffect(() => {
    if (!now) return
    const was = prev.current
    prev.current = st.mine
    if (!was) return
    for (const [k, v] of Object.entries(st.mine)) {
      if (was[k] === 'wait' && v === 'in') {
        const x = slotOf(k)
        if (x) setSay(`A place came free. You are in ${classes[x.s.cls].name}, ${dayName(x.date, now)} ${clock(x.s.start)}.`)
        setBloom({ x: 50, y: 40, n: Date.now() })
      }
    }
  }, [st.mine, now])

  useEffect(() => {
    if (!say) return
    const id = window.setTimeout(() => setSay(''), 5200)
    return () => window.clearTimeout(id)
  }, [say])

  const show = (key: string, el: HTMLElement) => {
    from.current = el
    setOpen(key)
    onFocus?.(key)
  }
  const close = useCallback(() => {
    setOpen(null)
    window.setTimeout(() => from.current?.focus({ preventScroll: true }), 30)
  }, [])

  const book = (x: Slot, e: MouseEvent<HTMLButtonElement>) => {
    const r = root.current!.getBoundingClientRect()
    const b = e.currentTarget.getBoundingClientRect()
    const willWait = fillOf(x, st).full
    act({ do: 'book', key: x.key })
    onFocus?.(x.key)
    if (willWait) setSay('You are on the waiting list. If a place comes free, it is yours.')
    else {
      setBloom({ x: ((b.left + b.width / 2 - r.left) / r.width) * 100, y: ((b.top + b.height / 2 - r.top) / r.height) * 100, n: Date.now() })
      thermal.current?.touch(0.5, 0.5, 1)
      navigator.vibrate?.([18, 40, 30])
    }
  }

  const sheet = open && now ? slotOf(open) : null
  return (
    <div className={s.app} ref={root}>
      <div className={s.scroll} ref={scroll} inert={!!sheet} data-tab={tab}>
        {tab === 'book' && (
          <>
            <header className={s.hero}>
              <Thermal
                heat={now ? 0.12 + dayHeat * 0.45 + used * 0.14 : 0.2}
                handle={thermal}
                place={(w, h) => ({ at: [0.5, 0.385], scale: Math.min(0.32, (w / h) * 0.42) })}
                className={s.cam}
              />
              <div className={s.top}>
                <p className={s.mark}>BHAAR</p>
                <Link href="/app/desk/" className={s.toDesk}>
                  <I.Desk /> Front desk
                </Link>
              </div>
              <div className={s.next}>
                {nextUp && now ? (
                  <button type="button" className={s.nextBtn} onClick={(e) => show(nextUp.key, e.currentTarget)}>
                    <span className={s.nextTop}>{st.mine[nextUp.key] === 'in' ? 'You train' : 'Next class'} {waitText(nextUp, now)}</span>
                    <span className={s.nextTime}>
                      {bigTime(nextUp.s.start)[0]}
                      <small>{bigTime(nextUp.s.start)[1]}</small>
                    </span>
                    <span className={s.nextName}>{classes[nextUp.s.cls].name}</span>
                  </button>
                ) : (
                  <div className={s.nextBtn}>
                    <span className={s.nextTop}>Next class</span>
                    <span className={s.nextTime}>-:--</span>
                    <span className={s.nextName}>Reading the clock…</span>
                  </div>
                )}
              </div>
            </header>
            <section className={s.body} aria-label="Classes">
              {!now && <div className={s.hold} />}
              {now && (
                <>
                  <DayStrip now={now} st={st} day={shownDay} onDay={setDay} />
                  <h2 className={s.h}>{dayName(dayAt(now, shownDay), now)}</h2>
                  <ul className={s.list}>
                    {list.map((x) => (
                      <Row key={x.key} x={x} club={club} now={now} onOpen={show} />
                    ))}
                  </ul>
                </>
              )}
              <Small />
            </section>
          </>
        )}
        {tab === 'mine' && now && <Mine club={club} now={now} onOpen={show} onBook={() => go('book')} />}
        {tab === 'lift' && <Lifts club={club} />}
      </div>

      <nav className={s.tabs} aria-label="App" inert={!!sheet}>
        {([['book', 'Book', <I.Book key="b" />], ['mine', 'My week', <I.Week key="w" />], ['lift', 'Lifts', <I.Lift key="l" />]] as const).map(([id, label, icon]) => (
          <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
            {icon}
            <span>{label}</span>
            {id === 'mine' && used > 0 && <b className={s.badge}>{used}<span className="sr"> booked</span></b>}
          </button>
        ))}
      </nav>

      {sheet && now && <Sheet key={sheet.key} x={sheet} club={club} now={now} onBook={book} onClose={close} />}
      {bloom && <span key={bloom.n} className={s.bloom} style={{ '--x': `${bloom.x}%`, '--y': `${bloom.y}%` } as CSSProperties} onAnimationEnd={() => setBloom(null)} aria-hidden="true" />}
      <p className={s.say} role="status" data-on={say ? '' : undefined}>{say}</p>
    </div>
  )
}

function Row({ x, club, now, onOpen }: { x: Slot; club: Club; now: Date; onOpen: (k: string, el: HTMLElement) => void }) {
  const f = fillOf(x, club.st)
  const ph = phaseOf(x, now)
  const [t, ap] = bigTime(x.s.start)
  const state = ph === 'over' ? 'Finished' : f.me === 'in' ? 'You are in' : f.me === 'wait' ? 'Waiting list' : ph === 'on' ? 'On now' : placesText(f.free)
  return (
    <li>
      <button type="button" className={s.row} data-me={f.me} data-over={ph === 'over' || undefined} onClick={(e) => onOpen(x.key, e.currentTarget)}>
        <span className={s.time}>
          {t}
          <small>{ap}</small>
        </span>
        <span className={s.what}>
          <b>{classes[x.s.cls].name}</b>
          <span>{first(x.s.coach)} · {x.s.mins} min</span>
        </span>
        <span className={s.state}>{state}</span>
        <span className={s.rowBar}>
          <HeatBar spots={x.s.spots} taken={f.taken} mine={f.me === 'in'} />
        </span>
      </button>
    </li>
  )
}

function Sheet({ x, club, now, onBook, onClose }: { x: Slot; club: Club; now: Date; onBook: (x: Slot, e: MouseEvent<HTMLButtonElement>) => void; onClose: () => void }) {
  const { st, act } = club
  const f = fillOf(x, st)
  const c = classes[x.s.cls]
  const ph = phaseOf(x, now)
  const no = canBook(x, st, now)
  const box = useRef<HTMLDivElement>(null)
  const here = (st.here[x.key] ?? []).includes(-1)
  useEffect(() => {
    box.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !box.current) return
      const f = [...box.current.querySelectorAll<HTMLElement>('button, a[href]')]
      const at = document.activeElement
      if (e.shiftKey && (at === f[0] || at === box.current)) {
        e.preventDefault()
        f[f.length - 1]?.focus()
      } else if (!e.shiftKey && at === f[f.length - 1]) {
        e.preventDefault()
        f[0]?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])
  const save = () => {
    const url = URL.createObjectURL(new Blob([icsFor(x, `${c.name} at Bhaar`, gym.address)], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'bhaar-class.ics'
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
  }
  const [t, ap] = bigTime(x.s.start)
  return (
    <>
      <button type="button" className={s.scrim} onClick={onClose} aria-label="Close" tabIndex={-1} />
      <div className={s.sheet} role="dialog" aria-modal="true" aria-labelledby="sheet-h" tabIndex={-1} ref={box} data-me={f.me}>
        <div className={s.sheetTop}>
          <p>{dayName(x.date, now)}, {x.date.getDate()} {x.date.toLocaleString('en-IN', { month: 'long' })}</p>
          <button type="button" className={s.x} onClick={onClose} aria-label="Close"><I.Close /></button>
        </div>
        <h2 id="sheet-h" className={s.sheetH}>{f.me === 'in' ? (here ? 'You are here.' : 'You are in.') : c.name}</h2>
        <p className={s.sheetTime}>
          <b>{t}</b> {ap} <span>to {clock(x.s.start + x.s.mins)}{f.me === 'in' ? `, ${c.name}` : ''}</span>
        </p>
        <div className={s.sheetBar}>
          <HeatBar big spots={x.s.spots} taken={f.taken} mine={f.me === 'in'} />
          <p>
            <b>{f.taken}</b> of {x.s.spots} on the bar{f.me === 'in' ? '. The white-hot one is yours.' : f.full ? '. It is full.' : `. ${placesText(f.free)}.`}
          </p>
        </div>
        <p className={s.blurb}>{f.me === 'in' ? `With ${coachName(x.s.coach)}. Give your name at the front desk when you arrive.` : c.blurb}</p>
        {f.me !== 'in' && <p className={s.facts}>{coachName(x.s.coach)} · {c.level} · {x.s.mins} minutes</p>}
        <div className={s.acts}>
          {f.me === 'in' ? (
            ph === 'open' ? (
              <>
                <button type="button" className={s.main} onClick={save}>Add to my calendar</button>
                <button type="button" className={s.second} onClick={() => act({ do: 'leave', key: x.key })}>Give up my place</button>
              </>
            ) : (
              <button type="button" className={s.main} onClick={onClose}>Done</button>
            )
          ) : f.me === 'wait' ? (
            <>
              <p className={s.note}>You are on the waiting list. If someone drops out, you move up by yourself.</p>
              <button type="button" className={s.second} onClick={() => act({ do: 'leave', key: x.key })}>Leave the waiting list</button>
            </>
          ) : no === 'started' ? (
            <p className={s.note}>{ph === 'on' ? `This class has started. It ends at ${clock(nowParts(endOf(x)).mins)}.` : 'This class is finished.'}</p>
          ) : no === 'limit' ? (
            <>
              <p className={s.note}>You have your {WEEK_LIMIT} classes for that week. Give one up, or switch to Unlimited.</p>
              <button type="button" className={s.main} onClick={() => act({ do: 'plan', plan: 'unlimited' })}>Try Unlimited in this demo</button>
            </>
          ) : no === 'clash' ? (
            <p className={s.note}>You already have a class at this time.</p>
          ) : (
            <button type="button" className={s.main} onClick={(e) => onBook(x, e)}>{f.full ? 'Join the waiting list' : 'Put me on the bar'}</button>
          )}
        </div>
      </div>
    </>
  )
}

function Mine({ club, now, onOpen, onBook }: { club: Club; now: Date; onOpen: (k: string, el: HTMLElement) => void; onBook: () => void }) {
  const { st, act } = club
  const later = dayAt(now, 7)
  const weeks = [{ n: usedInWeek(st, now), when: 'this week' }, { n: usedInWeek(st, later), when: 'next week' }].filter((w, i) => i === 0 || w.n > 0)
  const mine = Object.keys(st.mine).map(slotOf).filter((x): x is Slot => !!x && phaseOf(x, now) !== 'over').sort((a, b) => startOf(a).getTime() - startOf(b).getTime())
  const limit = st.plan === 'coached' ? WEEK_LIMIT : null
  return (
    <section className={s.page}>
      <h2 className={s.pageH}>My week</h2>
      <div className={s.gauges}>
        {weeks.map((w) => (
          <div key={w.when} className={s.gauge} style={{ '--v': Math.min(1, w.n / 3) } as CSSProperties}>
            <p>
              <b>{w.n}</b>
              <span>{limit ? `of ${limit} classes` : w.n === 1 ? 'class' : 'classes'}<br />{w.when}</span>
            </p>
          </div>
        ))}
      </div>
      {mine.length ? (
        <ul className={s.list}>
          {mine.map((x) => {
            const [t, ap] = bigTime(x.s.start)
            const here = (st.here[x.key] ?? []).includes(-1)
            return (
              <li key={x.key}>
                <button type="button" className={s.row} data-me={st.mine[x.key]} onClick={(e) => onOpen(x.key, e.currentTarget)}>
                  <span className={s.time}>{t}<small>{ap}</small></span>
                  <span className={s.what}>
                    <b>{classes[x.s.cls].name}</b>
                    <span>{dayName(x.date, now)} with {first(x.s.coach)}</span>
                  </span>
                  <span className={s.state}>{here ? 'Checked in' : st.mine[x.key] === 'wait' ? 'Waiting list' : waitText(x, now)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className={s.none}>
          <p>Nothing booked. The week is cold.</p>
          <button type="button" className={s.main} onClick={onBook}>Find a class</button>
        </div>
      )}
      <h3 className={s.h3}>Your plan</h3>
      <div className={s.seg} role="group" aria-label="Plan">
        {(['coached', 'unlimited'] as const).map((p) => (
          <button key={p} type="button" aria-pressed={st.plan === p} onClick={() => act({ do: 'plan', plan: p })}>{p === 'coached' ? 'Coached 3' : 'Unlimited'}</button>
        ))}
      </div>
      <label className={s.name}>
        <span>Name for the front desk</span>
        <input value={st.name} onChange={(e) => act({ do: 'name', name: e.target.value })} placeholder="Any name will do" autoComplete="off" maxLength={24} />
      </label>
      <Install />
      <button type="button" className={s.second} onClick={() => act({ do: 'reset' })}>Start the demo again</button>
      <Small />
    </section>
  )
}

const LIFTS: Lift[] = ['Squat', 'Bench', 'Deadlift']
function Lifts({ club }: { club: Club }) {
  const { st, act } = club
  const [lift, setLift] = useState<Lift>('Squat')
  const [kg, setKg] = useState(60)
  const [reps, setReps] = useState(5)
  const plates = platesFor(kg)
  const past = st.sets.filter((x) => x.lift === lift)
  const best = past.reduce((n, x) => Math.max(n, x.kg), 0)
  const pick = (l: Lift) => {
    setLift(l)
    const last = st.sets.find((x) => x.lift === l)
    if (last) {
      setKg(last.kg)
      setReps(last.reps)
    }
  }
  const step = (d: number) => setKg((v) => Math.max(20, Math.min(300, v + d)))
  return (
    <section className={s.page}>
      <h2 className="sr">Lifts</h2>
      <div className={s.seg} role="group" aria-label="Lift">
        {LIFTS.map((l) => (
          <button key={l} type="button" aria-pressed={lift === l} onClick={() => pick(l)}>{l}</button>
        ))}
      </div>
      <p className={s.kg} data-long={String(kg).length > 3 || undefined} style={{ color: heatColor(0.34 + (kg - 20) / 200) }} aria-live="polite">
        {kg % 1 ? kg.toFixed(1) : kg}
        <small>kg</small>
      </p>
      <div className={s.loaded} aria-hidden="true">
        {(['l', 'r'] as const).map((side) => (
          <span key={side} data-side={side}>
            {(side === 'l' ? [...plates].reverse() : plates).map((p, i) => (
              <i key={`${side}${i}${p}`} data-p={p} />
            ))}
          </span>
        ))}
      </div>
      <p className={s.sideText}>{plates.length ? `${plates.join(' + ')} on each side` : 'Just the bar'}</p>
      <div className={s.stepper}>
        <button type="button" onClick={() => step(-2.5)} aria-label="2.5 kg less">−</button>
        <input type="range" min={20} max={300} step={2.5} value={kg} onChange={(e) => setKg(Number(e.target.value))} aria-label="Weight in kilograms" />
        <button type="button" onClick={() => step(2.5)} aria-label="2.5 kg more">+</button>
      </div>
      <div className={s.reps}>
        <span>Reps</span>
        <button type="button" onClick={() => setReps((r) => Math.max(1, r - 1))} aria-label="One rep less">−</button>
        <b aria-live="polite">{reps}</b>
        <button type="button" onClick={() => setReps((r) => Math.min(30, r + 1))} aria-label="One rep more">+</button>
      </div>
      <button type="button" className={s.main} onClick={() => act({ do: 'set', set: { lift, kg, reps, at: Date.now() } })}>Save this set</button>
      {past.length > 0 && (
        <>
          <h3 className={s.h3}>{lift}: best {best} kg</h3>
          <ul className={s.sets}>
            {past.slice(0, 8).map((x) => (
              <li key={x.at} data-best={x.kg === best || undefined}>
                <b>{x.kg} kg</b>
                <span>{x.reps} {x.reps === 1 ? 'rep' : 'reps'}</span>
                <time>{new Date(x.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</time>
                <button type="button" onClick={() => act({ do: 'unset', at: x.at })} aria-label={`Remove ${x.kg} kg for ${x.reps}`}><I.Close /></button>
              </li>
            ))}
          </ul>
        </>
      )}
      <Small />
    </section>
  )
}

function Small() {
  const c = conceptLink(SLUG)
  return (
    <p className={s.small}>
      A demo app for a gym that does not exist. What you do here stays on this device. <a href={c.href} title={c.title}>{c.label}</a>
    </p>
  )
}
