// The back of house: warehouse, moving goods, dock, orders and crew life. One design each, in the crew colours.
// Front looks south, origin on the floor at the centre, except mirror_crew, whose origin is its ceiling mount.
// Wall-hung things sit within their own depth, back at +z. Panels for words are left empty; their rectangles are exported
// as {x,y,w,h,z} in the model's own space, the way MAP_PANEL is.
import {define, place, mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'
import {chamferBox, box, quad} from '../core/solid-shapes.mjs'

const CR = LANDS.crew,
  UN = LANDS.under
const DARK = '#1c1826',
  STEEL = '#b7bfc7',
  STEEL2 = '#77818e',
  WHITE = '#f7f5ee',
  IVORY = '#e9e1d0',
  RED = '#d2363c',
  RED2 = '#8f1f2b',
  GREEN = '#2f9d5d'
const ORANGE = CR.seat[0],
  ORANGE2 = CR.seat[1],
  BLUE = CR.metal[1],
  NAVY = CR.wall[0],
  MIDBLUE = CR.wall[1],
  PALE = CR.wall[2],
  GLOW = CR.glow,
  POP = CR.pop
const YELLOW = UN.floor[3],
  AMBER = UN.metal[0],
  TEAL = UN.seat[0],
  TEAL2 = UN.seat[1],
  SLATE = UN.floor[0],
  SLATE2 = UN.floor[2],
  PINK = UN.pop,
  VIOLET = UN.leaf[2]
const CARD = '#c79a66',
  CARD2 = '#a87c4e',
  TAPE = '#e8d3a6',
  WOOD = '#c4935c',
  WOOD2 = '#8a6440',
  LEAF = CR.leaf,
  BLANK = '#eef2ea'
const GO = '#7dff9a',
  WAIT = '#ffd24a',
  STOP = '#ff6a5c',
  CYAN = '#7ef3ff',
  FROST = '#cdd6ff'

// ---------- small builders (park coordinates)
// Chamfered box, 44 triangles; anything 8 cm thin stays a plain 12-triangle box because the chamfer cannot be seen.

const rod = (b, a, d, r, c, n = 4) => b.bar([a, d], r, {c, n, smooth: false, seg: 1})
const run = (b, pts, r, c, n = 4) => b.bar(pts, r, {c, n, smooth: false})
const disc = (b, r, t, x, y, z, c, o = {}) => b.cyl(r, t, x, y, z, {c, rx: PI / 2, n: o.n || 10, ...o})

const both = (b, p, q, r, s, c, o = {}) => {
  quad(b, p, q, r, s, c, o)
  quad(b, p, s, r, q, c, o)
}
// flat plate facing south (2 triangles) and north
const face = (b, w, h, x, y, z, c, o = {}) =>
  quad(b, [x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], c, o)
const rear = (b, w, h, x, y, z, c, o = {}) =>
  quad(b, [x + w / 2, y - h / 2, z], [x - w / 2, y - h / 2, z], [x - w / 2, y + h / 2, z], [x + w / 2, y + h / 2, z], c, o)
// flat plate facing up
const top = (b, w, d, x, y, z, c, o = {}) =>
  quad(b, [x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2], c, o)
const lamp = (b, r, x, y, z, c) => b.ball(r, x, y, z, {c, glow: true, gem: true})
// hover pod: a rubber skirt with a glowing ring under it; the body stands at y .2
const pod = (b, x, z, r = 0.14) => {
  b.lathe([[r * 0.6, 0.06], [r, 0.09], [r * 0.8, 0.15], [r * 0.3, 0.2]], x, 0, z, {c: DARK, n: 8})
  b.cyl(r * 0.62, 0.012, x, 0.055, z, {c: CYAN, glow: true, n: 8})
}
const wheel = (b, x, z, r = 0.05, w = 0.04) => b.cyl(r, w, x, r, z, {c: DARK, rz: PI / 2, n: 8})
// rubber foot under a leg
const foot = (b, x, z, s = 0.1, c = DARK) => chamferBox(b, s, 0.06, s, x, 0.03, z, c, {top: [0.7, 0.7]})

function tub(b, x, y, z, w0, d0, w1, d1, h, c, inner, rim, t = 0.022) {
  const R = (w, d, yy) => [[x - w / 2, yy, z - d / 2], [x + w / 2, yy, z - d / 2], [x + w / 2, yy, z + d / 2], [x - w / 2, yy, z + d / 2]]
  const o0 = R(w0, d0, y),
    o1 = R(w1, d1, y + h),
    i0 = R(w0 - 2 * t, d0 - 2 * t, y + t),
    i1 = R(w1 - 2 * t, d1 - 2 * t, y + h)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    quad(b, o0[i], o0[j], o1[j], o1[i], c)
    quad(b, i0[j], i0[i], i1[i], i1[j], inner)
    quad(b, o1[i], o1[j], i1[j], i1[i], rim)
  }
  quad(b, i0[0], i0[1], i0[2], i0[3], inner)
}

// parcel standing on y: 12 + tape and label
function carton(b, w, h, d, x, y, z, c = CARD, o = {}) {
  box(b, w, h, d, x, y + h / 2, z, c, {ry: o.ry})
  if (o.plain) return
  const f = z - d / 2 - 0.004
  face(b, w * 0.14, h * 0.3, x, y + h * 0.85, f, TAPE)
  top(b, w * 0.14, d, x, y + h + 0.003, z, TAPE)
  if (o.label !== false) face(b, w * 0.3, h * 0.22, x - w * 0.2, y + h * 0.35, f, WHITE)
}

// Three alien soft toys chosen by k: 0 three-legged button-eyed blob, 1 long one with curled tail, 2 round one with fan crest.
// Faces south (-z), stands on y, <= 90 triangles each.
function toy(b, x, y, z, r, c, k = 0, n = 6) {
  const kind = ((k % 3) + 3) % 3,
    dk = mix(c, DARK, 0.24),
    lt = mix(c, WHITE, 0.26),
    belly = mix(c, WHITE, 0.56),
    accent = mix(c, POP, 0.52)
  const eye = (ex, ey, ez, er) => {
    b.tri([ex - er, ey, ez], [ex + er, ey, ez], [ex, ey + er, ez], {c: WHITE})
    b.tri([ex - er, ey, ez], [ex, ey - er, ez], [ex + er, ey, ez], {c: WHITE})
    const pr = er * 0.52,
      pz = ez - 0.004
    b.tri([ex - pr, ey, pz], [ex + pr, ey, pz], [ex, ey + pr, pz], {c: DARK})
    b.tri([ex - pr, ey, pz], [ex, ey - pr, pz], [ex + pr, ey, pz], {c: DARK})
  }
  if (kind === 0) {
    // 0: Three-legged button-eyed blob (closed underside, 3 stubby legs, oversized button eyes)
    b.lathe(
      [[0.001, r * 0.22], [r * 0.62, r * 0.3], [r * 1.0, r * 0.68], [r * 0.86, r * 1.2], [r * 0.4, r * 1.54], [0.001, r * 1.62]],
      x,
      y,
      z,
      {c: [dk, lt], n: Math.min(n, 5)},
    )
    for (const [lx, lz] of [[-r * 0.52, -r * 0.34], [r * 0.52, -r * 0.34], [0, r * 0.54]])
      b.cyl(r * 0.23, r * 0.36, x + lx, y + r * 0.18, z + lz, {c: dk, r2: r * 0.17, n: 4, open: true})
    for (const s of [-1, 1]) eye(x + s * r * 0.38, y + r * 1.04, z - r * 0.94, r * 0.3)
    face(b, r * 0.54, r * 0.28, x, y + r * 0.56, z - r * 0.92, belly)
  } else if (kind === 1) {
    // 1: Long plush with an upturned curled tail
    b.lathe(
      [[r * 0.45, 0], [r * 0.9, r * 0.34], [r * 0.84, r * 0.86], [r * 0.46, r * 1.18], [0.001, r * 1.24]],
      x - r * 0.14,
      y,
      z,
      {c: [dk, lt], n: 5, s: [1.26, 1, 0.76]},
    )
    b.bar(
      [
        [x + r * 0.54, y + r * 0.32, z + r * 0.12],
        [x + r * 0.96, y + r * 0.66, z + r * 0.14],
        [x + r * 0.86, y + r * 1.48, z + r * 0.06],
        [x + r * 0.38, y + r * 1.88, z],
        [x + r * 0.14, y + r * 1.62, z - r * 0.02],
      ],
      t => r * (0.25 - 0.08 * t),
      {c: accent, n: 4, seg: 4, smooth: false},
    )
    for (const s of [-1, 1]) eye(x - r * 0.16 + s * r * 0.35, y + r * 0.74, z - r * 0.7, r * 0.25)
    face(b, r * 0.72, r * 0.25, x - r * 0.14, y + r * 0.3, z - r * 0.69, belly)
  } else {
    // 2: Round plush with a bold scalloped radial fan crest
    b.lathe(
      [[r * 0.5, 0], [r * 1.0, r * 0.48], [r * 0.94, r * 1.04], [r * 0.52, r * 1.44], [0.001, r * 1.52]],
      x,
      y,
      z,
      {c: [dk, lt], n: 5},
    )
    const cy = y + r * 1.32
    for (let i = 0; i < 5; i++) {
      const a0 = -1.1 + i * 0.44,
        a1 = a0 + 0.44,
        R0 = r * (i === 2 ? 0.92 : i === 1 || i === 3 ? 0.82 : 0.68),
        R1 = r * (i === 1 ? 0.92 : i === 0 || i === 2 ? 0.82 : 0.68),
        fc = i % 2 ? POP : accent
      both(
        b,
        [x + sin(a0) * r * 0.26, cy, z],
        [x + sin(a1) * r * 0.26, cy, z],
        [x + sin(a1) * R1, cy + cos(a1) * R1, z - r * 0.03],
        [x + sin(a0) * R0, cy + cos(a0) * R0, z - r * 0.03],
        fc,
      )
    }
    for (const s of [-1, 1]) eye(x + s * r * 0.35, y + r * 0.92, z - r * 0.95, r * 0.27)
    face(b, r * 0.56, r * 0.28, x, y + r * 0.44, z - r * 0.94, belly)
  }
}

// the same alien plush standing in a clear sack with its neck tied and its crest showing out of the top
function sack(b, x, y, z, r, c, k = 2) {
  toy(b, x, y + 0.01, z, r * 0.92, c, k, 5)
  b.lathe([[r * 1.08, 0], [r * 1.1, r * 0.86], [r * 0.46, r * 1.4], [r * 0.72, r * 1.62]], x, y, z, {c: '#dcf2ff', glass: true, n: 6})
  b.cyl(r * 0.52, r * 0.13, x, y + r * 1.4, z, {c: ORANGE, n: 6, open: true})
}
const cheapPallet = (b, x, y, z, w = 1.1, d = 0.95) => {
  box(b, w, 0.035, d, x, y + 0.12, z, WOOD)
  for (const u of [-1, 0, 1]) face(b, 0.14, 0.1, x + u * (w / 2 - 0.07), y + 0.052, z - d / 2 + 0.01, WOOD2)
  for (const u of [-1, 1]) box(b, 0.13, 0.1, d * 0.96, x + u * (w / 2 - 0.07), y + 0.052, z, WOOD2)
}
// empty sign plate with a frame; returns nothing, the rectangle is exported by the caller
const plate = (b, {x = 0, y, w, h, z}, frame = BLUE, d = 0.04) => {
  chamferBox(b, w + 0.08, h + 0.08, d, x, y, z + d / 2 + 0.006, frame, {r: 0.015})
  face(b, w, h, x, y, z, BLANK)
}

// ======================================================================== warehouse
const LEVELS = [1.32, 2.72, 4.12]

// box without a bottom (10 triangles): the racks stand sixty strong, so their loads show only what is seen
function box5(b, w, h, d, x, y, z, c) {
  const x0 = x - w / 2,
    x1 = x + w / 2,
    z0 = z - d / 2,
    z1 = z + d / 2,
    y1 = y + h
  quad(b, [x0, y, z0], [x1, y, z0], [x1, y1, z0], [x0, y1, z0], c)
  quad(b, [x1, y, z1], [x0, y, z1], [x0, y1, z1], [x1, y1, z1], c)
  quad(b, [x0, y, z1], [x0, y, z0], [x0, y1, z0], [x0, y1, z1], c)
  quad(b, [x1, y, z0], [x1, y, z1], [x1, y1, z1], [x1, y1, z0], c)
  quad(b, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], c)
}

function rackFrame(b) {
  for (const x of [-1.37, 1.37]) {
    for (const z of [-0.51, 0.51]) {
      box(b, 0.08, 5, 0.08, x, 2.5, z, BLUE)
      box5(b, 0.16, 0.34, 0.16, x, 0, z, ORANGE)
    }
    ;[[0.5, 1.9], [1.9, 3.3], [3.3, 4.8]].forEach(([y0, y1], i) => {
      const a = i % 2 ? 0.47 : -0.47
      both(b, [x, y0, a], [x, y0 + 0.05, a], [x, y1 + 0.05, -a], [x, y1, -a], STEEL2)
    })
  }
  for (const y of LEVELS) {
    for (const z of [-0.51, 0.51]) box(b, 2.67, 0.11, 0.06, 0, y - 0.055, z, ORANGE)
    top(b, 2.66, 0.98, 0, y, 0, SLATE)
    quad(b, [-1.33, y - 0.03, 0.49], [1.33, y - 0.03, 0.49], [1.33, y - 0.03, -0.49], [-1.33, y - 0.03, -0.49], SLATE2)
  }
}
define('rack', rackFrame)
// loads stand in two bays a level: floor first, then the three beams
const rackPallet = (b, x, y) => {
  box(b, 1.12, 0.04, 0.95, x, y + 0.12, 0, WOOD)
  box5(b, 1.08, 0.1, 0.86, x, y, 0, WOOD2)
  for (const u of [-0.22, 0.22]) face(b, 0.26, 0.065, x + u, y + 0.05, -0.434, DARK)
}

function rackCarton(b, w, h, d, x, y, c, label = true) {
  box5(b, w, h, d, x, y, 0, c)
  face(b, w * 0.14, h * 0.3, x, y + h * 0.84, -d / 2 - 0.004, TAPE)
  if (label) face(b, w * 0.3, h * 0.22, x - w * 0.18, y + h * 0.34, -d / 2 - 0.004, WHITE)
}

function rackTote(b, x, y, c) {
  const P = (u, v, w) => [x + u, y + v, w],
    q = (p, r, s, t, col) => quad(b, p, r, s, t, col)
  q(P(-0.22, 0, -0.32), P(0.22, 0, -0.32), P(0.26, 0.3, -0.37), P(-0.26, 0.3, -0.37), c)
  q(P(0.22, 0, -0.32), P(0.22, 0, 0.32), P(0.26, 0.3, 0.37), P(0.26, 0.3, -0.37), mix(c, DARK, 0.2))
  q(P(-0.22, 0, 0.32), P(-0.22, 0, -0.32), P(-0.26, 0.3, -0.37), P(-0.26, 0.3, 0.37), mix(c, DARK, 0.2))
  q(P(-0.26, 0.3, -0.37), P(0.26, 0.3, -0.37), P(0.26, 0.3, 0.37), P(-0.26, 0.3, 0.37), mix(c, DARK, 0.45))
  face(b, 0.55, 0.035, x, y + 0.3, -0.374, mix(c, WHITE, 0.35))
  face(b, 0.2, 0.09, x, y + 0.15, -0.352, WHITE)
}

function rackSack(b, x, y, z, r, c) {
  toy(b, x, y, z, r * 0.95, c, x > 0 ? 1 : 0, 5)
  b.tri([x - r * 0.5, y + r * 1.42, z - r * 0.55], [x, y + r * 1.15, z - r * 0.9], [x + r * 0.5, y + r * 1.42, z - r * 0.55], {c: ORANGE})
}
const SLOT = {
  // an open shipping case on a pallet. The real products stand in it: park/crew-stock.mjs
  real: (b, x, y) => {
    rackPallet(b, x, y)
    box5(b, 1.06, 0.02, 0.86, x, y + 0.14, 0, CARD2)
    for (const s of [-1, 1]) box5(b, 0.025, 0.16, 0.86, x + s * 0.53, y + 0.14, 0, CARD)
    box5(b, 1.06, 0.11, 0.025, x, y + 0.14, -0.43, CARD)
    box5(b, 1.06, 0.42, 0.025, x, y + 0.14, 0.43, CARD)
    face(b, 0.3, 0.065, x - 0.3, y + 0.195, -0.446, WHITE)
    face(b, 0.2, 0.03, x + 0.3, y + 0.195, -0.446, TEAL)
  },
  cube: (b, x, y, h) => {
    rackPallet(b, x, y)
    const n = h > 0.9 ? 2 : 1
    for (let j = 0; j < n; j++)
      for (const s of [-1, 1])
        rackCarton(b, 0.5, h / n - 0.02, 0.82, x + s * 0.26, y + 0.14 + j * (h / n), (j + (s > 0)) % 2 ? CARD2 : CARD, j === 0)
  },
  wrap: (b, x, y, h) => {
    rackPallet(b, x, y)
    box5(b, 1.0, h, 0.84, x, y + 0.14, 0, '#b9a48c')
    for (const u of [-0.24, 0.24]) face(b, 0.05, h, x + u, y + 0.14 + h / 2, -0.424, BLUE)
    face(b, 0.2, 0.14, x, y + 0.14 + h * 0.62, -0.425, YELLOW)
    face(b, 0.96, 0.05, x, y + 0.14 + h * 0.2, -0.423, '#e6f4ff')
  },
  totes: (b, x, y) => {
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) rackTote(b, x + s * 0.29, y + j * 0.33, (j + (s > 0)) % 2 ? TEAL : ORANGE)
  },
  step: (b, x, y, h) => {
    rackPallet(b, x, y)
    rackCarton(b, 0.55, h * 0.95, 0.8, x - 0.24, y + 0.14, CARD)
    rackCarton(b, 0.45, h * 0.45, 0.8, x + 0.27, y + 0.14, CARD2)
    rackCarton(b, 0.4, h * 0.35, 0.55, x + 0.27, y + 0.14 + h * 0.45, CARD, false)
  },
  drum: (b, x, y, h) => {
    rackPallet(b, x, y)
    for (const s of [-1, 1]) {
      b.cyl(0.25, h * 0.85, x + s * 0.27, y + 0.14 + h * 0.42, 0, {c: s > 0 ? TEAL : BLUE, n: 7})
      face(b, 0.26, 0.09, x + s * 0.27, y + 0.14 + h * 0.5, -0.252, PALE)
    }
  },
  sacks: (b, x, y) => {
    for (const [u, v, c, r] of [[-0.33, -0.06, PINK, 0.27], [0.16, 0.02, TEAL, 0.31], [0.43, -0.22, AMBER, 0.18]])
      rackSack(b, x + u, y, v, r, c)
  },
}
const LOADS = {
  a: [['real', 'wrap'], ['real', 'real'], ['wrap', 'cube'], ['sacks', 'cube']],
  b: [['step', 'real'], ['real', 'real'], ['cube', 'sacks'], ['totes', 'wrap']],
  c: [['wrap', 'sacks'], ['real', 'real'], ['real', 'step'], ['step', 'wrap']],
}
export const REAL = Object.fromEntries(
  Object.entries(LOADS).map(([k, rows]) => [
    'rack_full_' + k,
    rows.flatMap((r, j) => r.flatMap((t, i) => (t === 'real' ? [[i ? 0.66 : -0.66, (j ? LEVELS[j - 1] : 0) + 0.16, j]] : []))),
  ]),
)
for (const [k, rows] of Object.entries(LOADS))
  define('rack_full_' + k, b => {
    rackFrame(b)
    rows.forEach((r, j) =>
      r.forEach((t, i) => {
        const y = j ? LEVELS[j - 1] : 0,
          h = [0.92, 0.94, 0.96, 0.66][j]
        SLOT[t](b, i ? 0.66 : -0.66, y, h - ((i + j) % 2) * 0.14)
      }),
    )
  })

export const RACKEND_PANEL = {x: 0, y: 2.35, w: 0.82, h: 0.56, z: -0.1}
define('rackend', b => {
  // a fat rubber-cornered hoop that takes the knock, then the aisle number on its mast
  for (const x of [-0.56, 0.56]) {
    chamferBox(b, 0.18, 0.62, 0.2, x, 0.31, 0, YELLOW, {top: [0.85, 0.85], r: 0.05})
    chamferBox(b, 0.24, 0.08, 0.28, x, 0.04, 0, DARK)
    for (const y of [0.2, 0.4]) face(b, 0.19, 0.07, x, y, -0.103, DARK)
  }
  for (const y of [0.27, 0.5]) chamferBox(b, 0.96, 0.11, 0.12, 0, y, 0, y > 0.4 ? ORANGE : BLUE, {r: 0.035})
  box(b, 0.09, 1.6, 0.07, 0, 1.3, 0.03, BLUE)
  for (const s of [-1, 1]) rod(b, [0, 1.75, 0.02], [s * 0.36, 2.04, -0.02], 0.025, BLUE)
  plate(b, RACKEND_PANEL, ORANGE, 0.07)
  chamferBox(b, 0.98, 0.07, 0.13, 0, 2.71, -0.05, BLUE, {r: 0.02})
  lamp(b, 0.04, 0, 2.79, -0.05, GLOW)
})

const DECKS = [0.14, 0.56, 0.98, 1.4, 1.82]

function shelfFrame(b) {
  for (const x of [-0.975, 0.975]) {
    for (const z of [-0.275, 0.275]) {
      box(b, 0.05, 2.2, 0.05, x, 1.1, z, BLUE)
      foot(b, x, z, 0.09)
    }
    box(b, 0.02, 0.04, 0.55, x, 2.18, 0, BLUE)
    rod(b, [x, 0.2, -0.27], [x, 1.1, 0.27], 0.01, STEEL2, 3)
    rod(b, [x, 1.1, 0.27], [x, 2.0, -0.27], 0.01, STEEL2, 3)
  }
  rod(b, [-0.97, 0.3, 0.285], [0.97, 1.9, 0.285], 0.01, STEEL2, 3)
  rod(b, [-0.97, 1.9, 0.285], [0.97, 0.3, 0.285], 0.01, STEEL2, 3)
  for (const y of DECKS) {
    box(b, 1.93, 0.025, 0.56, 0, y - 0.012, 0, SLATE)
    box(b, 1.95, 0.05, 0.025, 0, y - 0.025, -0.29, ORANGE)
  }
  for (const x of [-0.975, 0.975]) chamferBox(b, 0.09, 0.07, 0.09, x, 2.22, -0.275, ORANGE)
}
define('shelfbay', shelfFrame)
const bin = (b, x, y, c, w = 0.34) => {
  tub(b, x, y, 0, w - 0.05, 0.4, w, 0.5, 0.22, c, mix(c, DARK, 0.45), c, 0.012)
  face(b, w, 0.03, x, y + 0.215, -0.252, mix(c, WHITE, 0.4))
  face(b, w * 0.55, 0.07, x, y + 0.1, -0.232, WHITE)
  face(b, w * 0.55, 0.014, x, y + 0.085, -0.233, DARK)
}
const SHELF = {
  bins: (b, y, k) => {
    for (let i = 0; i < 5; i++) bin(b, -0.76 + i * 0.38, y, [TEAL, TEAL, ORANGE, AMBER, MIDBLUE][(i + k) % 5])
  },
  cartons: (b, y, k) => {
    let x = -0.9,
      i = k
    while (x < 0.6) {
      const w = [0.3, 0.42, 0.24, 0.36][i % 4],
        h = [0.3, 0.22, 0.34, 0.27][(i * 3) % 4]
      carton(b, w, h, 0.4, x + w / 2, y, -0.02, i % 3 ? CARD : CARD2, {label: i % 2 === 0})
      x += w + 0.04
      i++
    }
  },
  sacks: (b, y, k) => {
    for (let i = 0; i < 3; i++) sack(b, -0.6 + i * 0.6, y, 0, 0.16 + ((i + k) % 3) * 0.012, [PINK, TEAL, AMBER, VIOLET][(i + k) % 4], i)
  },
  bags: (b, y, k) => {
    for (let i = 0; i < 5; i++) {
      const c = [TEAL, PALE, PINK, YELLOW][(i + k) % 4],
        x = -0.72 + i * 0.36,
        P = (u, v, w) => [x + u, y + v, w]
      quad(b, P(-0.14, 0, -0.13), P(0.14, 0, -0.13), P(0.12, 0.3, -0.05), P(-0.12, 0.3, -0.05), c)
      quad(b, P(0.14, 0, 0.13), P(-0.14, 0, 0.13), P(-0.12, 0.3, 0.05), P(0.12, 0.3, 0.05), c)
      quad(b, P(0.14, 0, -0.13), P(0.14, 0, 0.13), P(0.12, 0.3, 0.05), P(0.12, 0.3, -0.05), mix(c, DARK, 0.2))
      quad(b, P(-0.14, 0, 0.13), P(-0.14, 0, -0.13), P(-0.12, 0.3, -0.05), P(-0.12, 0.3, 0.05), mix(c, DARK, 0.2))
      quad(b, P(-0.12, 0.3, -0.05), P(0.12, 0.3, -0.05), P(0.12, 0.3, 0.05), P(-0.12, 0.3, 0.05), mix(c, WHITE, 0.3))
      face(b, 0.11, 0.09, x, y + 0.12, -0.105, WHITE)
      face(b, 0.26, 0.035, x, y + 0.27, -0.062, mix(c, DARK, 0.25))
    }
  },
}
const STOCK = {
  a: ['bins', 'cartons', 'sacks', 'bins', 'cartons'],
  b: ['cartons', 'sacks', 'bins', 'bags', 'sacks'],
  c: ['bags', 'bins', 'cartons', 'sacks', 'bins'],
}
for (const [k, rows] of Object.entries(STOCK))
  define('shelfbay_full_' + k, b => {
    shelfFrame(b)
    rows.forEach((t, i) => {
      if (t === 'bins' && i === 4) {
        for (const x of [-0.6, 0, 0.55]) carton(b, 0.46, 0.3, 0.42, x, DECKS[i], 0, x ? CARD : CARD2)
      } else SHELF[t](b, DECKS[i], i + k.charCodeAt(0))
    })
  })

define('flowrack', b => {
  for (const x of [-0.98, 0, 0.98]) {
    box(b, 0.045, 1.3, 0.045, x, 0.65, -0.66, BLUE)
    box(b, 0.045, 2, 0.045, x, 1, 0.66, BLUE)
    for (const z of [-0.66, 0.66]) foot(b, x, z, 0.1)
    rod(b, [x, 2, 0.66], [x, 1.3, -0.66], 0.022, BLUE)
  }
  rod(b, [-0.98, 2, 0.66], [0.98, 2, 0.66], 0.022, BLUE)
  rod(b, [-0.98, 1.3, -0.66], [0.98, 1.3, -0.66], 0.022, BLUE)
  // three roller lanes falling to the picker
  ;[[0.34, 0.56], [0.8, 1.06], [1.26, 1.56]].forEach(([front, back], j) => {
    const a = Math.atan2(back - front, 1.32),
      yAt = z => front + ((back - front) * (z + 0.66)) / 1.32
    for (const x of [-0.98, 0, 0.98]) rod(b, [x, front, -0.66], [x, back, 0.66], 0.022, STEEL, 3)
    for (let i = 0; i < 7; i++) {
      const z = -0.57 + i * 0.19
      rod(b, [-0.96, yAt(z), z], [0.96, yAt(z), z], 0.016, STEEL2, 3)
    }
    chamferBox(b, 2.02, 0.075, 0.035, 0, front - 0.01, -0.68, ORANGE)
    for (const [x, c, z] of [[-0.5, TEAL, -0.42], [0.49, ORANGE, -0.42], [-0.5, TEAL, 0.14], [0.49, AMBER, 0.2]]) {
      b.at(x, yAt(z) + 0.02, z, 0, () => {
        const t = Math.tan(a),
          P = (u, v, w) => [u, v + w * t, w]
        const q = (p, q2, r, s, col) => quad(b, P(...p), P(...q2), P(...r), P(...s), col),
          W = 0.38,
          D = 0.22,
          h = 0.2
        q([-W, 0, -D], [W, 0, -D], [W, h, -D], [-W, h, -D], c)
        q([W, 0, -D], [W, 0, D], [W, h, D], [W, h, -D], mix(c, DARK, 0.2))
        q([-W, 0, D], [-W, 0, -D], [-W, h, -D], [-W, h, D], mix(c, DARK, 0.2))
        q([-W, h * 0.3, D], [-W, h * 0.3, -D], [W, h * 0.3, -D], [W, h * 0.3, D], mix(c, DARK, 0.55))
        q([W, 0, D], [-W, 0, D], [-W, h, D], [W, h, D], mix(c, DARK, 0.35))
        for (const [u, w, hh, col] of [[-0.19, 0.28, 0.21, CARD], [0.16, 0.34, 0.17, CARD2]]) {
          const y0 = h * 0.3,
            v = t * -0.04
          box5(b, w, hh, 0.3, u, y0 + v, -0.04, col)
          face(b, w * 0.14, hh * 0.4, u, y0 + v + hh * 0.75, -0.195, TAPE)
        }
        for (const u of [-W, W])
          q([u - 0.02, h, -D - 0.005], [u + 0.02, h, -D - 0.005], [u + 0.02, h + t * 0, D], [u - 0.02, h, D], mix(c, WHITE, 0.35))
        face(b, W * 2 + 0.04, 0.028, 0, h, -D - 0.006, mix(c, WHITE, 0.35))
        face(b, 0.2, 0.08, 0, h * 0.45, -D - 0.004, WHITE)
      })
    }
  })
})

define('coldpanel', b => {
  chamferBox(b, 1.19, 3, 0.1, 0, 1.5, 0, '#dbe6ea', {r: 0.02})
  for (const x of [-0.3, 0, 0.3]) face(b, 0.025, 2.45, x, 1.66, -0.054, '#aebfca')
  for (const x of [-0.57, 0.57]) {
    face(b, 0.02, 2.96, x, 1.5, -0.0545, STEEL2)
    for (const y of [0.7, 1.5, 2.3]) disc(b, 0.022, 0.02, x * 0.93, y, -0.055, STEEL2, {n: 6})
  }
  chamferBox(b, 1.2, 0.3, 0.14, 0, 0.15, -0.01, SLATE, {r: 0.03})
  chamferBox(b, 1.2, 0.11, 0.09, 0, 0.62, -0.08, ORANGE, {r: 0.035})
  for (const x of [-0.4, 0.4]) box(b, 0.07, 0.07, 0.05, x, 0.62, -0.05, DARK)
  chamferBox(b, 1.2, 0.1, 0.14, 0, 2.95, -0.01, MIDBLUE, {r: 0.03})
})
export const COLDDOOR_PANEL = {x: -0.3, y: 2.82, w: 0.7, h: 0.22, z: -0.125}
define('colddoor', b => {
  // 2.4 wide: the opening left of centre, its leaf slid most of the way to the right
  for (const x of [-1.13, 0.44]) {
    chamferBox(b, 0.16, 2.6, 0.16, x, 1.3, 0, MIDBLUE, {r: 0.035})
    chamferBox(b, 0.2, 0.3, 0.2, x, 0.15, -0.01, SLATE, {r: 0.04})
    for (const y of [0.55, 0.85]) face(b, 0.11, 0.14, x, y, -0.083, YELLOW)
  }
  chamferBox(b, 1.73, 0.4, 0.16, -0.345, 2.8, 0, '#dbe6ea', {r: 0.035})
  box(b, 0.64, 3, 0.08, 0.84, 1.5, 0.04, '#dbe6ea')
  for (let i = 0; i < 8; i++) {
    const x = -0.98 + i * 0.19
    box(b, 0.175, 2.36, 0.012, x, 1.2, 0.03 + (i % 2) * 0.016, i % 2 ? '#bfe9f2' : '#a8dcec', {glass: true})
    face(b, 0.012, 2.3, x - 0.08, 1.22, 0.02 + (i % 2) * 0.016, '#e8fbff', {glass: true})
  }
  box(b, 1.42, 0.05, 0.06, -0.345, 2.41, 0.03, STEEL2)
  chamferBox(b, 2.4, 0.11, 0.09, 0, 2.56, -0.13, STEEL, {r: 0.03})
  for (const x of [0.5, 1.0]) disc(b, 0.065, 0.05, x, 2.52, -0.17, DARK, {n: 8})
  chamferBox(b, 0.86, 2.38, 0.09, 0.75, 1.25, -0.14, IVORY, {r: 0.03})
  for (const x of [0.55, 0.75, 0.95]) face(b, 0.025, 1.7, x, 1.35, -0.189, '#b9c3c8')
  chamferBox(b, 0.82, 0.34, 0.03, 0.75, 0.26, -0.19, STEEL)
  run(b, [[0.4, 0.95, -0.19], [0.4, 0.95, -0.25], [0.4, 1.45, -0.25], [0.4, 1.45, -0.19]], 0.022, ORANGE, 5)
  plate(b, COLDDOOR_PANEL, SLATE, 0.035)
  lamp(b, 0.045, 0.3, 2.82, -0.1, CYAN)
})

function cage(b, w, c = STEEL, frame = BLUE, h = 2.4) {
  for (const x of [-w / 2 + 0.03, w / 2 - 0.03]) {
    box(b, 0.055, h, 0.055, x, h / 2, 0, frame)
  }
  for (const y of [0.14, 1.15, h - 0.03]) box(b, w - 0.06, 0.06, 0.045, 0, y, 0, frame)
  const n = Math.round(w / 0.14)
  for (let i = 1; i < n; i++) {
    const x = -w / 2 + (w * i) / n
    rod(b, [x, 0.14, 0], [x, h - 0.05, 0], 0.007, c, 3)
  }
  for (let y = 0.34; y < h - 0.1; y += 0.2) rod(b, [-w / 2 + 0.05, y, 0], [w / 2 - 0.05, y, 0], 0.007, c, 3)
}
define('cagepanel', b => {
  cage(b, 1.5)
  for (const x of [-0.72, 0.72]) {
    chamferBox(b, 0.12, 0.03, 0.2, x, 0.015, 0, DARK)
    chamferBox(b, 0.09, 0.14, 0.09, x, 2.36, 0, ORANGE, {r: 0.025})
  }
  chamferBox(b, 1.38, 0.14, 0.035, 0, 0.24, -0.02, MIDBLUE)
})
export const CAGEDOOR_PANEL = {x: 0, y: 1.62, w: 0.55, h: 0.32, z: -0.06}
define('cagedoor', b => {
  for (const x of [-0.72, 0.72]) {
    box(b, 0.08, 2.4, 0.08, x, 1.2, 0, ORANGE)
    chamferBox(b, 0.14, 0.03, 0.2, x, 0.015, 0, DARK)
  }
  chamferBox(b, 1.52, 0.09, 0.09, 0, 2.36, 0, ORANGE, {r: 0.025})
  b.at(0, 0.04, 0, 0, () => cage(b, 1.3, STEEL, BLUE, 2.22))
  for (const y of [0.45, 1.85]) {
    b.cyl(0.03, 0.2, -0.66, y, -0.03, {c: DARK, n: 6})
  }
  chamferBox(b, 0.22, 0.3, 0.1, 0.52, 1.08, -0.05, SLATE, {r: 0.03})
  lamp(b, 0.025, 0.52, 1.17, -0.105, STOP)
  for (let i = 0; i < 6; i++) face(b, 0.035, 0.028, 0.48 + (i % 3) * 0.042, 1.08 - Math.floor(i / 3) * 0.045, -0.103, PALE)
  run(b, [[0.42, 0.98, -0.1], [0.42, 0.98, -0.14], [0.6, 0.98, -0.14], [0.6, 0.98, -0.1]], 0.018, STEEL, 5)
  plate(b, CAGEDOOR_PANEL, RED, 0.035)
})
define('column', b => {
  chamferBox(b, 0.5, 0.05, 0.5, 0, 0.025, 0, DARK)
  box(b, 0.24, 3, 0.24, 0, 1.5, 0, MIDBLUE)
  chamferBox(b, 0.36, 0.12, 0.36, 0, 2.94, 0, BLUE, {r: 0.03})
  // four fat pads strapped round the steel
  for (const [x, z, ry] of [[0, -0.17, 0], [0, 0.17, 0], [-0.17, 0, PI / 2], [0.17, 0, PI / 2]])
    chamferBox(b, 0.3, 1.22, 0.11, x, 0.68, z, ORANGE, {r: 0.05, ry})
  for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]])
    chamferBox(b, 0.09, 1.26, 0.09, x, 0.68, z, BLUE, {r: 0.035})
  for (const y of [0.34, 1.02]) {
    for (const s of [-1, 1]) {
      box(b, 0.47, 0.07, 0.02, 0, y, s * 0.236, DARK)
      box(b, 0.02, 0.07, 0.47, s * 0.236, y, 0, DARK)
    }
    chamferBox(b, 0.1, 0.11, 0.03, 0.06, y, -0.25, STEEL)
  }
  for (let i = 0; i < 3; i++)
    quad(
      b,
      [-0.13 + i * 0.11, 1.12, -0.228],
      [-0.075 + i * 0.11, 1.12, -0.228],
      [-0.015 + i * 0.11, 1.25, -0.228],
      [-0.07 + i * 0.11, 1.25, -0.228],
      YELLOW,
    )
})
define(
  'mirror_crew',
  b => {
    b.cyl(0.42, 0.05, 0, -0.025, 0, {c: BLUE, n: 16})
    b.ring(0.4, 0.035, 0, -0.055, 0, {c: ORANGE, rx: PI / 2, m: 5, n: 16})
    b.lathe([[0.001, -0.3], [0.14, -0.27], [0.26, -0.2], [0.34, -0.11], [0.36, -0.05]], 0, 0, 0, {c: ['#f4fbff', '#8fa6bc'], n: 14})
    // a bright crescent so it reads as a mirror
    b.bar([[-0.27, -0.16, -0.175], [-0.2, -0.225, -0.17], [-0.09, -0.272, -0.14]], 0.008, {c: WHITE, n: 3, seg: 4})
  },
  {ground: false},
)

// ======================================================================== moving goods
const BH = 0.78 // belt surface height, shared by every conveyor piece

// Conveyor along a path of [x,z] points at height h: side rails, black belt, slats, and legs.
function conveyor(b, pts, o = {}) {
  const w = (o.w || 0.64) / 2,
    h = o.h ?? BH
  const nrm = i => {
    const a = pts[Math.max(0, i - 1)],
      c = pts[Math.min(pts.length - 1, i + 1)],
      dx = c[0] - a[0],
      dz = c[1] - a[1],
      L = Math.hypot(dx, dz)
    return [-dz / L, dx / L]
  }
  const at = (i, s, y) => {
    const [nx, nz] = nrm(i)
    return [pts[i][0] + nx * s, y, pts[i][1] + nz * s]
  }
  for (let i = 0; i < pts.length - 1; i++) {
    quad(b, at(i, -w, h), at(i + 1, -w, h), at(i + 1, w, h), at(i, w, h), '#2b2b36')
    quad(b, at(i, w, h - 0.1), at(i + 1, w, h - 0.1), at(i + 1, -w, h - 0.1), at(i, -w, h - 0.1), SLATE2)
    for (const s of [-1, 1]) {
      const i0 = s * w,
        o0 = s * (w + 0.07),
        f = (p, q, r, t, c) => (s < 0 ? quad(b, p, q, r, t, c) : quad(b, q, p, t, r, c))
      f(at(i, o0, h - 0.14), at(i + 1, o0, h - 0.14), at(i + 1, o0, h + 0.05), at(i, o0, h + 0.05), o.side || ORANGE)
      f(at(i, o0, h + 0.05), at(i + 1, o0, h + 0.05), at(i + 1, i0, h + 0.05), at(i, i0, h + 0.05), mix(o.side || ORANGE, WHITE, 0.3))
      f(at(i + 1, i0, h), at(i, i0, h), at(i, i0, h + 0.05), at(i + 1, i0, h + 0.05), ORANGE2)
    }
  }
}
const slats = (b, x0, x1, z, w = 0.6, y = BH) => {
  for (let x = x0 + 0.1; x < x1; x += 0.2) top(b, 0.035, w, x, y + 0.004, z, STEEL2)
}
const legs = (b, x, z, h = BH, w = 0.3, ry = 0) =>
  b.at(x, 0, z, ry, () => {
    for (const s of [-1, 1]) {
      rod(b, [0, 0.04, s * w], [0, h - 0.1, s * w], 0.028, BLUE)
      foot(b, 0, s * w, 0.11)
    }
    rod(b, [0, 0.3, -w], [0, 0.3, w], 0.018, BLUE)
  })
const endCap = (b, x, z, ry = 0, h = BH, w = 0.39) =>
  b.at(x, 0, z, ry, () => {
    for (const s of [-1, 1]) chamferBox(b, 0.09, 0.21, 0.09, 0, h - 0.04, s * w, BLUE, {r: 0.03})
    b.cyl(0.05, 0.62, 0, h - 0.055, 0, {c: STEEL, rx: PI / 2, n: 8})
  })
define('belt', b => {
  conveyor(b, [[-1, 0], [1, 0]])
  slats(b, -1, 1, 0)
  for (const x of [-0.72, 0.72]) legs(b, x, 0)
  for (const x of [-0.99, 0.99]) endCap(b, x, 0)
  chamferBox(b, 0.3, 0.16, 0.16, 0.2, 0.56, 0.1, SLATE, {r: 0.04})
  lamp(b, 0.02, 0.3, 0.58, 0.01, GO)
})
// corner: in at the west edge, out at the north edge of a 1.4 m square
const arc = (n = 6) =>
  Array.from({length: n + 1}, (_, i) => {
    const a = -PI / 2 + ((PI / 2) * i) / n
    return [-0.7 + 0.7 * cos(a), 0.7 + 0.7 * sin(a)]
  })
define('belt_corner', b => {
  const P = arc(7)
  conveyor(b, P)
  for (let i = 1; i < 7; i++) {
    const a = -PI / 2 + ((PI / 2) * i) / 7,
      c = cos(a),
      s = sin(a)
    rod(b, [-0.7 + 0.42 * c, BH + 0.008, 0.7 + 0.42 * s], [-0.7 + 0.98 * c, BH + 0.008, 0.7 + 0.98 * s], 0.01, STEEL2, 3)
  }
  for (const i of [1, 6]) {
    const a = -PI / 2 + ((PI / 2) * i) / 7
    legs(b, -0.7 + 0.7 * cos(a), 0.7 + 0.7 * sin(a), BH, 0.3, a + PI / 2)
  }
  endCap(b, -0.69, 0)
  endCap(b, 0, 0.69, PI / 2)
})
define('belt_merge', b => {
  conveyor(b, [[-1, 0], [1, 0]])
  slats(b, -1, 1, 0)
  for (const x of [-0.72, 0.72]) legs(b, x, 0)
  for (const x of [-0.99, 0.99]) endCap(b, x, 0)
  conveyor(b, [[-0.95, -1.15], [-0.6, -0.8], [-0.2, -0.48], [0.12, -0.36]], {w: 0.5, h: BH - 0.006, side: BLUE})
  legs(b, -0.66, -0.86, BH, 0.22, -PI / 4)
  endCap(b, -0.95, -1.15, PI / 4, BH, 0.3)
  // paddle that lets one lane through at a time
  b.cyl(0.06, 0.22, 0.34, BH + 0.12, -0.34, {c: BLUE, n: 8})
  chamferBox(b, 0.52, 0.12, 0.06, 0.12, BH + 0.14, -0.26, YELLOW, {ry: -0.32})
  lamp(b, 0.035, 0.34, BH + 0.27, -0.34, WAIT)
})
define('belt_lift', b => {
  chamferBox(b, 1.5, 0.12, 1.5, 0, 0.06, 0, SLATE2, {r: 0.04})
  b.cyl(0.2, 4.8, 0, 2.5, 0, {c: BLUE, n: 10})
  b.cyl(0.27, 0.3, 0, 0.27, 0, {c: ORANGE, n: 10})
  chamferBox(b, 0.6, 0.22, 0.6, 0, 4.89, 0, ORANGE, {r: 0.07})
  lamp(b, 0.07, 0, 5.05, 0, GLOW)
  // two turns of belt winding from floor height to the deck above
  const N = 36,
    y = i => 0.62 + (3.7 * i) / N,
    P = (i, r, dy = 0) => {
      const a = PI + (tau * 2 * i) / N
      return [r * sin(a), y(i) + dy, r * cos(a)]
    }
  for (let i = 0; i < N; i++) {
    quad(b, P(i, 0.28), P(i + 1, 0.28), P(i + 1, 0.82), P(i, 0.82), '#2b2b36')
    quad(b, P(i, 0.82), P(i + 1, 0.82), P(i + 1, 0.28), P(i, 0.28), SLATE)
    both(b, P(i, 0.84, -0.08), P(i + 1, 0.84, -0.08), P(i + 1, 0.84, 0.14), P(i, 0.84, 0.14), ORANGE)
    if (i % 2 === 0) rod(b, P(i, 0.3, 0.006), P(i, 0.8, 0.006), 0.012, STEEL2, 3)
    if (i % 6 === 3) {
      const p = P(i, 0.88, -0.08)
      rod(b, [p[0], 0.1, p[2]], p, 0.03, STEEL2)
    }
  }
  run(
    b,
    Array.from({length: N + 1}, (_, i) => P(i, 0.85, 0.17)),
    0.022,
    PALE,
    4,
  )
  for (const [i, c] of [[6, CARD], [17, CARD2], [29, CARD]]) {
    const p = P(i, 0.55, 0.01)
    carton(b, 0.3, 0.24, 0.3, p[0], p[1], p[2], c, {plain: true})
  }
})
define('chute', b => {
  // slide from a high hatch down into a catch bin, curving flat at the bottom
  const S = [[1.0, 2.35], [0.55, 2.0], [0.1, 1.5], [-0.35, 1.05], [-0.75, 0.9], [-1.05, 0.9]] // [z,y]
  for (let i = 0; i < S.length - 1; i++) {
    const [z0, y0] = S[i],
      [z1, y1] = S[i + 1]
    both(b, [-0.36, y0, z0], [-0.36, y1, z1], [0.36, y1, z1], [0.36, y0, z0], STEEL)
    for (const s of [-1, 1]) {
      both(b, [s * 0.36, y0, z0], [s * 0.36, y1, z1], [s * 0.45, y1 + 0.24, z1], [s * 0.45, y0 + 0.24, z0], ORANGE)
    }
  }
  for (const s of [-1, 1])
    run(
      b,
      S.map(([z, y]) => [s * 0.45, y + 0.245, z]),
      0.028,
      BLUE,
      4,
    )
  chamferBox(b, 1.0, 0.14, 0.16, 0, 2.68, 1.04, BLUE, {r: 0.04})
  for (const s of [-1, 1]) {
    box(b, 0.1, 2.7, 0.1, s * 0.46, 1.35, 1.06, BLUE)
    foot(b, s * 0.46, 1.06, 0.18)
    rod(b, [s * 0.4, 0.05, 0.1], [s * 0.4, 1.42, 0.1], 0.03, STEEL2)
    foot(b, s * 0.4, 0.1, 0.12)
  }
  for (let i = 0; i < 6; i++) face(b, 0.11, 0.1, -0.33 + i * 0.132, 2.55, 0.958, i % 2 ? DARK : YELLOW)
  tub(b, 0, 0.08, -1.1, 0.7, 0.5, 0.9, 0.66, 0.6, TEAL, TEAL2, PALE, 0.03)
  carton(b, 0.34, 0.22, 0.3, -0.1, 0.42, -1.08, CARD)
  for (const x of [-0.3, 0.3]) wheel(b, x, -1.1, 0.05)
  b.at(0, 1.72, 0.19, 0, () => {
    box(b, 0.32, 0.2, 0.3, 0, 0, 0, CARD, {rx: -0.8})
    box(b, 0.06, 0.205, 0.305, 0, 0, 0, TAPE, {rx: -0.8})
  })
})
export const SORTER_PANEL = {x: 0, y: 2.35, w: 0.9, h: 0.22, z: -0.99}
define('sorter', b => {
  // infeed bench in the middle, three catch bins along the front, two hover arms under a rounded gantry
  conveyor(b, [[-1.5, 0.2], [1.5, 0.2]], {w: 0.6})
  slats(b, -1.5, 1.5, 0.2)
  for (const x of [-1.15, 0, 1.15]) legs(b, x, 0.2)
  for (const x of [-1.49, 1.49]) endCap(b, x, 0.2)
  for (const x of [-1.42, 1.42]) {
    chamferBox(b, 0.18, 2.2, 0.2, x, 1.1, 0.82, BLUE, {r: 0.06})
    chamferBox(b, 0.3, 0.12, 0.34, x, 0.06, 0.82, DARK, {r: 0.04})
    rod(b, [x, 2.15, 0.82], [x, 2.42, -0.9], 0.06, BLUE, 6)
  }
  chamferBox(b, 3.0, 0.2, 0.22, 0, 2.22, 0.82, ORANGE, {r: 0.08})
  chamferBox(b, 3.02, 0.13, 0.15, 0, 2.45, -0.9, ORANGE, {r: 0.05})
  plate(b, SORTER_PANEL, SLATE, 0.05)
  b.box(2.4, 0.035, 0.08, 0, 2.1, 0.74, {c: GLOW, glow: true})
  const arm = (x, hx, hy, hz, c) => {
    chamferBox(b, 0.26, 0.14, 0.3, x, 2.1, 0.6, SLATE, {r: 0.05})
    const el = [(x + hx) / 2, hy + 0.62, 0.42]
    rod(b, [x, 2.08, 0.58], el, 0.055, PALE, 6)
    b.ball(0.085, ...el, {c: ORANGE, detail: 0})
    rod(b, el, [hx, hy + 0.2, hz], 0.042, PALE, 6)
    // the hand floats just off the wrist on a ring of light
    b.ring(0.085, 0.018, hx, hy + 0.14, hz, {c: CYAN, rx: PI / 2, m: 4, n: 12, glow: true})
    b.lathe([[0.13, 0], [0.15, 0.05], [0.06, 0.1]], hx, hy, hz, {c: c, n: 10})
    for (const s of [-1, 1]) chamferBox(b, 0.04, 0.11, 0.09, hx + s * 0.15, hy - 0.02, hz, DARK)
  }
  arm(-0.7, -0.62, 1.2, 0.2, ORANGE)
  carton(b, 0.3, 0.22, 0.28, -0.62, 0.95, 0.2, CARD, {label: false})
  arm(0.7, 0.55, 1.35, -0.05, TEAL)
  for (const [x, c, l] of [[-0.98, TEAL, GO], [0, AMBER, WAIT], [0.98, PINK, GO]]) {
    tub(b, x, 0.34, -0.52, 0.66, 0.56, 0.8, 0.68, 0.42, c, mix(c, DARK, 0.45), mix(c, WHITE, 0.35), 0.028)
    for (const s of [-1, 1]) {
      rod(b, [x + s * 0.28, 0.03, -0.52], [x + s * 0.28, 0.36, -0.52], 0.025, STEEL2)
      foot(b, x + s * 0.28, -0.52, 0.1)
    }
    carton(b, 0.3, 0.2, 0.28, x - 0.12, 0.38, -0.5, CARD2, {label: false})
    carton(b, 0.26, 0.16, 0.26, x + 0.16, 0.38, -0.55, CARD)
    chamferBox(b, 0.34, 0.14, 0.06, x, 0.62, -0.86, SLATE, {r: 0.02})
    face(b, 0.24, 0.07, x, 0.62, -0.893, BLANK)
    lamp(b, 0.035, x, 0.75, -0.86, l)
  }
  carton(b, 0.36, 0.24, 0.34, -1.2, BH, 0.2, CARD)
  carton(b, 0.3, 0.3, 0.3, 1.15, BH, 0.2, CARD2)
  chamferBox(b, 0.2, 0.34, 0.14, 1.42, 1.45, 0.68, YELLOW, {r: 0.04})
  disc(b, 0.05, 0.05, 1.42, 1.52, 0.6, RED, {n: 8})
  lamp(b, 0.025, 1.42, 1.37, 0.6, GO)
})
const beacon = (b, x, y, z) => {
  b.cyl(0.05, 0.05, x, y, z, {c: DARK, n: 8})
  b.lathe([[0.045, 0.02], [0.04, 0.08], [0.001, 0.11]], x, y, z, {c: WAIT, glow: true, n: 8})
}
const seat = (b, x, y, z, c = TEAL) => {
  chamferBox(b, 0.46, 0.12, 0.4, x, y, z, c, {r: 0.05})
  chamferBox(b, 0.46, 0.5, 0.12, x, y + 0.32, z + 0.22, c, {r: 0.05, rx: 0.14})
  chamferBox(b, 0.3, 0.05, 0.03, x, y + 0.44, z + 0.138, mix(c, DARK, 0.35), {rx: 0.14})
}
define('tugger', b => {
  for (const x of [-0.34, 0.34]) for (const z of [-0.55, 0.55]) pod(b, x, z, 0.17)
  chamferBox(b, 0.96, 0.2, 1.62, 0, 0.29, 0, BLUE, {r: 0.07})
  chamferBox(b, 1.02, 0.09, 1.68, 0, 0.23, 0, DARK, {r: 0.035})
  // rounded nose with its lamps and a bumper
  chamferBox(b, 0.86, 0.46, 0.52, 0, 0.6, -0.5, ORANGE, {r: 0.14, top: [0.82, 0.72]})
  for (const s of [-1, 1]) {
    disc(b, 0.07, 0.05, s * 0.24, 0.6, -0.755, DARK, {n: 10})
    disc(b, 0.048, 0.06, s * 0.24, 0.6, -0.758, GLOW, {n: 10, glow: true})
  }
  face(b, 0.24, 0.05, 0, 0.5, -0.753, DARK)
  chamferBox(b, 0.98, 0.13, 0.13, 0, 0.38, -0.84, SLATE, {r: 0.05})
  // operator's footwell, seat and steering
  box(b, 0.66, 0.02, 0.52, 0, 0.4, 0.02, SLATE2)
  for (const s of [-1, 1]) chamferBox(b, 0.14, 0.3, 0.92, s * 0.41, 0.52, 0.26, ORANGE, {r: 0.06})
  rod(b, [0, 0.8, -0.36], [0, 1.06, -0.16], 0.035, SLATE, 6)
  b.ring(0.17, 0.028, 0, 1.07, -0.15, {c: DARK, rx: PI / 2 - 0.5, m: 4, n: 14})
  disc(b, 0.045, 0.05, 0, 1.07, -0.15, ORANGE, {rx: PI / 2 - 0.5, n: 8})
  chamferBox(b, 0.62, 0.22, 0.44, 0, 0.5, 0.45, SLATE, {r: 0.05})
  seat(b, 0, 0.67, 0.4)
  for (const s of [-1, 1]) {
    rod(b, [s * 0.38, 0.6, 0.72], [s * 0.34, 1.5, 0.7], 0.028, STEEL, 6)
  }
  rod(b, [-0.34, 1.5, 0.7], [0.34, 1.5, 0.7], 0.028, STEEL, 6)
  beacon(b, 0.26, 1.52, 0.7)
  // hitch
  chamferBox(b, 0.26, 0.1, 0.2, 0, 0.3, 0.9, SLATE2, {r: 0.03})
  b.cyl(0.045, 0.16, 0, 0.35, 0.98, {c: YELLOW, n: 8})
  for (const s of [-1, 1]) face(b, 0.14, 0.06, s * 0.35, 0.3, -0.846, YELLOW)
})
define('tugcart', b => {
  for (const x of [-0.34, 0.34]) for (const z of [-0.42, 0.42]) pod(b, x, z, 0.13)
  chamferBox(b, 0.96, 0.11, 1.34, 0, 0.26, 0, BLUE, {r: 0.04})
  box(b, 0.84, 0.015, 1.22, 0, 0.322, 0, SLATE)
  for (const x of [-0.45, 0.45])
    for (const z of [-0.63, 0.63]) {
      box(b, 0.05, 0.66, 0.05, x, 0.62, z, ORANGE)
      chamferBox(b, 0.09, 0.08, 0.09, x, 0.97, z, DARK, {r: 0.025})
    }
  for (const x of [-0.45, 0.45]) for (const y of [0.6, 0.9]) rod(b, [x, y, -0.63], [x, y, 0.63], 0.022, ORANGE)
  rod(b, [-0.45, 0.9, 0.63], [0.45, 0.9, 0.63], 0.022, ORANGE)
  // drawbar reaching south to the tug's pin
  run(b, [[-0.2, 0.27, -0.66], [0, 0.33, -0.9], [0.2, 0.27, -0.66]], 0.03, SLATE2, 5)
  b.ring(0.055, 0.022, 0, 0.34, -0.95, {c: YELLOW, rx: PI / 2, m: 4, n: 10})
  carton(b, 0.5, 0.34, 0.52, -0.16, 0.33, -0.2, CARD)
  carton(b, 0.4, 0.28, 0.44, 0.18, 0.33, 0.34, CARD2)
  tub(b, -0.17, 0.33, 0.34, 0.34, 0.44, 0.4, 0.52, 0.26, TEAL, TEAL2, PALE)
})
define('lifttruck', b => {
  for (const x of [-0.38, 0.38]) for (const z of [-0.1, 0.72]) pod(b, x, z, 0.18)
  chamferBox(b, 1.04, 0.2, 1.3, 0, 0.3, 0.32, DARK, {r: 0.06})
  chamferBox(b, 1.0, 0.4, 0.62, 0, 0.6, 0.66, ORANGE, {r: 0.15})
  chamferBox(b, 0.86, 0.1, 0.5, 0, 0.85, 0.68, BLUE, {r: 0.04})
  for (const s of [-1, 1]) {
    chamferBox(b, 0.18, 0.36, 0.66, s * 0.42, 0.56, 0.06, ORANGE, {r: 0.07})
    face(b, 0.12, 0.05, s * 0.3, 0.62, 0.974, STOP, {glow: true})
  }
  box(b, 0.62, 0.02, 0.6, 0, 0.41, 0.04, SLATE2)
  chamferBox(b, 0.5, 0.2, 0.4, 0, 0.52, 0.42, SLATE, {r: 0.05})
  seat(b, 0, 0.68, 0.4)
  // overhead guard
  for (const s of [-1, 1])
    run(b, [[s * 0.46, 0.7, -0.2], [s * 0.44, 1.86, -0.08], [s * 0.44, 1.86, 0.62], [s * 0.46, 0.82, 0.78]], 0.032, BLUE, 6)
  for (const z of [-0.08, 0.27, 0.62]) rod(b, [-0.44, 1.86, z], [0.44, 1.86, z], 0.026, BLUE)
  beacon(b, 0, 1.88, 0.5)
  rod(b, [0, 0.75, -0.24], [0, 1.04, -0.1], 0.03, SLATE, 6)
  b.ring(0.14, 0.025, 0, 1.05, -0.09, {c: DARK, rx: PI / 2 - 0.5, m: 4, n: 12})
  // mast, carriage and forks to the south
  for (const s of [-1, 1]) {
    box(b, 0.09, 2.1, 0.09, s * 0.34, 1.12, -0.44, SLATE)
    box(b, 0.05, 1.9, 0.05, s * 0.25, 1.12, -0.46, STEEL)
  }
  for (const y of [0.45, 1.3, 2.14]) chamferBox(b, 0.78, 0.09, 0.08, 0, y, -0.44, y > 2 ? ORANGE : SLATE2)
  rod(b, [0, 0.3, -0.4], [0, 1.45, -0.43], 0.04, STEEL, 8)
  chamferBox(b, 0.86, 0.36, 0.08, 0, 0.42, -0.54, SLATE)
  for (const x of [-0.28, 0, 0.28]) box(b, 0.05, 0.6, 0.04, x, 0.7, -0.55, SLATE2)
  for (const s of [-1, 1]) {
    chamferBox(b, 0.13, 0.45, 0.07, s * 0.25, 0.34, -0.6, STEEL)
    chamferBox(b, 0.13, 0.055, 0.95, s * 0.25, 0.14, -1.08, STEEL, {r: 0.015})
    for (let i = 0; i < 2; i++) face(b, 0.04, 0.1, s * 0.25 - 0.03 + i * 0.05, 0.42, -0.638, YELLOW)
  }
  chamferBox(b, 0.3, 0.18, 0.04, 0, 0.94, -0.58, YELLOW)
  lamp(b, 0.04, -0.34, 2.22, -0.44, GLOW)
  lamp(b, 0.04, 0.34, 2.22, -0.44, GLOW)
})
define('floatpallet', b => {
  for (const x of [-0.44, 0.44]) for (const z of [-0.34, 0.34]) pod(b, x, z, 0.14)
  chamferBox(b, 1.24, 0.09, 1.04, 0, 0.24, 0, BLUE, {r: 0.035})
  for (const s of [-1, 1]) {
    chamferBox(b, 1.3, 0.07, 0.07, 0, 0.25, s * 0.53, ORANGE, {r: 0.025})
    lamp(b, 0.03, s * 0.57, 0.26, -0.56, CYAN)
  }
  cheapPallet(b, 0, 0.285, 0, 1.14, 0.92)
  for (let j = 0; j < 2; j++)
    for (const x of [-0.27, 0.27]) carton(b, 0.52, 0.34, 0.82 - j * 0.1, x, 0.43 + j * 0.345, 0, (j + (x > 0)) % 2 ? CARD2 : CARD)
  carton(b, 0.46, 0.26, 0.5, -0.18, 1.12, 0.05, CARD, {ry: 0.1})
  sack(b, 0.32, 1.12, 0, 0.16, PINK)
  for (const x of [-0.28, 0.28])
    run(b, [[x, 0.29, -0.49], [x, 1.12, -0.42], [x, 1.135, 0.42], [x, 0.29, 0.49]], 0.014, TEAL, 3)
  // guide handle at the back
  run(b, [[-0.42, 0.26, 0.52], [-0.42, 1.0, 0.66], [0.42, 1.0, 0.66], [0.42, 0.26, 0.52]], 0.026, STEEL, 5)
  rod(b, [-0.2, 1.0, 0.66], [0.2, 1.0, 0.66], 0.04, DARK, 6)
})
define('charger_crew', b => {
  chamferBox(b, 0.6, 0.05, 0.3, 0, 0.025, 0.02, DARK)
  box(b, 0.08, 0.9, 0.07, 0, 0.48, 0.12, BLUE)
  chamferBox(b, 0.46, 0.62, 0.2, 0, 1.18, 0.06, IVORY, {r: 0.07})
  chamferBox(b, 0.5, 0.11, 0.24, 0, 1.52, 0.06, ORANGE, {r: 0.04})
  face(b, 0.24, 0.14, 0, 1.32, -0.044, SLATE2)
  for (let i = 0; i < 4; i++) face(b, 0.035, 0.08, -0.07 + i * 0.047, 1.32, -0.047, i < 3 ? GO : '#3b5a48', i < 3 ? {glow: true} : {})
  disc(b, 0.085, 0.05, 0, 1.06, -0.05, SLATE, {n: 12})
  disc(b, 0.04, 0.07, 0, 1.06, -0.055, CYAN, {n: 8, glow: true})
  b.ring(0.16, 0.028, -0.34, 1.0, 0.06, {c: DARK, m: 4, n: 14})
  chamferBox(b, 0.07, 0.14, 0.09, 0.29, 1.06, 0.02, SLATE)
  b.bar(
    [[0.29, 1.0, -0.02], [0.3, 0.62, -0.06], [0.02, 0.5, -0.04], [-0.3, 0.74, 0.02], [-0.34, 0.85, 0.06]],
    0.018,
    {c: DARK, n: 4, seg: 10},
  )
  chamferBox(b, 0.11, 0.1, 0.14, 0.29, 0.95, -0.02, ORANGE, {r: 0.03})
})

// ======================================================================== dock
export const DOCK_PANEL = {x: 0, y: 3.81, w: 1.3, h: 0.28, z: -0.27}

function dockFrame(b) {
  // padded surround: soft fat cushions with a yellow guide stripe
  for (const s of [-1, 1]) {
    chamferBox(b, 0.42, 3.6, 0.34, s * 1.81, 1.8, -0.04, NAVY, {r: 0.12})
    box(b, 0.07, 3.5, 0.02, s * 1.66, 1.8, -0.22, YELLOW)
    for (const y of [0.55, 1.55, 2.55]) chamferBox(b, 0.46, 0.09, 0.37, s * 1.81, y, -0.04, DARK, {r: 0.03})
    chamferBox(b, 0.5, 0.4, 0.42, s * 1.81, 0.2, -0.04, ORANGE, {r: 0.09})
  }
  chamferBox(b, 4.04, 0.42, 0.36, 0, 3.81, -0.04, NAVY, {r: 0.12})
  chamferBox(b, 3.3, 0.09, 0.14, 0, 3.6, -0.14, SLATE, {r: 0.03})
  plate(b, DOCK_PANEL, ORANGE, 0.05)
  // signal lamp pair on the right cushion
  chamferBox(b, 0.26, 0.52, 0.14, 1.81, 2.95, -0.28, SLATE, {r: 0.05})
  disc(b, 0.075, 0.05, 1.81, 3.08, -0.355, STOP, {n: 10, glow: true})
  disc(b, 0.075, 0.05, 1.81, 2.82, -0.355, '#2f6b4a', {n: 10})
  // leveller plate with its lip, and two low guide rails that steer a hover load in
  chamferBox(b, 2.6, 0.06, 1.0, 0, 0.03, -0.55, STEEL2)
  for (let i = 0; i < 5; i++) top(b, 2.3, 0.03, 0, 0.065, -0.95 + i * 0.18, STEEL)
  chamferBox(b, 2.7, 0.075, 0.14, 0, 0.038, -1.08, YELLOW, {r: 0.02})
  for (let i = 0; i < 8; i++) top(b, 0.16, 0.14, -1.12 + i * 0.32, 0.078, -1.08, DARK)
  for (const s of [-1, 1]) {
    chamferBox(b, 0.11, 0.1, 1.5, s * 1.45, 0.13, -0.95, ORANGE, {r: 0.035})
    for (const z of [-1.6, -0.35]) chamferBox(b, 0.1, 0.1, 0.1, s * 1.45, 0.05, z, DARK, {r: 0.02})
    chamferBox(b, 0.2, 0.3, 0.2, s * 1.48, 0.15, -1.76, YELLOW, {top: [0.7, 0.7], r: 0.05})
  }
}
define('dockdoor', b => {
  dockFrame(b)
  for (let i = 0; i < 8; i++) {
    const y = 0.07 + i * 0.44
    chamferBox(b, 3.2, 0.42, 0.09, 0, y + 0.22, 0.02, i % 2 ? MIDBLUE : mix(MIDBLUE, PALE, 0.22), {r: 0.025})
  }
  for (const x of [-0.85, 0, 0.85]) {
    chamferBox(b, 0.52, 0.24, 0.02, x, 2.05, -0.035, DARK)
    face(b, 0.44, 0.17, x, 2.05, -0.048, '#4d6f8a')
  }
  run(b, [[-0.22, 0.62, -0.03], [-0.22, 0.62, -0.08], [0.22, 0.62, -0.08], [0.22, 0.62, -0.03]], 0.025, STEEL, 5)
  chamferBox(b, 3.2, 0.09, 0.11, 0, 0.1, 0.0, DARK, {r: 0.03})
})
define('dockdoor_open', b => {
  dockFrame(b)
  // the curtain rolled up under the head
  b.cyl(0.2, 3.2, 0, 3.42, 0.14, {c: MIDBLUE, rz: PI / 2, n: 10})
  chamferBox(b, 3.2, 0.2, 0.08, 0, 3.33, 0, mix(MIDBLUE, PALE, 0.22))
  // trailer: floor, walls and roof facing inward, lit from a strip along the top
  const w = 1.55,
    h = 3.2,
    d = 2.5
  top(b, 2 * w, d, 0, 0.07, d / 2, WOOD2)
  for (let i = 1; i < 6; i++) top(b, 0.02, d, -w + (i * w) / 3, 0.073, d / 2, DARK)
  quad(b, [-w, h, d], [w, h, d], [w, h, 0], [-w, h, 0], '#c3ccd8')
  for (const s of [-1, 1]) {
    const q = [[s * w, 0, 0], [s * w, 0, d], [s * w, h, d], [s * w, h, 0]]
    if (s < 0) quad(b, q[0], q[1], q[2], q[3], '#aab6c4')
    else quad(b, q[1], q[0], q[3], q[2], '#aab6c4')
    for (const z of [0.55, 1.25, 1.95]) box(b, 0.03, h, 0.07, s * (w - 0.02), h / 2, z, STEEL2)
    box(b, 0.04, 0.1, d, s * (w - 0.02), 1.1, d / 2, ORANGE)
  }
  face(b, 2 * w, h, 0, h / 2, d, '#96a3b3')
  for (const z of [0.6, 1.7]) b.box(2.2, 0.035, 0.22, 0, h - 0.03, z, {c: '#fff6d8', glow: true})
  for (const s of [-1, 1]) b.box(0.04, 0.11, 2.2, s * (w - 0.04), h - 0.2, d / 2, {c: '#ffe4a6', glow: true})
  // stacked cartons at the far end, a few stepping toward the door
  const col = [CARD, CARD2, '#d8ac78']
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 5; i++) {
      if (j === 3 && (i === 1 || i === 4)) continue
      carton(b, 0.57, 0.52, 0.6, -1.2 + i * 0.6, 0.07 + j * 0.53, d - 0.34, col[(i + j * 2) % 3], {label: (i + j) % 2 === 0})
    }
  for (const [x, y, z, w2, h2] of [
    [-1.18, 0.07, 1.5, 0.6, 0.5],
    [-1.18, 0.58, 1.52, 0.52, 0.42],
    [1.14, 0.07, 1.55, 0.64, 0.56],
    [1.16, 0.07, 0.9, 0.52, 0.4],
    [-0.5, 0.07, 1.55, 0.5, 0.38],
  ])
    carton(b, w2, h2, 0.55, x, y, z, col[Math.round(Math.abs(x + y * 3)) % 3])
})
export const SCALE_PANEL = {x: 0.82, y: 1.16, w: 0.26, h: 0.15, z: 0.34}
define('scale', b => {
  chamferBox(b, 1.4, 0.08, 1.4, -0.1, 0.04, 0, SLATE2, {r: 0.025})
  chamferBox(b, 1.22, 0.02, 1.22, -0.1, 0.085, 0, STEEL)
  for (let i = 0; i < 4; i++) top(b, 1.1, 0.025, -0.1, 0.097, -0.45 + i * 0.3, STEEL2)
  for (const x of [-0.75, 0.55]) for (const z of [-0.65, 0.65]) chamferBox(b, 0.13, 0.1, 0.13, x, 0.05, z, YELLOW, {r: 0.03})
  quad(b, [-0.7, 0.0, -0.86], [0.5, 0.0, -0.86], [0.5, 0.08, -0.7], [-0.7, 0.08, -0.7], ORANGE)
  box(b, 0.08, 1.04, 0.08, 0.82, 0.52, 0.45, BLUE)
  foot(b, 0.82, 0.45, 0.22)
  chamferBox(b, 0.38, 0.3, 0.12, 0.82, 1.16, 0.42, ORANGE, {r: 0.05})
  face(b, SCALE_PANEL.w, SCALE_PANEL.h, 0.82, 1.16, 0.355, '#bfffd8', {glow: true})
  lamp(b, 0.02, 0.96, 1.04, 0.35, GO)
})
define('wrapper', b => {
  // turntable with a half-wrapped pallet, mast and film carriage behind
  b.cyl(0.82, 0.09, -0.2, 0.045, 0, {c: SLATE2, n: 16})
  b.cyl(0.74, 0.04, -0.2, 0.11, 0, {c: STEEL, n: 16})
  b.ring(0.79, 0.025, -0.2, 0.095, 0, {c: YELLOW, rx: PI / 2, m: 3, n: 16})
  cheapPallet(b, -0.2, 0.13, 0, 1.0, 0.86)
  for (let j = 0; j < 3; j++)
    for (const x of [-0.44, 0.04]) carton(b, 0.46, 0.36, 0.76, x, 0.27 + j * 0.365, 0, (j + (x > 0)) % 2 ? CARD2 : CARD, {label: j === 2})
  box(b, 1.02, 0.72, 0.82, -0.2, 0.66, 0, '#cfeaff', {glass: true})
  run(b, [[-0.71, 1.02, -0.41], [0.31, 1.02, -0.41]], 0.008, '#e8fbff', 3)
  quad(b, [0.31, 0.82, -0.41], [0.62, 0.9, 0.32], [0.62, 1.22, 0.32], [0.31, 1.02, -0.41], '#cfeaff', {glass: true})
  quad(b, [0.31, 1.02, -0.41], [0.62, 1.22, 0.32], [0.62, 0.9, 0.32], [0.31, 0.82, -0.41], '#cfeaff', {glass: true})
  chamferBox(b, 0.36, 0.12, 0.5, 0.82, 0.06, 0.35, DARK, {r: 0.03})
  box(b, 0.16, 2.1, 0.16, 0.86, 1.1, 0.35, BLUE)
  chamferBox(b, 0.24, 0.14, 0.24, 0.86, 2.2, 0.35, ORANGE, {r: 0.05})
  lamp(b, 0.045, 0.86, 2.31, 0.35, WAIT)
  chamferBox(b, 0.24, 0.42, 0.3, 0.7, 1.06, 0.35, ORANGE, {r: 0.06})
  b.cyl(0.075, 0.4, 0.6, 1.06, 0.22, {c: '#dff3ff', n: 10})
  b.cyl(0.04, 0.48, 0.6, 1.06, 0.22, {c: CARD2, n: 6})
  chamferBox(b, 0.2, 0.26, 0.08, 0.86, 1.55, 0.24, SLATE, {r: 0.025})
  lamp(b, 0.022, 0.86, 1.62, 0.19, GO)
  disc(b, 0.03, 0.04, 0.86, 1.5, 0.19, RED, {n: 8})
})
export const QUARANTINE_PANEL = {x: 0, y: 2.02, w: 0.9, h: 0.22, z: -0.67}
define('quarantine', b => {
  for (const x of [-0.97, 0, 0.97])
    for (const z of [-0.57, 0.57]) {
      box(b, 0.06, 1.86, 0.06, x, 0.93, z, RED)
      chamferBox(b, 0.12, 0.14, 0.12, x, 0.07, z, DARK, {r: 0.03})
    }
  for (const y of [0.14, 0.9]) {
    box(b, 1.94, 0.04, 1.14, 0, y, 0, SLATE)
    box(b, 1.96, 0.06, 0.03, 0, y, -0.585, YELLOW)
  }
  box(b, 2.0, 0.07, 1.2, 0, 1.88, 0, RED)
  // red mesh on front, back and ends
  for (const z of [-0.6, 0.6]) {
    for (let i = 1; i < 14; i++) {
      if (i === 7) continue
      const x = -0.97 + i * 0.139
      rod(b, [x, 0.16, z], [x, 1.86, z], 0.006, RED, 3)
    }
    for (const y of [0.5, 1.25, 1.6]) rod(b, [-0.97, y, z], [0.97, y, z], 0.008, RED, 3)
  }
  for (const x of [-0.99, 0.99]) {
    for (let i = 1; i < 8; i++) rod(b, [x, 0.16, -0.57 + i * 0.142], [x, 1.86, -0.57 + i * 0.142], 0.006, RED, 3)
  }
  carton(b, 0.5, 0.34, 0.5, -0.55, 0.16, 0, CARD)
  carton(b, 0.4, 0.28, 0.46, 0.4, 0.16, 0.05, CARD2, {ry: 0.2})
  carton(b, 0.44, 0.3, 0.44, -0.3, 0.92, 0, CARD2, {ry: -0.15})
  sack(b, 0.45, 0.92, 0, 0.2, PINK)
  chamferBox(b, 0.14, 0.18, 0.07, 0, 1.02, -0.62, YELLOW, {r: 0.02})
  b.ring(0.045, 0.012, 0, 1.13, -0.62, {c: STEEL, arc: PI, m: 4, n: 8})
  plate(b, QUARANTINE_PANEL, RED2, 0.05)
  lamp(b, 0.05, 0.85, 2.0, -0.55, STOP)
  rod(b, [0.85, 1.9, -0.55], [0.85, 1.98, -0.55], 0.02, DARK)
})
export const RETURNS_PANELS = [-0.72, 0, 0.72].map(x => ({x, y: 1.68, w: 0.5, h: 0.22, z: -0.06}))
define('returns', b => {
  chamferBox(b, 2.3, 0.08, 0.72, 0, 0.04, 0.06, DARK)
  chamferBox(b, 2.3, 0.86, 0.66, 0, 0.51, 0.06, BLUE, {r: 0.06})
  chamferBox(b, 2.44, 0.09, 0.82, 0, 0.99, 0.02, WOOD, {r: 0.03})
  chamferBox(b, 2.34, 0.1, 0.1, 0, 0.9, -0.31, ORANGE, {r: 0.04})
  // splash wall with three chutes, each its own colour and hood
  chamferBox(b, 2.3, 1.0, 0.1, 0, 1.5, 0.34, MIDBLUE, {r: 0.03})
  ;[[-0.72, TEAL], [0, AMBER], [0.72, PINK]].forEach(([x, c], i) => {
    chamferBox(b, 0.56, 0.4, 0.06, x, 1.28, 0.27, c, {r: 0.02})
    face(b, 0.44, 0.28, x, 1.26, 0.236, DARK)
    chamferBox(b, 0.58, 0.07, 0.22, x, 1.5, 0.19, c, {r: 0.025})
    quad(b, [x - 0.22, 1.12, 0.23], [x - 0.22, 1.05, 0.06], [x + 0.22, 1.05, 0.06], [x + 0.22, 1.12, 0.23], c)
    plate(b, RETURNS_PANELS[i], c, 0.035)
    lamp(b, 0.028, x, 1.9, 0.26, i === 1 ? WAIT : GO)
    // bin below the counter for each
    tub(b, x, 0.1, -0.3, 0.46, 0.2, 0.54, 0.24, 0.5, c, mix(c, DARK, 0.45), mix(c, WHITE, 0.35), 0.02)
    face(b, 0.2, 0.09, x, 0.4, -0.42, WHITE)
    for (let j = 0; j <= i; j++) face(b, 0.03, 0.07, x - 0.06 + j * 0.05, 0.24, -0.414, DARK)
  })
  carton(b, 0.32, 0.22, 0.28, -0.36, 1.035, -0.1, CARD, {ry: 0.3})
  sack(b, 0.38, 1.035, -0.08, 0.13, VIOLET)
  chamferBox(b, 0.12, 0.05, 0.12, 0.96, 1.06, -0.12, SLATE)
  b.lathe([[0.05, 0], [0.03, 0.05], [0.001, 0.07]], 0.96, 1.08, -0.12, {c: POP, n: 8})
})

// ======================================================================== orders
const PW = {cols: 6, rows: 4, w: 0.34, h: 0.36, x0: -0.985, dx: 0.394, y0: 0.34, dy: 0.44}
export const PUTWALL = Array.from({length: 24}, (_, i) => ({
  x: PW.x0 + PW.dx * (i % 6),
  y: PW.y0 + PW.dy * ((i / 6) | 0),
  w: PW.w,
  h: PW.h,
  z: -0.25,
}))
define('putwall', b => {
  for (const x of [-1.19, 1.19]) {
    chamferBox(b, 0.1, 2.06, 0.52, x, 1.04, 0, ORANGE, {r: 0.035})
    foot(b, x, -0.19, 0.13)
    foot(b, x, 0.19, 0.13)
  }
  chamferBox(b, 2.46, 0.09, 0.54, 0, 2.1, 0, ORANGE, {r: 0.035})
  box(b, 2.3, 0.08, 0.5, 0, 0.09, 0, SLATE2)
  for (let j = 0; j <= 4; j++) box(b, 2.3, 0.04, 0.46, 0, 0.14 + j * 0.44, 0, BLUE)
  for (let i = 1; i < 6; i++) box(b, 0.035, 1.76, 0.44, -1.182 + i * 0.394, 1.02, 0, MIDBLUE)
  face(b, 2.3, 1.76, 0, 1.02, 0.225, NAVY)
  rear(b, 2.3, 1.9, 0, 1.07, 0.23, SLATE)
  PUTWALL.forEach((s, i) => {
    // light and tab on the lip above each slot
    const y = s.y + 0.21
    box(b, 0.14, 0.045, 0.03, s.x, y, -0.245, DARK)
    face(b, 0.07, 0.028, s.x, y, -0.262, [GO, WAIT, GO, '#3b4a5c', CYAN][(i * 7) % 5], {glow: (i * 7) % 5 !== 3})
    const f = (i * 5) % 7
    if (f < 2) tub(b, s.x, s.y - 0.18, -0.03, 0.27, 0.34, 0.31, 0.4, 0.17, f ? TEAL : ORANGE, f ? TEAL2 : ORANGE2, PALE, 0.016)
    else if (f === 2) carton(b, 0.24, 0.2, 0.3, s.x, s.y - 0.18, -0.04, CARD, {label: false})
    else if (f === 3) {
      chamferBox(b, 0.2, 0.22, 0.14, s.x, s.y - 0.07, -0.08, PALE, {top: [0.8, 0.4], r: 0.025})
      face(b, 0.09, 0.06, s.x, s.y - 0.08, -0.153, PINK)
    }
  })
})
export const PACKLINE_SCREENS = [-0.55, 1.25].map(x => ({x, y: 1.36, w: 0.44, h: 0.28, z: 0.16}))
define('packline', b => {
  for (const x of [-1.96, -0.66, 0.66, 1.96]) {
    for (const z of [-0.4, 0.22]) box(b, 0.07, 0.9, 0.07, x, 0.45, z, BLUE)
    foot(b, x, -0.4, 0.13)
    foot(b, x, 0.22, 0.13)
  }
  chamferBox(b, 4.06, 0.08, 0.8, 0, 0.93, -0.1, WOOD, {r: 0.025})
  chamferBox(b, 4.0, 0.09, 0.06, 0, 0.86, -0.5, ORANGE, {r: 0.02})
  box(b, 3.95, 0.03, 0.5, 0, 0.34, -0.08, SLATE)
  // takeaway belt behind, and the box store on tall posts over it
  conveyor(b, [[-2, 0.56], [2, 0.56]], {w: 0.4, h: 0.82})
  slats(b, -2, 2, 0.56, 0.38, 0.82)
  for (const x of [-1.96, 0, 1.96]) {
    box(b, 0.08, 2.3, 0.08, x, 1.15, 0.88, BLUE)
    foot(b, x, 0.88, 0.14)
  }
  for (const y of [1.78, 2.14]) {
    box(b, 4, 0.035, 0.5, 0, y, 0.68, SLATE)
    box(b, 4, 0.05, 0.02, 0, y - 0.01, 0.43, ORANGE)
  }
  chamferBox(b, 4.04, 0.09, 0.12, 0, 2.34, 0.86, ORANGE, {r: 0.035})
  b.box(3.6, 0.03, 0.07, 0, 1.74, 0.5, {c: GLOW, glow: true})
  // flat cartons stood in slots, three sizes
  ;[
    [-1.7, 0.34, 0.26],
    [-1.28, 0.34, 0.26],
    [-0.82, 0.44, 0.3],
    [-0.28, 0.44, 0.3],
    [0.36, 0.54, 0.28],
    [1.02, 0.54, 0.28],
    [1.62, 0.44, 0.3],
  ].forEach(([x, w, h], i) => {
    for (let k = 0; k < 3; k++) box(b, w, h - k * 0.015, 0.04, x, 1.8 + h / 2 - k * 0.008, 0.52 + k * 0.06, k % 2 ? CARD2 : CARD)
    face(b, w * 0.3, 0.05, x, 1.86, 0.497, WHITE)
  })
  for (const [x, c] of [[-1.55, CARD], [-0.95, CARD2], [0.1, CARD], [1.5, CARD2]])
    carton(b, 0.34, 0.22, 0.3, x, 2.16, 0.66, c, {plain: true})
  for (const s of [0, 1]) {
    const x = s ? 1.25 : -0.55,
      sc = PACKLINE_SCREENS[s]
    // screen on an arm
    rod(b, [x, 0.97, 0.24], [x, 1.24, 0.22], 0.028, STEEL2, 6)
    chamferBox(b, 0.5, 0.34, 0.05, x, sc.y, 0.19, DARK, {r: 0.015})
    face(b, sc.w, sc.h, x, sc.y, sc.z, '#2a6d82', {glow: true})
    // open carton on the mat
    chamferBox(b, 0.72, 0.015, 0.5, x - 0.3, 0.977, -0.17, TEAL2)
    tub(b, x - 0.32, 0.985, -0.17, 0.4, 0.32, 0.4, 0.32, 0.2, CARD, CARD2, TAPE, 0.012)
    for (const k of [-1, 1])
      quad(
        b,
        [x - 0.52, 1.185, -0.17 + k * 0.16],
        [x - 0.12, 1.185, -0.17 + k * 0.16],
        [x - 0.12, 1.14, -0.17 + k * 0.27],
        [x - 0.52, 1.14, -0.17 + k * 0.27],
        CARD2,
      )
    // tape gun and label printer
    chamferBox(b, 0.2, 0.05, 0.09, x + 0.14, 1.0, -0.33, DARK)
    b.cyl(0.075, 0.05, x + 0.12, 1.09, -0.33, {c: TAPE, rx: PI / 2, n: 10})
    b.cyl(0.03, 0.065, x + 0.12, 1.09, -0.33, {c: ORANGE, rx: PI / 2, n: 6})
    chamferBox(b, 0.27, 0.2, 0.28, x + 0.45, 1.07, -0.02, SLATE, {r: 0.05})
    face(b, 0.19, 0.025, x + 0.45, 1.09, -0.163, DARK)
    quad(b, [x + 0.38, 1.08, -0.164], [x + 0.52, 1.08, -0.164], [x + 0.52, 0.99, -0.22], [x + 0.38, 0.99, -0.22], WHITE)
    lamp(b, 0.016, x + 0.55, 1.14, -0.16, GO)
    // floor mat for the packer
    chamferBox(b, 1.1, 0.02, 0.6, x - 0.1, 0.01, -0.86, DARK)
    top(b, 0.98, 0.48, x - 0.1, 0.023, -0.86, '#3b3650')
  }
  chamferBox(b, 0.5, 0.12, 0.34, -1.6, 1.03, -0.1, TEAL, {r: 0.03})
  for (let i = 0; i < 3; i++) carton(b, 0.2, 0.1, 0.18, 0.3 + i * 0.02, 0.97 + i * 0.1, -0.05, CARD, {plain: i < 2})
})
export const ORDERBOARD_PANELS = [-1.22, 0, 1.22].map(x => ({x, y: 2.95, w: 1.06, h: 0.74, z: -0.085}))
define('orderboard', b => {
  for (const p of ORDERBOARD_PANELS) {
    plate(b, p, NAVY, 0.09)
    for (const s of [-1, 1]) chamferBox(b, 0.12, 0.12, 0.13, p.x + s * 0.54, p.y - 0.37, -0.02, DARK, {r: 0.04})
  }
  // one rounded header carries all three, with a status lamp over each
  chamferBox(b, 3.86, 0.18, 0.2, 0, 3.48, -0.01, ORANGE, {r: 0.07})
  ORDERBOARD_PANELS.forEach((p, i) => {
    const c = [GO, WAIT, CYAN][i]
    chamferBox(b, 0.34, 0.09, 0.1, p.x, 3.6, -0.02, SLATE, {r: 0.03})
    for (let k = 0; k <= i; k++) lamp(b, 0.038, p.x - 0.05 * i + k * 0.1, 3.6, -0.085, c)
    box(b, 0.9, 0.025, 0.03, p.x, 2.5, -0.04, mix(c, DARK, 0.1))
  })
  for (const x of [-1.9, 1.9]) {
    chamferBox(b, 0.14, 1.1, 0.16, x, 3.02, 0, ORANGE, {r: 0.05})
    chamferBox(b, 0.2, 0.14, 0.22, x, 2.46, 0, DARK, {r: 0.05})
  }
  for (const x of [-1.5, 1.5]) {
    rod(b, [x, 3.56, 0], [x, 4.2, 0], 0.022, STEEL, 6)
    chamferBox(b, 0.18, 0.05, 0.18, x, 4.2, 0, SLATE)
  }
})
export const HANDOFF_PANEL = {x: 0, y: 0.6, w: 1.1, h: 0.3, z: -0.44}
define('handoff', b => {
  chamferBox(b, 2.96, 0.1, 0.6, 0, 0.05, -0.08, DARK)
  chamferBox(b, 2.94, 0.88, 0.56, 0, 0.54, -0.08, BLUE, {r: 0.09})
  chamferBox(b, 3.1, 0.09, 0.76, 0, 1.02, -0.1, WOOD, {r: 0.035})
  for (const x of [-1.47, 1.47]) chamferBox(b, 0.14, 0.96, 0.62, x, 0.5, -0.08, ORANGE, {r: 0.06})
  // ribbed felt front either side of the blank panel
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) chamferBox(b, 0.1, 0.6, 0.04, s * (0.74 + i * 0.14), 0.55, -0.37, TEAL, {r: 0.015})
  plate(b, HANDOFF_PANEL, ORANGE, 0.06)
  chamferBox(b, 2.8, 0.07, 0.1, 0, 0.16, -0.4, YELLOW, {r: 0.025})
  b.box(2.7, 0.025, 0.03, 0, 0.95, -0.385, {c: GLOW, glow: true})
  // on the counter: screen, bell and a bag ready to go
  rod(b, [-0.9, 1.06, 0], [-0.9, 1.24, 0.02], 0.025, STEEL2, 6)
  chamferBox(b, 0.4, 0.28, 0.05, -0.9, 1.34, 0.02, DARK, {r: 0.015})
  face(b, 0.34, 0.22, -0.9, 1.34, -0.008, '#2a6d82', {glow: true})
  rear(b, 0.3, 0.18, -0.9, 1.34, 0.048, ORANGE)
  b.lathe([[0.08, 0], [0.07, 0.05], [0.02, 0.09], [0.001, 0.1]], 0.75, 1.065, -0.22, {c: STEEL, n: 10})
  lamp(b, 0.022, 0.75, 1.18, -0.22, POP)
  const bag = (x, y, z, c, s = 1) => {
    chamferBox(b, 0.34 * s, 0.34 * s, 0.2 * s, x, y + 0.17 * s, z, c, {top: [0.85, 0.6], r: 0.03})
    run(
      b,
      [[x - 0.08 * s, y + 0.33 * s, z], [x - 0.05 * s, y + 0.43 * s, z], [x + 0.05 * s, y + 0.43 * s, z], [x + 0.08 * s, y + 0.33 * s, z]],
      0.012,
      WOOD2,
      3,
    )
    face(b, 0.12 * s, 0.09 * s, x, y + 0.17 * s, z - 0.1 * s - 0.004, WHITE)
  }
  bag(0.2, 1.065, -0.08, CARD)
  // rear order shelf
  for (const x of [-1.44, 0, 1.44]) {
    box(b, 0.06, 1.9, 0.06, x, 0.95, 0.82, ORANGE)
    foot(b, x, 0.82, 0.12)
  }
  for (const y of [0.5, 1.02, 1.54]) {
    box(b, 2.94, 0.035, 0.4, 0, y, 0.72, SLATE)
    box(b, 2.94, 0.05, 0.02, 0, y - 0.01, 0.51, BLUE)
  }
  chamferBox(b, 3.0, 0.09, 0.46, 0, 1.92, 0.72, ORANGE, {r: 0.035})
  ;[CARD, PALE, CARD2, TEAL, CARD, PINK].forEach((c, i) => bag(-1.18 + i * 0.47, i % 2 ? 1.56 : 1.04, 0.72, c, 0.95))
  for (const [x, c] of [[-0.9, CARD], [-0.1, CARD2], [0.95, CARD]])
    carton(b, 0.42, 0.3, 0.32, x, 0.52, 0.72, c)
})
export const LOCKER_DOORS = [],
  LOCKERS_PANEL = {x: 0, y: 2.0, w: 1.0, h: 0.12, z: -0.33}
{
  const COLS = [7, 4, 2, 4, 7],
    H = 1.74
  COLS.forEach((n, i) => {
    for (let j = 0; j < n; j++)
      LOCKER_DOORS.push({
        x: -0.928 + i * 0.464,
        y: 0.16 + (H / n) * (j + 0.5),
        w: 0.436,
        h: H / n - 0.028,
        z: -0.3,
        size: n === 7 ? 'S' : n === 4 ? 'M' : 'L',
      })
  })
}
define('lockers_pick', b => {
  chamferBox(b, 2.34, 0.14, 0.54, 0, 0.07, 0, DARK)
  box(b, 2.32, 1.78, 0.56, 0, 1.03, 0.01, SLATE2)
  for (const x of [-1.18, 1.18]) chamferBox(b, 0.08, 2.0, 0.62, x, 1.03, 0, ORANGE, {r: 0.03})
  chamferBox(b, 2.44, 0.22, 0.64, 0, 2.0, 0, ORANGE, {r: 0.07})
  plate(b, LOCKERS_PANEL, NAVY, 0.03)
  LOCKER_DOORS.forEach((d, i) => {
    const c = d.size === 'L' ? ORANGE : d.size === 'M' ? MIDBLUE : mix(MIDBLUE, PALE, 0.3)
    chamferBox(b, d.w, d.h, 0.05, d.x, d.y, -0.28, c)
    face(b, 0.1, 0.045, d.x - d.w * 0.28, d.y + d.h / 2 - 0.05, -0.308, BLANK)
    box(b, 0.025, Math.min(0.14, d.h * 0.45), 0.03, d.x + d.w * 0.34, d.y, -0.318, DARK)
    face(b, 0.03, 0.03, d.x + d.w * 0.34, d.y + d.h / 2 - 0.05, -0.308, [GO, WAIT, GO][i % 3], {glow: true})
  })
})

function hold(b, frozen) {
  const c = frozen ? FROST : TEAL,
    inner = frozen ? '#3d4a78' : '#1e5560'
  chamferBox(b, 1.2, 0.14, 0.7, 0, 0.07, 0, DARK)
  for (const x of [-0.57, 0.57]) chamferBox(b, 0.07, 1.9, 0.66, x, 1.1, 0, c, {r: 0.025})
  chamferBox(b, 1.22, 0.26, 0.72, 0, 2.17, 0, c, {r: 0.07})
  box(b, 1.08, 0.14, 0.64, 0, 0.21, 0, SLATE)
  face(b, 1.08, 1.76, 0, 1.16, 0.3, inner)
  rear(b, 1.1, 1.9, 0, 1.14, 0.33, SLATE2)
  b.box(1.0, 0.03, 0.05, 0, 2.02, -0.22, {c: frozen ? '#e8ecff' : '#d8fff6', glow: true})
  for (let j = 0; j < 4; j++) {
    const y = 0.3 + j * 0.43
    box(b, 1.06, 0.02, 0.5, 0, y, 0.03, STEEL)
    for (let i = 0; i < 4; i++) {
      if ((i + j * 3) % 5 === 2) continue
      const x = -0.39 + i * 0.26,
        h = 0.22 + ((i + j) % 3) * 0.04
      if (frozen) chamferBox(b, 0.2, h * 0.8, 0.3, x, y + h * 0.4 + 0.01, 0.03, [PALE, '#e8ecff', FROST][(i + j) % 3])
      else chamferBox(b, 0.2, h, 0.2, x, y + h / 2 + 0.01, 0.02, [CARD, PALE, CARD2][(i + j) % 3], {top: [0.85, 0.45], r: 0.02})
      face(b, 0.09, 0.06, x, y + 0.1, frozen ? -0.123 : -0.086, frozen ? VIOLET : TEAL)
    }
  }
  // glass door with frame and handle
  for (const x of [-0.505, 0.505]) box(b, 0.05, 1.74, 0.04, x, 1.17, -0.32, IVORY)
  for (const y of [0.32, 2.02]) box(b, 1.06, 0.05, 0.04, 0, y, -0.32, IVORY)
  face(b, 0.96, 1.66, 0, 1.17, -0.325, frozen ? '#dfe6ff' : '#d6f6ff', {glass: true})
  for (const [x, w] of [[-0.36, 0.07], [-0.22, 0.03]])
    quad(b, [x, 0.45, -0.33], [x + w, 0.45, -0.33], [x + w + 0.2, 1.85, -0.33], [x + 0.2, 1.85, -0.33], WHITE, {glass: true})
  if (frozen)
    for (const [x, y, s] of [[-0.49, 0.35, 1], [0.49, 0.35, -1], [0.49, 1.99, -1]]) {
      const u = y > 1 ? -1 : 1
      b.tri(
        ...(s * u > 0
          ? [[x, y, -0.34], [x + s * 0.24, y, -0.34], [x, y + u * 0.3, -0.34]]
          : [[x, y, -0.34], [x, y + u * 0.3, -0.34], [x + s * 0.24, y, -0.34]]),
        {c: WHITE},
      )
    }
  run(b, [[0.42, 0.9, -0.34], [0.42, 0.9, -0.39], [0.42, 1.4, -0.39], [0.42, 1.4, -0.34]], 0.018, DARK, 5)
  face(b, 0.24, 0.1, 0.34, 2.17, -0.366, '#0d1420')
  face(b, 0.14, 0.04, 0.34, 2.17, -0.368, frozen ? FROST : CYAN, {glow: true})
  for (let k = 0; k < (frozen ? 3 : 2); k++) face(b, 0.035, 0.09, -0.5 + k * 0.065, 0.09, -0.355, c)
  plate(b, HOLD_PANEL, SLATE, 0.02)
}
export const HOLD_PANEL = {x: -0.14, y: 2.17, w: 0.56, h: 0.13, z: -0.385}
define('chillhold', b => hold(b, false))
define('frozenhold', b => hold(b, true))

// ======================================================================== crew life
export const TIMECLOCK_PANEL = {x: -0.12, y: 1.82, w: 0.5, h: 0.14, z: -0.06}
define('timeclock', b => {
  chamferBox(b, 0.5, 0.05, 0.34, 0, 0.025, 0.02, DARK)
  box(b, 0.09, 1.0, 0.07, 0, 0.52, 0.08, BLUE)
  chamferBox(b, 0.46, 0.62, 0.18, -0.06, 1.32, 0.04, ORANGE, {r: 0.08})
  face(b, 0.3, 0.2, -0.06, 1.45, -0.054, '#2a6d82', {glow: true})
  face(b, 0.18, 0.04, -0.06, 1.47, -0.058, '#d8fff6', {glow: true})
  disc(b, 0.075, 0.04, -0.06, 1.2, -0.065, SLATE, {n: 12})
  disc(b, 0.048, 0.05, -0.06, 1.2, -0.068, GO, {n: 10, glow: true})
  face(b, 0.2, 0.022, -0.06, 1.07, -0.054, DARK)
  // card rack
  chamferBox(b, 0.2, 0.62, 0.07, 0.3, 1.32, 0.08, SLATE)
  for (let i = 0; i < 5; i++) {
    box(b, 0.12, 0.1, 0.015, 0.3, 1.09 + i * 0.115, 0.035, [WHITE, PALE, TAPE][i % 3], {rz: i % 2 ? 0.07 : -0.04})
    box(b, 0.17, 0.05, 0.04, 0.3, 1.06 + i * 0.115, 0.025, BLUE)
  }
  box(b, 0.06, 0.26, 0.05, 0, 1.68, 0.08, BLUE)
  plate(b, TIMECLOCK_PANEL, BLUE, 0.04)
})
define('keycabinet', b => {
  chamferBox(b, 0.8, 0.66, 0.1, 0, 1.4, 0.06, BLUE, {r: 0.03})
  face(b, 0.72, 0.58, 0, 1.4, 0.006, SLATE2)
  for (let j = 0; j < 3; j++) {
    const y = 1.6 - j * 0.18
    box(b, 0.68, 0.022, 0.03, 0, y, -0.005, STEEL)
    for (let i = 0; i < 5; i++) {
      if ((i * 2 + j) % 5 === 0) continue
      const x = -0.27 + i * 0.135
      face(b, 0.04, 0.04, x, y - 0.035, -0.022, STEEL)
      face(b, 0.02, 0.02, x, y - 0.035, -0.023, SLATE2)
      box(b, 0.016, 0.07, 0.012, x, y - 0.085, -0.022, AMBER)
      box(b, 0.05, 0.055, 0.02, x, y - 0.04 - 0.095, -0.024, [PINK, TEAL, POP, VIOLET, ORANGE][(i + j * 2) % 5])
    }
  }
  b.at(-0.4, 0, 0, 0, () => {
    b.at(0, 0, 0, 0.55, () => {
      chamferBox(b, 0.42, 0.66, 0.035, -0.21, 1.4, 0, ORANGE)
      face(b, 0.3, 0.5, -0.21, 1.4, -0.022, PALE, {glass: true})
    })
  })
  for (const y of [1.16, 1.64]) b.cyl(0.018, 0.09, -0.4, y, 0, {c: DARK, n: 6})
  chamferBox(b, 0.86, 0.08, 0.16, 0, 1.77, 0.03, ORANGE, {r: 0.025})
  lamp(b, 0.02, 0.32, 1.12, 0, GO)
  box(b, 0.06, 1.06, 0.05, 0, 0.54, 0.08, BLUE)
  chamferBox(b, 0.46, 0.05, 0.3, 0, 0.025, 0.05, DARK)
})

// a tunic with a collar and two pairs of sleeves, hanging from y
function tunic(b, x, y, c, trim, dz) {
  run(b, [[x, y + 0.02, 0], [x, y - 0.08, dz]], 0.008, STEEL2, 3)
  b.at(x, y, dz, -0.3, () => {
    run(b, [[-0.17, -0.15, 0], [0, -0.08, 0], [0.17, -0.15, 0]], 0.012, STEEL2, 3)
    // a flared tunic with its sleeves hanging away from the body, seen front and back
    const flat = (pts, col, t = 0.025) => {
      for (const s of [-1, 1]) {
        const P = i => [pts[i][0], pts[i][1], s * t]
        if (s < 0) quad(b, P(0), P(1), P(2), P(3), col)
        else quad(b, P(1), P(0), P(3), P(2), col)
      }
      for (let i = 0; i < 4; i++) {
        const [u, v] = pts[i],
          [m, n] = pts[(i + 1) % 4]
        both(b, [u, v, -t], [m, n, -t], [m, n, t], [u, v, t], mix(col, DARK, 0.25))
      }
    }
    flat([[-0.19, -0.74], [0.19, -0.74], [0.14, -0.14], [-0.14, -0.14]], c, 0.035)
    for (const s of [-1, 1]) {
      const q = [[s * 0.12, -0.15], [s * 0.25, -0.55], [s * 0.18, -0.58], [s * 0.1, -0.3]]
      flat(s > 0 ? q.reverse() : q, mix(c, DARK, 0.1))
      quad(
        b,
        ...(s < 0
          ? [[-0.25, -0.55, -0.028], [-0.18, -0.58, -0.028], [-0.165, -0.53, -0.028], [-0.235, -0.5, -0.028]]
          : [[0.18, -0.58, -0.028], [0.25, -0.55, -0.028], [0.235, -0.5, -0.028], [0.165, -0.53, -0.028]]),
        trim,
      )
    }
    b.tri([-0.07, -0.14, -0.038], [0, -0.29, -0.038], [0.07, -0.14, -0.038], {c: trim})
    b.tri([-0.035, -0.14, -0.04], [0, -0.22, -0.04], [0.035, -0.14, -0.04], {c: DARK})
    face(b, 0.35, 0.075, 0, -0.52, -0.038, trim)
    face(b, 0.37, 0.04, 0, -0.71, -0.038, trim)
  })
}

function rail(b, w, h, c) {
  for (const s of [-1, 1]) {
    box(b, 0.05, h, 0.05, (s * w) / 2, h / 2, 0, c)
    box(b, 0.06, 0.05, 0.56, (s * w) / 2, 0.06, 0, c)
    for (const z of [-0.24, 0.24]) wheel(b, (s * w) / 2, z, 0.035)
  }
  rod(b, [-w / 2, h, 0], [w / 2, h, 0], 0.024, STEEL, 6)
  for (const s of [-1, 1]) chamferBox(b, 0.09, 0.09, 0.09, (s * w) / 2, h, 0, ORANGE, {r: 0.03})
}
define('uniformrail', b => {
  rail(b, 1.5, 1.62, BLUE)
  box(b, 1.44, 0.03, 0.42, 0, 0.24, 0, SLATE)
  for (let i = 0; i < 4; i++)
    tunic(b, -0.49 + i * 0.33, 1.6, [ORANGE, MIDBLUE, TEAL, ORANGE][i], [PALE, ORANGE, POP, PALE][i], i % 2 ? 0.07 : -0.05)
  for (const x of [-0.45, 0.1, 0.5]) chamferBox(b, 0.3, 0.1, 0.3, x, 0.31, 0, x > 0 ? TEAL : ORANGE, {r: 0.035})
})
define('bootrack', b => {
  for (const x of [-0.66, 0.66]) {
    box(b, 0.05, 0.86, 0.42, x, 0.43, 0, BLUE)
    chamferBox(b, 0.09, 0.05, 0.48, x, 0.025, 0, DARK)
  }
  for (const y of [0.12, 0.5]) {
    for (const z of [-0.14, 0.14]) rod(b, [-0.66, y, z], [0.66, y, z], 0.022, STEEL, 5)
    box(b, 1.3, 0.015, 0.4, 0, y - 0.06, 0, SLATE)
  }
  chamferBox(b, 1.4, 0.06, 0.46, 0, 0.88, 0, ORANGE, {r: 0.02})
  // wide three-toed boots, in pairs
  for (const [j, y] of [[0, 0.14], [1, 0.52]])
    for (let p = 0; p < 3; p++) {
      const x0 = -0.44 + p * 0.44,
        c = [[TEAL, AMBER, SLATE2], [ORANGE, SLATE2, TEAL]][j][p]
      for (const s of [-1, 1]) {
        const x = x0 + s * 0.085
        chamferBox(b, 0.13, 0.2, 0.14, x, y + 0.13, 0.05, c, {r: 0.045})
        box(b, 0.145, 0.075, 0.22, x, y + 0.05, -0.03, c)
        for (const t of [-1, 1]) face(b, 0.038, 0.05, x + t * 0.035, y + 0.033, -0.145, DARK)
        face(b, 0.145, 0.02, x, y + 0.008, -0.146, DARK)
        top(b, 0.12, 0.13, x, y + 0.232, 0.05, DARK)
        face(b, 0.135, 0.03, x, y + 0.218, -0.024, PALE)
      }
    }
})
export const LOCKERBANK_PANELS = Array.from({length: 6}, (_, i) => ({x: -0.75 + i * 0.3, y: 1.62, w: 0.14, h: 0.08, z: -0.262}))
define('lockerbank', b => {
  chamferBox(b, 1.82, 0.12, 0.46, 0, 0.06, 0, DARK)
  box(b, 1.8, 1.76, 0.46, 0, 0.99, 0.01, SLATE)
  for (let i = 0; i < 6; i++) {
    const x = -0.75 + i * 0.3,
      c = i % 3 === 1 ? ORANGE : MIDBLUE
    chamferBox(b, 0.284, 1.72, 0.05, x, 0.99, -0.23, c)
    for (let k = 0; k < 3; k++) face(b, 0.15, 0.022, x, 1.8 - k * 0.05, -0.258, DARK)
    for (let k = 0; k < 2; k++) face(b, 0.15, 0.022, x, 0.3 + k * 0.05, -0.258, DARK)
    chamferBox(b, 0.035, 0.16, 0.04, x + 0.09, 1.05, -0.27, STEEL)
    face(b, 0.14, 0.08, x, 1.62, -0.261, BLANK)
    lamp(b, 0.015, x + 0.09, 1.19, -0.262, i % 4 === 2 ? STOP : GO)
  }
  chamferBox(b, 1.9, 0.12, 0.52, 0, 1.93, 0, ORANGE, {r: 0.045})
  carton(b, 0.4, 0.22, 0.34, -0.5, 1.99, 0, CARD)
  chamferBox(b, 0.44, 0.18, 0.3, 0.4, 2.08, 0, TEAL, {r: 0.07})
})
define('kitchen', b => {
  chamferBox(b, 2.96, 0.1, 0.54, 0, 0.05, 0.03, DARK)
  for (let i = 0; i < 5; i++) {
    const x = -1.2 + i * 0.6
    chamferBox(b, 0.59, 0.76, 0.6, x, 0.49, 0, i === 2 ? ORANGE : MIDBLUE, {r: 0.035})
    rod(b, [x - 0.14, 0.76, -0.33], [x + 0.14, 0.76, -0.33], 0.018, STEEL, 5)
    if (i === 3) {
      face(b, 0.42, 0.34, x, 0.46, -0.303, DARK)
      face(b, 0.3, 0.2, x, 0.46, -0.306, '#ffb060', {glow: true})
    }
  }
  chamferBox(b, 3.06, 0.07, 0.68, 0, 0.91, 0, WOOD, {r: 0.025})
  // hob with two glowing rings and a pot
  chamferBox(b, 0.72, 0.02, 0.48, -0.75, 0.955, 0, DARK)
  for (const x of [-0.92, -0.58]) b.ring(0.11, 0.016, x, 0.972, 0, {c: '#ff9a52', rx: PI / 2, m: 3, n: 12, glow: true})
  b.lathe([[0.1, 0], [0.14, 0.03], [0.14, 0.17], [0.15, 0.19], [0.1, 0.21], [0.03, 0.23], [0.03, 0.26]], -0.92, 0.975, 0, {c: TEAL, n: 10})
  for (const s of [-1, 1]) chamferBox(b, 0.07, 0.025, 0.06, -0.92 + s * 0.17, 1.13, 0, DARK)
  // sink and tap
  tub(b, 0.62, 0.83, -0.02, 0.52, 0.38, 0.58, 0.44, 0.12, STEEL, STEEL2, WHITE, 0.03)
  run(b, [[0.62, 0.94, 0.24], [0.62, 1.24, 0.22], [0.62, 1.24, 0.05], [0.62, 1.17, 0]], 0.024, STEEL, 6)
  for (const s of [-1, 1]) b.cyl(0.025, 0.07, 0.62 + s * 0.12, 0.98, 0.23, {c: s < 0 ? RED : BLUE, n: 6})
  // splashback, shelf, jars and hanging cups
  chamferBox(b, 3.0, 0.68, 0.05, 0, 1.29, 0.3, PALE)
  for (let i = 1; i < 10; i++) face(b, 0.012, 0.64, -1.5 + i * 0.3, 1.29, 0.273, STEEL)
  chamferBox(b, 3.04, 0.05, 0.3, 0, 1.66, 0.18, WOOD2)
  for (const x of [-1.4, 0, 1.4]) rod(b, [x, 1.5, 0.3], [x, 1.64, 0.06], 0.018, BLUE, 4)
  ;[
    [-1.3, 0.11, 0.24, PINK],
    [-1.05, 0.09, 0.18, AMBER],
    [-0.8, 0.1, 0.28, TEAL],
    [0.2, 0.13, 0.1, ORANGE],
    [0.5, 0.1, 0.2, VIOLET],
    [1.2, 0.14, 0.14, TEAL],
  ].forEach(([x, r, h, c]) => {
    b.cyl(r, h, x, 1.685 + h / 2, 0.18, {c, n: 8})
    b.cyl(r * 0.7, 0.04, x, 1.705 + h, 0.18, {c: WOOD, n: 8})
  })
  for (const [x, c] of [[-0.3, ORANGE], [-0.1, TEAL], [1.0, PINK], [1.25, POP]]) {
    box(b, 0.012, 0.07, 0.012, x, 1.6, 0.06, DARK)
    b.cyl(0.05, 0.09, x, 1.53, 0.06, {c, n: 8})
  }
  b.box(2.7, 0.025, 0.04, 0, 1.63, 0.05, {c: GLOW, glow: true})
  chamferBox(b, 0.3, 0.2, 0.22, 1.2, 1.05, 0.05, IVORY, {r: 0.07})
  lamp(b, 0.02, 1.12, 1.06, -0.07, WAIT)
})
define('coffeebar', b => {
  chamferBox(b, 1.6, 0.09, 0.56, 0, 0.045, 0, DARK)
  chamferBox(b, 1.56, 0.9, 0.56, 0, 0.54, 0, TEAL2, {r: 0.1})
  for (let i = 0; i < 9; i++) chamferBox(b, 0.08, 0.74, 0.035, -0.64 + i * 0.16, 0.54, -0.29, TEAL)
  chamferBox(b, 1.74, 0.08, 0.7, 0, 1.03, -0.03, WOOD, {r: 0.03})
  // the drinks engine: a round brass-bright boiler with two spouts and a dome
  chamferBox(b, 0.56, 0.3, 0.42, -0.4, 1.22, 0.04, ORANGE, {r: 0.08})
  b.lathe([[0.22, 0], [0.24, 0.1], [0.2, 0.24], [0.1, 0.32], [0.001, 0.34]], -0.4, 1.37, 0.04, {c: [ORANGE2, ORANGE], n: 12})
  b.ball(0.045, -0.4, 1.73, 0.04, {c: GLOW, glow: true, detail: 0})
  for (const x of [-0.52, -0.28]) {
    rod(b, [x, 1.24, -0.18], [x, 1.24, -0.25], 0.03, STEEL, 6)
    rod(b, [x, 1.24, -0.25], [x, 1.16, -0.25], 0.022, STEEL, 5)
    b.cyl(0.045, 0.08, x, 1.11, -0.25, {c: WHITE, n: 8})
  }
  disc(b, 0.055, 0.03, -0.4, 1.3, -0.18, IVORY, {n: 10})
  box(b, 0.012, 0.045, 0.01, -0.39, 1.315, -0.2, DARK, {rz: -0.6})
  for (let i = 0; i < 3; i++)
    for (let j = 0; j <= (i % 2) + 1; j++)
      b.cyl(0.052, 0.085, 0.14 + i * 0.13, 1.11 + j * 0.09, 0.08, {c: [PINK, POP, PALE][i], n: 8, r2: 0.062})
  for (const [x, c] of [[0.56, AMBER], [0.72, VIOLET]]) {
    b.cyl(0.065, 0.3, x, 1.22, 0.06, {c: '#d8f4ff', glass: true, n: 8})
    b.cyl(0.055, 0.18, x, 1.16, 0.06, {c, n: 8})
    b.cyl(0.07, 0.05, x, 1.39, 0.06, {c: ORANGE, n: 8})
  }
  b.lathe([[0.001, 0], [0.13, 0.02], [0.16, 0.07]], 0.28, 1.075, -0.18, {c: PALE, n: 10})
  for (const [x, z] of [[0.22, -0.2], [0.33, -0.17], [0.28, -0.24]])
    b.ball(0.045, x, 1.14, z, {c: '#c98a4a', detail: 0})
})
export const VENDING_PANEL = {x: 0, y: 1.98, w: 0.72, h: 0.16, z: -0.44}
define('vending', b => {
  chamferBox(b, 1.04, 0.12, 0.78, 0, 0.06, 0, DARK)
  chamferBox(b, 1.0, 1.86, 0.62, 0, 1.03, 0.06, ORANGE, {r: 0.09})
  chamferBox(b, 1.04, 0.3, 0.76, 0, 2.0, 0, BLUE, {r: 0.11})
  plate(b, VENDING_PANEL, IVORY, 0.04)
  // lit window with shelves of bright things
  face(b, 0.64, 1.22, -0.14, 1.14, -0.256, '#fff1cc', {glow: true})
  for (const x of [-0.48, 0.2]) box(b, 0.05, 1.3, 0.09, x, 1.14, -0.28, SLATE)
  for (const y of [0.5, 1.78]) box(b, 0.73, 0.05, 0.09, -0.14, y, -0.28, SLATE)
  for (let j = 0; j < 4; j++) {
    const y = 0.56 + j * 0.3
    box(b, 0.64, 0.02, 0.07, -0.14, y, -0.29, STEEL2)
    for (let i = 0; i < 4; i++) {
      const x = -0.38 + i * 0.16,
        c = [PINK, TEAL, AMBER, VIOLET, GREEN][(i + j * 2) % 5]
      if (j % 2) b.cyl(0.05, 0.17, x, y + 0.1, -0.3, {c, n: 6})
      else chamferBox(b, 0.11, 0.18, 0.04, x, y + 0.1, -0.3, c)
    }
  }
  face(b, 0.66, 1.24, -0.14, 1.14, -0.335, '#dff6ff', {glass: true})
  chamferBox(b, 0.2, 0.7, 0.03, 0.34, 1.3, -0.26, SLATE)
  face(b, 0.13, 0.09, 0.34, 1.52, -0.278, '#2a6d82', {glow: true})
  for (let i = 0; i < 9; i++) face(b, 0.035, 0.035, 0.295 + (i % 3) * 0.045, 1.36 - ((i / 3) | 0) * 0.055, -0.278, PALE)
  disc(b, 0.03, 0.04, 0.34, 1.1, -0.28, GO, {n: 8, glow: true})
  chamferBox(b, 0.7, 0.22, 0.04, -0.14, 0.3, -0.26, SLATE)
  face(b, 0.58, 0.13, -0.14, 0.3, -0.282, DARK)
})
const mug = (b, x, y, z, c) => {
  b.cyl(0.045, 0.09, x, y + 0.045, z, {c, n: 8})
  b.ring(0.028, 0.008, x + 0.055, y + 0.05, z, {c, m: 3, n: 8})
}

function stool(b, x, z, c) {
  b.cyl(0.19, 0.05, x, 0.025, z, {c: DARK, n: 10})
  b.cyl(0.05, 0.36, x, 0.22, z, {c: STEEL2, n: 6})
  b.lathe([[0.001, 0.38], [0.17, 0.39], [0.2, 0.44], [0.18, 0.49], [0.001, 0.5]], x, 0, z, {c, n: 10})
  b.ring(0.14, 0.012, x, 0.16, z, {c: STEEL, rx: PI / 2, m: 3, n: 10})
}
define('crewtable', b => {
  b.cyl(0.36, 0.06, 0, 0.03, 0, {c: DARK, n: 12})
  b.lathe([[0.09, 0.05], [0.06, 0.2], [0.07, 0.64], [0.16, 0.7]], 0, 0, 0, {c: BLUE, n: 8})
  b.cyl(0.58, 0.07, 0, 0.74, 0, {c: WOOD, n: 16})
  b.ring(0.58, 0.035, 0, 0.74, 0, {c: ORANGE, rx: PI / 2, m: 4, n: 16})
  stool(b, 0, -0.82, TEAL)
  stool(b, 0.82, 0, ORANGE)
  stool(b, 0, 0.82, TEAL)
  stool(b, -0.82, 0, ORANGE)
  mug(b, -0.22, 0.775, -0.2, PINK)
  mug(b, 0.26, 0.775, 0.1, POP)
  b.lathe([[0.001, 0], [0.14, 0.015], [0.17, 0.05]], 0.02, 0.775, 0.14, {c: PALE, n: 10})
  for (const [x, z, c] of [[-0.04, 0.12, PINK], [0.07, 0.17, AMBER], [0.03, 0.08, GREEN]])
    b.ball(0.05, x, 0.83, z, {c, detail: 0})
})
define('sofa_crew', b => {
  for (const x of [-0.86, 0.86]) for (const z of [-0.3, 0.3]) foot(b, x, z, 0.13)
  chamferBox(b, 1.9, 0.24, 0.82, 0, 0.19, 0, NAVY, {r: 0.07})
  chamferBox(b, 1.88, 0.62, 0.24, 0, 0.6, 0.34, TEAL, {r: 0.11})
  for (const x of [-0.42, 0.42]) {
    chamferBox(b, 0.82, 0.18, 0.62, x, 0.39, -0.07, TEAL, {r: 0.08})
    chamferBox(b, 0.78, 0.42, 0.16, x, 0.68, 0.19, mix(TEAL, WHITE, 0.14), {r: 0.08, rx: 0.14})
  }
  for (const s of [-1, 1]) {
    chamferBox(b, 0.24, 0.44, 0.84, s * 0.98, 0.42, 0, TEAL2, {r: 0.11})
    chamferBox(b, 0.27, 0.1, 0.14, s * 0.98, 0.6, -0.39, ORANGE, {r: 0.045})
  }
  b.at(-0.62, 0.66, 0.02, 0.25, () => chamferBox(b, 0.36, 0.32, 0.12, 0, 0, 0, ORANGE, {r: 0.06, rz: 0.2}))
  b.at(0.66, 0.63, 0.04, -0.3, () => chamferBox(b, 0.34, 0.28, 0.12, 0, 0, 0, POP, {r: 0.055, rz: -0.15}))
})
define('lampfloor_crew', b => {
  b.lathe([[0.2, 0], [0.22, 0.04], [0.08, 0.09], [0.035, 0.12]], 0, 0, 0, {c: DARK, n: 10})
  b.bar([[0, 0.1, 0], [0.02, 0.9, 0], [-0.04, 1.45, 0], [-0.22, 1.7, 0]], 0.026, {c: BLUE, n: 5, seg: 10})
  b.ball(0.06, -0.02, 0.9, 0, {c: ORANGE, detail: 0})
  // a felt shade like an upturned bowl, warm underneath
  b.lathe([[0.26, 0], [0.24, 0.1], [0.17, 0.2], [0.06, 0.25], [0.001, 0.26]], -0.3, 1.5, 0, {c: [ORANGE2, ORANGE], n: 12})
  b.ring(0.26, 0.02, -0.3, 1.5, 0, {c: PALE, rx: PI / 2, m: 3, n: 12})
  b.cyl(0.23, 0.01, -0.3, 1.503, 0, {c: GLOW, glow: true, n: 12})
  b.ball(0.08, -0.3, 1.48, 0, {c: GLOW, glow: true, detail: 0})
  b.ball(0.035, -0.3, 1.78, 0, {c: POP, detail: 0})
})
define('beanbag', b => {
  // rings of [radius, height, shift back, how much higher the back stands]
  const R = [
      [0.4, 0, 0, 0],
      [0.54, 0.11, 0, 0],
      [0.52, 0.23, 0.02, 0.05],
      [0.43, 0.33, 0.05, 0.18],
      [0.27, 0.33, 0.11, 0.25],
      [0.001, 0.22, 0.07, 0.1],
    ],
    n = 12
  const P = (i, k) => {
    const [r, y, dz, up] = R[i],
      a = (tau * (k + 0.5)) / n,
      back = Math.sqrt(Math.max(0, cos(a)))
    return [r * sin(a), y + up * back, dz + r * cos(a)]
  }
  for (let i = 0; i < R.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const c = mix(ORANGE2, ORANGE, Math.min(1, i / 2.5))
      quad(b, P(i, k + 1), P(i, k), P(i + 1, k), P(i + 1, k + 1), k % 3 === 0 ? mix(c, DARK, 0.1) : c)
    }
  for (const k of [2, 5, 8, 11])
    run(
      b,
      [1, 2, 3, 4].map(i => {
        const p = P(i, k)
        return [p[0] * 1.012, p[1] + 0.008, p[2]]
      }),
      0.011,
      ORANGE2,
      3,
    )
  b.ball(0.05, 0, 0.255, 0.1, {c: POP, detail: 0, s: [1, 0.55, 1]})
  chamferBox(b, 0.09, 0.07, 0.02, 0.41, 0.13, -0.37, TEAL, {ry: -0.8})
})
define('bunkpod', b => {
  // a capsule on runners with its mouth to the south
  for (const x of [-0.86, 0.86]) chamferBox(b, 0.16, 0.2, 0.92, x, 0.1, 0, DARK, {r: 0.06})
  chamferBox(b, 2.2, 0.3, 1.04, 0, 0.34, 0, BLUE, {r: 0.12})
  chamferBox(b, 2.2, 0.28, 1.04, 0, 1.62, 0, BLUE, {r: 0.13})
  for (const s of [-1, 1]) chamferBox(b, 0.3, 1.2, 1.04, s * 0.98, 0.98, 0, BLUE, {r: 0.13})
  // the orange gasket round the mouth
  for (const s of [-1, 1]) chamferBox(b, 0.1, 0.98, 0.1, s * 0.83, 0.98, -0.5, ORANGE, {r: 0.04})
  chamferBox(b, 1.76, 0.1, 0.1, 0, 1.49, -0.5, ORANGE, {r: 0.04})
  chamferBox(b, 1.76, 0.1, 0.12, 0, 0.5, -0.51, ORANGE, {r: 0.045})
  face(b, 1.66, 0.98, 0, 0.98, 0.44, '#6b4a78')
  for (const s of [-1, 1]) {
    const q = [[s * 0.83, 0.48, -0.45], [s * 0.83, 0.48, 0.44], [s * 0.83, 1.48, 0.44], [s * 0.83, 1.48, -0.45]]
    if (s < 0) quad(b, q[0], q[1], q[2], q[3], MIDBLUE)
    else quad(b, q[1], q[0], q[3], q[2], MIDBLUE)
  }
  quad(b, [-0.83, 1.48, 0.44], [0.83, 1.48, 0.44], [0.83, 1.48, -0.45], [-0.83, 1.48, -0.45], NAVY)
  chamferBox(b, 1.6, 0.14, 0.82, 0, 0.56, 0, PALE, {r: 0.06})
  chamferBox(b, 0.42, 0.14, 0.6, -0.56, 0.69, 0.02, IVORY, {r: 0.065})
  chamferBox(b, 0.86, 0.1, 0.84, 0.36, 0.66, -0.02, ORANGE, {r: 0.045})
  chamferBox(b, 0.12, 0.11, 0.85, -0.08, 0.67, -0.02, POP, {r: 0.045})
  // curtain drawn to one side, reading lamp, shelf
  for (let i = 0; i < 4; i++) chamferBox(b, 0.1, 0.92, 0.05, 0.76 - i * 0.085, 0.99, -0.44 + (i % 2) * 0.035, i % 2 ? TEAL : TEAL2)
  disc(b, 0.07, 0.05, -0.55, 1.22, 0.42, SLATE, {n: 10})
  disc(b, 0.048, 0.06, -0.55, 1.22, 0.418, GLOW, {n: 10, glow: true})
  box(b, 0.46, 0.03, 0.16, 0.2, 1.1, 0.36, WOOD)
  carton(b, 0.1, 0.14, 0.1, 0.1, 1.115, 0.37, PINK, {plain: true})
  b.ball(0.06, 0.3, 1.18, 0.36, {c: VIOLET, detail: 0})
  for (const x of [-0.5, 0.5]) box(b, 0.3, 0.02, 0.04, x, 1.775, -0.4, PALE)
  lamp(b, 0.03, -0.98, 1.45, -0.53, GO)
})

function leafQ(b, y, a, len, lift, c, w = 0.09) {
  const s = sin(a),
    k = cos(a),
    P = (r, h, o = 0) => [r * s + o * k, h, r * k - o * s]
  const p0 = P(0.04, y),
    l = P(len * 0.55, y + lift, -w),
    m = P(len * 0.55, y + lift + 0.035),
    r = P(len * 0.55, y + lift, w),
    e = P(len, y + lift * 0.6)
  for (const [t, c2] of [[[p0, l, m], c], [[l, e, m], c], [[p0, m, r], mix(c, DARK, 0.18)], [[m, e, r], mix(c, DARK, 0.18)]]) {
    b.tri(t[0], t[1], t[2], {c: c2})
    b.tri(t[0], t[2], t[1], {c: c2})
  }
}
define('plant_crew', b => {
  b.lathe([[0.17, 0], [0.19, 0.04], [0.26, 0.34], [0.29, 0.38], [0.29, 0.43], [0.24, 0.43]], 0, 0, 0, {c: ORANGE, n: 10})
  b.cyl(0.24, 0.02, 0, 0.41, 0, {c: '#2a1a22', n: 10})
  b.ring(0.235, 0.014, 0, 0.2, 0, {c: PALE, rx: PI / 2, m: 3, n: 10})
  // broad alien paddles round a stalk of glowing seed pods
  for (let i = 0; i < 7; i++) leafQ(b, 0.42, (i * tau) / 7, 0.56 + (i % 3) * 0.06, 0.3 + (i % 2) * 0.14, LEAF[i % 2], 0.13)
  for (let i = 0; i < 5; i++) leafQ(b, 0.6, (i * tau) / 5 + 0.5, 0.36, 0.44, LEAF[1], 0.09)
  b.bar([[0, 0.4, 0], [0.04, 0.9, 0], [-0.02, 1.25, 0]], 0.022, {c: LEAF[0], n: 4, seg: 8})
  for (const [x, y, z, r] of [[-0.02, 1.3, 0, 0.085], [0.14, 1.08, -0.04, 0.06], [-0.13, 0.98, 0.05, 0.05]]) {
    rod(b, [0, y - 0.12, 0], [x, y, z], 0.012, LEAF[0], 3)
    b.ball(r, x, y, z, {c: LEAF[2], detail: 0, s: [1, 1.35, 1]})
  }
})
export const WHITEBOARD_PANEL = {x: 0, y: 1.35, w: 1.56, h: 0.94, z: -0.04}
define('whiteboard', b => {
  for (const x of [-0.78, 0.78]) {
    box(b, 0.055, 1.86, 0.055, x, 0.99, 0.04, BLUE)
    chamferBox(b, 0.09, 0.06, 0.56, x, 0.1, 0, BLUE)
    for (const z of [-0.25, 0.25]) wheel(b, x, z, 0.035)
    chamferBox(b, 0.1, 0.12, 0.1, x, 1.35, 0.04, ORANGE, {r: 0.035})
  }
  rod(b, [-0.78, 0.32, 0.04], [0.78, 0.32, 0.04], 0.022, STEEL2)
  plate(b, WHITEBOARD_PANEL, ORANGE, 0.05)
  rear(b, 1.52, 0.9, 0, 1.35, 0.058, SLATE)
  chamferBox(b, 1.4, 0.04, 0.12, 0, 0.83, -0.07, BLUE)
  for (const [x, c] of [[-0.4, DARK], [-0.2, RED], [0, TEAL]]) {
    box(b, 0.13, 0.028, 0.028, x, 0.865, -0.08, c)
    box(b, 0.035, 0.032, 0.032, x + 0.082, 0.865, -0.08, WHITE)
  }
  chamferBox(b, 0.16, 0.06, 0.07, 0.4, 0.88, -0.07, MIDBLUE)
  for (const [x, c] of [[-0.68, PINK], [0.66, TEAL], [0.52, POP]])
    disc(b, 0.032, 0.03, x, 1.76, -0.05, c, {n: 8})
})
define('showdesk', b => {
  for (const x of [-0.86, 0.86]) {
    chamferBox(b, 0.18, 0.82, 0.72, x, 0.41, 0.03, BLUE, {r: 0.07})
    chamferBox(b, 0.22, 0.06, 0.8, x, 0.03, 0.03, DARK)
  }
  box(b, 1.56, 0.5, 0.05, 0, 0.52, 0.34, SLATE)
  chamferBox(b, 1.9, 0.09, 0.8, 0, 0.86, 0, SLATE2, {r: 0.035})
  chamferBox(b, 1.9, 0.07, 0.1, 0, 0.87, -0.43, ORANGE, {r: 0.03})
  // sloped fader bed
  const Y = z => 0.93 + (z + 0.34) * 0.36
  quad(b, [-0.88, Y(-0.34), -0.34], [0.88, Y(-0.34), -0.34], [0.88, Y(0.14), 0.14], [-0.88, Y(0.14), 0.14], NAVY)
  face(b, 1.76, 0.03, 0, 0.918, -0.34, DARK)
  for (let i = 0; i < 10; i++) {
    const x = -0.76 + i * 0.13,
      z = -0.27 + [0.06, 0.2, 0.12, 0.24, 0.02, 0.17, 0.09, 0.22, 0.14, 0.05][i]
    quad(
      b,
      [x - 0.008, Y(-0.3) + 0.003, -0.3],
      [x + 0.008, Y(-0.3) + 0.003, -0.3],
      [x + 0.008, Y(0.02) + 0.003, 0.02],
      [x - 0.008, Y(0.02) + 0.003, 0.02],
      DARK,
    )
    chamferBox(b, 0.05, 0.045, 0.05, x, Y(z) + 0.025, z, [IVORY, ORANGE, TEAL][(i / 4) | 0], {rx: -0.34})
    lamp(b, 0.018, x, Y(0.09) + 0.015, 0.09, [GO, GO, WAIT, STOP][(i * 3) % 4])
  }
  for (const [x, c] of [[0.62, STOP], [0.78, GO]]) {
    b.cyl(0.055, 0.05, x, Y(-0.14) + 0.02, -0.14, {c, n: 10, rx: -0.34})
    b.cyl(0.07, 0.02, x, Y(-0.14), -0.14, {c: DARK, n: 10, rx: -0.34})
  }
  // three small screens on the back rail, headset and gooseneck
  for (const x of [-0.56, 0, 0.56]) {
    rod(b, [x, 0.9, 0.32], [x, 1.17, 0.32], 0.022, STEEL2, 5)
    chamferBox(b, 0.48, 0.32, 0.05, x, 1.32, 0.3, DARK, {r: 0.015, ry: -x * 0.25})
    face(b, 0.41, 0.25, x + x * 0.008, 1.32, 0.268 - Math.abs(x) * 0.02, ['#2a6d82', '#5a3a72', '#2a6d82'][x > 0 ? 2 : x < 0 ? 0 : 1], {
      glow: true,
    })
    for (let k = 0; k < 3; k++)
      face(b, 0.24 - k * 0.05, 0.022, x - 0.04, 1.39 - k * 0.065, 0.262 - Math.abs(x) * 0.02, [CYAN, POP, GO][k], {glow: true})
  }
  b.ring(0.09, 0.02, -0.76, 1.02, 0.24, {c: DARK, arc: PI, m: 4, n: 10})
  for (const s of [-1, 1]) chamferBox(b, 0.06, 0.09, 0.08, -0.76 + s * 0.09, 0.99, 0.24, ORANGE, {r: 0.025})
  b.bar([[0.82, 0.9, 0.2], [0.84, 1.2, 0.18], [0.68, 1.3, 0.02]], 0.01, {c: DARK, n: 4, seg: 8})
  lamp(b, 0.03, 0.68, 1.3, 0.02, GLOW)
})

function appliance(b, dry) {
  chamferBox(b, 0.82, 0.08, 0.7, 0, 0.04, 0, DARK)
  chamferBox(b, 0.86, 0.94, 0.74, 0, 0.55, 0, dry ? ORANGE : MIDBLUE, {r: 0.1})
  chamferBox(b, 0.88, 0.22, 0.76, 0, 1.1, 0, IVORY, {r: 0.07})
  // round porthole with a fat rubber ring
  const y = 0.52
  disc(b, 0.29, 0.05, 0, y, -0.385, IVORY, {n: 14})
  disc(b, 0.23, 0.06, 0, y, -0.39, DARK, {n: 14})
  b.ring(0.245, 0.035, 0, y, -0.415, {c: STEEL, m: 5, n: 16})
  if (dry) {
    b.ring(0.13, 0.012, 0, y, -0.425, {c: '#ffb060', m: 3, n: 12, glow: true})
    for (const [u, v, c] of [[-0.08, -0.07, TEAL], [0.07, -0.02, PINK], [-0.02, 0.09, POP]])
      b.ball(0.065, u, y + v, -0.415, {c, detail: 0, s: [1, 1, 0.3]})
  } else {
    disc(b, 0.2, 0.015, 0, y, -0.418, '#5fd3ea', {n: 14, glow: true})
    for (const [u, v, r] of [[-0.06, -0.06, 0.07], [0.07, 0.03, 0.05], [-0.01, 0.08, 0.035]])
      b.ball(r, u, y + v, -0.425, {c: '#eafcff', detail: 0, s: [1, 1, 0.25]})
  }
  chamferBox(b, 0.05, 0.14, 0.05, 0.29, y, -0.42, DARK)
  disc(b, 0.055, 0.05, -0.22, 1.1, -0.385, dry ? ORANGE : BLUE, {n: 10})
  face(b, 0.2, 0.09, 0.05, 1.1, -0.384, '#2a6d82', {glow: true})
  for (let i = 0; i < 3; i++) lamp(b, 0.016, 0.22 + i * 0.065, 1.1, -0.386, [GO, WAIT, CYAN][i])
  if (dry) {
    for (let i = 0; i < 4; i++) face(b, 0.4, 0.02, 0, 0.13 + i * 0.035, -0.373, DARK)
    rod(b, [-0.36, 1.3, 0.15], [0.36, 1.3, 0.15], 0.022, STEEL, 5)
    for (const s of [-1, 1]) rod(b, [s * 0.36, 1.2, 0.15], [s * 0.36, 1.3, 0.15], 0.022, STEEL, 5)
    chamferBox(b, 0.4, 0.3, 0.05, 0.02, 1.17, 0.15, TEAL, {r: 0.02})
  } else {
    chamferBox(b, 0.3, 0.1, 0.3, -0.2, 1.25, 0.1, PINK, {r: 0.045})
    b.cyl(0.07, 0.2, 0.2, 1.31, 0.14, {c: TEAL, n: 8})
    b.cyl(0.035, 0.06, 0.2, 1.44, 0.14, {c: ORANGE, n: 8})
  }
}
define('washer', b => appliance(b, false))
define('dryer', b => appliance(b, true))
const stackT = (b, x, y, z, cols) =>
  cols.forEach((c, i) => chamferBox(b, 0.34 - i * 0.01, 0.055, 0.3, x + (i % 2) * 0.012, y + 0.03 + i * 0.058, z, c, {r: 0.02}))

function table(b, w, d, h, c = BLUE) {
  for (const x of [-w / 2 + 0.07, w / 2 - 0.07])
    for (const z of [-d / 2 + 0.07, d / 2 - 0.07]) {
      box(b, 0.06, h, 0.06, x, h / 2, z, c)
      foot(b, x, z, 0.1)
    }
  chamferBox(b, w, 0.07, d, 0, h, 0, WOOD, {r: 0.025})
  chamferBox(b, w - 0.1, 0.07, 0.04, 0, h - 0.07, -d / 2 + 0.06, ORANGE)
}
define('foldtable', b => {
  table(b, 1.6, 0.8, 0.88)
  box(b, 1.44, 0.03, 0.62, 0, 0.3, 0, SLATE)
  stackT(b, -0.55, 0.915, 0.08, [TEAL, TEAL, PALE, TEAL])
  stackT(b, -0.14, 0.915, 0.12, [ORANGE, ORANGE, ORANGE])
  stackT(b, 0.56, 0.915, -0.02, [PINK, PALE, VIOLET, PALE, PINK])
  // one tunic spread out mid-fold
  chamferBox(b, 0.34, 0.025, 0.46, 0.2, 0.93, -0.08, MIDBLUE)
  for (const s of [-1, 1]) box(b, 0.2, 0.02, 0.09, 0.2 + s * 0.22, 0.93, -0.22, MIDBLUE, {ry: s * 0.6})
  box(b, 0.34, 0.022, 0.06, 0.2, 0.933, 0.1, ORANGE)
  tub(b, -0.34, 0.32, 0, 0.5, 0.4, 0.6, 0.48, 0.3, PALE, STEEL, WHITE)
  for (const [x, c] of [[-0.46, PINK], [-0.3, TEAL], [-0.2, POP]])
    b.ball(0.11, x, 0.55, 0, {c, detail: 0})
  chamferBox(b, 0.4, 0.16, 0.4, 0.44, 0.4, 0, ORANGE, {r: 0.06})
})
define('sewbench', b => {
  table(b, 1.5, 0.72, 0.8)
  chamferBox(b, 0.4, 0.42, 0.56, 0.5, 0.55, 0, TEAL2, {r: 0.05})
  for (const y of [0.44, 0.66]) {
    face(b, 0.3, 0.14, 0.5, y, -0.284, TEAL)
    disc(b, 0.022, 0.04, 0.5, y, -0.3, POP, {n: 6})
  }
  // machine: a curled alien body with its needle head and hand wheel
  chamferBox(b, 0.52, 0.07, 0.22, -0.18, 0.87, 0, SLATE, {r: 0.025})
  b.bar(
    [[0.02, 0.9, 0], [0.05, 1.12, 0], [-0.08, 1.22, 0], [-0.34, 1.17, 0]],
    t => 0.075 - 0.025 * t,
    {c: PINK, n: 7, seg: 10},
  )
  chamferBox(b, 0.12, 0.18, 0.13, -0.38, 1.11, 0, PINK, {r: 0.045})
  rod(b, [-0.38, 1.02, 0], [-0.38, 0.93, 0], 0.008, STEEL, 4)
  disc(b, 0.085, 0.05, 0.1, 1.08, -0.08, STEEL, {n: 12})
  disc(b, 0.03, 0.07, 0.1, 1.08, -0.09, ORANGE, {n: 6})
  lamp(b, 0.022, -0.34, 1.04, -0.07, GLOW)
  b.ball(0.04, -0.06, 1.3, 0, {c: POP, detail: 0})
  quad(b, [-0.68, 0.84, -0.3], [-0.24, 0.84, -0.3], [-0.3, 0.84, 0.12], [-0.66, 0.84, 0.12], VIOLET)
  quad(b, [-0.68, 0.6, -0.37], [-0.3, 0.62, -0.37], [-0.24, 0.84, -0.3], [-0.68, 0.84, -0.3], VIOLET)
  box(b, 0.34, 0.04, 0.1, 0.46, 0.86, 0.24, WOOD2)
  ;[TEAL, PINK, AMBER, VIOLET, ORANGE].forEach((c, i) => {
    const x = 0.33 + i * 0.066
    b.cyl(0.012, 0.14, x, 0.93, 0.24, {c: WOOD, n: 4})
    b.cyl(0.028, 0.07, x, 0.93, 0.24, {c, n: 8})
  })
  stool(b, -0.2, -0.62, TEAL)
})
define('costumerail', b => {
  rail(b, 1.7, 1.9, ORANGE)
  const gown = (x, c, t, len, flare) => {
    run(b, [[x, 1.92, 0], [x, 1.82, 0]], 0.008, STEEL2, 3)
    run(b, [[x, 1.78, -0.18], [x, 1.83, 0], [x, 1.78, 0.18]], 0.012, STEEL2, 3)
    b.lathe(
      [[0.001, 0], [flare, 0.01], [flare * 0.62, len * 0.45], [0.09, len * 0.7], [0.15, len * 0.9], [0.05, len]],
      x,
      1.76 - len,
      0,
      {c: [t, c], n: 8, s: [0.55, 1, 1]},
    )
    b.ring(0.09, 0.022, x, 1.76 - len * 0.3, 0, {c: POP, rx: PI / 2, m: 3, n: 10, s: [0.6, 1, 1]})
  }
  gown(-0.62, VIOLET, PINK, 1.3, 0.34)
  gown(-0.34, TEAL, PALE, 1.0, 0.26)
  gown(-0.05, PINK, AMBER, 1.15, 0.36)
  gown(0.24, ORANGE, POP, 1.4, 0.3)
  gown(0.53, MIDBLUE, VIOLET, 1.1, 0.28)
  // ruffled collar piece and a crest headdress on the end
  for (let i = 0; i < 7; i++) {
    const a = -1.5 + i * 0.5
    box(b, 0.04, 0.3, 0.09, 0.72, 1.45 + 0.14 * cos(a), 0.16 * sin(a), i % 2 ? POP : PINK, {rx: a})
  }
  b.ball(0.1, 0.72, 1.42, 0, {c: TEAL, detail: 0, s: [0.6, 1, 1]})
  chamferBox(b, 0.5, 0.3, 0.36, -0.3, 0.22, 0, TEAL2, {r: 0.06})
  chamferBox(b, 0.52, 0.06, 0.38, -0.3, 0.39, 0, ORANGE)
  b.ball(0.14, 0.36, 0.2, 0, {c: VIOLET, detail: 0, s: [1.3, 1, 1]})
})

function peg(b, w, y0, y1, z) {
  chamferBox(b, w, y1 - y0, 0.05, 0, (y0 + y1) / 2, z, ORANGE)
  face(b, w - 0.1, y1 - y0 - 0.1, 0, (y0 + y1) / 2, z - 0.028, PALE)
  for (let x = -w / 2 + 0.2; x < w / 2 - 0.1; x += 0.2)
    for (let y = y0 + 0.2; y < y1 - 0.1; y += 0.22) face(b, 0.018, 0.018, x, y, z - 0.03, SLATE)
}
define('toolwall', b => {
  for (const x of [-0.9, 0.9]) {
    box(b, 0.06, 2.0, 0.06, x, 1.0, 0.08, BLUE)
    chamferBox(b, 0.12, 0.05, 0.44, x, 0.025, 0, DARK)
  }
  peg(b, 1.86, 0.82, 1.98, 0.07)
  const z = -0.01
  box(b, 0.05, 0.46, 0.04, -0.7, 1.42, z, WOOD2)
  chamferBox(b, 0.26, 0.13, 0.09, -0.7, 1.7, z, BLUE, {r: 0.04})
  chamferBox(b, 0.08, 0.52, 0.035, -0.42, 1.4, z, STEEL)
  b.ring(0.09, 0.035, -0.42, 1.74, z, {c: STEEL, arc: tau * 0.72, rz: -PI * 0.22, m: 4, n: 10})
  b.ring(0.17, 0.04, -0.08, 1.62, z, {c: POP, m: 4, n: 14})
  b.ring(0.11, 0.03, -0.08, 1.6, z - 0.02, {c: POP, m: 4, n: 10})
  // coil-headed driver, saw, pincers
  for (const [x, c] of [[0.2, RED], [0.32, TEAL], [0.44, AMBER]]) {
    chamferBox(b, 0.065, 0.2, 0.05, x, 1.75, z, c, {r: 0.02})
    rod(b, [x, 1.65, z], [x, 1.38, z], 0.014, STEEL, 4)
  }
  quad(b, [0.58, 1.2, z], [0.72, 1.2, z], [0.8, 1.7, z], [0.6, 1.7, z], STEEL)
  for (let i = 0; i < 5; i++)
    b.tri([0.585 + i * 0.004, 1.2 + i * 0.1, z], [0.589 + i * 0.004, 1.3 + i * 0.1, z], [0.55, 1.25 + i * 0.1, z], {c: STEEL})
  chamferBox(b, 0.24, 0.13, 0.06, 0.7, 1.77, z, ORANGE2, {r: 0.035})
  for (const s of [-1, 1]) {
    run(b, [[-0.6 + s * 0.09, 0.95, z], [-0.6 + s * 0.02, 1.12, z], [-0.6 - s * 0.05, 1.22, z]], 0.018, TEAL, 4)
  }
  box(b, 0.5, 0.05, 0.14, 0.05, 1.05, -0.04, SLATE)
  for (const [x, c] of [[-0.1, PINK], [0.05, TEAL], [0.2, VIOLET]])
    b.cyl(0.055, 0.14, x, 1.14, -0.04, {c, n: 8})
  chamferBox(b, 1.7, 0.36, 0.34, 0, 0.4, 0, MIDBLUE, {r: 0.05})
  for (const x of [-0.56, 0, 0.56]) {
    face(b, 0.48, 0.24, x, 0.4, -0.173, mix(MIDBLUE, PALE, 0.25))
    box(b, 0.2, 0.035, 0.035, x, 0.46, -0.19, STEEL)
  }
})
define('partsbins', b => {
  for (const x of [-0.7, 0.7]) {
    box(b, 0.06, 1.7, 0.06, x, 0.85, 0.2, BLUE)
    rod(b, [x, 0.05, -0.2], [x, 1.6, 0.18], 0.028, BLUE)
    chamferBox(b, 0.12, 0.05, 0.56, x, 0.025, 0, DARK)
    for (const z of [-0.24, 0.22]) wheel(b, x, z, 0.03)
  }
  chamferBox(b, 1.5, 0.08, 0.14, 0, 1.72, 0.2, ORANGE, {r: 0.025})
  for (let j = 0; j < 4; j++) {
    const y = 0.24 + j * 0.35,
      z = -0.14 + j * 0.09
    box(b, 1.36, 0.04, 0.05, 0, y + 0.1, z + 0.14, STEEL2)
    for (let i = 0; i < 5; i++) {
      const x = -0.54 + i * 0.27,
        c = [ORANGE, TEAL, AMBER, MIDBLUE][(j + (i > 2 ? 1 : 0)) % 4]
      const W = 0.12,
        P = (u, v, w) => [x + u, y + v, z + w]
      quad(b, P(-W, 0, -0.11), P(W, 0, -0.11), P(W, 0.09, -0.13), P(-W, 0.09, -0.13), c)
      quad(b, P(-W, 0, 0.12), P(-W, 0, -0.11), P(-W, 0.09, -0.13), P(-W, 0.19, 0.12), mix(c, DARK, 0.2))
      quad(b, P(W, 0, -0.11), P(W, 0, 0.12), P(W, 0.19, 0.12), P(W, 0.09, -0.13), mix(c, DARK, 0.2))
      quad(b, P(-W, 0.01, -0.11), P(W, 0.01, -0.11), P(W, 0.01, 0.12), P(-W, 0.01, 0.12), mix(c, DARK, 0.45))
      b.ball(0.06, x, y + 0.07, z - 0.02, {c: [STEEL, PINK, POP, PALE, VIOLET][(i + j) % 5], detail: 0, s: [1.4, 0.8, 1]})
      face(b, 0.11, 0.045, x, y + 0.045, z - 0.124, WHITE)
    }
  }
})
define('workbench_crew', b => {
  table(b, 1.9, 0.82, 0.9, BLUE)
  box(b, 1.7, 0.04, 0.62, 0, 0.28, 0, SLATE)
  for (const x of [-0.55, 0.2]) chamferBox(b, 0.5, 0.26, 0.5, x, 0.43, 0, x < 0 ? TEAL : ORANGE, {r: 0.05})
  // vice
  chamferBox(b, 0.2, 0.1, 0.16, -0.76, 0.99, -0.3, SLATE, {r: 0.03})
  for (const z of [-0.41, -0.31]) chamferBox(b, 0.18, 0.14, 0.06, -0.76, 1.07, z, BLUE, {r: 0.02})
  rod(b, [-0.76, 1.03, -0.41], [-0.76, 1.03, -0.5], 0.016, STEEL, 5)
  rod(b, [-0.86, 1.03, -0.5], [-0.66, 1.03, -0.5], 0.012, STEEL, 4)
  // a toy on the repair mat, its head off
  chamferBox(b, 0.62, 0.015, 0.44, 0.0, 0.945, -0.1, TEAL2)
  b.lathe([[0.001, 0], [0.13, 0.02], [0.15, 0.12], [0.1, 0.23], [0.001, 0.25]], -0.08, 0.95, -0.06, {c: PINK, n: 8})
  for (const s of [-1, 1]) chamferBox(b, 0.07, 0.14, 0.08, -0.08 + s * 0.17, 1.03, -0.06, PINK, {r: 0.03, rz: s * 0.3})
  b.ball(0.11, 0.17, 1.05, -0.16, {c: PINK, detail: 0})
  for (const s of [-1, 1]) {
    rod(b, [0.17 + s * 0.05, 1.13, -0.16], [0.17 + s * 0.1, 1.23, -0.16], 0.012, PINK, 3)
    b.ball(0.028, 0.17 + s * 0.1, 1.24, -0.16, {c: POP, detail: 0})
    face(b, 0.034, 0.045, 0.17 + s * 0.04, 1.07, -0.27, DARK)
  }
  // jointed lamp, parts and small tools
  b.cyl(0.08, 0.04, 0.74, 0.955, 0.22, {c: DARK, n: 8})
  run(b, [[0.74, 0.97, 0.22], [0.84, 1.3, 0.2], [0.52, 1.5, 0.08]], 0.022, ORANGE, 5)
  b.lathe([[0.11, 0], [0.08, 0.08], [0.02, 0.12]], 0.48, 1.4, 0.06, {c: ORANGE, n: 10})
  b.ball(0.045, 0.48, 1.41, 0.06, {c: GLOW, glow: true, detail: 0})
  for (const [x, z, r] of [[0.45, -0.2, 0.3], [0.56, -0.14, -0.5]]) {
    box(b, 0.035, 0.025, 0.18, x, 0.955, z, WOOD2, {ry: r})
    box(b, 0.015, 0.015, 0.12, x + 0.075 * sin(r), 0.955, z + 0.13 * cos(r), STEEL, {ry: r})
  }
  for (const [x, c] of [[0.6, AMBER], [0.72, VIOLET]])
    b.cyl(0.055, 0.1, x, 0.99, -0.28, {c, n: 8})
  chamferBox(b, 0.34, 0.12, 0.2, -0.5, 1.0, 0.22, ORANGE, {r: 0.035})
  for (const x of [-0.88, 0.88]) box(b, 0.05, 0.62, 0.05, x, 1.22, 0.37, BLUE)
  chamferBox(b, 1.86, 0.3, 0.04, 0, 1.38, 0.37, PALE)
  for (let i = 0; i < 8; i++) {
    const x = -0.7 + i * 0.2
    box(b, 0.035, 0.16 + (i % 3) * 0.03, 0.025, x, 1.36, 0.34, [BLUE, ORANGE, STEEL2, TEAL2][i % 4])
  }
})

export const WAREHOUSE = [
  'rack',
  'rack_full_a',
  'rack_full_b',
  'rack_full_c',
  'rackend',
  'shelfbay',
  'shelfbay_full_a',
  'shelfbay_full_b',
  'shelfbay_full_c',
  'flowrack',
  'coldpanel',
  'colddoor',
  'cagepanel',
  'cagedoor',
  'column',
  'mirror_crew',
]
export const MOVING = [
  'belt',
  'belt_corner',
  'belt_merge',
  'belt_lift',
  'chute',
  'sorter',
  'tugger',
  'tugcart',
  'lifttruck',
  'floatpallet',
  'charger_crew',
]
export const DOCK = ['dockdoor', 'dockdoor_open', 'scale', 'wrapper', 'quarantine', 'returns']
export const ORDERS = ['putwall', 'packline', 'orderboard', 'handoff', 'lockers_pick', 'chillhold', 'frozenhold']
export const CREW_LIFE = [
  'timeclock',
  'keycabinet',
  'uniformrail',
  'bootrack',
  'lockerbank',
  'kitchen',
  'coffeebar',
  'vending',
  'crewtable',
  'sofa_crew',
  'lampfloor_crew',
  'beanbag',
  'bunkpod',
  'plant_crew',
  'whiteboard',
  'showdesk',
  'washer',
  'dryer',
  'foldtable',
  'sewbench',
  'costumerail',
  'toolwall',
  'partsbins',
  'workbench_crew',
]

// ---------- review sheet: one row per group, 1.7 m figure at the start of each. SHEET_AT gives every prop's spot.
export const SHEET_AT = {}

export function sheet() {
  define('crew_figure', b => {
    b.lathe([[0.001, 0], [0.17, 0], [0.19, 0.9], [0.23, 1.25], [0.08, 1.45]], 0, 0, 0, {c: '#8a86a0', n: 8})
    b.ball(0.14, 0, 1.57, 0, {c: '#a8a4bc'})
  })
  const rows = [
    [WAREHOUSE.slice(0, 6), [3.4, 3.4, 3.4, 3.4, 2.4, 2.6], 0],
    [WAREHOUSE.slice(6), [2.6, 2.6, 2.6, 2.6, 1.9, 2.9, 2.1, 2.1, 1.4, 1.4], 8],
    [MOVING.slice(0, 5), [2.4, 2.2, 2.6, 2.4, 2], 16],
    [MOVING.slice(5), [3.6, 1.8, 2, 2, 2.2, 1.4], 24],
    [DOCK, [4.6, 4.6, 2.6, 2.6, 2.8, 3], 32],
    [ORDERS.slice(0, 4), [3, 4.8, 4.6, 3.8], 42],
    [ORDERS.slice(4), [3, 1.6, 1.6], 50],
    [CREW_LIFE.slice(0, 8), [1.2, 1.3, 2, 1.8, 2.3, 3.5, 2.2, 1.6], 58],
    [CREW_LIFE.slice(8, 16), [2.6, 2.5, 1.2, 1.5, 2.7, 1.2, 2.1, 2.3], 64],
    [CREW_LIFE.slice(16), [1.3, 1.3, 2, 2, 2.2, 2.2, 2, 2.3], 70],
  ]
  for (const [r, [names, w]] of rows.entries()) {
    const z = (r - 4.5) * 12
    let x = -6
    names.forEach((n, i) => {
      x += w[i] / 2
      SHEET_AT[n] = [x, z, w[i]]
      place(n, '0', x, n === 'mirror_crew' ? 3 : 0, z, 0)
      x += w[i] / 2
    })
    place('crew_figure', '0', -6.8, 0, z, 0)
  }
}
