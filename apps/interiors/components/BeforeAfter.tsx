'use client'
import { useRef, useState } from 'react'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import s from '@/app/home.module.css'

/** The same room twice, split by a line. It opens itself as you scroll in; after that it is yours to drag. */
export default function BeforeAfter({ before, after }: { before: ImgEntry; after: ImgEntry }) {
  const [x, setX] = useState(50)
  const [touched, setTouched] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  return (
    <div className={s.ba} ref={box} data-touched={touched} style={touched ? ({ ['--x' as string]: `${x}%` }) : undefined}>
      <Picture img={before} alt="Before: the same room with white lime-wash walls, cream marble floor and an oat linen sofa at 1 pm" sizes="100vw" className={s.baPic} />
      <div className={s.baAfter}>
        <Picture img={after} alt="After: the room in bottle green with a walnut floor and a rust velvet sofa, lamps on at 8 pm" sizes="100vw" className={s.baPic} />
      </div>
      <div className={s.baLine} aria-hidden="true"><span /></div>
      <p className={`${s.baTag} ${s.baTagA}`} aria-hidden="true">As the builder left it</p>
      <p className={`${s.baTag} ${s.baTagB}`} aria-hidden="true">After, at 8 pm</p>
      <input className={s.baRange} type="range" min={3} max={97} step={0.5} value={x} aria-label="Drag to compare the room before and after"
        onChange={(e) => { setTouched(true); setX(Number(e.target.value)) }} />
    </div>
  )
}
