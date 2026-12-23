// Private floor placement gate (refactor row M04). Read-only.
//
//   node tools/plan-overlap.mjs            report, exit 1 on anything not in the baselines below
//   node tools/plan-overlap.mjs --list     print every current overlap pair and stop finding
//
// Two checks, each against a recorded baseline so the gate fails only on NEW problems:
//  1. Overlaps: solids from buildFloor() with different area names that interpenetrate by more
//     than 2 cm on all three axes (the rule of archive/gray-store/tools/check-layout.mjs, minus the
//     same-area exemption the private floor needs for composite fixtures).
//  2. Stops: every tour, site and feature camera stop must
//     - stand outside every solid (point in box),
//     - be reachable on foot from the entrance with the floor's own planner (levels.js), with the
//       privacy doors treated as closed, so a stop inside a restroom fails,
//     - sit at least 1.10 m (the privacy.js trigger reach) from every privacy door,
//     - see at least SIGHT_MIN metres along its own view ray before the first solid.
// Store geometry stays fixed in Phase 1; fix a problem, then delete its baseline entry.
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'

const three = new URL('../../../../archive/gray-store/node_modules/three/', import.meta.url)
const hook = registerHooks({ resolve: (id, ctx, next) =>
  id === 'three' ? { url: new URL('build/three.module.js', three).href, shortCircuit: true }
    : id.startsWith('three/addons/') ? { url: new URL(id.replace('three/addons/', 'examples/jsm/'), three).href, shortCircuit: true }
    : next(id, ctx) })
const { buildFloor, SPAWN } = await import('../floor/plan.js')
const { floorPlanner, STEP } = await import('../floor/levels.js')
const { onCurve } = await import('../floor/curve.js')
const { tour } = await import('../floor/tour.js')
const { sitePlaces } = await import('../floor/site.js')
const { featureStops } = await import('../floor/features.js')
const { addPrivacy } = await import('../floor/privacy.js')
const { Box3 } = await import('three')
hook.deregister()

export const EPS = 0.02, DOOR_REACH = 1.1, SIGHT_MIN = 0.6, EYE = 1.62, ARRIVE = 0.05

// Recorded at refactor/wave-0 (main@91bad73c). Key: the two area names, sorted, joined by ' / '.
// note: why it is accepted. 'intentional' and 'NE corner' follow Neon's amendment 5 (M04).
export const OVERLAP_BASELINE = {
  'Bubbleform / Wand bin': 'intentional: single-fixture composite (bubbles.js), 0 routing impact',
  'Cloud Choir / Thimblewood': 'NE rear corner L2, wall-to-wall corner, no aisle impact; Phase 2 cleanup',
  'Metal & Moss / Tiny Titans': 'NE rear corner L1, wall-to-wall corner, no aisle impact; Phase 2 cleanup',
  'Sky Forge / Summit Line': 'NE rear corner L0, wall-to-wall corner, no aisle impact; Phase 2 cleanup',
  'Apron wall / Crew wall': 'shell contact',
  'Apron wall / Freight skyline': 'shell contact',
  'Apron wall / Freight tunnel wall': 'shell contact',
  'Apron wall / Rear': 'shell contact',
  'Bay post / Crew wall': 'crew wing joinery',
  'Cart rail / Cart return': 'forecourt cart corral joinery',
  'Cart rail / Motor': 'forecourt cart corral against Motor Pool exterior',
  'Cart return / Motor': 'forecourt cart corral against Motor Pool exterior',
  'Column / Rail': 'atrium guard rails meet the columns',
  'Column / Star Post • Cold Snap': 'cooler touches the atrium column',
  'Crew entry post / Crew lintel': 'crew wing joinery',
  'Crew entry post / Crew lockers': 'crew wing joinery',
  'Crew entry post / Crew wall': 'crew wing joinery',
  'Crew gate post / Crew lintel': 'crew wing joinery',
  'Crew gate post / Crew wall': 'crew wing joinery',
  'Crew lintel / Crew wall': 'crew wing joinery',
  'Crew lintel / Washroom post': 'crew wing joinery',
  'Crew wall / Staff wall': 'shell contact',
  'Crew wall / Terrace rail': 'shell contact',
  'Crew wall / Washroom post': 'crew wing joinery',
  'Front / Lantern turret': 'shell contact',
  'Front / Pick up': 'pickup counter against the front glass',
  'Front / Stage': 'staging counter against the front glass',
  'Front / Staff wall': 'shell contact',
  'Front / Terrace rail': 'shell contact',
  'Lantern Lift / Rail': 'lift shaft meets the guard rail',
  'Lift guide / Parcel Express': 'freight lift guide beside the parcel counter',
  'Loopworks / Marble scoop': 'marble run composite',
  'Motor Pool / Speedway': 'speedway plinth meets the Motor Pool bay (3 cm)',
  'Rail / Ramp side': 'guard rails meet the ramp parapets',
  'Ramp plinth / Ramp side': 'ramp joinery',
  'Road limit / Terrace rail': 'exterior joinery',
  'Terrace rail / Tunnel pier': 'exterior joinery',
  'Terrace rail / Wall': 'shell contact',
}

// Stop findings present at the base. Key: '<check> <source>:<key>'. The value names the row that
// removes it. M09 fixes bug #36 (speedway inside the Pond restroom, island-claw opens its doors).
// 'M04-baseline' entries are pre-existing camera placements accepted as characterisation.
export const STOP_BASELINE = {
  'unreachable tour:speedway': 'M09: bug #36, the Motor Pool camera stands inside the Pond family restroom',
  'privacy tour:island-claw': 'M09: bug #36, the Ladder Track camera opens the Pond restroom doors',
  'unreachable site:sun': 'M04-baseline: the Sun crew washroom stop (staff.js) is the room itself',
  'privacy site:sun': 'M04-baseline: the Sun crew washroom stop (staff.js) is the room itself',
  'unreachable site:moon': 'M04-baseline: the Moon crew washroom stop (staff.js) is the room itself',
  'privacy site:moon': 'M04-baseline: the Moon crew washroom stop (staff.js) is the room itself',
}

const overlap = (a, b) => {
  const dx = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX)
  const dy = Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY)
  const dz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ)
  return dx > EPS && dy > EPS && dz > EPS ? { dx, dy, dz } : null
}

export function overlapPairs(solids) {
  const pairs = new Map()
  for (let i = 0; i < solids.length; i++) for (let j = i + 1; j < solids.length; j++) {
    const a = solids[i], b = solids[j]
    if (a.area === b.area) continue
    const o = overlap(a, b)
    if (!o) continue
    const key = [a.area, b.area].sort().join(' / ')
    const p = pairs.get(key) ?? { key, count: 0, at: null, area: 0 }
    p.count++
    if (o.dx * o.dz > p.area) {
      p.area = o.dx * o.dz
      p.at = [Math.max(a.minX, b.minX), Math.max(a.minY, b.minY), Math.max(a.minZ, b.minZ)].map(v => +v.toFixed(2))
    }
    pairs.set(key, p)
  }
  return [...pairs.values()]
}

export function privacyDoors() {
  const doors = []
  addPrivacy({ add: frame => {
    frame.updateMatrixWorld(true)
    const b = new Box3().setFromObject(frame)
    doors.push({ name: frame.name, x: frame.position.x, y: frame.position.y, z: frame.position.z,
      // The closed leaves, as a solid. privacy.js adds none: the doors slide open on approach.
      solid: { area: frame.name, minX: b.min.x, maxX: b.max.x, minY: b.min.y, maxY: b.max.y, minZ: b.min.z, maxZ: b.max.z } })
  } })
  return doors
}
// The same reach privacy.js uses to open a pair of doors.
export const doorReach = (p, d) => Math.max(Math.abs(p.z - d.z), Math.abs(p.x - d.x) - 0.31)

// Distance along a ray to the first solid it enters (Infinity if none). Solids containing the
// origin count as distance 0.
export function firstHit(o, dir, solids, skip = () => false) {
  let best = Infinity, hit = null
  for (const s of solids) {
    if (skip(s)) continue
    let t0 = 0, t1 = best
    for (const [p, d, lo, hi] of [[o.x, dir.x, s.minX, s.maxX], [o.y, dir.y, s.minY, s.maxY], [o.z, dir.z, s.minZ, s.maxZ]]) {
      if (Math.abs(d) < 1e-12) { if (p < lo || p > hi) t1 = -1; continue }
      const ta = (lo - p) / d, tb = (hi - p) / d
      t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb))
      if (t0 > t1) break
    }
    if (t0 <= t1 && t0 < best) { best = t0; hit = s }
  }
  return { distance: best, solid: hit }
}

export function allStops() {
  return [
    ...tour.map(s => ['tour', s.key, s]),
    ...Object.entries(sitePlaces).map(([k, s]) => ['site', k, s]),
    ...Object.entries(featureStops).map(([k, s]) => ['feature', k, s]),
  ]
}

export function stopFindings(plan = buildFloor()) {
  const { world, job } = plan
  const solids = [...world.solids, job.display]
  const doors = privacyDoors()
  // Route with the privacy doors closed: a camera stop behind them is inside a private room.
  const route = floorPlanner({ solids: [...solids, ...doors.map(d => d.solid)] })
  const entrance = { x: SPAWN.spawn[0], y: SPAWN.spawn[1], z: SPAWN.spawn[2] }
  const out = []
  const seen = new Set()
  for (const [source, key, s] of allStops()) {
    const id = source + ':' + key
    if (seen.has(id)) { out.push({ check: 'duplicate', id, msg: 'defined twice' }); continue }
    seen.add(id)
    const y = s.y ?? 0, p = { x: s.x, y, z: s.z }
    const inBand = b => b.minY < y + 1.8 && b.maxY > y + 0.05
    const box = solids.find(b => inBand(b) && p.x > b.minX && p.x < b.maxX && p.z > b.minZ && p.z < b.maxZ)
    if (box) out.push({ check: 'inside', id, msg: `stands inside "${box.area}"` })
    const path = route(entrance, p)
    const end = path.at(-1)
    if (!path.length || Math.hypot(end.x - p.x, end.z - p.z) > ARRIVE || Math.abs((end.y ?? 0) - (onCurve(p)?.y ?? y)) > 0.01)
      out.push({ check: 'unreachable', id, msg: `no walking route from the entrance to (${p.x.toFixed(2)}, ${y}, ${p.z.toFixed(2)})` })
    for (const d of doors) {
      if (Math.abs(y - d.y) > 3.3) continue
      const reach = doorReach(p, d)
      if (reach < DOOR_REACH) out.push({ check: 'privacy', id, msg: `${reach.toFixed(2)} m from ${d.name} (< ${DOOR_REACH} m opens them)` })
    }
    const yaw = s.yaw ?? 0, pitch = s.pitch ?? 0
    const dir = { x: -Math.sin(yaw) * Math.cos(pitch), y: Math.sin(pitch), z: -Math.cos(yaw) * Math.cos(pitch) }
    const eye = { x: p.x, y: y + EYE, z: p.z }
    const sight = firstHit(eye, dir, solids)
    if (sight.distance < SIGHT_MIN) out.push({ check: 'sightline', id, msg: `view blocked by "${sight.solid.area}" at ${sight.distance.toFixed(2)} m` })
  }
  return out
}

export function gate(plan = buildFloor()) {
  const pairs = overlapPairs(plan.world.solids)
  const stops = stopFindings(plan)
  const newPairs = pairs.filter(p => !(p.key in OVERLAP_BASELINE))
  const gonePairs = Object.keys(OVERLAP_BASELINE).filter(k => !pairs.some(p => p.key === k))
  const keyOf = f => f.check + ' ' + f.id
  const newStops = stops.filter(f => !(keyOf(f) in STOP_BASELINE))
  const goneStops = Object.keys(STOP_BASELINE).filter(k => !stops.some(f => keyOf(f) === k))
  return { pairs, stops, newPairs, gonePairs, newStops, goneStops, keyOf }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const t = performance.now()
  const r = gate()
  if (process.argv.includes('--list')) {
    for (const p of r.pairs.sort((a, b) => b.area - a.area)) console.log(`overlap  ${p.key}  (${p.count} pairs, largest ${p.area.toFixed(2)} m² at ${p.at})`)
    for (const f of r.stops) console.log(`stop     ${r.keyOf(f)}  ${f.msg}`)
  }
  for (const p of r.newPairs) console.log(`NEW overlap ${p.key}: ${p.count} pairs, largest ${p.area.toFixed(2)} m² at ${p.at}`)
  for (const f of r.newStops) console.log(`NEW stop ${r.keyOf(f)}: ${f.msg}`)
  for (const k of r.gonePairs) console.log(`fixed overlap (delete its baseline entry): ${k}`)
  for (const k of r.goneStops) console.log(`fixed stop (delete its baseline entry): ${k}`)
  console.log(`${r.pairs.length} overlap pairs (${r.newPairs.length} new), ${r.stops.length} stop findings (${r.newStops.length} new) in ${Math.round(performance.now() - t)} ms`)
  process.exit(r.newPairs.length || r.newStops.length ? 1 : 0)
}
