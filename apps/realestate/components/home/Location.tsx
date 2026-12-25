'use client'

import { useEffect, useRef, useState } from 'react'
import { Picture } from '@rohit/kit/picture'
import { project } from '@/content/project'
import { pictures } from '@/lib/pictures'
import s from './location.module.css'

const place = (id: string) => project.places.find((p) => p.id === id)!

/** Stops along the one drawn route, in the order the road reaches them. */
const STOPS = [
  { id: 'metro', at: 0.8 },
  { id: 'gcr', at: 1.2 },
  { id: 'cyber', at: 2 },
  { id: 'igi', at: 2.7 },
]

const ROUTE =
  'M560 690 C680 670 770 590 820 470 C850 380 780 270 560 210 C640 150 720 100 790 40'

export default function Location() {
  const ref = useRef<HTMLElement>(null)
  // Drawn by default, so the map is complete without JavaScript or with reduced motion.
  const [state, setState] = useState<'drawn' | 'waiting' | 'drawing'>('drawn')

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < innerHeight * 0.6) return
    setState('waiting')
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        setState('drawing')
        io.disconnect()
      },
      { rootMargin: '0px 0px -35% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} className={s.section} data-ground="blue" data-state={state} aria-labelledby="location-title">
      <Picture img={pictures.city} alt="" sizes="max(100vw, 760px)" className={s.view} imgClassName={s.photo} />
      <div className={`wrap ${s.head}`}>
        <h2 id="location-title" className={s.title}>
          One road out, and the city is on it.
        </h2>
        <p className={s.lede}>
          {project.name} stands in {project.locality}, {project.city}.
        </p>
      </div>

      <figure className={s.figure}>
        <svg
          className={s.map}
          viewBox="0 0 1000 900"
          role="img"
          aria-label="Drawn map: from Surmai along Golf Course Extension Road to the Sector 55–56 metro station, up Golf Course Road to Cyber City, then NH-48 to IGI Airport."
        >
          <g className={s.roads}>
            <path d="M820 470 C770 590 680 670 560 690 S360 740 250 740 C150 740 80 700 0 640" />
            <path d="M820 470 C850 380 780 270 560 210" />
            <path d="M-900 1000 L0 640 C200 520 420 310 560 210 C640 150 720 100 790 40 L900 -60" />
            <path d="M400 380 C370 520 290 620 250 740 S215 850 208 885" />
            <path d="M820 470 L1300 560" />
          </g>
          <path className={s.metro} d="M790 462 C815 385 755 300 566 240" />
          <path className={s.route} d={ROUTE} pathLength={1} />

          <g className={s.stops}>
            <circle cx="820" cy="470" r="9" style={{ transitionDelay: '0.8s' }} />
            <circle cx="560" cy="210" r="9" style={{ transitionDelay: '2s' }} />
            <circle cx="790" cy="40" r="9" style={{ transitionDelay: '2.7s' }} />
          </g>

          <g className={s.labels}>
            <text x="768" y="428" textAnchor="end">Metro</text>
            <text x="768" y="464" textAnchor="end">Sector 55–56</text>
            <text x="744" y="252">Golf Course Road</text>
            <text x="536" y="200" textAnchor="end">Cyber City</text>
            <text x="764" y="44" textAnchor="end">IGI Airport</text>
            <text x="180" y="490" textAnchor="middle">NH-48</text>
            <text x="225" y="850">Sohna Road</text>
            <text x="600" y="752">Golf Course Extension Road</text>
          </g>

          <g className={s.site}>
            <rect className={s.tower} x="530" y="560" width="60" height="130" />
            <path className={s.tower} d="M530 592h60M530 625h60M530 658h60M560 560v130" />
            <rect className={s.window} x="530" y="592" width="30" height="33" />
            <text x="506" y="622" textAnchor="end">Surmai</text>
          </g>
        </svg>
        <figcaption className={`wrap ${s.caption}`}>Drawing, not to scale. {project.placesNote}</figcaption>
      </figure>

      <ul className={`wrap ${s.times}`}>
        {STOPS.map(({ id, at }) => {
          const p = place(id)
          return (
            <li key={id} style={{ transitionDelay: `${at}s` }}>
              <span className={s.minutes}>{p.minutes}</span>
              <span className={s.where}>
                <span>minutes, about {p.km} km</span>
                <strong>{p.name}</strong>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
