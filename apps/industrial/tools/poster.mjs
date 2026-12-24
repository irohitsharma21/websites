// Renders the still poster of the hero valve from the live three.js scene (same camera, same light):
//   node apps/industrial/tools/poster.mjs      (after node scripts/build.mjs industrial; rebuild afterwards)
// Output: public/valve-poster.webp, 900x1800 with a transparent background.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { acquireLock, sleep } from '../../../scripts/lib.mjs'
import { launchChrome } from '../../../scripts/browser.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const server = await serveSlug('industrial')
const release = await acquireLock('chrome', { slots: 3, quiet: true })
const browser = await launchChrome()
const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 })
await page.goto(server.url + '/?q=high', { waitUntil: 'load' })
await page.waitForFunction(() => Boolean(window.__valve), null, { timeout: 30000 })
await sleep(600)
const url = await page.evaluate(() => window.__valve.snapshot(900, 1800))
await browser.close()
await server.close()
if (typeof release === 'function') await release()
const png = Buffer.from(url.split(',')[1], 'base64')
const out = path.join(here, '../public/valve-poster.webp')
const buf = await sharp(png).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toBuffer()
fs.writeFileSync(out, buf)
console.log(`valve-poster.webp ${(buf.length / 1024).toFixed(0)} KB`)
process.exit(0)
