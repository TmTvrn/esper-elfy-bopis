// Turn the plan into a place to work: floors, walls, lifts, shelf addresses and job spots.
// Reads layout.json, stock.json, products.json and spots.json as plain data. No coordinate is written here;
// what the plan does not carry yet is derived (DATA.md lists each fallback).
import {Grid} from './floor-grid.mjs'
import {FACE, banks, laneCells} from '../../merchandise/stock-control-bins.mjs'
import {LevelNav, Routes} from './routes.mjs'
import {mend} from './missing-doors.mjs'
import {edgeDistance, insidePolygon} from '../../core/polygon.mjs'
import {breakables} from '../crash/breakables.mjs'
import {claimOverhang} from '../crash/overhang.mjs'
import {rideLines} from '../ways/plain.mjs'
export const RAMP = {rise: 0.6, run: 9.2, flat: 0.925, r0: 11.1, r1: 13.9, mid: 12.5, arc: 11.2, start: (-70 * Math.PI) / 180, span: 6}
const SIDES = {n: [0, 1], s: [0, -1], e: [1, 0], w: [-1, 0]}

/** Height on the spring ramp after s metres, matching the helix drawn in model.mjs spring(). */
export function rampY(s) {
  const n = Math.floor(s / RAMP.run),
    q = s - n * RAMP.run,
    f = RAMP.flat
  return RAMP.rise * (n + (q < f ? 0 : q > RAMP.run - f ? 1 : (q - f) / (RAMP.run - 2 * f)))
}
export const rampAngle = s => RAMP.start + s / RAMP.arc

const FACING = {N: 'n', S: 's', E: 'e', W: 'w'}
// What a job written in the plan means here. Several words may share one mechanic; any other word is a short timed task.
const JOB = {
  start: 'start',
  clockin: 'start',
  cart: 'carts',
  carts: 'carts',
  pack: 'bench',
  stage: 'stage',
  receive: 'receive',
  unpack: 'receive',
  aside: 'aside',
  compactor: 'compactor',
  bay: 'bay',
  bin: 'bin',
}

/** Box b drawn in room box `home`, after `turn` quarter turns anticlockwise about the room's middle (plankit.carried). */
function turned(b, home, turn) {
  const [w, d] = turn % 2 ? [home[3], home[2]] : [home[2], home[3]] // size before the turn
  let u = b[0] - w / 2 + b[2] / 2,
    v = b[1] - d / 2 + b[3] / 2
  for (let i = 0; i < turn % 4; i++) [u, v] = [-v, u]
  const [bw, bd] = turn % 2 ? [b[3], b[2]] : [b[2], b[3]]
  return [home[0] + home[2] / 2 + u - bw / 2, home[1] + home[3] / 2 + v - bd / 2, bw, bd]
}

export function buildWorld({layout: D, stock, products, spots, burn, sizes = {}}) {
  const notes = [],
    rooms = D.rooms,
    cores = D.cores || []
  const towers = (tag, l) => cores.find(c => c.level === l && (c.tag === tag || tag.replace(/\d$/, '') === c.tag))
  // Jobs from the plan, in one shape: where to stand, and the point that is looked at.
  const jobs = (D.jobs || []).map(j => ({
    ...j,
    l: String(j.level),
    kind: j.kind === 'bench' && /pack|label/i.test(j.note) ? 'bench' : JOB[j.kind] || 'task',
    word: j.kind,
    dx: Math.sin(j.ang || 0),
    dz: -Math.cos(j.ang || 0),
  }))
  const items = D.items.map((q, i) => ({...q, i})),
    tagged = t => items.find(q => q.tag === t)
  const centre = ([x, z, w, d]) => [x + w / 2, z + d / 2]
  // The spring sits where the plan's three round-court rooms leave it: the clear eye in floors 1 and 2.
  const eye = D.spring || {x: 0, z: 28, r: 14.2}
  const yard = D.site.DUG && [D.site.DUG[0], D.site.DUG[2], D.site.DUG[1] - D.site.DUG[0], D.site.DUG[3] - D.site.DUG[2]]
  const grids = {}
  for (const [l, y] of Object.entries(D.levels)) {
    const plates = D.floors[l].concat(l === '0' && yard ? [yard] : [])
    const x0 = Math.min(...plates.map(b => b[0])) - 0.5,
      z0 = Math.min(...plates.map(b => b[1])) - 0.5
    const g = new Grid(l, y, x0, z0, Math.max(...plates.map(b => b[0] + b[2])) + 0.5, Math.max(...plates.map(b => b[1] + b[3])) + 0.5)
    for (const b of plates) g.rect(b, 1)
    for (const b of D.holes[l] || []) g.rect(b, 0)
    if ('012'.includes(l)) g.disc(eye.x, eye.z, eye.r, 0)
    for (const q of items) {
      if (q.l !== l) continue
      if (q.solid && (q.y || 0) < 1.9) g.rect(q.b, 0)
      if (q.k === 'table' && q.p !== 'PLAY') {
        const [x, z, w, d] = q.b
        g.rect([x, z - 0.6, w, d + 1.2], 0)
      }
    }
    if (l === '0')
      for (const b of banks(items))
        if ((products || []).some(p => p.slots?.[0]?.startsWith(`OPS${b.tag}.`)))
          g.rect([Math.min(b.x, b.x + b.nx * FACE.deep), b.z0, FACE.deep, b.z1 - b.z0], 0)
    // Wall dressing stands up to .45 m proud on the right-hand side, walking a to b. Rails are thin lines.
    for (const w of D.walls || []) if (w.level === l && (w.y || 0) < 1.6) g.line(w.a, w.b, 0.06, 0.3)
    for (const r of D.rails || [])
      if (r.level === l) for (let i = r.closed ? 0 : 1; i < r.path.length; i++) g.line(r.path.at(i - 1), r.path[i], -0.06, 0.06)
    for (const [name, pl, x, z, ang, y = 0, s = 1] of D.props || []) {
      const size = sizes[name.replace(/_[^_]+$/, '')] || sizes[name]
      if (pl !== l || !size || y > 1.6) continue
      const k = typeof s === 'number' ? s : 1,
        c = (Math.cos(ang) * size[0] * k) / 2,
        q = (Math.sin(ang) * size[0] * k) / 2
      g.line([x - c, z - q], [x + c, z + q], (-size[1] * k) / 2, (size[1] * k) / 2)
    }
    for (const [k, r] of Object.entries(rooms)) {
      if (r.level !== l) continue
      const [x, z, w, d] = r.b
      if (!spots.noBackWall.includes(k) && !r.off?.includes('back') && !r.new) {
        const [W, H] = r.turn % 2 ? [d, w] : [w, d]
        g.rect(turned([0, H - 0.18, W * 0.45, 0.16], r.b, r.turn || 0), 0)
      }
      // A room on the outer line of the building, beside the yard, has a wall there.
      if (l === '0' && yard && Math.abs(x - (yard[0] + yard[2])) < 0.05) g.rect([x - 0.1, z, 0.2, d], 0)
    }
    grids[l] = g
  }
  // Real props come from the drawn scene. Work out first where the jobs are, so sealed ones can be opened up.
  const openings = [],
    plain = {}
  if (burn) {
    const wish = buildWorld({layout: D, stock, products, spots, sizes})
    for (const [l, g] of Object.entries(grids)) plain[l] = g.open.slice()
    burn(grids)
    for (const [l, g] of Object.entries(grids)) {
      const T = [
        ...wish.sites
          .filter(s => s.l === l && s.kind !== 'department')
          .map(s => ({x: s.stand[0], z: s.stand[1], name: `${s.kind} ${s.tag || s.temp || s.note || ''}`.trim().replace(/^task /, '')})),
        ...wish.links.filter(k => k.stops[l] && k.kind === 'lift').map(k => ({x: k.stops[l][0], z: k.stops[l][1], name: `lift ${k.tag}`})),
        ...wish.addresses
          .flatMap(a => [
            a.l === l && {x: a.stand[0], z: a.stand[1], name: a.fixture, soft: true},
            a.lane?.l === l && {x: a.lane.stand[0], z: a.lane.stand[1], name: `reserve ${a.lane.label}`, soft: true},
          ])
          .filter(Boolean),
      ]
      openings.push(...mend(g, plain[l], T))
    }
  }
  const nav = {}
  for (const [l, g] of Object.entries(grids)) nav[l] = new LevelNav(g)

  // ---- Lifts and stairs: one link per tag, with a place to stand on each level it serves.
  const links = [],
    by = new Map()
  for (const q of items) {
    if (q.k !== 'lift' && q.k !== 'stair') continue
    const key = q.k + q.tag
    if (!by.has(key)) by.set(key, {tag: q.tag, kind: q.k, boxes: {}})
    by.get(key).boxes[q.l] ??= q
  }
  for (const p of by.values()) {
    const stops = {},
      face = {}
    for (const [l, q] of Object.entries(p.boxes)) {
      const [x, z, w, d] = q.b,
        doors = towers(p.tag, l)?.doors,
        order = q.door
          ? [q.door]
          : doors?.length
            ? doors.map(d => FACING[d])
            : p.kind === 'stair'
              ? D.exits[l]?.[p.tag]?.[1] > z + d / 2
                ? ['n', 's']
                : ['s', 'n']
              : p.tag.startsWith('PL-W')
                ? ['e', 's']
                : p.tag.startsWith('PL-E')
                  ? ['w', 's']
                  : ['s', 'n', 'e', 'w']
      let room = 0
      for (const side of order) {
        // the drawn side, unless a cart cannot turn there and another side has space
        const [nx, nz] = SIDES[side],
          s = nav[l].easy(x + w / 2 + nx * (w / 2 + 0.75), z + d / 2 + nz * (d / 2 + 0.75), 0.9, (X, Z) =>
            nx ? (X - x - w / 2) * nx > w / 2 : (Z - z - d / 2) * nz > d / 2,
          )
        if (!s) continue
        const c = Math.min(0.6, nav[l].clear[nav[l].at(...s)])
        if (c > room + 0.05) {
          room = c
          stops[l] = s
          face[l] = [-nx, -nz]
        }
        if (room >= 0.6) break
      }
      if (!stops[l] && !spots.crewLifts.some(k => p.tag.startsWith(k))) notes.push(`${p.kind} ${p.tag} has no clear doorway on level ${l}`)
    }
    if (Object.keys(stops).length > 1) {
      const crew = spots.crewLifts.some(k => p.tag.startsWith(k))
      links.push({
        tag: p.tag,
        kind: p.kind,
        crew,
        stops,
        face,
        cost: (a, b) => {
          const up = Math.abs(D.levels[a] - D.levels[b])
          return p.kind === 'lift' ? 10 + up * 1.6 + (crew ? 2 : 0) : 6 + up * 4
        },
      })
    }
  }
  // The steps into Grin and its side exit: walk onto them and you change level.
  for (const q of items)
    if (q.k === 'stairs' && q.l === '0' && q.solid) {
      const [x, z, w, d] = q.b
      for (const [a, b] of [['s', 'n'], ['e', 'w'], ['w', 'e']]) {
        const p = SIDES[a],
          u = SIDES[b],
          lo = nav[0].easy(x + w / 2 + p[0] * (w / 2 + 0.5), z + d / 2 + p[1] * (d / 2 + 0.5), 0.8),
          hi = nav.G?.stand(x + w / 2 + u[0] * (w / 2 + 0.6), z + d / 2 + u[1] * (d / 2 + 0.6), 1.2)
        if (lo && hi) {
          links.push({tag: q.tag + ' steps', kind: 'stair', steps: true, stops: {0: lo, G: hi}, face: {0: u, G: p}, cost: () => 5})
          break
        }
      }
    }
  // The spring ramp meets each deck where the helix passes it.
  const landings = [0, 1, 2].map(l => {
    const s = l * RAMP.run * 10,
      a = rampAngle(s)
    return {l: String(l), s, a, x: eye.x + eye.r * Math.cos(a), z: eye.z + eye.r * Math.sin(a)}
  })

  // ---- Shelf addresses. The plan gives each run's box; stock.json gives the place along it.
  const boxes = new Map(items.filter(q => q.k === 'run').map(q => [q.tag, q])),
    addresses = []
  const front = (l, cx, cz, w, d, rot, side) => {
    for (const s of side ? [side] : rot ? ['e', 'w'] : ['n', 's']) {
      const [nx, nz] = SIDES[s],
        px = cx + (nx * w) / 2,
        pz = cz + (nz * d) / 2
      const at = nav[l].easy(px + nx * 0.75, pz + nz * 0.75, 1.1, (X, Z) => (X - px) * nx + (Z - pz) * nz > 0.2)
      if (at) return {x: px, z: pz, nx, nz, stand: at}
    }
  }
  const anchor = k => (rooms[k] ? {l: rooms[k].level, b: rooms[k].b} : tagged(k) && {l: tagged(k).l, b: tagged(k).b})
  const faces = new Map()
  for (const runs of Object.values(stock))
    for (const run of runs) for (const f of run.faces) if (f.x != null && boxes.has(run.id) && !faces.has(f.key)) faces.set(f.key, [run, f])
  const loose = new Map()
  for (const p of products) {
    const hit = faces.get(p.key)
    let a
    if (hit) {
      const [run, f] = hit,
        q = boxes.get(run.id),
        [x, z, w, d] = q.b,
        rot = q.along ? q.along === 'z' : Math.abs(w - run.length) > 0.001,
        turn = rooms[q.room]?.turn || 0
      const u = (turn === 2 && !rot) || (turn === 3 && rot) || (turn === 1 && !rot) ? run.length - f.x : f.x // the run's own west end, wherever it points now
      a = front(q.l, rot ? x + w / 2 : x + u, rot ? z + u : z + d / 2, w, d, rot, q.face)
      if (a)
        Object.assign(a, {
          l: q.l,
          y: f.y + f.h / 2,
          w: f.w,
          h: f.h,
          face: {n: f.n, cols: f.cols || 1, rows: f.rows || 1, w: f.w, h: f.h, y: f.y, d: f.d ?? 0.04, depth: rot ? w : d},
          top: q.h,
        })
    } else {
      const s = (D.addresses || spots.addresses).find(s => s.fixture === p.fixture)
      if (!s) continue
      const o = s.near ? anchor(s.near) : {l: s.l, b: s.b}
      if (!o) continue
      const b = s.near ? [o.b[0] + s.at[0], o.b[1] + s.at[1], ...s.size] : s.b,
        n = loose.get(p.fixture) || 0,
        rows = s.rows || 1
      loose.set(p.fixture, n + 1)
      const per = Math.ceil(products.filter(q => q.fixture === p.fixture && !faces.has(q.key)).length / rows),
        row = Math.floor(n / per)
      const at = nav[o.l].easy(b[0] + (((n % per) + 0.5) * b[2]) / per, b[1] + ((row + 0.5) * b[3]) / rows, 4)
      if (at)
        a = {
          l: o.l,
          x: at[0],
          z: at[1] + (row % 2 ? -0.8 : 0.8),
          nx: 0,
          nz: row % 2 ? 1 : -1,
          stand: at,
          y: 1.15,
          w: 0.3,
          h: 0.3,
          loose: true,
        }
    }
    if (!a) {
      notes.push(`${p.name} (${p.fixture}) cannot be reached`)
      continue
    }
    addresses.push({...p, ...a})
  }
  // ---- Reserve lanes: OPS<bank>.<tier>@<mm along the bank>x<units>, one open bin each on the bank's aisle side
  const cells = laneCells(items, products)
  const lane = p => {
    const c = cells.get(p.key),
      at = c && nav[c.l]?.easy(c.x + c.nx * 0.62, c.z, 0.7, (X, Z) => (X - c.x) * c.nx > 0.3)
    return at ? {l: c.l, x: c.x, z: c.z, nx: c.nx, nz: c.nz, stand: at, y: c.y + c.h / 2, label: c.label, w: 0.5, h: 0.34, cell: c} : null
  }
  for (const a of addresses) {
    a.lane = lane(a)
    if (!a.lane) notes.push(`${a.name} has no reserve lane`)
  }

  // ---- Job spots. plan.py `jobs` wins; otherwise the fixtures already in the plan, then spots.json.
  const sites = []
  const site = (kind, l, x, z, o = {}) => {
    const at = o.stand || nav[l].easy(x, z, o.reach || 1.8)
    if (!at) {
      notes.push(`${kind} ${o.tag || ''} has no place to stand`)
      return
    }
    sites.push({kind, l, x, z, y: o.y ?? 1, stand: at, ...o})
  }
  const roomNear = (l, x, z) =>
    Object.keys(rooms)
      .filter(k => rooms[k].level === l)
      .map(k => [
        k,
        Math.hypot(
          Math.max(rooms[k].b[0] - x, 0, x - rooms[k].b[0] - rooms[k].b[2]),
          Math.max(rooms[k].b[1] - z, 0, z - rooms[k].b[1] - rooms[k].b[3]),
        ),
      ])
      .sort((a, b) => a[1] - b[1])[0]?.[0]
  const atBox = (kind, q, o = {}) => {
    const [x, z, w, d] = q.b,
      c = centre(q.b)
    let best = null,
      bd = 9
    for (const [nx, nz] of Object.values(SIDES)) {
      const px = c[0] + (nx * w) / 2,
        pz = c[1] + (nz * d) / 2,
        s = nav[q.l].easy(px + nx * 0.7, pz + nz * 0.7, 1.1, (X, Z) => (X - px) * nx + (Z - pz) * nz > 0.2)
      if (s) {
        const m = Math.hypot(s[0] - px - nx * 0.7, s[1] - pz - nz * 0.7) + (o.prefer?.(nx, nz) || 0)
        if (m < bd) {
          bd = m
          best = [px, pz, s, nx, nz]
        }
      }
    }
    if (best)
      site(kind, q.l, best[0], best[1], {
        y: Math.min(1.3, q.h * 0.6),
        top: q.h < 1.3 ? q.h : 0,
        tag: q.tag,
        ...o,
        stand: best[2],
        nx: best[3],
        nz: best[4],
      })
    else notes.push(`${kind} ${q.tag} has no clear side`)
  }
  for (const j of jobs) {
    const name = `${j.word} job at ${j.x}, ${j.z} on ${j.l}`,
      at = nav[j.l]?.easy(j.x, j.z, 2)
    if (!at) {
      notes.push(name + ' has no place to stand')
      continue
    }
    if (Math.hypot(at[0] - j.x, at[1] - j.z) > 1.1)
      notes.push(`${name} is blocked; the player stands ${Math.hypot(at[0] - j.x, at[1] - j.z).toFixed(1)} m away`)
    const {kind, l, x, z, dx, dz, note, word, ...more} = j
    delete more.level
    sites.push({
      y: 1.05,
      ...more,
      kind,
      word,
      note,
      l,
      x: x + dx * 0.8,
      z: z + dz * 0.8,
      stand: at,
      nx: -dx,
      nz: -dz,
      yaw: Math.atan2(dx, dz),
      tag: j.tag || '',
      plan: true,
      room: Object.keys(rooms).find(
        k =>
          rooms[k].level === l &&
          x >= rooms[k].b[0] &&
          x <= rooms[k].b[0] + rooms[k].b[2] &&
          z >= rooms[k].b[1] &&
          z <= rooms[k].b[1] + rooms[k].b[3],
      ),
    })
  }
  const given = new Set(sites.map(s => s.kind))
  // Litter bins the plan already stands about the park.
  if (!given.has('bin')) {
    const all = (D.props || []).filter(p => /^bin1?(_|$)/.test(p[0]) && nav[p[1]])
    let n = 0
    for (const [, l, x, z, ang] of all) {
      const dx = Math.sin(ang),
        dz = -Math.cos(ang),
        at = nav[l].easy(x + dx * 0.95, z + dz * 0.95, 1)
      if (at) {
        sites.push({kind: 'bin', l, x, z, y: 0.95, stand: at, nx: dx, nz: dz, tag: rooms[roomNear(l, x, z)]?.name || '', drawn: true})
        n++
      }
    }
    if (n) given.add('bin')
  }
  const plan = (kind, list, o) => {
    if (!given.has(kind)) for (const q of list) atBox(kind, q, o)
  }
  plan(
    'carts',
    items.filter(q => q.k === 'park' && q.tag === '1' && q.l === '0').map(q => ({...q, h: 1.6})),
  )
  const cls = {Ambient: 'ambient', Chill: 'chilled', Frozen: 'frozen'}
  if (!given.has('stage'))
    for (const q of items)
      if (q.k === 'prep' && cls[q.tag] && rooms.DUG && q.l === '0')
        atBox('stage', q, {temp: cls[q.tag], prefer: (nx, nz) => (nx < 0 ? -0.5 : 1)})
  plan(
    'receive',
    items.filter(q => q.k === 'prep' && q.tag === 'Unpack'),
  )
  plan(
    'aside',
    items.filter(q => q.k === 'prep' && q.tag === 'Reject'),
  )
  plan(
    'compactor',
    items.filter(q => q.k === 'compactor'),
  )
  if (!given.has('bay'))
    for (const [k, [x0, x1, z0, z1]] of Object.entries(D.stalls))
      if (k.startsWith('Bay')) {
        const door = yard[0] + yard[2],
          east = door > x1 - 0.1 // stand between the car and the building
        site('bay', '0', east ? x1 + 0.6 : x0 - 0.6, (z0 + z1) / 2, {tag: String(+k.slice(3)), car: [(x0 + x1) / 2, (z0 + z1) / 2], y: 1.2})
      }
  if (!given.has('department'))
    for (const [k, r] of Object.entries(rooms)) {
      if (!addresses.some(a => a.zone === k)) continue
      const s = nav[r.level].easy(r.b[0] + r.b[2] / 2, r.b[1] + 0.4, 2.4)
      if (s) sites.push({kind: 'department', l: r.level, x: r.b[0] + r.b[2] / 2, z: r.b[1] + 0.2, y: 1.3, stand: s, tag: k, name: r.name})
    }
  // The pickup counter by the gate, for guests who collect on foot. Crew stand on the inner side when there is one.
  if (!given.has('counter')) {
    const q = items.find(q => /^pick/i.test(q.tag || '') && /help|counter/.test(q.k))
    if (q) atBox('counter', q, {tag: 'Counter', prefer: (nx, nz) => (nz > 0 ? -0.6 : 0)})
  }
  switches(D, nav, links, sites, sites.find(s => s.kind === 'stage') || {x: -40, z: 28})
  for (const s of spots.jobs) {
    if (given.has(s.kind)) continue
    const o = anchor(s.near)
    if (!o) {
      notes.push(`${s.kind} is placed near ${s.near}, which is not in the plan`)
      continue
    }
    const x = o.b[0] + s.at[0],
      z = o.b[1] + s.at[1]
    if (s.size && burnless(grids[o.l], x, z, s.size))
      atBox(s.kind, {l: o.l, b: [x - s.size[0] / 2, z - s.size[1] / 2, ...s.size], h: 1.6, tag: s.tag || ''}, {y: s.y})
    else site(s.kind, o.l, x, z, {y: s.y, tag: s.tag, yaw: s.yaw})
  }
  // The five spots no shift can do without. If the plan has lost one, use open floor near the drive up and say so.
  for (const k of ['start', 'carts', 'bench', 'stage', 'bay'])
    if (!sites.some(s => s.kind === k)) {
      const o = anchor('DUG') || {l: '0', b: D.floors[0][0]},
        c = centre(o.b),
        s = nav[o.l].easy(...c, 30)
      notes.push(`the shift needs a ${k} spot`)
      if (s)
        sites.push({
          kind: k,
          l: o.l,
          x: s[0],
          z: s[1] + 0.6,
          y: 1,
          stand: s,
          tag: k === 'bay' ? '1' : '',
          car: [s[0] - 3, s[1]],
          temp: 'ambient',
        })
    }
  const falling = breakables({layout: D, stock})
  if (burn) claimOverhang(falling, grids, plain)
  const world = {
    lane,
    levels: D.levels,
    grids,
    breakables: falling,
    /** The lines to ride, laid out the first time somebody rides. */
    get lines() {
      return rideLines(D, world)
    },
    nav,
    links,
    landings,
    eye,
    addresses,
    sites,
    rooms,
    notes,
    openings,
    of(k) {
      return this.sites.filter(s => s.kind === k)
    },
    /** The land at a spot: the one whose outline holds it, else the nearest on that floor. */
    landAt(l, x, z) {
      let best = l === 'B' ? 'under' : 'crew',
        nearest = Infinity
      for (const q of D.lands || []) {
        if (String(q.level) !== l) continue
        const inside = insidePolygon(q.outline, x, z) && !(q.holes || []).some(h => insidePolygon(h, x, z)),
          d = inside ? -1 : edgeDistance(q.outline, x, z)
        if (d < nearest) {
          nearest = d
          best = q.land
        }
      }
      return best
    },
    roomAt(l, x, z) {
      for (const [k, r] of Object.entries(rooms))
        if (r.level === l && x >= r.b[0] && x <= r.b[0] + r.b[2] && z >= r.b[1] && z <= r.b[1] + r.b[3]) return k
    },
  }
  world.routes = new Routes(world)
  // Nothing out of reach is ever asked for. It is listed instead.
  const b = world.of('bench')[0]
  if (b) {
    const r = world.routes.to({l: b.l, x: b.stand[0], z: b.stand[1]}, true),
      ok = (l, s) => world.routes.cost(world.routes.level(r, l, true), l, s) < Infinity
    const lost = new Set(),
      keep = (q, name) => ok(q.l, q.stand) || (lost.add(name + ' cannot be reached with a cart'), false)
    world.addresses = addresses.filter(a => keep(a, `${a.name} (${a.fixture})`))
    for (const a of world.addresses) if (a.lane && !keep(a.lane, `reserve ${a.lane.label}`)) a.lane = null
    // Orders are carried to the counter by hand, so a person's width will do. If its own side is shut in, serve from the open one.
    const foot = world.routes.to({l: b.l, x: b.stand[0], z: b.stand[1]}, false)
    for (const s of sites)
      if (s.kind === 'counter') {
        const F = world.routes.level(foot, s.l, false),
          n = nav[s.l]
        if (world.routes.cost(F, s.l, s.stand) < Infinity && n.clear[n.at(...s.stand)] >= 0.3) continue
        const at = n.stand(s.x, s.z, 4, (X, Z) => F[n.at(X, Z)] < Infinity)
        if (!at) continue
        const d = Math.hypot(at[0] - s.x, at[1] - s.z) || 1
        s.stand = at
        s.beside = true
        s.nx = (at[0] - s.x) / d
        s.nz = (at[1] - s.z) / d
        s.yaw = Math.atan2(-s.nx, -s.nz)
      }
    world.sites = sites.filter(
      s =>
        s === b ||
        (s.kind === 'counter' && world.routes.cost(world.routes.level(foot, s.l, false), s.l, s.stand) < Infinity) ||
        ['start', 'carts', 'stage'].includes(s.kind) ||
        keep(s, `${s.word || s.kind} ${s.tag || s.note || ''}`.trim()),
    )
    notes.push(...lost)
  }
  return world
}

// Every land has a light switch. The plan names the spot, or it is the wall nearest the land's staff door.
/** Real shelf work: `list` holds {l,x,y,z,ang,word,note,open,fix}. Only spots a cart can reach are added. */
export function shelfWork(world, list) {
  const b = world.of('bench')[0]
  if (!b) return 0
  const r = world.routes.to({l: b.l, x: b.stand[0], z: b.stand[1]}, true)
  let n = 0
  for (const q of list) {
    const nav = world.nav[q.l]
    if (!nav) continue
    const nx = Math.sin(q.ang),
      nz = -Math.cos(q.ang),
      stand = nav.stand(q.x + nx * 0.95, q.z + nz * 0.95, 0.7)
    if (!stand) continue
    if (!(world.routes.cost(world.routes.level(r, q.l, true), q.l, stand) < Infinity)) continue
    world.sites.push({
      ...q,
      y: q.y - world.levels[q.l] + 0.12,
      kind: 'task',
      tag: '',
      stand,
      nx,
      nz,
      yaw: Math.atan2(-nx, -nz),
      room: world.roomAt(q.l, q.x, q.z),
    })
    n++
  }
  return n
}
/**
 * Send every product to the packs that really stand on a shelf. `where(key,near)` lists them, front ones first.
 * A place without cart room is passed over for the next one. Returns the products with no pack anybody can reach.
 */
// Behind the staff doors: what stands there is stock, not a public shelf.
const STAFF = /^(OPS|DOCK|CRW0|BACK|BRIEF|MEP|DUG|FIRE)$/

export function shelfPlaces(world, products, where) {
  const b = world.of('bench')[0],
    missed = []
  if (!b) return products
  const r = world.routes.to({l: b.l, x: b.stand[0], z: b.stand[1]}, true),
    flat = {}
  const reach = (l, s) => world.routes.cost((flat[l] ??= world.routes.level(r, l, true)), l, s) < Infinity
  for (const p of products) {
    const old = world.addresses.find(a => a.key === p.key),
      tried = []
    for (const q of where(p.key, old && {level: old.l, x: old.x, z: old.z})) {
      const l = String(q.level),
        nav = world.nav[l]
      if (
        !nav ||
        STAFF.test(world.roomAt(l, q.x, q.z) || '') ||
        tried.some(t => t.level === q.level && t.ang === q.ang && Math.hypot(t.x - q.x, t.z - q.z) < 0.8)
      )
        continue
      tried.push(q)
      if (tried.length > 8) break
      const nx = Math.sin(q.ang),
        nz = -Math.cos(q.ang),
        stand = nav.easy(q.x + nx * 0.95, q.z + nz * 0.95, 0.8, (X, Z) => (X - q.x) * nx + (Z - q.z) * nz > 0.3)
      if (!stand || !reach(l, stand)) continue
      const packs = where(p.key, {level: l, x: q.x, z: q.z})
        .filter(t => t.level === q.level && t.run === q.run && Math.cos(t.ang - q.ang) > 0.9 && Math.hypot(t.x - q.x, t.z - q.z) < 1.3)
        .slice(0, 12)
      const a = old || {...p, lane: null},
        [w, h] = p.size.map(v => v / 1000)
      if (!old) {
        const k = world.lane(p)
        if (k && reach(k.l, k.stand)) a.lane = k
        world.addresses.push(a)
      }
      Object.assign(a, {l, x: q.x, z: q.z, y: q.y - world.levels[l] + h / 2, w, h, nx, nz, stand, packs, loose: false, face: null})
      tried.ok = true
      break
    }
    if (!tried.ok) missed.push(p)
  }
  return missed
}
const LANDS = {
  tide: 'Tide Court',
  market: 'Canopy Market',
  midway: 'The Midway',
  clock: 'Clockwork Garden',
  collect: 'Collectors’ Quarter',
  cloud: 'Cloud Garden',
}

function switches(D, nav, links, sites, {x: hx, z: hz}) {
  const home = [hx, hz]
  const said = sites.filter(s => s.kind === 'power'),
    done = new Set(said.map(s => s.key || (s.land && s.land + s.l)))
  for (const s of said) s.key ??= s.land ? s.land + s.l : s.tag

  const add = (key, name, l, test) => {
    const n = nav[l]
    if (done.has(key) || !n) return
    const doors = links.filter(k => k.crew && k.stops[l]).map(k => k.stops[l])
    let best = null,
      bd = 1e9
    for (let c = 0; c < n.part.length; c += 1) {
      if (n.part[c] !== n.main || n.clear[c] < 0.42 || n.clear[c] > 0.75) continue
      const x = n.x(c),
        z = n.z(c),
        d = (doors.length ? Math.min(...doors.map(s => Math.hypot(s[0] - x, s[1] - z))) : 0) + 0.5 * Math.hypot(x - home[0], z - home[1])
      if (d < bd && test(x, z)) {
        const w = [[0, 1], [1, 0], [0, -1], [-1, 0]].find(([a, b]) => [0.5, 0.7, 0.9].some(r => !n.grid.free(x + a * r, z + b * r)))
        if (w) {
          bd = d
          best = [x, z, w]
        }
      }
    }
    if (best) {
      const [x, z, [a, b]] = best
      sites.push({
        kind: 'power',
        key,
        name,
        l,
        x: x + a * 0.8,
        z: z + b * 0.8,
        y: 1.35,
        stand: [x, z],
        nx: -a,
        nz: -b,
        tag: key,
        w: 0.3,
        h: 0.4,
      })
      done.add(key)
    }
  }
  const by = new Map()
  for (const q of D.lands || [])
    if (LANDS[q.land]) {
      const k = q.land + q.level
      ;(by.get(k) || by.set(k, []).get(k)).push(q)
    }
  for (const [k, list] of by)
    add(k, LANDS[list[0].land], String(list[0].level), (x, z) =>
      list.some(q => insidePolygon(q.outline, x, z) && !(q.holes || []).some(h => insidePolygon(h, x, z))),
    )
  for (const [k, r] of Object.entries(D.rooms))
    if (r.level === 'G') add(k, r.name, 'G', (x, z) => x > r.b[0] && x < r.b[0] + r.b[2] && z > r.b[1] && z < r.b[1] + r.b[3])
}
const burnless = (g, x, z) => g && g.cell(x, z) >= 0

/** Anything a player could be sent to that cannot be reached on foot, for the plan seat. */
export function audit(world) {
  const rows = [],
    start = world.of('start')[0]
  if (!start) return ['no start spot']
  const check = (name, l, s) => {
    const r = world.routes.from(world.routes.to({l: start.l, x: start.stand[0], z: start.stand[1]}, true), {l, x: s[0], z: s[1]}, true)
    if (!(r.dist < Infinity)) rows.push(name + ' cannot be reached with a cart')
  }
  for (const a of world.addresses) {
    check(a.name + ' ' + a.fixture, a.l, a.stand)
    if (a.lane) check('reserve ' + a.lane.label, a.lane.l, a.lane.stand)
  }
  for (const s of world.sites) check(s.kind + ' ' + (s.tag || s.temp || ''), s.l, s.stand)
  return [...new Set([...world.notes, ...rows])]
}
