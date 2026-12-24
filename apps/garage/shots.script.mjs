// Interaction frames for the reviewer: add jobs from the scene, jump with a hotspot, fill the booking form.
export default async function ({ page, shot, width, path }) {
  const vh = page.viewportSize().height
  if (path === '/') {
    const scene = await page.evaluate(() => document.querySelector('section[aria-label^="One wheel"]').offsetHeight)
    const at = async (p, name) => {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(p * (scene - vh)))
      await page.waitForTimeout(700)
      await shot(name)
    }
    await at(0.1, 'scene-10')
    await at(0.2, 'scene-20')
    await at(0.3, 'scene-30')
    await at(0.39, 'scene-tyre')
    await page.locator('button[aria-pressed]').first().click()
    await page.waitForTimeout(400)
    await shot('scene-tyre-added')
    await at(0.52, 'scene-disc')
    await at(0.58, 'scene-caliper')
    await at(0.77, 'scene-strut')
    await at(0.83, 'scene-arm')
    await at(0.92, 'scene-closing')
    await at(0.99, 'scene-back')
    for (const [sel, name, block] of [
      ['#menu', 'menu', 'start'],
      ['#menu ul', 'menu-cards', 'center'],
      ['section[aria-labelledby="torque-h"]', 'torque-rolling', 'end'],
      ['section[aria-labelledby="torque-h"]', 'torque', 'center'],
      ['#detailing', 'detailing', 'start'],
      ['#detailing ul', 'detailing-table', 'center'],
      ['section[aria-labelledby="day-h"]', 'day', 'center'],
      ['#visit', 'visit', 'center'],
    ]) {
      await page.evaluate(([q, b]) => document.querySelector(q).scrollIntoView({ block: b }), [sel, block])
      await page.waitForTimeout(1100)
      await shot(name)
    }
  }
  if (path === '/book/') {
    await page.locator('button[type="submit"]').click()
    await page.waitForTimeout(400)
    await shot('book-errors')
    await page.locator('button[name="slot"]:not([disabled])').first().click()
    await page.fill('#f-name', 'Asha Verma')
    await page.fill('#f-phone', '98765 43210')
    await page.fill('#f-car', '2019 petrol hatchback')
    await page.waitForTimeout(300)
    await shot('book-filled')
    await page.locator('button[type="submit"]').click()
    await page.waitForTimeout(1500)
    await shot('book-success')
  }
}
