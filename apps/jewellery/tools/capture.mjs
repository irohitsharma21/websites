// Photograph the site's own ring: poster, 36-frame turntable, pose stills, share picture.
//   node apps/jewellery/tools/capture.mjs [--test <dir>] [--scenes]   (--scenes: only the four stones and three metals)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { launchChrome } from '../../../scripts/browser.mjs'
import { acquireLock } from '../../../scripts/lib.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const test = process.argv.includes('--test')
const server = await serveSlug('jewellery')
const release = await acquireLock('chrome', { slots: 5, quiet: true })
const browser = await launchChrome()
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 })
page.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 300)))
page.on('pageerror', (e) => console.log('pageerror:', String(e).slice(0, 300)))
await page.goto(server.url + '/capture/', { waitUntil: 'networkidle' })
await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 })
const gpu = await page.evaluate(() => {
  const c = document.createElement('canvas').getContext('webgl2')
  const e = c.getExtension('WEBGL_debug_renderer_info')
  return c.getParameter(e.UNMASKED_RENDERER_WEBGL)
})
console.log('GPU:', gpu)
const snap = async (design, pose) => {
  await page.evaluate(([d, p]) => window.__cap(d, p), [design, pose])
  await page.waitForTimeout(140)
  return page.screenshot({ type: 'png', omitBackground: true })
}
const BASE = { fov: 24, sx: 0, sy: 0, free: 1, drift: 0 }
const STAGE = { ...BASE, yaw: -0.55, pitch: 0.7, zoom: 1.12, focus: 0.14 }
const HERO = { ...BASE, yaw: -0.55, pitch: 0.62, zoom: 1.5, focus: 0.1 }
const STONE = { ...BASE, yaw: -0.3, pitch: 1.12, zoom: 2.4, focus: 1 }
const out = (p) => {
  const f = path.join(app, p)
  fs.mkdirSync(path.dirname(f), { recursive: true })
  return f
}
const webp = async (png, file, size = 720, q = 80) => sharp(png).resize(size).webp({ quality: q, alphaQuality: 90 }).toFile(out(file))
async function scenes() {
  for (const [stone, cut] of [['diamond', 'round'], ['ruby', 'round'], ['emerald', 'oval'], ['sapphire', 'oval']]) await webp(await snap({ stone, cut }, STONE), `public/seq/s-${stone}.webp`)
  for (const metal of ['y22', 'r18', 'pt']) await webp(await snap({ metal }, { ...BASE, yaw: -1.0, pitch: 0.5, zoom: 1.3, focus: 0.05 }), `public/seq/s-${metal}.webp`)
}
if (process.argv.includes('--scenes')) await scenes()
else if (test) {
  const dir = process.argv[process.argv.indexOf('--test') + 1]
  fs.mkdirSync(dir, { recursive: true })
  const save = async (n, d, p) => sharp(await snap(d, p)).flatten({ background: '#2a0a10' }).jpeg({ quality: 84 }).toFile(path.join(dir, n + '.jpg'))
  await save('hero', {}, HERO)
  await save('inside', {}, { ...BASE, yaw: 1.7, pitch: 1.2, zoom: 150, focus: 1, fov: 66 })
  await save('inside2', {}, { ...BASE, yaw: 2.3, pitch: 1.2, zoom: 330, focus: 1, fov: 66 })
  await save('approach', {}, { ...BASE, yaw: 1.2, pitch: 1.2, zoom: 6, focus: 1 })
  await save('ruby', { stone: 'ruby' }, STONE)
  await save('emerald', { stone: 'emerald', cut: 'oval' }, STONE)
} else {
  fs.writeFileSync(out('assets-src/img/ring/hero.png'), await snap({}, HERO))
  fs.writeFileSync(out('assets-src/img/ring/poster.png'), await snap({}, STAGE))
  for (let i = 0; i < 36; i++) await webp(await snap({}, { ...STAGE, yaw: STAGE.yaw + (i / 36) * Math.PI * 2 }), `public/seq/ring-${String(i).padStart(2, '0')}.webp`, 720, 74)
  await webp(await snap({}, { ...BASE, yaw: -0.3, pitch: 1.12, zoom: 2.5, focus: 1 }), 'public/seq/pose-stone.webp')
  await webp(await snap({}, { ...BASE, yaw: 0.95, pitch: 0.02, zoom: 2.3, focus: 0.8 }), 'public/seq/pose-claws.webp')
  await webp(await snap({}, { ...BASE, yaw: 0, pitch: 0.98, zoom: 1.45, focus: 0 }), 'public/seq/pose-inside.webp')
  await webp(await snap({}, { ...BASE, yaw: 0.95, pitch: 0.02, zoom: 2.0, focus: 0.8 }), 'public/seq/s-gallery.webp')
  await scenes()
  await webp(await snap({}, { ...HERO, zoom: 1.35 }), 'public/seq/og.webp', 900, 90)
}
await browser.close()
if (typeof release === 'function') await release()
await server.close()
console.log('captured')
