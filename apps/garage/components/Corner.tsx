'use client'
// The poster and the signature scene in one pinned stage.
// First screen: GIRARI across the full width, the wheel corner in front of the letters, breathing: while the page
// rests at the top the first frames of the exploded view play out and back, so the corner eases apart a few
// centimetres and closes again. Scroll: the same camera's 32 rendered frames are scrubbed, the corner comes apart, and each part's name and price ride on it using the screen positions
// exported from the Blender scene, while a running total counts up.
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { formatINR } from '@rohit/kit/inr'
import { useLenis } from '@rohit/kit/smooth-scroll'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import corner from '@/content/corner.json'
import { jobPrice, parts, sizes, totals, type SizeId } from '@/content/services'
import { estimate, useEstimate } from '@/lib/estimate'
import { JobRow } from './JobRow'
import { Arrow, Down } from './icons'
import s from './Corner.module.css'

const NF = corner.frames
const LAST = NF - 1
// The words stand beside the corner on a desktop, and on a phone held sideways (the same two queries are in the CSS).
const WIDE = '(min-width: 1000px) and (min-aspect-ratio: 5/4)'
const SIDE = '(max-width: 999px) and (max-height: 500px) and (min-aspect-ratio: 5/4)'
const T = { hero: 0.045, apart: 0.35, parts: 0.82, back: 0.91 }
const CLOSED = 0.6 // "Back together" appears only when the tyre is home on its hub
// With motion the corner comes apart between hero and apart, and the eight parts share the scroll after that.
// Reduced motion has no scrub, so the first screen cuts straight to the parts and they share all of it.
const partsFrom = (still: boolean) => (still ? T.hero : T.apart)
const AT = parts.map((p) => (corner.parts as Record<string, { at: number[][] }>)[p.id].at)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const pad = (i: number) => String(i).padStart(3, '0')
const lead = (k: number, size: SizeId) => jobPrice(parts[k].jobs[0], size)

function frameAt(p: number) {
  if (p <= T.hero) return 0
  if (p < T.apart) return ((p - T.hero) / (T.apart - T.hero)) * LAST
  if (p < T.parts) return LAST
  if (p < T.back) return LAST * (1 - ease((p - T.parts) / (T.back - T.parts)))
  return 0
}

export function Corner() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const word = useRef<HTMLHeadingElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const rig = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  const spotsWrap = useRef<HTMLDivElement>(null)
  const tally = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const tallyNum = useRef<HTMLSpanElement>(null)
  const spots = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(-1)
  const activeRef = useRef(-1)
  const refit = useRef<() => void>(() => {})
  const lenis = useLenis()
  const est = useEstimate()
  const sizeRef = useRef<SizeId>(est.size)
  sizeRef.current = est.size
  const sum = totals(est.jobs, est.size, est.pickup)

  useEffect(() => {
    const rootEl = root.current, stageEl = stage.current, wordEl = word.current, introEl = intro.current, rigEl = rig.current, cv = canvas.current, panelEl = panel.current
    if (!rootEl || !stageEl || !wordEl || !introEl || !rigEl || !cv || !panelEl) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const reduced = prefersReducedMotion()
    const set = window.innerWidth < 760 ? 's' : 'l'
    const imgs: (HTMLImageElement | null)[] = Array.from({ length: NF }, () => null)
    const BREATH = 4 // frames used by the idle loop
    let breathReady = false
    let S = 0, stageH = 0, wide = false, y0 = 0, hs = 1
    let raf = 0, visible = true, lastP = -1, dirty = true, alive = true, drawn = false
    let phase = 0, amp = 0, still = 0, last = performance.now(), shownSum = 0
    let ended = false, endRoom = 0
    let drop = 0, kEnd = 1, yEnd = 0, closingOn = false, quietOn = false
    let ghost: HTMLElement | null = null
    // the words ride on the CSS `translate` property: a browser without it keeps the plain last screen
    const rides = typeof CSS !== 'undefined' && CSS.supports('translate', '0 1px')

    // Phone and tablet layout, motion on. The last card ("Back together") is short: its words can drop to sit on
    // the estimate bar, and the assembled corner can be drawn larger in the room that leaves. Where the room is
    // shorter than the words it is the other way round: they move up and the corner is drawn smaller.
    // Layout is read here only, from measure() and when the card changes, never while the page scrolls.
    const fitEnd = () => {
      drop = 0
      kEnd = 1
      yEnd = 0
      if (reduced || !rides) return
      const card = panelEl.children[1] as HTMLElement | undefined
      if (!card) return
      // That card is in the panel before the first part and after the last. Keep a copy of it, so its words can
      // still be measured (hidden, in its place, and taken out again at once) while a part's card is in the panel.
      const isBack = card.hasAttribute('data-back')
      if (isBack && !ghost) ghost = card.cloneNode(true) as HTMLElement
      const el = isBack ? card : ghost
      if (wide || S <= 0 || !el) return
      if (!isBack) {
        const pad = getComputedStyle(panelEl)
        el.style.cssText = `position:absolute;top:0;left:${pad.paddingLeft};right:${pad.paddingRight};visibility:hidden;pointer-events:none;animation:none`
        panelEl.appendChild(el)
      }
      const words = el.lastElementChild ? el.lastElementChild.getBoundingClientRect().bottom - el.getBoundingClientRect().top : 0
      if (!isBack) el.remove()
      drop = card.offsetHeight - words
      const room = S + drop
      kEnd = clamp(room / S, 0.3, (window.innerWidth * 1.5) / S)
      yEnd = (room - kEnd * S) / 2
      dirty = true
    }
    refit.current = fitEnd

    const measure = () => {
      stageH = stageEl.clientHeight
      const side = window.matchMedia(SIDE).matches
      wide = side || window.matchMedia(WIDE).matches
      S = rigEl.offsetWidth
      const px = Math.round(S * Math.min(window.devicePixelRatio || 1, 2))
      if (cv.width !== px) {
        cv.width = px
        cv.height = px
      }
      // the name runs the full width: size each line of letters to its box
      const header = rigEl.offsetTop
      wordEl.querySelectorAll<HTMLElement>('[data-fit]').forEach((el) => {
        const box = wordEl.clientWidth
        el.style.fontSize = '200px'
        const w = el.getBoundingClientRect().width
        if (w > 0) {
          let fs = (200 * box) / w
          if (wide) fs = Math.min(fs, (stageH - header - (side ? 106 : 250)) / 0.8) // room for the claim and the buttons under the name
          el.style.fontSize = `${fs.toFixed(1)}px`
        }
      })
      if (wide) {
        hs = 1.07
        y0 = 0
      } else {
        // The corner is drawn wider than the screen and set in front of the letters. In the frame the strut
        // starts at 4% from the top, the tyre at 32%, and the tyre ends at 89%: pick the overlap (k) that
        // gives the biggest corner with the strut below the header and the tyre above the claim.
        const wordBottom = wordEl.offsetTop + wordEl.offsetHeight
        let best = 0, bk = 0.4
        for (let k = 0.4; k <= 0.701; k += 0.05) {
          const size = Math.min(window.innerWidth * 1.5, (wordBottom - header - 8) / (k - 0.04), (stageH - 170 - wordBottom) / (0.89 - k))
          if (size > best + 1) {
            best = size
            bk = k
          }
        }
        hs = Math.max(0.8, best / S)
        y0 = wordBottom - bk * S * hs - header
      }
      fitEnd()
      dirty = true
      lastP = -1
    }

    const nearest = (i: number) => {
      for (let d = 0; d < NF; d++) {
        const a = imgs[i - d] ?? imgs[i + d]
        if (a) return a
      }
      return null
    }
    const hidePoster = () => {
      if (!drawn && poster.current) poster.current.style.visibility = 'hidden'
      drawn = true
    }
    const draw = (f: number) => {
      const i0 = Math.floor(f)
      const a = nearest(i0)
      if (!a) return
      ctx.clearRect(0, 0, cv.width, cv.height)
      ctx.globalAlpha = 1
      ctx.drawImage(a, 0, 0, cv.width, cv.height)
      const frac = f - i0
      const b = imgs[i0 + 1]
      if (frac > 0.04 && b && a === imgs[i0]) {
        ctx.globalAlpha = frac
        ctx.drawImage(b, 0, 0, cv.width, cv.height)
        ctx.globalAlpha = 1
      }
      hidePoster()
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(64, now - last)
      last = now
      if (!visible) return
      const r = rootEl.getBoundingClientRect()
      const p = clamp(-r.top / Math.max(1, r.height - stageH))
      let f = frameAt(p)
      if (reduced) f = p >= T.hero && p < T.parts + 0.03 ? LAST : 0

      // the corner breathes while the page rests at the top, and settles as soon as the page moves
      let idle = false
      if (breathReady && !reduced) {
        amp += ((p < 0.004 ? 1 : 0) - amp) * Math.min(1, dt * 0.008)
        if (amp > 0.004) {
          phase += dt * 0.00125
          const fb = amp * 1.5 * (1 - Math.cos(phase))
          if (fb > f) {
            f = fb
            idle = true
          }
        } else phase = 0
      }

      // running total: what this corner has cost so far, for the chosen car size
      const upto = activeRef.current
      let target = 0
      for (let k = 0; k < parts.length && k <= upto; k++) target += lead(k, sizeRef.current)
      const tweening = Math.abs(target - shownSum) > 0.5
      if (tweening) {
        shownSum += (target - shownSum) * (reduced ? 1 : Math.min(1, dt * 0.012))
        if (Math.abs(target - shownSum) < 2) shownSum = target
        if (tallyNum.current) tallyNum.current.textContent = formatINR(Math.round(shownSum))
      }

      // Reduced motion, phone and tablet, last screen: the panel is only as tall as its words (CSS, data-end),
      // and the assembled corner takes the room that leaves above it. Never on while motion is on. It starts once
      // the card has changed and stops the moment the scroll leaves, so no half state is drawn in between.
      const end = reduced && !wide && activeRef.current === 8 && p >= T.parts && f <= CLOSED
      if (end !== ended) {
        ended = end
        stageEl.toggleAttribute('data-end', end)
      }
      const room = end ? Math.max(1, panelEl.offsetTop - rigEl.offsetTop) : 0
      if (room !== endRoom) {
        endRoom = room
        dirty = true
      }

      // Phone and tablet layout, motion on: the last nine frames of the closing draw the corner larger (see fitEnd)
      const closing = !reduced && !wide && p >= T.parts
      const g = closing ? ease(1 - clamp(f / 9)) : 0

      if (p === lastP && !dirty && !idle) {
        // at rest between two frames: settle on the nearer one, so no double edge is left standing
        if (++still === 10 && Math.abs(f - Math.round(f)) > 0.04) draw(Math.round(f))
        return
      }
      still = 0
      lastP = p
      dirty = false
      draw(f)

      // Reduced motion: nothing slides, fades or shrinks with the scroll. The first screen holds whole (0), then
      // cuts to the corner taken apart with the first part's panel (1), so no screen is left with the corner alone.
      const cut = reduced ? (p < T.hero ? 0 : 1) : -1
      const e = cut < 0 ? ease(clamp(p / 0.13)) : cut
      const out = cut < 0 ? clamp((p - 0.012) / 0.06) : cut
      const lift = cut < 0 ? p * stageH : 0
      wordEl.style.transform = `translate3d(0, ${(-lift * 1.25).toFixed(1)}px, 0)`
      wordEl.style.opacity = String(1 - out)
      wordEl.style.visibility = out >= 1 ? 'hidden' : 'visible'
      introEl.style.transform = `translate3d(0, ${(-lift * 2).toFixed(1)}px, 0)`
      introEl.style.opacity = String(cut < 0 ? 1 - clamp(p / 0.045) : 1 - cut)
      introEl.style.visibility = (cut < 0 ? p >= 0.045 : cut === 1) ? 'hidden' : 'visible'
      if (endRoom > 0) {
        const k = clamp(endRoom / S, 0.5, (window.innerWidth * 1.5) / S)
        rigEl.style.transform = `translate3d(0, ${((endRoom - k * S) / 2).toFixed(1)}px, 0) scale(${k.toFixed(4)})`
      } else
        rigEl.style.transform = wide
          ? `scale(${(hs + (1 - hs) * e).toFixed(4)})`
          : `translate3d(0, ${(y0 * (1 - e) + yEnd * g).toFixed(1)}px, 0) scale(${((hs + (1 - hs) * e) * (1 + (kEnd - 1) * g)).toFixed(4)})`

      const fi = Math.min(NF - 2, Math.floor(f))
      const ft = f - fi
      for (let k = 0; k < AT.length; k++) {
        const el = spots.current[k]
        if (!el) continue
        const a = AT[k][fi], b = AT[k][fi + 1]
        el.style.transform = `translate3d(${((a[0] + (b[0] - a[0]) * ft) * S).toFixed(1)}px, ${((a[1] + (b[1] - a[1]) * ft) * S).toFixed(1)}px, 0)`
      }
      rigEl.style.setProperty('--sh', (1 - clamp(f / 5)).toFixed(2))
      const so = clamp((f - 9) / 6)
      if (spotsWrap.current) {
        spotsWrap.current.style.opacity = String(so)
        spotsWrap.current.style.visibility = so < 0.02 ? 'hidden' : 'visible'
      }
      if (tally.current) {
        tally.current.style.opacity = String(so)
        tally.current.style.visibility = so < 0.02 ? 'hidden' : 'visible'
      }
      // While the corner closes (phone and tablet layout, motion on) the last part's card fades with the labels,
      // then the rail and the card ride down under the growing corner, so "Back together" arrives on the estimate
      // bar. Scrubbed both ways. CSS reads --fade and --drop under data-closing: opacity and translate only.
      if (closing !== closingOn) {
        closingOn = closing
        panelEl.toggleAttribute('data-closing', closing)
      }
      const quiet = closing && so < 0.02
      if (quiet !== quietOn) {
        quietOn = quiet
        panelEl.toggleAttribute('data-quiet', quiet)
      }
      if (closing) {
        panelEl.style.setProperty('--fade', so.toFixed(3))
        panelEl.style.setProperty('--drop', `${(drop * g).toFixed(1)}px`)
      }
      const from = partsFrom(reduced)
      const ph = p < (reduced ? T.hero : 0.15) ? -1 : p >= T.parts && f <= CLOSED ? 8 : clamp(Math.floor(((p - from) / (T.parts - from)) * 8), 0, 7)
      if (ph !== activeRef.current) {
        activeRef.current = ph
        setActive(ph)
        dirty = true
      }
    }

    const loadImg = (url: string, done: (im: HTMLImageElement) => void) =>
      new Promise<void>((res) => {
        const im = new Image()
        im.decoding = 'async'
        im.onload = () => {
          const ok = () => {
            if (alive) done(im)
            res()
          }
          if (im.decode) im.decode().then(ok, ok)
          else ok()
        }
        im.onerror = () => res()
        im.src = url
      })
    const frame = (i: number) =>
      loadImg(`/seq/${set}/f_${pad(i)}.webp`, (im) => {
        imgs[i] = im
        dirty = true
      })
    const pool = async (list: number[], job: (i: number) => Promise<void>, n: number) => {
      const q = list.slice()
      await Promise.all(Array.from({ length: n }, async () => {
        while (q.length && alive) await job(q.shift() as number)
      }))
    }
    const loadAll = async () => {
      await frame(0)
      if (!reduced) {
        await pool(Array.from({ length: BREATH }, (_, i) => i + 1), frame, 3)
        breathReady = imgs.slice(0, BREATH + 1).every(Boolean)
      }
      await frame(LAST)
      await pool(Array.from({ length: NF - 2 - BREATH }, (_, i) => i + 1 + BREATH), frame, 3)
    }

    // the corner leans a little towards the pointer
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      stageEl.style.setProperty('--mx', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
      stageEl.style.setProperty('--my', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(stageEl)
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
    })
    io.observe(rootEl)
    raf = requestAnimationFrame(tick)
    void loadAll()
    document.fonts?.ready.then(measure).catch(() => {})
    if (!reduced) window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      alive = false
      refit.current = () => {}
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // the last card has just come into the panel (or the panel is back to it at the top): fit the end state to it
  useEffect(() => {
    if (active === 8 || active === -1) refit.current()
  }, [active])

  const go = useCallback(
    (index: number) => {
      const el = root.current
      const st = stage.current
      if (!el || !st) return
      const from = partsFrom(prefersReducedMotion())
      const p = index >= 8 ? T.back + 0.01 : from + ((index + 0.5) / 8) * (T.parts - from)
      const top = el.getBoundingClientRect().top + window.scrollY + p * (el.offsetHeight - st.clientHeight)
      if (lenis) lenis.scrollTo(top, { duration: 1.1 })
      else window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    },
    [lenis],
  )

  const part = active >= 0 && active < 8 ? parts[active] : null
  const sizeName = sizes.find((z) => z.id === est.size)?.short ?? ''

  return (
    <section ref={root} className={s.scene} aria-label="One wheel corner, part by part">
      <div ref={stage} className={s.stage}>
        <h1 ref={word} className={s.word} aria-label="Girari Garage">
          <span className={s.line} aria-hidden>
            <span data-fit className={s.fit}>
              {'GIRARI'.split('').map((c, i) => (
                <span key={i} className={s.ch} style={{ animationDelay: `${80 + i * 55}ms` }}>
                  {c}
                </span>
              ))}
            </span>
          </span>
          <span className={`${s.line} ${s.line2}`} aria-hidden>
            <span data-fit className={s.fit}>
              {'GARAGE'.split('').map((c, i) => (
                <span key={i} className={s.ch} style={{ animationDelay: `${300 + i * 55}ms` }}>
                  {c}
                </span>
              ))}
            </span>
          </span>
        </h1>

        <div ref={rig} className={s.rig}>
          <div className={s.float}>
            <img
              ref={poster}
              className={s.poster}
              src="/seq/s/f_000.webp"
              srcSet="/seq/s/f_000.webp 640w, /seq/l/f_000.webp 1000w"
              sizes="(min-width: 1000px) 57vw, 100vw"
              width={1000}
              height={1000}
              alt="A car's front wheel corner: tyre, alloy wheel, a yellow brake caliper behind the spokes and a yellow coil spring above"
              fetchPriority="high"
              decoding="async"
            />
            <canvas ref={canvas} className={s.canvas} aria-hidden />
            <div ref={tally} className={s.tally} aria-hidden>
              <span className={s.tallyLabel}>This corner, so far</span>
              <span ref={tallyNum} className={s.tallyNum}>
                ₹0
              </span>
              <span className={s.tallyLabel}>first job on each part · {sizeName}</span>
            </div>
            <div ref={spotsWrap} className={s.spots}>
              {parts.map((p, k) => (
                <button
                  key={p.id}
                  ref={(el) => {
                    spots.current[k] = el
                  }}
                  type="button"
                  className={s.spot}
                  data-on={active === k}
                  data-done={active > k}
                  data-flip={k >= 3}
                  data-part={p.id}
                  onClick={() => go(k)}
                  aria-label={`${p.name}: ${p.service}, from ${formatINR(lead(k, est.size))}`}
                  aria-current={active === k ? 'true' : undefined}
                >
                  <span className={s.dot} />
                  <span className={s.tag}>
                    <span className={s.tagName}>{p.name}</span>
                    <span className={s.tagPrice}>{formatINR(lead(k, est.size))}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div ref={intro} className={s.intro}>
          <p className={`display ${s.claim}`}>
            Every part{' '}
            <br />
            has a price.
          </p>
          <p className={s.lede}>Car garage and detailing, Sector 63, Noida. Scroll and this corner comes apart. Each part shows its job and what it costs for your car.</p>
          <button type="button" className={s.cue} onClick={() => go(0)}>
            <Down /> Scroll. It comes apart.
          </button>
          <Link href="/estimate/" className={`btn ink ${s.cta}`}>
            Build an estimate <Arrow />
          </Link>
        </div>

        <div ref={panel} className={s.panel} data-on={active >= 0}>
          <div className={s.rail} role="group" aria-label="Parts">
            {parts.map((p, k) => (
              <button key={p.id} type="button" className={s.tick} data-state={k === active ? 'on' : k < active ? 'done' : 'todo'} onClick={() => go(k)} aria-label={p.name} aria-current={k === active ? 'true' : undefined} />
            ))}
          </div>
          {part ? (
            <div className={s.card} key={part.id}>
              <div className={s.head}>
                <h2 className={`display ${s.name}`}>{part.name}</h2>
                <label className={s.size}>
                  <span className={s.sizeLabel}>Car</span>
                  <select value={est.size} onChange={(e) => estimate.setSize(e.target.value as SizeId)} aria-label="Car size">
                    {sizes.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.short}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p className={s.symptom}>{part.symptom}</p>
              <ul className={s.jobs}>
                {part.jobs.map((j) => (
                  <li key={j.id}>
                    <JobRow job={j} size={est.size} on={est.jobs.includes(j.id)} dense />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className={s.card} key="back" data-back>
              <div className={s.head}>
                <h2 className={`display ${s.name}`}>Back together</h2>
              </div>
              <p className={s.symptom} data-keep>
                Torqued to the maker&rsquo;s figure, test-driven 3 km, washed.
              </p>
              <a href="#menu" className={s.onward}>
                The whole price list <Down />
              </a>
            </div>
          )}
          <Link href="/estimate/" className={s.bar} data-on={sum.lines.length > 0}>
            <span className={s.barText}>
              {sum.lines.length > 0 ? (
                <>
                  <b>
                    {sum.lines.length} {sum.lines.length === 1 ? 'job' : 'jobs'}
                  </b>{' '}
                  in your estimate
                </>
              ) : (
                <>Tap a job to start an estimate</>
              )}
            </span>
            <span className={s.barSum}>
              {sum.lines.length > 0 ? <span className="num">{formatINR(sum.total)}</span> : 'Open'}
              <Arrow />
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
