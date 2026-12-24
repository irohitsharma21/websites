import type { CSSProperties } from 'react'
import f from './files.module.css'

/** The cover of a brief as a still picture, for the head of its chapter. */
export function FileCover({ name, stamp, cover, tilt, className = '' }: { name: string; stamp: string; cover: string; tilt: number; className?: string }) {
  return (
    <div className={`${f.file} ${f.fixed} ${className}`} style={{ '--cover': cover, '--tilt': `${tilt}deg` } as CSSProperties} aria-hidden="true">
      <div className={f.cover}>
        <span className={f.punch} />
        <span className={f.label}>
          <span className={f.labelFirm}>Raizada Kidwai &amp; Bhalla</span>
          <span className={f.labelName}>{name}</span>
        </span>
        <span className={f.stamp}>
          <span>{stamp}</span>
        </span>
        <span className={f.tapeH} />
        <span className={f.tapeV} />
        <span className={f.wax}>&amp;</span>
      </div>
    </div>
  )
}
