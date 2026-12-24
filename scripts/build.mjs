#!/usr/bin/env node
// Build one site's static export (apps/<slug>/out). Queued: at most 3 builds run at once on this machine.
//   node scripts/build.mjs <slug>
import { spawn } from 'node:child_process'
import path from 'node:path'
import { acquireLock, appDir, ROOT, siteInfo } from './lib.mjs'

const slug = process.argv[2]
if (!slug) {
  console.error('usage: node scripts/build.mjs <slug>')
  process.exit(2)
}
siteInfo(slug)
// one build per app at a time (two builders may share an app), then one of the three machine-wide slots
const releaseApp = await acquireLock(`build-${slug}`, { quiet: true })
const releaseSlot = await acquireLock('build', { slots: 3 })
const release = () => {
  releaseSlot()
  releaseApp()
}
const started = Date.now()
const child = spawn(path.join(ROOT, 'node_modules/.bin/next'), ['build'], { cwd: appDir(slug), stdio: 'inherit', env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' } })
child.on('exit', (code) => {
  release()
  console.error(`[build] ${slug} finished in ${((Date.now() - started) / 1000).toFixed(1)}s, exit ${code}`)
  process.exit(code ?? 1)
})
