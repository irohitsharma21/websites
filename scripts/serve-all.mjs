#!/usr/bin/env node
// Serve every site that has been built (apps/<slug>/out) on its own local port, and pick up new builds as they appear.
//   node scripts/serve-all.mjs
import fs from 'node:fs'
import path from 'node:path'
import { appDir, readSites } from './lib.mjs'
import { startServer } from './serve.mjs'

const data = readSites()
const all = [data.hub, ...data.samples]
const up = new Set()
async function scan() {
  for (const s of all) {
    if (up.has(s.slug)) continue
    const root = path.join(appDir(s.slug), 'out')
    if (!fs.existsSync(path.join(root, 'index.html'))) continue
    try {
      await startServer(root, s.servePort)
      up.add(s.slug)
      console.log(`${s.slug.padEnd(12)} http://localhost:${s.servePort}`)
    } catch (e) {
      if (e.code === 'EADDRINUSE') up.add(s.slug) // a check script is serving it right now; same files
    }
  }
}
await scan()
setInterval(scan, 8000)
