// Smoke test: node tools/smoke.mjs [NN ...]  (no args = all 20). Builds each module headless and checks
// images exist on disk, bounds, sizes, prim counts. Exit code 1 on any error.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'
import { runDisplay, BAY, canTurn } from '../lab/api.js'; import { ITEMS, POOLS } from '../lab/items.js'
const here = path.dirname(fileURLToPath(import.meta.url)), photos = path.resolve(here, '../../research/photos')
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, '0'))
let bad = 0, facings = 0, turning = 0, movingBays = 0; const allUsed = new Map()
for (const id of ids) {
  const mod = await import(pathToFileURL(path.resolve(here, `../displays/${id}.js`)).href + '?t=' + Date.now())
  const r = runDisplay(mod, id), errs = [...r.errors], warn = []
  if (/placeholder/i.test(mod.note)) errs.push('unfinished display')
  const n = { box: 0, pack: 0, card: 0, label: 0, shadow: 0 }
  for (const p of r.prims) {
    n[p.kind]++
    for (const k of ['x', 'y', 'z', 'w']) if (!Number.isFinite(p[k])) { errs.push(`${p.kind} non-finite ${k}`); break }
    if (p.kind !== 'shadow' && p.kind !== 'label' && !(p.h > 0)) errs.push(`${p.kind} bad h`)
    const c = Math.abs(Math.cos(p.ry || 0)), s = Math.abs(Math.sin(p.ry || 0)), hw = p.w / 2, hd = (p.d || 0.004) / 2
    const ex = hw * c + hd * s, ez = hw * s + hd * c // rotated footprint (yaw only)
    if (p.x - ex < BAY.minX - 0.05 || p.x + ex > BAY.maxX + 0.05 || p.z - ez < BAY.minZ - 0.05 || p.z + ez > BAY.maxZ + 0.05) warn.push(`${p.kind} ${p.img || p.text || ''} outside bay at x=${p.x.toFixed(2)} z=${p.z.toFixed(2)}`)
    if ((p.y || 0) + (p.h || 0) > BAY.maxY + 0.01) warn.push(`${p.kind} ${p.img || p.text || ''} above ${BAY.maxY} m (top ${(p.y + p.h).toFixed(2)})`)
    if (p.img && !fs.existsSync(path.join(photos, p.img))) errs.push('missing file ' + p.img)
    if (p.img) {
      const [u, v, right, top] = p.uv
      if (!p.uv.every(Number.isFinite) || !(u >= 0 && u < right && right <= 1 && v >= 0 && v < top && top <= 1))
        errs.push('invalid crop ' + p.img)
    }
  }
  for (const img of r.used) { if (!POOLS[id].includes(img)) warn.push(`uses ${img} from another display's pool`); allUsed.set(img, [...(allUsed.get(img) || []), id]) }
  const imgs = r.prims.filter(p => p.img).length
  const cards = r.prims.filter(p => canTurn(p) || p.bill > 0).length
  facings += imgs
  turning += cards
  if (cards) movingBays++
  if (imgs < 20) warn.push(`only ${imgs} image facings; fill it more`)
  console.log(`${id} ${errs.length ? 'FAIL' : 'ok  '} ${r.meta.title} | prims ${r.prims.length} (box ${n.box}, pack ${n.pack}, card ${n.card}, label ${n.label}, shadow ${n.shadow}) | unique images ${r.used.size}/${POOLS[id].length}`)
  for (const e of errs.slice(0, 12)) console.log('   ERROR ' + e)
  for (const w of [...new Set(warn)].slice(0, 8)) console.log('   warn  ' + w)
  if (errs.length) bad++
}
const shared = [...allUsed].filter(([, v]) => new Set(v).size > 1)
console.log(`\n${ids.length} modules, ${bad} failing, ${allUsed.size} unique images, ${shared.length} shared across displays`)
console.log(facings + ' placements, ' + turning + ' turning in billboard mode across ' + movingBays + ' displays')
process.exit(bad || shared.length ? 1 : 0)
