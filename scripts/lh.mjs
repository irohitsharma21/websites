#!/usr/bin/env node
// Lighthouse, mobile profile (slow 4G + 4x CPU slowdown), against the static export or a live URL.
// One run at a time on this machine (lock), because parallel runs spoil each other's numbers.
//   node scripts/lh.mjs <slug> [--paths /,/book/] [--url https://live-site] [--runs 1]
// Targets: performance >= 95 professional, >= 90 crafted, >= 80 cinematic. Accessibility >= 95. CLS < 0.05.
import fs from 'node:fs'
import path from 'node:path'
import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import { acquireLock, appDir, parseArgs, siteInfo } from './lib.mjs'
import { GPU_ARGS } from './browser.mjs'
import { serveSlug } from './serve.mjs'

const args = parseArgs()
const slug = args._[0]
if (!slug) {
  console.error('usage: node scripts/lh.mjs <slug> [--paths /,/x/] [--url …] [--runs 1]')
  process.exit(2)
}
const info = siteInfo(slug)
const target = { professional: 95, crafted: 90, cinematic: 80 }[info.tier] ?? 90
const paths = String(args.paths ?? '/').split(',')
const runs = Number(args.runs ?? 1)
const server = args.url ? { url: String(args.url).replace(/\/$/, ''), close: async () => {} } : await serveSlug(slug)
const release = await acquireLock('lighthouse')
const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', ...GPU_ARGS] })
const outDir = path.join(appDir(slug), '.shots')
fs.mkdirSync(outDir, { recursive: true })
let failed = false
try {
  for (const p of paths) {
    let best = null
    for (let i = 0; i < runs; i++) {
      const result = await lighthouse(server.url + p, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] })
      const lhr = result.lhr
      if (!best || lhr.categories.performance.score > best.categories.performance.score) best = lhr
    }
    const c = best.categories
    const a = best.audits
    const score = (x) => Math.round((x?.score ?? 0) * 100)
    const perf = score(c.performance)
    const a11y = score(c.accessibility)
    const cls = a['cumulative-layout-shift']?.numericValue ?? 0
    const ok = perf >= target && a11y >= 95 && cls < 0.05
    if (!ok) failed = true
    console.log(`\n${p}  performance ${perf} (target ${target})  accessibility ${a11y} (target 95)  best-practices ${score(c['best-practices'])}  seo ${score(c.seo)}  ${ok ? 'PASS' : 'BELOW TARGET'}`)
    console.log(`   LCP ${a['largest-contentful-paint']?.displayValue}   TBT ${a['total-blocking-time']?.displayValue}   CLS ${cls.toFixed(3)}   FCP ${a['first-contentful-paint']?.displayValue}   SI ${a['speed-index']?.displayValue}   weight ${a['total-byte-weight']?.displayValue ?? ''}`)
    const lcpEl = a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet ?? a['lcp-breakdown-insight']?.details?.items?.find?.((i) => i.type === 'node')?.snippet
    if (lcpEl) console.log(`   LCP element: ${String(lcpEl).slice(0, 160)}`)
    for (const cat of ['accessibility', 'best-practices']) {
      for (const ref of c[cat].auditRefs) {
        const au = a[ref.id]
        if (au && au.score !== null && au.score < 1 && au.scoreDisplayMode !== 'notApplicable' && au.scoreDisplayMode !== 'manual' && au.scoreDisplayMode !== 'informative') {
          console.log(`   ✗ ${cat}: ${au.title}`)
          for (const item of (au.details?.items ?? []).slice(0, 4)) {
            const snip = item.node?.snippet ?? item.url ?? item.description ?? ''
            if (snip) console.log(`       ${String(snip).slice(0, 170)}`)
          }
        }
      }
    }
    if (perf < target) {
      const heavy = Object.values(a)
        .filter((x) => x.score !== null && x.score < 0.9 && (x.details?.overallSavingsMs > 80 || x.metricSavings?.LCP > 80 || x.metricSavings?.TBT > 40))
        .slice(0, 8)
      for (const x of heavy) console.log(`   ↳ ${x.title}${x.displayValue ? ' — ' + x.displayValue : ''}`)
    }
    fs.writeFileSync(path.join(outDir, `lighthouse-${(p.replace(/^\/|\/$/g, '') || 'home').replace(/\//g, '_')}.json`), JSON.stringify({ url: best.finalDisplayedUrl, perf, a11y, bestPractices: score(c['best-practices']), seo: score(c.seo), cls, lcp: a['largest-contentful-paint']?.numericValue, tbt: a['total-blocking-time']?.numericValue }, null, 2))
  }
} finally {
  await chrome.kill()
  release()
  await server.close()
}
process.exit(failed ? 1 : 0)
