import { launchChrome } from '../../../scripts/browser.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'
const server = await serveSlug('jewellery', 4613)
const browser = await launchChrome()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(server.url + '/visit/', { waitUntil: 'networkidle' })
const out = await page.evaluate(async (words) => {
  await document.fonts.load('400 200px ' + getComputedStyle(document.documentElement).getPropertyValue('--font-display').split(',')[0])
  await document.fonts.ready
  const r = {}
  for (const w of words) {
    const s = document.createElement('span')
    s.style.cssText = 'position:absolute;white-space:nowrap;font-family:var(--display);font-weight:400;font-size:200px;letter-spacing:-0.02em;line-height:1'
    s.textContent = w
    document.body.appendChild(s)
    r[w] = +(s.getBoundingClientRect().width / 200).toFixed(3)
    s.remove()
  }
  return r
}, ['RATTI', 'TOLA', '& TOLA', '&', 'CLAWS', 'DIAMOND', 'RUBY', 'EMERALD', 'SAPPHIRE', 'YELLOW', 'ROSE', 'PLATINUM', 'FIRE'])
console.log(JSON.stringify(out))
await browser.close(); await server.close()
