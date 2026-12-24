'use client'
import { Picture, type ImgEntry } from '@rohit/kit/picture'
import { presets } from '@/content/room'
import { find } from '@/lib/look'
import s from '@/app/home.module.css'

/** The rooms are stacked with position: sticky, so a button the browser thinks is in view may lie under the next room.
 *  When the keyboard lands on one, bring its own room to the top. */
function uncover(e: React.FocusEvent<HTMLButtonElement>) {
  if (!e.currentTarget.matches(':focus-visible')) return
  const li = e.currentTarget.closest('li'), ol = li?.parentElement
  if (!li || !ol) return
  requestAnimationFrame(() => {
    const gap = (e: Element) => parseFloat(getComputedStyle(e).marginTop) || 0
    let top = ol.getBoundingClientRect().top + window.scrollY + gap(li)
    for (let p = li.previousElementSibling as HTMLElement | null; p; p = p.previousElementSibling as HTMLElement | null) top += p.offsetHeight + gap(p)
    window.scrollTo({ top, behavior: 'instant' })
  })
}

/** The studio's own three rooms: a dining room, a bedroom, a drawing room, as full pictures that stack over one another.
 *  A tap carries that room's finishes up into the room the visitor can change. */
export default function Looks({ images }: { images: Record<string, ImgEntry> }) {
  return (
    <ol className={s.looks}>
      {presets.map((p) => (
        <li key={p.id} className={s.look}>
          <div className={s.lookPic}>
            <div className={s.lookFrame}>
              <Picture img={images[p.id]} alt={`${p.alt}, at ${find.time(p.look.time).name}`} sizes="(max-width: 899px) 180vw, 120vw" />
              <h3 className={s.lookName}>{p.name}</h3>
            </div>
          </div>
          <div className={s.lookCard}>
            <p>{p.line}</p>
            <button type="button" className={s.lookBtn} onFocus={uncover} onClick={() => window.dispatchEvent(new CustomEvent('kamra:look', { detail: p.look }))}>
              Use these finishes in your room <span aria-hidden="true">↑</span>
            </button>
          </div>
        </li>
      ))}
    </ol>
  )
}
