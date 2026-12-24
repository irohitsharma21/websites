// Change-over frames: each function, mid-cloth and settled. Planner: a few interactions.
export default async function ({ page, shot, path }) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  if (path === '/') {
    await page.evaluate(() => window.scrollTo(0, 0))
    await wait(400)
    for (const id of ['mehndi', 'sangeet', 'reception']) {
      await page.click(`#tab-${id}`)
      await wait(330)
      await shot(`cloth-${id}`)
      await wait(3600)
      await shot(`dressed-${id}`)
    }
    await page.evaluate(() => document.getElementById('function').scrollIntoView())
    await wait(900)
    await shot('reception-sheet')
    await page.click('#tab-sangeet')
    await wait(2200)
    await shot('sangeet-sheet')
  }
  if (path.startsWith('/plan')) {
    await page.evaluate(() => document.getElementById('estimate').scrollIntoView())
    await wait(500)
    await page.click('button[aria-label="Raise decor and flowers by 10%"]')
    await page.click('button[aria-label="Raise decor and flowers by 10%"]')
    await wait(300)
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
