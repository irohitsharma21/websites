import type { DrawingKind, EndKind } from '@/components/ValveDrawing'

export type TypeKey = 'gate' | 'globe' | 'check' | 'ball' | 'butterfly' | 'strainer'
export type MaterialKey = 'bronze' | 'cast-iron' | 'ductile-iron' | 'cast-steel' | 'forged-steel'
export type EndKey = 'screwed' | 'flanged' | 'socket-weld' | 'butt-weld' | 'wafer'
export type ServiceKey = 'water' | 'steam' | 'oil' | 'gas' | 'fire'

export const TYPES: Record<TypeKey, string> = {
  gate: 'Gate',
  globe: 'Globe',
  check: 'Check',
  ball: 'Ball',
  butterfly: 'Butterfly',
  strainer: 'Y-strainer',
}
export const MATERIALS: Record<MaterialKey, string> = {
  bronze: 'Bronze',
  'cast-iron': 'Cast iron',
  'ductile-iron': 'Ductile iron',
  'cast-steel': 'Cast steel',
  'forged-steel': 'Forged steel',
}
export const ENDS: Record<EndKey, string> = {
  screwed: 'Screwed (BSP / NPT)',
  flanged: 'Flanged',
  'socket-weld': 'Socket-weld',
  'butt-weld': 'Butt-weld',
  wafer: 'Wafer',
}
export const ENDS_SHORT: Record<EndKey, string> = {
  screwed: 'Screwed',
  flanged: 'Flanged',
  'socket-weld': 'Socket-weld',
  'butt-weld': 'Butt-weld',
  wafer: 'Wafer',
}
export const SERVICES: Record<ServiceKey, string> = {
  water: 'Water',
  steam: 'Steam',
  oil: 'Oil',
  gas: 'Gas',
  fire: 'Fire-fighting',
}
export const RATINGS = ['PN 10', 'PN 16', 'PN 25', 'PN 40', 'Class 150', 'Class 300', 'Class 600', 'Class 800'] as const
export type Rating = (typeof RATINGS)[number]
/** Cold working pressure in bar, used for sorting and for the test-pressure table. */
export const CWP: Record<Rating, number> = {
  'PN 10': 10,
  'PN 16': 16,
  'PN 25': 25,
  'PN 40': 40,
  'Class 150': 19.6,
  'Class 300': 51.1,
  'Class 600': 102.1,
  'Class 800': 136.2,
}

export const DN_SIZES = [15, 20, 25, 32, 40, 50, 65, 80, 100, 125, 150, 200, 250, 300, 350, 400, 450, 500, 600]
const NPS: Record<number, string> = {
  15: '½', 20: '¾', 25: '1', 32: '1¼', 40: '1½', 50: '2', 65: '2½', 80: '3', 100: '4', 125: '5', 150: '6',
  200: '8', 250: '10', 300: '12', 350: '14', 400: '16', 450: '18', 500: '20', 600: '24',
}
export const inch = (dn: number) => `${NPS[dn] ?? '?'}″`
export const sizeLabel = (dn: number) => `DN ${dn} (${inch(dn)})`

export interface Part {
  part: string
  material: string
}
export interface Product {
  model: string
  slug: string
  name: string
  type: TypeKey
  pattern: string
  drawing: DrawingKind
  drawEnds: EndKind
  material: MaterialKey
  grade: string
  rating: Rating
  alsoRated?: Rating[]
  sizes: number[]
  ends: EndKey[]
  services: ServiceKey[]
  design: string
  faceToFace: string
  endStd: string
  test: string
  temp: string
  operation: string
  trim: string
  summary: string
  parts: Part[]
  l: Record<number, number>
  h: [number, number]
  w: [number, number] | null
  kg: [number, number, number]
}

const range = (from: number, to: number) => DN_SIZES.filter((d) => d >= from && d <= to)

// Face-to-face / end-to-end lengths in mm
const L: Record<string, Record<number, number>> = {
  gate150: { 50: 178, 65: 190, 80: 203, 100: 229, 125: 254, 150: 267, 200: 292, 250: 330, 300: 356, 350: 381, 400: 406, 450: 432, 500: 457, 600: 508 },
  gate300: { 50: 216, 65: 241, 80: 283, 100: 305, 125: 381, 150: 403, 200: 419, 250: 457, 300: 502, 350: 762, 400: 838 },
  gate600: { 50: 292, 65: 330, 80: 356, 100: 432, 125: 508, 150: 559, 200: 660, 250: 787, 300: 838 },
  globe150: { 50: 203, 65: 216, 80: 241, 100: 292, 125: 356, 150: 406, 200: 495, 250: 622, 300: 698 },
  globe300: { 50: 267, 65: 292, 80: 318, 100: 356, 125: 400, 150: 444, 200: 559 },
  check150: { 50: 203, 65: 216, 80: 241, 100: 292, 125: 330, 150: 356, 200: 495, 250: 622, 300: 698, 350: 787, 400: 864, 450: 978, 500: 978, 600: 1295 },
  check300: { 50: 267, 65: 292, 80: 318, 100: 356, 125: 400, 150: 444, 200: 533, 250: 622, 300: 711 },
  resilient: { 50: 150, 65: 170, 80: 180, 100: 190, 125: 200, 150: 210, 200: 230, 250: 250, 300: 270 },
  wafer: { 50: 43, 65: 46, 80: 46, 100: 52, 125: 56, 150: 56, 200: 60, 250: 68, 300: 78, 350: 78, 400: 102, 450: 114, 500: 127, 600: 154 },
  ball150: { 15: 108, 20: 117, 25: 127, 32: 140, 40: 165, 50: 178, 65: 190, 80: 203, 100: 229, 125: 356, 150: 394 },
  ball300: { 50: 216, 80: 283, 100: 305, 150: 403, 200: 502, 250: 568, 300: 648, 350: 762, 400: 838 },
  forged: { 15: 79, 20: 92, 25: 111, 32: 120, 40: 120, 50: 140 },
  bzGate: { 15: 55, 20: 60, 25: 68, 32: 76, 40: 84, 50: 98, 65: 118, 80: 132, 100: 160 },
  bzGlobe: { 15: 60, 20: 70, 25: 82, 32: 95, 40: 106, 50: 128, 65: 150, 80: 172 },
  strCI: { 50: 230, 65: 290, 80: 310, 100: 350, 125: 400, 150: 480, 200: 600, 250: 730, 300: 850 },
  strFS: { 15: 90, 20: 100, 25: 120, 32: 140, 40: 150, 50: 180 },
  strCS: { 15: 130, 20: 150, 25: 160, 32: 180, 40: 200, 50: 230, 65: 290, 80: 310, 100: 350, 125: 400, 150: 480, 200: 600 },
}

// Parts lists: order = balloon number on the drawing
const gateParts = (body: string, trim: string, stem: string, packing: string, wheel: string): Part[] => [
  { part: 'Body', material: body },
  { part: 'Bonnet', material: body },
  { part: 'Wedge', material: trim },
  { part: 'Stem', material: stem },
  { part: 'Seat ring', material: trim },
  { part: 'Gland packing', material: packing },
  { part: 'Yoke bush', material: 'Aluminium bronze' },
  { part: 'Handwheel', material: wheel },
]
const globeParts = (body: string, trim: string, stem: string, packing: string, wheel: string): Part[] =>
  gateParts(body, trim, stem, packing, wheel).map((p, i) => (i === 2 ? { ...p, part: 'Disc' } : p))
const swingParts = (body: string, trim: string, pin: string, gasket: string, bolts: string): Part[] => [
  { part: 'Body', material: body },
  { part: 'Cover', material: body },
  { part: 'Disc', material: trim },
  { part: 'Hinge', material: body },
  { part: 'Hinge pin', material: pin },
  { part: 'Seat ring', material: trim },
  { part: 'Cover gasket', material: gasket },
  { part: 'Cover bolting', material: bolts },
]
const liftParts = (body: string, trim: string, gasket: string, bolts: string): Part[] => [
  { part: 'Body', material: body },
  { part: 'Cover', material: body },
  { part: 'Disc (piston)', material: trim },
  { part: 'Seat ring', material: trim },
  { part: 'Cover gasket', material: gasket },
  { part: 'Cover bolting', material: bolts },
]
const strainerParts = (body: string, screen: string, gasket: string, plug: string, bolts: string): Part[] => [
  { part: 'Body', material: body },
  { part: 'Cover', material: body },
  { part: 'Screen', material: screen },
  { part: 'Cover gasket', material: gasket },
  { part: 'Drain plug', material: plug },
  { part: 'Cover bolting', material: bolts },
]

const WCB = 'Cast steel ASTM A216 WCB'
const A105 = 'Forged steel ASTM A105'
const CI = 'Cast iron IS 210 FG 260'
const DI = 'Ductile iron IS 1865 SG 400/15'
const BZ = 'Leaded tin bronze IS 318 LTB 2'
const T13 = '13% chromium steel (AISI 410)'
const GRAPH = 'Flexible graphite'
const B7 = 'ASTM A193 B7 studs, A194 2H nuts'
const steelEnds = 'Flanges to ASME B16.5, raised face; butt-weld ends to ASME B16.25'
const steelTest = 'Every valve pressure tested to API 598'

type Seed = Omit<Product, 'slug'>

const seeds: Seed[] = [
  {
    model: 'VG-PN16-BZ', name: 'Bronze gate valve', type: 'gate', pattern: 'Non-rising stem, screwed bonnet', drawing: 'gate', drawEnds: 'screwed',
    material: 'bronze', grade: BZ, rating: 'PN 16', sizes: range(15, 100), ends: ['screwed'], services: ['water', 'steam', 'oil'],
    design: 'IS 778 Class 2; BS 5154 on request', faceToFace: 'Maker’s standard', endStd: 'BSP parallel to IS 554; NPT to ASME B1.20.1 on request',
    test: 'Body 24 bar, seat 16 bar, hydrostatic', temp: '−10 to 180 °C', operation: 'Handwheel', trim: 'Bronze wedge and integral seats, brass stem',
    summary: 'The plant-room standard for water, compressed air and low-pressure steam lines up to 4 inch.',
    parts: gateParts(BZ, 'Bronze IS 318 LTB 2', 'Forged brass IS 6912', 'PTFE-impregnated yarn', 'Cast iron, painted'),
    l: L.bzGate, h: [1.9, 60], w: [0.9, 42], kg: [0.0011, 0.01, 0.15],
  },
  {
    model: 'VL-PN25-BZ', name: 'Bronze globe valve', type: 'globe', pattern: 'Rising stem, union bonnet, renewable disc', drawing: 'globe', drawEnds: 'screwed',
    material: 'bronze', grade: BZ, rating: 'PN 25', alsoRated: ['PN 16'], sizes: range(15, 80), ends: ['screwed'], services: ['water', 'steam', 'oil', 'gas'],
    design: 'BS 5154; IS 778 Class 2', faceToFace: 'Maker’s standard', endStd: 'BSP parallel to IS 554; NPT to ASME B1.20.1 on request',
    test: 'Body 38 bar, seat 28 bar, hydrostatic', temp: '−10 to 200 °C', operation: 'Handwheel', trim: 'Bronze disc with PTFE insert, or metal-seated for steam',
    summary: 'For throttling and tight shut-off on steam, air and oil lines where a gate valve would wire-draw.',
    parts: globeParts(BZ, 'Bronze IS 318 LTB 2', 'Forged brass IS 6912', 'PTFE-impregnated yarn', 'Cast iron, painted'),
    l: L.bzGlobe, h: [1.7, 78], w: [0.9, 42], kg: [0.0014, 0.012, 0.2],
  },
  {
    model: 'VC-PN16-BZ', name: 'Bronze lift check valve', type: 'check', pattern: 'Horizontal lift, screwed cap', drawing: 'lift-check', drawEnds: 'screwed',
    material: 'bronze', grade: BZ, rating: 'PN 16', sizes: range(15, 80), ends: ['screwed'], services: ['water', 'steam', 'oil'],
    design: 'IS 778 Class 2; BS 5154 on request', faceToFace: 'Maker’s standard', endStd: 'BSP parallel to IS 554',
    test: 'Body 24 bar, seat 16 bar, hydrostatic', temp: '−10 to 180 °C', operation: 'Self-acting', trim: 'Bronze guided disc, integral seat',
    summary: 'Stops reverse flow on pump discharge and boiler feed lines. Mounts in horizontal pipe only.',
    parts: liftParts(BZ, 'Bronze IS 318 LTB 2', 'Compressed non-asbestos fibre', 'Screwed cap (no bolting)'),
    l: L.bzGlobe, h: [0.75, 28], w: null, kg: [0.0011, 0.01, 0.15],
  },
  {
    model: 'VG-PN16-CI', name: 'Cast iron sluice valve', type: 'gate', pattern: 'Non-rising stem, double flanged', drawing: 'gate', drawEnds: 'flanged',
    material: 'cast-iron', grade: CI, rating: 'PN 16', alsoRated: ['PN 10'], sizes: range(50, 600), ends: ['flanged'], services: ['water', 'fire'],
    design: 'IS 14846; BS EN 1171', faceToFace: 'IS 14846 / BS EN 558 series 3', endStd: 'Flanges to IS 1538 or BS EN 1092-2, flat face',
    test: 'Body 24 bar, seat 16 bar (PN 16), to IS 14846', temp: '−10 to 65 °C', operation: 'Handwheel; cap for key operation; gearbox from DN 400', trim: 'Gunmetal seat rings, stainless steel spindle',
    summary: 'Waterworks sluice valve for mains, pump houses and hydrant ring mains. Stocked to DN 300.',
    parts: gateParts(CI, 'Gunmetal IS 318 LTB 2', 'Stainless steel AISI 410', 'Graphited yarn', 'Cast iron, painted'),
    l: L.gate150, h: [2.6, 190], w: [0.9, 150], kg: [0.0031, 0.06, 9],
  },
  {
    model: 'VG-PN16-DI', name: 'Ductile iron gate valve, resilient seated', type: 'gate', pattern: 'Non-rising stem, rubber-encapsulated wedge', drawing: 'gate', drawEnds: 'flanged',
    material: 'ductile-iron', grade: DI, rating: 'PN 16', alsoRated: ['PN 10'], sizes: range(50, 300), ends: ['flanged'], services: ['water', 'fire'],
    design: 'BS EN 1171', faceToFace: 'BS EN 558 series 14 (short)', endStd: 'Flanges to BS EN 1092-2, raised face',
    test: 'Body 24 bar, seat 17.6 bar, to BS EN 12266-1', temp: '−10 to 70 °C', operation: 'Handwheel or cap', trim: 'EPDM-encapsulated ductile iron wedge, stainless steel stem',
    summary: 'Full-bore, drop-tight gate valve for potable water and fire mains. Fusion-bonded epoxy inside and out.',
    parts: gateParts(DI, 'Ductile iron, EPDM encapsulated', 'Stainless steel AISI 420', 'EPDM O-rings', 'Ductile iron, coated'),
    l: L.resilient, h: [2.4, 150], w: [0.8, 140], kg: [0.0021, 0.05, 6],
  },
  {
    model: 'VS-PN16-CI', name: 'Cast iron swing check valve', type: 'check', pattern: 'Swing, bolted cover', drawing: 'swing-check', drawEnds: 'flanged',
    material: 'cast-iron', grade: CI, rating: 'PN 16', alsoRated: ['PN 10'], sizes: range(50, 300), ends: ['flanged'], services: ['water', 'fire'],
    design: 'BS EN 12334', faceToFace: 'BS EN 558 series 10', endStd: 'Flanges to IS 1538 or BS EN 1092-2, flat face',
    test: 'Body 24 bar, seat 17.6 bar, to BS EN 12266-1', temp: '−10 to 100 °C', operation: 'Self-acting', trim: 'Gunmetal-faced disc and seat ring',
    summary: 'Non-return valve for pump delivery lines. Works in horizontal pipe or vertical pipe with upward flow.',
    parts: swingParts(CI, 'Gunmetal IS 318 LTB 2', 'Stainless steel AISI 410', 'Compressed non-asbestos fibre', 'Carbon steel 8.8, zinc plated'),
    l: L.check150, h: [0.95, 70], w: null, kg: [0.0028, 0.05, 6],
  },
  {
    model: 'VB-PN16-DI', name: 'Ductile iron butterfly valve', type: 'butterfly', pattern: 'Wafer, concentric, replaceable liner', drawing: 'butterfly', drawEnds: 'wafer',
    material: 'ductile-iron', grade: DI, rating: 'PN 16', alsoRated: ['PN 10'], sizes: range(50, 600), ends: ['wafer'], services: ['water', 'fire', 'gas'],
    design: 'API 609 Category A', faceToFace: 'API 609 / BS EN 558 series 20', endStd: 'Fits between PN 10/16 and Class 150 flanges; lugged body on request',
    test: 'Body 24 bar, seat 17.6 bar, to API 598', temp: '−10 to 110 °C (EPDM); NBR for oil and gas, to 80 °C', operation: 'Notched hand lever to DN 200; worm gearbox above', trim: 'Stainless steel CF8 disc, AISI 410 shaft, EPDM liner',
    summary: 'A light, short isolating valve for water, HVAC and fire lines. Top flange to ISO 5211 takes an actuator later.',
    parts: [
      { part: 'Body', material: DI },
      { part: 'Disc', material: 'Stainless steel ASTM A351 CF8' },
      { part: 'Shaft', material: 'Stainless steel AISI 410' },
      { part: 'Seat liner', material: 'EPDM (NBR on request)' },
      { part: 'Shaft bush', material: 'PTFE-lined bronze' },
      { part: 'O-ring', material: 'NBR' },
      { part: 'Hand lever', material: 'Ductile iron, with 10-position notch plate' },
    ],
    l: L.wafer, h: [1.15, 110], w: [0.7, 190], kg: [0.00042, 0.02, 2],
  },
  {
    model: 'VY-PN16-CI', name: 'Cast iron Y-strainer', type: 'strainer', pattern: 'Y-pattern, bolted cover', drawing: 'strainer', drawEnds: 'flanged',
    material: 'cast-iron', grade: CI, rating: 'PN 16', sizes: range(50, 300), ends: ['flanged'], services: ['water', 'steam', 'fire'],
    design: 'Maker’s standard, wall thickness to BS EN 1171', faceToFace: 'Maker’s standard', endStd: 'Flanges to IS 1538 or BS EN 1092-2',
    test: 'Body 24 bar, hydrostatic', temp: '−10 to 180 °C', operation: 'None: clean through the cover', trim: 'Stainless steel 304 screen, 1.5 mm perforation (0.8 mm to DN 80)',
    summary: 'Protects pumps, meters and control valves from scale and weld spatter. Screen lifts out without removing the body.',
    parts: strainerParts(CI, 'Stainless steel AISI 304, perforated', 'Compressed non-asbestos fibre', 'Carbon steel, ½″ BSP', 'Carbon steel 8.8, zinc plated'),
    l: L.strCI, h: [1.35, 40], w: null, kg: [0.0024, 0.06, 5],
  },
  {
    model: 'VG-150-CS', name: 'Cast steel gate valve', type: 'gate', pattern: 'Bolted bonnet, OS&Y, flexible wedge', drawing: 'gate', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 150', sizes: range(50, 600), ends: ['flanged', 'butt-weld'], services: ['water', 'steam', 'oil', 'gas'],
    design: 'API 600', faceToFace: 'ASME B16.10', endStd: steelEnds,
    test: steelTest, temp: '−29 to 425 °C', operation: 'Handwheel; bevel gearbox from DN 350', trim: 'Trim 8: 13% Cr wedge faces, Stellite-faced seat rings',
    summary: 'The refinery and power-plant isolation valve. Full bore, renewable seat rings, back seat for repacking under pressure.',
    parts: gateParts(WCB, T13, 'Stainless steel ASTM A182 F6a', GRAPH, 'Malleable iron'),
    l: L.gate150, h: [3.6, 230], w: [1.25, 120], kg: [0.0034, 0.05, 8],
  },
  {
    model: 'VG-300-CS', name: 'Cast steel gate valve', type: 'gate', pattern: 'Bolted bonnet, OS&Y, flexible wedge', drawing: 'gate', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 300', sizes: range(50, 400), ends: ['flanged', 'butt-weld'], services: ['water', 'steam', 'oil', 'gas'],
    design: 'API 600', faceToFace: 'ASME B16.10', endStd: steelEnds,
    test: steelTest, temp: '−29 to 425 °C', operation: 'Handwheel; bevel gearbox from DN 250', trim: 'Trim 8: 13% Cr wedge faces, Stellite-faced seat rings',
    summary: 'As VG-150-CS with heavier walls and a spiral-wound bonnet gasket for 51 bar lines.',
    parts: gateParts(WCB, T13, 'Stainless steel ASTM A182 F6a', GRAPH, 'Malleable iron'),
    l: L.gate300, h: [3.7, 260], w: [1.3, 135], kg: [0.0049, 0.08, 12],
  },
  {
    model: 'VG-600-CS', name: 'Cast steel gate valve', type: 'gate', pattern: 'Bolted bonnet, OS&Y, flexible wedge', drawing: 'gate', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 600', sizes: range(50, 300), ends: ['flanged', 'butt-weld'], services: ['steam', 'oil', 'gas'],
    design: 'API 600', faceToFace: 'ASME B16.10', endStd: steelEnds + '; ring-type joint on request',
    test: steelTest, temp: '−29 to 425 °C', operation: 'Handwheel; bevel gearbox from DN 150', trim: 'Trim 5: Stellite-faced wedge and seat rings',
    summary: 'For high-pressure steam headers and process lines to 102 bar. Usually ordered butt-weld.',
    parts: gateParts(WCB, 'Stellite 6 faced', 'Stainless steel ASTM A182 F6a', GRAPH, 'Malleable iron'),
    l: L.gate600, h: [4.0, 300], w: [1.5, 150], kg: [0.0075, 0.12, 20],
  },
  {
    model: 'VL-150-CS', name: 'Cast steel globe valve', type: 'globe', pattern: 'Bolted bonnet, OS&Y, plug disc', drawing: 'globe', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 150', sizes: range(50, 300), ends: ['flanged', 'butt-weld'], services: ['water', 'steam', 'oil', 'gas'],
    design: 'BS 1873; wall thickness to API 600', faceToFace: 'ASME B16.10', endStd: steelEnds,
    test: steelTest, temp: '−29 to 425 °C', operation: 'Handwheel; impact handwheel from DN 200', trim: 'Trim 8: 13% Cr disc, Stellite-faced seat',
    summary: 'Regulating and stop valve for steam, feed water and thermic-fluid lines.',
    parts: globeParts(WCB, T13, 'Stainless steel ASTM A182 F6a', GRAPH, 'Malleable iron'),
    l: L.globe150, h: [3.0, 220], w: [1.3, 135], kg: [0.0042, 0.06, 9],
  },
  {
    model: 'VL-300-CS', name: 'Cast steel globe valve', type: 'globe', pattern: 'Bolted bonnet, OS&Y, plug disc', drawing: 'globe', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 300', sizes: range(50, 200), ends: ['flanged', 'butt-weld'], services: ['steam', 'oil', 'gas'],
    design: 'BS 1873; wall thickness to API 600', faceToFace: 'ASME B16.10', endStd: steelEnds,
    test: steelTest, temp: '−29 to 425 °C', operation: 'Handwheel; impact handwheel from DN 150', trim: 'Trim 8: 13% Cr disc, Stellite-faced seat',
    summary: 'As VL-150-CS for 51 bar service. Stop-check version to order.',
    parts: globeParts(WCB, T13, 'Stainless steel ASTM A182 F6a', GRAPH, 'Malleable iron'),
    l: L.globe300, h: [3.2, 250], w: [1.5, 150], kg: [0.006, 0.09, 14],
  },
  {
    model: 'VS-150-CS', name: 'Cast steel swing check valve', type: 'check', pattern: 'Swing, bolted cover, internal hinge pin', drawing: 'swing-check', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 150', sizes: range(50, 600), ends: ['flanged', 'butt-weld'], services: ['water', 'steam', 'oil', 'gas'],
    design: 'API 594 Type B; BS 1868', faceToFace: 'ASME B16.10', endStd: steelEnds,
    test: steelTest, temp: '−29 to 425 °C', operation: 'Self-acting', trim: 'Trim 8: 13% Cr disc face, Stellite-faced seat ring',
    summary: 'Full-opening non-return valve. The hinge pin does not pass through the body wall, so there is no leak path to pack.',
    parts: swingParts(WCB, T13, 'Stainless steel AISI 410', 'Graphite-faced corrugated steel', B7),
    l: L.check150, h: [1.15, 90], w: null, kg: [0.003, 0.05, 7],
  },
  {
    model: 'VS-300-CS', name: 'Cast steel swing check valve', type: 'check', pattern: 'Swing, bolted cover, internal hinge pin', drawing: 'swing-check', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 300', sizes: range(50, 300), ends: ['flanged', 'butt-weld'], services: ['steam', 'oil', 'gas'],
    design: 'API 594 Type B; BS 1868', faceToFace: 'ASME B16.10', endStd: steelEnds,
    test: steelTest, temp: '−29 to 425 °C', operation: 'Self-acting', trim: 'Trim 8: 13% Cr disc face, Stellite-faced seat ring',
    summary: 'As VS-150-CS with a spiral-wound cover gasket for 51 bar lines.',
    parts: swingParts(WCB, T13, 'Stainless steel AISI 410', 'Spiral wound, SS 304 / graphite', B7),
    l: L.check300, h: [1.25, 110], w: null, kg: [0.0044, 0.08, 10],
  },
  {
    model: 'VQ-150-CS', name: 'Cast steel ball valve, floating', type: 'ball', pattern: 'Two-piece, full bore, floating ball', drawing: 'ball', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 150', sizes: [15, 20, 25, 40, 50, 65, 80, 100, 150], ends: ['flanged'], services: ['water', 'oil', 'gas'],
    design: 'BS EN ISO 17292', faceToFace: 'ASME B16.10 long pattern', endStd: 'Flanges to ASME B16.5, raised face',
    test: steelTest + '; seats also air tested at 6 bar', temp: '−29 to 200 °C (PTFE seats)', operation: 'Lever with locking plate; gearbox from DN 150', trim: 'Stainless steel 316 ball and stem, reinforced PTFE seats',
    summary: 'Quarter-turn shut-off for oil, gas and utility lines. Blow-out-proof stem and anti-static spring as standard.',
    parts: [
      { part: 'Body', material: WCB },
      { part: 'Body adaptor', material: WCB },
      { part: 'Ball', material: 'Stainless steel ASTM A351 CF8M' },
      { part: 'Stem', material: 'Stainless steel AISI 316' },
      { part: 'Seat', material: 'Reinforced PTFE' },
      { part: 'Stem packing', material: 'PTFE chevron rings' },
      { part: 'Gland', material: 'Stainless steel AISI 304' },
      { part: 'Lever', material: 'Carbon steel, zinc plated, PVC sleeve' },
    ],
    l: L.ball150, h: [1.05, 70], w: [2.2, 110], kg: [0.0026, 0.04, 2],
  },
  {
    model: 'VQT-300-CS', name: 'Trunnion ball valve, pipeline', type: 'ball', pattern: 'Three-piece, trunnion mounted, double block and bleed', drawing: 'ball', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'Class 300', alsoRated: ['Class 150'], sizes: [50, 80, 100, 150, 200, 250, 300, 350, 400], ends: ['flanged', 'butt-weld'], services: ['oil', 'gas'],
    design: 'API 6D', faceToFace: 'API 6D / ASME B16.10', endStd: steelEnds,
    test: 'Every valve pressure tested to API 6D', temp: '−29 to 150 °C', operation: 'Lever to DN 100; worm gearbox above', trim: 'Nickel-plated forged ball, spring-loaded seats with reinforced PTFE inserts',
    summary: 'Pipeline and station valve for gas and crude. Seat sealant injection and body vent and drain as standard.',
    parts: [
      { part: 'Body', material: WCB },
      { part: 'Body adaptor', material: WCB },
      { part: 'Ball', material: 'ASTM A105, 75 µm electroless nickel plated' },
      { part: 'Stem', material: 'AISI 4140, nickel plated' },
      { part: 'Seat', material: 'ASTM A105 ring with reinforced PTFE insert' },
      { part: 'Stem packing', material: 'Fluoroelastomer O-rings and graphite' },
      { part: 'Gland', material: 'Carbon steel ASTM A105' },
      { part: 'Lever', material: 'Carbon steel (gearbox from DN 150)' },
    ],
    l: L.ball300, h: [1.3, 120], w: [2.0, 250], kg: [0.0058, 0.2, 14],
  },
  {
    model: 'VG-800-FS', name: 'Forged steel gate valve', type: 'gate', pattern: 'Bolted bonnet, OS&Y, solid wedge, reduced bore', drawing: 'gate', drawEnds: 'socket-weld',
    material: 'forged-steel', grade: A105, rating: 'Class 800', sizes: range(15, 50), ends: ['socket-weld', 'screwed'], services: ['steam', 'oil', 'gas'],
    design: 'API 602', faceToFace: 'Maker’s standard', endStd: 'Socket-weld to ASME B16.11; NPT to ASME B1.20.1',
    test: steelTest, temp: '−29 to 425 °C', operation: 'Handwheel', trim: 'Trim 8: 13% Cr wedge, Stellite-faced seats',
    summary: 'Small-bore isolation for instrument, drain and vent connections on steam and hydrocarbon lines.',
    parts: gateParts(A105, T13, 'Stainless steel AISI 410', GRAPH, 'Carbon steel'),
    l: L.forged, h: [2.2, 125], w: [0.9, 85], kg: [0.0012, 0.06, 0.9],
  },
  {
    model: 'VL-800-FS', name: 'Forged steel globe valve', type: 'globe', pattern: 'Bolted bonnet, OS&Y, loose plug disc', drawing: 'globe', drawEnds: 'socket-weld',
    material: 'forged-steel', grade: A105, rating: 'Class 800', sizes: range(15, 50), ends: ['socket-weld', 'screwed'], services: ['steam', 'oil', 'gas'],
    design: 'API 602', faceToFace: 'Maker’s standard', endStd: 'Socket-weld to ASME B16.11; NPT to ASME B1.20.1',
    test: steelTest, temp: '−29 to 425 °C', operation: 'Handwheel', trim: 'Trim 8: 13% Cr disc, Stellite-faced seat',
    summary: 'Small-bore throttling and blow-down valve. Needle disc for sampling lines to order.',
    parts: globeParts(A105, T13, 'Stainless steel AISI 410', GRAPH, 'Carbon steel'),
    l: L.forged, h: [2.1, 125], w: [0.9, 85], kg: [0.0012, 0.06, 1],
  },
  {
    model: 'VC-800-FS', name: 'Forged steel lift check valve', type: 'check', pattern: 'Piston lift, bolted cover, spring loaded', drawing: 'lift-check', drawEnds: 'socket-weld',
    material: 'forged-steel', grade: A105, rating: 'Class 800', sizes: range(15, 50), ends: ['socket-weld', 'screwed'], services: ['steam', 'oil', 'gas'],
    design: 'API 602', faceToFace: 'Maker’s standard', endStd: 'Socket-weld to ASME B16.11; NPT to ASME B1.20.1',
    test: steelTest, temp: '−29 to 425 °C', operation: 'Self-acting', trim: 'Trim 8: 13% Cr piston, Stellite-faced seat',
    summary: 'Small-bore non-return valve. The spring lets it work in vertical lines as well as horizontal.',
    parts: liftParts(A105, T13, 'Spiral wound, SS 304 / graphite', B7),
    l: L.forged, h: [0.9, 50], w: null, kg: [0.001, 0.05, 0.8],
  },
  {
    model: 'VY-800-FS', name: 'Forged steel Y-strainer', type: 'strainer', pattern: 'Y-pattern, bolted cover', drawing: 'strainer', drawEnds: 'socket-weld',
    material: 'forged-steel', grade: A105, rating: 'Class 800', sizes: range(15, 50), ends: ['socket-weld', 'screwed'], services: ['steam', 'oil', 'gas'],
    design: 'Wall thickness to API 602', faceToFace: 'Maker’s standard', endStd: 'Socket-weld to ASME B16.11; NPT to ASME B1.20.1',
    test: 'Body hydrostatic test to API 598', temp: '−29 to 425 °C', operation: 'None: clean through the cover', trim: 'Stainless steel 304 screen, 0.8 mm perforation; 40 mesh lining to order',
    summary: 'Guards steam traps, control valves and burners on small-bore lines.',
    parts: strainerParts(A105, 'Stainless steel AISI 304, perforated', 'Spiral wound, SS 304 / graphite', 'ASTM A105, ¼″ NPT', B7),
    l: L.strFS, h: [1.6, 45], w: null, kg: [0.0012, 0.05, 0.9],
  },
  {
    model: 'VY-PN40-CS', name: 'Cast steel Y-strainer', type: 'strainer', pattern: 'Y-pattern, bolted cover', drawing: 'strainer', drawEnds: 'flanged',
    material: 'cast-steel', grade: WCB, rating: 'PN 40', alsoRated: ['PN 25', 'Class 300'], sizes: range(15, 200), ends: ['flanged'], services: ['steam', 'oil', 'gas'],
    design: 'Maker’s standard, wall thickness to ASME B16.34', faceToFace: 'Maker’s standard', endStd: 'Flanges to BS EN 1092-1 PN 40 or ASME B16.5 Class 300',
    test: 'Body 60 bar, hydrostatic, to API 598', temp: '−29 to 400 °C', operation: 'None: clean through the cover', trim: 'Stainless steel 304 screen, 1.5 mm perforation (0.8 mm to DN 50)',
    summary: 'Steam and thermic-fluid strainer for boiler houses and process skids.',
    parts: strainerParts(WCB, 'Stainless steel AISI 304, perforated', 'Spiral wound, SS 304 / graphite', 'ASTM A105, ½″ NPT', B7),
    l: L.strCS, h: [1.4, 45], w: null, kg: [0.0032, 0.08, 3],
  },
]

export const products: Product[] = seeds.map((s) => ({ ...s, slug: s.model.toLowerCase() }))
export const bySlug = (slug: string) => products.find((p) => p.slug === slug)
export const byModel = (model: string) => products.find((p) => p.model === model)

export const ratingsOf = (p: Product): Rating[] => [p.rating, ...(p.alsoRated ?? [])]
export const sizeRange = (p: Product) => `DN ${p.sizes[0]}–${p.sizes[p.sizes.length - 1]}`
export const inchRange = (p: Product) => `${inch(p.sizes[0])}–${inch(p.sizes[p.sizes.length - 1])}`
export const fullName = (p: Product) => `${p.name}, ${p.rating}`

const r5 = (n: number) => Math.round(n / 5) * 5
export interface Dims {
  dn: number
  l: number
  h: number
  w: number | null
  kg: number
}
export function dimsFor(p: Product, dn: number): Dims {
  const kg = p.kg[0] * dn * dn + p.kg[1] * dn + p.kg[2]
  return {
    dn,
    l: p.l[dn] ?? 0,
    h: r5(p.h[0] * dn + p.h[1]),
    w: p.w ? Math.min(r5(p.w[0] * dn + p.w[1]), 900) : null,
    kg: kg < 10 ? Math.round(kg * 10) / 10 : Math.round(kg),
  }
}
export function testPressures(r: Rating) {
  const cwp = CWP[r]
  return { cwp, shell: Math.ceil(cwp * 1.5), seat: Math.ceil(cwp * 1.1), air: 6 }
}
/** Which letters the drawing of this product carries. */
export const dimLegend = (p: Product) => ({
  L: p.ends.includes('flanged') || p.ends.includes('wafer') ? 'Face to face' : 'End to end',
  H: p.type === 'strainer' ? 'Centre line to cover' : p.type === 'check' ? 'Centre line to top of cover' : 'Centre line to top, valve open',
  W: p.w ? (p.type === 'ball' || p.type === 'butterfly' ? 'Lever length' : 'Handwheel diameter') : null,
})
