// The kinds of wall bay, such as niche, shop window or green wall, and how they follow each other along a wall.
import {LANDS} from '../../core/lands.mjs'
import {mix, clamp, PI, tau, cos, sin, builder} from '../../core/prop-kit.mjs'
import {cornice, head, trim, crest, spandrel, post} from './mouldings.mjs'
import {rng, trimHidden, stamp, pal, frame, part} from './stamping.mjs'
import * as T from 'three'
import {goodsFor, goods} from '../wall-case-goods.mjs'
import {shelfRow, toy, TOYS, plant, PLANTS} from './toys-and-plants.mjs'
import {cup, leaf, crystal, gear, star8, star5, moon} from './ornaments.mjs'
import {picture} from './pictures.mjs'
import {scene, STORIES} from '../shop-window-scenes.mjs'
import {addMovingModel} from '../../core/place-model.mjs'

// ------------------------------------------------------------------ bay furniture shared by the wall kinds
const seedOf = c => Object.keys(LANDS).indexOf(c.k) * 13 + 3
const topOf = h => Math.min(h - 0.62, 3.45)

function base(b, c, W, h, back = c.body) {
  b.box(W, h - 0.04, 0.03, 0, (h - 0.04) / 2, -0.015, {c: [back, mix(back, c.deep, 0.25)]})
  b.box(W, 0.16, 0.36, 0, 0.08, -0.18, {c: c.deep})
  b.box(W, 0.2, 0.3, 0, 0.26, -0.15, {c: c.body})
  b.box(W, 0.045, 0.33, 0, 0.38, -0.165, {c: c.metal})
  cornice(b, c, W, h)
}

// Plain stretch of wall above an opening, when the wall is tall: a clerestory panel with a lamp.
function upper(b, c, W, h, y) {
  const room = h - 0.55 - y
  if (room < 0.5) return
  const hw = W / 2 - 0.3,
    {pts} = head(c, hw * 0.7, y + room - 0.08, y + 0.12)
  b.box(W - 0.24, 0.08, 0.16, 0, y + 0.06, -0.08, {c: c.frame, bevel: 0.02})
  trim(b, c, pts, y + 0.14, -0.06, 0.03, c.bronze)
  crest(b, c, 0, y + room * 0.42, -0.08, Math.min(0.24, room * 0.22))
}

// ------------------------------------------------------------------ the six wall kinds
// The back of a lit case: a warm pool behind the large piece, darker towards the rim. Mean light stays that of a plain ramp.
function glowBack(b, c, hw, sill, s, top, x, y) {
  const z = -0.042,
    X = [-hw, (x - hw) * 0.5, x, (x + hw) * 0.5, hw],
    Y = [sill, (sill + y) * 0.5, y, (y + s) * 0.5, s, top].sort((a, b) => a - b)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      const p = [X[i], Y[j], z],
        q = [X[i + 1], Y[j], z],
        r = [X[i + 1], Y[j + 1], z],
        t = [X[i], Y[j + 1], z]
      b.tri(p, r, t, p, q, r, {c: c.glow, glow: true})
    }
  const low = new T.Color(mix(c.dark, c.glow, 0.12)),
    mid = new T.Color(mix(c.dark, c.glow, 0.34)),
    high = new T.Color(mix(c.dark, c.glow, 0.62)),
    dark = new T.Color(c.dark),
    warm = new T.Color(c.glow),
    o = new T.Color()
  const ramp = v => (v < s ? o.copy(low).lerp(mid, (v - sill) / (s - sill)) : o.copy(mid).lerp(high, (v - s) / (top - s)))
  return g => {
    const P = g.glow.attributes.position.array,
      C = g.glow.attributes.color.array,
      at = []
    for (let i = 0; i < P.length; i += 3) if (Math.abs(-P[i + 2] - z) < 1e-4) at.push(i)
    const light = () => {
      let n = 0,
        m = 0
      for (let k = 0; k < at.length; k += 3) {
        const [i, j, q] = at.slice(k, k + 3),
          A = Math.abs((P[j] - P[i]) * (P[q + 1] - P[i + 1]) - (P[q] - P[i]) * (P[j + 1] - P[i + 1]))
        n += A
        for (const v of [i, j, q]) m += (A * (0.2126 * C[v] + 0.7152 * C[v + 1] + 0.0722 * C[v + 2])) / 3
      }
      return m / n
    }
    for (const i of at) {
      ramp(P[i + 1]).toArray(C, i)
    }
    const want = light()
    for (const i of at) {
      const d = Math.min(1, Math.hypot((P[i] - x) / (hw * 1.15), (P[i + 1] - y) / ((top - sill) * 0.72))),
        k = 1 - d * d * (3 - 2 * d)
      ramp(P[i + 1]).lerp(dark, 0.62 * (1 - k)).lerp(warm, 0.4 * k).toArray(C, i)
    }
    const f = want / light()
    for (const i of at) for (let k = 0; k < 3; k++) C[i + k] *= f
  }
}

function niche(b, c, W, h, v, _, n = v) {
  const R = rng(v * 31 + seedOf(c) + ((W * 10) | 0)),
    hw = W / 2 - 0.27,
    sill = 0.52,
    top = topOf(h),
    {s, pts} = head(c, hw, top, sill)
  const rows = (s + (top - s) * 0.35 - sill) / 3 < 0.42 ? 2 : 3,
    gap = (s + (top - s) * 0.35 - sill) / rows,
    own = goodsFor(c.k, n, rows)
  const tall = i => (own ? (i === own.row ? 1.2 : rows < 3 ? 0.8 : 0.9) : 1),
    at = i => {
      let y = sill + 0.03
      for (let k = 0; k < i; k++) y += gap * tall(k)
      return y
    } // the large piece has the tallest shelf
  base(b, c, W, h, c.deep)
  const paint = glowBack(b, c, hw, sill, s, top, own ? own.x * hw : 0, at(own ? own.row : 1) + gap * 0.5)
  spandrel(b, pts, W / 2 - 0.06, sill, Math.min(h - 0.3, top + 0.22), 0.24, -0.17, [c.body, c.frame])
  trim(b, c, pts, sill, -0.305, 0.04, c.metal)
  b.box(2 * hw + 0.14, 0.09, 0.34, 0, sill - 0.02, -0.17, {c: c.frame, bevel: 0.02})
  for (let i = 0; i < rows; i++) {
    const y = at(i)
    if (i) {
      b.box(2 * hw, 0.045, 0.22, 0, y, -0.145, {c: c.frame})
      b.box(2 * hw, 0.03, 0.02, 0, y, -0.258, {c: c.metal})
      b.box(2 * hw - 0.2, 0.02, 0.03, 0, y - 0.034, -0.22, {c: c.glow, glow: true})
    }
    if (own)
      goods(b, c.k, n, i, {
        hw: hw - 0.06,
        y: y + (i ? 0.022 : 0),
        rows,
        room: i === rows - 1 ? Math.min(gap * tall(i), top - 0.42 - y) : gap * tall(i) - (i ? 0.07 : 0.05),
        z: -0.15,
        c,
      })
    else shelfRow(b, R, -hw + 0.05, hw - 0.05, y + (i ? 0.022 : 0.03), -0.17, i === 1 ? 2 : 3, clamp(gap / 0.48, 0.95, 1.45))
  }
  const ly = top - 0.3
  b.box(0.014, top - ly, 0.014, 0, (top + ly) / 2, -0.15, {c: c.bronze})
  cup(b, c, 0, ly, -0.15, 0.1)
  if (v === 1) crest(b, c, 0, Math.min(h - 0.5, top + 0.07), -0.32, 0.13)
  upper(b, c, W, h, top + 0.26)
  return paint
}

function shop(b, c, W, h, v, story = false) {
  const R = rng(v * 17 + seedOf(c) + ((W * 10) | 0)),
    hw = W / 2 - 0.24,
    sill = 0.78,
    top = Math.min(h - 1.05, 2.85),
    {s, pts} = head(c, hw, top, sill + 0.6)
  base(b, c, W, h, c.deep)
  if (!story)
    b.box(2 * hw, top - sill, 0.012, 0, (sill + top) / 2, -0.036, {c: [mix(c.dark, c.glow, 0.08), mix(c.dark, c.glow, 0.5)], glow: true})
  spandrel(b, pts, W / 2 - 0.06, sill, top + 0.14, 0.26, -0.19, [c.body, c.frame])
  trim(b, c, pts, sill, -0.335, 0.045, c.metal)
  // deep sill on two brackets
  b.box(2 * hw + 0.3, 0.11, 0.42, 0, sill, -0.21, {c: c.frame, bevel: 0.03})
  b.box(2 * hw + 0.22, 0.03, 0.02, 0, sill - 0.075, -0.4, {c: c.metal})
  for (const k of [-1, 1])
    b.slab([[0, 0], [0, -0.26], [-0.09, 0]], 0.08, k * (hw - 0.12), sill - 0.05, -0.27, {c: c.bronze, ry: PI / 2})
  b.box(2 * hw - 0.36, 0.3, 0.03, 0, 0.57, -0.31, {c: c.mid, bevel: 0.008})
  crest(b, c, 0, 0.57, -0.34, 0.085)
  // the stage: a story from windows.mjs, or a stepped plinth holding one hero toy between two smaller sets
  if (!story) {
    b.cyl(0.34, 0.1, 0, sill + 0.1, -0.17, {c: c.seat, n: 10, s: [1, 1, 0.55]})
    b.cyl(0.23, 0.11, 0, sill + 0.2, -0.17, {c: c.metal, n: 10, s: [1, 1, 0.65]})
    toy(b, [0, 5, 4][v % 3], 0, sill + 0.26, -0.17, 2.2, TOYS[(v * 2) % 9], TOYS[(v * 2 + 4) % 9])
    for (const k of [-1, 1]) {
      b.box(hw * 0.5, 0.12 + (k > 0 ? 0.12 : 0), 0.2, k * hw * 0.66, sill + 0.11 + (k > 0 ? 0.06 : 0), -0.15, {c: c.seatd, bevel: 0.02})
      shelfRow(b, R, k * hw * 0.66 - hw * 0.28, k * hw * 0.66 + hw * 0.28, sill + 0.17 + (k > 0 ? 0.12 : 0), -0.15, 2, 1.35)
    }
  }
  // glazing: two thin glints, so the stage stays clear
  for (const [x, w] of [[-hw * 0.72, 0.11], [-hw * 0.5, 0.045]]) {
    const q = [[x, sill + 0.1, -0.29], [x + w, sill + 0.1, -0.29], [x + w + 0.3, s - 0.04, -0.29], [x + 0.3, s - 0.04, -0.29]]
    b.tri(q[0], q[1], q[2], {c: '#e6f6ff', glass: true})
    b.tri(q[0], q[2], q[3], {c: '#e6f6ff', glass: true})
  }
  if (!story) b.box(2 * hw, 0.035, 0.035, 0, s, -0.29, {c: c.metal})
  if (!story) for (const k of [-1, 1]) b.box(0.035, s - sill, 0.035, k * hw * 0.36, (s + sill) / 2, -0.29, {c: c.metal})
  // header board, blank for the sign system
  const hy = (top + 0.2 + h - 0.55) / 2,
    hh = Math.min(0.55, h - 0.6 - top - 0.16)
  if (hh > 0.2) {
    b.box(W - 0.5, hh, 0.1, 0, hy, -0.09, {c: c.metal, bevel: 0.02})
    b.box(W - 0.62, hh - 0.1, 0.04, 0, hy, -0.165, {c: c.deep})
    for (const k of [-1, 1]) b.ball(0.055, k * (W / 2 - 0.19), hy, -0.17, {c: c.pop, gem: true})
  }
}

function living(b, c, W, h, v) {
  const R = rng(v * 7 + 11),
    top = Math.min(h - 0.62, 3.3),
    y0 = 0.62,
    x0 = -W / 2 + 0.18,
    x1 = -x0
  base(b, c, W, h, c.deep)
  // trough
  b.box(W - 0.2, 0.26, 0.34, 0, 0.5, -0.22, {c: c.frame, bevel: 0.04})
  b.box(W - 0.26, 0.04, 0.28, 0, 0.645, -0.22, {c: '#2a1a22'})
  // felt wall with staggered planting pockets
  b.box(W - 0.28, top - y0, 0.06, 0, (y0 + top) / 2, -0.06, {c: mix(c.leaf, '#05060a', 0.55)})
  const cols = W > 2.7 ? 4 : 3,
    rows = 3,
    dx = (x1 - x0) / cols,
    dy = (top - y0 - 0.1) / rows
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = x0 + dx * (i + 0.5 + (j % 2 ? 0.2 : -0.2)) + (R() - 0.5) * 0.14,
        y = y0 + dy * (j + 0.5) + (R() - 0.5) * 0.14,
        pick = (R() * 5) | 0
      const col = [c.leaf, c.leaf2, mix(c.leaf, c.leaf2, 0.5), c.leaf2, mix(c.leaf2, '#ffffff', 0.18)][(R() * 5) | 0]
      b.at(x, y, 0, 0, () => plant(b, c, R, 0, 0, PLANTS[c.k][pick % 3], col), 1.45)
      if ((i * 3 + j * 2 + v) % 6 === 0) {
        const fx = x + (R() - 0.5) * 0.2,
          fy = y - 0.08
        for (let k = 0; k < 5; k++) leaf(b, fx, fy, -0.24, 0.11, (k * tau) / 5 + i, c.bloom, 0.24, 0.03)
        b.ball(0.035, fx, fy, -0.27, {c: c.glow, glow: true, detail: 0})
      }
    }
  for (let i = 0; i < 5; i++)
    b.ball(0.17 + R() * 0.1, x0 + (x1 - x0) * R(), y0 + 0.1 + (top - y0 - 0.3) * R(), -0.085, {
      c: mix(c.leaf, i % 2 ? c.leaf2 : '#05060a', 0.3),
      detail: 0,
      s: [1.35, 1, 0.4],
    })
  // drip rail with droplets
  b.cyl(0.04, W - 0.24, 0, top + 0.1, -0.3, {c: c.metal, rz: PI / 2, n: 6})
  for (const k of [-1, 1]) b.box(0.06, 0.06, 0.3, k * (W / 2 - 0.22), top + 0.1, -0.16, {c: c.bronze})
  for (let i = 0; i < 4; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / 4
    b.cyl(0.018, 0.05, x, top + 0.04, -0.3, {c: c.bronze, n: 5})
    b.ball(0.02, x, top - 0.08 - R() * 0.18, -0.3, {c: '#9fe8ff', glow: true, gem: true, s: [1, 1.9, 1]})
  }
  upper(b, c, W, h, top + 0.22)
}
const UP = new T.Vector3(0, 1, 0)
// Tilt for a cylinder lying from p to q (local x, y, back).
const along = (p, q) => {
  const e = new T.Euler().setFromQuaternion(
    new T.Quaternion().setFromUnitVectors(UP, new T.Vector3(q[0] - p[0], q[1] - p[1], p[2] - q[2]).normalize()),
    'YXZ',
  )
  return {rx: e.x, ry: e.y, rz: e.z}
}
const pipeRun = (b, pts, r, col, flange) => {
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1],
      q = pts[i],
      m = p.map((v, k) => (v + q[k]) / 2),
      turn = along(p, q),
      len = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])
    b.cyl(r, len, ...m, {c: col, n: 8, open: true, ...turn})
    b.cyl(r * 1.4, r * 0.8, ...m, {c: flange, n: 8, ...turn})
  }
  for (let i = 1; i < pts.length - 1; i++) b.ball(r * 1.18, ...pts[i], {c: col, detail: 0})
}
const lantern = (b, c, x, y, z, r = 0.1) => cup(b, c, x, y, z, r * 1.5, [c.bronze, c.metal])

function works(b, c, W, h, v) {
  const top = Math.min(h - 0.62, 3.3),
    x = W / 2 - 0.3
  base(b, c, W, h, c.body)
  b.box(W - 0.24, top - 0.42, 0.04, 0, (top + 0.42) / 2, -0.05, {c: [c.deep, mix(c.dark, c.mid, 0.55)]})
  for (const [px, py] of [[-x + 0.05, 0.55], [x - 0.05, 0.55], [-x + 0.05, top - 0.12], [x - 0.05, top - 0.12]])
    b.cyl(0.035, 0.04, px, py, -0.085, {c: c.bronze, rx: PI / 2, n: 6})
  switch (c.k) {
    case 'tide': // a bucket wheel lifting water between two copper risers
      b.ring(0.68, 0.045, 0, 1.65, -0.22, {c: c.metal, n: 20, m: 4})
      b.ring(0.34, 0.03, 0, 1.65, -0.22, {c: c.bronze, n: 14, m: 4})
      for (let i = 0; i < 10; i++) {
        const a = (i * tau) / 10 + v * 0.2
        b.box(0.03, 0.68, 0.03, 0.34 * cos(a), 1.65 + 0.34 * sin(a), -0.21, {c: c.bronze, rz: a - PI / 2})
        b.lathe([[0.0, 0], [0.08, 0.04], [0.1, 0.16]], 0.7 * cos(a), 1.56 + 0.7 * sin(a), -0.27, {c: c.seat, n: 6})
      }
      b.cyl(0.12, 0.2, 0, 1.65, -0.22, {c: c.pop, rx: PI / 2, n: 8})
      b.lathe([[0.3, 0], [0.42, 0.1], [0.46, 0.3], [0.4, 0.32]], 0, 0.4, -0.18, {c: c.frame, n: 8, s: [1.9, 1, 0.5]})
      b.box(1.55, 0.02, 0.34, 0, 0.68, -0.18, {c: '#39d8e6', glow: true})
      for (const k of [-1, 1])
        pipeRun(
          b,
          [[k * x, 0.45, -0.18], [k * x, top - 0.45, -0.18], [k * (x - 0.45), top - 0.1, -0.2], [k * 0.15, top - 0.1, -0.2]],
          0.055,
          c.metal,
          c.bronze,
        )
      break
    case 'star': // pneumatic post tubes with capsules
      for (const [y, k] of [[top - 0.4, 1], [1.35, -1]]) {
        b.cyl(0.17, W - 0.3, 0, y, -0.24, {c: '#bfe8ff', glass: true, rz: PI / 2, n: 10, open: true})
        for (const u of [-0.7, 0, 0.7]) {
          b.cyl(0.19, 0.08, u * x, y, -0.24, {c: c.metal, rz: PI / 2, n: 10})
          b.box(0.08, 0.1, 0.14, u * x, y - 0.2, -0.1, {c: c.bronze})
        }
        b.cyl(0.11, 0.34, k * x * 0.34, y, -0.24, {c: c.pop, rz: PI / 2, n: 8})
        for (const s of [-1, 1]) b.cyl(0.125, 0.06, k * x * 0.34 + s * 0.17, y, -0.24, {c: c.seatd, rz: PI / 2, n: 8})
      }
      pipeRun(b, [[x, top - 0.4, -0.22], [x, 1.35, -0.22]], 0.11, c.metal, c.bronze)
      b.box(0.7, 0.56, 0.2, -0.2, 2.05, -0.17, {c: c.seat, bevel: 0.05})
      for (let i = 0; i < 3; i++) {
        b.cyl(0.07, 0.04, -0.42 + i * 0.22, 2.15, -0.29, {c: '#fff1c4', rx: PI / 2, n: 8})
        b.box(0.015, 0.07, 0.01, -0.42 + i * 0.22, 2.17, -0.316, {c: c.deep, rz: i - 1})
      }
      b.box(0.5, 0.05, 0.06, -0.2, 1.92, -0.29, {c: c.metal})
      b.box(0.6, 0.45, 0.3, -0.2, 0.65, -0.2, {c: c.metal, bevel: 0.06})
      b.box(0.4, 0.06, 0.02, -0.2, 0.74, -0.36, {c: c.deep})
      break
    case 'pipe': {
      pipeRun(
        b,
        [[-x, 0.4, -0.26], [-x, 2.35, -0.26], [-0.15, 2.35, -0.26], [-0.15, top - 0.14, -0.26], [x + 0.2, top - 0.14, -0.26]],
        0.13,
        c.metal,
        c.bronze,
      )
      pipeRun(
        b,
        [[x, 0.4, -0.18], [x, 1.15, -0.18], [0.05, 1.15, -0.18], [0.05, 1.75, -0.18], [x + 0.2, 1.75, -0.18]],
        0.085,
        c.bronze,
        c.metal,
      )
      b.ring(0.27, 0.035, -x + 0.0, 1.35, -0.43, {c: c.pop, n: 14, m: 4})
      for (let i = 0; i < 3; i++) b.box(0.035, 0.52, 0.03, -x, 1.35, -0.43, {c: c.pop, rz: (i * PI) / 3 + v})
      b.cyl(0.06, 0.2, -x, 1.35, -0.36, {c: c.deep, rx: PI / 2, n: 6})
      b.cyl(0.2, 0.09, 0.42, 2.3, -0.12, {c: c.metal, rx: PI / 2, n: 10})
      b.cyl(0.16, 0.11, 0.42, 2.3, -0.12, {c: '#fff1c4', rx: PI / 2, n: 10})
      b.box(0.02, 0.14, 0.01, 0.45, 2.34, -0.19, {c: '#c0392b', rz: -0.7})
      lantern(b, c, 0.5, 1.42, -0.2, 0.09)
      for (let i = 0; i < 3; i++) b.ball(0.03 + i * 0.008, -0.15, 1.98 - i * 0.22, -0.3, {c: c.pop, glow: true, gem: true, s: [1, 1.7, 1]})
      break
    }
    case 'dig': {
      for (const k of [-1, 1]) b.box(0.16, top - 0.4, 0.18, k * x, (top + 0.4) / 2, -0.17, {c: '#a3653a', bevel: 0.03})
      b.box(2 * x + 0.3, 0.2, 0.24, 0, top - 0.16, -0.19, {c: '#a3653a', bevel: 0.04})
      for (const k of [-1, 1]) b.box(0.13, 0.9, 0.14, k * (x - 0.3), top - 0.52, -0.17, {c: '#6d4226', rz: k * 0.75})
      // ore tub on rails, heaped with crystal
      b.box(2 * x, 0.05, 0.07, 0, 0.44, -0.3, {c: c.metal})
      b.slab([[-0.55, 0.5], [0.55, 0.5], [0.44, 0], [-0.44, 0]], 0.3, 0.1, 0.62, -0.22, {c: '#6d4226', bevel: 0.02})
      for (const u of [-0.4, 0.4]) {
        b.box(0.06, 0.52, 0.34, 0.1 + u, 0.86, -0.22, {c: c.bronze, rz: -u * 0.22})
        b.cyl(0.13, 0.34, 0.1 + u * 0.82, 0.55, -0.22, {c: c.deep, rx: PI / 2, n: 8})
      }
      const R = rng(v + 2)
      for (let i = 0; i < 9; i++)
        crystal(
          b,
          -0.3 + i * 0.1,
          1.08,
          -0.22 + (i % 2) * 0.06,
          0.06 + R() * 0.035,
          0.2 + R() * 0.26,
          [c.light, c.pop, c.mid][i % 3],
          (R() - 0.5) * 1.1,
        )
      lantern(b, c, -0.55, 2.25, -0.22, 0.11)
      b.box(0.015, top - 2.5, 0.015, -0.55, (top + 2.35) / 2, -0.22, {c: c.deep})
      for (const [u, y, k] of [[0.45, 1.9, 1], [0.6, 2.3, 0.7], [-0.1, 2.0, 0.55]])
        for (const a of [-0.7, 0, 0.65]) crystal(b, u, y, -0.11, 0.07 * k, 0.34 * k, a ? c.mid : c.light, a)
      break
    }
    case 'yard': {
      for (const y of [1.0, 2.0]) {
        b.box(W - 0.3, 0.06, 0.12, 0, y, -0.2, {c: c.metal})
        for (let i = 0; i < 5; i++) b.box(0.1, 0.22, 0.06, -x + (i * x) / 2, y - 0.04, -0.1, {c: '#6d4226'})
      }
      for (const [u, y, r] of [[-x * 0.5, 1.35, 0.3], [x * 0.35, 2.33, 0.28]]) {
        b.ring(r, 0.06, u, y, -0.24, {c: c.frame, n: 14, m: 5})
        b.ring(r * 0.8, 0.025, u, y, -0.24, {c: c.metal, n: 14, m: 4})
        for (let i = 0; i < 4; i++) b.box(0.05, r * 1.7, 0.05, u, y, -0.24, {c: c.metal, rz: (i * PI) / 4})
        b.cyl(0.08, 0.14, u, y, -0.27, {c: c.seat, rx: PI / 2, n: 8})
      }
      b.box(0.66, 0.08, 0.05, 0, 1.72, -0.3, {c: c.bronze, rz: 0.82})
      for (const k of [-1, 1]) {
        b.cyl(0.085, 0.24, x * 0.62 + k * 0.18, 0.62, -0.24, {c: c.metal, rx: PI / 2, n: 8})
        b.cyl(0.14, 0.07, x * 0.62 + k * 0.18, 0.62, -0.38, {c: c.seat, rx: PI / 2, n: 10})
      }
      b.box(0.62, 0.24, 0.2, x * 0.62, 0.62, -0.14, {c: c.seatd, bevel: 0.03})
      for (let i = 0; i < 7; i++) {
        const u = -x + (i * x) / 3
        b.tri([u - 0.13, top - 0.14, -0.11], [u, top - 0.46, -0.11], [u + 0.13, top - 0.14, -0.11], {c: i % 2 ? '#e9d3a6' : c.pop})
      }
      b.box(W - 0.3, 0.02, 0.02, 0, top - 0.13, -0.11, {c: c.deep})
      break
    }
    case 'market': {
      // rope hoist with baskets of fruit
      b.cyl(0.04, W - 0.3, 0, top - 0.14, -0.22, {c: c.bronze, rz: PI / 2, n: 6})
      for (const [u, y] of [[-x * 0.55, 1.85], [x * 0.05, 1.05], [x * 0.65, 1.5]]) {
        b.ring(0.13, 0.03, u, top - 0.14, -0.22, {c: c.metal, n: 10, m: 4})
        b.box(0.018, top - 0.14 - y - 0.34, 0.018, u, (top - 0.14 + y + 0.34) / 2, -0.22, {c: '#e9d3a6'})
        for (const k of [-1, 1]) b.box(0.014, 0.46, 0.014, u + k * 0.13, y + 0.14, -0.22, {c: '#e9d3a6', rz: k * 0.55})
        b.lathe([[0.1, 0], [0.22, 0.05], [0.29, 0.2], [0.3, 0.24], [0.25, 0.24]], u, y - 0.3, -0.22, {c: c.metal, n: 8, s: [1, 1, 0.75]})
        for (let i = 0; i < 5; i++)
          b.ball(0.09, u - 0.16 + i * 0.08, y - 0.02 + (i % 2) * 0.07, -0.24 + (i % 3) * 0.03, {
            c: [c.pop, '#ffb845', '#ff7583', '#86c95d'][i % 4],
            detail: 0,
          })
      }
      break
    }
    case 'clock': {
      gear(b, -x * 0.38, 1.3, -0.2, 0.6, 12, 0.08, c.metal, c.deep, 0.09)
      gear(b, x * 0.45, 2.02, -0.15, 0.42, 10, 0.07, c.bronze, c.deep, 0.08)
      gear(b, x * 0.6, 1.0, -0.24, 0.26, 8, 0.05, c.metal, c.bronze, 0.07)
      b.box(0.04, 1.0, 0.02, 0.0, top - 0.62, -0.3, {c: c.metal, rz: 0.25})
      b.cyl(0.14, 0.05, -0.13, top - 1.12, -0.3, {c: c.glow, glow: true, rx: PI / 2, n: 10})
      break
    }
    case 'collect': {
      // the archive's drawers and a turned winding wheel
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 3; i++) {
          const u = -x + 0.22 + i * 0.38,
            y = 0.68 + j * 0.4
          b.box(0.34, 0.35, 0.16, u, y, -0.12, {c: (i + j + v) % 4 ? '#62412f' : '#7a4f34', bevel: 0.02})
          b.ball(0.028, u, y - 0.04, -0.23, {c: c.metal, detail: 0})
          b.box(0.12, 0.05, 0.01, u, y + 0.08, -0.21, {c: '#e9d3a6'})
        }
      b.ring(0.42, 0.045, x * 0.5, 1.8, -0.24, {c: c.metal, n: 16, m: 5})
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        b.cyl(0.022, 0.42, x * 0.5 + 0.21 * cos(a), 1.8 + 0.21 * sin(a), -0.22, {c: c.bronze, rz: a - PI / 2, n: 5})
        b.ball(0.055, x * 0.5 + 0.47 * cos(a), 1.8 + 0.47 * sin(a), -0.24, {c: c.metal, detail: 0})
      }
      pipeRun(b, [[x * 0.5, 2.3, -0.14], [x * 0.5, top - 0.2, -0.14], [-x, top - 0.2, -0.14]], 0.03, c.metal, c.bronze)
      for (const u of [-0.6, -0.1]) toy(b, ((v + u * 10) | 0) % 2 ? 3 : 5, u, 2.2, -0.16, 1.1, TOYS[(v + 3) % 9], c.seat)
      b.box(1.2, 0.05, 0.24, -0.4, 2.18, -0.14, {c: '#62412f'})
      break
    }
    case 'midway': {
      b.cyl(0.55, 0.3, -x * 0.35, 1.3, -0.2, {c: c.seat, rx: PI / 2, n: 12})
      for (const r of [0.55, 0.4]) b.ring(r, 0.04, -x * 0.35, 1.3, -0.36, {c: c.metal, n: 16, m: 4})
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        b.ball(0.045, -x * 0.35 + 0.47 * cos(a), 1.3 + 0.47 * sin(a), -0.38, {c: i % 2 ? c.glow : c.pop, glow: true, detail: 0})
      }
      b.slab(star8(0.24, 0.09), 0.05, -x * 0.35, 1.3, -0.38, {c: '#e9d3a6'})
      for (let i = 0; i < 4; i++) {
        const u = 0.2 + i * 0.2
        b.cyl(0.07, top - 1.1 - i * 0.22, u, (top + 0.5 - i * 0.22) / 2, -0.16, {c: i % 2 ? c.metal : c.seatd, n: 8})
        b.ball(0.095, u, top - 0.54 - i * 0.22, -0.16, {c: i % 2 ? c.pop : c.glow, glow: true, detail: 0})
      }
      b.box(0.9, 0.34, 0.22, 0.5, 0.68, -0.18, {c: c.bronze, bevel: 0.04})
      b.bar([[-x, 2.45, -0.2], [-0.4, 2.0, -0.3], [0.1, 2.3, -0.3], [0.5, 0.85, -0.3]], 0.03, {c: c.deep, n: 5, seg: 14})
      break
    }
    case 'paper': {
      // print rollers feeding a long sheet
      for (const [y, col] of [[top - 0.3, '#f3e2bd'], [1.05, '#e8482f']]) {
        b.cyl(0.22, 2 * x - 0.2, 0, y, -0.23, {c: col, rz: PI / 2, n: 10})
        for (const k of [-1, 1]) {
          b.cyl(0.27, 0.07, k * (x - 0.08), y, -0.23, {c: c.bronze, rz: PI / 2, n: 10})
          b.cyl(0.07, 0.1, k * (x + 0.02), y, -0.23, {c: c.metal, rz: PI / 2, n: 6})
          b.box(0.09, 0.3, 0.3, k * x, y - 0.2, -0.15, {c: c.deep})
        }
      }
      b.box(W - 1, top - 1.6, 0.02, 0, (top + 0.6) / 2, -0.3, {c: '#f3e2bd'})
      for (const [u, y, r] of [[-0.45, 1.85, 0.2], [0.2, 1.6, 0.15], [0.45, 2.2, 0.13]])
        b.slab(star5(r, r * 0.45), 0.02, u, y, -0.325, {c: '#e8482f'})
      for (const y of [1.45, 2.45])
        b.bar(
          [[-0.6, y, -0.32], [-0.2, y + 0.14, -0.32], [0.2, y - 0.06, -0.32], [0.62, y + 0.1, -0.32]],
          0.025,
          {c: '#2f8a8a', n: 4, seg: 10},
        )
      break
    }
    case 'cloud': {
      // puff bellows and soft ducts
      for (let i = 0; i < 5; i++)
        b.box(1.0 - (i % 2) * 0.22, 0.13, 0.3, -x * 0.3, 0.62 + i * 0.13, -0.2, {c: i % 2 ? c.bronze : '#c9808f', bevel: 0.04})
      b.box(1.06, 0.09, 0.34, -x * 0.3, 1.3, -0.21, {c: c.metal, bevel: 0.02})
      b.box(0.07, 0.5, 0.07, -x * 0.3, 1.55, -0.21, {c: c.metal})
      b.ring(0.16, 0.035, -x * 0.3, 1.9, -0.21, {c: c.metal, n: 12, m: 4})
      pipeRun(b, [[x * 0.2, 0.75, -0.2], [x * 0.75, 0.75, -0.2], [x * 0.75, 2.1, -0.2], [x * 0.1, 2.1, -0.2]], 0.11, c.frame, c.metal)
      for (const [u, y, r] of [[-0.1, 2.18, 0.24], [-0.34, 2.28, 0.3], [-0.62, 2.18, 0.22], [-0.4, 2.5, 0.2]])
        b.ball(r, u, y, -0.2, {c: '#f2dfd0', detail: 1, s: [1, 0.8, 0.55]})
      b.slab(moon(0.2), 0.07, 0.55, 2.55, -0.14, {c: c.glow, glow: true, rz: -0.3})
      break
    }
    case 'orchard': {
      // seed drying: trellis, pods, watering copper
      for (let i = 0; i < 4; i++) b.box(0.04, top - 0.5, 0.04, -x + 0.1 + (i * (2 * x - 0.2)) / 3, (top + 0.5) / 2, -0.1, {c: '#9a6a48'})
      for (const y of [1.2, 1.9, 2.6]) if (y < top) b.box(2 * x, 0.05, 0.06, 0, y, -0.13, {c: '#9a6a48'})
      const R = rng(v + 4)
      for (const [u, y] of [[-0.7, 2.55], [-0.25, 1.85], [0.3, 2.55], [0.72, 1.85], [0.05, 1.2]]) {
        const yy = Math.min(y, top - 0.2)
        b.box(0.012, 0.2, 0.012, u, yy - 0.1, -0.2, {c: '#e9d3a6'})
        b.lathe([[0, 0], [0.1, 0.09], [0.13, 0.2], [0.07, 0.34], [0, 0.4]], u, yy - 0.58, -0.2, {c: [c.bloom, '#ffcf7a'], n: 6})
        for (const k of [-1, 1]) leaf(b, u, yy - 0.19, -0.23, 0.18, k * 1.7, c.leaf2, 0.2)
      }
      for (const u of [-0.5, 0.45]) {
        b.lathe([[0.12, 0], [0.2, 0.06], [0.24, 0.3], [0.2, 0.38], [0.23, 0.42]], u, 0.42, -0.2, {c: c.bronze, n: 8})
        for (let k = 0; k < 5; k++) leaf(b, u, 0.82, -0.2 - (k % 2) * 0.04, 0.3 + R() * 0.15, (k - 2) * 0.5, k % 2 ? c.leaf : c.leaf2, 0.15)
      }
      break
    }
    case 'crew': {
      // pegboard of bright tools
      b.box(2 * x, top - 0.9, 0.05, 0, (top + 0.5) / 2, -0.09, {c: c.light, bevel: 0.01})
      b.box(0.09, 0.7, 0.06, -0.7, 1.9, -0.15, {c: c.metal, bevel: 0.015})
      b.ring(0.13, 0.05, -0.7, 2.34, -0.15, {c: c.metal, arc: tau * 0.75, rz: -PI / 4, n: 10, m: 5})
      b.box(0.07, 0.6, 0.06, -0.3, 1.82, -0.15, {c: '#62412f'})
      b.box(0.36, 0.17, 0.11, -0.3, 2.17, -0.17, {c: c.body, bevel: 0.03})
      b.ring(0.24, 0.055, 0.25, 2.0, -0.17, {c: '#ffd54a', n: 14, m: 5})
      b.ring(0.17, 0.04, 0.25, 1.98, -0.2, {c: '#ffd54a', n: 12, m: 4})
      b.box(0.22, 0.34, 0.2, 0.72, 2.1, -0.19, {c: '#4cb6b0', bevel: 0.06})
      b.cyl(0.05, 0.3, 0.72, 1.78, -0.19, {c: c.body, n: 6})
      for (let i = 0; i < 3; i++) {
        const u = -0.6 + i * 0.6
        b.box(0.5, 0.34, 0.3, u, 0.62, -0.2, {c: [c.metal, '#4cb6b0', '#ffd54a'][i], bevel: 0.07})
        b.box(0.2, 0.05, 0.03, u, 0.68, -0.36, {c: c.deep})
      }
      b.box(2 * x, 0.06, 0.28, 0, 1.15, -0.18, {c: c.body, bevel: 0.02})
      break
    }
    default: {
      // bracketed services with coloured bands
      for (const [y, r, col] of [[top - 0.25, 0.14, c.light], [1.75, 0.09, '#ffb845'], [1.4, 0.06, '#4cb6b0']]) {
        b.cyl(r, W - 0.24, 0, y, -0.24, {c: col, rz: PI / 2, n: 8})
        for (const k of [-1, 1]) {
          b.cyl(r * 1.2, 0.1, k * 0.5, y, -0.24, {c: c.deep, rz: PI / 2, n: 8})
          b.box(0.07, 0.07, 0.2, k * x, y - r - 0.02, -0.15, {c: c.bronze})
        }
      }
      b.box(0.8, 0.75, 0.24, -x * 0.35, 0.85, -0.17, {c: c.frame, bevel: 0.05})
      for (let i = 0; i < 4; i++) b.box(0.56, 0.045, 0.02, -x * 0.35, 0.65 + i * 0.11, -0.3, {c: c.deep})
      b.ball(0.05, -x * 0.35 + 0.26, 1.14, -0.3, {c: '#ff7583', glow: true, detail: 0})
      pipeRun(b, [[x * 0.55, 0.42, -0.18], [x * 0.55, top - 0.5, -0.18], [x * 0.1, top - 0.5, -0.18]], 0.08, c.frame, c.deep)
    }
  }
  upper(b, c, W, h, top + 0.14)
}

function relief(b, c, W, h, v) {
  const top = Math.min(h - 0.62, 3.4),
    hw = W / 2 - 0.25,
    y0 = 0.72,
    {s, pts} = head(c, hw, top, y0)
  base(b, c, W, h, c.body)
  b.box(2 * hw, top - y0, 0.02, 0, (y0 + top) / 2, -0.045, {c: [mix(c.deep, c.mid, 0.2), mix(c.deep, c.mid, 0.55)]})
  picture(b, c, 2 * hw - 0.14, y0 + 0.08, s + (top - s) * 0.45)
  spandrel(b, pts, W / 2 - 0.06, y0, Math.min(h - 0.3, top + 0.18), 0.2, -0.15, [c.body, c.frame])
  trim(b, c, pts, y0, -0.265, 0.048, c.metal)
  b.box(2 * hw + 0.18, 0.13, 0.36, 0, y0 - 0.04, -0.18, {c: c.frame, bevel: 0.035})
  b.box(hw * 1.2, 0.14, 0.03, 0, y0 - 0.22, -0.305, {c: c.metal, bevel: 0.01})
  // two picture lights on stalks
  for (const k of [-1, 1]) {
    const x = k * hw * 0.55
    b.bar([[x, y0, -0.3], [x, y0 + 0.02, -0.42], [x, y0 + 0.1, -0.42]], 0.014, {c: c.bronze, n: 4, smooth: false})
    b.cyl(0.05, 0.07, x, y0 + 0.12, -0.4, {c: c.bronze, r2: 0.03, n: 6, rx: 0.6})
    b.ball(0.03, x, y0 + 0.16, -0.385, {c: c.glow, glow: true, detail: 0})
  }
  upper(b, c, W, h, top + 0.22)
}

// The lamp stands behind its shield and washes the wall: a warm round of paint light, never the bulb.
function sconce(b, c, y) {
  const z = -0.25,
    Y = y + 0.2,
    on = PI / 2,
    lamp = (r0, r, k) =>
      b.lathe([[r0, 0], [r, 0]], 0, Y, -0.144, {c: mix(c.mid, c.glow, k), glow: true, rx: -on, n: 8})
  lamp(0.2, 0.32, 0.1)
  lamp(0, 0.2, 0.3)
  b.bar([[0, y - 0.02, -0.12], [0, y - 0.05, -0.2], [0, y + 0.06, z]], 0.022, {c: c.bronze, n: 5})
  switch (c.k) {
    case 'tide':
    case 'orchard':
      for (let k = -2; k <= 2; k++)
        leaf(b, 0, y + 0.02, z - 0.04 + Math.abs(k) * 0.025, 0.34, k * 0.42, c.k === 'tide' ? c.metal : c.leaf2, 0.2)
      b.ball(0.05, 0, y + 0.02, z - 0.05, {c: c.k === 'tide' ? c.pop : c.bloom, gem: true})
      break
    case 'star':
      b.slab(star8(0.26, 0.15), 0.03, 0, Y, z, {c: c.metal})
      b.slab(star8(0.14, 0.07), 0.03, 0, Y, z - 0.03, {c: c.seat})
      break
    case 'paper':
      b.slab(
        [[0, -0.16], [0.24, 0.06], [0.2, 0.15], [0.1, 0.11], [0, 0.2], [-0.1, 0.11], [-0.2, 0.15], [-0.24, 0.06]],
        0.02,
        0,
        Y,
        z,
        {c: c.light},
      )
      for (const k of [-0.6, 0, 0.6]) b.box(0.012, 0.3, 0.02, 0.11 * k, Y, z - 0.02, {c: '#e8482f', rz: -k * 0.6})
      break
    case 'clock':
      gear(b, 0, Y, z, 0.21, 9, 0.05, c.metal, c.deep, 0.04)
      break
    case 'cloud':
      b.ball(0.17, 0, Y, z, {c: [c.frame, c.light], s: [1, 0.85, 0.4]})
      for (const k of [-1, 1]) b.ball(0.11, k * 0.16, Y - 0.06, z, {c: [c.frame, c.light], s: [1, 0.85, 0.5]})
      break
    case 'dig':
    case 'pipe':
    case 'yard':
      b.lathe([[0.15, -0.13], [0.1, 0.12], [0.06, 0.15]], 0, Y, z + 0.02, {c: [c.bronze, c.metal], n: 6})
      b.box(0.26, 0.03, 0.05, 0, Y + 0.02, z - 0.1, {c: c.k === 'dig' ? '#6d4226' : c.seat})
      break // an upturned bucket
    default:
      b.lathe([[0.03, -0.17], [0.13, -0.08], [0.16, 0.05], [0.13, 0.14]], 0, Y, z + 0.02, {c: [c.seatd, c.seat], n: 8})
      b.lathe([[0.17, 0.03], [0.17, 0.07]], 0, Y, z + 0.02, {c: c.metal, n: 8})
      b.ball(0.04, 0, Y - 0.19, z + 0.02, {c: c.metal, gem: true})
  }
}

function plain(b, c, W, h, v) {
  base(b, c, W, h, c.body)
  const pw = W - 0.56,
    y0 = 0.6,
    y1 = Math.min(h - 0.72, 2.9)
  // kick plate
  b.box(pw, 0.09, 0.04, 0, 0.27, -0.315, {c: c.bronze})
  for (const k of [-1, 1]) b.ball(0.025, k * (pw / 2 - 0.08), 0.27, -0.34, {c: c.metal, detail: 0})
  // framed panel with chamfered corners, inner field, dado rail
  const oct = (w, y, yy, k) => [
    [-w / 2 + k, y],
    [w / 2 - k, y],
    [w / 2, y + k],
    [w / 2, yy - k],
    [w / 2 - k, yy],
    [-w / 2 + k, yy],
    [-w / 2, yy - k],
    [-w / 2, y + k],
  ]
  b.slab(oct(pw, y0, y1, 0.16), 0.07, 0, 0, -0.065, {c: c.frame, bevel: 0.014})
  b.slab(oct(pw - 0.24, y0 + 0.12, y1 - 0.12, 0.14), 0.03, 0, 0, -0.12, {c: c.mid})
  b.box(W, 0.09, 0.14, 0, 1.05, -0.07, {c: c.metal, bevel: 0.022})
  if (v % 2 === 0) sconce(b, c, Math.min(1.85, y1 - 0.6))
  else crest(b, c, 0, (1.1 + y1) / 2, -0.16, 0.17)
  upper(b, c, W, h, y1 + 0.06)
}
// Only the plinth, the wall and the cornice: gallery.mjs hangs the rest.
const gallery = (b, c, W, h) => base(b, c, W, h, c.deep)
const KINDS = {niche, shop, works, living, relief, plain, gallery}
// No story here: the hall between Sky Gate and the Spring gets the portrait gallery, and a kitchen wall hides the wall of the freight cabin on the Loop.
const BARE = (land, a, b) =>
  (a[1] === 72.6 && b[1] === 80) || (a[1] === 76.1 && b[1] === 71.5) || (land === 'market' && a[0] === -31.8 && a[1] === 13)
const seen = {}
// One window of the shops: its story is built to the real width, so nothing in it is stretched. One story of a land has a moving piece, the first time it is told.
const windows = {tris: 0, most: 0, list: []}

function story(c, pile, level, F, u, bw, nom, y, H) {
  const n = (seen[c.k] = (seen[c.k] ?? -1) + 1),
    hw = ((nom / 2 - 0.24) * bw) / nom,
    top = Math.min(H - 1.05, 2.85),
    [x, z] = F.at(u),
    b = builder()
  const move = (X, Y, Z, build, step) => {
    const [px, pz] = F.at(u + X, -Z)
    windows.tris += addMovingModel('window of ' + c.k, 'walls' + level, [px, y + Y, pz], build, (o, t) => {
      o.rotation.set(0, F.ang, 0, 'YXZ')
      o.position.y = y + Y
      step(o, t)
    }).children.reduce((s, q) => s + q.geometry.attributes.position.count / 3, 0)
  }
  scene(b, c.k, n, {hw, y0: 0.835, top, move})
  const g = trimHidden(b.done(false)),
    k = stamp(g, pile, x, y, z, F.ang)
  windows.tris += k
  windows.most = Math.max(windows.most, k)
  windows.list.push([c.k, n, k])
  return k
}
const cases = {}

export function wall({land, level = '0', y = 0, h = 4.2, a, b, kind = 'plain'}) {
  const c = pal(land),
    F = frame(a, b),
    pile = c.k + '|' + level,
    H = Math.round(h * 10) / 10,
    fn = KINDS[kind] || plain
  if (F.L < 0.4) return 0
  const n = Math.max(1, clamp(Math.round(F.L / 2.7), Math.ceil(F.L / 3.2 - 1e-6), Math.max(1, Math.floor(F.L / 2.2 + 1e-6))))
  const bw = F.L / n,
    nom = bw < 2.7 ? 2.45 : 2.95
  let tris = 0
  for (let i = 0; i < n; i++) {
    const v = kind === 'plain' ? i % 2 : i % 3,
      [x, z] = F.at(bw * (i + 0.5)),
      told = kind === 'shop' && STORIES[c.k] && !BARE(land, a, b)
    if (told) tris += story(c, pile, level, F, bw * (i + 0.5), bw, nom, y, H)
    const k = kind === 'niche' ? (cases[c.k] = (cases[c.k] ?? -1) + 1) % 12 : v
    tris += stamp(
      part(`w|${c.k}|${kind}|${H}|${nom}|${told ? 'story' : v + '.' + k}`, g => fn(g, c, nom, H, v, told, k)),
      pile,
      x,
      y,
      z,
      F.ang,
      bw / nom,
    )
  }
  const P = part(`p|${c.k}|${H}`, g => post(g, c, H))
  for (let i = 0; i <= n; i++) {
    const u = i === 0 ? 0.17 : i === n ? F.L - 0.17 : bw * i,
      [x, z] = F.at(u)
    tris += stamp(P, pile, x, y, z, F.ang)
  }
  return tris
}
