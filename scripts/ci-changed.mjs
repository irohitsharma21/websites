#!/usr/bin/env node
// For GitHub Actions: print `sites=[…]` — the sites whose own folder changed in this push.
// A change under apps/<slug>/ deploys that site. A change to the URL data file deploys the main site.
// Shared-kit changes do not redeploy everything; run the workflow by hand with sites=all for that.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { ROOT, readSites } from './lib.mjs'

const data = readSites()
const mapFile = path.join(ROOT, '.github/vercel-projects.json')
const known = fs.existsSync(mapFile) ? Object.keys(JSON.parse(fs.readFileSync(mapFile, 'utf8')).projects) : []
const all = ['hub', ...data.samples.map((s) => s.slug)].filter((s) => known.includes(s))
const input = (process.env.INPUT_SITES ?? '').trim()
let picked = new Set()
if (input) {
  for (const s of input === 'all' ? all : input.split(/[\s,]+/)) if (all.includes(s)) picked.add(s)
} else {
  let before = process.env.BEFORE ?? ''
  if (!/^[0-9a-f]{40}$/.test(before) || /^0+$/.test(before)) before = 'HEAD~1'
  let files = []
  try {
    files = execFileSync('git', ['diff', '--name-only', before, 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean)
  } catch {
    files = []
  }
  for (const f of files) {
    const m = /^apps\/([^/]+)\/(.+)$/.exec(f)
    if (m && all.includes(m[1]) && !/\.(md|py|blend)$/i.test(m[2]) && !m[2].startsWith('blender/')) picked.add(m[1])
    if (f === 'packages/kit/data/sites.json' && all.includes('hub')) picked.add('hub')
  }
}
console.log(`sites=${JSON.stringify([...picked])}`)
