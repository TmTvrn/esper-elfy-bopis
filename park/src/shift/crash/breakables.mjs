// What can be knocked over, as plain data: [{id, what: 'shelf'|'display'|'prop', kind, how, l, x, z, w, d, h, turn, mass, tips, down}].
// x, z is the middle in park meters, w runs along the front and d behind it, turn is the three.js angle of its front, tips
// the speed in m/s that brings it down. The rules set `down` when it falls and clear it when it stands again.
// Only what is in here can be hit. Walls, the mountain, water, lifts and landmarks are not, so they stand firm.
import {knock, mess, debrisAt, tidy, settle} from './knock.mjs'
import {PROPS, DISPLAYS, SHELVES, RACKS, SECTION} from './how-things-fall.mjs'

const CELL = 4
const SEATS = 0.6 // meters of chairs on each side of a table
const HALF = Math.PI / 2
/** The families in the plan that the table names: 'fig_big_windup_yard' is a fig_big, 'bin1_tide' a bin1. */
export const family = name => (PROPS[name] ? name : name.startsWith('fig_big') ? 'fig_big' : name.split('_')[0])

/** One long thing as sections of about two meters, west to east or south to north. */
function sections(q, along, common) {
  const [x, z, w, d] = q.b,
    long = along ? d : w,
    n = Math.max(1, Math.round(long / SECTION))
  return Array.from({length: n}, (_, i) => {
    const u = (long * (i + 0.5)) / n
    return {
      ...common,
      id: common.run + (n > 1 ? '#' + i : ''),
      part: i,
      of: n,
      l: String(q.l),
      x: along ? x + w / 2 : x + u,
      z: along ? z + u : z + d / 2,
      w: long / n,
      d: along ? w : d,
      h: q.h,
      down: false,
    }
  })
}

function shelf(q, run, room) {
  const [, , w, d] = q.b,
    along = q.along ? q.along === 'z' : Math.abs(w - run.length) > 0.001 || (Math.abs(w - d) < 0.001 && q.tag.endsWith('/E')),
    [how, mass, tips] = SHELVES[q.tag.at(-1)] || SHELVES.E
  // The side the packs face, turned with the room. Only looks depend on it.
  const turn = {n: Math.PI, s: 0, e: HALF, w: -HALF}[q.face] ?? (along ? (room.turn === 1 ? HALF : -HALF) : room.turn === 2 ? Math.PI : 0)
  return sections(q, along, {what: 'shelf', kind: run.kind, run: q.tag, wall: q.tag.endsWith('/W'), how, turn, mass: mass * SECTION, tips})
}

/** What the plan calls items: free-standing displays, and the shelves that are not one of the runs. */
function displays(items) {
  return items.flatMap((q, i) => {
    const rack = RACKS[q.k],
      t = rack || DISPLAYS[q.k]
    if (!t || !q.solid || q.y > 1) return []
    // the chairs in front of a table and behind it go with it: the floor plan keeps the same room for them
    const seats = q.k === 'table' && q.p !== 'PLAY' ? SEATS : 0,
      [, , w, bare] = q.b,
      d = bare + 2 * seats,
      along = bare > w,
      common = {
        what: rack ? 'shelf' : 'display',
        kind: q.k,
        name: q.tag || q.k,
        run: 'item' + i,
        wall: false,
        how: t[0],
        mass: t[1],
        tips: t[2],
      }
    if (rack) common.mass *= SECTION
    return rack || Math.max(w, d) > 3.4
      ? sections(q, along, {...common, turn: along ? HALF : 0})
      : [
          {
            ...common,
            id: common.run,
            part: 0,
            of: 1,
            l: String(q.l),
            x: q.b[0] + w / 2,
            z: q.b[1] + bare / 2,
            w,
            d,
            h: q.h,
            turn: 0,
            down: false,
          },
        ]
  })
}

function props(list) {
  const out = []
  list.forEach(([name, l, x, z, a = 0, y = 0, s = 1], i) => {
    const kind = family(name),
      t = PROPS[kind]
    if (!t || (y > 0.6 && t[0] !== 'floats')) return
    const k = typeof s === 'number' ? s : 1
    out.push({
      id: 'prop' + i,
      what: 'prop',
      kind,
      name,
      how: t[0],
      part: 0,
      of: 1,
      l: String(l),
      x,
      z,
      y,
      w: t[4] * k,
      d: t[5] * k,
      h: t[3] * k,
      turn: a,
      mass: t[1],
      tips: t[2],
      down: false,
    })
  })
  return out
}

/**
 * Everything that can fall, as an array that also knows:
 *   near(l, x, z, r)      those whose box comes within r of a spot
 *   knock(contact)        {rattles, falls}: what a hit does. Whoever holds the day calls it once for each contact with one of these
 *   step(dt, me)          time passes: heaps left alone are cleared in the end
 *   mess()                what lies about, for the crew; tidy(id, share) clears some of it
 *   debrisAt(l, x, z)     0 to 1, how deep in fallen things a spot is
 *   reset()               a new day: all of it stands
 */
export function breakables({layout, stock}) {
  const runs = new Map(
    Object.values(stock).flat()
      .map(r => [r.id, r]),
  )
  const list = [
    ...layout.items.filter(q => q.k === 'run' && runs.has(q.tag)).flatMap(q => shelf(q, runs.get(q.tag), layout.rooms[q.room] || {})),
    ...displays(layout.items),
    ...props(layout.props || []),
  ]
  const cells = new Map(),
    byId = new Map(list.map(b => [b.id, b]))
  for (const b of list) {
    const r = Math.hypot(b.w, b.d) / 2
    for (let x = Math.floor((b.x - r) / CELL); x <= Math.floor((b.x + r) / CELL); x++)
      for (let z = Math.floor((b.z - r) / CELL); z <= Math.floor((b.z + r) / CELL); z++) {
        const k = b.l + ':' + x + ':' + z
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(b)
      }
  }
  const seen = new Set()
  /** Those whose box comes within r of a point, on one level. */
  const near = (l, x, z, r = 0) => {
    const out = []
    seen.clear()
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++)
        for (const b of cells.get(l + ':' + i + ':' + j) || []) {
          if (seen.has(b)) continue
          seen.add(b)
          if (away(b, x, z) <= r) out.push(b)
        }
    return out
  }
  // What stands on a plinth comes down with it, and the plinth with that.
  for (const b of list)
    if (b.what === 'prop') b.with = near(b.l, b.x, b.z).filter(q => q !== b && q.what === 'prop' && Math.hypot(q.x - b.x, q.z - b.z) < 0.4)
  return Object.assign(list, {
    near,
    fallen: new Set(),
    get: id => byId.get(id),
    section: (run, i) => byId.get(run + '#' + i),
    knock: contact => knock(list, contact),
    step: (dt, me) => settle(list, dt, me),
    mess: () => mess(list),
    tidy: (id, share) => tidy(list, id, share),
    debrisAt: (l, x, z) => debrisAt(list, l, x, z),
    reset() {
      for (const b of list.fallen) {
        b.down = false
        b.blow = null
      }
      list.fallen.clear()
    },
  })
}

/** How far a point is from a thing's box; 0 inside it. */
export function away(b, x, z) {
  const c = Math.cos(b.turn),
    s = Math.sin(b.turn),
    dx = x - b.x,
    dz = z - b.z
  // turn 0 looks south; its right hand is then west to east either way, as the box is the same turned half round
  const u = dx * c + dz * s,
    v = -dx * s + dz * c
  return Math.hypot(Math.max(0, Math.abs(u) - b.w / 2), Math.max(0, Math.abs(v) - b.d / 2))
}
