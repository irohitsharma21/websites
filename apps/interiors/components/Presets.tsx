'use client'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { presets } from '@/content/room'
import { find } from '@/lib/look'
import s from '@/app/home.module.css'

/** The studio's own three looks. A click puts the look into the room above (Studio listens for the event). */
export default function Presets({ images }: { images: Record<string, ImgEntry> }) {
  return (
    <ul className={s.presets}>
      {presets.map((p, i) => (
        <li key={p.id} className={s.preset}>
          <button type="button" className={s.presetBtn} onClick={() => window.dispatchEvent(new CustomEvent('kamra:look', { detail: p.look }))}>
            <span className={s.presetPic}>
              <Picture img={images[p.id]} alt={`${p.name}: ${find.wall(p.look.wall).name} walls, ${find.floor(p.look.floor).name.toLowerCase()}, sofa in ${find.sofa(p.look.sofa).name.toLowerCase()}, at ${find.time(p.look.time).name}`} sizes={i === 0 ? '(max-width: 899px) 100vw, 58vw' : '(max-width: 899px) 100vw, 38vw'} />
            </span>
            <span className={s.presetText}>
              <span className={s.presetName}>{p.name}</span>
              <span className={s.presetLine}>{p.line}</span>
              <span className={s.presetGo}>Put it in the room <span aria-hidden="true">↑</span></span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
