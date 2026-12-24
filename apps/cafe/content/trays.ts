// What a full tray of each bake looks like: single breads, lifted out of the photographs, set down in two ranks.
import images from './images.json'

export interface Load {
  /** Width of one bread as a share of the tray. */
  w: number
  /** How far the front rank sits down behind the lip, for breads whose photograph has no flat foot. */
  sink?: number
  /** Turn every third bread round, so a tray never looks stamped. */
  flip?: boolean
  back: string[]
  front: string[]
}
const run = (n: number, ...ids: string[]) => Array.from({ length: n }, (_, i) => ids[i % ids.length])

export const LOADS: Record<string, Load> = {
  pav: { w: 26, sink: 9, flip: true, back: run(5, 'pav-b', 'pav-a'), front: run(5, 'pav-a', 'pav-b') },
  'milk-bread': { w: 33, back: [], front: run(3, 'milk-b') },
  bun: { w: 46, back: run(2, 'bun-a'), front: run(2, 'bun-a') },
  puff: { w: 25, flip: true, back: run(4, 'puff-b', 'puff-a'), front: run(4, 'puff-a', 'puff-b') },
  patties: { w: 18, flip: true, back: run(6, 'patties-b', 'patties-a'), front: run(5, 'patties-b') },
  'fruit-cake': { w: 25, back: run(4, 'fruit-cake-a'), front: run(4, 'fruit-cake-a') },
  nankhatai: { w: 15, flip: true, back: run(7, 'nankhatai-b', 'nankhatai-a'), front: run(6, 'nankhatai-a') },
  mixed: { w: 21, back: ['rusk-a', 'milk-b', 'fruit-cake-a', 'puff-b', 'patties-b'], front: ['pav-a', 'puff-a', 'nankhatai-a', 'pav-b', 'patties-b'] },
  rusk: { w: 20, back: run(5, 'rusk-a'), front: run(5, 'rusk-a', 'rusk-b') },
}

/** One bread to stand for the bake in lists. */
export const SOLO: Record<string, string> = {
  pav: 'piece/pav-a', 'milk-bread': 'cut/milk-bread', bun: 'piece/bun-a', puff: 'piece/puff-a', patties: 'piece/patties-b',
  'fruit-cake': 'piece/fruit-cake-a', nankhatai: 'piece/nankhatai-a', rusk: 'piece/rusk-a', 'plum-cake': 'cut/plum-cake',
}

type Entry = { src: string; w: number; h: number; widths: number[] }
const IMG = images as unknown as Record<string, Entry>

export function bread(id: string, dough = false) {
  const e = IMG[`piece/${id}${dough ? '-dough' : ''}`]
  return { srcSet: e.widths.map((w) => `${e.src}-${w}.webp ${w}w`).join(', '), src: `${e.src}-${e.widths[0]}.webp`, w: e.w, h: e.h }
}
