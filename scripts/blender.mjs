#!/usr/bin/env node
// Run a Blender Python script (bpy from uv, Python 3.13). At most TWO renders at a time on this machine,
// served first come first served: the script waits for its turn, so many builders can call it safely.
//   node scripts/blender.mjs apps/realestate/blender/tower.py -- --samples 64 --out assets-src/renders
// Everything after "--" reaches the script as sys.argv (after its own "--").
import { spawn } from 'node:child_process'
import path from 'node:path'
import { acquireLock, ROOT } from './lib.mjs'

const argv = process.argv.slice(2)
if (!argv[0]) {
  console.error('usage: node scripts/blender.mjs <script.py> [-- script args…]')
  process.exit(2)
}
const script = path.resolve(argv[0])
const sep = argv.indexOf('--')
const rest = sep >= 0 ? argv.slice(sep + 1) : []
const release = await acquireLock('blender', { slots: 2, fifo: true })
const started = Date.now()
const child = spawn(
  'uv',
  ['run', '--python', '3.13', '--with', 'bpy', '--with', 'numpy', '--with', 'pillow', 'python', script, '--', ...rest],
  { stdio: 'inherit', cwd: path.dirname(script), env: { ...process.env, FREELANCE_ROOT: ROOT } },
)
child.on('exit', (code) => {
  release()
  console.error(`[blender] finished in ${((Date.now() - started) / 1000).toFixed(1)}s, exit ${code}`)
  process.exit(code ?? 1)
})
