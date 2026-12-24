#!/usr/bin/env node
// Take the two views of a sample that the main site shows: desktop (1440x900) and phone (390x844), first screen.
//   node scripts/capture.mjs <slug> [--url https://live-site] [--path /] [--wait 2500] [--clock 10:40]
// Writes apps/hub/assets-src/img/samples/<slug>/desktop.png and phone.png, then run: node scripts/img.mjs hub
import fs from 'node:fs'
import path from 'node:path'
import { appDir, parseArgs, sleep } from './lib.mjs'
import { launchChrome, shiftClock, VIEWPORTS } from './browser.mjs'
import { serveSlug } from './serve.mjs'

const args = parseArgs()
const slug = args._[0]
if (!slug) {
  console.error('usage: node scripts/capture.mjs <slug> [--url …] [--path /] [--wait 2500]')
  process.exit(2)
}
const server = args.url ? { url: String(args.url).replace(/\/$/, ''), close: async () => {} } : await serveSlug(slug)
const outDir = path.join(appDir('hub'), 'assets-src/img/samples', slug)
fs.mkdirSync(outDir, { recursive: true })
const __releaseChrome = await (await import('./lib.mjs')).acquireLock('chrome', { slots: 3, quiet: true })
const browser = await launchChrome()
for (const [name, vp] of [['desktop', VIEWPORTS[1440]], ['phone', VIEWPORTS[390]]]) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 2, isMobile: Boolean(vp.isMobile), hasTouch: Boolean(vp.hasTouch), ...(vp.userAgent ? { userAgent: vp.userAgent } : {}), locale: 'en-IN', timezoneId: 'Asia/Kolkata' })
  await shiftClock(context, args.clock)
  const page = await context.newPage()
  await page.goto(server.url + String(args.path ?? '/'), { waitUntil: 'load', timeout: 45000 })
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {})
  await page.evaluate(() => document.fonts.ready)
  await sleep(Number(args.wait ?? 2500))
  await page.screenshot({ path: path.join(outDir, `${name}.png`), type: 'png' })
  await context.close()
  console.log(`apps/hub/assets-src/img/samples/${slug}/${name}.png`)
}
await browser.close()
await server.close()
process.exit(0)
