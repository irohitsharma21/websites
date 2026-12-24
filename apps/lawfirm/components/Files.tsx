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
  /** the eighth file holds sentences to choose from instead of a summary */
  links?: { href: string; said: string }[]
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
              {p.links ? (
                <ul className={f.inAsk}>
                  {p.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} tabIndex={isOpen ? 0 : -1} prefetch={false}>
                        “{l.said}”
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <p className={f.inSum}>{p.summary}</p>
                  <p className={f.inAt}>
                    <span>Heard at</span> {p.heardAt}
                  </p>
                </>
              )}
              <Link href={p.links ? '/find/' : `/practice/${p.slug}/`} className={f.inGo} tabIndex={isOpen ? 0 : -1} prefetch={false}>
                {p.links ? 'All the situations' : 'Read this chapter'}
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
    </ul>
  )
}
