'use client'
// The current design, shared by the ring and the configurator, kept across pages and visits.
import { useSyncExternalStore } from 'react'
import { DEFAULT_DESIGN, type Design } from './design'

const KEY = 'ratti-tola:design:v1'
let state: Design = DEFAULT_DESIGN
let loaded = false
const subs = new Set<() => void>()

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const raw = window.localStorage.getItem(KEY)
    if (raw) state = { ...DEFAULT_DESIGN, ...(JSON.parse(raw) as Partial<Design>) }
  } catch {
    /* keep default */
  }
}

export function getDesign(): Design {
  load()
  return state
}

export function setDesign(patch: Partial<Design>) {
  load()
  state = { ...state, ...patch }
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* blocked storage: the design still lives for this page */
  }
  subs.forEach((f) => f())
}

export function subscribeDesign(cb: () => void) {
  subs.add(cb)
  return () => {
    subs.delete(cb)
  }
}

/** Server and first client render use the default; the stored design arrives right after mount. */
export function useDesign(): Design {
  return useSyncExternalStore(subscribeDesign, getDesign, () => DEFAULT_DESIGN)
}
