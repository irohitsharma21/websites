import { genda } from './tiles'

// The brass parat of the haldi scene, seen from above. Each ring is one small SVG picture, so the browser can turn
// it as a single layer.
const uri = (s: string) => `url("data:image/svg+xml,${encodeURIComponent(s.replace(/\s+/g, ' ')).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%22/g, "'")}")`
const S = 800
const C = S / 2
const wrap = (defs: string, body: string) => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}"><defs>${defs}</defs>${body}</svg>`)
const at = (n: number, rad: number, ids: string[], off = 0, spin = false) =>
  Array.from({ length: n }, (_, i) => {
    const deg = off + (i * 360) / n
    const a = (deg * Math.PI) / 180
    const x = Math.round((C + rad * Math.cos(a)) * 10) / 10
    const y = Math.round((C + rad * Math.sin(a)) * 10) / 10
    return `<use href="#${ids[i % ids.length]}" transform="translate(${x} ${y})${spin ? ` rotate(${Math.round(deg)})` : ''}"/>`
  }).join('')
const flower = (id: string, r: number, c: [string, string, string]) =>
  `<g id="${id}"><circle cx="3" cy="6" r="${r}" fill="#5A2A00" fill-opacity=".3"/>${genda(0, 0, r, ...c)}</g>`

const ORANGE: [string, string, string] = ['#F28A0C', '#FFAE2B', '#C25400']
const RUST: [string, string, string] = ['#E4600E', '#F7892A', '#A33A00']
const RANI: [string, string, string] = ['#C2185B', '#E04A86', '#860D3E']
const MOGRA: [string, string, string] = ['#FFF4DD', '#FFFFFF', '#D9A950']

export const RING_OUTER = wrap(flower('a', 44, ORANGE) + flower('b', 44, RUST), at(24, 300, ['a', 'b']))
export const RING_LEAF = wrap(
  `<g id="l"><path d="M-10 0C4 -20 46 -22 74 0C46 22 4 20 -10 0Z" fill="#2F7A2B"/><path d="M-6 0H66" stroke="#9CCB6B" stroke-width="2.4" stroke-linecap="round"/></g><g id="m"><path d="M-10 0C4 -20 46 -22 74 0C46 22 4 20 -10 0Z" fill="#46983A"/><path d="M-6 0H66" stroke="#C7E58E" stroke-width="2.4" stroke-linecap="round"/></g>`,
  at(18, 196, ['l', 'm'], 0, true),
)
export const RING_INNER = wrap(flower('r', 34, RANI) + flower('w', 27, MOGRA), at(16, 182, ['r', 'w']))
/** Ubtan in a small brass bowl: turmeric paste with the swirl of the fingers that mixed it. */
export const BOWL = wrap(
  `<radialGradient id="p" cx=".4" cy=".34"><stop offset="0" stop-color="#FFE477"/><stop offset=".55" stop-color="#FFC21A"/><stop offset="1" stop-color="#E08E00"/></radialGradient><linearGradient id="q" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE9A6"/><stop offset=".45" stop-color="#B87A17"/><stop offset=".7" stop-color="#F6CE68"/><stop offset="1" stop-color="#8A5208"/></linearGradient>`,
  `<circle cx="406" cy="416" r="142" fill="#5A2A00" fill-opacity=".34"/><circle cx="400" cy="400" r="138" fill="url(#q)"/><circle cx="400" cy="400" r="120" fill="#8A5208"/><circle cx="400" cy="402" r="115" fill="url(#p)"/>` +
    `<path d="M400 402C414 384 440 396 436 422C430 456 380 462 360 430C338 392 366 342 414 342C472 344 500 398 484 446" fill="none" stroke="#C97A00" stroke-opacity=".6" stroke-width="13" stroke-linecap="round"/><path d="M398 397C412 379 438 391 434 417C428 451 378 457 358 425C336 387 364 337 412 337C470 339 498 393 482 441" fill="none" stroke="#FFF0A8" stroke-width="7" stroke-linecap="round"/>`,
)
