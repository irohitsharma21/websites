import { CWP, ratingsOf, type Product } from '@/content/products'

export interface Filters {
  type: string
  body: string
  dn: string
  pn: string
  ends: string
  svc: string
}
export const NO_FILTERS: Filters = { type: '', body: '', dn: '', pn: '', ends: '', svc: '' }
export const FILTER_KEYS = Object.keys(NO_FILTERS) as (keyof Filters)[]

export function matches(p: Product, f: Filters, skip?: keyof Filters): boolean {
  if (skip !== 'type' && f.type && p.type !== f.type) return false
  if (skip !== 'body' && f.body && p.material !== f.body) return false
  if (skip !== 'dn' && f.dn && !p.sizes.includes(Number(f.dn))) return false
  if (skip !== 'pn' && f.pn && !ratingsOf(p).some((r) => r === f.pn)) return false
  if (skip !== 'ends' && f.ends && !p.ends.some((e) => e === f.ends)) return false
  if (skip !== 'svc' && f.svc && !p.services.some((x) => x === f.svc)) return false
  return true
}
export function toQuery(f: Filters): string {
  const q = new URLSearchParams()
  for (const k of FILTER_KEYS) if (f[k]) q.set(k, f[k])
  const str = q.toString()
  return str ? `?${str}` : ''
}
export function fromQuery(search: string): Filters {
  const q = new URLSearchParams(search)
  const out = { ...NO_FILTERS }
  for (const k of FILTER_KEYS) out[k] = q.get(k) ?? ''
  return out
}
export const activeCount = (f: Filters) => FILTER_KEYS.filter((k) => f[k]).length

export type SortKey = 'model' | 'type' | 'body' | 'size' | 'rating'
const ORDER_TYPE = ['gate', 'globe', 'check', 'ball', 'butterfly', 'strainer']
const ORDER_BODY = ['bronze', 'cast-iron', 'ductile-iron', 'cast-steel', 'forged-steel']
export function sortProducts(list: Product[], key: SortKey, dir: 1 | -1): Product[] {
  const val = (p: Product): number | string => {
    switch (key) {
      case 'model':
        return p.model
      case 'type':
        return ORDER_TYPE.indexOf(p.type) * 1000 + CWP[p.rating]
      case 'body':
        return ORDER_BODY.indexOf(p.material) * 1000 + ORDER_TYPE.indexOf(p.type)
      case 'size':
        return p.sizes[p.sizes.length - 1] * 1000 + p.sizes[0]
      case 'rating':
        return CWP[p.rating]
    }
  }
  return [...list].sort((a, b) => {
    const x = val(a)
    const y = val(b)
    const c = typeof x === 'string' ? x.localeCompare(String(y)) : x - (y as number)
    return (c || a.model.localeCompare(b.model)) * dir
  })
}
