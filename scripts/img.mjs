#!/usr/bin/env node
// Turn source images into self-hosted AVIF + WebP at several widths, and write a manifest.
//   node scripts/img.mjs <slug> [--widths 480,768,1080,1440,1920,2560] [--avif 55] [--webp 74] [--only hero] [--force]
// in : apps/<slug>/assets-src/img/**/*.{jpg,jpeg,png,webp,tif,tiff}
// out: apps/<slug>/public/img/<same path>-<width>.{avif,webp}
//      apps/<slug>/content/images.json   { "<path without ext>": { src, w, h, widths, blur, color, alpha } }
// Two files of the same pixel size always get the same widths, so aligned pairs stay aligned.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { appDir, parseArgs } from './lib.mjs'

const args = parseArgs()
const slug = args._[0]
if (!slug) {
  console.error('usage: node scripts/img.mjs <slug> [--widths …] [--only substring] [--force]')
  process.exit(2)
}
const WIDTHS = String(args.widths ?? '480,768,1080,1440,1920,2560').split(',').map(Number).filter(Boolean).sort((a, b) => a - b)
const Q_AVIF = Number(args.avif ?? 55)
const Q_WEBP = Number(args.webp ?? 74)
const srcRoot = path.join(appDir(slug), 'assets-src/img')
const outRoot = path.join(appDir(slug), 'public/img')
const manifestFile = path.join(appDir(slug), 'content/images.json')
if (!fs.existsSync(srcRoot)) {
  console.error(`Nothing to do: ${srcRoot} does not exist.`)
  process.exit(1)
}
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(jpe?g|png|webp|tiff?)$/i.test(e.name) ? [path.join(dir, e.name)] : [],
  )
const files = walk(srcRoot).sort()
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {}
let made = 0
let bytes = 0
for (const file of files) {
  const rel = path.relative(srcRoot, file).replace(/\.[^.]+$/, '').split(path.sep).join('/')
  if (args.only && !rel.includes(String(args.only))) continue
  const image = sharp(file, { failOn: 'none' }).rotate()
  const meta = await image.metadata()
  const w = meta.autoOrient?.width ?? meta.width
  const h = meta.autoOrient?.height ?? meta.height
  const alpha = Boolean(meta.hasAlpha)
  const widths = WIDTHS.filter((x) => x < w)
  if (widths.length === 0 || w - widths[widths.length - 1] > 80) widths.push(Math.min(w, WIDTHS[WIDTHS.length - 1]))
  const srcTime = fs.statSync(file).mtimeMs
  for (const width of widths) {
    for (const ext of ['avif', 'webp']) {
      const out = path.join(outRoot, `${rel}-${width}.${ext}`)
      if (!args.force && fs.existsSync(out) && fs.statSync(out).mtimeMs >= srcTime) continue
      fs.mkdirSync(path.dirname(out), { recursive: true })
      const pipe = sharp(file, { failOn: 'none' }).rotate().resize({ width, withoutEnlargement: true })
      if (ext === 'avif') await pipe.avif({ quality: Q_AVIF, effort: 4, chromaSubsampling: '4:2:0' }).toFile(out)
      else await pipe.webp({ quality: Q_WEBP, effort: 5, smartSubsample: true }).toFile(out)
      made++
      bytes += fs.statSync(out).size
    }
  }
  const blurBuf = await sharp(file, { failOn: 'none' }).rotate().resize({ width: 20 }).webp({ quality: 40 }).toBuffer()
  const stats = await sharp(file, { failOn: 'none' }).rotate().resize({ width: 64 }).removeAlpha().stats()
  const hex = '#' + stats.channels.slice(0, 3).map((c) => Math.round(c.mean).toString(16).padStart(2, '0')).join('')
  manifest[rel] = { src: `/img/${rel}`, w, h, widths, blur: `data:image/webp;base64,${blurBuf.toString('base64')}`, color: hex, ...(alpha ? { alpha: true } : {}) }
}
// drop manifest entries whose source is gone
for (const key of Object.keys(manifest)) {
  if (!files.some((f) => path.relative(srcRoot, f).replace(/\.[^.]+$/, '').split(path.sep).join('/') === key)) delete manifest[key]
}
fs.mkdirSync(path.dirname(manifestFile), { recursive: true })
fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n')
console.log(`${files.length} source image(s); wrote ${made} file(s), ${(bytes / 1024).toFixed(0)} KB new. Manifest: apps/${slug}/content/images.json`)
