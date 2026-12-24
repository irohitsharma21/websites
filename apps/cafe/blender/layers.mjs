// Puts the renders where scripts/img.mjs reads them: the shutter is cut to the opening, the tray is trimmed.
//   node apps/cafe/blender/layers.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../assets-src')
const out = path.join(root, 'img/shop')
fs.mkdirSync(out, { recursive: true })
for (const when of ['day', 'night']) {
  for (const l of ['base', 'awning']) fs.copyFileSync(path.join(root, `renders/${l}-${when}.png`), path.join(out, `${l}-${when}.png`))
  const f = path.join(root, `renders/shutter-${when}.png`)
  const { width: w, height: h } = await sharp(f).metadata()
  await sharp(f)
    .extract({ left: Math.round(w * 0.1613), top: Math.round(h * 0.4423), width: Math.round(w * 0.5), height: Math.round(h * 0.514) })
    .png()
    .toFile(path.join(out, `shutter-${when}.png`))
}
const t = await sharp(path.join(root, process.argv[2] ?? 'renders/tray.png')).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 6 }).png().toFile(path.join(root, 'img/tray.png'))
console.log('tray', t.width, t.height)
