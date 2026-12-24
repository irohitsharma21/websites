// The first-screen business-type picker tells the list what to show. One tiny event, no store.
export const FILTER_EVENT = 'hub:filter'
export interface FilterDetail { slug: string | null }
export function sendFilter(slug: string | null) {
  window.dispatchEvent(new CustomEvent<FilterDetail>(FILTER_EVENT, { detail: { slug } }))
}
