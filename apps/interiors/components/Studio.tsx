'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import { useLocalState } from '@rohit/kit/storage'
import { detectQuality, webglInfo } from '@rohit/kit/quality'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import { floors, roomFacts, sofas, times, walls, type Look } from '@/content/room'
import { LAST_KEY, STORE_KEY, decodeLook, defaultLook, encodeLook, find, lookCost, lookTitle, sameLook, type SavedLook } from '@/lib/look'
import type { Compositor } from '@/lib/compositor'
import s from './studio.module.css'

function SunGlyph({ id }: { id: string }) {
  // the sun's place over a horizon line; in the evening a lamp instead
  if (id === 'evening')
    return (
      <svg viewBox="0 0 28 20" width="26" height="19" aria-hidden="true">
        <path d="M9 4h10l3 8H6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M14 12v5M10 18h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  const noon = id === 'noon'
  return (
    <svg viewBox="0 0 28 20" width="26" height="19" aria-hidden="true">
      <path d="M2 17h24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={noon ? 14 : 7} cy={noon ? 6.5 : 11} r="3.4" fill="currentColor" />
    </svg>
  )
}

/** A figure that counts to its new value instead of jumping. */
function Num({ value }: { value: number }) {
  const [v, setV] = useState(value)
  const cur = useRef(value)
  useEffect(() => {
    const a = cur.current, b = value
    if (a === b) return
    if (prefersReducedMotion()) { cur.current = b; setV(b); return }
    const t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 700)
      const x = a + (b - a) * (1 - Math.pow(1 - k, 3))
      cur.current = x
      setV(x)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <span className={s.num}>{v.toFixed(1)}</span>
}

const range = (a: number, b: number) => `${formatINR(a)} – ${formatINR(b)}`

export default function Studio({ poster }: { poster: ImgEntry }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const comp = useRef<Compositor | null>(null)
  const [look, setLook] = useState<Look>(defaultLook)
  const lookRef = useRef(look)
  const idle = useRef(true) // until the visitor touches a control, the hours go round on their own
  const seen = useRef(true)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [saved, setSaved, savedReady] = useLocalState<SavedLook[]>(STORE_KEY, [])
  const [naming, setNaming] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [cmp, setCmp] = useState<string[]>([])
  const [split, setSplit] = useState(50)
  const nameInput = useRef<HTMLInputElement>(null)

  // start: the look in the link, else the last one on this device, else the studio's default
  useEffect(() => {
    let first = defaultLook
    try {
      const fromLink = decodeLook(new URLSearchParams(window.location.search).get('look'))
      if (fromLink) idle.current = false
      first = fromLink ?? decodeLook(window.localStorage.getItem(LAST_KEY)) ?? defaultLook
    } catch {}
    lookRef.current = first
    setLook(first)
    let gone = false
    const start = window.setTimeout(async () => {
      const { Compositor } = await import('@/lib/compositor')
      if (gone || !canvasRef.current) return
      const q = detectQuality()
      const gl = webglInfo()
      comp.current = new Compositor(
        { canvas: canvasRef.current, size: q === 'low' ? 1000 : q === 'mid' ? 1280 : 1600, webgl: gl.supported && !gl.software, plain: prefersReducedMotion(), onBusy: setBusy, onFirstFrame: () => setReady(true), onFail: () => setFailed(true) },
        lookRef.current,
      )
    }, 80)
    const io = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting }, { threshold: 0.25 })
    if (stageRef.current) io.observe(stageRef.current)
    return () => { gone = true; io.disconnect(); window.clearTimeout(start); comp.current?.destroy(); comp.current = null }
  }, [])

  // light moves from the first second: morning, afternoon, lamps, in long soft sweeps
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return
    const step = () => {
      if (!idle.current || !seen.current || document.hidden || !comp.current || comp.current.compare) return
      const i = times.findIndex((t) => t.id === lookRef.current.time)
      const next = { ...lookRef.current, time: times[(i + 1) % times.length].id }
      lookRef.current = next
      setLook(next)
      comp.current.slow = true
      comp.current.set(next)
    }
    const first = window.setTimeout(step, 900)
    const loop = window.setInterval(step, 6200)
    return () => { window.clearTimeout(first); window.clearInterval(loop) }
  }, [ready])

  const say = useCallback((m: string) => { setNote(m); window.setTimeout(() => setNote((n) => (n === m ? '' : n)), 3200) }, [])

  const change = useCallback((patch: Partial<Look>) => {
    idle.current = false
    const next = { ...lookRef.current, ...patch }
    lookRef.current = next
    setLook(next)
    setCmp([])
    setShareUrl('')
    if (comp.current) { comp.current.slow = false; comp.current.setCompare(null); comp.current.set(next) }
    try {
      window.localStorage.setItem(LAST_KEY, encodeLook(next))
      window.history.replaceState(null, '', `?look=${encodeLook(next)}`)
    } catch {}
  }, [])

  const toStage = useCallback(() => stageRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }), [])

  // the studio's looks further down the page hand their look to the room
  useEffect(() => {
    const on = (e: Event) => {
      const l = (e as CustomEvent<Look>).detail
      if (!l) return
      toStage()
      window.setTimeout(() => change(l), prefersReducedMotion() ? 0 : 650)
    }
    window.addEventListener('kamra:look', on)
    return () => window.removeEventListener('kamra:look', on)
  }, [change, toStage])

  // compare: two saved looks, split by a line the visitor drags
  const pair = cmp.length === 2 ? (cmp.map((id) => saved.find((x) => x.id === id)).filter(Boolean) as SavedLook[]) : []
  const comparing = pair.length === 2
  const uvSplit = useCallback((pct: number) => {
    const el = stageRef.current
    const r = el ? el.clientWidth / Math.max(1, el.clientHeight) : 4 / 3
    const visible = Math.min(1, r / (4 / 3))
    // phones hold the picture to its window side, wider screens to its middle
    const held = canvasRef.current ? parseFloat(getComputedStyle(canvasRef.current).objectPosition) / 100 : 0.5
    return (1 - visible) * (Number.isFinite(held) ? held : 0.5) + (pct / 100) * visible
  }, [])
  useEffect(() => {
    if (!comp.current) return
    if (comparing) { idle.current = false; comp.current.setCompare({ a: pair[0].look, b: pair[1].look, split: uvSplit(split) }); toStage() }
    else comp.current.setCompare(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comparing, cmp.join('|')])
  useEffect(() => {
    if (!comparing) return
    const on = () => comp.current?.setSplit(uvSplit(split))
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [comparing, split, uvSplit])

  // the picture leans a few pixels towards the mouse, as if you had moved your head
  const lean = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    e.currentTarget.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }

  const cost = lookCost(look)
  const already = saved.find((x) => sameLook(x.look, look))

  const save = (name: string) => {
    idle.current = false
    const clean = name.trim().slice(0, 40) || lookTitle(look)
    const thumb = comp.current?.snapshot(look) ?? ''
    setSaved((prev) => {
      const rest = prev.filter((x) => !sameLook(x.look, look))
      return [{ id: Date.now().toString(36), name: clean, look, thumb, at: Date.now() }, ...rest].slice(0, 8)
    })
    setNaming(null)
    say(`Saved “${clean}” on this device.`)
  }

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}?look=${encodeLook(look)}`
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: 'A room from Studio Kamra', text: lookTitle(look), url }); return }
      await navigator.clipboard.writeText(url)
      say('Link copied. It opens this exact room.')
    } catch { setShareUrl(url) }
  }

  const toggleCmp = (id: string) => setCmp((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 2 ? [c[1], id] : [...c, id]))
  const open = (sv: SavedLook) => { change(sv.look); toStage() }
  const remove = (sv: SavedLook) => { setSaved((p) => p.filter((x) => x.id !== sv.id)); setCmp((c) => c.filter((x) => x !== sv.id)); say(`Removed “${sv.name}”.`) }

  // the name field takes the focus when it opens and hands it back to the button when it closes
  const saveBtn = useRef<HTMLButtonElement>(null)
  const wasNaming = useRef(false)
  useEffect(() => {
    if (naming !== null) nameInput.current?.select()
    else if (wasNaming.current) saveBtn.current?.focus({ preventScroll: true })
    wasNaming.current = naming !== null
  }, [naming !== null]) // eslint-disable-line react-hooks/exhaustive-deps

  const wall = find.wall(look.wall), floor = find.floor(look.floor), sofa = find.sofa(look.sofa), time = find.time(look.time)
  const wallCost: [number, number] = [wall.rate[0] * roomFacts.wallSqft, wall.rate[1] * roomFacts.wallSqft]
  const floorCost: [number, number] = [floor.rate[0] * roomFacts.floorSqft, floor.rate[1] * roomFacts.floorSqft]

  return (
    <>
      <section className={s.hero} id="room" aria-label="The room">
        <div className={s.stage} ref={stageRef} data-ready={ready} data-comparing={comparing} onPointerMove={lean}>
          <div className={s.tilt}>
          <Picture img={poster} alt="A drawing room in morning sun: the word KAMRA painted across the back wall, a camelback sofa, a round marble table, a potted plant and a tall teak window" sizes="(max-width: 1100px) 134vw, 120vw" priority className={s.poster} placeholder="color" />
          <canvas ref={canvasRef} className={s.canvas} role="img" aria-label={`The room now: ${wall.name} walls with the studio’s name painted on them, ${floor.name.toLowerCase()} floor, sofa in ${sofa.name.toLowerCase()}, at ${time.name}.`} />
          </div>
          <div className={s.loadbar} data-on={busy && ready} aria-hidden="true" />
          {comparing && (
            <>
              <div className={s.divider} style={{ left: `${split}%` }} aria-hidden="true"><span /></div>
              <input className={s.range} type="range" min={4} max={96} step={0.5} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-label={`Compare: drag to show more of ${pair[0].name} or ${pair[1].name}`} />
              <p className={`${s.tag} ${s.tagA}`}>{pair[0].name}</p>
              <p className={`${s.tag} ${s.tagB}`}>{pair[1].name}</p>
              <button type="button" className={s.stopCmp} onClick={() => setCmp([])}>Stop comparing</button>
            </>
          )}
        </div>

        <div className={s.dock}>
          <div className={s.pitch}>
            <h1 className={s.h1}>Change the room before you build it.</h1>
            {failed && <p className={s.failed}>The live room could not start on this device, so the picture is a still.</p>}
          </div>

          <div className={s.group} role="radiogroup" aria-labelledby="g-wall">
            <p className={s.gHead}><span id="g-wall" className={s.gLabel}>Wall</span><span className={s.gPicked}>{wall.name}</span></p>
            <div className={s.swatches}>
              {walls.map((w) => (
                <label key={w.id} className={s.swatch} style={{ ['--c' as string]: w.hex }} title={w.name}>
                  <input type="radio" name="wall" checked={look.wall === w.id} onChange={() => change({ wall: w.id })} />
                  <span className={s.chip} />
                  <span className={s.vh}>{w.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className={s.group} role="radiogroup" aria-labelledby="g-floor">
            <p className={s.gHead}><span id="g-floor" className={s.gLabel}>Floor</span><span className={s.gPicked}>{floor.name}</span></p>
            <div className={s.swatches}>
              {floors.map((f) => (
                <label key={f.id} className={s.swatch} style={{ ['--c' as string]: f.swatch }} title={f.name}>
                  <input type="radio" name="floor" checked={look.floor === f.id} onChange={() => change({ floor: f.id })} />
                  <span className={`${s.chip} ${s['f_' + f.id]}`} />
                  <span className={s.vh}>{f.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className={s.group} role="radiogroup" aria-labelledby="g-sofa">
            <p className={s.gHead}><span id="g-sofa" className={s.gLabel}>Sofa</span><span className={s.gPicked}>{sofa.name}</span></p>
            <div className={s.swatches}>
              {sofas.map((f) => (
                <label key={f.id} className={s.swatch} style={{ ['--c' as string]: f.hex }} title={f.name}>
                  <input type="radio" name="sofa" checked={look.sofa === f.id} onChange={() => change({ sofa: f.id })} />
                  <span className={`${s.chip} ${s.cloth}`} />
                  <span className={s.vh}>{f.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className={s.group} role="radiogroup" aria-labelledby="g-time">
            <p className={s.gHead}><span id="g-time" className={s.gLabel}>Hour</span><span className={s.gPicked}>{time.short}</span></p>
            <div className={s.hours}>
              {times.map((t) => (
                <label key={t.id} className={s.hour}>
                  <input type="radio" name="time" checked={look.time === t.id} onChange={() => change({ time: t.id })} />
                  <span className={s.hourBox}><SunGlyph id={t.id} />{t.name}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={s.estimate} id="estimate" aria-labelledby="h-est">
        <h2 id="h-est" className={s.estLead}>This room, the way you have it now</h2>
        <p className={s.big}>
          <span className={s.vh}>About {range(cost[0], cost[1])}</span>
          <span className={s.rupee} aria-hidden="true">₹</span>
          <span aria-hidden="true"><Num value={cost[0] / 1e5} /><span className={s.dash}>–</span><Num value={cost[1] / 1e5} /></span>
          <span className={s.unit} aria-hidden="true">lakh</span>
        </p>
        <div className={s.estGrid}>
          <ul className={s.lines}>
            <li><span className={s.lName}><i style={{ background: wall.hex }} />{wall.name}</span><span className={s.lNote}>{wall.note}, {roomFacts.wallSqft} sq ft at ₹{wall.rate[0]}–{wall.rate[1]}</span><span className={s.lFig}>{range(wallCost[0], wallCost[1])}</span></li>
            <li><span className={s.lName}><i style={{ background: floor.swatch }} />{floor.name}</span><span className={s.lNote}>{floor.note}, {roomFacts.floorSqft} sq ft at ₹{floor.rate[0]}–{floor.rate[1]}</span><span className={s.lFig}>{range(floorCost[0], floorCost[1])}</span></li>
            <li><span className={s.lName}><i style={{ background: sofa.hex }} />{sofa.name}</span><span className={s.lNote}>{sofa.note}, the sofa re-covered</span><span className={s.lFig}>{range(sofa.cost[0], sofa.cost[1])}</span></li>
          </ul>
          <div className={s.estSide}>
            <p className={s.costNote}>Three finishes for this {roomFacts.label}, with labour, at Lucknow rates, before GST. A guide, not a quote.</p>
            {naming === null ? (
              <div className={s.actions}>
                <button ref={saveBtn} type="button" className={s.primary} onClick={() => setNaming(already?.name ?? lookTitle(look))}>{already ? 'Rename saved look' : 'Save this look'}</button>
                <button type="button" className={s.secondary} onClick={share}>Share link</button>
                <Link className={s.send} href={`/enquiry/?look=${encodeLook(look)}`}>Send it with an enquiry <span aria-hidden="true">→</span></Link>
              </div>
            ) : (
              <form className={s.nameForm} onSubmit={(e) => { e.preventDefault(); save(naming) }}>
                <label htmlFor="look-name">Name this look</label>
                <div className={s.nameRow}>
                  <input id="look-name" ref={nameInput} value={naming} maxLength={40} onChange={(e) => setNaming(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setNaming(null) }} autoComplete="off" />
                  <button type="submit" className={s.primary}>Save</button>
                  <button type="button" className={s.secondary} onClick={() => setNaming(null)}>Cancel</button>
                </div>
                <p className={s.fine}>Kept in this browser only. No account, nothing uploaded.</p>
              </form>
            )}
            {shareUrl && (
              <p className={s.shareBox}><label htmlFor="share-url">Copy this link</label><input id="share-url" readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} /></p>
            )}
            <p className={s.note} role="status" aria-live="polite">{note}</p>
          </div>
        </div>

        <div className={s.saved} id="looks">
          <div className={s.savedHead}>
            <h3 className={s.h3}>Your looks</h3>
            <p className={s.savedHint}>
              {!savedReady || saved.length === 0
                ? 'Nothing saved yet. Save a look and it waits here, on this device.'
                : saved.length === 1
                  ? 'Save one more and you can put the two side by side.'
                  : comparing
                    ? 'Comparing two looks in the room above.'
                    : cmp.length === 1
                      ? 'Pick one more to compare.'
                      : 'Tick two looks to compare them in the room.'}
            </p>
          </div>
          {savedReady && saved.length > 0 && (
            <ul className={s.cards}>
              {saved.map((sv) => {
                const on = cmp.includes(sv.id)
                return (
                  <li key={sv.id} className={s.card} data-on={on}>
                    <button type="button" className={s.thumb} onClick={() => open(sv)} aria-label={`Open ${sv.name} in the room`}>
                      {sv.thumb ? <img src={sv.thumb} alt="" width={480} height={360} /> : <span className={s.thumbEmpty} />}
                    </button>
                    <div className={s.cardBody}>
                      <p className={s.cardName}>{sv.name}</p>
                      <p className={s.cardMeta}>{find.wall(sv.look.wall).name} · {find.floor(sv.look.floor).name} · {find.sofa(sv.look.sofa).name} · {find.time(sv.look.time).name}</p>
                      <div className={s.cardActions}>
                        <label className={s.check}><input type="checkbox" checked={on} onChange={() => toggleCmp(sv.id)} disabled={saved.length < 2} /><span>Compare</span></label>
                        <Link href={`/enquiry/?look=${encodeLook(sv.look)}`} className={s.textLink}>Enquire</Link>
                        <button type="button" className={s.textBtn} onClick={() => remove(sv)} aria-label={`Remove ${sv.name}`}>Remove</button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </section>
    </>
  )
}
