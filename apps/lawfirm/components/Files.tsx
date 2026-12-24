'use client'
import { useState, type CSSProperties } from 'react'
import Link from 'next/link'
import f from './files.module.css'

export interface FileItem {
  slug: string
  name: string
  summary: string
  heardAt: string
  stamp: string
  cover: string
  tilt: number
}

/** Seven briefs on the table. Each cover turns on its tape hinge, like the first page of a file. */
export function Files({ items }: { items: FileItem[] }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <ul className={f.files}>
      {items.map((p) => {
        const isOpen = open === p.slug
        return (
          <li key={p.slug} className={f.file} data-open={isOpen || undefined} style={{ '--cover': p.cover, '--tilt': `${p.tilt}deg` } as CSSProperties}>
            <div className={f.inside}>
              <p className={f.inName}>{p.name}</p>
              <p className={f.inSum}>{p.summary}</p>
              <p className={f.inAt}>
                <span>Heard at</span> {p.heardAt}
              </p>
              <Link href={`/practice/${p.slug}/`} className={f.inGo} tabIndex={isOpen ? 0 : -1} prefetch={false}>
                Read this chapter
              </Link>
            </div>
            <button type="button" className={f.cover} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : p.slug)}>
              <span className={f.punch} />
              <span className={f.label}>
                <span className={f.labelFirm} aria-hidden="true">
                  Raizada Kidwai &amp; Bhalla
                </span>
                <span className={f.labelName}>{p.name}</span>
                <span className="sr">, {isOpen ? 'close' : 'open'} the file</span>
              </span>
              <span className={f.stamp} aria-hidden="true">
                <span>{p.stamp}</span>
              </span>
              <span className={f.tapeH} />
              <span className={f.tapeV} />
              <span className={f.wax} aria-hidden="true">
                &amp;
              </span>
            </button>
          </li>
        )
      })}
      <li className={`${f.file} ${f.ask}`}>
        <Link href="/find/" className={f.askIn}>
          <span className={f.askQ}>Not sure which file is yours?</span>
          <span className={f.askA}>Tell the finder what has happened</span>
        </Link>
      </li>
    </ul>
  )
}
