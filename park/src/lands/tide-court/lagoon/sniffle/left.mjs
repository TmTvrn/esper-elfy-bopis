// The blue wall, the shelf with its bath toys, the crates and the mat.
import {T, block, hull, turned, slab, tube, ball, ring, PI, TAU} from '../../../../style/pbr/kit.mjs'
import {plip} from '../plip.mjs'
import {BRASS, PALE, toy} from './looks.mjs'

const WALL = {a: '#4a82a8', b: '#244a6c', c: '#7ab8d0', rough: 0.5, wear: 0.25}
const rnd = (i, j = 0) => ((Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1 + 1) % 1

/** The flat stretch behind the shelf: low facets, extended forward to z -3.2 and up to y 4.2 to close the daylight gap. */
function flatWall(s) {
  const quad = (z0, z1, y0, y1, cols, rows, seed) => {
    const pos = [],
      at = (i, j) => {
        const inner = i && j && i < cols && j < rows
        return [
          -4.79 + 0.035 * rnd(i + seed, j + seed),
          y0 + ((y1 - y0) * (j + (inner ? (rnd(j + seed, i + 5) - 0.5) * 0.55 : 0))) / rows,
          z0 + ((z1 - z0) * (i + (inner ? (rnd(i + seed, j + 3) - 0.5) * 0.55 : 0))) / cols,
        ]
      }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
        for (const k of (i + j) % 2 ? [0, 1, 2, 0, 2, 3] : [0, 1, 3, 1, 2, 3]) pos.push(...q[k])
      }
    s.add('stone', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), WALL)
  }
  // full height strip at the near edge (z -3.2 to -4.2) plus the shelf backing (z -4.2 to -6.4, y 0 to 2.4)
  quad(-3.2, -4.2, 0, 4.2, 2, 4, 31)
  quad(-4.2, -6.4, 0, 2.4, 3, 3, 0)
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

// Reused material & color sets to hold the shared sniffle mesh count.
// Weathered blue-gray wood with visible grain (k: [0.08]) and pale worn edges:
const SHELF_WOOD = {a: '#7890a0', b: '#394b5b', c: '#d0dae0', k: [0.08], rough: 0.62, wear: 0.58, along: 'z'}
const wood = (s, g, o = {}) => s.add('wood', g, {...SHELF_WOOD, ...o})
// Muted, slightly faded box/crate paintedWood sets (reusing 4 slots: OCHER, OLIVE, RUST_RED, DUSTY_ROSE)
const muted = (a, c) => ({a, b: '#d0b48a', c, k: [0.08], wear: 0.36, rough: 0.54, along: 'z'})
const OCHER = muted('#d4a454', '#9e763a')
const OLIVE = muted('#969e68', '#6a7248')
const RUST_RED = muted('#b65846', '#823a2c')
const DUSTY_ROSE = muted('#bd7e86', '#905a62')
const paint = (s, look, g, o) => s.add('paintedWood', g, {...look, ...o})
const vinyl = (s, color, g, o) => s.add('vinyl', g, {...toy(color), ...o})
// Reuse Plip's dark vinyl look so crate holes & label marks add 0 extra meshes
const DARK_INK = {a: '#0d0918', smooth: 70}
const PAPER = {a: '#eadcb4', wear: 0}
// Reuse sniffle's glass & mat cloth looks so bath-salt jars & folded cloths add 0 extra meshes
const GLASS = {a: '#9fd8ff', b: '#4f9fd0', k: [0.3]}
const CLOTH_TEAL = {a: '#2f7f84', b: '#1c5058', c: '#bfe6da', k: [130, 1], wear: 0.2}

// The five colors of the Plips on these boards (kept as-is for the Plips)
const RUST = '#c8502e',
  VIOLET = '#8a6cc8',
  AQUA = '#7fc0c4',
  ROSE = '#d8487a',
  YELLOW = '#f2b52a'
const FACE = 0.85 // toys look toward the guest

/** A muted lidded tin: body, overhanging rolled lid edge, label, optional dent/rubbed corner & knob. */
function tin(s, look, x, y, z, w, h, d, {yaw = 0, knob = false, dent = false, vinylColor = null, sameLid = false} = {}) {
  const M = new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z),
    o = {matrix: M},
    putBody = (g, more) => (vinylColor ? vinyl(s, vinylColor, g, {...o, ...more}) : paint(s, look, g, {...o, ...more}))
  putBody(block(d, h - 0.032, w, 0.014), {at: [0, (h - 0.032) / 2, 0]})
  // overhanging rolled lid edge (same muted color or cream metal)
  if (sameLid) putBody(block(d + 0.022, 0.036, w + 0.022, 0.011), {at: [0, h - 0.018, 0]})
  else s.add('vinyl', block(d + 0.022, 0.036, w + 0.022, 0.011), {...o, at: [0, h - 0.018, 0], ...PALE})
  // thin dark lid seam on the front face
  s.add('vinyl', block(0.006, 0.006, w * 0.94, 0.001), {...o, at: [d / 2 + 0.001, h - 0.036, 0], ...DARK_INK})
  // cream paper label with a tiny printed bar
  s.add('paper', block(0.007, h * 0.34, w * 0.52, 0.002), {...o, at: [d / 2 + 0.002, h * 0.44, 0], ...PAPER})
  s.add('vinyl', block(0.004, h * 0.06, w * 0.3, 0.001), {...o, at: [d / 2 + 0.005, h * 0.45, 0], ...DARK_INK})
  if (knob) s.add('brass', turned([[0.018, 0], [0.012, 0.014], [0.022, 0.026], [0, 0.032]], 8), {...o, at: [0, h, 0], ...BRASS})
  if (dent) {
    // subtle rubbed pale corner patch at the upper-front-left edge
    s.add('paper', block(0.022, 0.024, 0.022, 0.006), {...o, at: [d / 2 - 0.008, h - 0.048, w / 2 - 0.008], turn: [0.12, 0.2, -0.15], ...PAPER})
  }
}

/** A muted storage box: painted or pale-blue body, overhanging beveled lid, brass clasp/pull, paper label. */
function box(s, look, x, y, z, w, h, d, {yaw = 0, vinylColor = null, label = true} = {}) {
  const M = new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z),
    o = {matrix: M},
    putBody = (g, more) => (vinylColor ? vinyl(s, vinylColor, g, {...o, ...more}) : paint(s, look, g, {...o, ...more}))
  putBody(block(d, h * 0.74, w, 0.014), {at: [0, h * 0.37, 0]})
  putBody(block(d + 0.024, h * 0.27, w + 0.024, 0.015), {at: [0, h * 0.865, 0]})
  // brass clasp / handle on front
  s.add('brass', block(0.014, 0.028, w * 0.28, 0.005), {...o, at: [d / 2 + 0.008, h * 0.68, 0], ...BRASS})
  // rubbed corner trim on lower front corners
  for (const e of [-1, 1]) s.add('brass', block(0.02, 0.022, 0.02, 0.005), {...o, at: [d / 2 - 0.004, 0.013, e * (w / 2 - 0.004)], ...BRASS})
  if (label) {
    s.add('paper', block(0.007, h * 0.26, w * 0.42, 0.002), {...o, at: [d / 2 + 0.002, h * 0.34, 0], ...PAPER})
    s.add('vinyl', block(0.004, h * 0.05, w * 0.24, 0.001), {...o, at: [d / 2 + 0.005, h * 0.34, 0], ...DARK_INK})
  }
}

/** The tall rust-red flask: chamfered rectangular body, stepped brass neck collar, faceted cream cap, label and corner dent. */
function rustFlask(s, x, y, z, yaw = 0.07) {
  const M = new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z),
    o = {matrix: M}
  // chamfered body (0.15 deep x 0.255 tall x 0.14 wide) + tapered shoulder
  paint(s, RUST_RED, block(0.15, 0.245, 0.14, 0.022), {...o, at: [0, 0.122, 0]})
  paint(s, RUST_RED, block(0.115, 0.028, 0.105, 0.012), {...o, at: [0, 0.246, 0]})
  // stepped brass collar
  s.add('brass', turned([[0.036, 0], [0.036, 0.016], [0.031, 0.022], [0.031, 0.038], [0.036, 0.042], [0.028, 0.048]], 10), {...o, at: [0, 0.258, 0], ...BRASS})
  // faceted cream screw cap
  s.add('vinyl', turned([[0.037, 0], [0.04, 0.008], [0.04, 0.03], [0.032, 0.038], [0, 0.04]], 8), {...o, at: [0, 0.302, 0], ...PALE})
  // front cream paper label + dark mark
  s.add('paper', block(0.007, 0.072, 0.078, 0.002), {...o, at: [0.076, 0.145, 0], ...PAPER})
  s.add('vinyl', block(0.004, 0.012, 0.046, 0.001), {...o, at: [0.079, 0.148, 0], ...DARK_INK})
  // subtle rubbed dent at upper-front corner
  s.add('brass', block(0.016, 0.024, 0.016, 0.005), {...o, at: [0.068, 0.222, 0.062], turn: [0.2, 0.1, -0.25], ...BRASS})
}

/** Faceted clear glass jar filled 2/3 with colored bath salt and topped with a tapered warm stopper (6–14 cm). */
function saltJar(s, saltColor, x, y, z, {h = 0.12, r = 0.04, yaw = 0} = {}) {
  const M = new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z),
    o = {matrix: M}
  // inner colored bath salt fill
  vinyl(s, saltColor, turned([[0, 0.006], [r * 0.82, 0.008], [r * 0.84, h * 0.58], [r * 0.72, h * 0.62], [0, h * 0.64]], 8), o)
  // outer faceted glass body & neck
  s.add('glass', turned([[0, 0], [r * 0.92, 0.005], [r, h * 0.12], [r, h * 0.68], [r * 0.68, h * 0.8], [r * 0.68, h * 0.94], [r * 0.78, h * 0.98], [r * 0.78, h]], 8), {...o, ...GLASS})
  // tapered wooden/cork stopper
  paint(s, OCHER, turned([[r * 0.52, h * 0.88], [r * 0.68, h * 1.18], [r * 0.62, h * 1.24], [0, h * 1.26]], 8), o)
}

/** Slightly skewed stack of three beveled soap bars tied with thin twine (~8.5 cm tall). */
function soapStack(s, x, y, z, yaw = 0.14) {
  const M = new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z),
    o = {matrix: M}
  for (const [i, dyaw] of [0, 0.16, -0.11].entries()) {
    const g = block(0.064, 0.027, 0.088, 0.006),
      at = [0, 0.0135 + i * 0.0265, 0]
    if (i === 1) s.add('paper', g, {...o, at, turn: [0, dyaw, 0], ...PAPER})
    else s.add('vinyl', g, {...o, at, turn: [0, dyaw, 0], ...PALE})
  }
  // twine wrap + small knot on top
  paint(s, OCHER, block(0.068, 0.084, 0.01, 0.003), {...o, at: [0, 0.041, 0]})
  paint(s, OCHER, ring(0.012, 0.004, {n: 8, m: 4}), {...o, at: [0, 0.086, -0.008], turn: [0.3, 0.5, 0]})
  paint(s, OCHER, ring(0.012, 0.004, {n: 8, m: 4}), {...o, at: [0, 0.086, 0.008], turn: [-0.3, -0.5, 0]})
}

/** Plump folded woven teal bath cloth with a cream stripe (~12 cm wide, 6 cm tall). */
function foldedCloth(s, x, y, z, yaw = -0.08) {
  const M = new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z),
    o = {matrix: M}
  s.add('cloth', block(0.115, 0.028, 0.135, 0.012), {...o, at: [0, 0.014, 0], ...CLOTH_TEAL})
  s.add('cloth', block(0.11, 0.028, 0.13, 0.012), {...o, at: [0.003, 0.041, 0.002], turn: [0, 0.06, 0], ...CLOTH_TEAL})
  // pale stripe along the folded edge
  s.add('paper', block(0.117, 0.007, 0.022, 0.002), {...o, at: [0, 0.028, 0], ...PAPER})
}

/** Striped stacking toy at the left: turquoise and cream of the room instead of pink. */
const cups = (s, x, y, z, n = 4) => {
  const colors = [AQUA, null, AQUA, null]
  for (let i = 0; i < n; i++) {
    const r = 0.086 - i * 0.011,
      g = turned([[r * 0.95, 0], [r, 0.008], [r * 0.85, 0.046], [r * 0.9, 0.05], [r * 0.9, 0.058], [0, 0.058]], 10),
      at = [x, y + i * 0.055, z]
    if (colors[i]) vinyl(s, colors[i], g, {at})
    else s.add('vinyl', g, {at, ...PALE})
  }
  vinyl(s, AQUA, ball(0.026, 1), {at: [x, y + n * 0.055 + 0.018, z]})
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

// Carved concave S-curve bracket silhouette (x outward from wall, y down from underside of board)
const BRACKET_CURVE = [
  [0, 0],
  [0.31, 0],
  [0.31, -0.028],
  [0.275, -0.052],
  [0.225, -0.056],
  [0.175, -0.082],
  [0.13, -0.126],
  [0.095, -0.185],
  [0.082, -0.238],
  [0.052, -0.268],
  [0, -0.268],
]

export function shelf(s) {
  const X = -4.575
  for (const top of [1.24, 1.7, 2.08]) {
    // weathered blue-gray wooden boards with visible plank grain
    for (const [z, len] of [[-4.72, 1.04], [-5.72, 0.96]]) wood(s, block(0.35, 0.07, len - 0.008, 0.015), {at: [X, top - 0.035, z]})
    // front rail + subtle lighter worn front edge bevel catching the key light
    wood(s, block(0.046, 0.048, 2.0, 0.012), {at: [X + 0.185, top - 0.046, -5.2]})
    s.add('paper', block(0.009, 0.01, 1.98, 0.003), {at: [X + 0.203, top - 0.024, -5.2], ...PAPER})
    // carved curved brackets (the right end at -6.12 is slightly deeper and prominent)
    for (const z of top < 1.5 ? [-5.3, -6.12] : [-4.3, -5.3, -6.12]) {
      const thick = z < -6.0 ? 0.072 : 0.058
      wood(s, slab(BRACKET_CURVE, thick, 0.012), {at: [-4.76, top - 0.068, z - thick / 2]})
      // brass rail stud + lower bracket peg
      s.add('brass', ball(0.016, 1), {at: [X + 0.215, top - 0.045, z], ...BRASS})
      s.add('brass', ball(0.014, 1), {at: [-4.76 + 0.045, top - 0.275, z], ...BRASS})
    }
  }
  // end posts, and the curved divider from board to board
  for (const z of [-4.21, -6.19]) wood(s, block(0.09, 2.2, 0.09, 0.022), {at: [-4.72, 1.1, z]})
  wood(s, slab([[0, 0], [0.34, 0], [0.37, 0.14], [0.31, 0.34], [0.22, 0.52], [0.23, 0.66], [0.33, 0.77], [0, 0.77]], 0.07, 0.018), {at: [-4.75, 1.24, -5.285]})

  // ---- Top board (T1 = 2.08): colored Plips in order, small bath items tucked between them
  const T1 = 2.08
  pod(s, AQUA, -4.57, T1, -4.4)
  for (const [z, color, high] of [[-4.85, RUST, 0.2], [-5.14, VIOLET, 0.23], [-5.43, AQUA, 0.22]]) plip(s, [-4.52, T1, z], {color, high, turn: FACE})
  plip(s, [-4.5, T1, -5.67], {color: ROSE, high: 0.19, turn: FACE + 0.3})
  float(s, ROSE, -4.55, T1, -5.98)
  // small bath items tucked between top Plips
  saltJar(s, AQUA, -4.55, T1, -4.99, {h: 0.11, r: 0.036, yaw: 0.2})
  soapStack(s, -4.53, T1, -5.29, -0.15)

  // ---- Middle board (T2 = 1.70): turquoise-and-cream stacking toy, four yellow Plips, muted tins & small bath items
  const T2 = 1.7
  cups(s, -4.56, T2, -4.37, 4)
  for (const [i, z] of [-4.62, -4.79, -4.96, -5.13].entries()) plip(s, [-4.5 - 0.02 * (i % 2), T2, z], {color: YELLOW, high: i % 2 ? 0.225 : 0.245, turn: FACE - 0.15 + 0.1 * i})
  // small glass jar & soap stack right beside the yellow family
  saltJar(s, YELLOW, -4.51, T2, -5.29, {h: 0.11, r: 0.036, yaw: -0.25})
  // muted teal, olive and ocher tins/boxes (no magenta), stacked unevenly
  box(s, null, -4.54, T2, -5.50, 0.18, 0.19, 0.19, {yaw: 0.06, vinylColor: AQUA})
  tin(s, OLIVE, -4.52, T2, -5.72, 0.19, 0.17, 0.19, {yaw: -0.08, dent: true})
  tin(s, OCHER, -4.57, T2, -5.93, 0.17, 0.21, 0.18, {yaw: 0.05, knob: true, sameLid: true})
  tin(s, null, -4.54, T2 + 0.17, -5.72, 0.13, 0.10, 0.14, {yaw: 0.14, vinylColor: AQUA})

  // ---- Lower / third board (T3 = 1.24): unevenly stacked muted boxes & tins (two overhanging front edge), tall rust-red flask, and small bath items around the Plip
  const T3 = 1.24
  // Left stack (stands a bit over the front edge at x -4.50)
  box(s, OLIVE, -4.50, T3, -4.45, 0.28, 0.19, 0.25, {yaw: 0.05})
  tin(s, OCHER, -4.52, T3 + 0.19, -4.46, 0.19, 0.14, 0.19, {yaw: -0.11, knob: true, dent: true, sameLid: true})
  // Second stack (also slightly proud over the front edge at x -4.51)
  box(s, OCHER, -4.51, T3, -4.77, 0.24, 0.22, 0.23, {yaw: -0.05})
  box(s, null, -4.54, T3 + 0.22, -4.76, 0.21, 0.145, 0.20, {yaw: 0.10, vinylColor: AQUA})
  // Tall rust-red flask
  rustFlask(s, -4.52, T3, -5.04, 0.06)
  // Small things on the third board (6–14 cm): glass jars with colored bath salt, stack of soap, folded cloth
  saltJar(s, AQUA, -4.48, T3, -5.22, {h: 0.135, r: 0.042, yaw: 0.18})
  saltJar(s, RUST, -4.56, T3, -5.32, {h: 0.12, r: 0.038, yaw: -0.22})
  foldedCloth(s, -4.51, T3, -5.45, -0.09)
  soapStack(s, -4.49, T3 + 0.056, -5.45, 0.16)
  saltJar(s, YELLOW, -4.49, T3, -5.60, {h: 0.115, r: 0.036, yaw: 0.3})
  saltJar(s, VIOLET, -4.57, T3, -5.68, {h: 0.105, r: 0.035, yaw: -0.12})
  // Pale-blue box holding the small violet Plip, plus an olive tin at the far right
  box(s, null, -4.55, T3, -5.84, 0.23, 0.17, 0.22, {yaw: -0.06, vinylColor: AQUA})
  plip(s, [-4.51, T3 + 0.17, -5.83], {color: VIOLET, high: 0.14, turn: FACE})
  tin(s, OLIVE, -4.56, T3, -6.07, 0.16, 0.16, 0.17, {yaw: 0.08, dent: true})
}

export function crates(s) {
  const X = -4.39,
    Z = -4.50
  let y = 0
  // Bottom to top: two big wooden drawers with brass handles, a dusty rose trunk with label holders, and an ocher wooden box under the shelf
  const stack = [
    {look: OLIVE, h: 0.29, w: 0.58, d: 0.48, yaw: 0.03, dz: 0, dx: 0.01, kind: 'drawer'},
    {look: OCHER, h: 0.28, w: 0.56, d: 0.47, yaw: -0.06, dz: 0.01, dx: 0, kind: 'drawer'},
    {look: DUSTY_ROSE, h: 0.31, w: 0.55, d: 0.48, yaw: 0.04, dz: -0.02, dx: 0.02, kind: 'trunk'},
    {look: OCHER, h: 0.26, w: 0.49, d: 0.45, yaw: -0.05, dz: 0.01, dx: -0.01, kind: 'box'},
  ]
  for (const [i, c] of stack.entries()) {
    const {look, h, w, d, yaw, dz, dx, kind} = c,
      M = new T.Matrix4().makeRotationY(yaw).setPosition(X + dx, y, Z + dz),
      o = {matrix: M},
      [hx, hz] = [w / 2, d / 2],
      body = h - 0.055
    paint(s, look, block(w - 0.04, body - 0.01, d - 0.04, 0.014), {...o, at: [0, body / 2, 0]})
    // overhanging beveled lid / top frame
    paint(s, look, block(w + 0.01, 0.056, d + 0.01, 0.016), {...o, at: [0, h - 0.028, 0]})
    // corner reinforcement posts & brass corner protectors
    for (const e of [-1, 1])
      for (const f of [-1, 1]) {
        paint(s, look, block(0.056, body, 0.056, 0.015), {...o, at: [e * (hx - 0.036), body / 2, f * (hz - 0.036)]})
        s.add('brass', block(0.066, 0.036, 0.066, 0.011), {...o, at: [e * (hx - 0.036), 0.024, f * (hz - 0.036)], ...BRASS})
        if (kind === 'trunk') s.add('brass', block(0.068, 0.034, 0.068, 0.011), {...o, at: [e * (hx - 0.036), h - 0.024, f * (hz - 0.036)], ...BRASS})
      }
    if (kind === 'trunk') {
      // dusty rose trunk: two brass clasps at the lid seam & two brass label holders with cream inserts on the front (+x) face
      for (const zOff of [-0.11, 0.11]) {
        s.add('brass', block(0.018, 0.055, 0.032, 0.005), {...o, at: [hx - 0.012, h - 0.056, zOff], ...BRASS})
        // brass label holder frame + cream paper card inside
        s.add('brass', block(0.014, 0.058, 0.095, 0.004), {...o, at: [hx - 0.015, body * 0.42, zOff], ...BRASS})
        s.add('paper', block(0.008, 0.038, 0.072, 0.002), {...o, at: [hx - 0.008, body * 0.42, zOff], ...PAPER})
      }
    } else if (kind === 'drawer') {
      // big wooden drawer: prominent brass pull handle on the front (+x) face AND on the guest-facing (+z) side
      for (const zOff of [-0.07, 0.07]) s.add('brass', block(0.028, 0.036, 0.024, 0.006), {...o, at: [hx - 0.01, body * 0.56, zOff], ...BRASS})
      s.add('brass', tube([[hx, body * 0.56, -0.07], [hx + 0.026, body * 0.52, -0.055], [hx + 0.026, body * 0.52, 0.055], [hx, body * 0.56, 0.07]], 0.012, {n: 6, straight: true}), {...o, ...BRASS})
      // subtle recessed drawer panel border
      s.add('vinyl', block(0.006, 0.008, d * 0.72, 0.001), {...o, at: [hx - 0.018, body * 0.22, 0], ...DARK_INK})
    } else {
      // top ocher box: brass clasp & small paper label on the front (+x) face
      s.add('brass', block(0.018, 0.036, 0.09, 0.006), {...o, at: [hx - 0.012, body * 0.64, 0], ...BRASS})
      s.add('paper', block(0.008, 0.078, 0.088, 0.002), {...o, at: [hx - 0.016, body * 0.36, 0.09], turn: [-0.06, 0, 0], ...PAPER})
      s.add('brass', ball(0.009, 1), {...o, at: [hx - 0.008, body * 0.36 + 0.028, 0.09], ...BRASS})
    }
    // brass pull on the side facing the guest (+z)
    for (const e of [-1, 1]) s.add('brass', block(0.022, 0.034, 0.03, 0.007), {...o, at: [e * 0.055, body * 0.56, hz - 0.012], ...BRASS})
    s.add('brass', tube([[-0.055, body * 0.56, hz], [-0.045, body * 0.53, hz + 0.024], [0.045, body * 0.53, hz + 0.024], [0.055, body * 0.56, hz]], 0.011, {n: 6, straight: true}), {...o, ...BRASS})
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
  flat(slab(rect(0.82, 0.65, 0.09), 0.012, 0.004), 'cloth', CLOTH_TEAL, 0)
  const oval = (a, b) => Array.from({length: 24}, (_, k) => [a * Math.cos((k / 24) * TAU), b * Math.sin((k / 24) * TAU)])
  // one broad cream ring, 0.03 wide, and a dot
  flat(slab(oval(0.25, 0.18), 0.005, 0, {holes: [oval(0.22, 0.15)]}), 'vinyl', PALE, 0.011)
  flat(slab(oval(0.06, 0.045), 0.005, 0), 'vinyl', PALE, 0.011)
}
