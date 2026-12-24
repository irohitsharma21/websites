import type { TradeId } from '@/components/toys'

/** fs / fsm: how large the name is set, in vw, so that it runs from edge to edge on a desktop / on a phone. */
export const TRADES: { id: TradeId; name: string; lines: string[]; does: string; fs: number; fsm: number }[] = [
  { id: 'dairy', name: 'Dairy', lines: ['Dairy'], does: 'Morning and evening rounds kept as two lists. Standing orders repeat on their own.', fs: 39, fsm: 39 },
  { id: 'water', name: 'Water cans', lines: ['Water', 'cans'], does: 'Empties to collect are printed next to the fulls, so the count tallies.', fs: 20.5, fsm: 35 },
  { id: 'gas', name: 'Gas cylinders', lines: ['Gas', 'cylinders'], does: 'Pin the stops that must be done first; the rest is ordered around them.', fs: 16, fsm: 23.5 },
  { id: 'kirana', name: 'Kirana', lines: ['Kirana'], does: 'Add a stop while the rider is out. Only what is left gets re-ordered.', fs: 33.5, fsm: 33.5 },
  { id: 'pharmacy', name: 'Pharmacy', lines: ['Pharmacy'], does: 'Mark a stop urgent and it jumps to the front of the nearest rider’s list.', fs: 22.4, fsm: 22.4 },
  { id: 'laundry', name: 'Laundry', lines: ['Laundry'], does: 'Pick-ups and drops in one round, each with the time the customer asked for.', fs: 26.4, fsm: 26.4 },
]
