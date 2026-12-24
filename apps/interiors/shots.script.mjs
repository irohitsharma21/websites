// Interactions for scripts/shots.mjs: the room being changed, a saved pair compared, the enquiry form states.
//   node scripts/shots.mjs interiors --paths /,/enquiry/ --script apps/interiors/shots.script.mjs
const pause = (ms) => new Promise((r) => setTimeout(r, ms))

export default async function ({ page, shot, path }) {
  if (path === '/') {
    await page.waitForSelector('[data-ready="true"]', { timeout: 15000 }).catch(() => {})
    await page.evaluate(() => window.scrollTo(0, 0))
    await pause(900)
    await shot('room-ready')
    await pause(2300); await shot('light-moving'); await pause(2200)
    const pick = async (name) => page.getByRole('radio', { name, exact: true }).check({ force: true })
    await pick('Bottle green'); await pause(560); await shot('wall-wipe'); await pause(1200)
    await pick('Walnut plank'); await pause(560); await shot('floor-wipe'); await pause(1100)
    await pick('Oat linen'); await pause(380); await pause(900)
    await pick('8 pm'); await pause(600); await shot('time-wipe'); await pause(1500)
    await shot('evening')
    await page.locator('#estimate').scrollIntoViewIfNeeded(); await page.evaluate(() => document.querySelector('#estimate').scrollIntoView()); await pause(900)
    await shot('estimate')
    await page.getByRole('button', { name: 'Save this look' }).click(); await pause(300)
    await page.getByRole('button', { name: 'Save', exact: true }).click(); await pause(500)
    await pick('Chuna white'); await pick('Honed cream marble'); await pick('Neel cotton'); await pick('1 pm'); await pause(1800)
    await page.getByRole('button', { name: 'Save this look' }).click(); await pause(200)
    await page.getByRole('button', { name: 'Save', exact: true }).click(); await pause(500)
    const boxes = page.getByRole('checkbox', { name: 'Compare' })
    await page.locator('#looks').scrollIntoViewIfNeeded(); await pause(400)
    await shot('saved-looks')
    await boxes.nth(0).check({ force: true }); await boxes.nth(1).check({ force: true }); await pause(1600)
    await shot('compare')
  }
  if (path === '/enquiry/') {
    await pause(1500)
    await page.getByRole('button', { name: 'Send enquiry' }).click(); await pause(400)
    await shot('errors')
    await page.getByLabel('Your name').fill('Ananya Verma')
    await page.getByLabel('Mobile number').fill('98765 43210')
    await page.getByLabel('City').selectOption('Lucknow')
    await page.getByLabel('Room', { exact: true }).selectOption('Drawing room')
    await page.getByLabel('Size, in sq ft').fill('230')
    await page.getByLabel('Budget band').selectOption('₹6–12 lakh')
    await page.getByLabel('When would you like to start?').selectOption('In 1–3 months')
    await page.getByRole('button', { name: 'Send enquiry' }).click(); await pause(1600)
    await shot('success')
  }
}
