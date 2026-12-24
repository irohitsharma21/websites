// Interaction frames for scripts/shots.mjs: riders, as-written view, a drag, an added stop; docs search; pricing toggle; form errors.
export default async function ({ page, shot, path }) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  if (path === '/') {
    await page.locator('input[name="riders"][value="3"]').check({ force: true })
    await wait(250)
    await shot('riders3')
    await page.locator('input[name="view"]').first().check({ force: true })
    await wait(250)
    await shot('written')
    await page.locator('input[name="view"]').nth(1).check({ force: true })
    await page.locator('input[name="riders"][value="1"]').check({ force: true })
    const b = page.locator('#planner button[aria-label^="Stop"]').first()
    await b.scrollIntoViewIfNeeded()
    const box = await b.boundingBox()
    await page.mouse.move(box.x + 22, box.y + 22)
    await page.mouse.down()
    await page.mouse.move(box.x - 100, box.y + 160, { steps: 8 })
    await wait(200)
    await shot('dragging')
    await page.mouse.up()
    await page.getByRole('button', { name: 'Add a stop' }).click()
    await wait(250)
    await shot('added')
  }
  if (path === '/docs/') {
    await page.fill('#docs-q', 'csv')
    await wait(250)
    await shot('search-csv')
    await page.fill('#docs-q', 'zzz')
    await wait(250)
    await shot('search-none')
  }
  if (path === '/pricing/') {
    await page.locator('input[name="period"]').first().check({ force: true })
    await wait(250)
    await shot('monthly')
  }
  if (path === '/start/') {
    await page.getByRole('button', { name: 'Create my account' }).click()
    await wait(250)
    await shot('errors')
  }
}
