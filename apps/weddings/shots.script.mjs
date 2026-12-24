// Change-over frames: each function, mid-cloth and settled. Planner: a few interactions.
export default async function ({ page, shot, path }) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  if (path === '/') {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await wait(900)
    for (const id of ['mehndi', 'sangeet', 'reception']) {
      await page.evaluate((x) => document.getElementById(`tab-${x}`).click(), id)
      await wait(330)
      await shot(`cloth-${id}`)
      await wait(4200)
      await shot(`dressed-${id}`)
    }
    await page.evaluate(() => document.getElementById('tab-haldi').click())
    await wait(2600)
    await page.mouse.move(300, 300)
    await page.mouse.move(700, 320, { steps: 6 })
    await wait(350)
    await shot('haldi-pushed')
  }
  if (path.startsWith('/plan')) {
    await page.evaluate(() => document.getElementById('estimate').scrollIntoView())
    await wait(500)
    await page.click('button[aria-label="Raise decor and flowers by 10%"]')
    await page.click('button[aria-label="Raise decor and flowers by 10%"]')
    await wait(700)
    await shot('adjusted')
    await page.evaluate(() => document.getElementById('enquiry').scrollIntoView())
    await page.click('#enquiry button[type="submit"]')
    await wait(400)
    await shot('form-errors')
    await page.fill('#e-name', 'Test Visitor')
    await page.fill('#e-phone', '9876543210')
    await page.fill('#e-when', 'November 2027')
    await page.click('#enquiry button[type="submit"]')
    await wait(1500)
    await shot('form-success')
  }
}
