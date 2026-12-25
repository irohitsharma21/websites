'use client'
// A link that opens a sample inside the viewer (/view/<slug>/). The viewer keeps a bar on top with a way back,
// so a visitor who opens a sample is never left on it with no route home.
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { rememberPlace } from './place'

type Props = { slug: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel'>

export function ViewLink({ slug, children, onClick, ...rest }: Props) {
  return (
    <a
      href={`/view/${slug}/`}
      onClick={(e) => {
        rememberPlace()
        onClick?.(e)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
