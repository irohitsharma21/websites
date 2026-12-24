import { launchChrome, VIEWPORTS } from '../../../scripts/browser.mjs'
import { serveSlug } from '../../../scripts/serve.mjs'
const server = await serveSlug('jewellery', 4612)
const browser = await launchChrome()
for (const p of ['/', '/make/']) {
  const vp = VIEWPORTS[390]
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: vp.userAgent })
  await ctx.addInitScript(() => {
    window.__lt = []
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push([Math.round(e.startTime), Math.round(e.duration)]) }).observe({ type: 'longtask', buffered: true })
  })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Profiler.enable')
  await cdp.send('Profiler.start')
  await page.goto(server.url + p, { waitUntil: 'load' })
  await page.waitForTimeout(7000)
  const { profile } = await cdp.send('Profiler.stop')
  const lt = await page.evaluate(() => window.__lt)
  console.log(p, 'long tasks [start,dur]:', JSON.stringify(lt), 'total', lt.reduce((a, b) => a + b[1], 0))
  // self time per function
  const self = new Map()
  const dt = profile.timeDeltas
  const byId = new Map(profile.nodes.map((n) => [n.id, n]))
  profile.samples.forEach((id, i) => { const n = byId.get(id); const k = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber}`; self.set(k, (self.get(k) || 0) + (dt[i] || 0)) })
  console.log([...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${(v / 1000).toFixed(0)}ms ${k}`).join('\n'))
  await ctx.close()
}
await browser.close()
await server.close()
