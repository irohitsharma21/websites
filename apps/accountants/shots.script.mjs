// Interaction frames: the calculators, the calendar filters and the enquiry form states.
export default async function ({ page, shot, path }) {
  const wait = (ms) => page.waitForTimeout(ms)
  if (path === '/calculators/gst/') {
    await page.getByRole('radio', { name: /GST included/ }).check({ force: true })
    await page.getByLabel('Invoice total, GST included').fill('999')
    await page.getByRole('radio', { name: /Another state/ }).check({ force: true })
    await wait(200)
    await page.evaluate(() => window.scrollTo(0, 0))
    await shot('gst-remove-igst')
    await page.getByRole('radio', { name: 'Other' }).check({ force: true })
    await page.getByLabel('Rate you want to use').fill('28')
    await page.getByLabel('Invoice total, GST included').fill('')
    await wait(200)
    await shot('gst-empty')
    await page.locator('section[aria-label="Working"]').scrollIntoViewIfNeeded()
    await shot('gst-empty-working')
  }
  if (path === '/calculators/emi/') {
    await page.getByLabel('Loan amount', { exact: true }).fill('800000')
    await page.getByLabel('Interest rate, a year', { exact: true }).fill('9.25')
    await page.getByLabel('Tenure', { exact: true }).fill('5')
    await page.getByLabel('Tenure', { exact: true }).blur()
    await wait(200)
    await shot('emi-car-loan')
    await page.getByText('Year by year').scrollIntoViewIfNeeded()
    await shot('emi-schedule')
  }
  if (path === '/calculators/sip/') {
    await page.getByLabel('Raise the instalment every year by').fill('10')
    await page.getByLabel('Raise the instalment every year by').blur()
    await page.getByText('Invested against value').scrollIntoViewIfNeeded()
    await wait(200)
    await shot('sip-stepup-chart')
  }
  if (path === '/calendar/') {
    await page.getByRole('radio', { name: /Company or LLP/ }).check({ force: true })
    await page.getByRole('checkbox', { name: 'GST' }).uncheck({ force: true })
    await wait(200)
    await page.evaluate(() => window.scrollTo(0, 0))
    await shot('calendar-company-no-gst')
    await page.locator('ol li').first().scrollIntoViewIfNeeded()
    await page.evaluate(() => window.scrollBy(0, 200))
    await shot('calendar-rows')
    await page.getByRole('button', { name: /Show the other/ }).scrollIntoViewIfNeeded()
    await shot('calendar-show-rest')
  }
  if (path === '/') {
    await page.getByRole('button', { name: 'Ask for a fee note' }).scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: 'Ask for a fee note' }).click()
    await wait(300)
    await shot('enquiry-errors')
    await page.getByLabel('Your name').fill('Harpreet Sandhu')
    await page.getByLabel('Mobile number').fill('98765 43210')
    await page.getByLabel('What do you need help with?').selectOption('GST returns')
    await page.getByRole('button', { name: 'Ask for a fee note' }).click()
    await wait(1400)
    await shot('enquiry-success')
  }
}
