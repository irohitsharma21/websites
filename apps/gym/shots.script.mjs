// Hero interaction frames (arrival, add plates, the dip, the settled state, press, the scroll lift, strip),
// and the share image, taken in the same Chrome session to save a trip through the queue.
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export default async function ({ page, shot, path: route, width, base }) {
  if (route !== '/') return
  if (width === 1440) {
    const og = await page.context().newPage()
    await og.setViewportSize({ width: 1200, height: 630 })
    await og.goto(base + '/og/', { waitUntil: 'networkidle' })
    await og.evaluate(() => document.fonts.ready)
    await og.waitForTimeout(5600)
    await og.screenshot({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), 'public/og.jpg'), type: 'jpeg', quality: 86 })
    await og.close()
  }
  if (width !== 390 && width !== 1440) return
  await page.reload({ waitUntil: 'load' })
  await page.waitForTimeout(650)
  await shot('hero-a-letters-rising')
  await page.waitForTimeout(700)
  await shot('hero-b-bar-dropping')
  await page.waitForTimeout(4200)
  await shot('hero-c-settled-140')
  const reduced = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const b25 = page.getByRole('button', { name: 'Add 25 kilograms a side' })
  await b25.click()
  if (reduced) {
    await page.waitForTimeout(300)
    await shot('hero-d-reduced-after-add')
    return
  }
  await page.waitForTimeout(300)
  await shot('hero-d-plate-sliding')
  await page.waitForTimeout(200)
  await shot('hero-e-landing-dip')
  await page.waitForTimeout(1900)
  await shot('hero-f-settled-190')
  await b25.click()
  await page.waitForTimeout(2200)
  await shot('hero-g-full-240')
  const stage = page.getByRole('button', { name: /under a loaded barbell/ })
  const box = await stage.boundingBox()
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.3)
  await page.mouse.down()
  await page.waitForTimeout(500)
  await shot('hero-h-pressed-right')
  await page.mouse.up()
  await page.waitForTimeout(1200)
  const vh = await page.evaluate(() => innerHeight)
  for (const [f, name] of [[0.35, 'hero-i-lift-start'], [0.6, 'hero-j-lift-mid'], [0.9, 'hero-k-lifted']]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(vh * f))
    await page.waitForTimeout(700)
    await shot(name)
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForTimeout(1300)
  await shot('hero-l-back-down')
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: 'Strip' }).click()
    await page.waitForTimeout(140)
  }
  await page.waitForTimeout(2200)
  await shot('hero-m-empty-bar')
}
