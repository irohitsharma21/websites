'use client'
// The home page is one pinned poster. A fixed, transparent canvas holds the ring above everything; the giant
// words sit behind it. Camera, stone, metal and the colour of the whole screen are pure functions of scroll.
import Link from 'next/link'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { useQuality, webglInfo } from '@rohit/kit/quality'
import { usePrefersReducedMotion } from '@rohit/kit/reduced-motion'
import { Configurator, Panel, PriceBar } from '@/components/make/Configurator'
import images from '@/content/images.json'
import { DEFAULT_DESIGN, metalById, stoneById, type CutId, type Design, type MetalId, type StoneId } from '@/lib/design'
import { poseAt, storyPoses } from '@/lib/poses'
import type { RingClient } from '@/lib/ring/client'
import { getDesign, subscribeDesign } from '@/lib/store'
import css from './Poster.module.css'

const heroImg = (images as unknown as Record<string, ImgEntry>)['ring/hero']
const SAMPLE = 'For Meera · 2027'

const STONES: { id: StoneId; cut: CutId; word: string; w: number; bg: string; line: string }[] = [
  { id: 'diamond', cut: 'round', word: 'DIAMOND', w: 4.9, bg: '#0a1026', line: 'Natural, G colour, VS clarity. Round brilliant.' },
  { id: 'ruby', cut: 'round', word: 'RUBY', w: 2.72, bg: '#3a0711', line: 'Pigeon-blood red, eye clean. Round brilliant.' },
  { id: 'emerald', cut: 'oval', word: 'EMERALD', w: 4.83, bg: '#04261b', line: 'Bright green, lightly included as emeralds are. Oval.' },
  { id: 'sapphire', cut: 'oval', word: 'SAPPHIRE', w: 4.95, bg: '#081038', line: 'Royal blue, eye clean. Oval.' },
]
const METALS: { id: MetalId; word: string; w: number }[] = [
  { id: 'y22', word: 'YELLOW', w: 4.23 },
  { id: 'r18', word: 'ROSE', w: 2.62 },
  { id: 'pt', word: 'PLATINUM', w: 5.24 },
]
const STONE_AT = 2.3
const STONE_LEN = 0.75
const METAL_AT = 5.8
const METAL_LEN = 0.6
/** The part of a step in which the reel rolls from one word to the next. */
const ROLL: [number, number] = [0.66, 0.98]
// The screen changes colour while the word rolls; the stone, its name and its price change together, half-way.
const BG: [number, string][] = [
  [0, '#2a0a10'], [2.0, '#2a0a10'], [2.4, STONES[0].bg],
  ...STONES.slice(1).flatMap((s, i): [number, string][] => [
    [STONE_AT + (i + ROLL[0]) * STONE_LEN, STONES[i].bg],
    [STONE_AT + (i + ROLL[1]) * STONE_LEN, s.bg],
  ]),
  [5.3, STONES[3].bg], [5.85, '#26100f'], [7.6, '#26100f'], [8.3, '#06030a'], [9.4, '#06030a'], [10, '#2a0a10'],
]

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const ss = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const band = (u: number, a: number, b: number, c: number, d: number) => ss(a, b, u) * (1 - ss(c, d, u))
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
function colourAt(u: number): [number, number, number] {
  let i = 0
  while (i < BG.length - 2 && u > BG[i + 1][0]) i++
  const a = hex(BG[i][1])
  const b = hex(BG[i + 1][1])
  const t = ss(BG[i][0], BG[i + 1][0], u)
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}
/** A reel that rests on each word and rolls to the next in the last third of its step. Its rounded value is the word shown. */
const reel = (u: number, at: number, len: number, n: number) => {
  const x = clamp((u - at) / len, 0, n - 1)
  const i = Math.floor(x)
  return Math.min(n - 1, i + ss(ROLL[0], ROLL[1], x - i))
}

const Arrow = () => (
  <svg viewBox="0 0 28 10" width="28" height="10" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
    <path d="M0 5h27M22 1l5 4-5 4" />
  </svg>
)

export function Poster() {
  const quality = useQuality()
  const reduced = usePrefersReducedMotion()
  const [failed, setFailed] = useState(false)
  const [live, setLive] = useState(false)
  const [stoneIdx, setStoneIdx] = useState(0)
  const [metalIdx, setMetalIdx] = useState(0)
  const [touched, setTouched] = useState(false)
  const [turned, setTurned] = useState(0)
  const els = useRef<Record<string, HTMLElement | null>>({})
  const api = useRef<RingClient | null>(null)
  const drag = useRef<{ x: number; y: number; last: number; on: boolean; id: number } | null>(null)
  const set = (k: string) => (el: HTMLElement | null) => {
    els.current[k] = el
  }
  const mode: 'wait' | 'live' | 'frames' =
    quality == null ? 'wait' : quality === 'low' || reduced || failed || !webglInfo().supported || webglInfo().software ? 'frames' : 'live'

  useEffect(() => {
    if (mode !== 'live') return
    const e = els.current
    const wrap = e.canvas
    const story = e.story
    const make = e.make
    if (!wrap || !story || !make) return
    let dead = false
    let ring: RingClient | null = null
    let raf = 0
    let shownKey = ''
    let running = false
    const canvas = document.createElement('canvas')
    canvas.className = css.canvas
    wrap.appendChild(canvas)

    const designFor = (u: number): Design => {
      const mine = getDesign()
      if (u > 2.02 && u < 5.55) {
        const s = STONES[Math.round(reel(u, STONE_AT, STONE_LEN, STONES.length))]
        return { ...mine, stone: s.id, cut: s.cut, carat: 1 }
      }
      if (u >= 5.55 && u < 7.9) {
        const m = METALS[Math.round(reel(u, METAL_AT, METAL_LEN, METALS.length))]
        return { ...DEFAULT_DESIGN, metal: m.id, size: mine.size }
      }
      if (u >= 7.9 && u < 9.75) return { ...DEFAULT_DESIGN, metal: mine.metal }
      return mine
    }

    const update = () => {
      raf = 0
      const vh = wrap.clientHeight || window.innerHeight
      const wide = window.innerWidth >= 900 && window.innerWidth > window.innerHeight
      const u = clamp((window.scrollY - story.offsetTop) / vh, 0, 10.5)
      const poses = storyPoses(wide)
      const pose = u >= 10 ? poses.config : poseAt(poses.keys, u)
      ring?.setPose(pose)
      const d = designFor(u)
      const key = JSON.stringify(d)
      if (key !== shownKey) {
        shownKey = key
        ring?.setDesign(d)
      }
      // the whole screen takes the colour of the stone
      const [r, g, b] = colourAt(u)
      const root = document.documentElement
      root.style.setProperty('--oxblood', `rgb(${r.toFixed(0)},${g.toFixed(0)},${b.toFixed(0)})`)
      root.style.setProperty('--glow', `rgba(${Math.min(255, r * 2.3 + 26).toFixed(0)},${Math.min(255, g * 2.3 + 14).toFixed(0)},${Math.min(255, b * 2.3 + 18).toFixed(0)},0.6)`)

      const op = (k: string, v: number) => {
        const el = e[k]
        if (!el) return
        el.style.opacity = v.toFixed(3)
        if (!k.startsWith('cap')) el.style.visibility = v < 0.01 ? 'hidden' : 'visible'
      }
      const hero = 1 - ss(0.18, 0.7, u)
      op('name', hero)
      if (e.l1) e.l1.style.transform = `translate3d(${(-u * 22).toFixed(2)}vw,0,0)`
      if (e.row2) e.row2.style.transform = `translate3d(${(u * 22).toFixed(2)}vw,0,0)`
      op('cap0', 1 - ss(0.05, 0.4, u))
      if (e.cap0) e.cap0.inert = u > 0.3
      op('claws', band(u, 0.62, 1.0, 1.6, 1.95))
      if (e.claws) e.claws.style.transform = `translate3d(0,${((1.3 - u) * 26).toFixed(2)}svh,0)`
      op('cap1', band(u, 0.85, 1.05, 1.55, 1.8))
      op('stones', band(u, 2.05, 2.4, 5.3, 5.6))
      const sp = reel(u, STONE_AT, STONE_LEN, STONES.length)
      if (e.stoneStrip) e.stoneStrip.style.transform = `translate3d(0,calc(var(--slot) * ${(-sp).toFixed(4)}),0)`
      op('cap2', band(u, 2.2, 2.45, 5.25, 5.5))
      op('metals', band(u, 5.6, 5.9, 7.55, 7.85))
      const mp = reel(u, METAL_AT, METAL_LEN, METALS.length)
      if (e.metalStrip) e.metalStrip.style.transform = `translate3d(0,calc(var(--slot) * ${(-mp).toFixed(4)}),0)`
      op('cap3', band(u, 5.8, 6.0, 7.5, 7.75))
      op('fire', band(u, 8.0, 8.35, 8.75, 9.0))
      op('cap4', band(u, 8.75, 9.0, 9.45, 9.7))
      setStoneIdx(clamp(Math.round(sp), 0, STONES.length - 1))
      setMetalIdx(clamp(Math.round(mp), 0, METALS.length - 1))

      // past the configurator the ring leaves the page
      const on = make.getBoundingClientRect().bottom > vh * 0.62
      wrap.style.opacity = on ? '1' : '0'
      if (e.glow) e.glow.style.opacity = (on ? (wide ? 1 : 1 - ss(9.45, 9.95, u)) : 0).toFixed(3)
      const want = on && !document.hidden
      if (ring && want !== running) {
        running = want
        if (want) ring.start()
        else ring.stop()
      }
    }
    const tick = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    const size = () => {
      ring?.setSize(wrap.clientWidth, wrap.clientHeight)
      tick()
    }
    const boot = () => {
      import('@/lib/ring/client')
        .then(async ({ createRing }) => {
          if (dead) return
          const r = await createRing(canvas, {
            quality: quality === 'high' ? 'high' : 'mid',
            envUrl: '/env/studio-384.hdr',
            sampleEngraving: SAMPLE,
            onFirstFrame: () => !dead && setLive(true),
            onError: () => !dead && setFailed(true),
          })
          if (dead) return r.dispose()
          ring = r
          api.current = r
          r.setSize(wrap.clientWidth, wrap.clientHeight)
          const wide = window.innerWidth >= 900 && window.innerWidth > window.innerHeight
          const poses = storyPoses(wide)
          const u = clamp((window.scrollY - story.offsetTop) / (wrap.clientHeight || 1), 0, 10.5)
          r.setPose(u >= 10 ? poses.config : poseAt(poses.keys, u), true)
          shownKey = ''
          update()
        })
        .catch(() => !dead && setFailed(true))
    }
    const idle = typeof window.requestIdleCallback === 'function'
    const t = idle ? window.requestIdleCallback(boot, { timeout: 900 }) : window.setTimeout(boot, 200)
    update()
    const unsub = subscribeDesign(() => {
      shownKey = ''
      tick()
    })
    window.addEventListener('scroll', tick, { passive: true })
    window.addEventListener('resize', size)
    document.addEventListener('visibilitychange', tick)
    return () => {
      dead = true
      if (idle) window.cancelIdleCallback(t)
      else window.clearTimeout(t)
      cancelAnimationFrame(raf)
      unsub()
      window.removeEventListener('scroll', tick)
      window.removeEventListener('resize', size)
      document.removeEventListener('visibilitychange', tick)
      ring?.dispose()
      api.current = null
      canvas.remove()
      document.documentElement.style.removeProperty('--oxblood')
      document.documentElement.style.removeProperty('--glow')
      setLive(false)
    }
  }, [mode, quality])

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, last: e.clientX, on: false, id: e.pointerId }
    if (e.pointerType === 'mouse') begin(e)
  }
  const begin = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.on) return
    d.on = true
    d.last = e.clientX
    try {
      e.currentTarget.setPointerCapture(d.id)
    } catch {
      /* pointer already gone */
    }
    api.current?.dragStart()
    setTouched(true)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    if (!d.on) {
      const dx = Math.abs(e.clientX - d.x)
      const dy = Math.abs(e.clientY - d.y)
      if (dx > 7 && dx > dy * 1.1) begin(e)
      else return
    }
    api.current?.dragBy(((e.clientX - d.last) / Math.min(window.innerWidth, 760)) * 4.4)
    d.last = e.clientX
  }
  const onUp = () => {
    if (drag.current?.on) api.current?.dragEnd()
    drag.current = null
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    setTouched(true)
    api.current?.kick(e.key === 'ArrowLeft' ? -Math.PI / 8 : Math.PI / 8)
    setTurned((d) => (d + (e.key === 'ArrowLeft' ? 337.5 : 22.5)) % 360)
  }
  const dragProps = { onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp }

  if (mode === 'frames') return <Still />

  const stone = STONES[stoneIdx]
  const metal = metalById(METALS[metalIdx].id)
  return (
    <div className={css.root} data-live={live ? '' : undefined}>
      <div className={css.stage} ref={set('canvas')} aria-hidden="true">
        {heroImg ? <Picture img={heroImg} alt="" sizes="(orientation: landscape) 100vh, 100vw" priority className={css.poster} imgClassName={css.posterImg} placeholder="none" draggable={false} /> : null}
      </div>

      <div className={css.glow} ref={set('glow')} />
      <section className={css.story} ref={set('story')} aria-label="The ring, scene by scene">
        <div className={css.pin}>
          <h1 className={css.name} ref={set('name')}>
            <span className={css.l1} ref={set('l1')}>
              <i>RATTI</i>
            </span>
            <span className={css.row2} ref={set('row2')}>
              <i className={css.amp}>&amp;</i> <i>TOLA</i>
            </span>
          </h1>

          <p className={`${css.word} ${css.claws}`} ref={set('claws')} style={{ ['--w' as string]: 3.6 }} aria-hidden="true">
            CLAWS
          </p>
          <div className={css.reel} ref={set('stones')} aria-hidden="true">
            <div className={css.strip} ref={set('stoneStrip')}>
              {STONES.map((s) => (
                <span key={s.id} style={{ ['--w' as string]: s.w }}>
                  {s.word}
                </span>
              ))}
            </div>
          </div>
          <div className={`${css.reel} ${css.reelLow}`} ref={set('metals')} aria-hidden="true">
            <div className={css.strip} ref={set('metalStrip')}>
              {METALS.map((m) => (
                <span key={m.id} style={{ ['--w' as string]: m.w }}>
                  {m.word}
                </span>
              ))}
            </div>
          </div>
          <div
            className={css.drag}
            {...dragProps}
            onKeyDown={onKey}
            role="slider"
            tabIndex={0}
            aria-label="The ring. Turn it with the left and right arrow keys, or drag."
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={Math.floor(turned)}
            aria-valuetext={`Turned ${Math.floor(turned)} degrees`}
          />

        </div>
      </section>

      <p className={css.fire} ref={set('fire')} aria-hidden="true">
        FIRE
      </p>
      <div className={css.caps}>
          <div className={`${css.cap} ${css.cap0}`} ref={set('cap0')}>
            <p className={css.lede}>
              Rings made to order in <span className="nb">C-Scheme</span>, Jaipur. A ratti weighs the stone, a tola weighs the gold, and you see both on the bill.
            </p>
            <Link href="/make/" className="go">
              Make yours <Arrow />
            </Link>
            <p className={css.hint} data-gone={touched ? '' : undefined} aria-hidden="true">
              Drag to turn · scroll to change it
            </p>
          </div>

          <div className={css.cap} ref={set('cap1')}>
            <p className={css.n}>
              <span className="num">{formatINR(2800)}</span>
            </p>
            <h2>Six claws, filed by hand.</h2>
            <p>The setting is its own line on the bill. Each claw is drawn from wire and filed until it holds the stone with the least metal that is safe.</p>
          </div>

          <div className={css.cap} ref={set('cap2')}>
            <p className={css.n}>
              <span className="num" key={stone.id}>
                {formatINR(stoneById(stone.id).base)}
              </span>
            </p>
            <h2>{stoneById(stone.id).name}, one carat.</h2>
            <p>{stone.line} Every stone leaves with a lab certificate.</p>
          </div>

          <div className={css.cap} ref={set('cap3')}>
            <p className={css.n}>
              <span className="num" key={metal.id}>
                {formatINR(metal.rate)}
              </span>
              <small>a gram</small>
            </p>
            <h2>
              {metal.name.includes(metal.fineness) ? metal.name : `${metal.name}, ${metal.fineness}`}.
            </h2>
            <p>{metal.note}</p>
          </div>

          <div className={`${css.cap} ${css.cap4}`} ref={set('cap4')}>
            <h2>You are inside the stone.</h2>
            <p>Light comes in through the table, turns twice on the pavilion and leaves as colour. Jewellers call it fire.</p>
          </div>
      </div>

      <section className={css.make} id="make" ref={set('make')} aria-label="Make the ring yours">
        <div className={css.makeStage} {...dragProps} aria-hidden="true" />
        <Panel as="h2" />
        <PriceBar />
      </section>
    </div>
  )
}

/** Low-power, no-WebGL and reduced-motion visitors: the same poster as stills, no pinned scenes. */
function Still() {
  const pic = (name: string, alt: string) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/seq/s-${name}.webp`} alt={alt} width={720} height={720} loading="lazy" draggable={false} />
  )
  return (
    <div className={css.still}>
      <section className={css.sHero}>
        <h1 className={css.name}>
          <span className={css.l1}>
            <i>RATTI</i>
          </span>
          <span className={css.row2}>
            <i className={css.amp}>&amp;</i> <i>TOLA</i>
          </span>
        </h1>
        {heroImg ? <Picture img={heroImg} alt="A solitaire diamond ring in yellow gold" sizes="(orientation: landscape) 100vh, 100vw" priority className={css.sPoster} imgClassName={css.posterImg} placeholder="none" /> : null}
        <div className={`${css.cap} ${css.cap0}`}>
          <p className={css.lede}>
            Rings made to order in <span className="nb">C-Scheme</span>, Jaipur. A ratti weighs the stone, a tola weighs the gold, and you see both on the bill.
          </p>
          <Link href="/make/" className="go">
            Make yours <Arrow />
          </Link>
        </div>
      </section>
      <section className={css.sScene}>
        <p className={css.sWord} style={{ ['--w' as string]: 3.6 }} aria-hidden="true">
          CLAWS
        </p>
        <figure>{pic('gallery', 'The six-claw setting seen from the side')}</figure>
        <div>
          <p className={css.n}>
            <span className="num">{formatINR(2800)}</span>
          </p>
          <h2>Six claws, filed by hand.</h2>
        </div>
      </section>
      <section className={css.sGrid}>
        {STONES.map((s) => (
          <figure key={s.id} style={{ background: s.bg }}>
            {pic(s.id, `${stoneById(s.id).name} ring`)}
            <figcaption>
              <strong>{stoneById(s.id).name}</strong>
              <span className="num">{formatINR(stoneById(s.id).base)}</span>
            </figcaption>
          </figure>
        ))}
      </section>
      <section className={css.sGrid} data-three="">
        {METALS.map((m) => (
          <figure key={m.id}>
            {pic(m.id, `${metalById(m.id).name} ring`)}
            <figcaption>
              <strong>{metalById(m.id).name}</strong>
              <span className="num">{formatINR(metalById(m.id).rate)} a gram</span>
            </figcaption>
          </figure>
        ))}
      </section>
      <Configurator />
    </div>
  )
}
