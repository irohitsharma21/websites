#!/usr/bin/env node
// Build a site locally and publish the static files to its own Vercel project.
//   node scripts/deploy.mjs <slug> [--no-build]
// Uses the Build Output API + `vercel deploy --prebuilt --prod`, so nothing is built on Vercel and the
// repository is never connected to it. One deployment at a time; a daily counter guards the free-plan limit.
import { execFileSync, spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { acquireLock, appDir, parseArgs, readSites, ROOT, siteInfo, SITES_FILE, sleep } from './lib.mjs'

const args = parseArgs()
const slug = args._[0]
if (!slug) {
  console.error('usage: node scripts/deploy.mjs <slug> [--no-build]')
  process.exit(2)
}
const info = siteInfo(slug)
const dir = appDir(slug)
const vercel = path.join(ROOT, 'node_modules/.bin/vercel')
const run = (cmd, argv, opts = {}) => spawnSync(cmd, argv, { cwd: dir, encoding: 'utf8', ...opts })
const vrun = (argv) => spawnSync(vercel, [...argv, ...tokenArgs], { cwd: dir, encoding: 'utf8', env: vercelEnv })

// --ci: running in GitHub Actions. Uses the VERCEL_TOKEN secret and the project ids in .github/vercel-projects.json,
// takes no lock, and does not rewrite sites.json.
const CI = Boolean(args.ci)
const MAP_FILE = path.join(ROOT, '.github/vercel-projects.json')
const map = fs.existsSync(MAP_FILE) ? JSON.parse(fs.readFileSync(MAP_FILE, 'utf8')) : { orgId: '', projects: {} }
let account = 'GitHub Actions'
let vercelEnv = process.env
let tokenArgs = []
if (CI) {
  if (!process.env.VERCEL_TOKEN) {
    console.error('VERCEL_TOKEN is not set. Add it as a repository secret (see README: "Deploy on push").')
    process.exit(3)
  }
  if (!map.orgId || !map.projects[slug]) {
    console.error(`No Vercel project id recorded for "${slug}" in .github/vercel-projects.json. Deploy it once from the Mac first.`)
    process.exit(3)
  }
  tokenArgs = ['--token', process.env.VERCEL_TOKEN]
  vercelEnv = { ...process.env, VERCEL_ORG_ID: map.orgId, VERCEL_PROJECT_ID: map.projects[slug] }
} else {
  const who = run(vercel, ['whoami'])
  if (who.status !== 0) {
    console.error('NOT LOGGED IN to Vercel. The owner has to run `npx vercel login` once. Nothing was deployed.')
    process.exit(3)
  }
  account = who.stdout.trim().split('\n').pop()
}

if (!args['no-build']) {
  console.log(`Building apps/${slug} …`)
  const b = spawnSync('node', [path.join(ROOT, 'scripts/build.mjs'), slug], { cwd: ROOT, stdio: 'inherit' })
  if (b.status !== 0) process.exit(b.status ?? 1)
}
const out = path.join(dir, 'out')
if (!fs.existsSync(path.join(out, 'index.html'))) {
  console.error(`No export at apps/${slug}/out`)
  process.exit(1)
}

const holdFile = path.join(ROOT, '.locks/deploy-hold')
if (!CI && fs.existsSync(holdFile)) {
  console.error('DEPLOYMENTS ARE ON HOLD: ' + fs.readFileSync(holdFile, 'utf8').trim())
  process.exit(7)
}
const release = CI ? () => {} : await acquireLock('deploy')
// daily counter (free plan: 100 deployments a day)
const counterFile = path.join(ROOT, '.locks/deploys.json')
const today = new Date().toISOString().slice(0, 10)
const counter = !CI && fs.existsSync(counterFile) ? JSON.parse(fs.readFileSync(counterFile, 'utf8')) : {}
if ((counter[today] ?? 0) >= 92) {
  console.error(`Daily deployment budget reached (${counter[today]}/100). Try again tomorrow.`)
  process.exit(4)
}

// Build Output API v3
const vout = path.join(dir, '.vercel/output')
fs.rmSync(vout, { recursive: true, force: true })
fs.mkdirSync(vout, { recursive: true })
fs.cpSync(out, path.join(vout, 'static'), { recursive: true })
// The main site carries one small function: it hands the voice demo a short-lived LiveKit room token.
// Its keys live only in the Vercel project's environment variables; without them it answers "not set up".
const tokenFn = path.join(ROOT, 'services/voice-token')
if (slug === 'hub' && fs.existsSync(path.join(tokenFn, 'index.mjs'))) {
  const fn = path.join(vout, 'functions/api/voice-token.func')
  fs.mkdirSync(fn, { recursive: true })
  for (const f of ['index.mjs', 'handler.mjs', 'agent-config.mjs', '.vc-config.json']) fs.copyFileSync(path.join(tokenFn, f), path.join(fn, f))
}
const buildId = crypto.randomBytes(8).toString('hex')
fs.writeFileSync(path.join(vout, 'static/build-id.txt'), buildId)
const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0)
const mb = size(path.join(vout, 'static')) / 1048576
if (mb > 95) {
  console.error(`Export is ${mb.toFixed(1)} MB — over the 100 MB upload limit. Reduce assets.`)
  process.exit(1)
}
fs.writeFileSync(
  path.join(vout, 'config.json'),
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: '^/_next/static/(.*)$', headers: { 'cache-control': 'public, max-age=31536000, immutable' }, continue: true },
        { src: '^/(img|media|models|fonts|video)/(.*)$', headers: { 'cache-control': 'public, max-age=2592000' }, continue: true },
        { src: '^/(.*)$', headers: { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' }, continue: true },
        { handle: 'filesystem' },
        { src: '^/(.*?)/?$', dest: '/$1/index.html', check: true },
        { src: '^/(.*)$', dest: '/404.html', status: 404 },
      ],
    },
    null,
    2,
  ),
)

// link (creates the project on first use)
if (!CI) {
  if (!fs.existsSync(path.join(dir, '.vercel/project.json'))) {
    // Do NOT use `vercel link` here: it silently connects the new project to this repository's GitHub remote, and
    // then every push makes Vercel try to build every site and burns the 100-a-day limit (it happened on 25 Dec 2026).
    // Create the project without Git and write the link file ourselves.
    const orgId = map.orgId
    const readProject = () => {
      const r = run(vercel, ['api', `/v9/projects/${info.project}?teamId=${orgId}`])
      try {
        const j = JSON.parse(r.stdout.slice(r.stdout.indexOf('{')))
        return j.id ? j : null
      } catch {
        return null
      }
    }
    let project = readProject()
    if (!project) {
      const made = run(vercel, ['project', 'create', info.project])
      project = readProject()
      if (!project) {
        console.error('Could not create the project.\n' + made.stdout + made.stderr)
        process.exit(1)
      }
    }
    if (project.link) {
      console.error(`Project ${info.project} is connected to a Git repository; the brief forbids that. Nothing deployed.`)
      process.exit(1)
    }
    fs.mkdirSync(path.join(dir, '.vercel'), { recursive: true })
    fs.writeFileSync(path.join(dir, '.vercel/project.json'), JSON.stringify({ projectId: project.id, orgId, projectName: info.project }))
  }
  // remember the (non-secret) project ids so GitHub Actions can deploy the same projects
  const pj = JSON.parse(fs.readFileSync(path.join(dir, '.vercel/project.json'), 'utf8'))
  if (map.orgId !== pj.orgId || map.projects[slug] !== pj.projectId) {
    map.orgId = pj.orgId
    map.projects[slug] = pj.projectId
    fs.mkdirSync(path.dirname(MAP_FILE), { recursive: true })
    fs.writeFileSync(MAP_FILE, JSON.stringify(map, null, 2) + '\n')
  }
}
console.log(`Deploying ${mb.toFixed(1)} MB to project ${info.project} (${account}) …`)
// The free plan allows 5000 uploaded files a day; the main site alone has about 850. One archive counts as one upload.
const dep = vrun(['deploy', '--prebuilt', '--prod', '--yes', '--archive=tgz'])
// Count only what Vercel took. A try it refused for its own daily limit made no deployment; counting those
// filled this counter with refusals on 25 Dec 2026 and stopped the queue with two sites still to go.
const refused = dep.status !== 0 && /api-deployments-free-per-day|more than 100|try again in \d+ (hour|minute)/i.test(dep.stdout + dep.stderr)
if (!refused) counter[today] = (counter[today] ?? 0) + 1
if (!CI) fs.writeFileSync(counterFile, JSON.stringify(counter))
if (dep.status !== 0) {
  console.error(dep.stdout + dep.stderr)
  process.exit(1)
}
const deploymentUrl = (dep.stdout.match(/https:\/\/[^\s]+\.vercel\.app/g) ?? []).pop()
console.log('Deployment:', deploymentUrl)

// find the public address that serves this build. The address already recorded in sites.json wins when it
// serves the new build (a clean name attached to the project by hand); otherwise the shortest one that does.
const preferred = info.url && /^https:\/\//.test(info.url) ? info.url.replace(/\/$/, '') : null
const candidates = [...new Set([preferred, `https://${info.project}.vercel.app`].filter(Boolean))]
const insp = vrun(['inspect', deploymentUrl ?? ''])
for (const m of (insp.stdout + insp.stderr).match(/https:\/\/[a-z0-9-]+\.vercel\.app/g) ?? []) if (!candidates.includes(m)) candidates.push(m)
let liveUrl = null
for (let attempt = 0; attempt < 10 && !liveUrl; attempt++) {
  const serving = []
  for (const c of candidates) {
    try {
      const r = await fetch(`${c}/build-id.txt`, { redirect: 'follow' })
      if (r.ok && (await r.text()).trim() === buildId) serving.push(c)
    } catch {}
  }
  if (preferred && serving.includes(preferred)) liveUrl = preferred
  else if (serving.length && (!preferred || attempt >= 4)) liveUrl = serving.sort((x, y) => x.length - y.length)[0]
  if (!liveUrl) await sleep(2500)
}
if (!liveUrl) {
  console.error(`Deployed, but none of these serve the new build publicly: ${candidates.join(', ')}. Check the project's Deployment Protection setting.`)
  release()
  process.exit(5)
}

// smoke test every exported page as a logged-out visitor
const pages = []
const walk = (d, rel = '') => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) walk(path.join(d, e.name), `${rel}/${e.name}`)
    else if (e.name === 'index.html') pages.push(rel + '/')
  }
}
walk(out)
let bad = 0
for (const p of pages) {
  const r = await fetch(liveUrl + p)
  if (!r.ok) {
    bad++
    console.error(`  ${r.status} ${p}`)
  }
}
const nf = await fetch(`${liveUrl}/this-page-does-not-exist-${buildId}/`)
if (nf.status !== 404) {
  bad++
  console.error(`  missing page returned ${nf.status}, expected 404`)
}

const data = readSites()
const entry = slug === 'hub' ? data.hub : data.samples.find((s) => s.slug === slug)
const changed = entry.url !== liveUrl || !entry.live
if (!CI) {
  entry.url = liveUrl
  entry.live = true
  fs.writeFileSync(SITES_FILE, JSON.stringify(data, null, 2) + '\n')
}
release()
console.log(`${bad ? 'LIVE WITH PROBLEMS' : 'LIVE'}: ${liveUrl}  (${pages.length} pages checked, ${bad} failed; deployments today: ${counter[today]})`)
if (changed && slug !== 'hub') console.log('URL data changed — the main site should be rebuilt so it links here.')
process.exit(bad ? 6 : 0)
