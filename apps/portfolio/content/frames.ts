// The sheet: 32 frames in four series. Every picture is licensed stock by the photographer named here
// (Unsplash Licence). Ira Dhanoa is a concept; nothing here was taken by her, because she does not exist.
import manifest from './images.json'

export type SeriesId = 'offseason' | 'hands' | 'before' | 'table'

export interface Series {
  id: SeriesId
  name: string
  years: string
  blurb: string
}

export const series: Series[] = [
  {
    id: 'offseason',
    name: 'Off-season',
    years: '2021–2026',
    blurb:
      'Hill towns between the last tourist and the first snow. Walked, not driven: most of these were made within an hour of home, on mornings when the cloud sat below the road.',
  },
  {
    id: 'hands',
    name: 'Hands at work',
    years: '2022–2026',
    blurb:
      'Workshops across North India where things are still made by hand: wood, clay, wool, brass, block and dye. No faces, by agreement. The hands say enough.',
  },
  {
    id: 'before',
    name: 'Before the ceremony',
    years: '2023–2026',
    blurb:
      'The hours of a wedding that nobody poses for. Mehndi drying, haldi being ground on the stone, a sleeve held while the bangles go on.',
  },
  {
    id: 'table',
    name: 'On the table',
    years: '2020–2026',
    blurb:
      'Still lifes made at home between assignments, with whatever the kitchen and the east window offer that week. One light, no retouching of dents.',
  },
]

export interface Frame {
  id: string
  series: SeriesId
  /** Frame number on the sheet, 1-based. */
  n: number
  title: string
  alt: string
  author: string
  user: string
  /** Path of the original on unsplash.com/photos/ */
  page: string
  /** Grease-pencil select. */
  pick?: boolean
  src: string
  w: number
  h: number
  widths: number[]
  color: string
}

type Raw = [id: string, title: string, alt: string, author: string, user: string, page: string, pick?: boolean]

const raw: Raw[] = [
  ['offseason/01', 'The yellow house, cloud below', 'A yellow house on a wooded ridge with cloud filling the valley beneath it', 'Milin John', 'milinjohn', 'yellow-house-on-misty-mountainside-WGQUQ9BV74Q', true],
  ['offseason/02', 'The road down, eight in the morning', 'An empty hill road curving into fog between tall trees', 'Milin John', 'milinjohn', 'a-foggy-road-winds-through-lush-green-trees-YPdcs99p3MY'],
  ['offseason/03', 'Valley, after rain', 'Blue ridgelines with mist lying in the valley between them', 'Milin John', 'milinjohn', 'a-view-of-a-valley-with-mountains-in-the-background-R9FbeoOzhKM'],
  ['offseason/04', 'Two trees', 'Bare trees almost lost in dense grey fog', 'Milin John', 'milinjohn', 'bare-trees-in-dense-fog-on-a-hill-99Y-vmG-MQA'],
  ['offseason/05', 'Green windows', 'A small white wooden house with green window frames under dark forested slopes', 'Harsh Mangalam', 'harshmangalam', 'small-house-nestled-against-misty-mountains-C9gRDiz78gU', true],
  ['offseason/06', 'Cloud in layers', 'Layered ridges with bands of low cloud between them', 'Milin John', 'milinjohn', 'temple-on-misty-mountain-peak-BHzI1E9sXmE'],
  ['offseason/07', 'Red roofs, closed for the season', 'Red-roofed hill buildings above a bank of cloud, with houses on the ridge behind', 'Tahir Ansari', 'tscreationz', 'a-city-with-a-mountain-in-the-background-e3orsiJa178'],
  ['offseason/08', 'First light on the far ridge', 'A dark village in the foreground with mist and a snow-dusted ridge behind', 'Deepak Singh', '123sani_qwe', 'misty-mountains-above-a-village-at-dawn-Z94CPft6SHM'],
  ['hands/01', 'The lathe', 'Two worn hands steadying a piece against a small workshop lathe', 'Rebekah Blocker', 'rebekahblocker', 'person-using-metal-grinder-yR6495ad5Y4', true],
  ['hands/02', 'A lamp, handed over', 'One pair of hands passing a small clay lamp to another', 'Ananya Mittal', 'ananyaness', 'a-pair-of-hands-holding-a-piece-of-wood-umgXG7TI6W4'],
  ['hands/03', 'The adze', 'A carpenter shaping a block of wood with an adze, a carved panel behind', 'Vatsal Tyagi', 'vatsaltyagi', 'a-man-is-working-on-a-piece-of-wood-58bw-DFgqX4'],
  ['hands/04', 'Setting the border', 'A hand tapping small wooden blocks into a carved border', 'Gowtham AGM', 'gowthamagm', 'a-man-is-working-on-a-piece-of-wood-uX6OZCXSa4g'],
  ['hands/05', 'Tying the fringe', 'Hands knotting the white fringe of a red patterned rug', 'Esha Verma', 'eshaverma', 'hands-tying-fringe-on-a-colorful-woven-rug-mwZ6N-TX4WU'],
  ['hands/06', 'Lamps off the hump', 'Clay-covered hands throwing small lamps from a cone of clay on the wheel', 'Abhishek Mishra', 'faltugrapher', 'a-person-making-a-pot-on-a-potters-wheel-Pw5Vf38T16Y', true],
  ['hands/07', 'Grinding, with bangles on', 'Hands wearing metal cuffs grinding in a small stone bowl', 'iKshana Productions', 'ikshanaproductions', 'hands-grinding-spices-in-a-bowl-with-bracelets-Vu7lfKQMwRo'],
  ['hands/08', 'The block and the grid', 'Hands holding a carved printing block against gridded paper, tools laid beside', 'Hibiki Hosoi', 'hbkhsi', 'a-man-is-working-on-a-piece-of-cloth-hsA1TzSXUIQ'],
  ['before/01', 'Petals, held', 'Hennaed hands cupped around dried petals against a dark embroidered dress', 'Graphe Tween', 'graphetween', 'gold-and-red-floral-heart-pendant-68epjpcspzQ', true],
  ['before/02', 'Waiting for it to dry', 'Two hennaed hands held flat against a dark velvet skirt', 'Faama Rajpoot', 'faama', 'a-woman-with-henna-on-her-hands-ZPCuuUn1zPc'],
  ['before/03', 'The first line', 'A henna cone drawing the first motif on an open palm', 'Sibeesh Venu', 'sibeeshvenu', 'person-holding-green-leaf-plant-oU-c8MqPHKA'],
  ['before/04', 'Behind the curtain', 'Two people in gold wedding clothes holding hands, seen from the waist down', 'Pablo Heimplatz', 'pabloheimplatz', 'selective-focus-of-two-person-holding-hands-fVL0zZdk-R4'],
  ['before/05', 'Bangles, counted twice', 'Hennaed hands with rows of bangles resting on a cream and red silk sari', 'Prajna Amey', 'prajna', 'a-close-up-of-a-womans-hands-with-hennap-zSX9_MM_pSA'],
  ['before/06', 'Haldi on the stone', 'Hands grinding turmeric on a flat stone', 'Amit Rana', 'arana13', 'a-person-holding-a-piece-of-bread-on-top-of-a-cutting-board-RUe7uSLgvL0', true],
  ['before/07', 'An hour to go', 'A hennaed hand with gold bangles resting on gold embroidered fabric', 'Naeem Ad', 'mnaeemad', 'a-close-up-of-a-womans-hands-with-gold-jewelry-MOT1EDUYJTU'],
  ['before/08', 'The name, hidden in the pattern', 'Fine henna being drawn along a forearm', 'anik das', 'anik01993', 'a-close-up-of-a-person-getting-a-henna-tattooed-jirG1ekYsnY'],
  ['table/01', 'Pot, two pears, a dupatta', 'A copper pot, two pears and a rust-red cloth in window light', 'Angelo Casto', 'jddartphotographer', 'a-copper-pot-and-pears-sit-with-a-red-cloth-S-HiBXsUHeA', true],
  ['table/02', 'Tulips and the surahi', 'Two tulips in a glass vase beside a brass ewer and a carved elephant', 'Stefan Leonte', 'stefanlnt', 'pink-tulips-in-clear-glass-vase-6Mc8OeIUOz8'],
  ['table/03', 'Four in the afternoon', 'A small brass mortar and pestle casting a long shadow', 'Angelo Casto', 'jddartphotographer', 'a-mortar-and-pestle-cast-a-long-shadow-kvYshQlF45M'],
  ['table/04', 'Cutting chai', 'A ribbed glass of milky tea on a worn wooden ledge', 'Tirth Patel', 'piedcipher', 'glass-of-masala-chai-on-wood-c9nTmIvehyM'],
  ['table/05', 'What the kitchen had', 'Copper and brass kitchen vessels lined up in window light', 'Angelo Casto', 'jddartphotographer', 'copper-kitchenware-sits-on-a-blue-surface-6M5Q6CWiahg'],
  ['table/06', 'Davara and tumbler', 'A brass tumbler of frothy coffee standing in its saucer bowl', 'Ayyappan Mk', 'ayyappaa', 'traditional-brass-filter-coffee-maker-with-frothy-coffee-g-zMHMFV79c'],
  ['table/07', 'Three lotas', 'Three dented brass pots on a stone ledge', 'Sriram Srinivasan', 'sriram7n', 'a-group-of-pots-on-a-ledge-t6rQp5d8wl4', true],
  ['table/08', 'Sunday, with a candle', 'A red candle, wild flowers, figs and a small brass teapot against plain paper', 'Benigno Hoyuela', 'benignohoyuela', 'red-candle-in-candle-holder-near-petaled-flowers-and-teapot-nXt3A7GDV1k'],
]

type Entry = { src: string; w: number; h: number; widths: number[]; color: string }
const images = manifest as unknown as Record<string, Entry>

export const frames: Frame[] = raw.map(([key, title, alt, author, user, page, pick], i) => {
  const m = images[key]
  return {
    id: key.replace('/', '-'),
    series: key.split('/')[0] as SeriesId,
    n: i + 1,
    title,
    alt,
    author,
    user,
    page,
    pick,
    src: m.src,
    w: m.w,
    h: m.h,
    widths: m.widths,
    color: m.color,
  }
})

export const frameById = (id: string) => frames.find((f) => f.id === id)
export const seriesById = (id: string) => series.find((s) => s.id === id)
export const srcSet = (f: Pick<Frame, 'src' | 'widths'>, ext: 'avif' | 'webp') => f.widths.map((w) => `${f.src}-${w}.${ext} ${w}w`).join(', ')
