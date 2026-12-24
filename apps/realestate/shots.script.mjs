// Interactions for scripts/shots.mjs, so the states a visitor reaches by tapping are looked at too.
//   node scripts/shots.mjs realestate --paths /residences/,/plans/three-bed/,/visit/ --script apps/realestate/shots.script.mjs
const pause = (ms) => new Promise((r) => setTimeout(r, ms))

async function finder({ page, shot, width }) {
  const phone = width < 900
  const more = page.locator('button[aria-controls="finder-more"]')
  if (phone) {
    await more.click()
    await pause(500)
  }
  await page.getByRole('button', { name: '4 BHK', exact: true }).click()
  await page.getByText('Available only').click()
  await pause(700)
  await shot('filtered')

  // open an available home that matches
  await page.locator('table button[data-status="available"][data-match="true"]').first().click()
  await pause(900)
  await shot('sheet')
  const sheet = page.locator('[aria-labelledby="sheet-title"]')
  if (phone) {
    await sheet.evaluate((el) => el.scrollTo({ top: 520, behavior: 'instant' }))
    await pause(400)
    await shot('sheet-plan')
    await sheet.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }))
    await pause(400)
    await shot('sheet-price')
  } else {
    await sheet.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }))
    await pause(400)
    await shot('sheet-price')
  }
  await page.getByRole('button', { name: 'Copy link' }).scrollIntoViewIfNeeded()
  await page.keyboard.press('Escape')
  await pause(600)

  // a sold home says so and points to the nearest one
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await pause(300)
  await page.locator('table button[data-status="sold"]').nth(3).click()
  await pause(900)
  await shot('sold')
  await page.keyboard.press('Escape')
  await pause(600)

  // list view, sorted by price high to low
  await page.getByRole('button', { name: 'List', exact: true }).click()
  await pause(500)
  await page.getByRole('button', { name: 'Price' }).click()
  await pause(400)
  await shot('list')

  // nothing matches: the empty state
  await page.getByRole('button', { name: 'Chart', exact: true }).click()
  await page.getByRole('button', { name: 'Sky', exact: true }).click()
  await page.locator('#f-budget').evaluate((el) => {
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    set.call(el, '9')
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await pause(600)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await pause(300)
  await shot('empty')
  await page.getByRole('button', { name: 'Clear filters' }).first().click()
  await pause(300)

  // the assistant: a home by number, then a plain question
  await page.getByRole('button', { name: 'Ask about Surmai' }).click()
  await page.locator('#assistant-input').waitFor({ state: 'visible' })
  await pause(700)
  await shot('assistant-open')
  await page.locator('#assistant-input').fill('Is 1703 available?')
  await page.keyboard.press('Enter')
  await pause(1100)
  await page.locator('#assistant-input').fill('What about parking and EV charging?')
  await page.keyboard.press('Enter')
  await pause(1100)
  await shot('assistant-answers')
  await page.locator('#assistant-input').fill('Do you allow pets?')
  await page.keyboard.press('Enter')
  await pause(1100)
  await shot('assistant-unknown')
  await page.keyboard.press('Escape')
  await pause(500)
}

async function plan({ page, shot, path, width }) {
  const row = page.locator('table tbody th button').first()
  await row.scrollIntoViewIfNeeded()
  await row.click()
  await pause(500)
  await shot('room-chosen')
  if (path.includes('three-bed')) {
    await page.getByRole('button', { name: /South-east/ }).click()
    await pause(1400)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await pause(200)
    const y = await page.getByRole('button', { name: /South-east/ }).evaluate((el) => el.getBoundingClientRect().top + window.scrollY - 90)
    await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: 'instant' }), y)
    await pause(500)
    await shot('unit-02')
  }
  void width
}

async function visit({ page, shot }) {
  const submit = page.getByRole('button', { name: 'Request this visit' })
  await submit.scrollIntoViewIfNeeded()
  await submit.click()
  await pause(500)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await pause(300)
  await shot('errors-top')
  await page.locator('#v-mobile').fill('12345')
  await page.locator('#v-name').focus()
  await submit.scrollIntoViewIfNeeded()
  await pause(300)
  await shot('errors')

  const day = await page.evaluate(() => {
    const d = new Date()
    d.setDate(d.getDate() + 3)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })
  await page.locator('#v-name').fill('Ananya Malhotra')
  await page.locator('#v-mobile').fill('98110 55501')
  await page.locator('#v-day').fill(day)
  await page.locator('#v-flat').selectOption({ index: 5 })
  await page.locator('input[name="slot"][value="11"]').check({ force: true })
  await page.locator('#v-message').fill('Coming with my parents. We would like to see the west side at sunset if possible.')

  // offline: the form says so instead of pretending
  await page.context().setOffline(true)
  await submit.click()
  await pause(1500)
  await shot('error-offline')
  await page.context().setOffline(false)

  await page.getByRole('button', { name: 'Try again' }).click()
  await pause(350)
  await shot('sending')
  await pause(1400)
  await shot('success')
}

export default async function run(ctx) {
  const { path } = ctx
  if (path.startsWith('/residences')) return finder(ctx)
  if (path.startsWith('/plans/')) return plan(ctx)
  if (path.startsWith('/visit')) return visit(ctx)
}
