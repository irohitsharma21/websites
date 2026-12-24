'use client'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { presets } from '@/content/room'
import { find } from '@/lib/look'
import s from '@/app/home.module.css'

/** The studio's own three rooms, as full pictures that stack over one another. A tap puts one into the room. */
export default function Looks({ images }: { images: Record<string, ImgEntry> }) {
  return (
    <ol className={s.looks}>
      {presets.map((p) => (
        <li key={p.id} className={s.look}>
          <div className={s.lookPic}>
            <div className={s.lookFrame}>
              <Picture img={images[p.id]} alt={`${p.name}: ${find.wall(p.look.wall).name} walls, ${find.floor(p.look.floor).name.toLowerCase()}, sofa in ${find.sofa(p.look.sofa).name.toLowerCase()}, at ${find.time(p.look.time).name}`} sizes="(max-width: 899px) 180vw, 120vw" />
              <h3 className={s.lookName}>{p.name}</h3>
            </div>
          </div>
          <div className={s.lookCard}>
            <p>{p.line}</p>
            <button type="button" className={s.lookBtn} onClick={() => window.dispatchEvent(new CustomEvent('kamra:look', { detail: p.look }))}>
              Put it in the room <span aria-hidden="true">↑</span>
            </button>
          </div>
        </li>
      ))}
    </ol>
  )
}
