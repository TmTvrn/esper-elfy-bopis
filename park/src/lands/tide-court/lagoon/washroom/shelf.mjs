// The end of the towel shelf: blue boards with a lit porthole, the arched cap, and on top the net with its glass floats.
import {T, V, block, hull, turned, slab, tube, rope, ring, ball} from '../../../../style/pbr/kit.mjs'
import {BLUE, TEAL, DECK, PALE, DAMP, FLOAT, DEEP, PORT, PANE, CORD, SOAP, GOLD, CREAM, WAVE, PLUM, across, drape, ribbon, waves, stud, TAU, PI} from './common.mjs'

const Z0 = -3.52,
  Z1 = -5.48
/** How far the cap rises at depth z: an arch, highest a little behind the near end. */
const arch = z => 0.085 * Math.exp(-(((z + 4.15) / 0.55) ** 2))
const zs = (a, b, n) => Array.from({length: n + 1}, (_, i) => a + ((b - a) * i) / n)

function carcass(s) {
  // the closed side toward the table: fifteen boards, each its own width of shadow
  const n = 15,
    w = (Z0 - Z1 - 0.05) / n
  for (let i = 0; i < n; i++) {
    const z = Z0 - 0.025 - w * (i + 0.5),
      h = 1.73 + arch(z),
      out = [0, 0.004, -0.002, 0.003][i % 4]
    s.add('paintedWood', block(0.04, h, w - 0.007, 0.007), {at: [1.97 - out, 0.06 + h / 2, z], ...BLUE})
  }
  s.add('paintedWood', block(0.012, 1.74, Z0 - Z1 - 0.06, 0.002), {at: [1.993, 0.93, (Z0 + Z1) / 2], ...BLUE})
  // the far end is closed too
  for (let i = 0; i < 4; i++) s.add('paintedWood', block(0.122, 1.73, 0.03, 0.007), {at: [2.06 + i * 0.127, 0.93, Z1 + 0.012], ...BLUE})
  // posts, with a pegged collar at each board
  for (const x of [1.975, 2.525])
    for (const z of [Z0, Z1]) {
      s.add('paintedWood', block(0.062, 1.76, 0.062, 0.012), {at: [x, 0.93, z], ...TEAL})
      for (const y of [0.485, 0.885, 1.285]) s.add('wood', stud(0.011), {at: [x, y, z + (z === Z0 ? 0.03 : -0.03)], turn: [z === Z0 ? PI / 2 : -PI / 2, 0, 0], ...PALE})
    }
  // boards at their fixed heights, with a pale rubbed lip toward the guest and toward the open side
  for (const top of [0.1, 0.5, 0.9, 1.3]) {
    for (let i = 0; i < 3; i++) s.add('paintedWood', block(0.164, 0.03, 1.91, 0.005), {at: [2.075 + i * 0.172, top - 0.015, (Z0 + Z1) / 2], ...DECK})
    s.add('wood', block(0.5, 0.042, 0.022, 0.006), {at: [2.25, top - 0.022, Z0 + 0.012], ...PALE})
    s.add('paintedWood', block(0.022, 0.036, 1.88, 0.006), {at: [2.535, top - 0.019, (Z0 + Z1) / 2], ...TEAL})
  }
  // a header rail under the cap, and over the closed side the arched board
  s.add('paintedWood', block(0.5, 0.085, 0.04, 0.008), {at: [2.25, 1.752, Z0 + 0.004], ...TEAL})
  // the plinth: damp wood all around, mitred corners held by brass
  for (const [w2, d, x, z] of [[0.66, 0.06, 2.25, Z0 + 0.01], [0.66, 0.06, 2.25, Z1 - 0.01], [0.06, 1.96, 1.95, -4.5], [0.06, 1.96, 2.55, -4.5]]) {
    s.add('wood', block(w2, 0.085, d, 0.016), {at: [x, 0.0425, z], ...DAMP})
  }
  for (const [x, z] of [[1.95, Z0 + 0.04], [2.55, Z0 + 0.04], [2.05, Z0 + 0.04], [2.45, Z0 + 0.04]]) s.add('brass', stud(0.012), {at: [x, 0.045, z], turn: [PI / 2, 0, 0], ...GOLD})
  for (const z of zs(Z0 - 0.06, Z1 + 0.06, 6)) s.add('brass', stud(0.012), {at: [1.92, 0.045, z], turn: [0, 0, PI / 2], ...GOLD})

  // the arched cap: a thick pale plank with a raised lip along the side
  const line = zs(Z1 - 0.06, Z0 + 0.055, 18),
    band = (lo, hi) => [...line.map(z => [z, 1.79 + arch(z) + lo]), ...[...line].reverse().map(z => [z, 1.79 + arch(z) + hi])]
  s.add('wood', across(band(0, 0.062), 0.66, 0.014), {at: [1.93, 0, 0], ...PALE})
  s.add('wood', across(band(-0.008, 0.078), 0.045, 0.012), {at: [1.89, 0, 0], ...PALE})
  for (const z of zs(Z0 - 0.02, Z1 + 0.02, 7)) s.add('brass', stud(0.014), {at: [1.89, 1.825 + arch(z), z], turn: [0, 0, PI / 2], ...GOLD})
  for (const z of [Z0 + 0.06, Z1 - 0.065])
    for (const x of [1.96, 2.53]) s.add('brass', block(0.05, 0.075, 0.014, 0.004), {at: [x, 1.822 + arch(z), z], ...GOLD})
}

function porthole(s) {
  const c = [1.95, 1.33, -4.02],
    face = [PI / 2, -PI / 2, 0],
    at = (a, r, x = 0) => [c[0] - x, c[1] + r * Math.sin(a), c[2] + r * Math.cos(a)]
  s.add('brass', turned([[0.305, 0], [0.305, 0.03], [0.285, 0.056], [0.224, 0.066], [0.2, 0.05], [0.192, 0.006]], 20), {at: c, turn: face, ...GOLD})
  s.add('lamp', new T.CircleGeometry(0.197, 20), {at: [1.944, c[1], c[2]], turn: [0, -PI / 2, 0], ...PORT})
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU
    s.add('brass', stud(0.019, 0.02), {at: at(a, 0.276, 0.05), turn: [0, 0, PI / 2], ...GOLD})
  }
  s.add('glass', turned([[0.2, 0], [0.17, 0.028], [0.1, 0.046], [0, 0.052]], 20), {at: [1.943, c[1], c[2]], turn: [0, 0, PI / 2], ...PANE})
  // two hinge knuckles on one side, the latch dog on the other
  for (const dy of [-0.07, 0.07]) s.add('brass', turned([[0, -0.028], [0.022, -0.024], [0.022, 0.024], [0, 0.028]], 8), {at: [1.912, c[1] + dy, c[2] - 0.312], ...GOLD})
  s.add('brass', block(0.03, 0.04, 0.085, 0.008), {at: [1.915, c[1], c[2] + 0.315], ...GOLD})
  s.add('brass', stud(0.026, 0.04), {at: [1.9, c[1], c[2] + 0.345], turn: [0, 0, PI / 2], ...GOLD})
  // bubbles rising in the lit water
  for (const [dy, dz, r] of [[-0.09, 0.07, 0.022], [-0.035, 0.105, 0.012], [0.04, 0.055, 0.016], [0.09, -0.08, 0.01], [-0.11, -0.06, 0.013], [0.12, 0.03, 0.008]])
    s.add('ceramic', ball(r, 1), {at: [1.937, c[1] + dy, c[2] + dz], size: [0.3, 1, 1], ...SOAP})
}

/** What hangs on hooks at the side: a scrubbing brush, a sponge in a string bag, a hand towel on a ring. */
function hooks(s) {
  const hook = (y, z) => {
    s.add('brass', stud(0.03, 0.016, 8), {at: [1.95, y, z], turn: [0, 0, PI / 2], ...GOLD})
    s.add('brass', tube([[1.945, y, z], [1.9, y - 0.005, z], [1.885, y + 0.028, z]], 0.008, {n: 6, steps: 6}), {...GOLD})
  }
  // brush
  hook(0.95, -3.68)
  s.add('rope', tube([[1.895, 0.955, -3.68], [1.905, 0.91, -3.655], [1.915, 0.87, -3.68], [1.905, 0.91, -3.705], [1.895, 0.955, -3.68]], 0.006, {n: 5}), {...CORD})
  s.add('wood', across([[-3.705, 0.87], [-3.655, 0.87], [-3.662, 0.72], [-3.625, 0.66], [-3.618, 0.56], [-3.645, 0.53], [-3.715, 0.53], [-3.742, 0.56], [-3.735, 0.66], [-3.698, 0.72]], 0.035, 0.01), {at: [1.895, 0, 0], ...PALE})
  for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) s.add('rope', block(0.05, 0.016, 0.022, 0.004), {at: [1.875, 0.555 + j * 0.028, -3.71 + i * 0.03], ...CORD})
  // sponge in its bag
  hook(1.12, -5.02)
  const sp = [1.875, 0.8, -5.02]
  s.add('vinyl', hull(lumps(0.055, 0.085, 0.1, 3)), {at: sp, a: '#ffc531', smooth: 40})
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU
    s.add('rope', tube([[1.89, 1.13, -5.02], [sp[0] + 0.04 * Math.cos(a), sp[1] + 0.1, sp[2] + 0.06 * Math.sin(a)], [sp[0] + 0.068 * Math.cos(a), sp[1], sp[2] + 0.11 * Math.sin(a)], [sp[0], sp[1] - 0.11, sp[2]]], 0.005, {n: 4, steps: 10}), {...CORD})
  }
  for (const [dy, rz] of [[0.04, 0.11], [-0.045, 0.1]]) s.add('rope', tube(Array.from({length: 8}, (_, i) => [sp[0] + 0.068 * Math.cos((i / 8) * TAU), sp[1] + dy, sp[2] + rz * Math.sin((i / 8) * TAU)]), 0.004, {n: 4, closed: true, steps: 16}), {...CORD})
  // the thick hand towel on its ring, built toward +z and then turned to face the table
  // a batten across the boards and a few round pegs where hands have hung things
  for (const y of [0.2]) s.add('wood', block(0.022, 0.06, 1.9, 0.008), {at: [1.945, y, -4.5], ...PALE})
  for (const [y, z, r] of [[1.62, -3.66, 0.034], [0.72, -4.02, 0.028], [0.78, -4.36, 0.022], [1.02, -3.66, 0.02], [1.6, -4.72, 0.026]]) {
    s.add('wood', stud(r * 1.5, 0.012, 8), {at: [1.95, y, z], turn: [0, 0, PI / 2], ...PALE})
    s.add('brass', stud(r, r * 1.1, 8), {at: [1.94, y, z], turn: [0, 0, PI / 2], ...GOLD})
  }
  s.add('brass', stud(0.04, 0.02, 8), {at: [1.95, 1.04, -4.62], turn: [0, 0, PI / 2], ...GOLD})
  s.add('brass', ring(0.062, 0.011, {n: 14, m: 6}), {at: [1.915, 0.975, -4.62], turn: [0, PI / 2, 0], ...GOLD})
  const spin = new T.Matrix4().makeRotationY(-PI / 2).setPosition(1.915, 0.915, -4.62),
    t = drape({x: 0, y: 0, z: 0, wide: 0.25, front: 0.48, back: 0.38, r: 0.028, t: 0.028, fold: 0.012, lean: 0.05, seed: 2})
  s.add('cloth', t.cloth, {...CREAM, matrix: spin})
  for (const g of waves((u, v) => t.on(u, 0.37 - v), {swells: 2})) s.add('cloth', g, {...WAVE, matrix: spin})
}
function lumps(x, y, z, seed) {
  const pts = []
  for (const i of [-1, 0, 1])
    for (const j of [-1, 0, 1])
      for (const k of [-1, 0, 1]) {
        if (!i && !j && !k) continue
        const n = Math.hypot(i, j, k) ** 0.55,
          w = 1 + 0.09 * Math.sin(seed * 5 + i * 7 + j * 11 + k * 3)
        pts.push([(i * x * w) / n, (j * y * w) / n, (k * z * w) / n])
      }
  return pts
}

/** A towel folded once, seen from the fold's end: two soft layers that meet at one side. */
function folded(s, x, y, w, h, look, {into, flip = 1, z = -3.68, deep = 0.29, stripe = false} = {}) {
  const r = h / 2,
    o = []
  // round at the fold, squarer at the open side, with the slit between the layers
  for (let i = 0; i <= 5; i++) {
    const a = PI / 2 + (i / 5) * PI
    o.push([-w / 2 + r + r * Math.cos(a), r + r * Math.sin(a)])
  }
  o.push([w / 2 - 0.02, 0], [w / 2, h * 0.14], [w / 2, h * 0.38], [w / 2 - 0.022, h * 0.47], [-w * 0.18, h * 0.5], [w / 2 - 0.035, h * 0.55], [w / 2 - 0.008, h * 0.66], [w / 2 - 0.01, h * 0.88], [w / 2 - 0.045, h])
  const outline = flip > 0 ? o : o.map(([a, b]) => [-a, b]).reverse()
  s.add('cloth', slab(outline, deep, Math.min(0.022, h * 0.2)), {at: [x, y, z - deep / 2], into, ...look})
  if (stripe) for (const band of waves((u, v) => [x + (u - 0.5) * w * 0.86, y + h * 0.66 + v, z + deep / 2 + 0.002], {swells: 3, high: h * 0.16, wide: h * 0.11})) s.add('cloth', band, {into, ...WAVE})
}

/** The folded towels at the front end of the boards, a part of their own that the game keeps packs away from. */
function towels(s) {
  s.part('towels')
  const into = 'towels'
  // lowest board: three plum and three cream
  for (let i = 0; i < 3; i++) {
    folded(s, 2.135 + [0, 0.006, -0.004][i], 0.102 + i * 0.094, 0.225, 0.092, PLUM, {into})
    folded(s, 2.378 + [0, -0.007, 0.003][i], 0.102 + i * 0.094, 0.235, 0.092, CREAM, {into, flip: -1, stripe: i === 0})
  }
  folded(s, 2.29, 0.502, 0.4, 0.085, CREAM, {into, flip: -1})
  folded(s, 2.285, 0.589, 0.385, 0.085, CREAM, {into, stripe: true})
  folded(s, 2.27, 0.676, 0.42, 0.11, CREAM, {into})
  // two rolled washcloths and a stack
  for (const [x, y, look] of [[2.12, 0.967, PLUM], [2.255, 0.967, CREAM], [2.19, 1.08, CREAM]]) roll(s, x, y, 0.065, look, into)
  folded(s, 2.42, 0.902, 0.17, 0.08, PLUM, {into, flip: -1})
  folded(s, 2.42, 0.984, 0.17, 0.08, CREAM, {into, flip: -1})
  folded(s, 2.28, 1.302, 0.4, 0.1, CREAM, {into, stripe: true})
  folded(s, 2.25, 1.404, 0.36, 0.1, PLUM, {into, flip: -1})
  folded(s, 2.27, 1.506, 0.33, 0.09, CREAM, {into})
}
/** A rolled cloth, its spiral toward the guest. */
function roll(s, x, y, r, look, into) {
  s.add('cloth', turned([[r * 0.86, 0], [r, 0.02], [r, 0.27], [r * 0.86, 0.29], [0, 0.29]], 12), {at: [x, y, -3.83], turn: [PI / 2, 0, 0], into, ...look})
  const line = Array.from({length: 30}, (_, i) => {
    const a = i * 0.42,
      k = r * (0.12 + (0.64 * i) / 29)
    return [x + k * Math.cos(a), y + k * Math.sin(a), -3.537]
  })
  s.add('cloth', ribbon(line, 0.008), {into, ...(look === PLUM ? CREAM : WAVE)})
}

/** A glass float in a knotted rope cage. */
function float(s, c, r, look, lean = 0) {
  s.add('glass', ball(r, 3), {at: c, ...look})
  const q = new T.Quaternion().setFromEuler(new T.Euler(lean, 0.5, lean * 0.6)),
    on = (lat, lon) => V(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)).multiplyScalar(r * 1.035).applyQuaternion(q).add(V(c))
  const N = 7,
    lats = [PI / 2 - 0.3, 0.45, -0.35, -1.1],
    node = (i, j) => on(lats[i], ((j + (i % 2) / 2) / N) * TAU)
  const cord = Math.max(0.008, r * 0.052)
  for (let j = 0; j < N; j++)
    for (let i = 0; i < 3; i++)
      for (const k of i % 2 ? [j, j + 1] : [j, j - 1]) {
        const [a, b] = [node(i, j), node(i + 1, k)],
          m = a.clone().add(b).multiplyScalar(0.5).sub(V(c)).setLength(r * 1.045).add(V(c))
        s.add('rope', tube([a.toArray(), m.toArray(), b.toArray()], cord, {n: 4, steps: 3}), {...CORD})
      }
  for (let i = 1; i < 3; i++) for (let j = 0; j < N; j++) s.add('rope', ball(cord * 1.9, 0), {at: node(i, j).toArray(), ...CORD})
  s.add('rope', tube(Array.from({length: N}, (_, j) => node(0, j).toArray()), cord * 1.4, {n: 5, closed: true, steps: N * 3}), {...CORD})
  s.add('rope', ring(r * 0.14, cord * 1.6, {n: 10, m: 5}), {at: on(PI / 2, 0).add(V(0, r * 0.11, 0).applyQuaternion(q)).toArray(), turn: [lean, 0.5, lean * 0.6], ...CORD})
}

function crown(s) {
  float(s, [2.27, 2.08, -4.14], 0.205, FLOAT, 0.25)
  float(s, [2.11, 2.02, -4.52], 0.16, DEEP, -0.2)
  float(s, [2.36, 2.015, -3.76], 0.15, FLOAT, 0.15)
  // two spars: one leaning over the far end, one climbing from the near corner, both with a knob at each end
  const spar = (a, b, r) => {
    const d = V(b).sub(V(a)),
      q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()),
      e = new T.Euler().setFromQuaternion(q, 'YXZ'),
      L = d.length()
    s.add('wood', turned([[0, -0.03], [r * 1.5, -0.01], [r * 1.5, 0.03], [r, 0.05], [r * 0.82, L - 0.05], [r * 1.35, L - 0.03], [r * 1.35, L + 0.02], [0, L + 0.04]], 8), {at: a, turn: [e.x, e.y, e.z], ...PALE})
    for (const t of [0.2, 0.75]) {
      for (let k = -1; k <= 1; k += 2) {
        const p = V(a).addScaledVector(d, t + (k * 0.019) / L)
        s.add('rope', ring(r * 1.08, 0.01, {n: 8, m: 4}).rotateX(PI / 2), {at: p.toArray(), turn: [e.x, e.y, e.z], ...CORD})
      }
    }
  }
  const TL = [2.42, 2.66, -5.22],
    TR = [2.6, 2.6, -3.63],
    BR = [2.55, 1.93, -3.62],
    BL = [2.5, 1.9, -4.9]
  spar([2.25, 1.83, -4.84], [2.43, 2.74, -5.28], 0.028)
  spar([2.03, 1.86, -3.56], [2.64, 2.63, -3.64], 0.033)
  spar([2.56, 1.83, -3.7], [2.6, 2.68, -3.62], 0.022)
  spar([2.16, 1.9, -3.5], [2.68, 2.07, -3.58], 0.02)
  s.add('rope', rope(TL, TR, 0.07, 0.022), {...CORD})
  s.add('rope', rope([2.04, 1.87, -3.57], TL, 0.2, 0.017), {...CORD})
  // the lashing where the spar meets the cap
  for (let i = 0; i < 4; i++) s.add('rope', ring(0.052 - i * 0.003, 0.012, {n: 10, m: 4}), {at: [2.03 + i * 0.022, 1.86 + i * 0.026, -3.565], turn: [0.9, 0.9, 0], ...CORD})
  s.add('rope', rope([2.0, 1.85, -3.55], [1.9, 1.62, -3.56], -0.01, 0.014), {...CORD})
  s.add('rope', ball(0.03, 0), {at: [1.9, 1.61, -3.56], ...CORD})
  // the net: diamonds, sagging in the middle
  const P = (u, v) => {
    const top = V(TL).lerp(V(TR), u),
      low = V(BL).lerp(V(BR), u)
    top.y -= 0.07 * Math.sin(u * PI)
    const p = low.lerp(top, v),
      bag = Math.sin(u * PI) * Math.sin(v * PI)
    return p.add(V(0.04 * bag, -0.19 * bag, 0))
  }
  const NU = 8,
    NV = 6
  for (let k = -NV; k <= NU; k++)
    for (const dir of [1, -1]) {
      const pts = []
      for (let j = 0; j <= NV; j++) {
        const i = dir > 0 ? k + j : k + NV - j
        if (i >= 0 && i <= NU) pts.push(P(i / NU, j / NV).toArray())
      }
      if (pts.length > 1) s.add('rope', tube(pts, 0.009, {n: 4, steps: (pts.length - 1) * 2}), {...CORD})
    }
  for (let j = 1; j < NV; j++) for (let i = j % 2; i <= NU; i += 2) s.add('rope', ball(0.014, 0), {at: P(i / NU, j / NV).toArray(), ...CORD})
}

/** On the cap, behind the floats: a woven basket with rolled cloths, a stack of towels, a sponge, two bottles. */
function topStuff(s) {
  const y = z => 1.852 + arch(z)
  // the basket
  const [bx, bz] = [2.19, -5.27],
    by = y(bz)
  const square = (h, k) =>
    Array.from({length: 16}, (_, i) => {
      const a = (i / 16) * TAU,
        c = Math.cos(a),
        d = Math.sin(a)
      return [bx + 0.13 * k * Math.sign(c) * Math.abs(c) ** 0.5, by + h, bz + 0.17 * k * Math.sign(d) * Math.abs(d) ** 0.5]
    })
  for (let i = 0; i < 6; i++) s.add('rope', tube(square(0.015 + i * 0.03, 0.82 + i * 0.033), 0.017, {n: 4, closed: true, steps: 20}), {...CORD})
  s.add('rope', tube(square(0.2, 1.05), 0.026, {n: 5, closed: true, steps: 20}), {...CORD})
  for (const [i, p] of square(0, 0.87).entries()) if (i % 2 === 0) s.add('wood', tube([p, [bx + (p[0] - bx) * 1.19, by + 0.2, bz + (p[2] - bz) * 1.19]], 0.008, {n: 4, straight: true}), {...PALE})
  for (const [dx, dz, look] of [[-0.05, -0.05, WAVE], [0.05, 0.01, CREAM], [-0.03, 0.08, CREAM]])
    s.add('cloth', turned([[0.045, 0], [0.055, 0.03], [0.055, 0.2], [0.045, 0.22], [0, 0.22]], 10), {at: [bx + dx, by + 0.05, bz + dz], turn: [0.12, 0, dx], ...look})
  // stack
  const bottom = y(-4.93) - 0.012
  folded(s, 2.3, bottom, 0.34, 0.085, CREAM, {z: -4.8, deep: 0.27, stripe: true})
  folded(s, 2.31, bottom + 0.087, 0.3, 0.085, CREAM, {z: -4.82, deep: 0.24, flip: -1})
  s.add('vinyl', hull(lumps(0.085, 0.055, 0.075, 1)), {at: [2.02, y(-4.74) + 0.045, -4.74], a: '#ffc531', smooth: 40})
  // a soap flask and a tin beside the near float
  bottle(s, [2.45, y(-3.56), -3.55], 0.85, DEEP)
  bottle(s, [2.12, y(-3.6) - 0.004, -3.62], 0.6, FLOAT)
}
export function bottle(s, [x, y, z], k, look) {
  s.add('glass', turned([[0, 0], [0.058, 0.004], [0.068, 0.025], [0.068, 0.13], [0.05, 0.155], [0.028, 0.17], [0.028, 0.19], [0, 0.19]], 8), {at: [x, y, z], size: k, ...look})
  s.add('wood', turned([[0.033, 0], [0.033, 0.03], [0.026, 0.045], [0, 0.045]], 8), {at: [x, y + 0.185 * k, z], size: k, ...PALE})
  s.add('rope', ring(0.03, 0.007, {n: 10, m: 4}), {at: [x, y + 0.172 * k, z], turn: [PI / 2, 0, 0], size: k, ...CORD})
}

export function shelf(s) {
  carcass(s)
  porthole(s)
  hooks(s)
  towels(s)
  crown(s)
  topStuff(s)
}
