// Interaction frames for the checks: lane planner, layer filter, table view, job filters, forms.
export default async function ({ page, shot, width, path }) {
  const wait = (ms) => page.waitForTimeout(ms)
  if (path === '/network/') {
    const svg = page.locator('svg[role="img"]').first()
    await svg.scrollIntoViewIfNeeded()
    const box = await svg.boundingBox()
    // Varanasi sits at 753.5, 678.2 in an 835 x 720 drawing.
    await page.mouse.click(box.x + (753.5 / 835) * box.width, box.y + (678.2 / 720) * box.height)
    await wait(500)
    await shot('map-varanasi')
    await page.selectOption('#full-from', 'amritsar')
    await page.getByText('Cold chain', { exact: true }).first().click()
    await wait(500)
    await shot('map-cold-amritsar')
    await page.getByRole('tab', { name: 'Table' }).click()
    await wait(300)
    await shot('table')
  }
  if (path === '/careers/') {
    await page.selectOption('#jf-fn', 'Cold chain')
    await wait(200)
    await shot('filter-cold')
    await page.selectOption('#jf-city', 'Jaipur')
    await wait(200)
    await shot('filter-empty')
  }
  if (path === '/contact/') {
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    await wait(300)
    await shot('errors')
    await page.selectOption('#en-from', 'Ludhiana')
    await page.selectOption('#en-to', 'Kanpur')
    await page.selectOption('#en-service', 'Road freight')
    await page.fill('#en-load', '40 cartons, 600 kg, every week')
    await page.fill('#en-name', 'Test Visitor')
    await page.fill('#en-company', 'Demo Traders')
    await page.fill('#en-mobile', '98765 43210')
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    await wait(1500)
    await shot('success')
  }
  if (path === '/') {
    await page.selectOption('#hero-to', 'varanasi')
    await page.selectOption('#hero-from', 'amritsar')
    await wait(1500)
    await page.evaluate(() => window.scrollTo(0, 0))
    await wait(200)
    await shot('lane-amritsar-varanasi')
  }
}
