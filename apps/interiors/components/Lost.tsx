'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import s from './lost.module.css'

/** The 404 room: "404" is painted on its wall, and the visitor can put the lamp on. */
export default function Lost({ day, night }: { day: ImgEntry; night: ImgEntry }) {
  const [lamp, setLamp] = useState(false)
  return (
    <main id="main" className={s.lost}>
      <div className={s.room} data-lamp={lamp}>
        <Picture img={day} alt="A dark green room with 404 painted across the back wall, a linen sofa standing in front of it and a window on the left" sizes="(max-width: 599px) 130vw, (max-width: 1100px) 110vw, 100vw" priority className={s.pic} placeholder="color" />
        <Picture img={night} alt="" sizes="(max-width: 599px) 130vw, (max-width: 1100px) 110vw, 100vw" className={`${s.pic} ${s.night}`} placeholder="none" />
      </div>
      <div className={s.card}>
        <h1 className={s.h}>This room is not on the plan.</h1>
        <p className={s.p}>The page has moved, or was never built. Put the lamp on, or go back to a room you can change.</p>
        <div className={s.acts}>
          <Link href="/" className={s.back}>Back to the room <span aria-hidden="true">→</span></Link>
          <button type="button" role="switch" aria-checked={lamp} className={s.switch} onClick={() => setLamp((v) => !v)}>
            <span className={s.plate} aria-hidden="true"><i /></span>Lamp
          </button>
        </div>
      </div>
    </main>
  )
}
