#!/usr/bin/env node
// One line per site: what exists on disk right now.  node scripts/progress.mjs
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, readSites } from './lib.mjs'
const d = readSites()
const SKIP = new Set(['node_modules', '.next', 'out', '.shots', 'assets-src', '.vercel', 'public', '.review', '.shots-reduced', '.review-reduced'])
const walk = (dir, f = []) => {
  if (!fs.existsSync(dir)) return f
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue
    const p = path.join(dir, e.name)
    e.isDirectory() ? walk(p, f) : f.push(p)
  }
  return f
}
const count = (dir, re) => {
  let n = 0
  const w = (x) => {
    if (!fs.existsSync(x)) return
    for (const e of fs.readdirSync(x, { withFileTypes: true })) {
      const p = path.join(x, e.name)
      e.isDirectory() ? w(p) : re.test(e.name) && n++
    }
  }
  w(dir)
  return n
}
for (const s of [d.hub, ...d.samples]) {
  const a = path.join(ROOT, 'apps', s.slug)
  const src = walk(a).filter((f) => /\.(tsx?|css)$/.test(f))
  const lines = src.reduce((n, f) => n + fs.readFileSync(f, 'utf8').split('\n').length, 0)
  const pages = src.filter((f) => /page\.tsx$/.test(f)).length
  console.log([
    s.slug.padEnd(12), String(s.tier ?? 'main').padEnd(13), fs.existsSync(a + '/BRIEF.md') ? 'brief' : '  -  ',
    `code ${String(lines).padStart(5)} lines`, `pages ${String(pages).padStart(2)}`, `blender ${count(a + '/blender', /\.py$/)}`,
    `raw ${String(count(a + '/assets-src', /\.(png|jpe?g|exr|webp)$/i)).padStart(3)}`, `web-img ${String(count(a + '/public', /\.(avif|webp|jpg|png)$/i)).padStart(4)}`,
    fs.existsSync(a + '/out/index.html') ? 'built' : '     ', fs.existsSync(a + '/.shots') ? 'checked' : '       ', s.live ? 'LIVE' : '',
  ].join('  '))
}
