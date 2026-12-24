'use client'
import { useEffect, useState, type ReactNode } from 'react'
import { SmoothScroll } from '@rohit/kit/smooth-scroll'

/** Lenis for mouse wheels only: touch scrolling stays native. */
export function Smooth({ children }: { children: ReactNode }) {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches)
  }, [])
  return (
    <SmoothScroll lerp={0.12} disabled={!fine}>
      {children}
    </SmoothScroll>
  )
}
