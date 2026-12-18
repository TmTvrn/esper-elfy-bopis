// Run from the repository root with Node 22+ and the private Git LFS assets.
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { casting } from '../../../art-source/shelf-atlas/display-lab/tools/casting.mjs'
import { toyHomes } from '../../../art-source/shelf-atlas/display-lab/tools/toy-homes.mjs'
import { companionCasts, galleryGlass, layeredCasts } from '../../../art-source/shelf-atlas/display-lab/floor/companion-casts.js'
import { packs } from '../../../art-source/shelf-atlas/display-lab/floor/cast-packs.js'
import { inRoster } from '../../../art-source/shelf-atlas/display-lab/floor/pickable.js'
import { cabinetPair, approved, studyPath } from '../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js'

const here = new URL('./', import.meta.url)
const lab = new URL('../../../art-source/shelf-atlas/display-lab/', here)
const path = file => new URL(file, lab)
const roster = casting()
const ids = new Set(roster.map(r => r.id))
const homes = new Map(toyHomes(roster).ledger.map(r => [r.id, r.home.key]))
const claims = new Set()
for (const entry of readFileSync(new URL('claims.tsv', here), 'utf8').trimEnd().split('\n').slice(1)) {
  const [id, team] = entry.split('\t')
  assert(ids.has(id) && team && !claims.has(id), 'Unknown or duplicate claim ' + id)
  claims.add(id)
}

// A text pointer cannot prove which mesh the local client loads. Require
// the real bytes before overwriting an integration snapshot.
function glb(file) {
  const data = readFileSync(path(file))
  assert.equal(data.toString('ascii', 0, 4), 'glTF', 'Fetch Git LFS data for ' + file)
  const {nodes, meshes, accessors} = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)))
  return nodes.filter(n => n.mesh !== undefined).map(node => {
    const tris = meshes[node.mesh].primitives.reduce((sum, primitive) => {
      assert.equal(primitive.mode ?? 4, 4, 'Expected triangles in ' + file)
      return sum + accessors[primitive.indices ?? primitive.attributes.POSITION].count / 3
    }, 0)
    return {id: node.extras?.model ?? node.name, glass: !!node.extras?.glass, tris}
  })
}

const packed = new Map()
for (const pack of packs) {
  const file = 'scenery/' + pack + '.glb'
  for (const {id, glass, tris} of glb(file)) {
    if (!inRoster(id)) continue
    assert(ids.has(id), 'Unknown packed model ' + id)
    const record = packed.get(id) ?? {file, triangles: 0, glass: 0}
    assert.equal(record.file, file, 'Multiple packs for ' + id)
    record.triangles += tris
    record.glass += Number(glass)
    packed.set(id, record)
  }
}

// Read the small selector without importing Three or generating meshes.
// Fail loudly if its dispatch changes instead of silently adding duplicates.
const selector = readFileSync(path('floor/drippet.js'), 'utf8')
const imports = new Map([...selector.matchAll(/import\s*\{\s*(\w+)\s*\}\s*from\s*['"]\.\/([^'"]+)['"]/g)]
  .map(([,fn,file]) => [fn, 'floor/' + file]))
imports.set('drippet', 'floor/drippet.js')
const custom = new Map()
const table = selector.match(/const molds=Object\.freeze\(\{\n([\s\S]+?)\n\}\)/)
assert(table, 'Update the Gallery mold registry')
for (const row of table[1].split('\n')) {
  const pair = row.trim().match(/^(\w+):(\w+),?$/)
  assert(pair, 'Unknown Gallery mold row ' + row)
  const [,id,fn] = pair
  assert(ids.has(id) && !custom.has(id) && imports.has(fn) && existsSync(path(imports.get(fn))), 'Check sculpt ' + id)
  custom.set(id, imports.get(fn))
}
// Vessa keeps a hand-held wire cage even on fallback to the archive pack.
custom.set('cube_savant', imports.get('packedCube'))
custom.set('amethyst_crawler', 'floor/shardling.js') // direct custom model, no packed copy

const neon = 'studies/neon/'
const defaults = cabinetPair(null, true, Object.keys(approved))
const comparison = cabinetPair('gallery', true, Object.keys(approved))
// The closeout manifest selects one revision where multiple GLBs exist.
// Additional deliveries are independent candidates until selected in code.
const candidates = new Map()
const studyTris = new Map()
function recordStudy(file, expected) {
  const nodes = glb(file)
  const models = new Set(nodes.map(m => m.id).filter(id => ids.has(id)))
  assert.equal(models.size, 1, 'Check model identity in ' + file)
  const [id] = models
  if (expected) assert.equal(id, expected, 'Mismatched model ' + file)
  studyTris.set(file, nodes.reduce((n, node) => n + node.tris, 0))
  candidates.set(id, [...candidates.get(id) ?? [], file])
}
const manifest = JSON.parse(readFileSync(path(neon + 'FINAL_MANIFEST.json'), 'utf8'))
for (const m of manifest.characters) recordStudy(m.glb_relpath.split('/display-lab/')[1], m.model)
for (const base of [neon + 'batch-5/', neon + 'vendor-art/sculpts/', 'studies/astra/local-sculpts/']) {
  if (!existsSync(path(base))) continue
  for (const rel of readdirSync(path(base), {recursive: true}).sort().filter(f => f.endsWith('.glb'))) {
    // Companion repairs can include multiple nodes, glass and moving subassemblies.
    if (base.startsWith('studies/astra/') && rel.startsWith('companions/')) continue
    recordStudy(base + rel)
  }
}
for (const [id,file] of [...Object.entries(defaults), ...Object.entries(comparison)]) {
  if (!studyTris.has(studyPath(file))) recordStudy(studyPath(file), id)
  assert(candidates.get(id)?.includes(studyPath(file)), 'Mismatched registered GLB for ' + id)
}

// Each Gallery glass edition carries one opaque mesh and one shell.
// Its complete two-pass cost is also the in-hand cost.
for (const [id, {shelf}] of Object.entries(galleryGlass)) {
  assert(packed.has(id) && !defaults[id] && !custom.has(id) && !companionCasts[id],id)
  assert(candidates.get(id)?.includes(shelf), 'Missing glass study for ' + id)
  const nodes = glb(shelf)
  assert.deepEqual(nodes.map(n=>[n.id,n.glass]), [[id,false],[id,true]])
}

// Companions keep the body and its glass under the same ID, in two
// complete versions. Count only the loaded shelf tier in the inventory.
for (const [id, {shelf, full}] of Object.entries(companionCasts)) {
  assert(ids.has(id) && packed.has(id) && !defaults[id] && !custom.has(id),id)
  recordStudy(shelf, id)
  const detail = glb(full)
  assert.deepEqual(detail.map(n => [n.id,n.glass]), glb(shelf).map(n => [n.id,n.glass]))
  studyTris.set(full,detail.reduce((n,node) => n + node.tris,0))
}
const refs = readdirSync(path('casting/refs/')).filter(f => f.endsWith('.jpg')).sort()
const pictured = roster.filter(r => r.source !== 'companion')
assert.equal(ids.size, 454)
assert.equal(roster.length, ids.size)
assert.equal(pictured.length, 361)
assert.deepEqual(refs, pictured.map(r => r.id + '.jpg').sort(), 'Check missing or unexpected Gallery files')
const total = (list, key) => list.reduce((n,r) => n + r[key], 0)
const rows = roster.map(({id, name, source, review, sites}) => {
  const pack = packed.get(id)
  const study = candidates.get(id) ?? []
  const current = defaults[id] ? studyPath(defaults[id]) : layeredCasts[id]?.shelf
  const unadopted = study.filter(file => file !== current)
  const windows = sites.filter(s => /^front\d+$/.test(s.key))
  const displays = sites.filter(s => !windows.includes(s))
  const gallery = source !== 'companion'
  const reference = gallery ? 'casting/refs/' + id + '.jpg' : ''
  if (gallery) assert.equal(readFileSync(path(reference)).readUInt16BE(), 0xffd8, 'Fetch ' + reference)
  const cast = current || custom.get(id) || pack?.file || ''
  assert(!sites.length || cast, 'Missing model source for ' + id)
  const state = !sites.length ? 'reserve' : current ? 'GLB' : custom.has(id) ? 'custom' : 'packed'
  const kind = gallery ? 'Gallery' : review === 'part' ? 'part' : 'boss/companion'
  const next = state === 'reserve' ? 'reserve' : unadopted.length ? 'review study'
    : state !== 'packed' ? 'in use' : !displays.length ? 'window only'
    : !gallery ? kind : source <= 120 ? 'Gallery 1-120' : source <= 250 ? 'Gallery 121-250' : 'Gallery 251+'
  return {model:id, name, source, kind, state, next, home:homes.get(id) ?? '',
    displays:total(displays,'count'), windows:total(windows,'count'), pickable:total(sites,'pickable'),
    max_m:Math.max(0, ...sites.map(s => s.max)), stops:sites.map(s => s.key+'='+s.count).join(','),
    reference, cast, glb_tris:studyTris.get(current) ?? '', review_glb:unadopted.join(','),
    review_tris:unadopted.map(file => studyTris.get(file)).join(','),
    compare:comparison[id] && unadopted.includes(studyPath(comparison[id])) ? 'gallery' : '',
    pack:pack?.file ?? '', packed_tris:pack?.triangles ?? 0, glass_nodes:pack?.glass ?? 0}
})
const fieldNames = Object.keys(rows[0])
const tsv = [fieldNames.join('\t'), ...rows.map(r => fieldNames.map(f => r[f]).join('\t'))].join('\n') + '\n'
const active = rows.filter(r => r.state !== 'reserve')
const count = (group, state) => group.filter(r => r.state === state).length
const totals = (title, group) => '| '+[title, group.length, ...['custom','GLB','packed','reserve'].map(s => count(group,s)),
  total(group,'displays'),total(group,'windows'),total(group,'pickable')].join(' | ')+' |'
const link = file => '../../../art-source/shelf-atlas/display-lab/' + file
const visit = (r, mode = '') => '[' + (mode || r.home) + '](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=' + r.home +
  '&toy=' + r.model + (mode ? '&cast=' + mode : '') + ')'
const queue = [...active].filter(r => !claims.has(r.model)).sort((a,b) =>
  b.max_m - a.max_m || b.pickable - a.pickable || b.packed_tris - a.packed_tris || a.model.localeCompare(b.model,'en'))
const lines = [
  '# Save Sparky · floor coverage', '',
  '[All model IDs](inventory.tsv) · [How to read the numbers](README.md) · [Assignments](claims.tsv)', '',
  '| Source | IDs | Custom | Default GLB | Packed | Reserve | Display copies | Window copies | Inspectable |',
  '|---|---:|---:|---:|---:|---:|---:|---:|---:|',
  ...['Gallery','boss/companion','part'].map(kind => totals(kind, rows.filter(r => r.kind === kind))),
  totals('All', rows), '',
  active.length + ' IDs on the floor across ' + (total(rows,'displays') + total(rows,'windows')) + ' placements. ' +
    active.filter(r => r.glass_nodes).length + ' IDs have a separate glass node in the original pack. ' +
    'Check for a second shell when fitting their replacements.', '',
  '## Glass companion figures', '',
  'Each display uses one shelf model. Picking it up requests the close-up edition. Each count includes its separate glass.', '',
  '| Figure | Home | Shelf triangles | Inspection triangles |', '|---|---|---:|---:|',
  ...rows.filter(r => companionCasts[r.model]).map(r => {
    const {shelf, full} = companionCasts[r.model]
    return '| '+r.name+' | '+visit(r)+' | ['+r.glb_tris+']('+link(shelf)+') | ['+studyTris.get(full)+']('+link(full)+') |'
  }), '',
  '## Existing studies awaiting a decision', '',
  'Check the [first 13 studies](' + link(neon + 'FINAL_MANIFEST.md') +
    ') and [Batch 5 review](../../claude/round-3/batch5-review.md) before starting a fresh sculpt.', ''
]
for (const r of rows.filter(r => r.review_glb)) {
  const files = r.review_glb.split(',').map(f => '[' + f.split('/').at(-1) + '](' + link(f) + ')')
  lines.push('- ' + r.name + ' at ' + visit(r) + ' · ' + files.join(', ') +
    (r.compare ? ' · compare ' + visit(r, r.compare) : '') + (r.glass_nodes ? ' · check glass' : ''))
}
if (!rows.some(r => r.review_glb)) lines.push('No pending editions in the tracked deliveries.')
lines.push('', '## Next display candidates', '',
  'Largest placements first, except for Neon’s second group, ordered by packed triangle count. ' +
  'The [current assignments](claims.tsv) take priority when a team crosses a Gallery range. ' +
  'Current claims, existing studies, window-only props and parts are set aside. The inventory keeps them all.', '')
for (const [key,title] of [['Gallery 251+','Neon · Gallery 251–700, Astra · Gallery 701 and up'],['Gallery 1-120','Neon · Gallery 1–120'],['Gallery 121-250','Neon · Gallery 121–250 after the first group'],['boss/companion','Bosses and companions · no Gallery portrait']]) {
  const group = queue.filter(r => r.next === key)
  if (key==='Gallery 121-250') group.sort((a,b)=>b.packed_tris-a.packed_tris)
  lines.push('### ' + title + ' (' + group.length + ')', '',
    '| Model | Source | Proposed home | Max scale (m) | Inspectable | Packed tris |',
    '|---|---|---|---:|---:|---:|')
  for (const r of group.slice(0,8)) {
    const source = r.reference ? '[G' + r.source + '](' + link(r.reference) + ')' : '[Pack](' + link(r.pack) + ')'
    lines.push('| ' + [r.model,source,visit(r),r.max_m,r.pickable,r.packed_tris].join(' | ') + ' |')
  }
  lines.push('')
}
function output(name, text) {
  const url = new URL(name, here)
  if (process.argv.includes('--check')) assert(readFileSync(url, 'utf8') === text, 'Rebuild '+ name)
  else writeFileSync(url, text)
}
output('inventory.tsv', tsv)
output('next.md', lines.join('\n'))
console.log('Model inventory', totals('All', rows))
