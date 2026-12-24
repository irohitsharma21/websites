export interface Box { x: number; y: number; w: number; h: number }
export const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Where a picture of aspect ratio `ar` sits when it is full screen in a W x H viewer. One source of truth for the viewer and the preloader. */
export function fitBox(ar: number, W: number, H: number): Box {
  const phone = W < 760
  const top = phone ? 60 : 72
  const bottom = phone ? 168 : 112
  const side = phone ? 0 : 96
  const aw = Math.max(40, W - side * 2)
  const ah = Math.max(40, H - top - bottom)
  let w = aw
  let h = w / ar
  if (h > ah) {
    h = ah
    w = h * ar
  }
  return { x: side + (aw - w) / 2, y: top + (ah - h) / 2, w, h }
}

/** Transform that makes a box drawn at `to` look as if it sat at `from` (transform-origin: centre). */
export function flip(from: { left: number; top: number; width: number; height: number }, to: Box): string {
  const dx = from.left + from.width / 2 - (to.x + to.w / 2)
  const dy = from.top + from.height / 2 - (to.y + to.h / 2)
  return `translate(${dx}px, ${dy}px) scale(${from.width / to.w}, ${from.height / to.h})`
}
