import type { CSSProperties } from 'react'
import { frameById, srcSet } from '../content/frames'
import b from './Banner.module.css'

/** The top of an inner page: one picture edge to edge, with the page's name in giant type across its lower edge. */
export default function Banner({ id, word, size, pos = '50% 50%', tone = 'dark' }: { id: string; word: string; size: number; pos?: string; tone?: 'dark' | 'light' }) {
  const f = frameById(id)!
  return (
    <div className={b.banner}>
      <div className={b.pic} data-tone={tone} style={{ backgroundColor: f.color }}>
        <picture>
          <source type="image/avif" srcSet={srcSet(f, 'avif')} sizes="(max-width: 759px) 120vw, 100vw" />
          <source type="image/webp" srcSet={srcSet(f, 'webp')} sizes="(max-width: 759px) 120vw, 100vw" />
          <img src={`${f.src}-1080.webp`} alt={f.alt} width={f.w} height={f.h} fetchPriority="high" decoding="sync" style={{ objectPosition: pos }} />
        </picture>
      </div>
      <h1 className={b.word} style={{ '--size': `${size}vw` } as CSSProperties}>
        {word}
      </h1>
      <p className={b.cap}>
        Frame {f.n}, {f.title}. Stock photograph by {f.author}.
      </p>
    </div>
  )
}
