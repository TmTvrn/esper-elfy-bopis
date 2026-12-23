// Where each sound lives in the plan: which bed a point hears, the lifts and wet places near it, and how many people stand about.
import {clamp} from '../core/math.mjs'
import {edgeDistance, insidePolygon, polygonArea} from '../core/polygon.mjs'
import {BEDS} from './ambient-beds.mjs'

const hyp = Math.hypot
// which sound each room has; rooms not listed take their plan colour (CREW, WORK ...), else the street around them
const ROOM = {
  S1: 'star',
  S1F: 'collect',
  HELP: 'star',
  S3: 'pipe',
  S7: 'tide',
  S2: 'paper',
  S4: 'collect',
  S5: 'dig',
  SD: 'dig',
  G1: 'relay',
  GX: 'games',
  R1: 'yard',
  R2: 'yard',
  R3: 'yard',
  S6: 'orchard',
  S8: 'yard',
  L1: 'stage',
  L4: 'market',
  DIN: 'market',
  L2: 'quiet',
  L3: 'clock',
  L5: 'paper',
  L6: 'collect',
  SHOW: 'midway',
  REST1: 'quiet',
  REST: 'quiet',
  HUSH: 'quiet',
  A3S: 'paper',
  A3: 'cloud',
  A2: 'choir',
  A1: 'opal',
  A4: 'orchard',
}
/** What the floor of each bed's place sounds like underfoot. */
export const FLOOR_OF = {
  tide: 'stone',
  star: 'stone',
  pipe: 'metal',
  dig: 'gravel',
  yard: 'metal',
  market: 'stone',
  clock: 'wood',
  collect: 'stone',
  midway: 'wood',
  paper: 'wood',
  relay: 'wood',
  games: 'wood',
  choir: 'soft',
  opal: 'soft',
  cloud: 'soft',
  orchard: 'gravel',
  crew: 'rubber',
  under: 'rubber',
  out: 'gravel',
  quiet: 'soft',
  stage: 'soft',
}

const byLevel = (list, levelOf) => {
  const out = new Map()
  for (const q of list) {
    const l = levelOf(q)
    if (!out.has(l)) out.set(l, [])
    out.get(l).push(q)
  }
  return out
}
export let plan = {regions: new Map(), lifts: new Map(), wet: new Map(), spring: [0, 8, 20], count: null}

export function setup({P, spring, count} = {}) {
  const regions = [],
    add = (land, level, outline) => regions.push({land, level: String(level), outline, area: polygonArea(outline)})
  const box = ([x, z, w, d]) => [[x, z], [x + w, z], [x + w, z + d], [x, z + d]],
    rooms = {}
  for (const l of P?.lands || []) if (BEDS[l.land] && l.outline) add(l.land, l.level, l.outline)
  for (const [id, r] of Object.entries(P?.rooms || {})) {
    rooms[id] = r
    const land = String(r.level) === 'B' ? 'under' : ROOM[id] || (/CREW|WORK|BRIEF|CAFE|PLAY|PERF/.test(r.p) ? 'crew' : null)
    if (land) add(land, r.level, box(r.b))
  }
  const mid = (id, h) => {
    const r = rooms[id]
    return r ? [r.b[0] + r.b[2] / 2, (P.levels[r.level] || 0) + h, r.b[1] + r.b[3] / 2, String(r.level)] : null
  }
  const lifts = (P?.items || [])
    .filter(i => i.k === 'lift' && /^PL-/.test(i.tag || ''))
    .map(i => [i.b[0] + i.b[2] / 2, (P.levels[i.l] || 0) + 2, i.b[1] + i.b[3] / 2, String(i.l)])
  const wet = (P?.props || []).filter(p => /wet|puddle|spill/i.test(p[0])).map(p => [p[2], 0, p[3], String(p[1])])
  for (const id of ['S3', 'S7', 'REED0', 'REED1', 'REED2', 'WET', 'GOO']) {
    const m = mid(id, 0)
    if (m) wet.push(m)
  }
  plan = {
    regions: byLevel(regions, r => r.level),
    lifts: byLevel(lifts, p => p[3]),
    wet: byLevel(wet, p => p[3]),
    count,
    spring: spring || [0, 8, 20],
    clock: mid('L3', 2.5),
    grin: mid('L1', 3),
    till: mid('S1', 1.2),
    groups: P?.groups || [],
    crowds: P?.crowds || [],
  }
}

/** The nearest of plan.lifts or plan.wet on a level: [x,y,z,level], or undefined. */
export function nearest(places, lv, x, z) {
  let best,
    least = Infinity
  for (const p of places.get(lv) || []) {
    const d = hyp(p[0] - x, p[2] - z)
    if (d < least) {
      least = d
      best = p
    }
  }
  return best
}

// Share of each bed at a point: the nearest region wins, with a cross-fade about 4 m wide (equal power).
export function mix(x, z, lv) {
  const here = (plan.regions.get(lv) || []).map(r => {
    const inn = insidePolygon(r.outline, x, z),
      e = edgeDistance(r.outline, x, z)
    return {r, d: inn ? 0 : e, depth: inn ? e : -1}
  })
  // where areas overlap, the smaller one takes over as you walk into it
  for (const a of here) {
    let extra = 0
    for (const b of here)
      if (b !== a && b.depth > 0 && b.r.area < a.r.area && b.r.land !== a.r.land) extra = Math.max(extra, Math.min(b.depth, 2))
    a.d += extra
  }
  const near = Math.min(...here.map(h => h.d), lv === 'B' ? 0 : 6),
    w = {}
  for (const h of here) {
    const v = clamp(1 - (h.d - near) / 2)
    if (v > 0) w[h.r.land] = Math.max(w[h.r.land] || 0, v)
  }
  if (lv === 'B') {
    if (!here.some(h => h.d < near + 2)) w.under = 1
  } else {
    const v = clamp(1 - (6 - near) / 2)
    if (v > 0) w.out = v
  }
  const sum = Object.values(w).reduce((a, b) => a + b, 0) || 1
  return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, Math.sqrt(v / sum)]))
}
// which corridor of the Underway: each hums in its own key
export const corridor = (x, z) => (x < -36 ? (z > 26 && x < -44 ? 3 : 0) : z < 18 ? 1 : z > 45 ? 2 : 0),
  KEYS = [1, 1.122, 0.891, 1.26]

export function headcount(x, z, lv) {
  let n = 0
  for (const g of plan.groups) if (String(g[0]) === lv && hyp(g[1] - x, g[2] - z) < 9) n += 4
  for (const c of plan.crowds) if (String(c.level) === lv) for (const s of c.spots) if (hyp(s.x - x, s.z - z) < 9) n++
  return n + (plan.count?.(lv, x, z, 9) || 0)
}
