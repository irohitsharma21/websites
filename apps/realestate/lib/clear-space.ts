'use client'
// Keeps a floating button off the words. When the page comes to rest with text, a price or a control under the
// button's place, this says so, and the button steps aside until that place is clear again.
import { useEffect, useState, type RefObject } from 'react'

const CONTROL = 'a, button, input, select, textarea, label, [role=button], [role=switch], [data-clear]'

function covered(box: { left: number; top: number; right: number; bottom: number }, self: Element | null): boolean {
  const hits = (r: DOMRect) => r.width > 0 && r.right > box.left && r.left < box.right && r.bottom > box.top && r.top < box.bottom
  const range = document.createRange()
  for (const el of document.querySelectorAll('main *, footer *')) {
    if (self?.contains(el) || !hits(el.getBoundingClientRect())) continue
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    if (el.matches(CONTROL)) return true
    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue
      range.selectNodeContents(node)
      for (const r of range.getClientRects()) if (hits(r)) return true
    }
  }
  return false
}

export function useCovered(ref: RefObject<HTMLElement | null>, place: { right: number; bottom: number }): boolean {
  const [hit, setHit] = useState(false)
  const { right, bottom } = place
  useEffect(() => {
    let timer = 0
    let size = [0, 0]
    const check = () => {
      const b = ref.current
      if (!b) return
      // measured once at full size: the button may be narrower while it stands aside
      if (!size[0]) size = [b.scrollWidth, b.offsetHeight]
      const w = document.documentElement.clientWidth
      const pad = 8
      setHit(covered({ left: w - right - size[0] - pad, top: innerHeight - bottom - size[1] - pad, right: w - right + pad, bottom: innerHeight - bottom + pad }, b))
    }
    const soon = () => {
      clearTimeout(timer)
      timer = window.setTimeout(check, 140)
    }
    const resized = () => soon()
    soon()
    addEventListener('scroll', soon, { passive: true })
    addEventListener('resize', resized)
    const mo = new MutationObserver(soon)
    const main = document.querySelector('main')
    if (main) mo.observe(main, { childList: true, subtree: true })
    return () => {
      clearTimeout(timer)
      mo.disconnect()
      removeEventListener('scroll', soon)
      removeEventListener('resize', resized)
    }
  }, [ref, right, bottom])
  return hit
}
