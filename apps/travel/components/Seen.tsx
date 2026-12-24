'use client'
import { useRef, type ReactNode } from 'react'
import { useInView } from '@rohit/kit/in-view'

/** Marks its element data-seen="true" once it scrolls into view; each section styles its own entrance. */
export function Seen({ children, className, as: Tag = 'div', id }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'ul' | 'figure'; id?: string }) {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { rootMargin: '0px 0px -18% 0px' })
  const T = Tag as 'div'
  return <T ref={ref as React.RefObject<HTMLDivElement>} id={id} className={className} data-seen={seen}>{children}</T>
}
