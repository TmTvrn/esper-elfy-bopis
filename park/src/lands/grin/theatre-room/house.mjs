// Grin Theatre — the house behind the seats: velvet on every wall, a tent roof with a brass sun, padded walls and steps for the rows,
// two lifts that open like mouths, the flat before the entrance and the ramp to the stage.
// Places are given in meters of the park plan, x and north, like the walls and doors they stand before; at() turns them into the room's frame.
import {Set3, T, block, slab, turned, tube, ring, ball, warp, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, VELVET, GUM, TOOTH, BULB, LACQUER, WOOD} from './looks.mjs'
import {drapeSheet, swagSheet, fringeStrip} from './curtains/cloth.mjs'
import {buildTooth} from './arch/shapes.mjs'

export const ready = true

const at = (x, y, north) => [x + 29, y, 65 - north]
const WALL = {...VELVET, a: '#5e1024', b: '#16030a', c: '#b8404a'} // calmer than the curtains of the stage
const NIGHT = {...VELVET, a: '#35091c', b: '#100208', c: '#7c2838'}
const CORD = {a: '#e2a846', b: '#6b4214', c: '#f6d27a'}
const CARPET = {a: '#6a1228', b: '#24060f', c: '#a83848', wear: 0.6}
const ROOF = 7.42

/** Velvet along a wall from one point of the plan to another. It hangs in front of the line, on the side `left` of the way. */
function drape(s, [x0, n0], [x1, n1], y0, y1, {seed = 0, look = WALL, off = 0.1, amp = 0.1} = {}) {
  const long = Math.hypot(x1 - x0, n1 - n0),
    [ax, , az] = at(x0, 0, n0),
    [bx, , bz] = at(x1, 0, n1)
  const turn = -Math.atan2(bz - az, bx - ax),
    folds = Math.max(2, Math.round(long / 0.42))
  s.add('velvet', drapeSheet({x0: 0, x1: long, y0, y1, z0: off, cols: folds * 6, rows: 5, amp, folds, seed}), {at: [ax, 0, az], turn: [0, turn, 0], smooth: 60, ...look})
}

/** A swag of velvet with cord and fringe between two places. It hangs to the right of the way from a to b. */
function swag(s, a, b, sag, seed) {
  const long = Math.hypot(b[0] - a[0], b[2] - a[2]),
    put = {at: a, turn: [0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0]}
  const {geo, bottomCurve} = swagSheet({p0: [0, 0, 0], p1: [long, 0, 0], sag, topSag: sag * 0.2, folds: 4, foldDepth: 0.09, cols: 16, rows: 9, seed})
  s.add('velvet', geo, {...put, ...VELVET})
  s.add('rope', tube(bottomCurve, 0.026, {n: 6, steps: 18}), {...put, ...CORD})
  s.add('rope', fringeStrip(bottomCurve, {perMeter: 26, len: 0.13, rad: 0.009, seed}), {...put, ...CORD})
}

const sconce = (s, x, y, n, out) => {
  // a brass shell with a bulb in it, on a wall that looks toward `out`
  const [px, py, pz] = at(x, y, n),
    dx = Math.sin(out),
    dz = Math.cos(out)
  s.add('brass', turned([[0.001, -0.22], [0.05, -0.2], [0.03, -0.12], [0.1, 0], [0.15, 0.14], [0.13, 0.15], [0.08, 0.02], [0.001, 0]], 14), {at: [px + dx * 0.2, py, pz + dz * 0.2], smooth: 40, ...GOLD})
  s.add('brass', tube([[px, py - 0.1, pz], [px + dx * 0.1, py - 0.24, pz + dz * 0.1], [px + dx * 0.2, py - 0.16, pz + dz * 0.2]], 0.022, {n: 6, steps: 8}), GOLD)
  s.add('brass', turned([[0.001, 0], [0.09, 0], [0.09, 0.02], [0.05, 0.04], [0.001, 0.04]], 12), {at: [px, py - 0.1, pz], turn: [PI / 2, out, 0], ...DARK_GOLD})
  s.add('lamp', ball(0.085, 2), {at: [px + dx * 0.2, py + 0.12, pz + dz * 0.2], smooth: 80, ...BULB})
}

function walls(s) {
  // west: over the shelves; east: down to the floor, then the baffle of the side door
  drape(s, [-39.9, 60.4], [-39.9, 74.2], 3.0, ROOF + 0.1, {seed: 1.3, off: 0.16})
  drape(s, [-20.1, 60.5], [-20.1, 67.9], 0.03, ROOF + 0.1, {seed: 2.1, off: -0.16})
  drape(s, [-23.02, 74.2], [-23.02, 67.95], 0.03, ROOF + 0.1, {seed: 0.6, off: 0.12, look: {...WALL, a: '#6c1228'}})
  drape(s, [-23.05, 67.9], [-20.1, 67.9], 3.1, ROOF + 0.1, {seed: 3.3, off: 0.1})
  // south: beside the lifts, over them and over the entrance
  const back = 60.42
  for (const [a, b, y] of [[-39.85, -38.68, 0.03], [-35.92, -35.28, 0.03], [-32.52, -32.1, 0.03], [-27.7, -20.15, 0.03], [-38.68, -35.92, 3.35], [-35.28, -32.52, 3.35], [-32.1, -27.7, 3.3]])
    drape(s, [a, back], [b, back], y, ROOF + 0.1, {seed: a, off: -0.06, amp: 0.08})
  // a brass rail and swags where the walls meet the roof
  const line = (a, b) => {
    const long = Math.hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.round(long / 2.3)
    s.add('brass', tube([a, b], 0.045, {n: 8, steps: 1}), GOLD)
    const p = i => [0, 1, 2].map(k => a[k] + ((b[k] - a[k]) * i) / n)
    for (let i = 0; i < n; i++) swag(s, p(i), p(i + 1), 0.72, i * 1.7 + a[0])
    for (let i = 0; i <= n; i++) {
      s.add('brass', ball(0.1, 2), {at: p(i), smooth: 60, ...GOLD})
      s.add('rope', turned([[0.02, 0], [0.06, -0.04], [0.09, -0.34], [0.001, -0.33]].reverse(), 10), {at: p(i).map((v, k) => (k === 1 ? v - 0.1 : v)), ...CORD})
    }
  }
  line(at(-39.62, 7.05, 60.8), at(-39.62, 7.05, 74))
  line(at(-20.42, 7.05, 67.8), at(-20.42, 7.05, 60.8))
  line(at(-39.4, 7.05, 60.72), at(-20.6, 7.05, 60.72))
  // tall brass posts with sconces
  for (const n of [61.4, 63.9, 66.4, 68.9, 71.4]) {
    s.add('brass', turned([[0.1, 3], [0.06, 3.12], [0.045, 3.3], [0.045, 6.7], [0.09, 6.85], [0.05, 7.05]], 10), {at: at(-39.5, 0, n), smooth: 40, ...DARK_GOLD})
    sconce(s, -39.46, 4.3, n, PI / 2)
  }
  for (const n of [61.4, 63.9]) {
    s.add('brass', turned([[0.16, 0], [0.14, 0.12], [0.06, 0.26], [0.045, 0.5], [0.045, 6.7], [0.09, 6.85], [0.05, 7.05]], 10), {at: at(-20.5, 0, n), smooth: 40, ...DARK_GOLD})
    sconce(s, -20.54, 2.75, n, -PI / 2)
  }
  s.add('wood', block(0.1, 0.2, 7.3, 0.02), {at: at(-20.2, 0.1, 64.2), ...WOOD})
}

function above(s) {
  // the dark over the wings, so that no daylight falls in beside the stage
  drape(s, [-39.9, 77.3], [-33.4, 77.3], 4.9, 8.6, {seed: 5, off: 0, look: NIGHT})
  drape(s, [-39.9, 74], [-39.9, 77.4], 4.9, 8.6, {seed: 6, off: 0.1, look: NIGHT})
}

function roof(s) {
  // twelve gores of dark velvet, gold seams with small bulbs, and a brass sun in the middle
  const mid = [-30, 67.2],
    H = 7.46,
    edge = t => {
      const c = Math.cos(t),
        k = Math.min(9.95 / Math.max(1e-3, Math.abs(c)), Math.sin(t) > 0 ? 9.4 / Math.sin(t) : -7.0 / Math.min(-1e-3, Math.sin(t)))
      return [mid[0] + c * k, mid[1] + Math.sin(t) * k]
    }
  const N = 72,
    R = 7,
    pos = [[], []]
  const p = (i, r) => {
    const [x, n] = edge((i / N) * TAU + 0.001),
      k = r / R,
      gore = Math.abs(((i % 6) / 6) * 2 - 1), // 1 on the seams
      sag = (1 - gore * gore) * Math.sin(Math.min(1, k * 1.15) * PI) * 0.42 + Math.sin(k * PI) * 0.14 - (1 - k) * 0.25
    return at(mid[0] + (x - mid[0]) * k, H - Math.max(sag, -0.25), mid[1] + (n - mid[1]) * k)
  }
  for (let i = 0; i < N; i++)
    for (let r = 0; r < R; r++) {
      const [a, b, c, d] = [p(i, r), p(i + 1, r), p(i + 1, r + 1), p(i, r + 1)],
        out = pos[Math.floor(i / 6) % 2]
      if (r) out.push(...a, ...b, ...c)
      out.push(...a, ...c, ...d)
    }
  pos.forEach((list, k) => {
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(list, 3))
    const normal = new T.Vector3().fromArray(list, 3).sub(new T.Vector3().fromArray(list, 0)).cross(new T.Vector3().fromArray(list, 6).sub(new T.Vector3().fromArray(list, 0)))
    if (normal.y > 0) for (let i = 0; i < list.length; i += 9) for (let j = 0; j < 3; j++) { const q = g.attributes.position.array; [q[i + 3 + j], q[i + 6 + j]] = [q[i + 6 + j], q[i + 3 + j]] }
    s.add('velvet', g, {smooth: 70, ...(k ? NIGHT : {...WALL, a: '#741530'})})
  })
  for (let i = 0; i < 12; i++) {
    const seam = Array.from({length: R + 1}, (_, r) => p(i * 6, r).map((v, k) => (k === 1 ? v - 0.02 : v)))
    s.add('rope', tube(seam, 0.03, {n: 5, steps: 14}), CORD)
    for (const r of [2, 3.5, 5, 6.3]) {
      const a = p(i * 6, r)
      s.add('brass', ball(0.045, 1), {at: [a[0], a[1] - 0.05, a[2]], ...GOLD})
      s.add('lamp', ball(0.032, 1), {at: [a[0], a[1] - 0.1, a[2]], smooth: 80, ...BULB, k: [0.9]})
    }
  }
  // the sun: a gear whose rays are teeth, with a lens of lamp glass
  const [cx, cy, cz] = at(mid[0], H - 0.12, mid[1])
  s.add('brass', turned([[0.001, -0.3], [0.2, -0.3], [0.34, -0.22], [0.42, -0.24], [0.5, -0.12], [0.62, -0.1], [0.66, 0], [0.001, 0.02]], 32), {at: [cx, cy, cz], smooth: 35, ...GOLD})
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU,
      long = i % 2 ? 0.36 : 0.56
    s.add('ivory', buildTooth({width: 0.17, length: long, sides: 9, seed: i + 3}), {at: [cx + Math.cos(a) * 0.62, cy - 0.07, cz + Math.sin(a) * 0.62], turn: [0, -a, 0], smooth: 34, ...TOOTH})
  }
  s.add('lamp', turned([[0.001, -0.16], [0.12, -0.13], [0.19, 0], [0.001, 0.02]], 24), {at: [cx, cy - 0.29, cz], smooth: 80, ...BULB, k: [1.1]})
}

function seatBanks(s) {
  // steps for the rows, 15 cm each
  const tiers = [[63.61, 65.28, 0.45], [65.28, 66.78, 0.3], [66.78, 68.28, 0.15]]
  for (const side of [-1, 1])
    tiers.forEach(([n0, n1, h], k) => {
      const a = !k && side < 0 ? 2.33 : 1.5,
        g = n1 - 0.44
      const slabOf = (x0, x1, na, nb, y) => {
        s.add('wood', block(x1 - x0, y, nb - na, 0.012), {at: at(-30 + (side * (x0 + x1)) / 2, y / 2, (na + nb) / 2), ...WOOD, a: '#4e2c20'})
        s.add('cloth', block(x1 - x0 - 0.06, 0.012, nb - na - 0.02, 0.004), {at: at(-30 + (side * (x0 + x1)) / 2, y + 0.004, (na + nb) / 2), ...CARPET})
      }
      slabOf(a, 4.94, n0, g, h)
      slabOf(a + 0.3 * Math.round(h / 0.15 - 1), 4.94, g, n1, h)
      for (let i = 1; i < h / 0.15; i++) slabOf(a + 0.3 * (i - 1), a + 0.3 * i, g, n1, 0.15 * i)
      s.add('brass', block(4.94 - a, 0.035, 0.045, 0.008), {at: at(-30 + (side * (a + 4.94)) / 2, h + 0.004, n1), ...GOLD})
      s.add('lamp', block(4.94 - a - 0.1, 0.012, 0.012, 0.003), {at: at(-30 + (side * (a + 4.94)) / 2, h - 0.03, n1 + 0.012), ...BULB, k: [0.5]})
      const n = Math.round((4.94 - a) / 0.24)
      for (let i = 0; i < n; i++) {
        const x = -30 + side * (a + ((4.94 - a) * (i + 0.5)) / n)
        s.add('ivory', slab([[-0.1, 0], [0.1, 0], [0, -0.085]], 0.02, 0.006), {at: at(x, h - 0.035, n1 + 0.004), ...TOOTH})
      }
    })
  // padded velvet walls with brass rails
  const run = (a, b) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(long / 0.72)),
      [mx, , mz] = at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0])
    const put = (mat, g, x, y, z, look) => s.add(mat, g, {at: [mx + x * Math.cos(turn) + z * Math.sin(turn), y, mz - x * Math.sin(turn) + z * Math.cos(turn)], turn: [0, turn, 0], ...look})
    put('wood', block(long, 0.62, 0.08, 0.01), 0, 0.36, 0, WOOD)
    put('wood', block(long, 0.11, 0.16, 0.02), 0, 0.055, 0, {...WOOD, a: '#52301f'})
    put('brass', block(long, 0.06, 0.17, 0.022), 0, 0.71, 0, {smooth: 30, ...GOLD})
    put('brass', block(long, 0.02, 0.13, 0.006), 0, 0.125, 0, DARK_GOLD)
    for (let i = 0; i < n; i++)
      for (const z of [-1, 1]) {
        const x = -long / 2 + (long * (i + 0.5)) / n,
          w = long / n - 0.06
        const pad = warp(new T.BoxGeometry(w, 0.48, 0.07, 6, 5, 1), (px, py, pz) => {
          const u = 1 - (2 * px / w) ** 2, v = 1 - (py / 0.24) ** 2, d = Math.hypot(px, py)
          return [px, py, pz * z > 0 ? pz + z * (0.05 * Math.sqrt(Math.max(0, u * v)) - 0.035 * Math.exp(-d * d * 260)) : pz]
        })
        put('velvet', pad, x, 0.4, z * 0.055, {smooth: 70, ...VELVET})
        put('brass', ball(0.02, 1), x, 0.4, z * 0.115, GOLD)
      }
  }
  for (const side of [-1, 1]) {
    const X = -30 + side * 5.02,
      A = -30 + side * 1.6
    run([X, 63.55], [X, 69.5])
    run([A, 63.55], [X, 63.55])
    for (const [x, n] of [[X, 63.55], [X, 69.5], [A, 63.55]]) {
      s.add('brass', turned([[0.13, 0], [0.13, 0.05], [0.09, 0.11], [0.075, 0.2], [0.075, 0.66], [0.12, 0.72], [0.12, 0.77], [0.05, 0.8], [0.001, 0.8]], 16), {at: at(x, 0, n), smooth: 35, ...GOLD})
      s.add('ivory', buildTooth({width: 0.17, length: 0.24, sides: 10, seed: x}), {at: at(x, 0.8, n), turn: [0, 0, PI / 2], smooth: 34, ...TOOTH})
    }
    // hand rail behind the last row
    const a = side < 0 ? 2.33 : 1.6
    s.add('brass', tube([at(-30 + side * a, 1.24, 63.58), at(-30 + side * 5, 1.24, 63.58)], 0.03, {n: 8, steps: 1}), {smooth: 60, ...GOLD})
    for (let i = 0; i < 4; i++) {
      const x = -30 + side * (a + ((5 - a) * i) / 3)
      s.add('brass', tube([at(x, 0.74, 63.58), at(x, 1.24, 63.58)], 0.02, {n: 6, steps: 1}), {smooth: 60, ...DARK_GOLD})
    }
  }
  // wheelchair places: an inlaid brass wheel with a small smile
  for (const [x, n] of [[-28, 68.95], [-26.85, 68.95], [-31.88, 64.38]]) {
    s.add('cloth', block(0.9, 0.012, 1.2, 0.004), {at: at(x, 0.008, n), a: '#2a5e60', b: '#0f2a2e', c: '#6ab0a8'})
    s.add('brass', ring(0.2, 0.012, {n: 24, m: 5}), {at: at(x, 0.016, n - 0.05), turn: [PI / 2, 0, 0], ...GOLD})
    for (let i = 0; i < 4; i++) s.add('brass', block(0.38, 0.006, 0.014, 0.002), {at: at(x, 0.017, n - 0.05), turn: [0, (i * PI) / 4, 0], ...GOLD})
    s.add('brass', tube([at(x - 0.2, 0.016, n + 0.28), at(x - 0.1, 0.016, n + 0.4), at(x + 0.1, 0.016, n + 0.4), at(x + 0.2, 0.016, n + 0.28)], 0.011, {n: 5, steps: 10}), GOLD)
  }
  // low lamps along the aisles
  const low = (x, n, out) => {
    const [px, , pz] = at(x, 0, n)
    s.add('brass', turned([[0.001, 0.1], [0.05, 0.09], [0.1, 0.02], [0.11, 0], [0.09, 0], [0.001, 0.05]].reverse(), 12), {at: [px + out * 0.14, 0.27, pz], smooth: 40, ...GOLD})
    s.add('lamp', ball(0.03, 1), {at: [px + out * 0.14, 0.275, pz], smooth: 80, ...BULB, k: [1]})
  }
  for (const n of [64.4, 65.9, 67.4, 68.9]) (low(-35.12, n, -1), low(-24.88, n, 1))
}

function liftMouth(s, x) {
  // doors in a grinning mouth: gum, teeth, two eyes under brass lids
  const P = (dx, y, dn) => at(x + dx, y, 60.3 + dn)
  s.add('wood', block(2.56, 3.34, 0.1, 0.01), {at: P(0, 1.67, 0.05), ...WOOD, a: '#4e2c20'})
  for (const d of [-1, 1]) {
    s.add('enamel', block(0.73, 2.36, 0.06, 0.016), {at: P(d * 0.375, 1.2, 0.15), ...LACQUER})
    s.add('brass', slab([[0, -0.62], [0.27, -0.1], [0.27, 0.5], [0, 1.0], [-0.27, 0.5], [-0.27, -0.1]], 0.024, 0.008, {holes: [[[0, -0.55], [-0.235, -0.09], [-0.235, 0.485], [0, 0.93], [0.235, 0.485], [0.235, -0.09]]]}), {at: P(d * 0.375, 1.13, 0.18), turn: [0, PI, 0], ...GOLD})
    s.add('crystal', turned([[0.001, 0], [0.09, 0], [0.06, 0.05], [0.001, 0.06]], 4), {at: P(d * 0.375, 1.3, 0.18), turn: [-PI / 2, PI, 0], a: '#e02238', b: '#5a0412', c: '#ff8a70', k: [0.8, 0.8, 1], wear: 0})
    s.add('brass', tube([P(d * 0.05, 0.95, 0.2), P(d * 0.05, 1.1, 0.25), P(d * 0.05, 1.5, 0.25), P(d * 0.05, 1.65, 0.2)], 0.018, {n: 6, steps: 8}), GOLD)
    s.add('brass', turned([[0.2, 0], [0.18, 0.12], [0.11, 0.22], [0.09, 0.4], [0.09, 2.2], [0.16, 2.38], [0.19, 2.5], [0.1, 2.56], [0.001, 2.56]], 16), {at: P(d * 1.04, 0, 0.22), smooth: 35, ...GOLD})
    s.add('lamp', ball(0.11, 2), {at: P(d * 1.04, 2.68, 0.22), smooth: 80, ...BULB, k: [1.1]})
  }
  const lip = u => P(u * 1.28, 2.52 + 0.46 * (1 - u * u), 0.3 + 0.42 * (1 - u * u))
  s.add('enamel', tube(Array.from({length: 11}, (_, i) => lip(i / 5 - 1)), u => 0.11 + 0.08 * Math.sin(u * PI), {n: 12, steps: 26}), {smooth: 70, ...GUM})
  for (let i = 0; i < 9; i++) {
    const u = (i - 4) / 4.9,
      p = lip(u)
    s.add('ivory', buildTooth({width: 0.24, length: i % 2 ? 0.4 : 0.3, sides: 10, seed: i + x}), {at: [p[0], p[1] - 0.1, p[2]], turn: [0, 0, -PI / 2], smooth: 34, ...TOOTH, k: [0.4, 0.5, 0.3]})
  }
  for (const d of [-1, 1]) {
    const p = P(d * 0.45, 3.24, 0.5)
    s.add('eye', ball(0.23, 3), {at: p, smooth: 80, a: '#f2cfa8', b: '#c4524a', c: '#ffffff', k: [0.6]})
    s.add('lamp', slab(Array.from({length: 20}, (_, i) => [Math.cos((i / 20) * TAU) * 0.1, Math.sin((i / 20) * TAU) * 0.1]), 0.012, 0.003), {at: [p[0], p[1], p[2] - 0.236], turn: [0, PI, 0], a: '#ff9a28', c: '#ffcf60', k: [0.5]})
    s.add('enamel', slab([[0, -0.1], [0.026, 0], [0, 0.1], [-0.026, 0]], 0.012, 0.002), {at: [p[0], p[1], p[2] - 0.25], turn: [0, PI, 0], a: '#120608', b: '#080304'})
    s.add('brass', new T.SphereGeometry(0.262, 20, 8, 0, TAU, 0, PI * 0.36), {at: p, turn: [-0.2, 0, d * 0.16], smooth: 50, ...GOLD})
    s.add('brass', ring(0.24, 0.026, {n: 24, m: 6}), {at: [p[0], p[1] + 0.1, p[2]], turn: [PI / 2 - 0.2, 0, d * 0.16], smooth: 60, ...GOLD})
  }
  s.add('cloth', block(1.66, 0.012, 1.3, 0.004), {at: P(0, 0.008, 0.98), ...CARPET})
  for (const d of [-1, 1]) s.add('brass', block(0.03, 0.014, 1.3, 0.004), {at: P(d * 0.83, 0.009, 0.98), ...GOLD})
}

function entrance(s) {
  // the back of the flat before the entrance. Its two moving lips belong to the park
  s.add('wood', block(5.5, 3, 0.16, 0.02), {at: at(-30, 1.5, 62.22), ...WOOD, a: '#4e2c20'})
  drape(s, [-32.66, 62.34], [-27.34, 62.34], 0.1, 2.94, {seed: 4.4, off: -0.05, amp: 0.045, look: WALL})
  for (const y of [0.1, 2.98]) s.add('brass', tube([at(-32.74, y, 62.4), at(-27.26, y, 62.4)], 0.05, {n: 8, steps: 1}), {smooth: 60, ...GOLD})
  for (const x of [-32.74, -27.26]) {
    s.add('brass', turned([[0.12, 0], [0.1, 0.1], [0.06, 0.2], [0.06, 2.9], [0.11, 3], [0.11, 3.06], [0.001, 3.2]], 12), {at: at(x, 0, 62.36), smooth: 35, ...GOLD})
  }
  // playbills high on the cloth, over the Split Grins stand, and two on the way to the side door
  const bill = (p, turn, r, k) => {
    const [px, py, pz] = p,
      nx = Math.sin(turn), nz = Math.cos(turn),
      W = (x, y, d) => [px + x * nz + d * nx, py + y, pz - x * nx + d * nz]
    s.add('enamel', turned([[r, 0], [r, 0.03], [r * 0.9, 0.045], [0.001, 0.05]], 28), {at: p, turn: [PI / 2, turn, 0], smooth: 35, a: ['#24505a', '#7a3414', '#3c2a66'][k], b: '#120a16'})
    s.add('brass', ring(r, 0.045, {n: 32, m: 8}), {at: W(0, 0, 0.03), turn: [0, turn, 0], smooth: 60, ...GOLD})
    if (k === 0) {
      s.add('enamel', tube([[-0.62, 0.14], [-0.3, -0.24], [0.3, -0.24], [0.62, 0.14]].map(([x, y]) => W(x * r, y * r, 0.09)), 0.075 * r, {n: 8, steps: 14}), {smooth: 70, ...GUM})
      for (let i = 0; i < 5; i++) s.add('ivory', buildTooth({width: 0.2 * r, length: 0.3 * r, sides: 8, seed: i}), {at: W((i - 2) * 0.19 * r, (-0.13 + 0.05 * (i - 2) ** 2 * 0.5) * r, 0.09), turn: [0, 0, -PI / 2], smooth: 34, ...TOOTH})
      for (const d of [-1, 0, 1]) s.add('brass', ball(0.09 * r, 2), {at: W(d * 0.3 * r, (0.38 + (d ? 0 : 0.16)) * r, 0.07), smooth: 60, ...GOLD})
    } else if (k === 1) {
      const star = Array.from({length: 14}, (_, i) => { const a = (i / 14) * TAU, q = (i % 2 ? 0.3 : 0.72) * r; return [Math.sin(a) * q, Math.cos(a) * q] })
      s.add('brass', slab(star, 0.05, 0.015), {at: W(0, 0, 0.05), turn: [0, turn, 0], ...GOLD})
      s.add('crystal', turned([[0.001, 0], [0.15, 0], [0.1, 0.09], [0.001, 0.1]], 7), {at: W(0, 0, 0.1), turn: [PI / 2, turn, 0], size: r, a: '#e02238', b: '#5a0412', c: '#ff8a70', k: [0.8, 0.8, 1], wear: 0})
    } else {
      s.add('brass', slab([[0, 0.6], [0.34, 0.24], [0.42, -0.2], [0, -0.6], [-0.42, -0.2], [-0.34, 0.24]].map(q => q.map(v => v * r)), 0.05, 0.02), {at: W(0, 0, 0.05), turn: [0, turn, 0], ...GOLD})
      for (const [x, y] of [[-0.17, 0.02], [0.17, 0.02], [0, 0.26]]) s.add('lamp', ball(0.075 * r, 2), {at: W(x * r, y * r, 0.1), smooth: 80, ...BULB, k: [0.6]})
      s.add('enamel', tube([[-0.2, -0.22], [0, -0.32], [0.2, -0.22]].map(([x, y]) => W(x * r, y * r, 0.105)), 0.03 * r, {n: 6, steps: 8}), {...GUM})
    }
  }
  for (let i = 0; i < 3; i++) bill(at(-26.2 + i * 2.2, 4.75, 60.72), PI, 0.74, i)
  bill(at(-20.34, 1.8, 66.6), -PI / 2, 0.5, 2)
  bill(at(-20.34, 1.8, 65.2), -PI / 2, 0.5, 1)
}

function ramp(s) {
  // carpet and brass on the ramp to the stage, 0 to 0.6 m high
  const n0 = 66.6, n1 = 74.4, long = Math.hypot(n1 - n0, 0.6), tilt = Math.atan2(0.6, n1 - n0),
    q = (x, u, d = 0) => at(x, 0.005 + 0.6 * u + d, n0 + (n1 - n0) * u)
  s.add('cloth', block(1.24, 0.02, long, 0.004), {at: q(-23.85, 0.5, 0.004), turn: [tilt, 0, 0], ...CARPET})
  for (const x of [-24.48, -23.22]) {
    s.add('brass', tube([q(x, 0, 0.03), q(x, 1, 0.03)], 0.03, {n: 8, steps: 1}), {smooth: 60, ...GOLD})
    // the closed side under the ramp
    const side = slab([[0, 0], [n1 - n0, 0], [n1 - n0, 0.6], [0, 0.012]], 0.05, 0.004)
    s.add('wood', side, {at: at(x + (x < -24 ? 0.03 : 0.02), 0, n0), turn: [0, PI / 2, 0], ...WOOD})
  }
  s.add('cloth', block(1.36, 0.02, 1.5, 0.004), {at: at(-23.85, 0.09, 65.9), ...CARPET})
  s.add('brass', block(1.44, 0.03, 0.06, 0.01), {at: at(-23.85, 0.09, 65.16), ...GOLD})
  for (let i = 1; i < 13; i++) s.add('brass', tube([q(-24.38, i / 13, 0.016), q(-23.32, i / 13, 0.016)], 0.008, {n: 5, steps: 1}), DARK_GOLD)
}

export function build() {
  const s = new Set3('house')
  walls(s)
  above(s)
  roof(s)
  seatBanks(s)
  liftMouth(s, -37.3)
  liftMouth(s, -33.9)
  entrance(s)
  ramp(s)
  return {group: s.finish()}
}
