// Department power (environment-art.md, "One rig, independently controlled rooms"). Every land and every room can have
// its lights on, low or off, apart from its neighbours. A switch takes the lamp, its glow, its spill and its reflection
// together. Exit signs, maps and other signs stay on the emergency circuit, daylight stays daylight, and the spring
// never goes out.
//
//   buildPower(P)                          once, after the plan is loaded
//   setPower(key,value,{from,speed,now})   key: a land and level ('market1'), a land ('market'), a room ('S1') or 'all'.
//                                          value 1 on, .25 cases only, 0 off. With from:[x,z] the light runs outward
//                                          from the switch at `speed` metres a second.
//                                          only:(x,z)=>bool keeps the change to part of the key, for a stage that stays lit.
//   tickPower(seconds)                     true while something is still changing
//   powerAt(level,x,z), powerKeys()
import * as T from 'three'
import {insidePolygon} from '../core/polygon.mjs'

const X0 = -152,
  Z0 = -44,
  NX = 226,
  NZ = 142,
  LEVELS = ['0', '1', '2', 'B'],
  N = NX * NZ
const bytes = new Uint8Array(N * 4).fill(255)
const texture = new T.DataTexture(bytes, NX, NZ, T.RGBAFormat)
texture.magFilter = texture.minFilter = T.LinearFilter
texture.needsUpdate = true
/** Uniforms the lens reads. `on` is 0 while everything is lit, so the check costs nothing then. `torch` lights what the crew member faces. */
/** `uWork` is the shift's own light: the cart's lamp and the scanner's cone, both 0 for visitors. */
export const power = {uPower: {value: texture}, uPowerOn: {value: 0}, uTorch: {value: 0}, uWork: {value: new T.Vector2()}}

const region = LEVELS.map(() => new Uint8Array(N)),
  level = LEVELS.map(() => new Float32Array(N).fill(1)),
  goal = LEVELS.map(() => new Float32Array(N).fill(1)),
  wait = LEVELS.map(() => new Float32Array(N))
const names = ['out'],
  parent = ['out']
const near = (b, x, z) => x >= b[0] && x < b[0] + b[2] && z >= b[1] && z < b[1] + b[3]

const slot = l => Math.max(0, LEVELS.indexOf(l === 'G' ? '0' : String(l)))
const name = (key, land) => {
  let i = names.indexOf(key)
  if (i < 0) {
    i = names.push(key) - 1
    parent.push(land ?? key)
  }
  return i
}

export function buildPower(P) {
  for (let li = 0; li < LEVELS.length; li++) {
    const l = LEVELS[li],
      R = region[li]
    R.fill(0)
    const floors = [...(P.floors[l] || []), ...(l === '0' ? P.floors.G || [] : [])],
      hall = l === 'B' ? null : (x, z) => Math.hypot(x, z - 28) < 14.2
    const lands = P.lands
      .filter(q => String(q.level) === l)
      .map(q => ({
        q,
        i: name(q.land + l),
        x0: Math.min(...q.outline.map(p => p[0])),
        x1: Math.max(...q.outline.map(p => p[0])),
        z0: Math.min(...q.outline.map(p => p[1])),
        z1: Math.max(...q.outline.map(p => p[1])),
      }))
    const rooms = Object.entries(P.rooms)
      .filter(([, r]) => slot(r.level) === li)
      .sort((a, b) => b[1].b[2] * b[1].b[3] - a[1].b[2] * a[1].b[3]) // small rooms last, so they win
    const open = []
    for (let z = 0; z < NZ; z++)
      for (let x = 0; x < NX; x++) {
        const px = X0 + x + 0.5,
          pz = Z0 + z + 0.5,
          c = x + z * NX
        if (!floors.some(b => near(b, px, pz))) continue
        let v = 255
        if (hall?.(px, pz)) v = name('spring')
        else
          for (const t of lands)
            if (
              px >= t.x0 &&
              px <= t.x1 &&
              pz >= t.z0 &&
              pz <= t.z1 &&
              insidePolygon(t.q.outline, px, pz) &&
              !t.q.holes.some(h => insidePolygon(h, px, pz))
            ) {
              v = t.i
              break
            }
        R[c] = v
        if (v !== 255) open.push(c)
      }
    // Floor no land has claimed belongs to the nearest one.
    if (!open.length) {
      const i = name((l === 'B' ? 'under' : 'crew') + l)
      for (let c = 0; c < N; c++) if (R[c] === 255) R[c] = i
    } else
      for (let n = 0; n < open.length; n++) {
        const c = open[n]
        for (const d of [1, -1, NX, -NX]) {
          const k = c + d
          if (k >= 0 && k < N && R[k] === 255) {
            R[k] = R[c] === names.indexOf('spring') ? 255 : R[c]
            if (R[k] !== 255) open.push(k)
          }
        }
      }
    for (let c = 0; c < N; c++) if (R[c] === 255) R[c] = name((l === 'B' ? 'under' : 'crew') + l)
    for (const [k, r] of rooms) {
      const cx = Math.floor(r.b[0] + r.b[2] / 2 - X0),
        cz = Math.floor(r.b[1] + r.b[3] / 2 - Z0),
        i = name(k, names[R[Math.min(N - 1, Math.max(0, cx + cz * NX))]])
      for (let z = Math.max(0, Math.floor(r.b[1] - Z0)); z < Math.min(NZ, r.b[1] + r.b[3] - Z0); z++)
        for (let x = Math.max(0, Math.floor(r.b[0] - X0)); x < Math.min(NX, r.b[0] + r.b[2] - X0); x++)
          if (near(r.b, X0 + x + 0.5, Z0 + z + 0.5)) R[x + z * NX] = i
    }
  }
  return names.length
}
export const powerKeys = () => names.map((key, i) => ({key, land: parent[i]})).slice(1)
const matches = (key, i) =>
  i &&
  names[i] !== 'spring' &&
  (key === 'all' ||
    names[i] === key ||
    parent[i] === key ||
    (/[a-z]$/.test(key) && (names[i].replace(/[012B]$/, '') === key || parent[i].replace(/[012B]$/, '') === key)))
let clock = 0,
  busy = false

export function setPower(key, value, {from, speed = 14, now = false, only} = {}) {
  const hit = names.map((_, i) => !!matches(key, i))
  let n = 0
  for (let li = 0; li < LEVELS.length; li++)
    for (let c = 0; c < N; c++)
      if (hit[region[li][c]] && (!only || only(X0 + (c % NX) + 0.5, Z0 + Math.floor(c / NX) + 0.5))) {
        n++
        goal[li][c] = value
        if (now) level[li][c] = value
        wait[li][c] = from ? clock + Math.hypot(X0 + (c % NX) + 0.5 - from[0], Z0 + Math.floor(c / NX) + 0.5 - from[1]) / speed : clock
      }
  busy = true
  if (now) write()
  return n
}

export function tickPower(dt) {
  if (!busy) return false
  clock += dt
  busy = false
  const k = 1 - Math.exp(-dt * 6)
  for (let li = 0; li < LEVELS.length; li++) {
    const v = level[li],
      g = goal[li],
      w = wait[li]
    for (let c = 0; c < N; c++)
      if (v[c] !== g[c]) {
        busy = true
        if (clock >= w[c]) {
          v[c] += (g[c] - v[c]) * k
          if (Math.abs(v[c] - g[c]) < 0.004) v[c] = g[c]
        }
      }
  }
  write()
  return true
}
const row = new Float32Array(N)

function write() {
  let low = 1
  for (let li = 0; li < LEVELS.length; li++) {
    const v = level[li]
    // A soft edge about two metres wide: light spills a little past the border.
    for (let z = 0; z < NZ; z++)
      for (let x = 0; x < NX; x++) {
        const c = x + z * NX,
          a = x ? c - 1 : c,
          b = x < NX - 1 ? c + 1 : c
        row[c] = (v[a] + v[c] * 2 + v[b]) * 0.25
      }
    for (let z = 0; z < NZ; z++)
      for (let x = 0; x < NX; x++) {
        const c = x + z * NX,
          a = z ? c - NX : c,
          b = z < NZ - 1 ? c + NX : c,
          q = (row[a] + row[c] * 2 + row[b]) * 0.25
        if (q < low) low = q
        bytes[c * 4 + li] = Math.round(q * 255)
      }
  }
  power.uPowerOn.value = low < 0.995 ? 1 : 0
  texture.needsUpdate = true
}

export function powerAt(l, x, z) {
  const cx = Math.floor(x - X0),
    cz = Math.floor(z - Z0)
  return cx < 0 || cz < 0 || cx >= NX || cz >= NZ ? 1 : level[slot(l)][cx + cz * NX]
}

/** The land a spot lies in ('market', 'out') and whether it is inside a room of that land. */
export function landAt(l, x, z) {
  const cx = Math.floor(x - X0),
    cz = Math.floor(z - Z0)
  if (cx < 0 || cz < 0 || cx >= NX || cz >= NZ) return {land: 'out', room: false}
  const i = region[slot(l)][cx + cz * NX],
    land = i ? (names[i] === 'spring' ? 'tide' : parent[i].replace(/[012BG]$/, '')) : 'out'
  return {land: land === 'spring' ? 'tide' : land, room: parent[i] !== names[i]}
}

/** The land or room a spot belongs to. */
export function regionAt(l, x, z) {
  const cx = Math.floor(x - X0),
    cz = Math.floor(z - Z0)
  return cx < 0 || cz < 0 || cx >= NX || cz >= NZ ? 'out' : names[region[slot(l)][cx + cz * NX]]
}
