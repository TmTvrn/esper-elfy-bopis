// Read-only placement validator for both surfaces (Phase 1, pair 6, Claude seat).
// Usage: node validate-layout.mjs <repo-root> [--json out.json] [--strict]
// Needs archive/gray-store/node_modules (three). Never writes inside the repo.
// Exit code: 0 unless --strict and an ERROR finding exists.
import { registerHooks } from 'node:module'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const ROOT = resolve(process.argv[2] ?? '.')
const args = process.argv.slice(3)
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null
const strict = args.includes('--strict')
const U = p => pathToFileURL(resolve(ROOT, p)).href
const three = new URL('archive/gray-store/node_modules/three/', pathToFileURL(ROOT + '/'))
registerHooks({ resolve(id, c, next) {
  if (id === 'three') return { url: new URL('build/three.module.js', three).href, shortCircuit: true }
  if (id.startsWith('three/addons/')) return { url: new URL(id.replace('three/addons/', 'examples/jsm/'), three).href, shortCircuit: true }
  return next(id, c)
} })

const findings = []
const report = (level, check, msg, data) => findings.push({ level, check, msg, ...(data ? { data } : {}) })
const ERR = 'ERROR', WARN = 'WARN', INFO = 'INFO'
const tsv = p => {
  const [head, ...rows] = readFileSync(resolve(ROOT, p), 'utf8').replaceAll('\r\n', '\n').trimEnd().split('\n').map(r => r.split('\t'))
  return rows.map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])))
}
const overlap = (a, b, eps = 0.02) => {
  const dx = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX)
  const dy = Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY)
  const dz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ)
  return dx > eps && dy > eps && dz > eps ? { dx, dy, dz } : null
}
const inside = (p, s, pad = 0, y = p.y ?? 0) =>
  p.x > s.minX - pad && p.x < s.maxX + pad && p.z > s.minZ - pad && p.z < s.maxZ + pad && s.minY < y + 1.8 && s.maxY > y + 0.05
const r2 = n => Math.round(n * 100) / 100

// ───────────────────────── A. Public game layout ─────────────────────────
const { layout } = await import(U('archive/gray-store/data/layout/index.js'))
const { buildWorld } = await import(U('archive/gray-store/src/world/build-world.js'))
const { createFixtureRegistry } = await import(U('archive/gray-store/src/world/fixtures/index.js'))
const { flashfold, approach, pickSite } = await import(U('archive/gray-store/src/game/stations.js'))
const { PLAYER } = await import(U('archive/gray-store/src/game/player-state.js'))

const settingsNote = JSON.parse(readFileSync(resolve(ROOT, 'archive/gray-store/data/layout/settings.json'), 'utf8')).note
const PUB = { minX: 0, maxX: 80, minZ: 0, maxZ: 60 }
{
  const pal = layout.palette, names = new Set(), registry = createFixtureRegistry()
  const grayOk = v => typeof v === 'number' ? v >= 0 && v <= 1 : typeof pal[v] === 'number'
  for (const area of layout.areas) {
    const where = `area "${area.name}"`
    if (!area.name) report(ERR, 'A1.schema', 'area without name')
    if (names.has(area.name)) report(ERR, 'A1.schema', `duplicate area name ${area.name}`)
    names.add(area.name)
    if (area.zone && !(area.zone.length === 4 && area.zone[0] < area.zone[2] && area.zone[1] < area.zone[3]))
      report(ERR, 'A1.schema', `${where}: zone must be [x0,z0,x1,z1] with x0<x1, z0<z1`, area.zone)
    if (area.floor !== undefined && !grayOk(area.floor))
      report(ERR, 'A1.schema', `${where}: floor "${area.floor}" is not a palette gray`)
    if (area.profile != null && !layout.profiles[area.profile]) report(ERR, 'A1.schema', `${where}: unknown profile ${area.profile}`)
    for (const box of area.boxes ?? []) {
      if (box.from?.length !== 3 || box.to?.length !== 3) { report(ERR, 'A1.schema', `${where}: box "${box.name}" needs 3D from/to`); continue }
      if (!box.from.every((v, i) => v < box.to[i])) report(ERR, 'A1.schema', `${where}: box "${box.name}" has from >= to on some axis`, [box.from, box.to])
      if (box.value !== undefined && !grayOk(box.value)) report(ERR, 'A1.schema', `${where}: box "${box.name}" value ${box.value} not a gray`)
      if ([...box.from, ...box.to].some(v => Math.abs(v) > 300)) report(ERR, 'A7.units', `${where}: box "${box.name}" coordinate > 300 (mm leak?)`)
    }
    for (const f of area.fixtures ?? []) {
      try { registry.get(f.type) } catch { report(ERR, 'A1.schema', `${where}: unknown fixture type ${f.type}`) }
      if (f.profile != null && !layout.profiles[f.profile]) report(ERR, 'A1.schema', `${where}: fixture profile ${f.profile} unknown`)
      if (f.value !== undefined && !grayOk(f.value)) report(ERR, 'A1.schema', `${where}: fixture value ${f.value} not a gray`)
      for (const k of ['from', 'to', 'size', 'step']) if (f[k] && f[k].some(v => Math.abs(v) > 300)) report(ERR, 'A7.units', `${where}: ${f.type}.${k} > 300 (mm leak?)`)
    }
  }
  report(INFO, 'A1.naming', 'In area files "floor" is a palette gray name (tint_light, staging...). In the private floor "floor"/level is a storey (The Station, The Loop, The Attic). Same word, two meanings.')
  // A5: fixtures that leave their declared zone. Wrap the registry to capture each fixture's floor rect.
  const taken = []
  const base = createFixtureRegistry(), spy = { get: t => (ctx, spec) => { const r = base.get(t)(ctx, spec); taken.push({ area: ctx.b.area, type: t, r }); return r } }
  const world = buildWorld(layout, spy)
  const zones = new Map(layout.areas.filter(a => a.zone).map(a => [a.name, a]))
  for (const { area, type, r } of taken) {
    const a = zones.get(area); if (!a || !r) continue
    const [x0, z0, x1, z1] = a.zone
    const out = Math.max(x0 - r[0], z0 - r[1], r[2] - x1, r[3] - z1)
    if (out > 0.05) report(WARN, 'A5.zone', `public "${area}": ${type} extends ${r2(out)} m outside its declared zone`, { zone: a.zone, fixture: r.map(r2) })
  }
  report(INFO, 'A5.zone', `public: ${taken.length} fixtures checked against ${zones.size} declared zones`)
  // A2: zones outside the store frame.
  for (const z of world.zones) {
    const { x0, z0, x1, z1 } = z
    if ([x0, z0, x1, z1].some(v => v === undefined)) continue
    const outdoor = /outside|park|lot/i.test(z.kind + z.name)
    if (!outdoor && (x0 < PUB.minX - .5 || x1 > PUB.maxX + .5 || z0 < PUB.minZ - 9.5 || z1 > PUB.maxZ + .5))
      report(WARN, 'A2.bounds', `public zone "${z.name}" (${z.kind}) leaves the 80 x 60 m frame`, [x0, z0, x1, z1].map(r2))
  }
  // A3: the same overlap rule as tools/check-layout.mjs.
  const shell = new Set(['Building', 'Outside'])
  const solids = world.solids.filter(s => s.maxY > 0.05)
  let n = 0
  for (let i = 0; i < solids.length; i++) for (let j = i + 1; j < solids.length; j++) {
    const a = solids[i], b = solids[j]
    if (shell.has(a.area) && shell.has(b.area)) continue
    if (overlap(a, b)) { n++; report(ERR, 'A3.overlap', `public overlap ${a.area} / ${b.area}`) }
  }
  report(INFO, 'A3.overlap', `public: ${solids.length} solids, ${n} overlaps (check-layout rule)`)
  // A4: stock profiles against shelf sizes.
  const sh = layout.shelving, thick = 0.03
  for (const [name, p] of Object.entries(layout.profiles)) {
    const gaps = p.levels.slice(1).map((v, i) => v - p.levels[i])
    const minGap = Math.min(...gaps)
    if (p.levels.length > 1 && p.h[1] > minGap - thick) report(INFO, 'A4.fit', `profile ${name}: tallest pack ${p.h[1]} m vs tightest shelf pitch ${r2(minGap)} m (minus ${thick} m deck) ; shelf-bay.js clamps h to maxH, so the declared range is partly unused`)
    if (p.levels.length && p.levels.at(-1) + p.h[1] > sh.height + 1e-9) report(INFO, 'A4.fit', `profile ${name}: top level ${p.levels.at(-1)} + ${p.h[1]} m exceeds gondola height ${sh.height} m (clamped by maxH)`)
    if (p.d[1] > sh.depth / 2) report(WARN, 'A4.fit', `profile ${name}: deepest pack ${p.d[1]} m exceeds half-gondola depth ${sh.depth / 2} m`)
    if (p.d[1] > sh.wall_depth) report(WARN, 'A4.fit', `profile ${name}: deepest pack ${p.d[1]} m exceeds wall run depth ${sh.wall_depth} m`)
    if (p.w[1] > sh.bay) report(WARN, 'A4.fit', `profile ${name}: widest pack ${p.w[1]} m exceeds bay ${sh.bay} m`)
    if ([...p.w, ...p.h, ...p.d].some(v => v > 3)) report(ERR, 'A7.units', `profile ${name}: dimension > 3 (mm leak?)`)
  }
  // A6: public stations reachable and clear.
  const pubSolids = [...world.solids, flashfold.display]
  for (const id of Object.keys(flashfold.stations)) {
    const a = approach(id, flashfold.stations)
    const hit = world.solids.find(s => inside(a, s, PLAYER.halfWidth))
    if (hit) report(ERR, 'A6.station', `public ${id} approach (${r2(a.x)}, ${r2(a.z)}) is inside ${hit.area}`)
    const zone = world.zones.find(z => a.x >= z.x0 && a.x <= z.x1 && a.z >= z.z0 && a.z <= z.z1)
    report(INFO, 'A6.station', `public ${id} "${flashfold.stations[id].label}" at (${flashfold.stations[id].x}, ${flashfold.stations[id].z}) zone=${zone?.name ?? '-'}`)
  }
  globalThis.__pub = { world, pubSolids }
}

// ───────────────────────── B. Private Explore floor ─────────────────────────
const F = 'art-source/shelf-atlas/display-lab/floor/', LAB = 'art-source/shelf-atlas/display-lab/'
const { buildFloor, job } = await import(U(F + 'plan.js'))
const { anchors } = await import(U(F + 'anchors.js'))
const { STEP, levels, levelOf } = await import(U(F + 'levels.js'))
const { onCurve } = await import(U(F + 'curve.js'))
const { walls } = await import(U(F + 'walls.js'))
const { exhibits } = await import(U(F + 'islands.js'))
const { tour } = await import(U(F + 'tour.js'))
const { sitePlaces } = await import(U(F + 'site.js'))
const { features, featureStops } = await import(U(F + 'features.js'))
const plan = buildFloor()
const { world: pw, bays } = plan
const PRIV = { minX: -30, maxX: 30.4, minZ: 0, maxZ: 46.5 }
{
  // B1 anchors
  const seen = new Map()
  anchors.forEach((floor, level) => floor.forEach(([n, x, z, q, wall], k) => {
    if (seen.has(n)) report(ERR, 'B1.anchor', `bay ${n} anchored twice (levels ${seen.get(n)} and ${level})`)
    seen.set(n, level)
    if (![-1, 0, 1, 2].includes(q)) report(ERR, 'B1.anchor', `bay ${n}: heading ${q} is not a quarter turn`)
    if (x < PRIV.minX || x > PRIV.maxX || z < PRIV.minZ || z > PRIV.maxZ) report(ERR, 'B1.anchor', `bay ${n} at (${x}, ${z}) outside the private shell`)
    if (!!wall !== Math.abs(x) > 27) report(WARN, 'B1.anchor', `bay ${n}: wall flag ${!!wall} but |x| = ${Math.abs(x)}`)
  }))
  const max = Math.max(...seen.keys())
  for (let n = 1; n <= max; n++) if (!seen.has(n)) report(ERR, 'B1.anchor', `bay ${n} has no anchor`)
  for (const b of bays) if (!b.title) report(ERR, 'B1.anchor', `bay ${b.id} has no title`)
  report(INFO, 'B1.anchor', `private: ${seen.size} bays (1..${max}) on ${anchors.length} levels; per level ${anchors.map(a => a.length).join('/')}`)
  const titleCount = new Map()
  for (const b of bays) titleCount.set(b.title, [...(titleCount.get(b.title) ?? []), b.id])
  for (const [t, ids] of titleCount) if (ids.length > 1) report(WARN, 'B1.anchor', `title "${t}" used by bays ${ids.join(', ')}`)

  // B2 floor and department combinations for walls and islands
  const bayById = new Map(bays.map(b => [Number(b.id), b]))
  for (const w of walls) {
    const b = bayById.get(w.dept)
    if (w.dept == null) continue
    if (!b) report(ERR, 'B2.combo', `wall ${w.key}: department ${w.dept} has no bay`)
    else if (b.level !== w.level) report(WARN, 'B2.combo', `wall ${w.key} "${w.name}" on level ${w.level} belongs to dept ${w.dept} "${b.title}" on level ${b.level}`)
  }
  for (const e of exhibits) {
    const d = Number(e.department), b = bayById.get(d)
    if (e.department == null) continue
    if (!b) report(ERR, 'B2.combo', `island ${e.name}: department ${e.department} has no bay`)
    else if (b.level !== e.level) report(WARN, 'B2.combo', `island ${e.name} "${e.title}" on level ${e.level} belongs to dept ${d} "${b.title}" on level ${b.level}`)
    if (e.y != null && Math.abs(e.y - e.level * STEP) > 1e-6) report(ERR, 'B2.combo', `island ${e.name}: y ${e.y} != level ${e.level} x STEP ${STEP}`)
  }

  // B3 private overlaps (different areas, same storey band)
  const sol = pw.solids, pairs = new Map()
  for (let i = 0; i < sol.length; i++) for (let j = i + 1; j < sol.length; j++) {
    const a = sol[i], b = sol[j]
    if (a.area === b.area) continue
    const o = overlap(a, b); if (!o) continue
    const k = [a.area, b.area].sort().join(' / ')
    const p = pairs.get(k) ?? { n: 0, max: 0, at: null }
    p.n++; const vol = o.dx * o.dz
    if (vol > p.max) { p.max = vol; p.at = [r2(Math.max(a.minX, b.minX)), r2(Math.max(a.minY, b.minY)), r2(Math.max(a.minZ, b.minZ)), r2(o.dx), r2(o.dz)] }
    pairs.set(k, p)
  }
  const ranked = [...pairs].sort((a, b) => b[1].max - a[1].max)
  const benign = /Rail|Ramp side|Ramp plinth|Column|Wall|Staff wall|Gallery header|Front|Rear/
  for (const [k, p] of ranked) {
    const lvl = benign.test(k) ? INFO : WARN
    report(lvl, 'B3.overlap', `private overlap ${k}: ${p.n} box pairs, largest ${r2(p.max)} m² at x,y,z ${p.at.slice(0, 3)} (${p.at[3]} x ${p.at[4]} m)`)
  }
  report(INFO, 'B3.overlap', `private: ${sol.length} solids, ${ranked.length} overlapping area pairs (no checker exists for this surface)`)

  // B4 stops: storey and walkability
  const allStops = [
    ...tour.map(s => ['tour', s.key, s]),
    ...Object.entries(sitePlaces).map(([k, s]) => ['site', k, s]),
    ...Object.entries(featureStops).map(([k, s]) => ['feature', k, s]),
  ]
  const tourKeys = new Map()
  for (const [src, key, s] of tour.map(s => ['tour', s.key, s])) {
    if (tourKeys.has(key)) report(ERR, 'B4.stop', `tour key "${key}" defined twice`)
    tourKeys.set(key, s)
  }
  for (const [src, key, s] of allStops) {
    const y = s.y ?? 0
    const ramp = onCurve({ x: s.x, y, z: s.z })
    if (!ramp && Math.abs(y / STEP - Math.round(y / STEP)) > 1e-6) report(WARN, 'B4.stop', `${src} stop ${key}: y ${y} is not a storey (STEP ${STEP}) and not on a ramp`)
    if (s.level != null && Math.round(y / STEP) !== s.level) report(ERR, 'B4.stop', `${src} stop ${key}: level ${s.level} but y ${y}`)
    const hit = pw.solids.find(b => inside({ x: s.x, z: s.z }, b, 0, y))
    if (hit) report(WARN, 'B4.stop', `${src} stop ${key} "${s.name}" (${r2(s.x)}, ${r2(y)}, ${r2(s.z)}) stands inside solid "${hit.area}"`)
  }
  report(INFO, 'B4.stop', `checked ${allStops.length} stops (${tour.length} tour, ${Object.keys(sitePlaces).length} site, ${Object.keys(featureStops).length} feature)`)
  for (const k of Object.keys(featureStops)) if (sitePlaces[k] && sitePlaces[k] !== featureStops[k]) report(WARN, 'B4.stop', `stop key ${k} has two different objects (site vs feature)`)
  const visitable = new Set([...tourKeys.keys(), ...Object.keys(sitePlaces), 'canopy', 'mix'])
  globalThis.__visitable = visitable

  // B5 stock vs placement
  const { inventory } = await import(U('coordination/vendor/stock/build.mjs'))
  const { state, rows } = inventory()
  const banks = state.banks, catalog = state.catalog
  const slotIds = new Map()
  for (const bank of banks) for (const s of bank.slots) if (s.id) slotIds.set(s.id, [...(slotIds.get(s.id) ?? []), bank])
  for (const [id, bs] of slotIds) if (!catalog.has(id)) report(ERR, 'B5.stock', `slot id "${id}" has a placement but no stock record`)
  for (const id of catalog.keys()) if (!slotIds.has(id)) report(ERR, 'B5.stock', `stock "${id}" has no placement slot`)
  for (const [id, bs] of slotIds) {
    const uniq = [...new Set(bs)]
    if (uniq.length > 1) {
      const spots = uniq.map(b => `(${r2(b.x)}, ${r2(b.y ?? 0)}, ${r2(b.z)})`)
      const far = Math.max(...uniq.map(b => Math.hypot(b.x - uniq[0].x, b.z - uniq[0].z)))
      report(far > 4 ? WARN : INFO, 'B5.stock', `stock "${id}" placed in ${uniq.length} banks ${spots.join(' ')} (span ${r2(far)} m)`)
    }
  }
  const byId = new Map(rows.map(r => [r.id, r]))
  for (const bank of banks) {
    const lv = levelOf({ y: bank.y ?? 0 })
    if (bank.y != null && Math.abs(bank.y - lv * STEP) > 0.01 && !onCurve(bank)) report(WARN, 'B5.stock', `bank at (${r2(bank.x)}, ${bank.y}, ${r2(bank.z)}) is between storeys`)
    for (const s of bank.slots) {
      const row = byId.get(s.id); if (!row) continue
      if (row.floor !== levels[lv].name) report(ERR, 'B5.stock', `stock "${s.id}" listed on ${row.floor} but its bank is on ${levels[lv].name}`)
      if (bank.x < PRIV.minX - 25 || bank.x > PRIV.maxX + 5 || bank.z < -30 || bank.z > 60) report(WARN, 'B5.stock', `bank for "${s.id}" at (${r2(bank.x)}, ${r2(bank.z)}) far outside the shell`)
    }
  }
  const seenRow = new Set()
  const tsvRows = tsv('coordination/vendor/stock/inventory.tsv')
  for (const r of tsvRows) { if (seenRow.has(r.id)) report(ERR, 'B5.stock', `inventory.tsv id ${r.id} listed twice`); seenRow.add(r.id) }
  if (tsvRows.length !== rows.length) report(ERR, 'B5.stock', `inventory.tsv has ${tsvRows.length} rows, live registrations ${rows.length} (run stock/build.mjs --check)`)
  for (const r of tsvRows) if (!visitable.has(r.stop)) report(WARN, 'B5.stock', `inventory.tsv stop "${r.stop}" for ${r.id} is not a tour/site key`)
  const roster = tsv('coordination/vendor/roster/inventory.tsv'), rosterIds = new Set(roster.map(r => r.model))
  for (const r of tsvRows) if (r.model && !rosterIds.has(r.model)) report(ERR, 'B5.stock', `stock ${r.id} model "${r.model}" not in roster`)
  report(INFO, 'B5.stock', `stock: ${catalog.size} ids, ${banks.length} banks, ${[...slotIds.values()].reduce((n, b) => n + b.length, 0)} slots`)

  // B6 roster: casting sites vs tour stops vs bays
  const { casting } = await import(U(LAB + 'tools/casting.mjs'))
  const cast = casting(), castIds = new Set(cast.map(c => c.id))
  for (const id of rosterIds) if (!castIds.has(id)) report(ERR, 'B6.roster', `roster/inventory.tsv ${id} not in casting/roster.tsv`)
  for (const id of castIds) if (!rosterIds.has(id)) report(ERR, 'B6.roster', `casting ${id} missing from roster/inventory.tsv`)
  for (const c of cast) for (const s of c.sites) {
    const stop = tourKeys.get(s.key) ?? sitePlaces[s.key]
    if (!stop) { report(ERR, 'B6.roster', `${c.id} site "${s.key}" is not a tour or site stop`); continue }
    const lv = Math.round((stop.y ?? 0) / STEP)
    if (s.level !== lv) report(ERR, 'B6.roster', `${c.id} site ${s.key} level ${s.level} but stop is on ${lv}`)
    const b = bayById.get(Number(s.department))
    if (s.department && !b) report(ERR, 'B6.roster', `${c.id} site ${s.key}: department ${s.department} has no bay`)
    else if (b && b.level !== s.level) report(WARN, 'B6.roster', `${c.id} at ${s.key} (level ${s.level}) filed under dept ${s.department} "${b.title}" on level ${b.level}`)
  }
  const homeKey = new Map(roster.map(r => [r.model, r.home]))
  for (const r of roster) {
    if (r.home && !visitable.has(r.home)) report(ERR, 'B6.roster', `roster ${r.model} home "${r.home}" is not a stop`)
    const parts = r.stops ? r.stops.split(/[ ,;]+/).filter(Boolean) : []
    let total = 0
    for (const p of parts) { const [k, n] = p.split('='); total += +n || 0; if (!visitable.has(k)) report(ERR, 'B6.roster', `roster ${r.model} stop "${k}" unknown`) }
    if (parts.length && +r.displays + +r.windows !== parts.length && +r.displays + +r.windows !== total)
      report(WARN, 'B6.roster', `roster ${r.model}: displays ${r.displays} + windows ${r.windows} vs stops "${r.stops}"`)
  }

  // B7 queue progress
  const jobs = new Set(tsv(LAB + 'studies/claude/vendor-production/DELIVERABLES.tsv').map(r => Object.values(r)[0]))
  const play = readFileSync(resolve(ROOT, F + 'play.js'), 'utf8')
  const literal = play.slice(play.indexOf('const views = {'), play.indexOf('const places='))
  const shots = new Set([...literal.matchAll(/^\s*'?([\w-]+)'?\s*:/gm)].map(m => m[1]))
  for (const m of play.matchAll(/views\.(\w+)\s*=/g)) shots.add(m[1])
  for (const k of visitable) shots.add(k)
  for (const [k, item] of Object.entries(features)) if (item.view) shots.add(k)
  for (const b of bays) shots.add('bay' + b.id)
  const prog = tsv('coordination/vendor/queue/progress.tsv'), seenJob = new Set()
  for (const r of prog) {
    if (seenJob.has(r.job)) report(ERR, 'B7.queue', `progress.tsv job ${r.job} listed twice`)
    seenJob.add(r.job)
    if (!jobs.has(r.job)) report(WARN, 'B7.queue', `progress.tsv job ${r.job} not in DELIVERABLES.tsv`)
    for (const m of r.evidence.matchAll(/[?&](shot|visit)=([\w-]+)/g)) {
      const ok = m[1] === 'shot' ? shots.has(m[2]) : visitable.has(m[2]) || shots.has(m[2])
      if (!ok) report(WARN, 'B7.queue', `progress.tsv ${r.job}: ?${m[1]}=${m[2]} does not resolve`)
    }
  }

  report(INFO, 'B7.queue', `progress.tsv: ${prog.length} jobs, ${shots.size} resolvable shot keys`)
  // B9 unit sanity on built data: a mm value in a metre field shows up as a huge box.
  let prims = 0
  for (const b of bays) for (const q of b.prims) {
    prims++
    const big = ['w', 'h', 'd'].filter(k => q[k] > 8).concat(['x', 'y', 'z'].filter(k => Math.abs(q[k] ?? 0) > 8))
    if (big.length) report(ERR, 'B9.units', `bay ${b.id} prim ${q.kind} has ${big.map(k => k + '=' + q[k]).join(' ')} (mm in metres?)`)
  }
  for (const s of pw.solids) {
    const w = s.maxX - s.minX, d = s.maxZ - s.minZ, h = s.maxY - s.minY
    if (w > 120 || d > 120 || h > 40) report(WARN, 'B9.units', `private solid ${s.area} is ${r2(w)} x ${r2(h)} x ${r2(d)} m`)
  }
  for (const [k, f] of Object.entries(features)) for (const p of [f.stop, ...(f.prints ?? [])].filter(Boolean))
    if (Math.abs(p.x) > 120 || Math.abs(p.z) > 120 || Math.abs(p.y ?? 0) > 20) report(ERR, 'B9.units', `feature ${k} has a stop/print at (${p.x}, ${p.y}, ${p.z})`)
  report(INFO, 'B9.units', `checked ${prims} bay prims, ${pw.solids.length} solids, ${Object.keys(features).length} features for mm-in-metre leaks`)

  // B8 Star Post pack fit (PR #24: 180 x 210 x 120 mm per pack)
  const { assortment, starPost } = await import(U(F + 'post-stock.js'))
  let noDepth = 0
  for (const item of assortment) {
    const slot = starPost.slots.find(s => s.id === item.id)
    if (item.width > slot.w) report(ERR, 'B8.pack', `Star Post ${item.id}: pack ${item.width} m wider than slot ${slot.w} m`)
    if (item.height > slot.height) report(ERR, 'B8.pack', `Star Post ${item.id}: pack ${item.height} m taller than slot ${slot.height} m`)
    if (item.width > .18 || item.height > .21) report(WARN, 'B8.pack', `Star Post ${item.id}: ${item.width * 1000} x ${item.height * 1000} mm exceeds 180 x 210 mm`)
    if (item.depth == null) noDepth++
    if (item.width > 1 || item.height > 1) report(ERR, 'A7.units', `Star Post ${item.id}: size > 1 (mm in a metre field?)`)
  }
  if (noDepth) report(WARN, 'B8.pack', `Star Post: ${noDepth}/${assortment.length} packs declare no depth, so the 120 mm limit cannot be checked`)
  const fit = tsv('coordination/review15/n7-fit.tsv')
  for (const r of fit) {
    const [w, h, d] = r.provisional_WHD_mm.split('×').map(Number)
    const over = [w > 180 && 'W', h > 210 && 'H', d > 120 && 'D'].filter(Boolean).join('') || 'fits'
    if (over !== r.exceeds_180_210_120) report(ERR, 'B8.pack', `n7-fit ${r.N7_brand}: recorded "${r.exceeds_180_210_120}" but ${w}x${h}x${d} mm gives "${over}"`)
  }
  report(INFO, 'B8.pack', `n7-fit: ${fit.filter(r => r.exceeds_180_210_120 === 'fits').length}/${fit.length} provisional packs fit 180x210x120 mm`)
}

// ───────────────────────── C. Cross-surface ─────────────────────────
{
  const { world } = globalThis.__pub
  const pub = pickSite(0, 31.4, 'a', 'b').stations
  for (const [k, s] of Object.entries(job.stations)) {
    const p = pub[k]
    if (p && ['reserve', 'stage', 'bay', 'wrongBay'].includes(k) && p.x === s.x && p.z === s.z)
      report(ERR, 'C1.leak', `private job.stations.${k} still uses public coordinates (${p.x}, ${p.z})`)
  }
  for (const k of Object.keys(pub)) if (!(k in job.stations)) report(ERR, 'C1.leak', `private job lacks station ${k}`)
  report(INFO, 'C1.leak', `private plan.js overrides ${['reserve', 'stage', 'bay', 'wrongBay'].filter(k => job.stations[k] !== pub[k]).length}/4 hard-coded public stations from pickSite()`)
  const run = readFileSync(resolve(ROOT, 'archive/gray-store/src/run.js'), 'utf8')
  for (const m of run.matchAll(/layout\.(\w+)(\.\w+)?/g)) report(INFO, 'C2.fallback', `run.js reads public layout.${m[1]}${m[2] ?? ''} even when given a private world`)
  const pubNames = new Map(layout.areas.map(a => [a.name.toLowerCase(), a]))
  const privNames = [...bays.map(b => [b.title, `bay ${b.id} L${b.level} (${b.x}, ${b.z})`]),
    ...walls.map(w => [w.name.split(' • ')[0], `wall ${w.key} L${w.level}`]), ...exhibits.map(e => [e.title, `island ${e.name} L${e.level}`])]
  const shared = new Map()
  for (const [n, where] of privNames) { const a = pubNames.get(n.toLowerCase()); if (a) shared.set(n, [...(shared.get(n) ?? [a.zone ? `public zone ${a.zone}` : 'public']), where]) }
  for (const [n, w] of shared) report(INFO, 'C3.names', `"${n}" exists on both surfaces: ${w.join(' | ')}`)
  const ext = s => s.reduce((m, b) => ({ minX: Math.min(m.minX, b.minX), maxX: Math.max(m.maxX, b.maxX), minZ: Math.min(m.minZ, b.minZ), maxZ: Math.max(m.maxZ, b.maxZ) }), { minX: 1e9, maxX: -1e9, minZ: 1e9, maxZ: -1e9 })
  const pe = ext(world.solids), qe = ext(pw.solids)
  report(INFO, 'C4.frame', `public solids x ${r2(pe.minX)}..${r2(pe.maxX)} z ${r2(pe.minZ)}..${r2(pe.maxZ)}, single storey; private x ${r2(qe.minX)}..${r2(qe.maxX)} z ${r2(qe.minZ)}..${r2(qe.maxZ)}, ${levels.length} storeys STEP ${STEP} m. Public note: ${settingsNote}`)
}

// ───────────────────────── output ─────────────────────────
const count = l => findings.filter(f => f.level === l).length
const byCheck = {}
for (const f of findings) (byCheck[f.check] ??= []).push(f)
for (const [check, fs] of Object.entries(byCheck)) {
  console.log(`\n## ${check} (${fs.length})`)
  for (const f of fs.slice(0, 40)) console.log(`${f.level.padEnd(5)} ${f.msg}`)
  if (fs.length > 40) console.log(`… ${fs.length - 40} more`)
}
console.log(`\n${count(ERR)} errors, ${count(WARN)} warnings, ${count(INFO)} notes`)
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(findings, null, 1))
process.exit(strict && count(ERR) ? 1 : 0)
