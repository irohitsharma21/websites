// Hand the site's own data to Blender, so the lit windows in every picture are the homes the finder calls
// available and the walls in the cut-away floors are the walls on the plans.
//   node apps/realestate/blender/export-data.mjs   →   apps/realestate/blender/data.json
import fs from 'node:fs'
import path from 'node:path'
import { registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
registerHooks({
  resolve(spec, ctx, next) {
    if (!spec.startsWith('@/') && !spec.startsWith('.')) return next(spec, ctx)
    const base = spec.startsWith('@/') ? path.join(APP, spec.slice(2)) : path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec)
    const file = fs.existsSync(base) ? base : `${base}.ts`
    return { url: pathToFileURL(file).href, shortCircuit: true, format: file.endsWith('.json') ? 'module' : 'module-typescript' }
  },
  load(url, ctx, next) {
    if (url.endsWith('.json')) return { format: 'module', shortCircuit: true, source: `export default ${fs.readFileSync(fileURLToPath(url), 'utf8')}` }
    return next(url, ctx)
  },
})
const { homes } = await import(path.join(APP, 'content/homes.ts'))
const plan = await import(path.join(APP, 'components/plans/plan-data.ts'))
const layout = (type, unit) => {
  const l = plan.layoutFor(type, unit)
  return { rooms: l.rooms.map((r) => ({ id: r.id, kind: r.kind, poly: plan.roomPoly(r) })), doors: l.doors, walls: plan.wallsOf(l) }
}
const out = {
  homes: Object.fromEntries(homes.map((h) => [h.id, { level: h.level, unit: h.unit, type: h.type, status: h.status }])),
  layouts: { '01': layout('A', '01'), '02': layout('A', '02'), '03': layout('B', '03'), S: layout('S') },
}
fs.writeFileSync(path.join(APP, 'blender/data.json'), JSON.stringify(out))
const by = {}
for (const h of homes) (by[h.level] ??= []).push(`${h.unit}:${h.status[0]}`)
console.log(Object.entries(by).map(([l, s]) => `${l} ${s.join(' ')}`).join('\n'))
