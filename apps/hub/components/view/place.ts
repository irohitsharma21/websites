// Where the visitor was on this site when they opened a sample, so the viewer's Back button can put them back
// on the same page at the same spot (on the street, the same shop).
export const PLACE_KEY = 'rs:place'

export interface Place {
  path: string
  y: number
  /** Set by the viewer when Back is pressed: only then does the page scroll itself back. */
  go?: boolean
}

export function rememberPlace(): void {
  try {
    sessionStorage.setItem(PLACE_KEY, JSON.stringify({ path: location.pathname + location.search, y: Math.round(window.scrollY) }))
  } catch {
    // private mode: Back still works, it just lands at the top of the page
  }
}

export function readPlace(): Place | null {
  try {
    const p = JSON.parse(sessionStorage.getItem(PLACE_KEY) ?? 'null') as Place | null
    if (!p || typeof p.path !== 'string' || typeof p.y !== 'number') return null
    // a path on this site only, and never the viewer itself
    if (!p.path.startsWith('/') || p.path.startsWith('//') || p.path.startsWith('/view/')) return null
    return p
  } catch {
    return null
  }
}

export function markReturning(p: Place): void {
  try {
    sessionStorage.setItem(PLACE_KEY, JSON.stringify({ ...p, go: true }))
  } catch {}
}
