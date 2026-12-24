// Every ornament tile on the site, drawn here as SVG and handed to CSS as custom properties.
const uri = (s: string) =>
  `url("data:image/svg+xml,${s.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ')}")`
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
const n1 = (n: number) => Number(n.toFixed(1))
const ring = (cx: number, cy: number, rad: number, n: number, r: number, fill: string, off = 0, extra = '') =>
  Array.from({ length: n }, (_, i) => {
    const a = off + (i / n) * Math.PI * 2
    return `<circle cx="${n1(cx + rad * Math.cos(a))}" cy="${n1(cy + rad * Math.sin(a))}" r="${n1(r)}" fill="${fill}"${extra}/>`
  }).join('')

/** A marigold seen from the front: three rings of petals with shadow in the creases. */
export function genda(cx: number, cy: number, r: number, c1: string, c2: string, c3: string): string {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${n1(r * 0.8)}" fill="${c3}"/>` +
    ring(cx, cy, r * 0.74, 12, r * 0.26, c1) +
    ring(cx, cy, r * 0.43, 9, r * 0.23, c2, 0.3) +
    `<circle cx="${cx}" cy="${cy}" r="${n1(r * 0.24)}" fill="${c3}"/>` +
    ring(cx, cy, r * 0.13, 5, r * 0.11, c1, 0.6)
  )
}
const ORANGE: [string, string, string] = ['#F28A0C', '#FFAE2B', '#C25400']
const RUST: [string, string, string] = ['#E4600E', '#F7892A', '#A33A00']
const RANI: [string, string, string] = ['#C2185B', '#E04A86', '#860D3E']
const MOGRA: [string, string, string] = ['#FFF4DD', '#FFFFFF', '#D9A950']
const cord = (h: number, c: string) => `<path d="M17 0V${h}" stroke="${c}" stroke-width="1.6"/>`

const gendaA = svg(34, 68, cord(68, '#8A4B00') + genda(17, 17, 16, ...ORANGE) + genda(17, 51, 16, ...RUST))
const gendaB = svg(34, 102, cord(102, '#8A4B00') + genda(17, 17, 16, ...RUST) + genda(17, 51, 14, ...MOGRA) + genda(17, 85, 16, ...RANI))
const gendaOne = svg(34, 34, genda(17, 17, 16, ...ORANGE))
const leafEnd = svg(
  34,
  34,
  `<path d="M17 0V8" stroke="#8A4B00" stroke-width="1.6"/><path d="M17 7C8 11 6 22 9 33C17 27 19 16 17 7Z" fill="#2F7A2B"/><path d="M17 7C26 11 28 22 25 33C17 27 15 16 17 7Z" fill="#46983A"/><circle cx="17" cy="6" r="4" fill="#B5124E"/>`,
)

// ---- sangeet: festoon bulbs on a sagging cord, and shisha mirror-work ----
const BULB_X = [15, 45, 75, 105, 135, 165, 195, 225]
const bulbY = (x: number) => {
  const t = x / 240
  return 6 + 180 * t * (1 - t)
}
const cordPath = `<path d="M0 6Q120 96 240 6" fill="none" stroke="#FFE9D6" stroke-opacity=".5" stroke-width="1.3"/>`
const festoonOff = svg(
  240,
  84,
  cordPath +
    BULB_X.map((x) => {
      const y = n1(bulbY(x))
      return `<path d="M${x} ${y}v5" stroke="#FFE9D6" stroke-opacity=".5" stroke-width="1.3"/><circle cx="${x}" cy="${n1(y + 10)}" r="5.2" fill="#8A3D62" stroke="#FFE9D6" stroke-opacity=".45"/>`
    }).join(''),
)
const festoonOn = (odd: number, glass: string, halo: string) =>
  svg(
    240,
    84,
    BULB_X.filter((_, i) => i % 2 === odd)
      .map((x) => {
        const y = n1(bulbY(x) + 10)
        return `<circle cx="${x}" cy="${y}" r="14" fill="${halo}" fill-opacity=".22"/><circle cx="${x}" cy="${y}" r="9" fill="${halo}" fill-opacity=".3"/><circle cx="${x}" cy="${y}" r="5.4" fill="${glass}"/><circle cx="${n1(x - 1.4)}" cy="${n1(y - 1.4)}" r="2" fill="#FFFBEF"/>`
      })
      .join(''),
  )
const mirror = (lit: boolean) =>
  svg(
    40,
    52,
    `<path d="M20 0V52" stroke="#FFC95C" stroke-opacity="${lit ? 0.9 : 0.45}" stroke-width="1.2"/>` +
      `<path d="M20 5L37 26L20 47L3 26Z" fill="${lit ? '#C2185B' : '#7A1445'}" stroke="#FFC95C" stroke-opacity="${lit ? 1 : 0.5}" stroke-width="1.2"/>` +
      ring(20, 26, 11.5, 14, 1.25, lit ? '#FFC95C' : '#B98A4A') +
      `<circle cx="20" cy="26" r="8.6" fill="${lit ? '#F4F1FA' : '#A996AE'}"/>` +
      (lit ? `<path d="M14.5 25a5.8 5.8 0 0 1 5-4.6" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="29.5" r="1.6" fill="#D9D2E6"/>` : ''),
  )
const tasselGold = svg(
  40,
  34,
  `<path d="M20 0V8" stroke="#FFC95C" stroke-width="1.2"/><circle cx="20" cy="9" r="4" fill="#FFC95C"/><path d="M15 12h10l3 20h-16Z" fill="#FF5C9A"/><path d="M17 14l-2 18M20 14v18M23 14l2 18" stroke="#5A0A31" stroke-opacity=".45" stroke-width=".9"/>`,
)

// ---- reception: flowers, foliage, a hanging tealight ----
const petalsAround = (cx: number, cy: number, n: number, rx: number, ry: number, off: number, fill: string, stroke: string, rot = 0) =>
  Array.from({ length: n }, (_, i) => {
    const deg = rot + (i * 360) / n
    return `<ellipse cx="${cx}" cy="${n1(cy - off)}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width=".8" transform="rotate(${n1(deg)} ${cx} ${cy})"/>`
  }).join('')
const rose = svg(
  64,
  64,
  petalsAround(32, 32, 6, 13, 15, 14, '#FFF6EA', '#D9A79C') +
    petalsAround(32, 32, 5, 10, 11.5, 8.5, '#FDE9DC', '#D9A79C', 30) +
    petalsAround(32, 32, 3, 7.5, 8, 4, '#F9D6C9', '#CF9189', 10) +
    `<circle cx="32" cy="32" r="5" fill="#F3BDB1" stroke="#C4807C" stroke-width=".8"/><path d="M29.6 32.6a2.6 2.6 0 1 1 2.8 2.4" fill="none" stroke="#B8696A" stroke-width="1" stroke-linecap="round"/>`,
)
const blossom = svg(
  44,
  44,
  petalsAround(22, 22, 5, 7.6, 10, 9.5, '#FFFDF8', '#D8AAA2') +
    `<circle cx="22" cy="22" r="4.6" fill="#F2A91E"/>` +
    ring(22, 22, 6.6, 7, 0.9, '#B8691B'),
)
const dahlia = svg(
  44,
  44,
  petalsAround(22, 22, 12, 4.4, 10, 10.5, '#B01450', '#7E0C38') +
    petalsAround(22, 22, 9, 3.6, 7, 6.6, '#D33A77', '#9A1247', 14) +
    `<circle cx="22" cy="22" r="3.6" fill="#7E0C38"/>`,
)
const leafShape = (x: number, y: number, deg: number, c: string, s = 1) =>
  `<path d="M0 0C6 -11 22 -13 30 -4C22 6 7 7 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${deg}) scale(${s})"/>`
const sprig = svg(
  84,
  52,
  `<path d="M4 44C26 40 52 30 80 8" fill="none" stroke="#8CC79A" stroke-width="1.4" stroke-linecap="round"/>` +
    leafShape(14, 42, -70, '#5FA06F') +
    leafShape(22, 40, 20, '#7DBB8A', 0.9) +
    leafShape(36, 34, -80, '#7DBB8A') +
    leafShape(44, 31, 12, '#5FA06F', 0.9) +
    leafShape(58, 23, -85, '#5FA06F', 0.85) +
    leafShape(64, 19, 5, '#93CFA0', 0.8),
)
const orb = svg(
  48,
  60,
  `<path d="M24 0V10" stroke="#F0C35A" stroke-opacity=".8" stroke-width="1"/><path d="M17 12h14" stroke="#F0C35A" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M17 12C6 18 3 30 6 40C9 52 17 58 24 58C31 58 39 52 42 40C45 30 42 18 31 12Z" fill="#FFF6EA" fill-opacity=".16" stroke="#F0C35A" stroke-opacity=".85" stroke-width="1.2"/>` +
    `<path d="M10 24C8 31 9 39 13 46" fill="none" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"/>` +
    `<rect x="17" y="42" width="14" height="11" rx="2" fill="#FFF6EA"/><path d="M24 42v-4" stroke="#3A2A10" stroke-width="1"/>`,
)
const flame = svg(
  16,
  24,
  `<path d="M8 0C12 7 15 11 15 16A7 7 0 0 1 1 16C1 11 5 8 8 0Z" fill="#F59E0B"/><path d="M8 9C10 13 11.5 15 11.5 18A3.5 3.5 0 0 1 4.5 18C4.5 15 6.5 13 8 9Z" fill="#FFE9A8"/>`,
)


// ---- haldi: turmeric thrown at the wall, and clay diyas ----
const splash = (c: string) =>
  svg(
    300,
    260,
    `<path d="M150 22C204 8 262 40 272 100C286 152 250 212 190 236C140 256 70 250 40 200C8 150 22 78 62 46C92 20 122 28 150 22Z" fill="${c}"/>` +
      [
        [26, 38, 11],
        [284, 58, 7],
        [16, 232, 8],
        [268, 238, 13],
        [150, 5, 5],
        [292, 150, 5],
        [8, 120, 6],
        [222, 252, 6],
        [96, 252, 4],
        [246, 22, 4],
      ]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)
        .join(''),
  )
const diya = svg(
  52,
  30,
  `<path d="M2 6C6 22 16 28 26 28C36 28 46 22 50 6C42 11 34 13 26 13C18 13 10 11 2 6Z" fill="#A8440F"/><path d="M2 6C10 12 18 14 26 14C34 14 42 12 50 6" fill="none" stroke="#E98A3A" stroke-width="2.2" stroke-linecap="round"/><circle cx="14" cy="20" r="1.5" fill="#FFE2A6"/><circle cx="26" cy="23" r="1.5" fill="#FFE2A6"/><circle cx="38" cy="20" r="1.5" fill="#FFE2A6"/>`,
)

// ---- trims: the border that runs under the bar and between sections ----
const trimHaldi = svg(
  44,
  22,
  `<path d="M0 0h44v3H0z" fill="#B5124E"/><circle cx="11" cy="5" r="9" fill="#F28A0C"/><circle cx="33" cy="5" r="9" fill="#E4600E"/><circle cx="11" cy="5" r="4" fill="#FFAE2B"/><circle cx="33" cy="5" r="4" fill="#F7892A"/><circle cx="22" cy="14" r="3" fill="#B5124E"/><circle cx="0" cy="14" r="3" fill="#B5124E"/><circle cx="44" cy="14" r="3" fill="#B5124E"/>`,
)
const trimMehndi = svg(
  44,
  22,
  `<path d="M0 2h44" stroke="#8C3410" stroke-width="1.6"/><path d="M0 5q11 15 22 0q11 15 22 0" fill="none" stroke="#8C3410" stroke-width="1.5"/><path d="M5 5q6 7 12 0M27 5q6 7 12 0" fill="none" stroke="#8C3410" stroke-width="1"/><circle cx="11" cy="6" r="1.5" fill="#8C3410"/><circle cx="33" cy="6" r="1.5" fill="#8C3410"/><circle cx="22" cy="12" r="2" fill="#8C3410"/><circle cx="0" cy="12" r="2" fill="#8C3410"/><circle cx="44" cy="12" r="2" fill="#8C3410"/><circle cx="22" cy="18.5" r="1.1" fill="#8C3410"/><circle cx="0" cy="18.5" r="1.1" fill="#8C3410"/><circle cx="44" cy="18.5" r="1.1" fill="#8C3410"/>`,
)
const trimSangeet = svg(
  44,
  22,
  `<path d="M0 1.5h44" stroke="#FFC95C" stroke-width="1.4"/><path d="M0 11L11 3L22 11L11 19ZM22 11L33 3L44 11L33 19Z" fill="#7A1445" stroke="#FFC95C" stroke-width="1"/><circle cx="11" cy="11" r="4" fill="#F4F1FA"/><circle cx="33" cy="11" r="4" fill="#F4F1FA"/><circle cx="22" cy="11" r="1.8" fill="#FF5C9A"/><circle cx="0" cy="11" r="1.8" fill="#FF5C9A"/><circle cx="44" cy="11" r="1.8" fill="#FF5C9A"/>`,
)
const trimReception = svg(
  44,
  22,
  `<path d="M0 1.5h44" stroke="#F0C35A" stroke-width="1.4"/><path d="M0 10q11-9 22 0t22 0" fill="none" stroke="#F0C35A" stroke-width="1.3"/><path d="M8 7q5-7 10-1q-5 6-10 1z" fill="#7DBB8A"/><path d="M26 13q5 7 10 1q-5-6-10-1z" fill="#5FA06F"/><circle cx="22" cy="10" r="3.4" fill="#FFF6EA"/><circle cx="0" cy="10" r="3.4" fill="#FFF6EA"/><circle cx="44" cy="10" r="3.4" fill="#FFF6EA"/><circle cx="22" cy="10" r="1.2" fill="#C2185B"/><circle cx="0" cy="10" r="1.2" fill="#C2185B"/><circle cx="44" cy="10" r="1.2" fill="#C2185B"/>`,
)
const bulletMehndi = svg(
  34,
  34,
  `<circle cx="17" cy="17" r="4" fill="#8C3410"/>` + ring(17, 17, 9.5, 8, 1.7, '#8C3410') + `<circle cx="17" cy="17" r="14" fill="none" stroke="#8C3410" stroke-width="1.2"/>`,
)
const bulletSangeet = svg(
  34,
  34,
  `<path d="M17 2L32 17L17 32L2 17Z" fill="#C2185B" stroke="#FFC95C" stroke-width="1.2"/>` + ring(17, 17, 9.6, 12, 1.1, '#FFC95C') + `<circle cx="17" cy="17" r="7" fill="#F4F1FA"/><path d="M12.6 16a4.6 4.6 0 0 1 4-3.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
)

export const TILE_CSS = `:root{
--t-genda-a:${uri(gendaA)};--t-genda-b:${uri(gendaB)};--t-genda:${uri(gendaOne)};--t-leaf-end:${uri(leafEnd)};
--t-festoon-off:${uri(festoonOff)};--t-festoon-a:${uri(festoonOn(0, '#FFD97A', '#FFC95C'))};--t-festoon-b:${uri(festoonOn(1, '#FFC2D6', '#FF7DB0'))};
--t-mirror:${uri(mirror(false))};--t-mirror-lit:${uri(mirror(true))};--t-tassel:${uri(tasselGold)};
--t-rose:${uri(rose)};--t-blossom:${uri(blossom)};--t-dahlia:${uri(dahlia)};--t-sprig:${uri(sprig)};--t-orb:${uri(orb)};--t-flame:${uri(flame)};
--trim-haldi:${uri(trimHaldi)};--trim-mehndi:${uri(trimMehndi)};--trim-sangeet:${uri(trimSangeet)};--trim-reception:${uri(trimReception)};
--t-splash-a:${uri(splash('#FFB000'))};--t-splash-b:${uri(splash('#FFDB52'))};--t-diya:${uri(diya)};
--b-mehndi:${uri(bulletMehndi)};--b-sangeet:${uri(bulletSangeet)};
}`
