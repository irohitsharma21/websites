'use client'
// The home story: the ring stays in view while the text scrolls, and the camera pose is a pure function of
// scroll position, so scrolling back plays it backwards exactly.
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Stage, type StageHandle } from '@/components/ring/Stage'
import { METALS, metalById } from '@/lib/design'
import { POSES } from '@/lib/poses'
import type { Pose } from '@/lib/ring/scene'
import { setDesign, useDesign } from '@/lib/store'
import css from './Story.module.css'

const ORDER = ['hero', 'stone', 'claws', 'inside', 'metals'] as const
const Arrow = () => (
  <svg viewBox="0 0 28 10" width="28" height="10" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
    <path d="M0 5h27M22 1l5 4-5 4" />
  </svg>
)
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const mix = (a: Pose, b: Pose, t: number): Pose => ({
  yaw: a.yaw + (b.yaw - a.yaw) * t,
  pitch: a.pitch + (b.pitch - a.pitch) * t,
  zoom: a.zoom + (b.zoom - a.zoom) * t,
  focus: a.focus + (b.focus - a.focus) * t,
  free: a.free + (b.free - a.free) * t,
  drift: a.drift + (b.drift - a.drift) * t,
})

export function Story() {
  const stage = useRef<StageHandle>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const design = useDesign()
  const metal = metalById(design.metal)

  useEffect(() => {
    const root = wrap.current
    if (!root) return
    const blocks = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]'))
    let centres: number[] = []
    let raf = 0
    const measure = () => {
      centres = blocks.map((b) => {
        const r = b.getBoundingClientRect()
        return r.top + window.scrollY + r.height / 2
      })
      update()
    }
    const update = () => {
      raf = 0
      const wide = window.innerWidth >= 900
      const ref = window.scrollY + window.innerHeight * (wide ? 0.5 : 0.72)
      let i = 0
      while (i < centres.length - 2 && ref > centres[i + 1]) i++
      const span = centres[i + 1] - centres[i] || 1
      const f = Math.min(1, Math.max(0, (ref - centres[i]) / span))
      const t = ease((f - 0.22) / 0.56)
      stage.current?.setPose(mix(POSES[ORDER[i]], POSES[ORDER[i + 1]], t))
      setActive(f > 0.5 ? i + 1 : i)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(raf)
    }
  }, [])

  const still = active === 1 ? 'stone' : active === 2 ? 'claws' : active === 3 ? 'inside' : null

  return (
    <div className={css.story} ref={wrap}>
      <div className={css.stageCol}>
        <Stage ref={stage} className={css.stage} sizes="(min-width: 900px) 58vw, 100vw" priority still={still} hint={active === 0 || active === 4} />
      </div>
      <div className={css.chapters}>
        <section className={`${css.chapter} ${css.hero}`} data-chapter>
          <h1>A ring you can turn before it exists.</h1>
          <p>
            Ratti &amp; Tola makes rings to order in <span className="nb">C-Scheme</span>, Jaipur. This one is drawn live on your screen. Turn it, then change its metal, stone and size, and watch the
            price add up line by line.
          </p>
          <Link href="/make/" className="go">
            Make it yours <Arrow />
          </Link>
        </section>

        <section className={css.chapter} data-chapter>
          <h2>Fifty-seven facets, and nothing hidden behind them.</h2>
          <p>
            A round brilliant is cut so that light entering through the top is turned back by the pavilion and returned to your eye. The dark arrows you see face-on are
            your own reflection: the mark of a stone cut to the right angles.
          </p>
          <dl className={css.facts}>
            <div>
              <dt>Weight</dt>
              <dd className="num">1.00 ct</dd>
            </div>
            <div>
              <dt>Across</dt>
              <dd className="num">6.5 mm</dd>
            </div>
            <div>
              <dt>Grade</dt>
              <dd className="num">G · VS</dd>
            </div>
          </dl>
          <p className={css.aside}>Every stone of 0.30 carat or more leaves with its own independent lab certificate.</p>
        </section>

        <section className={css.chapter} data-chapter>
          <h2>Six claws, filed by hand.</h2>
          <p>
            Each claw is drawn from wire, soldered to the gallery rail and filed until it holds the girdle with the least metal that is safe. Six keep a round stone
            secure even if one is knocked. An oval takes four.
          </p>
          <p className={css.aside}>On a 22k ring the claws are 18k. Wedding-yellow gold is too soft to grip a stone for forty years.</p>
        </section>

        <section className={css.chapter} data-chapter>
          <h2>Inside the band, eighteen characters of your own.</h2>
          <p>
            A name, a date, a line only two people understand. It is cut with a hand graver, not a laser, so the letters catch the light. Hallmarked gold carries its
            purity mark here as well.
          </p>
          <Link href="/make/#engraving" className="go">
            Write yours <Arrow />
          </Link>
        </section>

        <section className={css.chapter} data-chapter>
          <h2>Five metals. Try each one on.</h2>
          <div className={css.metals} role="radiogroup" aria-label="Metal">
            {METALS.map((m) => (
              <label key={m.id} className={css.metal}>
                <input type="radio" name="home-metal" value={m.id} checked={design.metal === m.id} onChange={() => setDesign({ metal: m.id })} />
                <span className={css.swatch} style={{ background: m.swatch }} aria-hidden="true" />
                <span className={css.metalName}>{m.short}</span>
              </label>
            ))}
          </div>
          <p className={css.metalNote} aria-live="polite">
            <strong>
              {metal.name}, {metal.fineness}.
            </strong>{' '}
            {metal.note}
          </p>
          <Link href="/make/" className="go">
            Stone, size and engraving <Arrow />
          </Link>
        </section>
      </div>
    </div>
  )
}
