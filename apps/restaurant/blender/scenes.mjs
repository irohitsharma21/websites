// Finish the three pictures from scenes.py and hand them to scripts/img.mjs.   node apps/restaurant/blender/scenes.mjs
// close -> scene/biryani (a little more contrast and warmth), door -> scene/door, baithak a + b -> one long table, upright and lengthways.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = path.dirname(fileURLToPath(import.meta.url))
const src = path.join(here, '../assets-src/renders/scenes')
const out = path.join(here, '../assets-src/img/scene')
fs.mkdirSync(out, { recursive: true })
const save = (img, name) => img.jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toFile(path.join(out, name + '.jpg'))
const has = (f) => fs.existsSync(path.join(src, f))

if (has('close.png')) await save(sharp(path.join(src, 'close.png')).removeAlpha().linear([1.17, 1.14, 1.06], [-17, -17, -16]).modulate({ saturation: 1.12 }), 'biryani')
if (has('door.png')) await save(sharp(path.join(src, 'door.png')).removeAlpha(), 'door')
if (has('baithak-a.png') && has('baithak-b.png')) {
  const a = await sharp(path.join(src, 'baithak-a.png')).metadata()
  const b = await sharp(path.join(src, 'baithak-b.png')).metadata()
  const long = await sharp({ create: { width: a.width, height: a.height + b.height, channels: 3, background: '#000' } })
    .composite([{ input: path.join(src, 'baithak-a.png'), left: 0, top: 0 }, { input: path.join(src, 'baithak-b.png'), left: 0, top: a.height }]).png().toBuffer()
  const graded = await sharp(long).linear([1.2, 1.16, 1.08], [-16, -16, -15]).modulate({ saturation: 1.15 }).png().toBuffer()
  await save(sharp(graded), 'baithak-tall')
  await save(sharp(graded).rotate(90), 'baithak-wide')
}
