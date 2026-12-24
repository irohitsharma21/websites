'use client'
import type { ReactNode } from 'react'
import { SmoothScroll } from '@rohit/kit/smooth-scroll'

export function Smooth({ children }: { children: ReactNode }) {
  return <SmoothScroll lerp={0.1}>{children}</SmoothScroll>
}
