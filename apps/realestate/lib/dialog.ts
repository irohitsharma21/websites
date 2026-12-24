'use client'
import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Modal behaviour for a sheet or panel: focus moves in, Tab stays inside, Escape closes, the page behind
 * does not scroll, and focus goes back to where it came from. Does nothing while `active` is false.
 */
export function useModal(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void, opts: { lockScroll?: boolean; trap?: boolean } = {}) {
  const { lockScroll = true, trap = true } = opts
  useEffect(() => {
    if (!active) return
    const el = ref.current
    if (!el) return
    const previous = document.activeElement as HTMLElement | null
    const first = el.querySelector<HTMLElement>('[data-autofocus]') ?? el.querySelector<HTMLElement>(FOCUSABLE) ?? el
    first.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !trap) return
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetParent !== null || n === document.activeElement)
      if (items.length === 0) {
        e.preventDefault()
        return
      }
      const firstItem = items[0]
      const lastItem = items[items.length - 1]
      if (e.shiftKey && (document.activeElement === firstItem || !el.contains(document.activeElement))) {
        e.preventDefault()
        lastItem.focus()
      } else if (!e.shiftKey && (document.activeElement === lastItem || !el.contains(document.activeElement))) {
        e.preventDefault()
        firstItem.focus()
      }
    }
    document.addEventListener('keydown', onKey, true)
    const root = document.documentElement
    const prevOverflow = root.style.overflow
    if (lockScroll) root.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey, true)
      if (lockScroll) root.style.overflow = prevOverflow
      if (previous && document.contains(previous)) previous.focus({ preventScroll: true })
    }
    // onClose is expected to be stable enough; re-running on every render would steal focus
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ref, lockScroll, trap])
}
