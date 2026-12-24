#!/usr/bin/env node
// Lighthouse accessibility only, home page (or --path /x/), against the local previews from serve-all.mjs.
// Not affected by how busy the machine is, so several run at once.   node scripts/a11y.mjs [slug …] [--path /x/]
import { spawn } from 'node:child_process'
import { readSites } from './lib.mjs'
const argv = process.argv.slice(2)
const at = argv.indexOf('--path')
const page = at >= 0 ? argv.splice(at, 2)[1] : '/'
const { hub, samples } = readSites()
const sites = [hub, ...samples]
if (argv[0] === '--one') {
  const { default: lighthouse } = await import('lighthouse')
  const chromeLauncher = await import('chrome-launcher')
  const { GPU_ARGS } = await import('./browser.mjs')
  const s = sites.find((x) => x.slug === argv[1])
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless=new', ...GPU_ARGS] })
  try {
    const { lhr } = await lighthouse(`http://localhost:${s.servePort}${page}`, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['accessibility'], throttlingMethod: 'provided' })
    const c = lhr.categories.accessibility
    if (lhr.runtimeError?.code) console.log(`${s.slug.padEnd(13)} not measured: ${lhr.runtimeError.code}`)
    else {
      console.log(`${s.slug.padEnd(13)} ${Math.round(c.score * 100)}`)
      for (const r of c.auditRefs) {
        const a = lhr.audits[r.id]
        if (a.score !== null && a.score < 1 && r.weight > 0) console.log(`   - ${a.title}: ${(a.details?.items ?? []).slice(0, 2).map((i) => (i.node?.snippet ?? '').slice(0, 110)).join(' | ')}`)
      }
    }
  } finally {
    await chrome.kill()
  }
} else {
  const queue = (argv.length ? argv : sites.map((s) => s.slug)).slice()
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let s = queue.shift(); s; s = queue.shift())
        await new Promise((ok) => {
          const p = spawn(process.execPath, [process.argv[1], '--one', s, '--path', page], { stdio: ['ignore', 'pipe', 'inherit'] })
          let t = ''
          p.stdout.on('data', (d) => (t += d))
          const timer = setTimeout(() => p.kill(), 45000)
          p.on('close', (c) => (clearTimeout(timer), process.stdout.write(t || `${s.padEnd(13)} not measured (exit ${c})\n`), ok()))
        })
    }),
  )
}
