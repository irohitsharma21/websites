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
      <svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true">
        <path d="M9 4h10l3 8H6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M14 12v5M10 18h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  const noon = id === 'noon'
  return (
    <svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true">
      <path d="M2 17h24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M4 17a10 10 0 0 1 20 0" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 3" opacity=".6" />
      <circle cx={noon ? 14 : 6.2} cy={noon ? 7 : 11.2} r="3.2" fill="currentColor" />
    </svg>
  )
}

export default function Studio({ poster }: { poster: ImgEntry }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const comp = useRef<Compositor | null>(null)
  const [look, setLook] = useState<Look>(defaultLook)
  const lookRef = useRef(look)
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
      first = decodeLook(new URLSearchParams(window.location.search).get('look')) ?? decodeLook(window.localStorage.getItem(LAST_KEY)) ?? defaultLook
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
        { canvas: canvasRef.current, size: q === 'low' ? 1000 : 1600, webgl: gl.supported && !gl.software, plain: prefersReducedMotion(), onBusy: setBusy, onFirstFrame: () => setReady(true), onFail: () => setFailed(true) },
        lookRef.current,
      )
    }, 120)
    return () => { gone = true; window.clearTimeout(start); comp.current?.destroy(); comp.current = null }
  }, [])

  const say = useCallback((m: string) => { setNote(m); window.setTimeout(() => setNote((n) => (n === m ? '' : n)), 3200) }, [])

  const change = useCallback((patch: Partial<Look>) => {
    const next = { ...lookRef.current, ...patch }
    lookRef.current = next
    setLook(next)
    setCmp([])
    setShareUrl('')
    comp.current?.setCompare(null)
    comp.current?.set(next)
    try {
      window.localStorage.setItem(LAST_KEY, encodeLook(next))
      window.history.replaceState(null, '', `?look=${encodeLook(next)}`)
    } catch {}
  }, [])

  // the studio's presets further down the page hand their look to the room
  useEffect(() => {
    const on = (e: Event) => {
      const l = (e as CustomEvent<Look>).detail
      if (!l) return
      stageRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
      window.setTimeout(() => change(l), prefersReducedMotion() ? 0 : 520)
    }
    window.addEventListener('kamra:look', on)
    return () => window.removeEventListener('kamra:look', on)
  }, [change])

  // compare: two saved looks, split by a line the visitor drags
  const pair = cmp.length === 2 ? (cmp.map((id) => saved.find((x) => x.id === id)).filter(Boolean) as SavedLook[]) : []
  const comparing = pair.length === 2
  const uvSplit = useCallback((pct: number) => {
    const el = stageRef.current
    const r = el ? el.clientWidth / Math.max(1, el.clientHeight) : 4 / 3
    const visible = Math.min(1, r / (4 / 3))
    return 0.5 + (pct / 100 - 0.5) * visible
  }, [])
  useEffect(() => {
    if (!comp.current) return
    if (comparing) comp.current.setCompare({ a: pair[0].look, b: pair[1].look, split: uvSplit(split) })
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

  const cost = lookCost(look)
  const already = saved.find((x) => sameLook(x.look, look))

  const save = (name: string) => {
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
  const open = (sv: SavedLook) => { change(sv.look); stageRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }) }
  const remove = (sv: SavedLook) => { setSaved((p) => p.filter((x) => x.id !== sv.id)); setCmp((c) => c.filter((x) => x !== sv.id)); say(`Removed “${sv.name}”.`) }

  useEffect(() => { if (naming !== null) nameInput.current?.select() }, [naming !== null]) // eslint-disable-line react-hooks/exhaustive-deps

  const wall = find.wall(look.wall), floor = find.floor(look.floor), sofa = find.sofa(look.sofa), time = find.time(look.time)

  return (
    <section className={s.studio} id="room" aria-label="The room">
      <div className={s.grid}>
        <div className={s.intro}>
          <h1 className={s.h1}>Change the room before you build it.</h1>
          <p className={s.lede}>Kamra means room. This one is a drawing room in Gomti Nagar. Pick its finishes and the hour, then send us the one you like.</p>
        </div>
        <div className={s.stageCol}>
          <div className={s.stage} ref={stageRef} data-ready={ready} data-comparing={comparing}>
            <Picture img={poster} alt="A drawing room with a camelback sofa, a round marble table, a potted plant and a tall teak window, in morning sun" sizes="(max-width: 599px) 134vw, (max-width: 899px) 100vw, 66vw" priority className={s.poster} placeholder="color" />
            <canvas ref={canvasRef} className={s.canvas} role="img" aria-label={`The room now: ${wall.name} walls, ${floor.name.toLowerCase()} floor, sofa in ${sofa.name.toLowerCase()}, at ${time.name}.`} />
            <div className={s.loadbar} data-on={busy && ready} aria-hidden="true" />
            {comparing && (
              <>
                <div className={s.divider} style={{ left: `${split}%` }} aria-hidden="true"><span /></div>
                <input className={s.range} type="range" min={4} max={96} step={0.5} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-label={`Compare: drag to show more of ${pair[0].name} or ${pair[1].name}`} />
                <p className={`${s.tag} ${s.tagA}`}>{pair[0].name}</p>
                <p className={`${s.tag} ${s.tagB}`}>{pair[1].name}</p>
              </>
            )}
          </div>
          <p className={s.caption} data-quiet={!comparing && !failed}>
            {comparing ? (
              <>
                Two saved looks, same camera. Drag the line.{' '}
                <button type="button" className={s.textBtn} onClick={() => setCmp([])}>Stop comparing</button>
              </>
            ) : failed ? (
              'The live room could not start on this device, so this is a still. The schedule and enquiry still work.'
            ) : (
              <>One fixed camera, 24 mm. Rendered, not sketched: the light and shadows are the room’s own.</>
            )}
          </p>
        </div>

        <div className={s.sheet}>

          <div className={s.schedule}>
            <fieldset className={s.row}>
              <legend className={s.legend}>Wall</legend>
              <div className={s.swatches}>
                {walls.map((w) => (
                  <label key={w.id} className={s.swatch} style={{ ['--c' as string]: w.hex }} title={w.name}>
                    <input type="radio" name="wall" checked={look.wall === w.id} onChange={() => change({ wall: w.id })} />
                    <span className={s.chip} />
                    <span className={s.vh}>{w.name}</span>
                  </label>
                ))}
              </div>
              <p className={s.picked}><b>{wall.name}</b> {wall.note} <span className={s.rate}>₹{wall.rate[0]}–{wall.rate[1]} / sq ft</span></p>
            </fieldset>

            <fieldset className={s.row}>
              <legend className={s.legend}>Floor</legend>
              <div className={s.swatches}>
                {floors.map((f) => (
                  <label key={f.id} className={s.swatch} style={{ ['--c' as string]: f.swatch }} title={f.name}>
                    <input type="radio" name="floor" checked={look.floor === f.id} onChange={() => change({ floor: f.id })} />
                    <span className={`${s.chip} ${s['f_' + f.id]}`} />
                    <span className={s.vh}>{f.name}</span>
                  </label>
                ))}
              </div>
              <p className={s.picked}><b>{floor.name}</b> {floor.note} <span className={s.rate}>₹{floor.rate[0]}–{floor.rate[1]} / sq ft</span></p>
            </fieldset>

            <fieldset className={s.row}>
              <legend className={s.legend}>Sofa</legend>
              <div className={s.swatches}>
                {sofas.map((f) => (
                  <label key={f.id} className={s.swatch} style={{ ['--c' as string]: f.hex }} title={f.name}>
                    <input type="radio" name="sofa" checked={look.sofa === f.id} onChange={() => change({ sofa: f.id })} />
                    <span className={`${s.chip} ${s.cloth}`} />
                    <span className={s.vh}>{f.name}</span>
                  </label>
                ))}
              </div>
              <p className={s.picked}><b>{sofa.name}</b> {sofa.note} <span className={s.rate}>{formatINR(sofa.cost[0])}–{formatINR(sofa.cost[1]).slice(1)} re-covered</span></p>
            </fieldset>

            <fieldset className={s.row}>
              <legend className={s.legend}>Hour</legend>
              <div className={s.hours}>
                {times.map((t) => (
                  <label key={t.id} className={s.hour}>
                    <input type="radio" name="time" checked={look.time === t.id} onChange={() => change({ time: t.id })} />
                    <span className={s.hourBox}><SunGlyph id={t.id} />{t.name}</span>
                  </label>
                ))}
              </div>
              <p className={s.picked}><b>{time.name}</b> {time.note}</p>
            </fieldset>
          </div>

          <div className={s.cost}>
            <p className={s.costFig}>{formatINR(cost[0])} – {formatINR(cost[1])}</p>
            <p className={s.costNote}>Rough cost of these three finishes in this {roomFacts.label}, with labour, at Lucknow rates, before GST. A guide, not a quote.</p>
          </div>

          {naming === null ? (
            <div className={s.actions}>
              <button type="button" className={s.primary} onClick={() => setNaming(already?.name ?? lookTitle(look))}>{already ? 'Rename saved look' : 'Save this look'}</button>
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
          <p className={s.ledeLow}>Kamra means room. This one is a drawing room in Gomti Nagar: one fixed camera, rendered, with the room’s own light and shadows.</p>
        </div>
      </div>

      <div className={s.saved} id="looks">
        <div className={s.savedHead}>
          <h2 className={s.h2}>Your looks</h2>
          <p className={s.savedHint}>
            {!savedReady || saved.length === 0
              ? 'Nothing saved yet. Save a look above and it waits here, on this device.'
              : saved.length === 1
                ? 'Save one more and you can put the two side by side.'
                : comparing
                  ? 'Comparing two looks in the picture above.'
                  : cmp.length === 1
                    ? 'Pick one more to compare.'
                    : 'Tick two looks to compare them in the picture.'}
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
  )
}
