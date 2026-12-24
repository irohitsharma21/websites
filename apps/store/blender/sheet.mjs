// contact sheet of renders: node apps/store/blender/sheet.mjs <dir> <out.jpg> [cell]
import fs from 'node:fs'; import path from 'node:path'; import sharp from 'sharp'
const [dir, out, cellArg] = process.argv.slice(2); const cell = Number(cellArg ?? 260)
const files = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort()
const cols = Math.min(6, files.length); const rows = Math.ceil(files.length / cols)
const comps = await Promise.all(files.map(async (f, i) => ({ input: await sharp(path.join(dir, f)).resize(cell, cell).toBuffer(), left: (i % cols) * cell, top: Math.floor(i / cols) * cell })))
await sharp({ create: { width: cols * cell, height: rows * cell, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 88 }).toFile(out)
