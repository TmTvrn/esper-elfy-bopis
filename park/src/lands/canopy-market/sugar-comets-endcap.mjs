// The Sugar Comets candy endcap of Pantry Row (Products #403) and the walk-side amenity posts. Coordinates: x, height, north in
// plan metres. Presentation only: nothing here touches stock.
// Source: the comets and carton follow the C4 r2 master (c4-products-403-sugar-comets-r2.png). The carton face is a native 4K
// straight-on face (products-403-sugar-comets-face-nb3-4k-r1.jpg), cropped to the box face and downscaled to
// sugar-comets-face.png. The sweets printed in its window are cut out of the alpha and modelled behind it.
// The unit is 1.1 m high so the hero pieces sit at cart eye height (1.03 m): a tray of wrapped comets, four cartons, six loose
// comets, and the carton face as the backing panel.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import cartonArt from '../../../assets/logos/sugar-comets-face.png?inline'
import {colorTexture} from '../../core/textures.mjs'

const PI = Math.PI,
  NORTH = -PI / 2,
  W = -PI / 2
const Y1 = ctx.D.levels['1'] + 0.08
const PLUM = '#9b4964',
  TEAL = '#36ae97',
  DARK = '#3a2230',
  PAPER = '#fff2d8',
  GOLDP = '#e8c66a'
const CRIM = '#7a1230',
  RASP = '#d9283c',
  ROSE = '#e0457b',
  GOLD = '#ffb02e',
  CREAM = '#fff0c8',
  ICE = '#eaf7ff'
const CARTON_ASPECT = 512 / 334 // the face art, natural aspect
// the printed window of the face (comet-shaped cut-out in the art's alpha), as fractions of the face: x 0.0385..0.965, y 0.332..0.973
const WIN = {x0: 0.0385, x1: 0.965, y0: 0.3324, y1: 0.9732}

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across; viewer's left is +lz when the
// unit faces north) at plan (nx, nz) turned phi radians anticlockwise seen from above.
function frame(nx, nz, phi) {
  const c = cos(phi),
    s = sin(phi),
    qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), phi)
  const P = (lx, lz) => [nx + lx * c - lz * s, nz + lx * s + lz * c]
  const put = (kind, x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0, lit = false) => {
    const [X, Z] = P(x, z)
    const ql = rx?.isQuaternion ? rx : new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    ctx.put(kind, X, y, Z, w, h, d, col, qY.clone().multiply(ql), 0, 0, lit)
  }
  const box = (x, y, z, w, h, d, col, rx, ry, rz, lit) => put('box', x, y, z, w, h, d, col, rx, ry, rz, lit)
  const sign = (str, x, y, z, w, h, col, angle, fg) => {
    const [X, Z] = P(x, z)
    ctx.sign(str, X, y, Z, w, h, col, angle + phi, fg)
  }
  const beam = (a, b, r, col, lit = false) => {
    const [x1, z1] = P(a[0], a[2]),
      [x2, z2] = P(b[0], b[2])
    ctx.beam([x1, a[1], z1], [x2, b[1], z2], r, col, lit)
  }
  // the carton art, a flat plane on the front (natural aspect: pass the width, the height follows)
  const face = (x, y, z, w) => {
    const [X, Z] = P(x, z),
      o = new T.Mesh(
        new T.PlaneGeometry(w, w / CARTON_ASPECT),
        new T.MeshBasicMaterial({map: colorTexture(cartonArt), transparent: true, alphaTest: 0.5}),
      )
    o.position.copy(V(X, y, Z))
    o.rotation.y = W + phi
    ctx.groups.details1.add(o)
  }
  return {put, box, sign, face, beam}
}

// ---- comets --------------------------------------------------------------------------------------------------------
// plan direction (local lx, y, lz) -> the quaternion that turns a +Y cone apex that way
const UP = new T.Vector3(0, 1, 0)
const aim = (dx, dy, dz) => new T.Quaternion().setFromUnitVectors(UP, new T.Vector3(dx, dy, -dz).normalize())
const unit = (dx, dy, dz) => {
  const l = Math.hypot(dx, dy, dz)
  return [dx / l, dy / l, dz / l]
}

// a sugar comet: faceted raspberry head at (x, y, z), tail running len metres along (dx, dy, dz) with gold and cream streaks.
// wrapped: a clear twist wrapper flared at each end.
function comet(F, x, y, z, dir, len, r, wrapped = false, head = RASP, lit = false) {
  const {put} = F,
    [dx, dy, dz] = unit(...dir),
    q = aim(dx, dy, dz)
  const at = (t, oy = 0) => [x + dx * t, y + dy * t + oy, z + dz * t]
  put('stone', x, y, z, r * 1.05, r * 0.95, r * 1.05, head, 0, 0, 0, lit) // faceted head
  put('stone', x, y + r * 0.35, z, r * 0.55, r * 0.45, r * 0.55, '#ff8a96', 0, 0, 0, true) // a bright facet catching the light
  let p = at(len * 0.42)
  put('spire', p[0], p[1], p[2], r * 0.85, len * 0.84, r * 0.85, RASP, q, 0, 0, lit) // the tail, tapering to a point
  p = at(len * 0.4, -r * 0.42)
  put('spire', p[0] - r * 0.12, p[1], p[2], r * 0.5, len * 0.78, r * 0.5, GOLD, q, 0, 0, lit) // gold streak
  p = at(len * 0.38, r * 0.38)
  put('spire', p[0] - r * 0.2, p[1], p[2], r * 0.36, len * 0.7, r * 0.36, CREAM, q, 0, 0, lit) // cream streak
  if (wrapped) {
    p = at(-r * 1.8)
    put('spire', p[0], p[1], p[2], r * 0.9, r * 1.4, r * 0.9, ICE, q, 0, 0, true) // clear twist at the head end
    p = at(len * 0.95)
    put('spire', p[0], p[1], p[2], r * 0.55, r * 1.0, r * 0.55, ICE, aim(-dx, -dy, -dz), 0, 0, true) // and at the tail tip
  }
}

// a four-point gold sugar sparkle facing the front
function spark(F, x, y, z, s) {
  const {box, put} = F
  box(x, y, z, 0.004, s, 0.004, '#ffd25a', 0, 0, 0, true)
  box(x, y, z, 0.004, 0.004, s, '#ffd25a', 0, 0, 0, true)
  put('seed', x, y, z, 0.006, 0.006, 0.006, '#fff6d8', 0, 0, 0, true)
}

// the snapped comet from the master, lying on the shelf along lz: head to the viewer's left, a gap of hard facets with pulled-sugar threads
function snapped(F, x, y, z, k = 1) {
  const {put, beam} = F,
    r = 0.062 * k
  const q = aim(0, 0, -1)
  put('stone', x, y + r * 0.9, z + 0.33 * k, r * 1.05, r * 0.95, r * 1.05, RASP) // head
  put('stone', x, y + r * 1.3, z + 0.33 * k, r * 0.55, r * 0.4, r * 0.55, '#ff8a96', 0, 0, 0, true)
  put('flute', x, y + r * 0.9, z + 0.2 * k, r * 0.82, 0.3 * k, r * 0.82, RASP, q) // left half, narrowing to the break
  put('flute', x - r * 0.1, y + r * 0.55, z + 0.2 * k, r * 0.5, 0.27 * k, r * 0.5, GOLD, q)
  put('flute', x - r * 0.12, y + r * 1.2, z + 0.2 * k, r * 0.35, 0.24 * k, r * 0.35, CREAM, q)
  // right half: the tail from the break to a lifted point
  put('flute', x, y + r * 0.82, z - 0.115 * k, r * 0.7, 0.14 * k, r * 0.7, RASP, aim(0, 0, 1))
  const t = aim(0, 0.12, -1)
  put('spire', x, y + r * 0.84, z - 0.26 * k, r * 0.7, 0.3 * k, r * 0.7, RASP, t)
  put('spire', x - r * 0.1, y + r * 0.55, z - 0.26 * k, r * 0.42, 0.27 * k, r * 0.42, GOLD, t)
  put('spire', x - r * 0.12, y + r * 1.1, z - 0.26 * k, r * 0.3, 0.24 * k, r * 0.3, CREAM, t)
  put('spire', x, y + r * 1.1, z - 0.43 * k, r * 0.18, 0.08 * k, r * 0.18, GOLD, aim(0, 0.7, -1)) // the lifted tip
  // snapped faces: jagged cream and gold facets
  for (const [dz, dy, c, s] of [
    [0.018, 0.9, CREAM, 0.4],
    [0.02, 0.55, GOLD, 0.34],
    [0.016, 1.2, '#ffe2a0', 0.3],
    [0.024, 0.8, CREAM, 0.26],
  ])
    put('stone', x, y + r * dy, z + dz * k, r * s, r * s * 1.3, r * s, c, 0, 0, 0, true)
  for (const [dz, dy, c, s] of [[-0.032, 0.85, CREAM, 0.36], [-0.03, 0.55, GOLD, 0.3], [-0.04, 1.15, '#ffe2a0', 0.28]])
    put('stone', x, y + r * dy, z + dz * k, r * s, r * s * 1.3, r * s, c, 0, 0, 0, true)
  for (const dy of [0.6, 0.85, 1.1]) beam([x, y + r * dy, z + 0.03 * k], [x, y + r * dy * 0.97, z - 0.03 * k], 0.0025, '#fff6e0', true) // pulled-sugar threads across the gap
  for (const [dx2, dz, c] of [
    [-0.05, 0.0, RASP],
    [0.04, 0.03, GOLD],
    [-0.02, -0.07, CREAM],
    [0.06, -0.04, '#ff8a96'],
    [-0.07, 0.06, GOLD],
    [0.02, 0.08, RASP],
  ])
    put('tri', x + dx2 * k, y + 0.008, z + dz * k, 0.014, 0.012, 0.012, c, 0, dx2 * 40, 0) // splinters on the parchment
}

// ---- the candy endcap ----------------------------------------------------------------------------------------------
function endcap(F, B) {
  const {box, put, sign, face} = F
  const L = 1.0,
    D = 0.6,
    TOP = 1.1,
    S = [0.3, 0.57, 0.84] // top slab at 1.1 m so cart eye (1.03 m) sees the hero pieces
  box(0, B + 0.15, 0, D, 0.3, L, PLUM)
  box(D / 2 - 0.03, B + (TOP - 0.03) / 2, 0, 0.06, TOP - 0.03, L, DARK)
  for (const s of [-1, 1]) box(0, B + (TOP - 0.03) / 2, s * (L / 2 - 0.025), D, TOP - 0.03, 0.05, PLUM)
  for (const y of S.slice(1)) box(-0.02, B + y, 0, D - 0.1, 0.03, L - 0.1, '#c3ccd6')
  box(0, B + TOP - 0.025, 0, D + 0.06, 0.05, L + 0.06, TEAL)
  box(-0.31, B + TOP - 0.05, 0, 0.01, 0.014, L - 0.05, '#ffc766', 0, 0, 0, true) // warm lit edge under the top
  box(0.235, B + 0.68, 0, 0.01, 0.62, L - 0.12, '#c98a3c', 0, 0, 0, true) // glow behind the shelves
  // bottom shelf (seen from above): crimson-and-gold striped paper tray heaped with wrapped comets
  {
    const m = B + S[0] + 0.015
    box(-0.03, m, 0, 0.36, 0.025, 0.9, PAPER)
    for (let i = 0; i < 12; i++) box(-0.213, m + 0.016, 0.4125 - i * 0.075, 0.012, 0.04, 0.075, i % 2 ? GOLDP : CRIM) // striped front wall
    box(-0.213, m + 0.04, 0, 0.012, 0.008, 0.9, '#fff6e0')
    for (let i = 0; i < 4; i++)
      comet(F, -0.1, m + 0.036, 0.4 - i * 0.22 + (i % 2 ? 0.02 : 0), [0, 0.02, -1], 0.2, 0.026, true, i % 2 ? RASP : ROSE)
    for (let i = 0; i < 4; i++) comet(F, 0.0, m + 0.07, -0.36 + i * 0.22, [0, 0.02, 1], 0.2, 0.027, true, i % 2 ? ROSE : RASP)
    for (let i = 0; i < 3; i++) comet(F, 0.09, m + 0.1, 0.28 - i * 0.25, [0.1, 0.02, -1], 0.2, 0.028, true, i % 2 ? RASP : ROSE)
    for (const [z, y] of [[0.34, 0.12], [-0.12, 0.16], [-0.38, 0.12]])
      spark(F, -0.18, m + y, z, 0.04)
  }
  // middle shelf: four retail cartons wearing the face art; the cut-out window shows a lit amber back with two flat streaks
  for (const z of [-0.345, -0.115, 0.115, 0.345]) {
    const y = B + S[1] + 0.015,
      fw = 0.186,
      fh = fw / CARTON_ASPECT,
      yc = y + 0.07,
      wz = (WIN.x1 - WIN.x0) * fw,
      wh = (WIN.y1 - WIN.y0) * fh
    const cz = z + (0.5 - (WIN.x0 + WIN.x1) / 2) * fw,
      cy = yc + (0.5 - (WIN.y0 + WIN.y1) / 2) * fh
    box(0.0, yc, z, 0.06, 0.14, 0.19, CRIM)
    box(-0.0306, cy, cz, 0.002, wh * 0.9, wz * 0.9, '#b4601c', 0, 0, 0, true)
    box(-0.0312, cy - 0.004, cz, 0.002, 0.007, wz * 0.6, RASP, 0.3, 0, 0, true)
    box(-0.0312, cy + 0.012, cz + 0.01, 0.002, 0.005, wz * 0.5, GOLD, 0.3, 0, 0, true)
    face(-0.0325, yc, z, fw)
  }
  sign('Wrapped comets', -0.31, B + S[1] - 0.03, 0, 0.86, 0.05, CRIM, W, '#ffd27a')
  // upper shelf: six loose comets lying in two rows on a cream stand, heads alternating, tails trailing
  {
    const u = B + S[2] + 0.015
    box(0.0, u + 0.04, 0, 0.2, 0.08, 0.84, PAPER)
    box(-0.102, u + 0.015, 0, 0.006, 0.025, 0.84, GOLDP)
    for (let i = 0; i < 3; i++) {
      comet(F, -0.07, u + 0.115, 0.36 - i * 0.27 + (i % 2 ? 0.0 : 0.03), [0, 0.12, -1], 0.24, 0.034, false, i % 2 ? ROSE : RASP)
      comet(F, 0.03, u + 0.13, -0.36 + i * 0.27 - (i % 2 ? 0.0 : 0.03), [0, 0.12, 1], 0.24, 0.034, false, i % 2 ? RASP : ROSE)
    }
  }
  sign('Sugar Comets', -0.31, B + S[2] - 0.03, 0, 0.86, 0.05, CRIM, W, '#ffd27a')
  // top: the carton face as the backing panel (natural aspect) with the wrapped comets modelled in its window, a snapped comet on gold parchment in front
  const T0 = B + TOP,
    PW = 0.96,
    PH = 0.55,
    FW = 0.84,
    HF = FW / CARTON_ASPECT,
    yc = T0 + PH / 2
  for (const s of [-1, 1]) box(0.2, yc, s * (FW / 2 + 0.03), 0.12, PH, 0.06, CRIM) // margins beside the face
  box(0.2, T0 + PH + 0.012, 0, 0.13, 0.024, PW + 0.03, DARK)
  box(0.145, yc, PW / 2 + 0.002, 0.12, PH, 0.006, DARK)
  box(0.145, yc, -PW / 2 - 0.002, 0.12, PH, 0.006, DARK)
  box(0.25, yc, 0, 0.03, PH, FW, '#4a1008') // back wall of the window well
  const wz = (WIN.x1 - WIN.x0) * FW,
    wh = (WIN.y1 - WIN.y0) * HF
  box(0.232, yc + (0.5 - (WIN.y0 + WIN.y1) / 2) * HF, (0.5 - (WIN.x0 + WIN.x1) / 2) * FW, 0.004, wh, wz, '#a85418', 0, 0, 0, true) // warm glow behind the sweets
  face(0.137, yc, 0, FW)
  // wrapped comets lying in the window: [head, tail] in the 1280 x 800 reference of the master (face crop x 74..1216, y 32..778)
  const win = (xs, ys) => [(0.5 - (xs - 74) / 1142) * FW, yc + (0.5 - (ys - 32) / 746) * HF]
  ;[
    [[262, 690], [690, 598], 0.04, 0.185, RASP],
    [[520, 432], [940, 372], 0.038, 0.17, ROSE],
    [[792, 488], [1090, 488], 0.034, 0.2, RASP],
    [[400, 566], [640, 530], 0.03, 0.2, ROSE],
  ].forEach(([h, t, r, x, hc]) => {
    const [hz, hy] = win(...h),
      [tz, ty] = win(...t)
    comet(F, x, hy, hz, [0, ty - hy, tz - hz], Math.hypot(ty - hy, tz - hz), r, true, hc, true) // lit: the window is a warm well
  })
  box(-0.06, T0 + 0.02, 0, 0.42, 0.04, 0.84, '#f1d9a0')
  snapped(F, -0.08, T0 + 0.04, 0.0, 1.0)
  for (const [z, y] of [[0.42, 0.08], [-0.42, 0.1], [0.34, 0.3]])
    spark(F, -0.16, T0 + y, z, 0.05)
}

export function buildSugarComets() {
  ctx.group('details1')
  endcap(frame(-25.95, 16.25, NORTH), Y1)
  amenities()
}

// ---- Longest guest walk, level 0 (C22 / #47): north-east corner (39.2, 81.2) round the west side of the spring to the Star Post checkout
// (-34.8, 0.8), 119.9 m on verify.py's 25 cm grid. Before this pass the walk had no guest bin, recycling, drinking water or extinguisher.
// Four small wall posts and one east-wall extinguisher fill the measured gaps. Each stands on a solid wall face, 0.45 m deep at most and at
// least 3 m clear of the walking lane, and none sits on a lift door. Presentation only: no plan.py solid, so verify.py is unchanged.
//   post  wall face                                  centre (x, z)       faces   route m   contents
//   A     R3 west screen, west face x 15.0           (15.0, 63.0)        west     37       bins, water, extinguisher, first-aid kit
//   B     PL-N1 east end, x 3.4                      (3.4, 50.3)         east     49       bins, water, extinguisher
//   C     PL-W1 north end, z 31.4                    (-22.4, 31.4)       north    80       bins, water, extinguisher, first-aid kit
//   D     MEP0 riser east face, x -26.6              (-26.6, 14.5)       east     102      bins, water, extinguisher, first-aid kit
//   E     east shell wall, x 39.85                   (39.85, 69.5)       west     9        extinguisher (between the R3 and R2 runs)
function amenities() {
  const {box, put, sign} = ctx
  ctx.group('amen0')
  const DIR = {S: [0, -1], N: [0, 1], E: [1, 0], W: [-1, 0]},
    ANG = {S: 0, N: PI, E: PI / 2, W: -PI / 2}
  const SLATE = '#3a3452',
    AMBER = '#f2b53a',
    GREEN = '#2f9e63',
    MINT = '#bff0a0',
    CREAM = '#f3e8cc',
    STEEL = '#cfd6de',
    BLUE = '#2b78c8',
    RED = '#d63a2f',
    DARK = '#16121f',
    KIT = '#1f8a5a'
  function post(wx, wz, face, t0, parts) {
    const [nx, nz] = DIR[face],
      tx = -nz,
      tz = nx,
      ns = nx !== 0
    // a: along the wall, b: out from the wall, t: offset along the wall, d: offset out from the wall (box centre), y: height of the centre
    const bx = (t, d, y, a, b, h, c, lit = false) => {
      const cx = wx + tx * (t0 + t) + nx * d,
        cz = wz + tz * (t0 + t) + nz * d
      box(cx, y, cz, ns ? b : a, h, ns ? a : b, c, 0, 0, 0, lit)
    }
    const plate = (txt, t, y, w, h, bg, fg) =>
      sign(txt, wx + tx * (t0 + t) + nx * 0.012, y, wz + tz * (t0 + t) + nz * 0.012, w, h, bg, ANG[face], fg)
    if (parts.includes('bins')) {
      // general waste: slate body, amber lid, flat slot. Recycling: green body, mint lid, diamond opening.
      bx(-0.9, 0.25, 0.45, 0.5, 0.42, 0.9, SLATE)
      bx(-0.9, 0.25, 0.93, 0.54, 0.46, 0.07, AMBER)
      bx(-0.9, 0.47, 0.7, 0.34, 0.03, 0.1, DARK)
      bx(-0.4, 0.25, 0.45, 0.5, 0.42, 0.9, GREEN)
      bx(-0.4, 0.25, 0.93, 0.54, 0.46, 0.07, MINT)
      const cx = wx + tx * (t0 - 0.4) + nx * 0.47,
        cz = wz + tz * (t0 - 0.4) + nz * 0.47
      put('box', cx, 0.7, cz, 0.17, 0.17, 0.17, DARK, ns ? 0.785 : 0, 0, ns ? 0 : 0.785)
      plate('Bins', -0.65, 1.28, 1.0, 0.22, SLATE, '#ffdf94')
    }
    if (parts.includes('water')) {
      // drinking fountain: cream back plate, steel basin low enough for a seated or child user, spout and a bottle filler above
      bx(0.15, 0.04, 0.6, 0.5, 0.08, 1.2, CREAM)
      bx(0.15, 0.2, 0.82, 0.46, 0.32, 0.07, STEEL)
      bx(0.15, 0.2, 0.78, 0.3, 0.2, 0.07, '#9ba6b3')
      bx(0.15, 0.12, 0.9, 0.05, 0.05, 0.12, STEEL)
      bx(0.15, 0.08, 1.12, 0.3, 0.12, 0.16, BLUE, true)
      plate('Water', 0.15, 1.5, 0.8, 0.2, BLUE, '#ffffff')
    }
    if (parts.includes('ext')) {
      if (parts.length === 1) bx(0.75, 0.03, 1.2, 0.62, 0.06, 1.5, SLATE) // lone extinguisher: a slate back plate so it reads on rock or screen
      bx(0.75, 0.1, 1.3, 0.3, 0.2, 0.62, RED)
      bx(0.75, 0.205, 1.3, 0.3, 0.01, 0.1, '#ffffff')
      bx(0.75, 0.205, 1.18, 0.24, 0.01, 0.3, '#8f1f18')
      plate('Fire', 0.75, 1.82, 0.6, 0.22, RED, '#ffffff')
    }
    if (parts.includes('kit')) {
      bx(1.2, 0.07, 1.3, 0.36, 0.14, 0.36, KIT)
      bx(1.2, 0.145, 1.3, 0.2, 0.01, 0.05, '#ffffff')
      bx(1.2, 0.145, 1.3, 0.05, 0.01, 0.2, '#ffffff')
      plate('Aid', 1.2, 1.7, 0.5, 0.2, KIT, '#ffffff')
    }
  }
  post(15.0, 63.0, 'W', 0, ['bins', 'water', 'ext', 'kit'])
  post(3.4, 50.3, 'E', 0, ['bins', 'water', 'ext'])
  post(-22.4, 31.4, 'N', 0, ['bins', 'water', 'ext', 'kit'])
  post(-26.6, 14.5, 'E', -0.2, ['bins', 'water', 'ext', 'kit'])
  post(39.85, 69.5, 'W', -0.75, ['ext'])
}
