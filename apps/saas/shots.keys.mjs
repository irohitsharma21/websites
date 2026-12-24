// Keyboard pass over the planner: move a stop with the arrow keys, remove it with Delete, add one with the button.
export default async function ({ page, shot, path }) {
  if (path !== '/') return
  const wait = (ms) => new Promise((r) => setTimeout(r, ms))
  const first = page.locator('#planner button[aria-label^="Stop"]').first()
  await first.focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowLeft')
  await wait(200)
  await shot('key-moved')
  const before = await page.locator('#planner button[aria-label^="Stop"]').count()
  await page.keyboard.press('Delete')
  await wait(200)
  const after = await page.locator('#planner button[aria-label^="Stop"]').count()
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim())
  console.log(`KEYS: stops ${before} -> ${after}; focus now on "${focused}"; status: ${await page.locator('#planner [role=status]').textContent()}`)
  await page.keyboard.press('Enter')
  await wait(200)
  console.log(`KEYS: after Enter on Add, stops = ${await page.locator('#planner button[aria-label^="Stop"]').count()}; focus on "${await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))}"`)
  await shot('key-added')
}
