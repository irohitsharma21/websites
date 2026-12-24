// Finder state ↔ URL query. Short keys so a shared link stays readable in a WhatsApp message.
import { homeBands, type Facing, type HomeType } from '@/content/homes'

export type TypeFilter = 'all' | HomeType
export type FacingFilter = 'all' | Exclude<Facing, 'all'>
export type View = 'chart' | 'list'
export type SortKey = 'price' | 'level'
export type SortDir = 'asc' | 'desc'

export interface FinderState {
  type: TypeFilter
  facing: FacingFilter
  band: string
  /** Budget ceiling in crore, or null for any. */
  max: number | null
  avail: boolean
  view: View
  flat: string | null
  sort: SortKey
  dir: SortDir
}

export const DEFAULT_STATE: FinderState = { type: 'all', facing: 'all', band: 'all', max: null, avail: false, view: 'chart', flat: null, sort: 'price', dir: 'asc' }

const FACING_CODE: Record<string, FacingFilter> = { ne: 'north-east', se: 'south-east', w: 'west' }
const FACING_KEY: Record<FacingFilter, string> = { all: '', 'north-east': 'ne', 'south-east': 'se', west: 'w' }

export function parseQuery(search: string): FinderState {
  const q = new URLSearchParams(search)
  const st: FinderState = { ...DEFAULT_STATE }
  const type = (q.get('type') ?? '').toUpperCase()
  if (type === 'A' || type === 'B' || type === 'S') st.type = type
  const facing = FACING_CODE[(q.get('facing') ?? '').toLowerCase()]
  if (facing) st.facing = facing
  const band = q.get('band') ?? ''
  if (homeBands.some((b) => b.id === band)) st.band = band
  const max = Number(q.get('max'))
  if (q.get('max') && Number.isFinite(max) && max > 0) st.max = max
  if (q.get('avail') === '1') st.avail = true
  if (q.get('view') === 'list') st.view = 'list'
  const flat = q.get('flat')
  if (flat && /^\d{3,4}$/.test(flat)) st.flat = flat
  if (q.get('sort') === 'level') st.sort = 'level'
  if (q.get('dir') === 'desc') st.dir = 'desc'
  return st
}

export function toQuery(st: FinderState): string {
  const q = new URLSearchParams()
  if (st.type !== 'all') q.set('type', st.type)
  if (st.facing !== 'all') q.set('facing', FACING_KEY[st.facing])
  if (st.band !== 'all') q.set('band', st.band)
  if (st.max != null) q.set('max', String(st.max))
  if (st.avail) q.set('avail', '1')
  if (st.view === 'list') q.set('view', 'list')
  if (st.view === 'list' && st.sort !== 'price') q.set('sort', st.sort)
  if (st.view === 'list' && st.dir !== 'asc') q.set('dir', st.dir)
  if (st.flat) q.set('flat', st.flat)
  const out = q.toString()
  return out ? `?${out}` : ''
}

/** Link to the finder with some filters set, for other pages and the assistant. */
export function finderHref(partial: Partial<FinderState>): string {
  return `/residences/${toQuery({ ...DEFAULT_STATE, ...partial })}`
}
