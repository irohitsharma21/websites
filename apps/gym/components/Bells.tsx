'use client'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { Picture } from '@rohit/kit/picture'
import { groupIN } from '@rohit/kit/inr'
import images from '@/content/images.json'
import { plans, type PlanId } from '@/content/gym'
import s from './Bells.module.css'

const LOOK: Record<PlanId, { bell: 'black' | 'chalk' | 'yellow'; w: number }> = {
  // w: how wide the bell is drawn, from its price. The dearer the plan, the heavier the bell.
  floor: { bell: 'black', w: 0.66 },
  coached: { bell: 'chalk', w: 0.8 },
  unlimited: { bell: 'yellow', w: 0.89 },
  team: { bell: 'black', w: 1 },
  foundations: { bell: 'chalk', w: 0.86 },
}

/** Free fall, a hit, one short rock, still. Sampled so the compositor can play it alone. */
function drop(h: number): Keyframe[] {
  const out: Keyframe[] = []
  const N = 32
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const fall = t < 0.34 ? 1 - (t / 0.34) ** 2 : 0
    const u = t - 0.34
    const hop = u > 0 && u < 0.2 ? 0.045 * Math.sin((u / 0.2) * Math.PI) : 0
    const rock = u > 0 ? 3.4 * Math.exp(-7 * u) * Math.sin(20 * u) : 0
    out.push({ offset: t, transform: `translateY(${(-(fall + hop) * h).toFixed(1)}px) rotate(${rock.toFixed(2)}deg)` })
  }
  return out
}

/** The price list, standing on the platform: five kettlebells with the price painted on, dropped one after another. */
export default function Bells() {
  const root = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const ul = root.current
    if (!ul || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const items = [...ul.children] as HTMLElement[]
    const bell = (li: HTMLElement) => li.querySelector<HTMLElement>('[data-bell]')!
    // Only the ones still below the screen are lifted, so nothing already in view ever disappears.
    const waiting = items.filter((li) => li.getBoundingClientRect().top > window.innerHeight)
    for (const li of waiting) bell(li).style.opacity = '0'
    let lastAt = 0
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue
          io.unobserve(e.target)
          const li = e.target as HTMLElement
          const b = bell(li)
          const at = Math.max(performance.now(), lastAt + 130)
          lastAt = at
          const delay = at - performance.now()
          b.style.opacity = ''
          b.animate(drop(b.offsetHeight * 0.9), { duration: 880, delay, fill: 'backwards', easing: 'linear' })
          b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, delay, fill: 'backwards' })
          li.querySelector('[data-dust]')?.animate(
            [
              { opacity: 0, transform: 'scale(.35,.3)' },
              { opacity: 0.95, transform: 'scale(.75,.8)', offset: 0.12 },
              { opacity: 0, transform: 'scale(1.5,1.25)' },
            ],
            { duration: 1300, delay: delay + 290, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'backwards' },
          )
        }
      },
      { threshold: 0.25 },
    )
    for (const li of waiting) io.observe(li)
    return () => {
      io.disconnect()
      for (const li of waiting) bell(li).style.opacity = ''
    }
  }, [])
  return (
    <ul ref={root} className={s.bells}>
      {plans.map((p) => {
        const { bell, w } = LOOK[p.id]
        return (
          <li key={p.id} className={s.item} style={{ ['--w' as string]: w }}>
            <Link href={`/trial/?plan=${p.id}`} className={s.stand} data-c={bell}>
              <span className={s.dust} data-dust="" aria-hidden="true" />
              <span className={s.bell} data-bell="">
                <span className={s.rock}>
                  <Picture img={images[`kit/bell-${bell}`]} alt="" sizes="(min-width: 900px) 24vw, 60vw" />
                  <span className={`${s.price} num`}>
                    <span className={s.rs}>₹</span>
                    {groupIN(p.price)}
                  </span>
                </span>
              </span>
              <span className="sr">
                {' '}
                {p.per}. Try {p.name} free
              </span>
            </Link>
            <div className={s.text}>
              <div className={s.name}>
                <h3 className="display2">{p.name}</h3>
                <p className={s.per}>{p.per}</p>
              </div>
              <p className={s.line}>{p.line}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
