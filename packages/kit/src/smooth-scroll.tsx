'use client'
import Lenis from 'lenis'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { prefersReducedMotion } from './reduced-motion'

const Ctx = createContext<Lenis | null>(null)

/** The Lenis instance, or null (reduced motion, not mounted yet, or smooth scroll disabled). */
export function useLenis(): Lenis | null {
  return useContext(Ctx)
}

export interface SmoothScrollProps {
  children: ReactNode
  /** 0.05 = heavy and slow, 0.15 = light and quick. */
  lerp?: number
  wheelMultiplier?: number
  /** Leave false: native touch scrolling is already smooth and must stay native on phones. */
  syncTouch?: boolean
  disabled?: boolean
}

/**
 * Smooth wheel scrolling for pointer devices. Does nothing when the visitor prefers reduced motion.
 * Import 'lenis/dist/lenis.css' once in the app's root layout.
 */
export function SmoothScroll({ children, lerp = 0.11, wheelMultiplier = 1, syncTouch = false, disabled = false }: SmoothScrollProps) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  useEffect(() => {
    if (disabled || prefersReducedMotion()) return
    const instance = new Lenis({ lerp, wheelMultiplier, syncTouch, anchors: true, autoRaf: false })
    let raf = 0
    const loop = (t: number) => {
      instance.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    setLenis(instance)
    return () => {
      cancelAnimationFrame(raf)
      instance.destroy()
      setLenis(null)
    }
  }, [lerp, wheelMultiplier, syncTouch, disabled])
  return <Ctx.Provider value={lenis}>{children}</Ctx.Provider>
}
