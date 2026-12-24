'use client'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Site chrome is left off the share-image route, which is a 1200×630 poster and nothing else. */
export function OffOg({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/'
  if (pathname.startsWith('/og')) return null
  return <>{children}</>
}
