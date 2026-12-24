#!/usr/bin/env node
// Run a command while holding a named lock, so only one runs at a time across all builders.
//   node scripts/with-lock.mjs npm -- npm install some-package -w apps/hotel
import { spawn } from 'node:child_process'
import { acquireLock } from './lib.mjs'

const argv = process.argv.slice(2)
const sep = argv.indexOf('--')
if (sep < 1 || sep === argv.length - 1) {
  console.error('usage: node scripts/with-lock.mjs <lock-name> -- <command> [args…]')
  process.exit(2)
}
const release = await acquireLock(argv[0])
const child = spawn(argv[sep + 1], argv.slice(sep + 2), { stdio: 'inherit' })
child.on('exit', (code, signal) => {
  release()
  process.exit(code ?? (signal ? 1 : 0))
})
