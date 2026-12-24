'use client'
// First screen and the scene that follows it: the table from above fills the screen, SALEEQA lies across the cloth
// under the plates, and scrolling lifts the cover and lays the table course by course.
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { formatINR } from '@rohit/kit/inr'
import { prefersReducedMotion } from '@rohit/kit/reduced-motion'
import imagesJson from '@/content/images.json'
import { allDishes, courses } from '@/content/menu'
import { nowIST, statusLine } from '@/lib/time'
import s from './Service.module.css'

const images = imagesJson as unknown as Record<string, ImgEntry>
const SETS = ['galouti', 'nihari', 'daldum', 'naan', 'biryani', 'jalebis']
const N = SETS.length
const LETTERS = 'SALEEQA'.split('')
const SIZES = '(orientation: portrait) 40vh, 80vw'
const items = SETS.map((f) => {
  const dish = allDishes.find((d) => d.frame === f)!
  const course = courses.find((c) => c.dishes.some((d) => d.id === dish.id))!
  return { f, dish, course }
})
const clamp = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3)
const inOut = (t: number) => { const x = clamp(t); return x * x * (3 - 2 * x) }

export function Service() {
  const root = useRef<HTMLElement | null>(null)
  const pin = useRef<HTMLDivElement | null>(null)
  const stage = useRef<HTMLDivElement | null>(null)
  const word = useRef<HTMLHeadingElement | null>(null)
  const hero = useRef<HTMLDivElement | null>(null)
  const cover = useRef<HTMLDivElement | null>(null)
  const steam = useRef<HTMLDivElement | null>(null)
  const sets = useRef<(HTMLDivElement | null)[]>([])
  const [k, setK] = useState(0)
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    setStatus(statusLine(nowIST()).text)
    const id = window.setTimeout(() => setReady(true), 500)
    return () => clearTimeout(id)
  }, [])

  useEffect(() => {
    const el = root.current
    const p = pin.current
    if (!el || !p || prefersReducedMotion()) return
    let raf = 0
    let mx = 0, my = 0, tx = 0, ty = 0
    let lastK = 0
    const apply = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const t = total > 0 ? clamp(-r.top / total) : 0
      const u = t * (N + 0.7)
      mx += (tx - mx) * 0.1
      my += (ty - my) * 0.1
      p.style.setProperty('--mx', mx.toFixed(4))
      p.style.setProperty('--my', my.toFixed(4))
      p.style.setProperty('--shift', inOut((u - 0.45) / 0.6).toFixed(4))
      if (word.current) word.current.style.opacity = String(1 - 0.84 * inOut((u - 0.08) / 0.6))
      if (hero.current) {
        const o = 1 - inOut(u / 0.28)
        hero.current.style.opacity = String(o)
        hero.current.style.visibility = o < 0.02 ? 'hidden' : 'visible'
      }
      if (cover.current) {
        const c = inOut((u - 0.1) / 0.58)
        cover.current.style.transform = `translate3d(${c * 13}%, ${c * -17}%, 0) scale(${1 + c * 0.8})`
        cover.current.style.opacity = String(1 - inOut((c - 0.4) / 0.6))
      }
      if (steam.current) steam.current.style.opacity = String(inOut((u - 0.95) / 0.3))
      for (let i = 0; i <= N; i++) {
        const node = sets.current[i]
        if (!node) continue
        const a = i === 0 ? 1 : ease((u - (i - 0.25)) / 0.42)
        const d = i === N ? 0 : inOut((u - (i + 0.72)) / 0.3)
        const o = a * (1 - d)
        node.style.opacity = o.toFixed(3)
        node.style.visibility = o < 0.01 ? 'hidden' : 'visible'
        const rot = (1 - a) * -11 + d * 7
        const sc = 1 + (1 - a) * 0.1 - d * 0.04
        node.style.transform = `translate3d(calc(var(--mx) * 14px), calc(var(--my) * 14px), 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`
      }
      const nk = Math.max(0, Math.min(N, Math.floor(u + 0.2)))
      if (nk !== lastK) { lastK = nk; setK(nk) }
      if (Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002) raf = requestAnimationFrame(apply)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(apply) }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
      kick()
    }
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    p.addEventListener('pointermove', move)
    const io = new IntersectionObserver(([e]) => { p.dataset.idle = e.isIntersecting ? 'false' : 'true' })
    io.observe(el)
    kick()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', kick)
      window.removeEventListener('resize', kick)
      p.removeEventListener('pointermove', move)
      io.disconnect()
    }
  }, [ready])

  const cur = k >= 1 ? items[k - 1] : null
  const cloth = images['cut/clothonly']
  const statics = images['cut/statics']
  const thali = images['cut/empty']
  const lid = images['table/cover']

  return (
    <section className={s.scene} ref={root} data-poster aria-label="Saleeqa: the table, laid course by course as you scroll">
      <div className={s.pin} ref={pin}>
        {cloth && <Picture img={cloth} alt="" sizes="(orientation: portrait) 70vh, 70vw" priority className={s.bg} placeholder="none" />}
        <div className={s.stage} ref={stage}>
          <h1 className={s.word} ref={word} aria-label="Saleeqa">
            {LETTERS.map((ch, i) => (
              <span key={i} aria-hidden="true" style={{ animationDelay: `${120 + i * 70}ms` }}>{ch}</span>
            ))}
          </h1>
          <div className={s.glow} aria-hidden="true" />
          {statics && (
            <div className={`${s.layer} ${s.statics}`}>
              <Picture img={statics} alt="A lit diya, a folded napkin in a brass ring and a tumbler of water on a peacock-green cloth, seen from above" sizes={SIZES} className={s.fill} placeholder="none" />
            </div>
          )}
          {thali && (
            <div className={`${s.layer} ${s.set}`} ref={(el) => { sets.current[0] = el }}>
              <Picture img={thali} alt="A brass thali with a fork and spoon beside it" sizes={SIZES} className={s.fill} placeholder="none" />
            </div>
          )}
          {ready && items.map((it, i) => images[`cut/${it.f}`] && (
            <div key={it.f} className={`${s.layer} ${s.set} ${s.later}`} ref={(el) => { sets.current[i + 1] = el }}>
              <Picture img={images[`cut/${it.f}`]} alt={`${it.dish.name}: ${it.dish.laid}`} sizes={SIZES} className={s.fill} placeholder="none" />
            </div>
          ))}
          {lid && (
            <div className={`${s.layer} ${s.cover}`} ref={cover}>
              <Picture img={lid} alt="A hammered brass cover over the plate" sizes={SIZES} className={s.fill} placeholder="none" />
            </div>
          )}
          <div className={s.steam} ref={steam} aria-hidden="true"><i /><i /><i /></div>
        </div>
        <div className={s.shade} aria-hidden="true" />

        <div className={s.hero} ref={hero}>
          <div>
            <p className={s.tag}>North Indian fine dining, served the proper way.</p>
            <p className={s.where}>Sunder Nagar Market, New Delhi{status ? ` · ${status}` : ''}</p>
          </div>
          <div className={s.acts}>
            <Link href="/book/" className={`btn ${s.cta}`}>Book a table</Link>
            <a href="#menu" className={s.cue}>
              <span>Scroll: the table is laid</span>
              <i aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className={s.card} data-on={cur ? 'true' : 'false'}>
          {cur && (
            <div key={cur.f} className={s.cardIn}>
              <p className={s.cCourse}>{cur.course.title} <span lang="hi">{cur.course.hindi}</span></p>
              <p className={s.cName}>{cur.dish.name}</p>
              <p className={s.cDesc}>{cur.dish.desc}</p>
              <p className={`${s.cPrice} tnum`}>{formatINR(cur.dish.price)}</p>
            </div>
          )}
          <div className={s.cFoot}>
            <span className={s.ticks} aria-hidden="true">{items.map((it, i) => <i key={it.f} data-on={i < k ? 'true' : 'false'} />)}</span>
            <a href="#menu" className={s.cLink} tabIndex={cur ? 0 : -1}>All 28 dishes</a>
          </div>
        </div>
      </div>
    </section>
  )
}
