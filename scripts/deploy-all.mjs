#!/usr/bin/env node
// Deploy every site whose build on disk differs from what its public address serves. Samples go first; the main site
// goes last and is rebuilt after them, because it only links to samples that are live.
//   node scripts/deploy-all.mjs                 show what would be deployed (changes nothing)
//   node scripts/deploy-all.mjs --go            build and deploy it
//   node scripts/deploy-all.mjs --go gym cafe   only these sites
//   add --all to deploy even when a site looks unchanged (a replaced picture with the same file name is not noticed)
// It stops at Vercel's daily limit. Run it again later: sites that are already up to date are skipped.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { appDir, readSites, ROOT } from './lib.mjs'

const argv = process.argv.slice(2)
const go = argv.includes('--go')
const all = argv.includes('--all')
const only = argv.filter((a) => !a.startsWith('--'))
const HOLD = path.join(ROOT, '.locks/deploy-hold')
const LIMIT = /api-deployments-free-per-day|more than 100|try again in \d+ (hour|minute)/i

const sh = (args, show = false) =>
  new Promise((resolve) => {
    const p = spawn(process.execPath, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] })
    let text = ''
    for (const s of [p.stdout, p.stderr])
      s.on('data', (d) => {
        text += d
        if (show) process.stdout.write(d)
      })
    p.on('close', (code) => resolve({ code, text }))
  })

const pagesOf = (dir, rel = '') =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return pagesOf(path.join(dir, e.name), `${rel}/${e.name}`)
    return e.name === 'index.html' ? [`${rel}/`] : []
  })
// what a visitor gets: the page without its inline data (that carries a random build id), plus the hashed files it loads
const essence = (html) =>
  html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->/g, '') +
  [...new Set(html.match(/_next\/static\/(?:chunks|css|media)\/[^"'\\\s)]+/g) ?? [])].sort().join('\n')

async function reasonToDeploy(site) {
  const out = path.join(appDir(site.slug), 'out')
  if (!fs.existsSync(path.join(out, 'index.html'))) return 'no build on disk'
  for (const p of pagesOf(out)) {
    const live = await fetch(site.url + p, { signal: AbortSignal.timeout(15000) }).catch(() => null)
    if (!live?.ok) return `${p} is not live`
    if (essence(await live.text()) !== essence(fs.readFileSync(path.join(out, p, 'index.html'), 'utf8'))) return `${p} has changed`
  }
  return all ? 'forced with --all' : null
}
const unfinished = (slug) => {
  const f = path.join(appDir(slug), 'out/index.html')
  return !fs.existsSync(f) || /not built yet/i.test(fs.readFileSync(f, 'utf8'))
}

const { hub, samples } = readSites()
const unknown = only.filter((s) => s !== 'hub' && !samples.some((x) => x.slug === s))
if (unknown.length) {
  console.error('Unknown site: ' + unknown.join(', '))
  process.exit(2)
}
const list = only.length ? samples.filter((s) => only.includes(s.slug)) : samples
const reasons = await Promise.all(list.map(reasonToDeploy))
const todo = list.filter((_, i) => reasons[i])
list.forEach((s, i) => console.log(`${s.slug.padEnd(13)}${reasons[i] ?? 'up to date'}`))
const wantHub = !only.length || only.includes('hub')
if (wantHub) console.log(`${'hub'.padEnd(13)}${(await reasonToDeploy(hub)) ?? 'up to date'} (goes last)`)
if (!go) {
  console.log(`\nNothing was deployed. Add --go to build and deploy ${todo.length} sample(s)${wantHub ? ' and the main site' : ''}.`)
  process.exit(0)
}

const failed = []
const done = []
fs.rmSync(HOLD, { force: true })
const queue = [...todo]
const ready = []
await Promise.all(
  Array.from({ length: 3 }, async () => {
    for (let s = queue.shift(); s; s = queue.shift()) {
      const b = await sh(['scripts/build.mjs', s.slug])
      if (b.code !== 0) failed.push(`${s.slug}: the build failed\n${b.text.slice(-600)}`)
      else if (unfinished(s.slug)) failed.push(`${s.slug}: the home page is still a placeholder, not deployed`)
      else ready.push(s)
      console.log(`built ${s.slug} (${ready.length + failed.length} of ${todo.length})`)
    }
  }),
)
async function deploy(slug, rest) {
  const d = await sh(['scripts/deploy.mjs', slug, '--no-build'], true)
  if (d.code === 0) return done.push(slug)
  if (!LIMIT.test(d.text)) return failed.push(`${slug}: deploy exited with ${d.code}`)
  fs.writeFileSync(HOLD, `Vercel's daily limit was reached at ${new Date().toLocaleString('en-IN')}.`)
  console.error(`\nVercel's daily limit is reached. Deployed: ${done.join(', ') || 'none'}. Still to do: ${rest.join(', ')}.`)
  console.error('Run the same command again later.')
  process.exit(75)
}
const order = samples.filter((s) => ready.includes(s)).map((s) => s.slug)
for (let i = 0; i < order.length; i++) await deploy(order[i], [...order.slice(i), ...(wantHub ? ['hub'] : [])])
if (wantHub) {
  const b = await sh(['scripts/build.mjs', 'hub'])
  if (b.code !== 0) failed.push(`hub: the build failed\n${b.text.slice(-600)}`)
  else if (done.length || all || (await reasonToDeploy(hub))) await deploy('hub', ['hub'])
}
console.log(`\nDeployed: ${done.join(', ') || 'nothing needed it'}`)
if (failed.length) {
  console.error('Problems:\n- ' + failed.join('\n- '))
  process.exit(1)
}
