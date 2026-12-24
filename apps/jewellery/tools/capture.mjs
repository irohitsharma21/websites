// Photograph the site's own ring: poster, 36-frame turntable, pose stills, share picture.
//   node apps/jewellery/tools/capture.mjs [--test]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { launchChrome } from '../../../scripts/browser.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'

const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const test = process.argv.includes('--test')
const server = await serveSlug('jewellery')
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
  await page.waitForTimeout(60)
  return page.screenshot({ type: 'png' })
}
const HERO = { yaw: -0.55, pitch: 0.62, zoom: 1.08, focus: 0.1 }
const POSES = {
  stone: { yaw: -0.3, pitch: 1.12, zoom: 2.5, focus: 1 },
  claws: { yaw: 0.95, pitch: 0.02, zoom: 2.3, focus: 0.8 },
  inside: { yaw: 0, pitch: 0.98, zoom: 1.45, focus: 0, free: 0 },
}
const out = (p) => {
  const f = path.join(app, p)
  fs.mkdirSync(path.dirname(f), { recursive: true })
  return f
}
if (test) {
  const dir = process.argv[process.argv.indexOf('--test') + 1]
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'hero.png'), await snap({}, HERO))
  for (const [k, p] of Object.entries(POSES)) fs.writeFileSync(path.join(dir, `${k}.png`), await snap({}, p))
  fs.writeFileSync(path.join(dir, 'ruby-rose.png'), await snap({ metal: 'r18', stone: 'ruby' }, { ...HERO, yaw: 0.4 }))
  fs.writeFileSync(path.join(dir, 'emerald-oval-pt.png'), await snap({ metal: 'pt', stone: 'emerald', cut: 'oval', carat: 2 }, POSES.stone))
  fs.writeFileSync(path.join(dir, 'sapphire-w.png'), await snap({ metal: 'w18', stone: 'sapphire', carat: 1.5 }, { ...HERO, yaw: 1.2, zoom: 1.6, focus: 0.6 }))
} else {
  fs.writeFileSync(out('assets-src/img/ring/poster.png'), await snap({}, HERO))
  for (let i = 0; i < 36; i++) {
    const png = await snap({}, { ...HERO, yaw: HERO.yaw + (i / 36) * Math.PI * 2 })
    await sharp(png).resize(720).webp({ quality: 72 }).toFile(out(`public/seq/ring-${String(i).padStart(2, '0')}.webp`))
  }
  for (const [k, p] of Object.entries(POSES)) {
    const png = await snap({}, p)
    await sharp(png).resize(720).webp({ quality: 78 }).toFile(out(`public/seq/pose-${k}.webp`))
  }
  await sharp(await snap({}, { ...HERO, yaw: -0.5, zoom: 1.2 })).resize(900).webp({ quality: 88 }).toFile(out('public/seq/og.webp'))
}
await browser.close()
await server.close()
console.log('captured')
