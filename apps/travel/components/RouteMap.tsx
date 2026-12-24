'use client'
import { useRef } from 'react'
import { useInView } from '@rohit/kit/in-view'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { groupIN } from '@rohit/kit/inr'
import images from '../content/images.json'
import { CAMP_I, R, RELIEF, RELIEF_LINE, STOPS } from '../content/hampta'
import s from './RouteMap.module.css'

const relief = (images as unknown as Record<string, ImgEntry>)['relief']
const POS = ['b', 't', 't', 'b', 'r', 'r']

export function RouteMap() {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { rootMargin: '0px 0px -25% 0px' })
  return (
    <figure ref={ref} className={s.fig} data-seen={seen}>
      <div className={s.frame}>
        <Picture img={relief} alt="Relief map of the Hampta Pass route from Jobra to Chhatru. North is up. No boundaries are drawn." sizes="(max-width: 900px) 100vw, 720px" placeholder="blur" />
        <svg className={s.svg} viewBox={`0 0 ${RELIEF.w} ${RELIEF.h}`} aria-hidden="true">
          <polyline points={RELIEF_LINE} pathLength={1} className={s.case} />
          <polyline points={RELIEF_LINE} pathLength={1} className={s.line} />
          {CAMP_I.map((ci, i) => (
            <circle key={i} cx={R.reliefUV[ci][0] * RELIEF.w} cy={R.reliefUV[ci][1] * RELIEF.h} r="10" className={s.dot} style={{ transitionDelay: `${0.25 + (R.camps[i].km / R.totalKm) * 1.5}s` }} />
          ))}
        </svg>
        {CAMP_I.map((ci, i) => (
          <span key={i} className={s.tag} data-pos={POS[i]} style={{ left: `${R.reliefUV[ci][0] * 100}%`, top: `${R.reliefUV[ci][1] * 100}%`, transitionDelay: `${0.35 + (R.camps[i].km / R.totalKm) * 1.5}s` }}>
            {STOPS[i].name} <em className="num">{groupIN(STOPS[i].alt)}</em>
          </span>
        ))}
      </div>
      <figcaption className={s.cap}>
        The ground is drawn from open elevation data; the line is the walking route between the real camps. North is up. Kullu is the green side, Lahaul the brown.
      </figcaption>
    </figure>
  )
}
