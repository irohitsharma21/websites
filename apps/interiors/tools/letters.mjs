// The studio's name as wall lettering: tall monoline capitals drawn by hand (no font file needed),
// placed on the back wall of the 1600 × 1200 frame. Used by compose.mjs to make the letter mask.
const SW = 13
const glyphs = [
  { w: 40, d: [`M6.5,-6 V106`, `M41,-10 L9,58`, `M17,38 L39,110`] }, // K
  { w: 46, d: [`M2,112 L23,-2 L44,112`], bar: `M11,71 H35` }, // A
  { w: 54, d: [`M6.5,106 V-6`, `M47.5,106 V-6`, `M4,-8 L27,72 L50,-8`] }, // M
  { w: 42, d: [`M6.5,-6 V106`, `M0,6.5 H17 A19.5,19.5 0 0 1 17,45.5 H0`, `M16,44 L36,112`] }, // R
  { w: 46, d: [`M2,112 L23,-2 L44,112`], bar: `M11,71 H35` }, // A
]
const GAP = 7
export const lettersBox = { x: 352, y: 222, w: 896, h: 348 } // on the back wall, in frame pixels
export function lettersSvg(W = 1600, H = 1200) {
  const total = glyphs.reduce((a, g) => a + g.w, 0) + GAP * (glyphs.length - 1)
  const sx = lettersBox.w / total, sy = lettersBox.h / 100
  let x = 0, out = ''
  glyphs.forEach((g, i) => {
    out += `<clipPath id="c${i}"><rect x="0" y="0" width="${g.w}" height="100"/></clipPath>`
    out += `<g transform="translate(${x} 0)" clip-path="url(#c${i})" fill="none" stroke="#fff" stroke-width="${SW}" stroke-linejoin="miter" stroke-miterlimit="10">`
    out += g.d.map((d) => `<path d="${d}"/>`).join('')
    if (g.bar) out += `<path d="${g.bar}" stroke-width="${SW - 2}"/>`
    out += `</g>`
    x += g.w + GAP
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/><g transform="translate(${lettersBox.x} ${lettersBox.y}) scale(${sx} ${sy})">${out}</g></svg>`
}
