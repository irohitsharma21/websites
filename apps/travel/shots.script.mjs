// Used two ways:
//   CAPTURE=1 node scripts/shots.mjs travel --widths 1440 --frames 1 --out .shots-cap --script apps/travel/shots.script.mjs
//     → renders the poster view and the six camp views in the real WebGL scene, with a transparent sky,
//       and saves them as stills (assets-src/img/stills) for first paint and for the no-WebGL version
//   node scripts/shots.mjs travel --script apps/travel/shots.script.mjs  → frames of the interactions
import fs from 'node:fs'
import path from 'node:path'
const dir = path.resolve(import.meta.dirname, 'assets-src/img/stills')
const CAMPS = [0, 30, 124, 171, 212, 259]

export default async function ({ page, shot, width, path: p }) {
  if (p === '/' && process.env.CAPTURE) {
    if (width !== 1440) return
    await page.waitForFunction(() => window.__flight, null, { timeout: 30000 })
    await page.waitForTimeout(800)
    fs.mkdirSync(dir, { recursive: true })
    const save = async (name, args) => {
      const url = await page.evaluate((a) => window.__flight.capture(...a), args)
      fs.writeFileSync(path.join(dir, name), Buffer.from(url.split(',')[1], 'base64'))
    }
    await save('hero-wide.png', [0, 0, 1, 1920, 1200])
    await save('hero-tall.png', [0, 0, 1, 1080, 2160])
    for (let i = 0; i < CAMPS.length; i++) await save(`stop-${i}.png`, [1, CAMPS[i], 1, 1600, 1000])
    console.log('stills saved to', dir)
    return
  }
  if (p === '/') {
    const camps = page.locator('nav[aria-label="Camps along the route"] button')
    await camps.nth(2).click({ force: true })
    await page.waitForTimeout(900)
    await shot('fly-mid')
    await page.waitForTimeout(3000)
    await shot('fly-camp')
  }
  if (p === '/plan/') {
    await page.getByText('Pin Bhaba Pass').first().click()
    await page.getByText('New to trekking').first().click()
    await page.waitForTimeout(500)
    await shot('plan-warned')
    await page.getByRole('button', { name: /Send enquiry/ }).click()
    await page.waitForTimeout(400)
    await shot('plan-errors')
  }
}
