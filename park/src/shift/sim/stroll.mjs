// A plain walk: no orders, no clock. The same body, walls, ramp, stairs and lifts as a shift, plus the outdoors and the train.
import {Grid, CELL} from './floor-grid.mjs'
import {LevelNav} from './routes.mjs'
import {walk, BODY} from './walker.mjs'
import {LEVEL, takes} from './work-terms.mjs'
import {insidePolygon} from '../../core/polygon.mjs'
const near = (a, s, r) => Math.hypot(a.x - s[0], a.z - s[1]) <= r

/** The cliff walk, up the west stair tower: a deck of its own with the open steps to it (drawn in park/shelfwalk.mjs).
 *  Walk only. The rects are [x,z,w,d]; the lookout is a half round, so its back is shut again. */
function cliff(world) {
  const g = new Grid('R', 20.15, -42.5, -5.5, -11, 9)
  for (const r of [[-41.65, -3.3, 1.5, 9.8], [-41.65, 6.4, 1.65, 1.5], [-41.65, -4.4, 3.9, 1.75], [-38, -3.85, 23.4, 1.3]])
    g.rect(r, 1)
  g.disc(-14.6, -2.7, 2, 1)
  g.rect([-17, -2.55, 6, 3], 0)
  g.rect([-15.45, -3.15, 1.7, 0.7], 0) // the wall, the bench
  for (const x of [-39, -37.4]) g.rect([x - 0.17, -3.03, 0.34, 0.6], 0) // the arch posts
  for (const x of [-34.5, -30.2, -25.6, -20.4, -19.5]) g.disc(x, -3.74, 0.22, 0)
  const stair = p =>
    p.tag === 'ST-SW' && p.kind === 'stair' ? {...p, stops: {...p.stops, R: [-40.9, 7.1]}, face: {...p.face, R: [0, 1]}} : p
  return {
    ...world,
    levels: {...world.levels, R: 20.15},
    grids: {...world.grids, R: g},
    nav: {...world.nav, R: new LevelNav(g)},
    links: world.links.map(stair),
  }
}
/** The steps climb 5 m from the tower door to the deck. */
const rise = (x, z) => (x > -39.9 ? 20.15 : 15.1 + 5.05 * Math.max(0, Math.min(1, (6.4 - z) / 9.6)))
const NAMES = {...LEVEL, R: 'Cliff walk (steps only)'}

/** Level 0 with the grounds round it. The inside is the shift's own grid; the outside is read from the drawn scene. */
export function grounds(D, world, burn, bay) {
  const s = D.site,
    inside = world.grids[0],
    plates = []
  for (const k of [
    'Fire',
    'Drop',
    'Motor',
    'Walk',
    'Veranda',
    'Coral',
    'Moon',
    'Dock',
    'Shelf',
    'DUG',
    'Apron',
    'Crew',
    'Pickup',
    'Return',
    'Freight',
    'Staff',
  ])
    if (s[k]) plates.push(s[k])
  const [bx, , bw] = D.floors[0][0]
  plates.push([bx - 18, bx + bw + 24, -44, -6]) // the forecourt
  for (const p of Object.keys(D.stops)) if (!D.stops[p][2]) plates.push(D.platforms[p])
  if (bay) {
    const xs = [...bay.walk.map(p => p[0]), bay.pier.head[0] + 9],
      zs = [...bay.walk.map(p => p[1]), bay.pier.head[1] - 9]
    plates.push([Math.min(...xs) - 3, Math.max(...xs), Math.min(...zs) - 3, -33])
  }
  const X0 = Math.min(...plates.map(p => p[0])),
    Z0 = Math.min(...plates.map(p => p[2])),
    snap = (v, o) => o + Math.floor((v - o) / CELL) * CELL
  const g = new Grid(
    '0',
    0,
    snap(X0, inside.x0),
    snap(Z0, inside.z0),
    Math.max(...plates.map(p => p[1])),
    Math.max(...plates.map(p => p[3]), inside.z0 + inside.h * CELL),
  )
  for (const [a, b, c, d] of bay ? plates.slice(0, -1) : plates) g.rect([a, c, b - a, d - c], 1)
  for (const b of D.floors[0]) g.rect(b, 1)
  if (bay) shoreline(g, bay)
  burn?.({out: g})
  if (bay) decks(g, bay)
  const di = Math.round((inside.x0 - g.x0) / CELL),
    dj = Math.round((inside.z0 - g.z0) / CELL),
    built = (x, z) => D.floors[0].some(b => x > b[0] + 0.3 && x < b[0] + b[2] - 0.3 && z > b[1] + 0.3 && z < b[1] + b[3] - 0.3)
  for (let j = 0; j < inside.h; j++)
    for (let i = 0; i < inside.w; i++) {
      const x = inside.x0 + (i + 0.5) * CELL,
        z = inside.z0 + (j + 0.5) * CELL,
        I = i + di,
        J = j + dj
      if (I >= 0 && J >= 0 && I < g.w && J < g.h && built(x, z)) g.open[J * g.w + I] = inside.open[j * inside.w + i]
    }
  // Every way out of the building opens, whatever its doors look like in the still scene.
  let nav = new LevelNav(g)
  const opened = []
  for (const [name, [x, z, w]] of Object.entries(D.exits[0] || {})) {
    if (/^ST-/.test(name)) continue
    const b = D.floors[0].map(b => [Math.abs(x - b[0]), Math.abs(x - b[0] - b[2]), Math.abs(z - b[1]), Math.abs(z - b[1] - b[3])]).flat(),
      m = b.indexOf(Math.min(...b)) % 4,
      along = m > 1
    const reach = d => {
      const s = nav.stand(x + (along ? 0 : d), z + (along ? d : 0), 1.6)
      return s && nav.part[nav.at(...s)]
    }
    const a = reach(m === 0 || m === 2 ? -2.6 : 2.6),
      c = reach(m === 0 || m === 2 ? 2.6 : -2.6)
    if (a && a === c) continue
    g.rect(
      along ? [x - Math.min(w, 2.4) / 2, z - 2.4, Math.min(w, 2.4), 4.8] : [x - 2.4, z - Math.min(w, 2.4) / 2, 4.8, Math.min(w, 2.4)],
      1,
    )
    opened.push(name)
  }
  if (opened.length) nav = new LevelNav(g)
  const m = D.exits[0]?.Main || [0, 0]
  return {grid: g, nav, opened, gate: nav.stand(m[0], m[1] - 7, 8) || [m[0], m[1] + 3], built, floor: bay && floorOf(bay)}
}

// ---- the bay: the shore walk, the lookout, the beach and the pier. The lake is never walkable.
/** Set every cell near (within the box) for which test(x,z) is true. */
function paint(g, [x0, z0, x1, z1], value, test) {
  for (let j = Math.max(0, Math.floor((z0 - g.z0) / CELL)); j < g.h && g.z0 + j * CELL <= z1; j++)
    for (let i = Math.max(0, Math.floor((x0 - g.x0) / CELL)); i < g.w && g.x0 + i * CELL <= x1; i++)
      if (test(g.x0 + (i + 0.5) * CELL, g.z0 + (j + 0.5) * CELL)) g.open[j * g.w + i] = value
}
const along = ([ax, az], [bx, bz], x, z) => {
  const dx = bx - ax,
    dz = bz - az,
    u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
  return [Math.hypot(x - ax - u * dx, z - az - u * dz), u]
}

const disc = (g, [x, z], r, value) => paint(g, [x - r, z - r, x + r, z + r], value, (u, v) => Math.hypot(u - x, v - z) < r)

function shoreline(g, {walk, beach: [bx, bz, rx, rz], lookout}) {
  for (let i = 1; i < walk.length; i++) {
    const a = walk[i - 1],
      b = walk[i]
    paint(
      g,
      [Math.min(a[0], b[0]) - 2, Math.min(a[1], b[1]) - 2, Math.max(a[0], b[0]) + 2, Math.max(a[1], b[1]) + 2],
      1,
      (x, z) => along(a, b, x, z)[0] < 1.5,
    )
  }
  disc(g, lookout.at, 4.3, 1)
  paint(g, [bx - rx, bz - rz, bx + rx, bz + rz], 1, (x, z) => ((x - bx) / rx) ** 2 + ((z - bz) / rz) ** 2 < 1)
}

// The decks stand above the water at the height the shin test reads, so they are laid after it, inside their rails.
function decks(g, {lake, pier, lookout, walk, way}) {
  const xs = lake.map(p => p[0]),
    zs = lake.map(p => p[1])
  paint(g, [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], 0, (x, z) => insidePolygon(lake, x, z))
  const {from, head} = pier,
    [hx, hz] = head,
    end = [pier.to[0] + (hx - pier.to[0]) * 0.5, pier.to[1] + (hz - pier.to[1]) * 0.5]
  paint(g, [from[0] - 2, end[1] - 2, end[0] + 2, from[1] + 1], 1, (x, z) => along(from, end, x, z)[0] < 1)
  disc(g, head, 7.3, 1)
  // Kept clear whatever stands by them: the middle of the shore walk, and the way down on to the beach.
  for (const line of [walk, way])
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i]
      paint(
        g,
        [Math.min(a[0], b[0]) - 1, Math.min(a[1], b[1]) - 1, Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1],
        1,
        (x, z) => along(a, b, x, z)[0] < 0.75,
      )
    }
  // the gangway to the ferry, the benches, the bin and the sign
  paint(g, [hx - 2, hz - 3, hx + 2, hz + 3], 0, (x, z) => ((x - hx) / 1.9) ** 2 + ((z - hz) / 2.9) ** 2 < 1)
  for (const [dx, dz, r] of [[-5.6, -2.6, 0.9], [5.7, 1.8, 0.9], [-3.6, 5.9, 0.4], [3.2, 6, 0.5]])
    disc(g, [hx + dx, hz + dz], r, 0)
}

/** Height underfoot outdoors. */
function floorOf({pier, lookout, height}) {
  const [fx, fz] = pier.from,
    [hx, hz] = pier.head
  return (x, z) => {
    if (Math.hypot(x - hx, z - hz) < 8) return pier.y
    const [d, u] = along(pier.from, pier.to, x, z)
    if (d < 1.5 && u > 0) return Math.min(pier.y, 0.12 + u * Math.hypot(pier.to[0] - fx, pier.to[1] - fz) * 0.13)
    if (Math.hypot(x - lookout.at[0], z - lookout.at[1]) < 4.7) return lookout.y
    return Math.max(0, Math.min(1.2, height(x, z)))
  }
}
export class Stroll {
  constructor(world, out, D) {
    this.D = D
    this.out = out
    this.world = cliff({...world, grids: {...world.grids, 0: out.grid}, nav: {...world.nav, 0: out.nav}})
    this.t = 0
    this.events = []
    this.ride = null
    this.choice = null
    this.aboard = null
    const [x, z] = out.gate
    this.me = {l: '0', x, z, y: 0, yaw: 0, pitch: 0, vx: 0, vz: 0, walked: 0, ramp: null}
  }
  say(text, tone = 'info') {
    this.events.push({text, tone})
  }
  /** Stand at a spot, or as near to it as there is room. False if nothing is close. */
  go(l, x, z, yaw, reach = 3) {
    const nav = this.world.nav[(l = String(l))]
    if (!nav) return false
    const at = nav.stand(x, z, reach)
    if (!at) return false
    Object.assign(this.me, {l, x: at[0], z: at[1], y: this.world.levels[l], vx: 0, vz: 0, ramp: null})
    if (yaw != null) this.me.yaw = yaw
    this.settle()
    this.ride = this.choice = this.aboard = null
    return true
  }
  /** Outdoors, where every floor of the building can be seen. */
  get outside() {
    return !!this.aboard || this.me.l === 'R' || (this.me.l === '0' && !this.out.built(this.me.x, this.me.z))
  }
  step(dt, input) {
    this.t += dt
    const me = this.me
    if (input.yaw != null) me.yaw = input.yaw
    if (input.pitch != null) me.pitch = input.pitch
    if (this.ride) {
      if (this.t >= this.ride.until) this.arrive()
      return
    }
    if (this.aboard) return
    if (!this.choice || input.x || input.z) {
      walk(this.world, me, input, dt, false)
      this.settle()
      if (this.choice && !near(me, this.choice.at, 2.4)) this.choice = null
    }
  }
  /** Outdoors the ground rises and falls, and the decks stand over the water. */
  settle() {
    const me = this.me
    if (me.l === 'R') me.y = rise(me.x, me.z)
    if (this.out.floor && me.l === '0' && !me.ramp && !this.out.built(me.x, me.z)) me.y = this.out.floor(me.x, me.z)
  }
  link() {
    const me = this.me
    return me.ramp ? null : this.world.links.find(p => p.stops[me.l] && near(me, p.stops[me.l], 1.35))
  }
  /** The platform underfoot, if any. */
  stop() {
    const me = this.me,
      D = this.D
    if (me.ramp) return null
    return Object.keys(D.stops).find(k => {
      const [a, b, c, d] = D.platforms[k]
      return Math.abs(D.stops[k][2] - this.world.levels[me.l]) < 0.6 && me.x > a - 3 && me.x < b + 3 && me.z > c - 1.5 && me.z < d + 1.5
    })
  }
  next(k) {
    const o = Object.keys(this.D.stops)
    return o[(o.indexOf(k) + 1) % o.length]
  }
  /** E. True if it did something. `train` is the drawn coach standing here, or null. */
  use(train) {
    if (this.ride) return true
    if (this.choice) return true
    const me = this.me
    if (this.aboard) {
      const k = this.aboard.at
      if (!k) {
        this.say('Wait for the next stop')
        return true
      }
      this.alight(k)
      return true
    }
    const p = this.link()
    if (p) {
      const to = Object.keys(p.stops).filter(l => l !== me.l)
      if (to.length === 1) this.board(p, to[0])
      else
        this.choice = {
          title: p.kind === 'lift' ? 'Which floor?' : 'Which way?',
          at: p.stops[me.l],
          options: to.sort((a, b) => this.world.levels[a] - this.world.levels[b]).map(l => ({id: l, label: NAMES[l]})),
        }
      return true
    }
    const k = this.stop()
    if (!k) return false
    if (train === 'wait') {
      this.say('The train is on its way')
      return true
    }
    if (train) this.aboard = {from: k, at: k, car: train}
    else {
      const to = this.next(k)
      this.ride = {train: true, from: k, to, at: this.t, until: this.t + 4}
      this.say('Next stop', 'ride')
    }
    return true
  }
  choose(i) {
    const o = this.choice?.options[i]
    if (o) {
      const at = this.choice.at
      this.choice = null
      this.board(
        this.world.links.find(p => p.stops[this.me.l] === at),
        o.id,
      )
    }
  }
  board(link, to) {
    if (link) this.ride = {link, from: this.me.l, to, at: this.t, until: this.t + takes(this.world, link, this.me.l, to)}
  }
  arrive() {
    const {link, to, train} = this.ride
    this.ride = null
    if (train) return this.alight(to)
    const s = link.stops[to],
      f = link.face[to]
    Object.assign(this.me, {l: to, x: s[0], z: s[1], y: this.world.levels[to], vx: 0, vz: 0, yaw: Math.atan2(-f[0], -f[1])})
    this.say(NAMES[to], 'arrive')
  }
  alight(k) {
    const [a, b, c, d] = this.D.platforms[k],
      [x, z, y] = this.D.stops[k],
      l = Object.keys(this.world.levels).find(l => Math.abs(this.world.levels[l] - y) < 0.6)
    this.aboard = null
    const X = Math.min(b - 0.8, Math.max(a + 0.8, x)),
      Z = Math.min(d - 0.8, Math.max(c + 0.8, z))
    this.go(l, X, Z, Math.atan2((a + b) / 2 - x, (c + d) / 2 - z), 8)
    this.say(this.world.levels[l] ? LEVEL[l] : 'Rail platform', 'arrive')
  }
}
export {BODY}
