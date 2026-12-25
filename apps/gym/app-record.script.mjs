// Clip of the members' app for the main site: pick a day, book a class, see it land at the front desk, check in.
//   node scripts/record.mjs gym-app --script apps/gym/app-record.script.mjs --url http://localhost:4110 --path /app/ --width 1280 --height 800 --out-width 960 --fps 24 --crf 30 --clock 10:40
export default async function ({ page, glide, sleep }) {
  let at = [300, 300]
  const mid = async (l) => {
    const b = await l.boundingBox()
    return [b.x + b.width / 2, b.y + b.height / 2]
  }
  const press = async (l, ms = 700) => {
    const p = await mid(l)
    await glide(...at, ...p, ms)
    at = p
    await sleep(160)
    await page.mouse.click(...p)
  }
  await glide(300, 300, 340, 220, 700)
  at = [340, 220]
  await sleep(700)
  const phone = page.locator('main > div').last()
  await press(page.locator('[aria-label="Day"]').first().locator('button').nth(1))
  await sleep(500)
  await page.locator('[data-tab]').evaluate((e) => e.scrollTo({ top: 330, behavior: 'smooth' }))
  await sleep(700)
  await press(phone.locator('section ul button').filter({ hasText: /place/ }).first())
  await sleep(900)
  await press(page.getByRole('button', { name: 'Put me on the bar' }))
  await sleep(2100)
  await press(page.getByRole('button', { name: /^Here\s*, You$/ }), 900)
  await sleep(2300)
}
