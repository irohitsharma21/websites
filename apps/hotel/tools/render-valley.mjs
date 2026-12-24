#!/usr/bin/env node
// Renders the eight pehar stills of the valley from tools/valley.frag in headless Chrome (GPU), 2x supersampled.
//   node apps/hotel/tools/render-valley.mjs [--test]      (run from the repo root)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { launchChrome } from '../../../scripts/browser.mjs'
import { acquireLock } from '../../../scripts/lib.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const app = path.join(here, '..')
const test = process.argv.includes('--test')
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',').map(Number) : null
const frag = fs.readFileSync(path.join(here, 'valley.frag'), 'utf8')
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

// One row per pehar. Colours are art-directed per hour; the sun stays out of the frame at midday (the view faces the snows).
export const STILLS = [
  { id: 'dawn', zen: '#8E9CC8', mid: '#CDB7CF', hor: '#F7CDAE', glowCol: '#FF9E5E', sun: [0.56, -0.012], glow: 0.95, disc: 0, lx: 1, light: '#FFC0A0', haze: '#D9BFC9', ridge: '#272B42', snowLit: '#FFC4B2', snowSh: '#A3A8CE', mistCol: '#F3DCD8', mist: 0.95, cloud: '#FFB89C', cloudA: 0.75, stars: 0, milky: 0, lights: 0.12, moon: [0, 0], moonOn: 0, fg: '#141724', lantern: 0.45 },
  { id: 'morning', zen: '#6CA3DA', mid: '#A4C8E6', hor: '#E2ECEF', glowCol: '#FFF2D6', sun: [1.0, 0.62], glow: 0.35, disc: 0, lx: 0.75, light: '#FFF3D8', haze: '#CBDCE8', ridge: '#1E3A33', snowLit: '#FFFFFF', snowSh: '#B2C4DF', mistCol: '#F3F7F9', mist: 1.0, cloud: '#FFFFFF', cloudA: 0.55, stars: 0, milky: 0, lights: 0, moon: [0, 0], moonOn: 0, fg: '#13241E', lantern: 0 },
  { id: 'noon', zen: '#5A9BDC', mid: '#8DBCE6', hor: '#D3E4EE', glowCol: '#FFFFFF', sun: [0, 1.4], glow: 0.0, disc: 0, lx: 0.0, light: '#FFFFFF', haze: '#BBD3E6', ridge: '#24422F', snowLit: '#FFFFFF', snowSh: '#C3D2E6', mistCol: '#E6F0F5', mist: 0.32, cloud: '#FFFFFF', cloudA: 0.6, stars: 0, milky: 0, lights: 0, moon: [0, 0], moonOn: 0, fg: '#1A2C1F', lantern: 0 },
  { id: 'afternoon', zen: '#6199D2', mid: '#A5C3DD', hor: '#ECE3CF', glowCol: '#FFE4B4', sun: [-1.0, 0.5], glow: 0.4, disc: 0, lx: -0.75, light: '#FFE2B4', haze: '#D2D4D0', ridge: '#2B3E26', snowLit: '#FFF4E0', snowSh: '#B7C1D9', mistCol: '#EFE7D6', mist: 0.26, cloud: '#FFF6E6', cloudA: 0.5, stars: 0, milky: 0, lights: 0, moon: [0, 0], moonOn: 0, fg: '#1B291B', lantern: 0 },
  { id: 'dusk', zen: '#2D3466', mid: '#7B5088', hor: '#F6A45A', glowCol: '#FF7E34', sun: [-0.52, 0.016], glow: 1.05, disc: 1, lx: -1, light: '#FF9656', haze: '#B4788A', ridge: '#1D1A32', snowLit: '#FFAE78', snowSh: '#716C9C', mistCol: '#E7A58E', mist: 0.55, cloud: '#FF9A68', cloudA: 0.8, stars: 0.06, milky: 0, lights: 0.5, moon: [0, 0], moonOn: 0, fg: '#0F0E1A', lantern: 0.9 },
  { id: 'evening', zen: '#0A1230', mid: '#15244C', hor: '#2A3B68', glowCol: '#5B77B8', sun: [0.44, 0.215], glow: 0.22, disc: 0, lx: 0.6, light: '#8EA6DC', haze: '#1E2C54', ridge: '#070B18', snowLit: '#A9BDE6', snowSh: '#3E4D7E', mistCol: '#34477C', mist: 0.55, cloud: '#2B3A68', cloudA: 0.4, stars: 0.7, milky: 0.25, lights: 1.0, moon: [0.44, 0.215], moonPy: 0.7, moonOn: 1, fg: '#04060D', lantern: 1 },
  { id: 'midnight', zen: '#03060F', mid: '#091228', hor: '#141F40', glowCol: '#3A4E86', sun: [0.2, 1.2], glow: 0.0, disc: 0, lx: 0.3, light: '#6F84BA', haze: '#111B38', ridge: '#04070F', snowLit: '#8EA2CE', snowSh: '#2C3862', mistCol: '#1D2B54', mist: 0.4, cloud: '#16203F', cloudA: 0.3, stars: 1.0, milky: 1.0, lights: 0.5, moon: [0, 0], moonOn: 0, fg: '#020409', lantern: 0.8 },
  { id: 'smallhours', zen: '#050914', mid: '#0C1730', hor: '#1B2B50', glowCol: '#6B7FB0', sun: [-0.46, 0.105], glow: 0.2, disc: 0, lx: -0.6, light: '#7C90C4', haze: '#15213F', ridge: '#050810', snowLit: '#8597C6', snowSh: '#2B365A', mistCol: '#2B3C68', mist: 1.0, cloud: '#1A2646', cloudA: 0.35, stars: 0.8, milky: 0.35, lights: 0.2, moon: [-0.46, 0.105], moonPy: 1.1, moonOn: 1, fg: '#030509', lantern: 0.6 },
]

const layersOnly = process.argv.includes('--layers')
const SHAPES = layersOnly
  ? [ { key: 'l', w: 1920, h: 1200, ss: 2, widths: [1920, 1280] }, { key: 'p', w: 1080, h: 1920, ss: 2, widths: [1080, 720] } ]
  : test
  ? [ { key: 'l', w: 640, h: 400, ss: 1, widths: [640] }, { key: 'p', w: 360, h: 640, ss: 1, widths: [360] } ]
  : [ { key: 'l', w: 1920, h: 1200, ss: 2, widths: [1920, 1280, 640] }, { key: 'p', w: 1080, h: 1920, ss: 2, widths: [1080, 720] } ]

const html = `<!doctype html><body style="margin:0;background:#000"><canvas id="c"></canvas><script>
window.render = (frag, W, H, u) => {
  const c = document.getElementById('c'); c.width = W; c.height = H;
  const gl = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) return 'no webgl2';
  const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, '#version 300 es\\nin vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }'));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, W, H);
  for (const [k, v] of Object.entries(u)) { const l = gl.getUniformLocation(p, k); if (!l) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2f(l, v[0], v[1]); else gl.uniform3f(l, v[0], v[1], v[2]); }
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  window.__gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '?';
  return c.toDataURL('image/png');
}
</script></body>`

const release = process.argv.includes('--nolock') ? null : await acquireLock('chrome', { slots: 3, quiet: true })
const browser = await launchChrome()
const page = await browser.newPage({ viewport: { width: 800, height: 600 } })
page.on('console', (m) => console.log('[page]', m.text()))
await page.setContent(html)
const outDir = test ? path.join(app, 'assets-src/valley/test') : path.join(app, 'public/valley')
fs.mkdirSync(outDir, { recursive: true })
fs.mkdirSync(path.join(app, 'assets-src/valley'), { recursive: true })
for (const shape of SHAPES) {
  const portrait = shape.key === 'p'
  for (let n = 0; n < STILLS.length; n++) {
    if (only && !only.includes(n)) continue
    const s = STILLS[n]
    const S = portrait ? 1.12 : 1.0
    const sx = portrait ? 0.50 : 1.0
    const u = {
      uRes: [shape.w * shape.ss, shape.h * shape.ss], uS: S, uHorizon: portrait ? 0.41 : 0.40, uPortrait: portrait ? 1 : 0,
      uZen: hex(s.zen), uMid: hex(s.mid), uHor: hex(s.hor), uGlowCol: hex(s.glowCol), uLight: hex(s.light), uHaze: hex(s.haze), uRidge: hex(s.ridge),
      uSnowLit: hex(s.snowLit), uSnowSh: hex(s.snowSh), uMistCol: hex(s.mistCol), uCloud: hex(s.cloud), uFg: hex(s.fg),
      uSun: [s.sun[0] * sx, s.sun[1]], uMoon: [s.moon[0] * sx, s.moon[1] * (portrait ? (s.moonPy ?? 1) : 1)], uGlow: s.glow, uDisc: s.disc, uLx: s.lx, uStars: s.stars, uLights: s.lights, uMist: s.mist,
      uCloudA: s.cloudA, uMoonOn: s.moonOn, uLantern: s.lantern, uMilky: s.milky,
    }
    if (portrait && s.moonOn) u.uSun = u.uMoon
    for (const [layer, prefix] of layersOnly ? [[1, 's'], [2, 'g']] : [[0, '']]) {
      u.uLayer = layer
      const data = await page.evaluate(([f, W, H, uu]) => window.render(f, W, H, uu), [frag, shape.w * shape.ss, shape.h * shape.ss, u])
      if (!data.startsWith('data:')) throw new Error(data)
      const png = Buffer.from(data.split(',')[1], 'base64')
      if (!test && !layersOnly) await sharp(png).resize(shape.w).png().toFile(path.join(app, `assets-src/valley/${shape.key}-${n}.png`))
      for (const w of shape.widths) {
        const file = path.join(outDir, `${prefix}${shape.key}-${n}-${w}.webp`)
        await sharp(png).resize(w, Math.round((w * shape.h) / shape.w), { kernel: 'lanczos3' }).webp({ quality: 80, alphaQuality: 92, smartSubsample: true, effort: 5 }).toFile(file)
      }
    }
    process.stdout.write(`${shape.key}-${n} `)
  }
}
console.log('\nGPU:', await page.evaluate(() => window.__gpu))
await browser.close()
release?.()
if (test) {
  const tiles = []
  for (let n = 0; n < 8; n++) tiles.push({ input: path.join(outDir, `l-${n}-640.webp`), left: (n % 4) * 640, top: Math.floor(n / 4) * 400 })
  await sharp({ create: { width: 2560, height: 800, channels: 3, background: '#000' } }).composite(tiles).jpeg({ quality: 84 }).toFile(path.join(outDir, 'sheet-l.jpg'))
  const pt = []
  for (let n = 0; n < 8; n++) pt.push({ input: path.join(outDir, `p-${n}-360.webp`), left: n * 360, top: 0 })
  await sharp({ create: { width: 2880, height: 640, channels: 3, background: '#000' } }).composite(pt).jpeg({ quality: 84 }).toFile(path.join(outDir, 'sheet-p.jpg'))
}
