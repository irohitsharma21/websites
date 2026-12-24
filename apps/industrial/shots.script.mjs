// Interaction walk-through for scripts/shots.mjs: run with --paths /products/
// filter -> compare ticks -> add to RFQ -> compare page -> quote list -> validation -> demo success -> empty states
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export default async function run({ page, shot, width, path, base }) {
  if (path !== '/products/') return
  const desktop = width >= 1000
  const scope = desktop ? 'table' : 'ul[class*="cards"]'
  await page.selectOption('#f-type', 'gate')
  await wait(300)
  await shot('filter-gate')
  await page.selectOption('#f-dn', '100')
  await wait(300)
  const ticks = page.locator(`${scope} input[type="checkbox"]`)
  for (let i = 0; i < 3; i++) await ticks.nth(i).check()
  const adds = page.locator(`${scope} button:has-text("Add DN 100")`)
  await adds.nth(0).click()
  await adds.nth(1).click()
  await wait(300)
  await shot('filter-dn100-ticked-added')

  await page.goto(base + '/compare/', { waitUntil: 'load' })
  await wait(700)
  await shot('compare')
  await page.locator('label:has-text("Differences only") input').check()
  await wait(300)
  await shot('compare-diff-only')

  await page.goto(base + '/products/vq-150-cs/', { waitUntil: 'load' })
  await wait(500)
  await page.locator('button:has-text("Add to RFQ list")').click()
  await wait(200)
  await shot('datasheet-add-error')

  await page.goto(base + '/quote/', { waitUntil: 'load' })
  await wait(700)
  await shot('quote-list')
  await page.locator('button[type="submit"]').click()
  await wait(300)
  await page.locator('button[type="submit"]').scrollIntoViewIfNeeded()
  await shot('quote-errors')
  await page.fill('#f-name', 'A. Verma')
  await page.fill('#f-company', 'Northline Process Engineers')
  await page.fill('#f-email', 'purchase@northline.example')
  await page.locator('button[type="submit"]').click()
  await wait(1500)
  await page.evaluate(() => window.scrollTo(0, 0))
  await shot('quote-success')

  await page.goto(base + '/quote/', { waitUntil: 'load' })
  await wait(500)
  await shot('quote-empty')
  await page.goto(base + '/products/?type=butterfly&pn=Class+800', { waitUntil: 'load' })
  await wait(500)
  await shot('catalogue-no-match')
  await page.evaluate(() => localStorage.clear())
  await page.goto(base + '/compare/', { waitUntil: 'load' })
  await wait(500)
  await shot('compare-empty')
  await page.goto(base + '/nope/', { waitUntil: 'load' })
  await wait(400)
  await shot('404')
}
