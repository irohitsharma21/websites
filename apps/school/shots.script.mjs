// Interaction frames for scripts/shots.mjs: estimator, checklist, visit form (errors + success), timetable.
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

export default async function ({ page, shot, path }) {
  if (path === '/fees/') {
    await page.selectOption('#fee-class', '10')
    // Centre each choice first: on phones the sticky year-total bar sits over the bottom edge.
    for (const sel of ['input[name="zone"][value="b"]', 'input[name="sib"][value="second"]', 'input[name="plan"][value="two"]']) {
      await page.locator(sel).evaluate((el) => el.scrollIntoView({ block: 'center' }))
      await page.locator(sel).check({ force: true })
    }
    await wait(400)
    await page.locator('#bus').scrollIntoViewIfNeeded()
    await wait(300)
    await shot('fee-chosen')
    await page.locator('#estimate').scrollIntoViewIfNeeded()
    await wait(300)
    await shot('fee-result')
  }
  if (path === '/admissions/') {
    await page.locator('#documents').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: 'Classes 2 to 9' }).click()
    const boxes = page.locator('#documents ul input[type="checkbox"]')
    await boxes.nth(0).check({ force: true })
    await boxes.nth(1).check({ force: true })
    await boxes.nth(2).check({ force: true })
    await wait(500)
    await shot('docs-ticked')
    await page.locator('#visit').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: 'Request this visit' }).click()
    await wait(300)
    await shot('form-errors')
    await page.fill('#visit-parent', 'Anita Rastogi')
    await page.fill('#visit-phone', '98765 43210')
    await page.selectOption('#visit-cls', 'Class 6')
    await page.fill('#visit-date', '2027-01-12')
    await page.getByRole('button', { name: 'Request this visit' }).click()
    await wait(1500)
    await shot('form-success')
  }
  if (path === '/timetable/') {
    await page.selectOption('#tt-class', '11')
    await page.getByRole('button', { name: 'Wednesday' }).click()
    await page.locator('label:has-text("evening coaching") input').check({ force: true })
    await wait(400)
    await page.locator('#tt-class').scrollIntoViewIfNeeded()
    await shot('tt-class9-wed-evening')
    await page.getByRole('button', { name: 'Saturday' }).click()
    await wait(300)
    await shot('tt-saturday')
    await page.getByRole('button', { name: 'Holidays' }).click()
    await page.locator('#calendar').scrollIntoViewIfNeeded()
    await wait(300)
    await shot('cal-holidays')
  }
}
