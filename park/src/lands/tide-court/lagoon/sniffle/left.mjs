// The blue wall, the shelf with its bath toys, the crates and the mat.
import {T, block, hull, turned, slab, tube, ball, ring, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {plip} from '../plip.mjs'
import {BRASS, WOOD, PALE, INK, toy, crate} from './looks.mjs'

const WALL = {a: '#4a82a8', b: '#244a6c', c: '#7ab8d0', rough: 0.5, wear: 0.25}
const rnd = (i, j = 0) => ((Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1 + 1) % 1

/** The flat stretch behind the shelf: low facets. */
function flatWall(s) {
  const pos = [],
    cols = 3,
    rows = 3,
    at = (i, j) => {
      const inner = i && j && i < cols && j < rows
      return [-4.79 + 0.035 * rnd(i, j), (2.4 * (j + (inner ? (rnd(j, i + 5) - 0.5) * 0.6 : 0))) / rows, -4.2 - (2.2 * (i + (inner ? (rnd(i, j + 3) - 0.5) * 0.6 : 0))) / cols]
    }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      for (const k of (i + j) % 2 ? [0, 1, 2, 0, 2, 3] : [0, 1, 3, 1, 2, 3]) pos.push(...q[k])
    }
  s.add('stone', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), WALL)
}
/** Large cut planes, each its own tilt, up to 0.22 proud, with a cut crease around every one. */
function plates(s, z0, z1, y0, y1, cols, rows, seed) {
  const at = (i, j) => [y0 + ((y1 - y0) * (j + (j && j < rows ? (rnd(j + seed, i) - 0.5) * 0.55 : 0))) / rows, z0 + ((z1 - z0) * (i + (i && i < cols ? (rnd(i, j + seed) - 0.5) * 0.55 : 0))) / cols]
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)],
        cy = q.reduce((a, p) => a + p[0], 0) / 4,
        cz = q.reduce((a, p) => a + p[1], 0) / 4,
        pts = []
      q.forEach(([y, z], k) => {
        const x = -4.8 + 0.22 * rnd(seed + i * 3 + k, j * 5 + k),
          inward = (v, c) => v + Math.sign(c - v) * Math.min(0.05, Math.abs(c - v))
        pts.push([-4.9, y, z], [x - 0.05, y, z], [x, inward(y, cy), inward(z, cz)])
      })
      s.add('stone', hull(pts), WALL)
    }
}
export function wall(s) {
  flatWall(s)
  plates(s, -4.2, -7.3, 2.4, 4.2, 2, 2, 1)
  plates(s, -6.4, -7.4, 0, 2.4, 1, 1, 7)
  plates(s, -7.3, -8.75, 2.4, 4.2, 2, 1, 13)
  plates(s, -8.75, -12, 0, 4.2, 2, 2, 23)
}

const wood = (s, g, o = {}) => s.add('wood', g, {...WOOD, ...o})
const paint = (s, color, g, o) => s.add('paintedWood', g, {...crate(color), ...o})
const vinyl = (s, color, g, o) => s.add('vinyl', g, {...toy(color), ...o})
const BROWN = '#96643c',
  RED = '#b84a38',
  GOLD = '#d08a34'
// the five colors of the Plips on these boards
const RUST = '#c8502e',
  VIOLET = '#8a6cc8',
  AQUA = '#7fc0c4',
  ROSE = '#d8487a',
  YELLOW = '#f2b52a'
const FACE = 0.85 // toys look toward the guest

/** A tin or a box: body, lid with a lip, a label. */
function tin(s, color, x, y, z, w, h, d) {
  vinyl(s, color, block(d, h - 0.035, w, 0.014), {at: [x, y + (h - 0.035) / 2, z]})
  s.add('vinyl', block(d + 0.02, 0.04, w + 0.02, 0.01), {at: [x, y + h - 0.02, z], ...PALE})
  s.add('paper', block(0.006, h * 0.36, w * 0.55, 0.002), {at: [x + d / 2 + 0.002, y + h * 0.4, z], a: '#eadcb4', wear: 0})
}
function box(s, color, x, y, z, w, h, d) {
  paint(s, color, block(d, h * 0.74, w, 0.014), {at: [x, y + h * 0.37, z]})
  paint(s, color, block(d + 0.025, h * 0.27, w + 0.025, 0.016), {at: [x, y + h * 0.865, z]})
  s.add('brass', block(0.012, 0.03, w * 0.32, 0.005), {at: [x + d / 2 + 0.008, y + h * 0.62, z], ...BRASS})
}
const cups = (s, x, y, z, n = 4) => {
  const colors = [ROSE, YELLOW, AQUA, VIOLET]
  for (let i = 0; i < n; i++) {
    const r = 0.085 - i * 0.012
    vinyl(s, colors[i], turned([[r * 0.95, 0], [r, 0.008], [r * 0.84, 0.052], [r * 0.9, 0.056], [r * 0.9, 0.066], [0, 0.066]], 10), {at: [x, y + i * 0.064, z]})
  }
  s.add('vinyl', ball(0.028, 1), {at: [x, y + n * 0.064 + 0.02, z], ...PALE})
}
const pod = (s, color, x, y, z) => {
  vinyl(s, color, turned([[0, 0], [0.055, 0.008], [0.085, 0.06], [0.07, 0.12], [0.03, 0.152], [0.022, 0.175], [0.032, 0.185], [0.012, 0.215], [0, 0.217]], 10), {at: [x, y, z]})
  s.add('vinyl', ring(0.082, 0.011, {n: 10, m: 5}), {at: [x, y + 0.064, z], turn: [PI / 2, 0, 0], ...PALE})
}
const float = (s, color, x, y, z) => {
  vinyl(s, color, hull([[0, 0, 0.17], [0.07, 0.01, 0.05], [-0.07, 0.01, 0.05], [0.06, 0.01, -0.11], [-0.06, 0.01, -0.11], [0, 0.08, 0.2], [0.095, 0.085, 0.05], [-0.095, 0.085, 0.05], [0.08, 0.085, -0.13], [-0.08, 0.085, -0.13]]), {at: [x, y, z], turn: [0, 0.5, 0]})
  s.add('vinyl', turned([[0.055, 0], [0.055, 0.03], [0.04, 0.065], [0, 0.08]], 10), {at: [x, y + 0.08, z], ...PALE})
  s.add('brass', ring(0.03, 0.009, {n: 10, m: 5}), {at: [x + 0.02, y + 0.19, z - 0.02], turn: [0, 0.9, 0], ...BRASS})
  s.add('brass', turned([[0.008, 0], [0.008, 0.05]], 6), {at: [x + 0.02, y + 0.14, z - 0.02], ...BRASS})
}

export function shelf(s) {
  const X = -4.575
  for (const top of [1.24, 1.7, 2.08]) {
    for (const [z, len] of [[-4.72, 1.04], [-5.72, 0.96]]) wood(s, block(0.35, 0.07, len - 0.008, 0.016), {at: [X, top - 0.035, z]})
    wood(s, block(0.045, 0.045, 2.0, 0.012), {at: [X + 0.185, top - 0.045, -5.2]})
    // the crates stand right under the lowest board, so it has no bracket there
    for (const z of top < 1.5 ? [-5.3, -6.12] : [-4.3, -5.3, -6.12]) {
      wood(s, slab([[0, 0], [0.27, 0], [0.27, -0.03], [0.2, -0.06], [0.1, -0.11], [0.05, -0.2], [0, -0.23]], 0.06, 0.012), {at: [-4.76, top - 0.068, z - 0.03]})
      s.add('brass', ball(0.016, 1), {at: [X + 0.215, top - 0.045, z], ...BRASS})
    }
  }
  // end posts, and the curved divider from board to board
  for (const z of [-4.21, -6.19]) wood(s, block(0.09, 2.2, 0.09, 0.022), {at: [-4.72, 1.1, z]})
  wood(s, slab([[0, 0], [0.34, 0], [0.37, 0.14], [0.31, 0.34], [0.22, 0.52], [0.23, 0.66], [0.33, 0.77], [0, 0.77]], 0.07, 0.018), {at: [-4.75, 1.24, -5.285]})

  // top board: Plips, a stack of cups, a squirt pod
  const T1 = 2.08
  for (const [z, color, high] of [[-4.85, RUST, 0.2], [-5.14, VIOLET, 0.23], [-5.43, AQUA, 0.22]]) plip(s, [-4.52, T1, z], {color, high, turn: FACE})
  pod(s, AQUA, -4.57, T1, -4.4)
  plip(s, [-4.5, T1, -5.67], {color: ROSE, high: 0.19, turn: FACE + 0.3})
  float(s, ROSE, -4.55, T1, -5.98)
  // middle board: four yellow Plips, then tins in pastel
  const T2 = 1.7
  for (const [i, z] of [-4.62, -4.79, -4.96, -5.13].entries()) plip(s, [-4.5 - 0.02 * (i % 2), T2, z], {color: YELLOW, high: i % 2 ? 0.225 : 0.245, turn: FACE - 0.15 + 0.1 * i})
  tin(s, AQUA, -4.57, T2, -5.46, 0.17, 0.2, 0.2)
  tin(s, VIOLET, -4.54, T2, -5.66, 0.19, 0.17, 0.2)
  tin(s, ROSE, -4.58, T2, -5.86, 0.17, 0.19, 0.18)
  tin(s, YELLOW, -4.55, T2, -6.05, 0.15, 0.16, 0.18)
  cups(s, -4.56, T2, -4.37, 3)
  // lower board: boxes, a jar, squirt pod, a small Plip
  const T3 = 1.24
  box(s, GOLD, -4.56, T3, -4.45, 0.3, 0.2, 0.26)
  tin(s, ROSE, -4.56, T3 + 0.2, -4.46, 0.19, 0.13, 0.2)
  box(s, BROWN, -4.57, T3, -4.77, 0.24, 0.25, 0.24)
  box(s, RED, -4.55, T3, -5.05, 0.17, 0.33, 0.2)
  // the jar, with a wide lid and a knob
  vinyl(s, YELLOW, turned([[0, 0], [0.085, 0.005], [0.105, 0.05], [0.1, 0.17], [0.065, 0.21], [0.065, 0.225]], 10), {at: [-4.55, T3, -5.45]})
  s.add('vinyl', turned([[0.08, 0.225], [0.08, 0.255], [0.03, 0.27], [0.03, 0.295], [0, 0.3]], 10), {at: [-4.55, T3, -5.45], ...PALE})
  box(s, GOLD, -4.57, T3, -5.72, 0.25, 0.19, 0.25)
  plip(s, [-4.52, T3 + 0.19, -5.72], {color: VIOLET, high: 0.14, turn: FACE})
  pod(s, RUST, -4.56, T3, -6.02)
}

export function crates(s) {
  const X = -4.39,
    Z = -4.43
  let y = 0
  for (const [i, [color, h, w, d, yaw, dz]] of [[BROWN, 0.31, 0.57, 0.46, 0.03, 0], [BROWN, 0.29, 0.54, 0.44, -0.07, 0.015], [RED, 0.29, 0.55, 0.45, 0.05, -0.01], [GOLD, 0.25, 0.5, 0.46, -0.04, 0.02]].entries()) {
    const M = new T.Matrix4().makeRotationY(yaw).setPosition(X, y, Z + dz),
      o = {matrix: M},
      [hx, hz] = [w / 2, d / 2],
      body = h - 0.055
    paint(s, color, block(w - 0.05, body - 0.01, d - 0.05, 0.012), {...o, at: [0, body / 2, 0]})
    paint(s, color, block(w, 0.052, d, 0.017), {...o, at: [0, h - 0.028, 0]})
    for (const e of [-1, 1])
      for (const f of [-1, 1]) {
        paint(s, color, block(0.06, body, 0.06, 0.018), {...o, at: [e * (hx - 0.04), body / 2, f * (hz - 0.04)]})
        s.add('brass', block(0.07, 0.038, 0.07, 0.012), {...o, at: [e * (hx - 0.04), 0.025, f * (hz - 0.04)], ...BRASS})
      }
    // a hand hole on the side to the room: a dark slot in a raised rim
    const oval = (a, b) => Array.from({length: 12}, (_, k) => [a * Math.sign(Math.cos((k / 12) * TAU)) * Math.abs(Math.cos((k / 12) * TAU)) ** 0.6, b * Math.sin((k / 12) * TAU)]),
      hole = {...o, at: [hx - 0.027, body * 0.64, 0], turn: [0, PI / 2, 0]}
    paint(s, color, slab(oval(0.095, 0.046), 0.022, 0.007, {holes: [oval(0.068, 0.024)]}), hole)
    s.add('vinyl', slab(oval(0.07, 0.026), 0.008, 0), {...hole, ...INK})
    // a brass pull on the side to the guest
    for (const e of [-1, 1]) s.add('brass', block(0.022, 0.034, 0.03, 0.007), {...o, at: [e * 0.05, body * 0.56, hz - 0.014], ...BRASS})
    s.add('brass', tube([[-0.05, body * 0.56, hz], [-0.04, body * 0.53, hz + 0.022], [0.04, body * 0.53, hz + 0.022], [0.05, body * 0.56, hz]], 0.011, {n: 6, straight: true}), {...o, ...BRASS})
    // a paper tag on the front, with one mark
    const tag = [hx - 0.021, body * 0.36, i % 2 ? -0.09 : 0.1],
      tilt = i % 2 ? 0.09 : -0.07
    s.add('paper', block(0.01, 0.1, 0.085, 0.003), {...o, at: tag, turn: [tilt, 0, 0], a: '#eadcb4', wear: 0})
    s.add('brass', ball(0.009, 1), {...o, at: [tag[0] + 0.01, tag[1] + 0.035, tag[2]], ...BRASS})
    const mark = [ring(0.018, 0.005, {n: 10, m: 4}), block(0.05, 0.014, 0.004, 0.001), slab([[-0.022, -0.018], [0.022, -0.018], [0, 0.022]], 0.004, 0), ball(0.015, 1)][i]
    s.add('vinyl', mark, {...o, at: [tag[0] + 0.007, tag[1] - 0.008, tag[2]], turn: [0, PI / 2, 0], ...INK})
    y += h
  }
}

export function mat(s) {
  const at = [-3.81, 0.006, -7.45],
    q = -PI / 2,
    rect = (w, h, r) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([i, j], k) => Array.from({length: 4}, (_, n) => [i * (w / 2 - r) + r * Math.cos((k + n / 3) * (PI / 2)), j * (h / 2 - r) + r * Math.sin((k + n / 3) * (PI / 2))]))
  const flat = (g, material, look, y) => {
    const M = new T.Matrix4().makeRotationY(1.38).setPosition(at[0], y, at[2])
    s.add(material, g, {turn: [q, 0, 0], matrix: M, ...look})
  }
  flat(slab(rect(0.82, 0.65, 0.09), 0.012, 0.004), 'cloth', {a: '#2f7f84', b: '#1c5058', c: '#bfe6da', k: [130, 1], wear: 0.2}, 0)
  const oval = (a, b) => Array.from({length: 24}, (_, k) => [a * Math.cos((k / 24) * TAU), b * Math.sin((k / 24) * TAU)])
  // one broad cream ring, 0.03 wide, and a dot
  flat(slab(oval(0.25, 0.18), 0.005, 0, {holes: [oval(0.22, 0.15)]}), 'vinyl', PALE, 0.011)
  flat(slab(oval(0.06, 0.045), 0.005, 0), 'vinyl', PALE, 0.011)
}
