// Frames through the first screen, a series run, the shared-element move and the wall, for scripts/shots.mjs --script
export default async function ({ page, shot, width, path }) {
  if (path !== '/') return
  const wait = (ms) => page.waitForTimeout(ms)
  await page.evaluate(() => window.scrollTo(0, 0))
  await wait(1700)
  await shot('a-hero')
  await page.getByRole('button', { name: 'Next picture' }).click()
  await wait(520)
  await shot('b-hero-mask')
  await wait(1100)
  await shot('c-hero-2')
  // a series run: pinned, pictures one way, title the other
  const y = await page.evaluate(() => {
    const r = document.querySelectorAll('[data-run]')[1]
    return { top: r.getBoundingClientRect().top + scrollY, h: r.offsetHeight }
  })
  await page.evaluate((t) => window.scrollTo(0, t), y.top + 4)
  await wait(900)
  await shot('d-run-start')
  await page.evaluate((t) => window.scrollTo(0, t), y.top + (y.h - 900) * 0.35)
  await wait(900)
  await shot('e-run-mid')
  // the move: from the run to full screen and back
  const tile = page.locator('[data-run] a[href*="hands-01"]')
  await tile.click()
  await wait(130)
  await shot('f-open-130ms')
  await wait(170)
  await shot('g-open-300ms')
  await wait(900)
  await shot('h-open-full')
  await page.keyboard.press('ArrowRight')
  await wait(800)
  await shot('i-next')
  await page.keyboard.press('ArrowLeft')
  await wait(800)
  await page.keyboard.press('Escape')
  await wait(200)
  await shot('j-close-200ms')
  await wait(700)
  await shot('k-closed')
  // the wall
  await page.evaluate(() => document.querySelector('#sheet').scrollIntoView({ block: 'start', behavior: 'instant' }))
  await wait(900)
  if (width >= 760) {
    await page.mouse.move(width * 0.45, 560)
    await wait(200)
    await page.mouse.move(width * 0.46, 570)
    await wait(600)
  }
  await shot('l-wall')
  await page.getByRole('button', { name: /Hands at work/ }).click()
  await wait(330)
  await shot('m-filter-330ms')
  await wait(900)
  await shot('n-filter-done')
}
