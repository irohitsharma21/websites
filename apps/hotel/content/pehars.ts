// The eight watches. Index = still number (public/valley/{p|l}-{n}-*.webp).
export interface Pehar {
  id: string
  /** Clock hour (0–24) this still was rendered for. */
  hour: number
  name: string
  watch: string
  title: string
  body: string
  /** Ink (text) and accent sampled against the sky of that still. */
  ink: string
  accent: string
  /** Sky colour near the top of the frame: theme-color and text scrim. */
  sky: string
}

export const pehars: Pehar[] = [
  { id: 'dawn', hour: 6, name: 'Dawn', watch: 'First pehar of the day', title: 'First tea on the terrace',
    body: 'The snow line turns pink before the valley has any colour at all. Bed tea comes to the terrace at six, with a shawl if you forgot yours.',
    ink: '#241B33', accent: '#A8402B', sky: '#C9B7CE' },
  { id: 'morning', hour: 9, name: 'Morning', watch: 'Second pehar of the day', title: 'The walk to the temple ridge',
    body: 'Four kilometres through oak and rhododendron to the Mukteshwar temple. Mist is still sitting in the valleys below you; go now, the light is best before ten.',
    ink: '#11263A', accent: '#8A3B12', sky: '#9CC1E0' },
  { id: 'noon', hour: 12, name: 'Noon', watch: 'Third pehar of the day', title: 'Lunch from the kitchen garden',
    body: 'Bhatt ki churkani, aloo ke gutke, mandua roti and a raita sharp with mustard. Most of it grew forty metres from the long table.',
    ink: '#0E2540', accent: '#7C3410', sky: '#6FA9DD' },
  { id: 'afternoon', hour: 15, name: 'Afternoon', watch: 'Fourth pehar of the day', title: 'A book in the orchard',
    body: 'Sun on the plum trees, a charpai, a book you will not finish. Here a nap counts as an activity.',
    ink: '#14263A', accent: '#7A3A10', sky: '#8DB6D8' },
  { id: 'dusk', hour: 18, name: 'Dusk', watch: 'First pehar of the night', title: 'The snows turn copper',
    body: 'For about twelve minutes Trishul and Nanda Devi hold the last light. Tea and pakoras are served on the terrace wall so nobody has to choose.',
    ink: '#FFF3E2', accent: '#FFC98A', sky: '#3C3F6B' },
  { id: 'evening', hour: 21, name: 'Evening', watch: 'Second pehar of the night', title: 'Dinner, then the bonfire',
    body: 'The bukhari is lit in the dining room and the fire pit outside. Across the valley the lights of Almora come on one hillside at a time.',
    ink: '#E8EEF8', accent: '#F2B24A', sky: '#111B36' },
  { id: 'midnight', hour: 0, name: 'Midnight', watch: 'Third pehar of the night', title: 'The night sky',
    body: 'No streetlights for six kilometres. On a clear night the Milky Way stands over the snow line and the valley goes quiet enough to hear the stream.',
    ink: '#E3EAF6', accent: '#F2B24A', sky: '#070C1C' },
  { id: 'smallhours', hour: 3, name: 'Before dawn', watch: 'Fourth pehar of the night', title: 'Nothing is scheduled',
    body: 'A hot-water bottle in the bed, embers in the bukhari, a barking deer somewhere below the orchard. Then it starts again.',
    ink: '#DDE6F2', accent: '#F2B24A', sky: '#0C1426' },
]

/** "at dusk", "in the morning": the words for a picture taken in that watch. */
export const shownAt = (i: number) => (/^(morning|afternoon|evening)$/.test(pehars[i].id) ? `in the ${pehars[i].name.toLowerCase()}` : `at ${pehars[i].name.toLowerCase()}`)

/** "6:00 am" style label for a fractional hour. */
export function clockLabel(hour: number): string {
  const h24 = ((hour % 24) + 24) % 24
  const total = Math.round(h24 * 60 / 5) * 5
  const h = Math.floor(total / 60) % 24
  const m = total % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
