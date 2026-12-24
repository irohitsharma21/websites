'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import images from '@/content/images.json'
import { BAKES, CLOSE, OPEN, OVEN_ON, ovenState, type Bake } from '@/content/bakes'
import { fmtClock, fmtSpan, istNow } from '@/lib/time'
import { useClock } from './clock'
import { DayDial } from './Dial'
import s from './hero.module.css'

const IMG = images as unknown as Record<string, ImgEntry>
const PAV = BAKES[0]
const cut = (b: Bake) => `cut/${b.id}`
const NUMERALS = `(function(){try{var d=new Date(Date.now()+19800000),h=d.getUTCHours(),m=d.getUTCMinutes(),p=document.getElementById('pk-clock'),k=h%12||12,s=p.children;s[0].childNodes[0].nodeValue=k;s[0].childNodes[2].nodeValue=(m<10?'0':'')+m;s[1].firstChild.nodeValue=h<12?'am':'pm';p.setAttribute('data-long',k>9?'true':'false')}catch(e){}})()`
const FLAT = new Set(['bun', 'fruit-cake', 'patties'])

interface Copy {
  key: string
  lines: [string, string, string]
  sub: string
  subject: Bake
  tag: string
  warm: boolean
  nextLabel: string
  nextValue: string
  progress: number | null
  togo: string
}

function copyFor(t: number): Copy {
  const o = ovenState(t)
  const bakingLine = o.baking
    ? { nextLabel: 'In the oven now', nextValue: `${o.baking.bake.name} · out at ${fmtClock(o.baking.out)}`, progress: o.progress, togo: `${o.baking.out - t}\u00a0min to go` }
    : null
  if (o.phase === 'asleep')
    return {
      key: 'asleep', lines: ['Oven’s low.', 'Dough’s', 'rising.'], subject: PAV, tag: 'First out · 6:00 am', warm: false,
      sub: `The pehli khep, ladi pav, comes out at 6:00\u00a0am. That is ${fmtSpan(o.until)} from now.`,
      nextLabel: 'Oven is stoked at', nextValue: `${fmtClock(OVEN_ON)} · shutter up ${fmtClock(OPEN)}`, progress: null, togo: '',
    }
  if (o.phase === 'lit')
    return {
      key: 'lit', lines: ['Oven’s hot.', 'First pav', `in ${fmtSpan(o.until)}.`], subject: PAV, tag: o.baking ? 'In the oven now' : `Goes in at ${fmtClock(PAV.outs[0] - PAV.oven)}`, warm: false,
      sub: 'The baker came in at 4:30. The shutter goes up at 7:00 am with pav, milk bread and the first chai.',
      ...(bakingLine ?? { nextLabel: 'Shutter up', nextValue: fmtClock(OPEN), progress: null, togo: '' }),
    }
  if (o.phase === 'closed')
    return {
      key: 'closed', lines: ['Shutter’s', 'down.', 'Back at 7.'], subject: PAV, tag: 'First out · 6:00 am', warm: false,
      sub: `Tomorrow’s pehli khep, ladi pav, comes out at 6:00\u00a0am, ${fmtSpan(o.until)} from now. Pre-orders stay open all night.`,
      nextLabel: 'Oven is stoked at', nextValue: `${fmtClock(OVEN_ON)} · shutter up ${fmtClock(OPEN)}`, progress: null, togo: '',
    }
  const nextLine =
    bakingLine ??
    (o.next
      ? { nextLabel: 'Next out', nextValue: `${o.next.bake.name} at ${fmtClock(o.next.out)}`, progress: null, togo: '' }
      : { nextLabel: 'Shutter down', nextValue: fmtClock(CLOSE), progress: null, togo: '' })
  if (o.last && o.ago <= 60) {
    const b = o.last.bake
    const warm = o.ago <= b.warm
    return {
      key: `out-${o.last.id}`, lines: [b.head, 'came out', o.ago < 1 ? 'just now.' : `${fmtSpan(o.ago)} ago.`], subject: b, warm,
      tag: warm ? 'Still warm' : `Out at ${fmtClock(o.last.out)}`,
      sub:
        o.phase === 'early'
          ? 'The shutter goes up at 7:00 am. Pre-order now and yours is kept aside from this batch.'
          : warm
            ? `Still warm on the counter. ${formatINR(b.price)} for ${b.unit === 'each' ? 'one' : `a ${b.unit}`}.`
            : `On the counter since ${fmtClock(o.last.out)}. ${formatINR(b.price)} for ${b.unit === 'each' ? 'one' : `a ${b.unit}`}.`,
      ...nextLine,
    }
  }
  if (o.next && o.last) {
    const b = o.next.bake
    return {
      key: `next-${o.next.id}`, lines: [b.head, b.many ? 'come out' : 'comes out', `in ${fmtSpan(o.until)}.`], subject: b, warm: false,
      tag: o.baking?.id === o.next.id ? 'In the oven now' : `Goes in at ${fmtClock(o.next.out - b.oven)}`,
      sub: `Last out was ${o.last.bake.name.toLowerCase()} at ${fmtClock(o.last.out)}, and it is still on the counter.`,
      ...nextLine,
    }
  }
  return {
    key: 'last', lines: ['Last batch', 'is out.', 'Open till 9.'], subject: PAV, tag: 'Out at 5:30 pm', warm: false,
    sub: 'Evening pav came out at 5:30 pm. Whatever bread is left at 9 is sliced and baked again as tomorrow’s rusk.',
    ...nextLine,
  }
}

/** "4 h 01 min 37 s", ticking: the wait for tomorrow's first batch. */
function Countdown({ to }: { to: number }) {
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => {
      const n = istNow()
      let secs = (to - n.min) * 60 - n.sec
      if (secs < 0) secs += 86400
      setLeft(secs)
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [to])
  if (left == null) return <span className={s.count}>…</span>
  const h = Math.floor(left / 3600)
  const m = Math.floor((left % 3600) / 60)
  return (
    <span className={s.count}>
      {h > 0 ? `${h} h ` : ''}
      {String(m).padStart(2, '0')} min {String(left % 60).padStart(2, '0')} s
    </span>
  )
}

function Seconds() {
  const [sec, setSec] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setSec(istNow().sec)
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  return <span className={s.count}>{sec == null ? '––' : String(sec).padStart(2, '0')} s</span>
}

export function Hero() {
  const { t, liveMin, ready, live } = useClock()
  const c = copyFor(t)
  const night = t < 360 || t >= CLOSE
  const ovenGlow = night || c.key === 'lit'
  const [clock, half] = fmtClock(t).split('\u00a0')
  const subject = cut(c.subject)

  // The stage keeps the last bake under the new one, so a change of bake is a turn, not a blink.
  const [stack, setStack] = useState<string[]>([])
  useEffect(() => {
    if (!ready) return
    setStack((prev) => (prev.length === 0 ? [subject] : prev[prev.length - 1] === subject ? prev : [prev[prev.length - 1], subject]))
  }, [ready, subject])

  // Fine pointers only: the bake leans toward the cursor and the numerals lean away.
  const hero = useRef<HTMLElement>(null)
  const frame = useRef(0)
  const onPointer = (e: RPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const el = hero.current
    if (!el) return
    const x = e.clientX / window.innerWidth - 0.5
    const y = e.clientY / window.innerHeight - 0.5
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty('--mx', x.toFixed(3))
      el.style.setProperty('--my', y.toFixed(3))
    })
  }

  return (
    <section ref={hero} className={s.hero} data-ready={ready} data-night={night} onPointerMove={onPointer} aria-label="Out of the oven right now">
      <div className={s.stage}>
        <span className={s.glow} data-on={ovenGlow} aria-hidden="true" />
        <p id="pk-clock" className={`${s.clock} display`} data-long={clock.length > 4} aria-hidden="true" suppressHydrationWarning>
          <span className={s.digits} data-live={live} suppressHydrationWarning>
            {clock.split(':')[0]}
            <i>:</i>
            {clock.split(':')[1]}
          </span>
          <span className={s.half} suppressHydrationWarning>
            {half}
          </span>
        </p>
        {/* Writes the India time into the numerals as the HTML arrives, so the largest thing on the screen is painted before the scripts load. */}
        <script dangerouslySetInnerHTML={{ __html: NUMERALS }} />
        <div className={s.subject} data-flat={FLAT.has(c.subject.id)}>
          <div className={s.steam} data-on={c.warm || ovenGlow} data-soft={!c.warm} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className={s.float}>
            {stack.map((k, i) => (
              <Picture
                key={k}
                img={IMG[k]}
                alt={i === stack.length - 1 ? `${c.subject.name} from Pehli Khep` : ''}
                sizes="(min-width: 900px) 48vw, 100vw"
                priority
                placeholder="none"
                className={stack.length > 1 ? (i === 0 ? s.bakeOut : s.bakeIn) : s.bakeFirst}
                imgClassName={s.bakeImg}
                draggable={false}
              />
            ))}
          </div>
        </div>
      </div>

      <div className={s.words}>
        <p className={s.live}>
          <span className={s.lamp} data-on={t >= OVEN_ON && t < 18 * 60} aria-hidden="true" />
          {live ? (
            <>
              <span>Live from Rajpur Road, Dehradun</span>
              <Seconds />
            </>
          ) : (
            <span>
              {t < liveMin ? 'Looking back at' : 'Looking ahead to'} {fmtClock(t)}
            </span>
          )}
        </p>
        <noscript>
          <p className={s.nojs}>
            Pehli Khep bakes in batches from 6:00 am to 5:30 pm and is open from 7:00 am to 9:00 pm. With JavaScript on, this page shows what is out of the oven right now.
          </p>
        </noscript>
        <h1 className={`${s.head} display`}>
          <span className={s.line} key={`${c.key}-0`}>
            <span>{c.lines[0]}</span>
          </span>
          <span className={s.line} key={`${c.key}-1`}>
            <span style={{ animationDelay: '70ms' }}>{c.lines[1]}</span>
          </span>
          <span className={s.line} key={`${c.key}-2`}>
            <span className={s.count} style={{ animationDelay: '140ms' }}>
              {c.lines[2]}
            </span>
          </span>
        </h1>
      </div>

      <div className={s.facts}>
        <p className={s.tag} data-warm={c.warm}>
          {c.tag}
          <span>
            {formatINR(c.subject.price)} {c.subject.unit === 'each' ? 'each' : `a ${c.subject.unit}`}
          </span>
        </p>
        {night && live ? (
          <p className={s.next}>
            <span className={s.nextLabel}>First batch in</span>
            <Countdown to={6 * 60} />
          </p>
        ) : (
          <p className={s.next}>
            <span className={s.nextLabel}>{c.nextLabel}</span>
            <span className={s.nextValue}>{c.nextValue}</span>
          </p>
        )}
        <p className={s.bake} data-off={c.progress == null}>
          <span className={s.bar} aria-hidden="true">
            <i style={{ transform: `scaleX(${Math.max(0.03, c.progress ?? 0)})` }} />
          </span>
          <span>{c.togo}</span>
        </p>
        <p className={s.sub}>{c.sub}</p>
        <div className={s.actions}>
          <Link className="btn" href="/pre-order/">
            {t >= CLOSE ? 'Book tomorrow’s first batch' : night ? 'Book the first batch' : 'Pre-order for pickup'}
          </Link>
        </div>
      </div>

      <DayDial />
    </section>
  )
}
