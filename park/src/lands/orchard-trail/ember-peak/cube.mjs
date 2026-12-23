// The Sector 13 Lava Cube, a cracked basalt cube with a glowing top, its expedition kits and the crystal gondolas on the rail
// overhead. Product sheet #329; the logo on sheet #330 is not used.
import * as T from 'three'
import {ctx, cos, sin} from '../../../core/scene-context.mjs'
import {randomAt} from '../../../core/random.mjs'
import {mixPoints} from '../../../core/points.mjs'
import {FY, add, enamel} from './kit.mjs'
import {tau} from '../../../core/math.mjs'

// Where the cube stands. u runs right of its front face, w out of it.
export const CX = 18.6,
  CZ = 34.2
const TH = (64.6 * Math.PI) / 180 // front faces east-south-east, toward the walk and the A4 threshold
const SC = 1.22
export const loc = (u, w) => [CX + SC * (u * cos(TH) + w * sin(TH)), CZ + SC * (u * sin(TH) - w * cos(TH))] // u right of the front face, w out of it
export const BY = 0.5
export const [tx, tz] = loc(0, 0)

export function buildLavaCube() {
  const {sign} = ctx
  {
    // The unmarked vault keeps the same local axes, half-metre rock and
    // 1.55 × 1.20 × 1.30 m shell (zero letters/logos on the vault). Everything shares one baked enamel batch.
    const {loop, quad, tri, join, lid, rod, gem, shade, mix, finish} = enamel('Sector 13 · basalt vault and expedition kits')
    const dark = '#180e24',
      iron = '#353349',
      steel = '#73839e',
      silver = '#e1edff',
      copper = '#aa4726',
      gold = '#ffab37',
      cream = '#fff3bb'
    const fire = '#ff4306',
      sun = '#ffb00d',
      lemon = '#fff589',
      green = '#afed19',
      jade = '#195349',
      lav = '#9d68a8'
    const frame =
      (x, y, z, a, s = 1) =>
      (u, v, w) => [x + s * (u * cos(a) + w * sin(a)), y + s * v, z + s * (u * sin(a) - w * cos(a))]
    const F = frame(CX, BY, CZ, TH, SC),
      R = (x, y, z) => F(z, y, -x),
      B = (x, y, z) => F(-x, y, -z),
      L = (x, y, z) => F(-z, y, x)
    const top = f => (x, y, z) => f(x, z, -y)
    const rect = (f, x, y, z, w, h, b) =>
      [
        [-w + b, -h],
        [w - b, -h],
        [w, -h + b],
        [w, h - b],
        [w - b, h],
        [-w + b, h],
        [-w, h - b],
        [-w, -h + b],
      ].map(([u, v]) => f(x + u, y + v, z))
    // Front faces have a cool upper edge and a narrow warm return underneath.
    function plate(f, x, y, z, w, h, b, d, lo, hi) {
      const t = Math.min(d * 0.4, b * 0.45),
        a = rect(f, x, y, z - d, w, h, b),
        m = rect(f, x, y, z - t, w, h, b),
        n = rect(f, x, y, z, w - t, h - t, b - t)
      join(a, m, dark, lo, true)
      join(m, n, hi, lo, true)
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8,
          c = k => (k < 3 || k === 7 ? lo : hi)
        tri(n[i], n[j], f(x, y, z), c(i), c(j), mix(lo, hi, 0.34))
      }
    }
    function dial(f, x, y, z, r, lo, hi, n = 10, depth = 0.016) {
      const ring = (d, s) => loop(n, t => f(x + s * cos(t), y + s * sin(t), d))
      const rim = ring(z, r)
      join(ring(z - depth, r * 0.97), rim, lo, hi, true)
      lid(rim, f(x, y, z + r * 0.135), lo, hi)
    }
    function button(f, x, y, z, r, colour) {
      dial(f, x, y, z, r, dark, copper)
      dial(f, x, y, z + 0.009, r * 0.84, gold, cream)
      dial(f, x, y, z + 0.018, r * 0.69, colour, cream)
      tri(
        f(x - r * 0.38, y + r * 0.24, z + 0.021),
        f(x - r * 0.13, y + r * 0.49, z + 0.021),
        f(x - r * 0.03, y + r * 0.21, z + r * 0.16 + 0.019),
        '#ffffff',
      )
    }
    function spurGear(f, x, y, z0, z1, rIn, rOut, teeth, lo, hi, phase = 0) {
      const gRing = d =>
        loop(teeth * 4, (t, i) => {
          const r = i % 4 < 2 ? rOut : rIn
          return f(x + r * cos(t + phase), y + r * sin(t + phase), d)
        })
      join(gRing(z0), gRing(z1), lo, hi, true)
      for (const d of [z0, z1]) lid(gRing(d), f(x, y, d), hi, lo)
    }
    // Tapering incandescent magma cracks with dark charred basalt lips and white-hot cores.
    function vein(f, pts, w = 0.012, c = fire, lip = true) {
      let prev
      pts.forEach(([x, y, z], i) => {
        const l = pts[Math.max(0, i - 1)],
          h = pts[Math.min(pts.length - 1, i + 1)],
          a = Math.atan2(h[1] - l[1], h[0] - l[0])
        const r = w * (i === 0 || i === pts.length - 1 ? 0.32 : 0.84 + 0.46 * randomAt(i + 3))
        const ks = lip ? [-2.25, -1.55, -0.72, 0, 0.72, 1.55, 2.25] : [-1.6, -0.72, 0, 0.72, 1.6]
        const row = ks.map((k, j) => {
          const mid = lip ? 3 : 2,
            edge = lip && (j === 1 || j === 5)
          return f(x - k * r * sin(a), y + k * r * cos(a), z + 0.002 + (j === mid ? 0.004 : edge ? 0.005 : 0))
        })
        const inks = lip ? ['#21102a', '#5e1a32', c, '#fff9b8', c, '#6e182c', '#21102a'] : ['#7c2038', c, '#fff8b0', c, '#9b1c27']
        if (prev)
          for (let j = 0; j < ks.length - 1; j++) quad(prev[j], row[j], row[j + 1], prev[j + 1], inks[j], inks[j], inks[j + 1], inks[j + 1])
        prev = row
      })
    }
    // Multi-faceted charred-basalt shell catching lavender skylight above and molten bounce below.
    const shell = (v, r) => rect(top(F), 0, 0, v, 0.635 - r, 0.533 - r, 0.119 - r * 0.63)
    const layers = [
      [0, 0.065, '#572136'],
      [0.072, 0, '#22132e'],
      [0.44, -0.006, '#381e46'],
      [0.9, 0, '#543060'],
      [0.962, 0.034, '#8b5692'],
      [0.985, 0.081, '#bc77a4'],
    ]
    let last
    for (const [y, r, c] of layers) {
      const edge = shell(y, r)
      if (last) join(last[0], edge, last[1], c, true)
      last = [edge, c]
    }
    lid(last[0], F(0, 0.985, 0), '#65365e', '#ff6d2e')
    lid(shell(0, 0.065), F(0, 0, 0), dark)
    // Craggy chiseled volcanic rock cheek facets hugging the four vertical chamfered corners and crown shoulders.
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const yy = 0.17 + k * 0.33 + (randomAt(sx * 7 + sz * 11 + k) - 0.5) * 0.05
          const s = 0.058 + 0.026 * randomAt(k * 5 + sx + sz * 3)
          gem(
            F(sx * 0.592, yy, sz * 0.492),
            s * 1.1,
            s * 1.55,
            s * 1.05,
            k === 0 ? '#2a142d' : '#3c204a',
            k === 2 ? lav : '#78457c',
            sx * 0.016,
          )
        }
        gem(F(sx * 0.48, 0.968, sz * 0.39), 0.115, 0.046, 0.105, '#4d2652', '#b36ea0', sx * 0.012)
      }
    for (const [f, z] of [[F, 0.533], [B, 0.533], [R, 0.635], [L, 0.635]]) {
      for (const [x, y, r] of [
        [-0.421, 0.835, 0.035],
        [-0.346, 0.925, 0.013],
        [0.424, 0.15, 0.025],
        [0.391, 0.084, 0.013],
        [0.353, 0.899, 0.031],
        [0.298, 0.89, 0.014],
        [-0.465, 0.22, 0.022],
        [0.47, 0.79, 0.024],
      ]) {
        const u = x * (z > 0.6 ? 0.79 : 1)
        const pit = loop(6, t => f(u + r * cos(t), y + r * 0.82 * sin(t), z + 0.003)),
          rim = loop(6, t => f(u + r * 1.28 * cos(t), y + r * sin(t), z + 0.002))
        join(pit, rim, '#9d5d7e', '#442146', true)
        lid(pit, f(u, y, z + 0.001), dark, '#2d1330')
      }
      if (f === F) continue
      const w = z > 0.6 ? 0.328 : 0.414
      plate(f, 0, 0.491, z + 0.009, w + 0.024, 0.345, 0.063, 0.024, dark, '#30213a')
      plate(f, 0, 0.491, z + 0.022, w, 0.329, 0.059, 0.022, '#4a3147', steel)
      plate(f, 0, 0.491, z + 0.032, w - 0.039, 0.284, 0.042, 0.016, dark, iron)
      if (f !== R)
        for (const x of [-0.144, 0, 0.144]) {
          plate(f, x, 0.49, z + 0.046, 0.047, 0.21, 0.029, 0.02, iron, steel)
          plate(f, x, 0.49, z + 0.051, 0.02, 0.164, 0.014, 0.01, copper, fire)
        }
      for (const s of [-1, 1]) for (const k of [-1, 1]) dial(f, s * (w - 0.042), 0.49 + k * 0.278, z + 0.031, 0.016, copper, cream, 6)
      vein(f, [[0.18, 0.006, z], [0.14, 0.079, z], [0.17, 0.143, z], [0.134, 0.19, z + 0.026]], 0.009)
      vein(
        f,
        [
          [-0.26, 0.953, z - 0.027],
          [-0.179, 0.884, z],
          [-0.04, 0.905, z],
          [0.061, 0.866, z],
          [0.106, 0.957, z - 0.028],
          [0.165, 0.984, z - 0.075],
        ],
        0.011,
      )
    }
    // Dramatic branching incandescent fissures wrapping over front, top and right volcanic edges.
    vein(F, [[-0.22, 0.981, 0.459], [-0.18, 0.956, 0.507], [-0.15, 0.9, 0.533], [-0.244, 0.874, 0.533], [-0.283, 0.803, 0.538]], 0.011)
    vein(F, [[-0.53, 0.74, 0.51], [-0.47, 0.79, 0.533], [-0.37, 0.84, 0.533], [-0.244, 0.874, 0.533]], 0.008)
    vein(F, [[0.098, 0.82, 0.552], [0.143, 0.884, 0.533], [0.12, 0.925, 0.521], [0.18, 0.962, 0.5], [0.201, 0.984, 0.456]], 0.013)
    vein(F, [[0.416, 0.609, 0.553], [0.472, 0.626, 0.533], [0.516, 0.68, 0.533], [0.567, 0.707, 0.482], [0.635, 0.768, 0.414]], 0.015)
    vein(F, [[0.472, 0.626, 0.533], [0.495, 0.52, 0.533], [0.53, 0.43, 0.52], [0.585, 0.35, 0.46]], 0.01)
    vein(R, [[-0.414, 0.768, 0.635], [-0.31, 0.817, 0.635], [-0.27, 0.892, 0.635], [-0.186, 0.961, 0.603], [-0.165, 0.985, 0.558]], 0.014)
    vein(R, [[-0.414, 0.768, 0.635], [-0.384, 0.54, 0.635], [-0.41, 0.426, 0.635], [-0.372, 0.274, 0.635], [-0.4, 0.107, 0.635]], 0.011)
    vein(R, [[-0.384, 0.54, 0.635], [-0.29, 0.59, 0.635], [-0.22, 0.66, 0.635]], 0.008)
    vein(F, [[0.117, 0.01, 0.477], [0.081, 0.068, 0.533], [0.112, 0.131, 0.533], [0.181, 0.169, 0.54]], 0.015)
    vein(F, [[-0.18, 0.02, 0.48], [-0.14, 0.09, 0.533], [-0.09, 0.15, 0.536]], 0.01)
    vein(
      B,
      [
        [-0.484, 0.085, 0.533],
        [-0.46, 0.278, 0.533],
        [-0.49, 0.377, 0.533],
        [-0.465, 0.604, 0.533],
        [-0.507, 0.825, 0.533],
        [-0.446, 0.951, 0.506],
      ],
      0.012,
    )
    // Countersunk titanium hatch, perimeter hex bolts, copper spring hinge, interlocking cutaway gears & crossed pressure lock.
    plate(F, 0, 0.49, 0.544, 0.453, 0.365, 0.064, 0.023, dark, dark)
    plate(F, 0, 0.49, 0.56, 0.436, 0.347, 0.052, 0.019, '#36405a', '#9baec6')
    plate(F, 0, 0.49, 0.571, 0.384, 0.3, 0.057, 0.016, '#1a142b', '#44374d')
    plate(F, 0, 0.329, 0.578, 0.352, 0.126, 0.044, 0.014, dark, '#2c1524')
    // Perimeter hex rivets framing the bolted titanium faceplate.
    for (const u of [-0.34, -0.17, 0, 0.17, 0.34])
      for (const s of [-1, 1]) dial(F, u, 0.49 + s * 0.316, 0.564, 0.013, iron, silver, 6, 0.01)
    for (const v of [-0.14, 0.14]) for (const s of [-1, 1]) dial(F, s * 0.402, 0.49 + v, 0.564, 0.013, iron, silver, 6, 0.01)
    // Recessed dark cutaway bay behind the X-lock revealing interlocking brass & steel spur gears.
    plate(F, 0, 0.628, 0.582, 0.345, 0.152, 0.042, 0.012, dark, '#23142e')
    spurGear(F, 0, 0.628, 0.584, 0.604, 0.168, 0.196, 16, '#6e341c', gold, 0.12)
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        spurGear(
          F,
          sx * 0.228,
          0.628 + sy * 0.088,
          0.585,
          0.603,
          0.054,
          0.074,
          9,
          sx > 0 ? copper : iron,
          sx > 0 ? cream : silver,
          sy * 0.4,
        )
        dial(F, sx * 0.228, 0.628 + sy * 0.088, 0.608, 0.024, dark, gold, 6, 0.008)
      }
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) dial(F, s * 0.383, 0.49 + t * 0.293, 0.564, 0.018, dark, gold, 6)
      plate(F, s * 0.282, 0.628, 0.592, 0.073, 0.106, 0.024, 0.027, iron, steel)
      plate(F, s * 0.285, 0.63, 0.604, 0.044, 0.064, 0.016, 0.018, dark, iron)
      plate(F, s * 0.204, 0.63, 0.62, 0.086, 0.023, 0.009, 0.03, '#66444a', silver)
      plate(F, -0.458, 0.49 + s * 0.172, 0.59, 0.074, 0.054, 0.012, 0.076, copper, gold)
      for (const n of [-1, 1])
        rod(
          F(-0.466, 0.49 + s * 0.172 + n * 0.033, 0.598),
          F(-0.466, 0.49 + s * 0.172 + n * 0.033 + 0.024, 0.598),
          0.044,
          copper,
          8,
          0.044,
          gold,
        )
      dial(F, -0.424, 0.49 + s * 0.172, 0.594, 0.014, dark, cream, 6, 0.009)
    }
    rod(F(-0.466, 0.344, 0.594), F(-0.466, 0.642, 0.594), 0.022, copper, 8)
    for (let i = 0; i < 9; i++)
      rod(F(-0.466, 0.362 + i * 0.029, 0.595), F(-0.466, 0.375 + i * 0.029, 0.595), 0.033, '#d36320', 8, 0.034, '#ffe7a0')
    for (const [r, w, c, h] of [
      [0.162, 0.616, dark, steel],
      [0.141, 0.625, steel, silver],
      [0.132, 0.628, dark, copper],
      [0.096, 0.638, iron, steel],
    ])
      dial(F, 0, 0.628, w, r, c, h, 18)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const arm = (u, v, w) => F(s * (u - v) * 0.707, 0.628 + t * (u + v) * 0.707, w)
        plate(arm, 0.104, 0, 0.665, 0.103, 0.038, 0.012, 0.045, '#554451', '#c0cfea')
        plate(arm, 0.111, 0, 0.668, 0.041, 0.014, 0.008, 0.009, dark, iron)
        plate(arm, 0.191, 0, 0.678, 0.029, 0.051, 0.01, 0.041, iron, silver)
        dial(arm, 0.191, 0, 0.683, 0.012, copper, cream, 6)
      }
    button(F, 0, 0.628, 0.675, 0.072, sun)
    gem(F(0, 0.628, 0.706), 0.042, 0.042, 0.024, fire, '#fffee0')
    // Two bare rollers. Model only the visible half of each knurled collar + emerald jewel bearings.
    rod(F(-0.319, 0.329, 0.568), F(0.319, 0.329, 0.568), 0.06, dark, 10)
    for (const s of [-1, 1]) {
      button(F, s * 0.302, 0.329, 0.605, 0.052, green)
      const barrel = (x, r, a) => F(s * x, 0.329 + r * sin(a), 0.568 + r * cos(a))
      const stripe = [
        '#5b3142',
        '#76434d',
        '#564157',
        '#726583',
        '#b8aad1',
        '#fff4fd',
        '#c6bdd4',
        '#655775',
        '#544960',
        '#9b8ca4',
        '#635267',
      ]
      for (let j = 0; j < 10; j++) {
        const a = (j - 5) * 0.324,
          b = a + 0.324,
          lo = stripe[j],
          hi = stripe[j + 1]
        quad(
          barrel(0.014, 0.108, a),
          barrel(0.194, 0.108, a),
          barrel(0.194, 0.108, b),
          barrel(0.014, 0.108, b),
          lo,
          shade(lo, 0.8),
          shade(hi, 0.8),
          hi,
        )
        for (const x of [0.012, 0.193, 0.235]) {
          quad(barrel(x, 0.113, a), barrel(x + 0.009, 0.113, a), barrel(x + 0.009, 0.113, b), barrel(x, 0.113, b), dark, hi, lo, dark)
          quad(barrel(x, 0.113, a), barrel(x, 0.113, b), barrel(x, 0.055, b), barrel(x, 0.055, a), iron, dark, dark, iron)
        }
      }
      for (let i = 0; i < 24; i++) {
        const a = (i - 12) * 0.133,
          b = a + 0.133,
          r = i % 2 ? 0.108 : 0.118,
          q = i % 2 ? 0.118 : 0.108
        quad(
          barrel(0.201, r, a),
          barrel(0.237, r, a),
          barrel(0.237, q, b),
          barrel(0.201, q, b),
          i % 2 ? steel : dark,
          i % 2 ? silver : iron,
          i % 2 ? iron : dark,
          i % 2 ? steel : iron,
        )
      }
    }
    // Sliding cheek cutaway on R: twin copper guide pins, interlocking brass flywheel & side valve gear-wheel,
    // faceted glowing cyan coolant disc, cyan/amber core piston and hot tangerine energy seed.
    dial(R, 0, 0.49, 0.654, 0.215, dark, '#5c1d28', 14, 0.012)
    dial(R, 0, 0.49, 0.657, 0.125, fire, sun, 12, 0.006)
    for (const s of [-1, 1]) {
      rod(R(-0.205, 0.49 + s * 0.238, 0.651), R(-0.205, 0.49 + s * 0.238, 1.016), 0.02, copper, 7, 0.02, gold)
      rod(R(-0.205, 0.49 + s * 0.238, 0.656), R(-0.205, 0.49 + s * 0.238, 0.706), 0.036, copper, 7, 0.036, gold)
      rod(R(-0.205, 0.49 + s * 0.238, 0.919), R(-0.205, 0.49 + s * 0.238, 0.968), 0.035, copper, 7, 0.035, cream)
    }
    // Central stepped glowing cyan/amber core piston axle.
    rod(R(0, 0.49, 0.65), R(0, 0.49, 0.81), 0.052, copper, 10, 0.046, gold)
    rod(R(0, 0.49, 0.81), R(0, 0.49, 0.93), 0.038, '#068ca3', 10, 0.042, '#b8fff8')
    rod(R(0, 0.49, 0.92), R(0, 0.49, 1.006), 0.034, fire, 8, 0.03, lemon)
    // Main toothed brass flywheel + interlocking smaller brass/copper side valve gear-wheel.
    spurGear(R, 0, 0.49, 0.704, 0.766, 0.143, 0.176, 12, copper, gold, 0)
    dial(R, 0, 0.49, 0.77, 0.118, '#74301e', gold, 12)
    dial(R, 0, 0.49, 0.782, 0.068, gold, cream)
    for (let j = 0; j < 6; j++) dial(R, 0.091 * cos((j * tau) / 6), 0.49 + 0.091 * sin((j * tau) / 6), 0.78, 0.019, dark, copper, 6)
    spurGear(R, -0.162, 0.312, 0.682, 0.734, 0.076, 0.098, 9, '#8c381c', '#ffd268', 0.25)
    dial(R, -0.162, 0.312, 0.74, 0.046, copper, cream, 8, 0.01)
    rod(R(-0.162, 0.312, 0.64), R(-0.162, 0.312, 0.758), 0.02, dark, 6, 0.02, gold)
    // Secondary upper-rear meshing pinion for crisp interlocking mechanical depth.
    spurGear(R, 0.168, 0.632, 0.678, 0.722, 0.058, 0.076, 8, iron, steel, 0.18)
    dial(R, 0.168, 0.632, 0.728, 0.028, copper, gold, 6, 0.008)
    const crystal = (f, x, y, w, r, h, c0, c1, c2) => {
      const edge = loop(6, t => f(x + r * cos(t), y + h * 0.21, w + r * sin(t)))
      const neck = loop(6, t => f(x + 0.78 * r * cos(t + 0.23), y + h * 0.64, w + 0.78 * r * sin(t + 0.23)))
      join(edge, neck, c0, c1, true)
      for (let j = 0; j < 6; j++) {
        const k = (j + 1) % 6
        tri(edge[j], edge[k], f(x, y, w), c1, c0, c0)
        tri(neck[j], neck[k], f(x + 0.08 * r, y + h, w), c2, j % 2 ? c0 : c1, c2)
      }
    }
    const glass = (d, r) => loop(12, t => R(r * cos(t), 0.49 + r * sin(t), d))
    join(glass(0.806, 0.148), glass(0.851, 0.164), '#00768d', '#96fff2', true)
    for (let i = 0; i < 12; i++) {
      const a = glass(0.851, 0.164),
        b = glass(0.879, 0.084),
        j = (i + 1) % 12
      quad(a[i], a[j], b[j], b[i], i % 2 ? '#e8fffd' : '#82ffea', '#2ee6f2', '#007c9e', '#b8ffff')
      if (i % 2 === 0)
        rod(
          R(0.086 * cos((i * tau) / 12), 0.49 + 0.086 * sin((i * tau) / 12), 0.878),
          R(0.158 * cos((i * tau) / 12), 0.49 + 0.158 * sin((i * tau) / 12), 0.852),
          0.007,
          '#ffffff',
          4,
        )
    }
    dial(R, 0, 0.49, 0.888, 0.084, '#008491', '#c2fffb')
    gem(R(0, 0.49, 0.932), 0.096, 0.098, 0.094, fire, '#fff9b2')
    // Glowing radial energy corona petals framing the hot core seed.
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6 + 0.3
      gem(R(0.078 * cos(a), 0.49 + 0.078 * sin(a), 0.935), 0.032, 0.032, 0.022, fire, lemon)
    }
    plate(R, 0, 0.49, 1.049, 0.251, 0.305, 0.057, 0.075, iron, '#99698d')
    lid(rect(R, 0, 0.49, 0.973, 0.247, 0.3, 0.057), R(0, 0.49, 0.973), '#3a1426', '#d9551e')
    dial(R, 0, 0.49, 0.978, 0.112, '#822414', '#ffab2e', 10, 0.008)
    plate(R, 0, 0.49, 1.059, 0.205, 0.269, 0.048, 0.018, dark, steel)
    for (const s of [-1, 1]) dial(R, -0.205, 0.49 + s * 0.238, 1.061, 0.025, copper, cream, 6)
    for (const x of [-0.096, 0, 0.096]) plate(R, x, 0.49, 1.071, 0.027, 0.17, 0.02, 0.02, iron, silver)
    // Molten bubbling fire caldera crown, central incandescent amber crystal and floating mint refraction ring.
    const ring = (r, h) => loop(18, t => F(r * cos(t), h + 0.009 * sin(5 * t), r * 0.83 * sin(t)))
    join(ring(0.435, 0.984), ring(0.352, 1.036), '#d6280c', fire, true)
    join(ring(0.352, 1.036), ring(0.235, 1.076), fire, sun)
    lid(ring(0.235, 1.076), F(0, 1.116, 0), sun, '#ffffe4')
    // Glossy bubbling molten lava domes & droplets around the caldera pool.
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10 + 0.25,
        rr = 0.15 + 0.18 * randomAt(i + 21),
        sz = 0.026 + 0.024 * randomAt(i + 37)
      const bp = F(rr * cos(a), 1.052 + (1 - rr) * 0.045, rr * 0.82 * sin(a))
      gem(bp, sz * 1.15, sz * 0.82, sz * 1.15, fire, '#fffac4')
    }
    crystal(F, 0, 1.052, 0, 0.128, 0.282, '#ff4800', sun, '#ffffdb')
    // Flanking small glowing amber crystal splinters emerging beside the heart crystal.
    for (const [ox, oz, rr, hh] of [[-0.11, 0.05, 0.046, 0.13], [0.12, -0.04, 0.042, 0.12], [0.03, 0.11, 0.038, 0.105]]) {
      crystal(F, ox, 1.055, oz, rr, hh, fire, sun, '#fff9c2')
    }
    for (let i = 0; i < 24; i++) {
      const r = 0.18 + randomAt(57 + i) * 0.26,
        t = i * 2.4,
        h = 1.08 + randomAt(i + 88) * 0.86,
        s = 0.013 + randomAt(i + 66) * 0.014
      gem(F(r * cos(t), h, r * sin(t)), s, s * 1.6, s, fire, '#fffab5', 0.009)
    }
    // Crisp double-rimmed hovering mint-aqua refraction ring above the caldera.
    join(ring(0.255, 1.674), ring(0.255, 1.694), '#4afce8', '#f0fffb')
    join(ring(0.278, 1.682), ring(0.255, 1.694), '#20d8d8', '#ccfff8')
    // Wispy translucent rising smoke-glow plumes (2 merged vertex-colored translucent meshes = 0 extra draw calls vs Pass 1).
    {
      function plumeBatch(name, opacity, blending, ribbons) {
        const pxyz = [],
          prgb = [],
          pidx = []
        const colOf = h => new T.Color(h)
        for (const {ox, oy, oz, h, w0, w1, twist, sway, phase, cLo, cMid, cHi} of ribbons) {
          const steps = 14,
            a0 = colOf(cLo),
            a1 = colOf(cMid),
            a2 = colOf(cHi),
            base = pxyz.length / 3
          for (let i = 0; i <= steps; i++) {
            const t = i / steps,
              yy = oy + h * t
            const env = Math.sin(t * Math.PI) * 0.85 + (1 - t) * 0.28
            const hw = (w0 * (1 - t) + w1 * t) * env
            const ang = phase + t * twist
            const sx = sin(t * 5.4 + phase) * sway * (0.35 + t),
              sz = cos(t * 4.6 + phase) * sway * (0.35 + t)
            const cx = ox + sx,
              cz = oz + sz,
              dx = cos(ang) * hw,
              dz = sin(ang) * hw
            const c = t < 0.45 ? a0.clone().lerp(a1, t / 0.45) : a1.clone().lerp(a2, (t - 0.45) / 0.55)
            const cr = Math.round(c.r * 255),
              cg = Math.round(c.g * 255),
              cb = Math.round(c.b * 255)
            pxyz.push(cx - dx, yy, -(cz - dz), cx, yy, -cz, cx + dx, yy, -(cz + dz))
            prgb.push(
              Math.round(cr * 0.72),
              Math.round(cg * 0.62),
              Math.round(cb * 0.58),
              cr,
              cg,
              cb,
              Math.round(cr * 0.72),
              Math.round(cg * 0.62),
              Math.round(cb * 0.58),
            )
            if (i < steps) {
              const k = base + i * 3,
                n = k + 3
              pidx.push(k, k + 1, n + 1, k, n + 1, n, k + 1, k + 2, n + 2, k + 1, n + 2, n + 1)
            }
          }
        }
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(pxyz, 3))
        g.setAttribute('color', new T.Uint8BufferAttribute(prgb, 3, true))
        g.setIndex(pidx)
        const m = new T.Mesh(
          g,
          new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity, depthWrite: false, side: T.DoubleSide, blending}),
        )
        m.name = name
        add('volcano2', m)
      }
      const py0 = FY + BY + 1.06 * SC
      plumeBatch('Sector 13 · smoke glow outer', 0.24, T.NormalBlending, [
        {
          ox: tx,
          oy: py0,
          oz: tz,
          h: 2.55,
          w0: 0.34,
          w1: 0.56,
          twist: 3.2,
          sway: 0.16,
          phase: 0.3,
          cLo: '#ff8938',
          cMid: '#ffb574',
          cHi: '#ffd8b8',
        },
        {
          ox: tx,
          oy: py0,
          oz: tz,
          h: 2.35,
          w0: 0.29,
          w1: 0.48,
          twist: -2.9,
          sway: 0.14,
          phase: 1.9,
          cLo: '#ff7326',
          cMid: '#ffaa6b',
          cHi: '#ffcca8',
        },
        {
          ox: tx,
          oy: py0 + 0.12,
          oz: tz,
          h: 2.1,
          w0: 0.26,
          w1: 0.42,
          twist: 2.4,
          sway: 0.12,
          phase: 3.4,
          cLo: '#ff9c42',
          cMid: '#ffc48a',
          cHi: '#ffe1c8',
        },
        {
          ox: 17.45,
          oy: FY + 0.22,
          oz: 31.45,
          h: 1.05,
          w0: 0.14,
          w1: 0.24,
          twist: 2.6,
          sway: 0.06,
          phase: 0.8,
          cLo: '#ffa354',
          cMid: '#ffd4ae',
          cHi: '#fff0e2',
        },
      ])
      plumeBatch('Sector 13 · smoke glow core', 0.28, T.AdditiveBlending, [
        {
          ox: tx,
          oy: py0 - 0.04,
          oz: tz,
          h: 1.45,
          w0: 0.24,
          w1: 0.14,
          twist: 2.2,
          sway: 0.07,
          phase: 0.9,
          cLo: '#ffbb38',
          cMid: '#ff8c24',
          cHi: '#ff621c',
        },
        {
          ox: tx,
          oy: py0 - 0.04,
          oz: tz,
          h: 1.3,
          w0: 0.21,
          w1: 0.12,
          twist: -2.0,
          sway: 0.06,
          phase: 2.5,
          cLo: '#ffe26e',
          cMid: '#ff9e34',
          cHi: '#ff6e20',
        },
      ])
    }
    // Basalt colonnade, clutch console and grounded terracotta flagstones in deck coordinates.
    const FL = -0.044
    const P = frame(CX, 0, CZ, TH)
    const ground = (r, y) => loop(20, t => P(r * cos(t), y, r * sin(t)))
    join(ground(1.24, FL + 0.002), ground(0.82, FL + 0.004), '#8a474c', '#240e24')
    join(ground(0.803, FL - 0.002), ground(0.84, 0.501), '#24132a', '#58203a', true)
    lid(ground(0.84, 0.501), P(0, 0.501, 0), dark)
    for (let i = 0; i < 18; i++) {
      const t = (tau * i) / 18,
        x = 0.84 * cos(t),
        z = 0.84 * sin(t),
        h = z > 0.54 ? 0.172 + 0.07 * randomAt(i) : 0.297 + 0.193 * randomAt(i + 5)
      const lip = (s, v) => loop(6, a => P(x + s * cos(a + t), v, z + s * sin(a + t)))
      join(lip(0.224, FL), lip(0.182, h - 0.053), '#22122c', '#6b3464', true)
      join(lip(0.182, h - 0.053), lip(0.144, h), '#71315e', '#b97196', true)
      lid(lip(0.144, h), P(x, h + 0.015, z), '#944f7e', '#d18096')
      if (i % 3 === 0) rod(P(x * 0.82, FL + 0.012, z * 0.82), P(x * 1.04, FL + 0.012, z * 1.04), 0.016, fire, 4, 0.011, lemon)
    }
    // Scalloped jade enamel plunger console with brass trim, lime palm plunger & 3 glass-domed orange energy cells.
    const consoleEdge = y =>
      [
        [-0.481, 0.587],
        [0.481, 0.587],
        [0.507, 0.78],
        [0.354, 0.96],
        [0, 1.027],
        [-0.354, 0.96],
        [-0.507, 0.78],
      ].map(([x, z]) => P(x, y - 0.19 * (z - 0.7), z))
    join(consoleEdge(0.14), consoleEdge(0.34), dark, copper, true)
    join(consoleEdge(0.34), consoleEdge(0.372), gold, cream, true)
    lid(consoleEdge(0.372), P(0, 0.352, 0.8), jade, '#4c8868')
    const consoleTop = (x, y, z) => P(x, z - 0.19 * (-y - 0.7), -y)
    button(consoleTop, -0.297, -0.815, 0.404, 0.114, green)
    for (let i = 0; i < 3; i++) {
      const x = -0.081 + 0.17 * i,
        z = 0.841 - 0.025 * i,
        y = 0.369 - 0.19 * (z - 0.7),
        h = 0.062 + i * 0.045
      dial(consoleTop, x, -z, 0.38, 0.076, copper, gold)
      dial(consoleTop, x, -z, 0.386, 0.064, dark, copper)
      rod(P(x, y + 0.019, z), P(x, y + h, z), 0.052, fire, 8, 0.054, lemon)
      gem(P(x, y + h, z), 0.058, 0.048, 0.058, sun, '#ffffd4')
      // Crisp translucent-look glass cloche cap & specular highlight stripe.
      rod(P(x, y + h + 0.002, z), P(x, y + h + 0.026, z), 0.056, '#ffe9a8', 8, 0.042, '#ffffff')
      rod(P(x - 0.038, y + 0.024, z + 0.038), P(x - 0.038, y + h + 0.018, z + 0.038), 0.007, '#ffffff', 4)
    }
    // Beveled terracotta & dusty-rose flagstones with baked radial magma glow and deep base contact shadow.
    const tile = (x, z, dy = 0) => [x, FL + dy, z]
    function tone(x, z, v = 0) {
      const r = Math.hypot(x - CX, z - CZ)
      let c = mix('#b9736b', '#ffae54', Math.max(0, 1 - r * 0.4))
      if (r < 1.55) c = mix(c, '#542336', Math.max(0, 1 - (r - 0.75) / 0.8) * 0.48)
      return shade(c, 0.93 + 0.13 * v)
    }
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 8; j++) {
        const x = 14.995 + i * 0.93,
          z = 29.8 + j * 0.94,
          u = x + 0.916,
          v = z + 0.926,
          vv = randomAt(i * 17 + j * 29)
        const c = [tone(x, z, vv), tone(u, z, vv), tone(u, v, vv), tone(x, v, vv)]
        const mx = (x + u) / 2,
          mz = (z + v) / 2,
          mc = tone(mx, mz, vv + 0.15)
        tri(tile(x, z), tile(u, z), tile(mx, mz, 0.002), c[0], c[1], mc)
        tri(tile(u, z), tile(u, v), tile(mx, mz, 0.002), c[1], c[2], mc)
        tri(tile(u, v), tile(x, v), tile(mx, mz, 0.002), c[2], c[3], mc)
        tri(tile(x, v), tile(x, z), tile(mx, mz, 0.002), c[3], c[0], mc)
        quad(tile(x, z), tile(u, z), tile(u, z + 0.02, 0.001), tile(x, z + 0.02, 0.001), '#7e3d47', '#8a464e', c[1], c[0])
        quad(tile(x, z), tile(x + 0.02, z, 0.001), tile(x + 0.02, v, 0.001), tile(x, v), '#6e3442', c[0], c[3], '#7c3d49')
      }
    // Glowing lava veins inlaid directly into the basalt/terracotta flagstones, radiating from the vault base.
    for (const points of [
      [[0.47, 0.42], [0.9, 0.28], [1.29, 0.35], [1.56, 0.19], [1.826, 0.29], [2.08, 0.16]],
      [[1.56, 0.19], [1.645, -0.085], [1.98, -0.238], [2.31, -0.65]],
      [[0.72, -0.31], [1.2, -0.48], [1.32, -0.79], [1.84, -1.04], [2.16, -1.24]],
      [[0.0, -0.53], [0.12, -0.95], [-0.084, -1.31], [0.02, -1.55], [0.25, -1.76]],
      [[-0.084, -1.31], [-0.49, -1.408], [-0.66, -1.64]],
      [[-0.58, 0.11], [-1.02, 0.42], [-1.35, 0.35], [-1.62, 0.66]],
      [[0.65, 0.78], [1.12, 1.02], [1.48, 1.18], [1.82, 1.04]],
    ])
      vein(
        (u, v, w) => [CX + u, w, CZ + v],
        points.map(([u, v]) => [u, v, FL + 0.003]),
        0.03,
        fire,
        true,
      )
    // Low round charred-basalt ember-vent brazier on the left plaza beside the path bend.
    {
      const Bz = frame(17.45, FL, 31.45, 0)
      const br = (r, y) => loop(10, t => Bz(r * cos(t), y, r * sin(t)))
      lid(br(0.42, 0.003), Bz(0, 0.004, 0), '#2a1226', dark)
      join(br(0.34, 0), br(0.3, 0.14), '#26142e', '#66345d', true)
      join(br(0.3, 0.14), br(0.24, 0.18), '#753a64', '#b8698c', true)
      lid(br(0.24, 0.18), Bz(0, 0.15, 0), fire, '#fff390')
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6 + 0.2
        gem(Bz(0.13 * cos(a), 0.18, 0.13 * sin(a)), 0.052, 0.038, 0.052, '#2a132b', '#ff7a14')
      }
      crystal(Bz, 0, 0.16, 0, 0.075, 0.16, fire, sun, '#fffcd0')
    }
    // Magma-crawler creatures: faceted basalt shells split by glowing fiery cracks, golden eyes, stubby clawed legs.
    function boulder(f, role) {
      const tech = role === 'tuner',
        nap = role === 'sleep',
        baby = role === 'baby',
        h = tech ? 0.193 : 0.169
      const belly = (r, y) => loop(9, t => f(r * sin(t), y, r * 0.876 * cos(t)))
      // Grounded dark contact shadow directly under the creature.
      lid(belly(0.215, 0.003), f(0, 0.003, 0), '#261024', dark)
      // Four stubby faceted basalt legs with tiny clawed wedge toes (baby in a joyful mid-trot stride!).
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          const stride = baby ? (x * z > 0 ? 0.026 : 0) : 0
          const swing = baby ? (x * z > 0 ? 0.028 : -0.022) : 0
          const foot = (r, v) => loop(5, t => f(x * (0.106 - v * 0.22) + r * sin(t), v + stride, z * 0.082 + swing + r * cos(t)))
          join(foot(0.056, 0.01), foot(0.063, 0.048), '#2e1428', '#934455', true)
          join(foot(0.063, 0.048), foot(0.036, 0.106), '#573149', '#ba695b', true)
          lid(foot(0.056, 0.01), f(x * 0.106, stride + 0.008, z * 0.082 + swing), dark)
          // Tiny sculpted basalt wedge claws on the front of each stubby foot.
          for (const c of [-1, 0, 1]) {
            const cl = f(x * 0.106 + c * 0.022, stride + 0.016, z * 0.082 + swing + (z > 0 ? 0.056 : 0.042))
            gem(cl, 0.011, 0.011, 0.018, '#261228', '#b56768')
          }
        }
      const jaw = belly(0.126, 0.064),
        girth = belly(0.172, h),
        brow = belly(0.148, h + 0.086),
        scalp = belly(0.092, h + 0.14)
      for (let j = 0; j < 9; j++) {
        girth[j][1] += 0.029 * sin(j * 4.1) * (tech ? 1.14 : 1)
        const k = (j + 1) % 9
        if (j === 8) girth[0][1] = f(0, h, 0)[1]
        const a = girth[j],
          b = girth[k]
        const p = mixPoints(a, jaw[j], 0.105),
          q = mixPoints(b, jaw[k], 0.105)
        quad(jaw[j], jaw[k], q, p, '#31152b', '#432038', '#8e405c', '#54223f')
        quad(p, q, b, a, fire, sun, '#fff6a0', fire)
        quad(a, b, brow[k], brow[j], j % 2 ? '#4d213c' : '#401a3a', '#52263f', '#98536a', '#753754')
        quad(brow[j], brow[k], scalp[k], scalp[j], '#7d3755', '#a85263', '#e89284', '#8e4764')
        // Bright fiery vertical plate-seam cracks bisecting selected stone facets.
        if (j === 1 || j === 3 || j === 6 || j === 7) {
          const m0 = mixPoints(a, b, 0.46),
            m1 = mixPoints(a, b, 0.54),
            u0 = mixPoints(brow[j], brow[k], 0.47),
            u1 = mixPoints(brow[j], brow[k], 0.53)
          quad(m0, m1, u1, u0, fire, sun, '#fff6a0', fire)
        }
      }
      lid(scalp, f(0, h + 0.156, 0), '#a45769', '#ffad42')
      // Glossy three-drip molten orange-gold topknot on baby & sleepy magma-crawlers.
      if (!tech)
        for (let k = -1; k <= 1; k++) {
          const t = f(k * 0.104, h + 0.148 - Math.abs(k) * 0.026, 0.06),
            q = f(k * 0.036, h + 0.198, 0.012)
          rod(q, t, 0.027, sun, 6, 0.016, fire)
          gem(t, 0.029, 0.042, 0.025, fire, '#fff49e')
        }
      for (const s of [-1, 1]) {
        const eye = (x, y, z) => f(s * 0.07 + x, h + 0.042 + y + s * (tech ? 0.013 : 0), 0.131 + z - x * s * 0.39)
        if (nap) rod(eye(-0.034, 0.004, 0.014), eye(0.034, 0.009, 0.014), 0.01, dark, 5)
        else {
          dial(eye, 0, 0, 0.015, 0.055, dark, copper)
          dial(eye, 0, 0, 0.022, 0.044, '#ff8f05', '#fff69e')
          dial(eye, 0.004, 0.008, 0.028, 0.026, dark, '#512833')
          dial(eye, 0.012, 0.019, 0.034, 0.01, '#ffffff', cream, 6)
          dial(eye, -0.011, -0.01, 0.033, 0.005, '#ffffff', cream, 5)
        }
        if (tech) {
          dial(eye, 0, 0.074, 0.014, 0.071, copper, gold)
          dial(eye, 0, 0.074, 0.023, 0.058, '#437424', '#d6ff33')
          dial(eye, -0.016, 0.094, 0.031, 0.013, cream, '#ffffff', 5)
        }
      }
      const lips = (r, y, z) => loop(10, t => f(r * cos(t), h + y + r * 0.61 * sin(t), z))
      lid(lips(0.082, -0.033, 0.156), f(0, h - 0.041, 0.161), dark, '#7a0e18')
      lid(lips(0.05, -0.053, 0.163), f(0, h - 0.065, 0.166), fire, '#ffea66')
      for (const s of [-1, 1])
        quad(
          f(s * 0.018, h + 0.004, 0.163),
          f(s * 0.04, 0.001 + h, 0.163),
          f(s * 0.036, h - 0.021, 0.163),
          f(s * 0.017, h - 0.019, 0.163),
          cream,
        )
      if (tech) {
        rod(f(-0.199, 0.089, 0.117), f(-0.221, 0.296, 0.114), 0.016, copper, 6, 0.014, gold)
        rod(f(-0.248, 0.295, 0.114), f(-0.194, 0.295, 0.114), 0.01, gold, 5)
        for (const s of [-1, 1])
          rod(f(-0.221 + s * 0.026, 0.29, 0.114), f(-0.227 + s * 0.026, 0.398, 0.114), 0.008, steel, 5, 0.009, silver)
        gem(f(-0.177, 0.177, 0.11), 0.056, 0.044, 0.056, '#572037', '#c47066')
      }
    }
    // Tuner magma-crawler perched on the right shoulder of the plinth, inspecting the exposed brass gear.
    const shoulder = frame(19.16, 0.265, 34.96, 1.416, 1.06)
    rod([19.16, FL, 34.96], [19.16, 0.265, 34.96], 0.275, dark, 7, 0.23, '#9d5a7e')
    boulder(shoulder, 'tuner')
    // Adorable baby magma-crawler trotting happily along the inner edge of the left curving lava stepping-stone path
    // (hugs the north curb so the full walking lane stays completely clear and navigable).
    boulder(frame(19.92, 0.024, 32.56, 1.88, 1.24), 'baby')
    // Flush glowing 3-toed magma footprints trailing along the dark stepping stones.
    for (const [px, pz, pa, fade] of [
      [19.5, 32.32, 1.65, 0.15],
      [19.72, 32.45, 1.76, 0.05],
      [20.16, 32.63, 1.84, 0.12],
      [20.42, 32.72, 1.88, 0.28],
      [20.68, 32.78, 1.92, 0.48],
      [20.94, 32.83, 1.95, 0.68],
    ]) {
      const f = top(frame(px, 0.026, pz, pa))
      const glow = mix('#fff9a6', fire, fade)
      lid(
        loop(7, t => f(0.049 * cos(t), 0.06 * sin(t), 0)),
        f(0, 0, 0.002),
        fire,
        glow,
      )
      for (let j = -1; j <= 1; j++)
        lid(
          loop(5, t => f(0.042 * j + 0.018 * cos(t), 0.08 + 0.017 * sin(t), 0)),
          f(0.042 * j, 0.08, 0.002),
          sun,
          glow,
        )
    }
    // Right foreground LAVA CUBE retail shelving bay fitted to the narrow south end of the Ridge screen.
    const K = frame(20.92, 0, 36, 0)
    // Artichoke-green stepped sheet-metal cabinet with warm amber back-wash and copper cornice.
    plate(K, 0, 1.44, 0.054, 0.382, 1.355, 0.065, 0.077, '#163235', '#477346')
    quad(
      K(-0.33, 2.52, 0.058),
      K(0.33, 2.52, 0.058),
      K(0.33, 1.82, 0.058),
      K(-0.33, 1.82, 0.058),
      '#5e4b2e',
      '#665030',
      '#2a3e38',
      '#283c36',
    )
    quad(
      K(-0.33, 1.73, 0.058),
      K(0.33, 1.73, 0.058),
      K(0.33, 1.02, 0.058),
      K(-0.33, 1.02, 0.058),
      '#5e4b2e',
      '#665030',
      '#283c36',
      '#263834',
    )
    quad(
      K(-0.33, 0.94, 0.058),
      K(0.33, 0.94, 0.058),
      K(0.33, 0.59, 0.058),
      K(-0.33, 0.59, 0.058),
      '#5a4228',
      '#644a2c',
      '#243532',
      '#223230',
    )
    for (const s of [-1, 1]) {
      plate(K, s * 0.364, 1.47, 0.306, 0.034, 1.34, 0.024, 0.322, '#1d4c3e', '#719c5c')
      rod(K(s * 0.382, 0.52, 0.44), K(s * 0.382, 2.62, 0.44), 0.014, copper, 5, 0.014, gold)
    }
    plate(K, 0, 2.64, 0.36, 0.425, 0.055, 0.03, 0.42, copper, gold)
    for (const y of [0.55, 0.97, 1.767, 2.554]) {
      plate(K, 0, y, 0.424, 0.418, 0.044, 0.021, 0.46, copper, cream)
      // Warm glowing golden shelf top surface & crisp cast shadow band immediately beneath each shelf lip.
      quad(
        K(-0.33, y + 0.044, 0.412),
        K(0.33, y + 0.044, 0.412),
        K(0.33, y + 0.044, 0.05),
        K(-0.33, y + 0.044, 0.05),
        '#b86e34',
        '#e38c46',
        '#241624',
        '#201420',
      )
      if (y > 0.6) {
        quad(
          K(-0.33, y - 0.045, 0.41),
          K(0.33, y - 0.045, 0.41),
          K(0.33, y - 0.045, 0.055),
          K(-0.33, y - 0.045, 0.055),
          '#ffb944',
          '#ffd96e',
          '#6e3c24',
          '#663620',
        )
        quad(
          K(-0.33, y - 0.046, 0.058),
          K(0.33, y - 0.046, 0.058),
          K(0.33, y - 0.135, 0.058),
          K(-0.33, y - 0.135, 0.058),
          dark,
          dark,
          '#263835',
          '#263835',
        )
        rod(K(-0.28, y - 0.046, 0.34), K(0.28, y - 0.046, 0.34), 0.014, sun, 5, 0.014, '#fff7b8')
        for (const x of [-0.167, 0.167]) dial(top(K), x, -0.225, y - 0.054, 0.074, sun, '#fffac4', 8)
      }
    }
    function pack(x, y, a, refill = false, rear = false) {
      const dHalf = rear ? 0.052 : refill ? 0.098 : 0.105
      const f = frame(20.92 + x, y, rear ? 35.885 : refill ? 35.79 : 35.72, a),
        h = refill ? 0.228 : 0.554,
        w = refill ? 0.092 : 0.15
      const base = refill ? '#9e2a18' : '#4e2168',
        tip = refill ? '#ff8c3a' : '#c558dd'
      const outline = (v, u, d) => [f(-u, v, d), f(u, v, d), f(u, v, -d), f(-u, v, -d)]
      join(outline(0, w, dHalf), outline(h, w, dHalf), base, tip)
      join(outline(h, w, dHalf), outline(h + 0.054, w * 0.88, 0.024), tip, refill ? gold : '#92dc22', true)
      lid(outline(h + 0.054, w * 0.88, 0.024), f(0, h + 0.055, 0), base)
      // Die-cut cream carry-handle arch with dark slot cutout.
      for (const s of [-1, 1]) rod(f(s * w * 0.54, h + 0.044, 0), f(s * w * 0.48, h + 0.1, 0), 0.016, cream, 5)
      rod(f(-w * 0.54, h + 0.1, 0), f(w * 0.54, h + 0.1, 0), 0.017, cream, 5)
      quad(
        f(-w * 0.42, h + 0.054, 0.014),
        f(w * 0.42, h + 0.054, 0.014),
        f(w * 0.38, h + 0.086, 0.014),
        f(-w * 0.38, h + 0.086, 0.014),
        dark,
      )
      if (rear) return
      if (refill) {
        // Chunky orange/copper collector tin with beveled copper clasp bezel & glowing multi-hue crystal cluster inside.
        plate(f, 0, 0.114, dHalf + 0.004, 0.08, 0.094, 0.024, 0.012, copper, gold)
        plate(f, 0, 0.114, dHalf + 0.009, 0.068, 0.081, 0.02, 0.008, '#4f142a', '#9e3336')
        for (const s of [-1, 1]) dial(f, s * 0.07, 0.196, dHalf + 0.006, 0.011, copper, cream, 5, 0.006)
        for (const [i, c0, c1] of [[-1, fire, sun], [0, '#ff6a08', '#fff9a8'], [1, '#ff279f', '#ff9be4']]) {
          crystal(f, i * 0.033, 0.044, dHalf + 0.024, 0.022, 0.146 - 0.044 * Math.abs(i), c0, c1, '#ffffff')
        }
        return
      }
      // Crisp electric-lime side gusset with three miniature step-by-step assembly illustrations.
      for (const s of [-1, 1]) {
        const side = (u, v, d) => f(s * (w + d), v, -s * u)
        quad(
          side(-dHalf, 0, 0.001),
          side(dHalf, 0, 0.001),
          side(dHalf, h, 0.001),
          side(-dHalf, h, 0.001),
          '#6b9914',
          '#bce01c',
          '#eeff8c',
          green,
        )
        for (let i = 0; i < 3; i++) {
          const v = 0.447 - 0.16 * i
          plate(side, 0, v, 0.004, 0.054, 0.049, 0.012, 0.004, base, tip)
          if (i > 0) dial(side, 0, v, 0.008, 0.029, copper, cream, 7, 0.005)
          if (i === 1) dial(side, 0.044, v, 0.008, 0.017, '#068ca3', '#a8fff8', 6, 0.005)
          if (i < 2) tri(side(-0.017, v - 0.064, 0.006), side(0.017, v - 0.064, 0.006), side(0, v - 0.091, 0.006), base)
          if (i === 2) for (const j of [-1, 1]) rod(side(j * 0.025, v - 0.025, 0.009), side(-j * 0.025, v + 0.025, 0.009), 0.006, cream, 4)
        }
      }
      // Glowing jagged volcanic crater cutout framing the detailed miniature mechanical Lava Cube front.
      plate(f, 0, 0.19, dHalf + 0.009, 0.136, 0.168, 0.038, 0.019, fire, '#fff39c')
      plate(f, 0, 0.19, dHalf + 0.015, 0.126, 0.157, 0.032, 0.01, dark, '#6b2844')
      plate(f, 0, 0.195, dHalf + 0.043, 0.108, 0.128, 0.025, 0.056, iron, steel)
      dial(f, 0, 0.235, dHalf + 0.051, 0.069, dark, iron)
      for (const s of [-1, 1]) {
        rod(f(s * 0.055, 0.178, dHalf + 0.066), f(-s * 0.055, 0.292, dHalf + 0.066), 0.014, '#695366', 5, 0.014, silver)
        rod(f(s * 0.006, 0.124, dHalf + 0.051), f(s * 0.08, 0.124, dHalf + 0.051), 0.037, steel, 8, 0.038, silver)
        dial(f, s * 0.084, 0.124, dHalf + 0.065, 0.016, jade, green, 6, 0.006)
      }
      dial(f, 0, 0.235, dHalf + 0.082, 0.028, sun, '#fffcd0', 8)
      // Preserved LAVA CUBE retail carton branding (front-row hero packs only, zero extra sign calls).
      for (const [line, v] of [['Lava', 0.494], ['Cube', 0.407]]) {
        const [px, py, pz] = f(0, v, dHalf + 0.003)
        sign(line, px, FY + py, pz, 0.269, 0.079, '#702989', a, cream)
      }
      // Cute round drooling magma-rock mascot medallion badge on the lower right of the box.
      dial(f, 0.088, 0.064, dHalf + 0.082, 0.049, cream, cream)
      dial(f, 0.088, 0.064, dHalf + 0.09, 0.04, dark, '#854765')
      for (const s of [-1, 1]) dial(f, 0.088 + s * 0.014, 0.071, dHalf + 0.098, 0.009, lemon, cream, 5, 0.005)
      gem(f(0.097, 0.036, dHalf + 0.102), 0.008, 0.021, 0.007, '#14bbca', '#c1ffff')
    }
    // Upper shelf: 2 hero LAVA CUBE boxes + 1 depth-staggered rear stock box cleanly inside shelf depth.
    pack(-0.155, 1.811, 0.02)
    pack(0.17, 1.811, 0.278)
    pack(-0.17, 1.811, 0.02, false, true)
    // Middle shelf: 1 hero LAVA CUBE box + rear stock box + sleepy baby magma-crawler in a straw-lined pink display tray.
    pack(-0.15, 1.013, 0.081)
    pack(-0.17, 1.013, 0.03, false, true)
    const tray = frame(21.09, 1.018, 35.75, 0.15, 0.838)
    boulder(tray, 'sleep')
    plate(tray, 0, 0.054, 0.191, 0.192, 0.062, 0.015, 0.068, '#782553', '#e86ea2')
    // Golden shredded-straw nest lip peeking along the top rim of the cutout display tray.
    for (let i = -4; i <= 4; i++) gem(tray(i * 0.036, 0.116, 0.168), 0.026, 0.016, 0.022, '#d99530', '#fff39c', i * 0.004)
    // Lower shelf: 3 chunky burnt-orange/copper collector tins + 2 miniature volcanic ember-lantern collectibles up front.
    for (const tx0 of [-0.235, -0.015, 0.205]) pack(tx0, 0.595, 0.064, true)
    for (const [lx, lz] of [[-0.125, 35.635], [0.305, 35.665]]) {
      const ml = frame(20.92 + lx, 0.595, lz, 0)
      rod(ml(0, 0, 0), ml(0, 0.024, 0), 0.044, copper, 8, 0.038, gold)
      rod(ml(0, 0.134, 0), ml(0, 0.172, 0), 0.052, copper, 8, 0.018, gold)
      gem(ml(0, 0.08, 0), 0.037, 0.054, 0.037, fire, '#fffab5')
      for (let k = 0; k < 4; k++) {
        const aa = (k * tau) / 4 + 0.4
        rod(ml(0.039 * cos(aa), 0.024, 0.039 * sin(aa)), ml(0.043 * cos(aa), 0.136, 0.043 * sin(aa)), 0.006, copper, 4, 0.006, gold)
      }
    }
    // Left pavilion post (north return of PL-E1): hanging rolled trail map & hiker's olive backpack with twin coral clips.
    const packWall = frame(20.72, 0, 31.433, Math.PI)
    for (const v of [1.595, 2.864]) {
      for (const s of [-1, 1]) rod(packWall(0.183 * s, v - 0.219, 0.067), packWall(0, v, 0.057), 0.012, copper, 5, 0.011, gold)
      dial(packWall, 0, v, 0.067, 0.033, copper, gold)
    }
    plate(packWall, 0, 2.238, 0.082, 0.218, 0.356, 0.01, 0.034, '#e4b572', '#fff5c4')
    for (const v of [1.882, 2.594]) {
      rod(packWall(-0.258, v, 0.082), packWall(0.258, v, 0.082), 0.034, copper, 8, 0.034, cream)
      for (const s of [-1, 1]) gem(packWall(s * 0.268, v, 0.082), 0.022, 0.024, 0.022, copper, gold)
    }
    for (let i = 0; i < 4; i++) {
      const x = 0.081 * cos(i * 3.1),
        v = 2.002 + i * 0.148
      if (i) rod(packWall(x, v, 0.086), packWall(0.081 * cos((i - 1) * 3.1), v - 0.148, 0.086), 0.01, copper, 4)
      tri(
        packWall(x - 0.076, v - 0.009, 0.093),
        packWall(x + 0.071, v - 0.009, 0.093),
        packWall(x - 0.012, v + 0.088, 0.093),
        jade,
        '#60ab69',
        green,
      )
      dial(packWall, x, v - 0.024, 0.099, 0.02, fire, gold, 6, 0.005)
    }
    // Olive hiker's backpack with dark wall contact shadow, twin coral straps, brass buckles, side pockets & amber diamond badge.
    plate(packWall, 0, 1.028, 0.06, 0.224, 0.328, 0.078, 0.024, dark, '#1b2e2e')
    plate(packWall, 0, 1.032, 0.186, 0.206, 0.31, 0.074, 0.18, '#223937', '#8d9e49')
    plate(packWall, 0, 0.922, 0.226, 0.172, 0.12, 0.042, 0.064, '#334b38', '#7f934b')
    plate(packWall, 0, 1.23, 0.235, 0.21, 0.14, 0.048, 0.105, '#4f6c34', '#b2c45c')
    for (const s of [-1, 1]) plate(packWall, s * 0.218, 0.94, 0.162, 0.038, 0.115, 0.026, 0.095, '#294035', '#708242')
    for (const x of [-0.108, 0.108]) {
      plate(packWall, x, 1.023, 0.256, 0.024, 0.124, 0.012, 0.04, '#9e392a', '#ff6c55')
      plate(packWall, x, 1.049, 0.272, 0.041, 0.028, 0.009, 0.028, copper, cream)
    }
    gem(packWall(0, 1.24, 0.248), 0.062, 0.092, 0.025, fire, '#fff8a8')
    finish()
  }
  // Twin crystal gondolas & warm hanging copper-crater ember-lanterns along the Sector 13 overhead pavilion beams.
  // All attachments sit on the roof layer so the deck cutaway opens cleanly.
  {
    const {loop, join, lid, tri, rod, gem, finish} = enamel('Sector 13 · crystal gondola', 'roof')
    // Twin hanging emerald-teal crystal gondola baskets on the curved overhead brass rail.
    for (const [a, trail] of [[0.52, true], [0.67, false]]) {
      const u = 7.7 * sin(a),
        v = 7.7 * cos(a) - 3.1
      const basket = (x, h, z) => [17.2 + 0.503 * u - 0.864 * v + x, 5.58 + h, 22 + 0.864 * u + 0.503 * v + z]
      const tier = (r, h) => loop(8, t => basket(r * sin(t), h, r * cos(t)))
      join(tier(0.252, -0.912), tier(0.366, -0.609), '#09505a', '#2ec4ab', true)
      join(tier(0.368, -0.628), tier(0.368, -0.576), '#ab592e', '#ffe099', true)
      lid(tier(0.252, -0.912), basket(0, -0.948, 0), '#104047')
      lid(tier(0.358, -0.591), basket(0, -0.591, 0), '#1c4255')
      for (const s of [-1, 1]) {
        rod(basket(0.282 * s, -0.602, 0.102 * s), basket(0.068 * s, -0.107, 0), 0.019, '#ce7036', 5, 0.024, '#ffe678')
        gem(basket(0.068 * s, -0.07, 0), 0.048, 0.048, 0.032, '#824222', '#ffdb7a')
      }
      for (let i = 0; i < 5; i++) {
        const t = i * 2.42
        gem(
          basket(0.18 * sin(t), -0.552, 0.18 * cos(t)),
          0.122,
          0.192,
          0.112,
          i % 2 ? '#e8289a' : '#ff560f',
          i % 2 ? '#ffc6f0' : '#fffb92',
          0.054 * sin(t),
        )
      }
      if (trail)
        for (let i = 0; i < 7; i++) {
          const x = 0.297 + 0.038 * sin(i),
            h = -0.61 - 0.104 * i,
            p = basket(x, h, 0.188),
            q = basket(x + 0.025, h - 0.13, 0.218)
          rod(p, q, 0.014, '#4b6734', 4)
          const tip = basket(x + 0.162 * (i % 2 ? 1 : -1), h - 0.17, 0.199)
          tri(p, tip, q, '#608833', '#cafd4b', '#80b01d')
        }
    }
    // Warm hanging copper-crater ember-lanterns suspended from timber/oxblood pavilion beams overhead.
    function emberLantern(x, y, z, ax, az) {
      // Dark oxblood-timber pavilion drop-hanger + horizontal timber/brass cross-arm tying cleanly to ceiling (y=7.32).
      rod([x + ax, 7.32, z + az], [x + ax, y + 0.58, z + az], 0.065, '#4c2648', 6, 0.056, '#7a4168')
      rod([x + ax, y + 0.58, z + az], [x, y + 0.54, z], 0.036, '#8c4226', 5, 0.032, '#f2a84b')
      rod([x + ax, y + 0.22, z + az], [x + ax * 0.35, y + 0.55, z + az * 0.35], 0.02, '#9e4e2a', 4, 0.018, '#ffcf6e')
      rod([x, y + 0.54, z], [x, y + 0.24, z], 0.018, '#cc7a32', 5, 0.018, '#ffe391')
      // Inverted copper crater hood + glowing warm amber concave diffuser + blazing golden ember bulb.
      const shadeRing = (r, h) => loop(10, t => [x + r * cos(t), y + h, z + r * sin(t)])
      join(shadeRing(0.07, 0.24), shadeRing(0.28, 0.06), '#7a3122', '#d97838', true)
      join(shadeRing(0.28, 0.06), shadeRing(0.3, 0.02), '#cc6e2e', '#ffe491', true)
      join(shadeRing(0.28, 0.02), shadeRing(0.15, 0.08), '#ff9d36', '#fff3a6')
      lid(shadeRing(0.15, 0.08), [x, y + 0.12, z], '#ffb944', '#fffde0')
      gem([x, y - 0.03, z], 0.112, 0.115, 0.112, '#ff6e14', '#fffce0')
      gem([x, y - 0.15, z], 0.032, 0.048, 0.032, '#9c4724', '#ffd97a')
    }
    emberLantern(18.0, 3.88, 32.0, -0.65, -0.45)
    emberLantern(16.1, 4.22, 31.7, -0.55, -0.4)
    emberLantern(18.0, 3.88, 36.1, -0.65, 0.45)
    emberLantern(16.1, 4.22, 36.1, -0.55, 0.4)
    finish()
  }
}
