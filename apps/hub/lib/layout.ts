// The rhythm of the wall. Any number of cards is cut into blocks that fill the grid completely, so there is never
// a hole beside the last card, with every sample on show or after a filter.
export type Shape = 'big' | 'bigR' | 'screen' | 'duo'
export interface Slot {
  shape: Shape
  /** How many cards the block has: the two-column layout treats blocks of 2 and 4 differently. */
  block: number
}

const BLOCKS: Record<string, Shape[]> = {
  a3: ['big', 'screen', 'screen'],
  b3: ['screen', 'bigR', 'screen'],
  a5: ['duo', 'screen', 'screen', 'screen', 'screen'],
  b5: ['screen', 'screen', 'duo', 'screen', 'screen'],
  a4: ['duo', 'screen', 'duo', 'screen'],
  a2: ['big', 'duo'],
  a1: ['big'],
}

/** Sizes of the blocks for n cards, built from threes and fives (a two or a four only where nothing else fits). */
function sizes(n: number): number[] {
  if (n <= 0) return []
  if (n <= 5) return [n]
  if (n === 7) return [3, 4]
  let best = -1
  for (let five = 0; five * 5 <= n; five++) {
    if ((n - five * 5) % 3 === 0 && (best < 0 || Math.abs(five - n / 8) < Math.abs(best - n / 8))) best = five
  }
  let fives = best
  let threes = (n - best * 5) / 3
  const out: number[] = []
  while (threes || fives) {
    if (threes && (out.length === 0 || out[out.length - 1] === 5 || !fives)) {
      out.push(3)
      threes--
    } else {
      out.push(5)
      fives--
    }
  }
  return out
}

export function layout(n: number): Slot[] {
  const turn: Record<number, number> = {}
  return sizes(n).flatMap((size) => {
    const second = ((turn[size] = (turn[size] ?? 0) + 1) - 1) % 2 === 1
    const block = BLOCKS[`${second ? 'b' : 'a'}${size}`] ?? BLOCKS[`a${size}`]
    return block.map((shape) => ({ shape, block: size }))
  })
}
