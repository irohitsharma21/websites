// Sequences for scripts/shots.mjs: the day tape at several hours, and a full pre-order.
const pause = (ms) => new Promise((r) => setTimeout(r, ms))

async function goTo(page, target) {
  const slider = page.locator('[role="slider"]')
  await slider.focus()
  for (let i = 0; i < 60; i++) {
    const now = Number(await slider.getAttribute('aria-valuenow'))
    const d = target - now
    if (Math.abs(d) < 5) break
    await page.keyboard.press(Math.abs(d) >= 60 ? (d > 0 ? 'PageUp' : 'PageDown') : d > 0 ? 'ArrowRight' : 'ArrowLeft')
  }
  await pause(900)
}

export default async function ({ page, shot, width, path }) {
  if (path === '/') {
    const track = page.locator('[role="slider"]').locator('..')
    const box = await track.boundingBox()
    if (box) {
      const y = box.y + box.height * 0.7
      await page.mouse.move(box.x + box.width * 0.7, y)
      await page.mouse.down()
      await page.mouse.move(box.x + box.width * 0.45, y, { steps: 8 })
      await shot('dragging')
      await page.mouse.move(box.x + box.width * 0.2, y, { steps: 8 })
      await page.mouse.up()
      await pause(1200)
      await shot('after-drag')
    }
    for (const [label, t] of [['0530-lit', 330], ['0612-first', 372], ['1120-next', 680], ['1606-rush', 966], ['1900-last', 1140], ['2130-closed', 1290]]) {
      await goTo(page, t)
      await shot(label)
    }
    await goTo(page, 966)
    await page.evaluate(() => document.getElementById('sheet')?.scrollIntoView({ behavior: 'instant' }))
    await pause(500)
    await shot('sheet-1606')
    await page.evaluate(() => document.getElementById('counter')?.scrollIntoView({ behavior: 'instant' }))
    await pause(700)
    await shot('counter-1606')
    await page.evaluate(() => document.getElementById('cafe')?.scrollIntoView({ behavior: 'instant' }))
    await pause(700)
    await shot('cafe-day')
  }
  if (path === '/pre-order/') {
    await page.getByRole('button', { name: 'Place pre-order' }).click()
    await pause(300)
    await shot('empty-error')
    await page.getByRole('radio', { name: /Tomorrow/ }).click()
    await page.getByRole('button', { name: 'One more Ladi pav' }).click()
    await page.getByRole('button', { name: 'One more Ladi pav' }).click()
    await page.getByRole('button', { name: 'Move pickup to 9:30 am' }).click()
    await page.getByRole('button', { name: 'One more Veg puff' }).click()
    for (let i = 0; i < 9; i++) await page.getByRole('button', { name: 'One more Veg puff' }).click()
    await pause(300)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await shot('picked')
    await page.locator('#tray-list').scrollIntoViewIfNeeded()
    await pause(300)
    await shot('items')
    await page.getByRole('button', { name: 'Half an hour earlier' }).click()
    await page.getByRole('button', { name: 'Place pre-order' }).click()
    await pause(300)
    await page.locator('#summary').scrollIntoViewIfNeeded()
    await pause(300)
    await shot('blocked')
    await page.getByRole('button', { name: 'Half an hour later' }).click()
    await page.getByRole('button', { name: 'Place pre-order' }).click()
    await pause(300)
    await shot('field-errors')
    await page.getByLabel('Name').fill('Meera')
    await page.getByLabel('Mobile number').fill('98765 43210')
    await page.getByRole('button', { name: 'Place pre-order' }).click()
    await pause(1700)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await pause(400)
    await shot('ticket')
  }
}
