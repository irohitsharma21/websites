// Shared helpers for the repo scripts.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const SITES_FILE = path.join(ROOT, 'packages/kit/data/sites.json')

export function readSites() {
  return JSON.parse(fs.readFileSync(SITES_FILE, 'utf8'))
}
export function siteInfo(slug) {
  const data = readSites()
  if (slug === 'hub') return data.hub
  const s = data.samples.find((x) => x.slug === slug)
  if (!s) {
    console.error(`Unknown site "${slug}". Known: hub, ${data.samples.map((x) => x.slug).join(', ')}`)
    process.exit(2)
  }
  return s
}
export function appDir(slug) {
  return path.join(ROOT, 'apps', slug)
}
/** --flag value / --flag=value / --bool parser. Positional args in `_`. */
export function parseArgs(argv = process.argv.slice(2)) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const eq = a.indexOf('=')
      if (eq > 0) out[a.slice(2, eq)] = a.slice(eq + 1)
      else if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) out[a.slice(2)] = argv[++i]
      else out[a.slice(2)] = true
    } else out._.push(a)
  }
  return out
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Cross-process named lock (directory based) with N slots. Waits until a slot is free. Returns release(). */
export async function acquireLock(name, { quiet = false, slots = 1 } = {}) {
  const dir = path.join(ROOT, '.locks')
  fs.mkdirSync(dir, { recursive: true })
  const alive = (pid) => {
    if (!pid) return false
    try {
      process.kill(pid, 0)
      return true
    } catch {
      return false
    }
  }
  const readPid = (lock) => {
    try {
      return Number(fs.readFileSync(path.join(lock, 'pid'), 'utf8'))
    } catch {
      return NaN
    }
  }
  let announced = false
  let mine = null
  while (!mine) {
    for (let i = 0; i < slots && !mine; i++) {
      const lock = path.join(dir, slots === 1 ? `${name}.lock` : `${name}.${i}.lock`)
      try {
        fs.mkdirSync(lock)
        fs.writeFileSync(path.join(lock, 'pid'), String(process.pid))
        mine = lock
      } catch {
        if (!alive(readPid(lock))) {
          // holder died, or has not written its pid yet: look again shortly before stealing
          await sleep(400)
          if (!alive(readPid(lock))) fs.rmSync(lock, { recursive: true, force: true })
        }
      }
    }
    if (!mine) {
      if (!announced && !quiet) {
        console.error(`[lock:${name}] busy, waiting for my turn…`)
        announced = true
      }
      await sleep(1200 + Math.random() * 600)
    }
  }
  let released = false
  const release = () => {
    if (released) return
    released = true
    fs.rmSync(mine, { recursive: true, force: true })
  }
  process.on('exit', release)
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => { release(); process.exit(130) })
  return release
}
