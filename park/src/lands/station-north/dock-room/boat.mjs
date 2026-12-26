// The crimson ferry launch with glossy lacquered hull, gilded prow, arched glass canopy, tufted benches, rope fenders and hull foam.
import {Set3, T, V, block, turned, tube, rope, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, FOAM_WHITE, GLASS_CANOPY, HULL_CRIMSON, HULL_DARK, OLD_GOLD, ROPE_TAN, VELVET_RED, WOOD_BARREL} from './looks.mjs'
import {scrollCurl, smileEmblem} from './parts.mjs'

export const ready = true
const {sin, cos, max} = Math

// Boat moored diagonally alongside the quay: bow (-x) on LEFT near quay, stern (+x) on RIGHT over water, +z facing camera!
export const BOAT_POS = [6.95, 0.04, -1.78]
export const BOAT_YAW = -0.58

export function build() {
  const s = new Set3('boat')
  const m = new T.Matrix4().compose(
    V(BOAT_POS),
    new T.Quaternion().setFromEuler(new T.Euler(0, BOAT_YAW, 0)),
    V(1, 1, 1),
  )
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  hull(put, s, m)
  prow(put, s, m)
  canopyArches(put)
  seats(put)
  fenders(put)
  foam(put)

  return {group: s.finish()}
}

function hullWidth(t) {
  // t in [-1, 1]: -1 is bow, +1 is stern
  const u = (t + 1) / 2 // 0..1
  return 1.15 * max(0, sin(u * PI)) ** 0.65 * (1 - 0.08 * u)
}

function hull(put, s, m) {
  const L = 3.1 // half-length -> 6.2m total length
  const hullPt = (u, v, side) => {
    const t = u * 2 - 1
    const x = t * L
    const wMax = hullWidth(t)
    const sheer = 0.88 + 0.28 * (1 - u) ** 2.2 + 0.14 * (u ** 2.2)
    const y = -0.16 + v * (sheer + 0.16)
    const belly = max(0, sin(v * PI * 0.56)) ** 0.72
    const z = side * wMax * belly
    return [x, y, z]
  }

  for (const side of [-1, 1]) {
    put('enamel', sheet((u, v) => hullPt(u, v, side), 22, 8), {side: 'both', smooth: 55, ...HULL_CRIMSON})
    put('enamel', sheet((u, v) => hullPt(u, v * 0.34, side * 1.015), 20, 4), {side: 'both', smooth: 50, ...HULL_DARK})
  }

  // Interior dark wood floor deck
  put('wood', sheet((u, v) => {
    const t = u * 2 - 1
    const w = hullWidth(t) * 0.72
    return [t * L * 0.88, 0.26, (v * 2 - 1) * w]
  }, 14, 6), {side: 'both', smooth: 30, ...WOOD_BARREL, along: 'x'})

  // Heavy golden brass gunwale cap rail & mid-hull rub-rail
  for (const side of [-1, 1]) {
    const gunwale = Array.from({length: 21}, (_, i) => hullPt(i / 20, 1.0, side))
    const rub = Array.from({length: 21}, (_, i) => {
      const p = hullPt(i / 20, 0.74, side)
      return [p[0], p[1], p[2] + side * 0.03]
    })
    put('brass', tube(gunwale, 0.056, {n: 8}), {smooth: 50, ...BRIGHT_GOLD})
    put('brass', tube(rub, 0.034, {n: 6}), {smooth: 45, ...OLD_GOLD})
  }

  // Smiling brass bow emblem & golden sweeping side trim on the camera-facing (+z local) flank
  const bowSidePos = V(-1.25, 0.54, hullWidth(-1.25 / L) * 0.95).applyMatrix4(m).toArray()
  smileEmblem(s, bowSidePos, 0.19, {turn: [0, BOAT_YAW + 0.18, 0]})
  put('brass', tube([
    [-2.35, 0.52, 0.58], [-1.8, 0.48, 0.88], [-1.25, 0.44, 1.02], [-0.4, 0.52, 1.15],
  ], 0.034, {n: 6}), {smooth: 45, ...BRIGHT_GOLD})
}

function prow(put, s, m) {
  // Sweeping gilded prow horn curving upward at the bow (-x local, on LEFT of frame)
  const pts = [
    [-2.9, 0.35, 0],
    [-3.18, 0.92, 0],
    [-3.34, 1.48, 0],
    [-3.42, 1.92, 0],
    [-3.28, 2.15, 0],
  ]
  put('brass', tube(pts, t => 0.105 * (1 - 0.5 * t), {n: 8, steps: 20}), {smooth: 50, ...BRIGHT_GOLD})
  put('enamel', tube([
    [-2.8, 0.55, 0], [-3.08, 1.12, 0], [-3.22, 1.68, 0],
  ], t => 0.078 * (1 - 0.45 * t), {n: 6}), {smooth: 45, ...HULL_CRIMSON})
  const tipWorld = V(-3.26, 2.15, 0).applyMatrix4(m).toArray()
  scrollCurl(s, tipWorld, 0.2, {turn: [0, BOAT_YAW, 0], wire: 0.034})
}

function canopyArches(put) {
  // Graceful golden arched glass canopy covering midsection to stern (x = -0.15 .. +2.65)
  const archXs = [-0.15, 0.55, 1.25, 1.95, 2.6]
  const archPt = (x, v) => {
    const t = x / 3.1
    const w = hullWidth(t) * 0.98
    const baseY = 0.94 + 0.06 * (x / 2.6)
    const archH = 1.42 - 0.14 * max(0, (x - 1.2) / 1.5)
    const y = baseY + archH * max(0, cos(v * PI * 0.5)) ** 0.72
    const z = v * w
    return [x, y, z]
  }

  for (const ax of archXs) {
    const pts = Array.from({length: 13}, (_, i) => archPt(ax, -1 + (2 * i) / 12))
    put('brass', tube(pts, 0.044, {n: 8}), {smooth: 50, ...BRIGHT_GOLD})
  }
  for (const v of [-0.72, -0.35, 0, 0.35, 0.72]) {
    const pts = archXs.map(ax => archPt(ax, v))
    put('brass', tube(pts, v === 0 ? 0.052 : 0.028, {n: 6}), {smooth: 45, ...BRIGHT_GOLD})
  }
  put('glass', sheet((u, v) => {
    const x = -0.15 + u * 2.75
    return archPt(x, -0.96 + v * 1.92)
  }, 16, 12), {side: 'both', smooth: 60, ...GLASS_CANOPY})
}

function seats(put) {
  // Plush tufted crimson velvet passenger benches cleanly inside the cockpit belly (in boat-local space)
  for (const sx of [-1.4, -0.1, 1.2]) {
    const w = hullWidth(sx / 3.1) * 1.15
    put('velvet', block(0.54, 0.2, w, 0.06).translate(sx, 0.46, 0), {smooth: 45, ...VELVET_RED})
    put('velvet', block(0.15, 0.54, w * 0.94, 0.05).rotateZ(-0.14).translate(sx + 0.24, 0.72, 0), {smooth: 45, ...VELVET_RED})
    put('brass', tube([
      [sx + 0.28, 1.0, -w * 0.44], [sx + 0.28, 1.04, 0], [sx + 0.28, 1.0, w * 0.44],
    ], 0.022, {n: 6}), {smooth: 45, ...BRIGHT_GOLD})
  }
}

function fenders(put) {
  // Two woven rope fenders hanging over the camera-facing (+z local) hull flank with brass eyes and lanyards
  const fXs = [-0.45, 1.05]
  for (const fx of fXs) {
    const t = fx / 3.1
    const z = hullWidth(t) * 0.96 + 0.1
    put('rope', turned([
      [0, 0], [0.14, 0.06], [0.21, 0.22], [0.22, 0.42], [0.15, 0.56], [0.06, 0.62], [0, 0.64],
    ], 12).translate(fx, 0.08, z), {smooth: 45, ...ROPE_TAN, along: 'uv'})
    put('brass', turned([[0.09, 0], [0.09, 0.05], [0, 0.06]], 10).rotateX(PI / 2).translate(fx, 0.9, z - 0.06), {smooth: 40, ...BRIGHT_GOLD})
    put('rope', tube([[fx, 0.68, z], [fx, 0.92, z - 0.04]], 0.03, {n: 6, straight: true}), {smooth: 40, ...ROPE_TAN, along: 'uv'})
  }
}

function foam(put) {
  // White foam collar hugging the waterline around the hull
  const pts = []
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * TAU
    const u = 0.5 + 0.5 * cos(a)
    const t = u * 2 - 1
    const w = hullWidth(t) * 0.94 + 0.12 + 0.05 * sin(i * 3.7)
    pts.push([t * 3.12, 0.04, sin(a) * w])
  }
  put('stone', tube(pts, t => 0.085 + 0.025 * sin(t * 25), {n: 6, closed: true}), {smooth: 45, ...FOAM_WHITE})
}
