// Keyboard focus for controls that take themselves off the page when they are used: a filter chip, "Clear all",
// a list line's remove button. Left alone, the browser drops focus on <body> and a keyboard user starts again
// from the top of the page.
import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'

/**
 * Make the change, let React draw it, then give focus to what `find` returns.
 * If that is not on the page, focus goes to the main content rather than to <body>.
 * A key press (a click with detail 0) lets the page scroll to the new focus; a pointer press leaves the page still.
 */
export function changeThenFocus(e: MouseEvent, change: () => void, find: () => HTMLElement | null | undefined) {
  const byKey = e.detail === 0
  flushSync(change)
  const to = find()
  if (to) to.focus({ preventScroll: !byKey })
  else document.getElementById('main')?.focus({ preventScroll: true })
}

/** The first of these elements that is drawn (the catalogue keeps a table and a card for every series, one hidden). */
export function firstShown(selector: string): HTMLElement | undefined {
  return [...document.querySelectorAll<HTMLElement>(selector)].find((x) => x.getClientRects().length > 0)
}
