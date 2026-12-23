// Secondary silhouettes, in plan metres. Each pocket is its own culling unit.
// Facet colours and highlights are baked into one opaque draw per pocket.
import {facetBatch} from '../core/facet-batch.mjs'
import * as T from 'three'
import {ctx, cos, sin} from '../core/scene-context.mjs'
import {tau} from '../core/math.mjs'

const brass = '#ec923c',
  gold = '#ffd46b',
  cream = '#fff2c4',
  bronze = '#934634',
  ink = '#352040'
const garnet = '#891b4b',
  pink = '#ff5c89',
  jade = '#137877',
  mint = '#7df0cc'
const opals = ['#68e7fa', '#5294e1', '#bb8bf9', '#ffa9dc', '#ffdf99', cream]
const samples = (n, fn) => Array.from({length: n + 1}, (_, i) => fn(i / n, i))
const offset = ([x, y, z], a, b, c) => [x + a, y + b, z + c]
const facing =
  (x, y, z, angle = 0) =>
  (a, b, d = 0) => [x + a * cos(angle) + d * sin(angle), y + b, z + a * sin(angle) - d * cos(angle)]
const material = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})

function pocket(level, name, build) {
  const {tri, quadAcross: quad, finish} = facetBatch()
  function gem([x, y, z], rx, ry, rz, hi, lo, n = 6) {
    const rim = i => [x + rx * cos((tau * i) / n), y, z + rz * sin((tau * i) / n)]
    for (let i = 0; i < n; i++) {
      tri([x, y + ry, z], rim(i), rim(i + 1), hi, i % 2 ? lo : hi, hi)
      tri([x, y - ry, z], rim(i + 1), rim(i), lo, hi, lo)
    }
  }
  // Diamond-section wire follows a space curve. Parallel transport the
  // transverse axis to avoid flips where a hook passes through vertical.
  function wire(points, r, hi = gold, lo = bronze) {
    let prev,
      side = new T.Vector3(0, 0, 1)
    for (let j = 0; j < points.length; j++) {
      const p = new T.Vector3(...points[j])
      const d = new T.Vector3(...points[Math.min(j + 1, points.length - 1)]).sub(new T.Vector3(...points[Math.max(0, j - 1)])).normalize()
      side.addScaledVector(d, -side.dot(d))
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0).cross(d)
      side.normalize()
      const up = new T.Vector3().crossVectors(d, side)
      const row = [side, up, side, up].map((axis, i) =>
        p.clone().addScaledVector(axis, i < 2 ? r : -r).toArray(),
      )
      if (prev)
        for (let i = 0; i < 4; i++) {
          const k = (i + 1) % 4
          quad(prev[i], row[i], row[k], prev[k], i < 2 ? hi : lo, i < 2 ? hi : lo, k < 2 ? hi : lo, k < 2 ? hi : lo)
        }
      prev = row
    }
  }
  // A kite cut, with a gold bezel whose edge remains visible from the side.
  function facet(f, x, y, w, h, angle, c, depth = 0) {
    const p = (a, b, z = 0) => f(x + w * a * cos(angle) + h * b * sin(angle), y + h * b * cos(angle) - w * a * sin(angle), depth + z)
    const ring = (s, z) =>
      [[0, -1], [0.81, -0.32], [1, 0.2], [0, 1], [-1, 0.2], [-0.81, -0.32]].map(([a, b]) => p(s * a, s * b, z))
    const rim = ring(1, 0),
      inner = ring(0.83, 0.18 * w)
    for (let i = 0; i < 6; i++) {
      const k = (i + 1) % 6
      quad(rim[i], rim[k], inner[k], inner[i], i < 3 ? brass : cream, gold, bronze, gold)
      tri(inner[i], inner[k], p(0, 0.04, 0.7 * w), c[i % c.length], c[(i + 1) % c.length], c[0])
      tri(rim[k], rim[i], p(0, 0.04, -0.42 * w), bronze, gold, c[1])
    }
  }
  function star(f, x, y, r, d, hi, lo, n = 5) {
    const edge = i => f(x + sin((Math.PI * i) / n) * r * (i % 2 ? 0.57 : 1), y + cos((Math.PI * i) / n) * r * (i % 2 ? 0.57 : 1), d)
    for (let i = 0; i < 2 * n; i++) {
      tri(edge(i), edge(i + 1), f(x, y, d + 0.31 * r), i % 2 ? hi : lo, lo, hi)
      tri(edge(i + 1), edge(i), f(x, y, d - 0.23 * r), hi, lo, lo)
    }
  }
  build({tri, quad, wire, gem, facet, star})
  const mesh = new T.Mesh(finish(), material)
  mesh.name = name
  ctx.group('trim' + level).add(mesh)
}

function resonator({quad, wire, gem}) {
  const p = (a, r, y) => [-14 + r * cos(a), 6.08 + y, 66.4 + r * sin(a)]
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8,
      edge = s => [
        p(a + s * 0.38, 0.405, 0.465),
        p(a + s * 0.29, 0.304, 0.56),
        p(a + s * 0.28, 0.226, 0.69),
        p(a + s * 0.28, 0.17, 0.86),
        p(a + s * 0.38, 0.145, 0.997),
      ]
    const ridge = [p(a, 0.429, 0.465), p(a, 0.349, 0.56), p(a, 0.279, 0.69), p(a, 0.19, 0.86), p(a, 0.15, 0.997)]
    for (const s of [-1, 1]) {
      const rim = edge(s)
      for (let i = 0; i < 4; i++) quad(rim[i], rim[i + 1], ridge[i + 1], ridge[i], ink, garnet, s < 0 ? jade : mint, jade)
      wire(rim, 0.011, brass, bronze)
    }
    // Swept enamel reeds carry the eye from the flutes to the suspended crown.
    const reed = (t, d) =>
      p(
        a + 0.44 * t + d * 0.13 * sin(Math.PI * t),
        0.147 + 0.38 * t,
        0.998 + 0.37 * sin(t * 1.68) - 0.096 * t ** 3 - 0.08 * Math.abs(d) * sin(Math.PI * t),
      )
    for (let i = 0; i < 6; i++)
      for (const d of [-1, 1]) {
        const t = i / 6,
          v = (i + 1) / 6
        quad(reed(t, 0), reed(v, 0), reed(v, d), reed(t, d), mint, cream, d > 0 ? jade : '#05535d', jade)
      }
    wire(
      samples(6, t => reed(t, 0)),
      0.012,
    )
    gem(reed(1, 0), 0.035, 0.064, 0.035, cream, brass)
    const scroll = samples(10, t => p(a + 0.34, 0.185 + 0.227 * t + 0.059 * sin(t * 7), 0.585 + 0.278 * t + 0.085 * sin(t * 5)))
    wire(scroll, 0.032, mint, jade)
    gem(scroll.at(-1), 0.049, 0.045, 0.049, cream, brass)
    gem(p(a, 0.298, 0.653), 0.066, 0.118, 0.066, brass, garnet)
    gem(p(a, 0.322, 0.661), 0.048, 0.09, 0.048, '#fffacc', '#ffac23')
  }
  for (const [r, h] of [[0.418, 0.47], [0.146, 0.998]])
    wire(
      samples(24, t => p(t * tau, r, h)),
      0.018,
    )
}

function tiara({wire, facet, gem}) {
  const f = facing(36.72, 14.117, 28.86, 0.49)
  for (const s of [-1, 1]) {
    const arch = samples(14, t => f(s * 0.716 * cos(t * 1.57), 0.03 + 0.56 * sin(t * 1.57), 0.01))
    wire(arch, 0.045, garnet, ink)
    wire(
      arch.map(p => offset(p, 0.013, 0.024, -0.029)),
      0.013,
    )
    for (let j = 0; j < 3; j++) {
      const u = 0.16 + j * 0.155,
        v = 0.64 - j * 0.12
      facet(f, s * u, v, 0.094, 0.207 - j * 0.018, s * (0.66 + j * 0.23), j === 1 ? opals : [pink, garnet, '#ff9875'], 0.055)
    }
    const hook = samples(13, t => f(s * (0.51 + 0.14 * t + 0.085 * sin(5 * t)), 0.31 + 0.26 * t - 0.043 * cos(t * 6), 0.13))
    wire(hook, 0.012)
    gem(hook.at(-1), 0.038, 0.045, 0.038, cream, brass)
  }
  facet(f, 0, 0.7, 0.146, 0.243, 0, opals, 0.02)
}

function dreamers({wire, gem, star, facet, quad}) {
  // Suspended to the left and right of the pillow throne, not in its sightline.
  for (const s of [-1, 1]) {
    const f = facing(-30.9 + 1.7 * s, 14.59, 21.84, -s * 0.21)
    // A crescent cut from two bowed arcs, hanging clear of the stars.
    const moon = (t, r) => f(s * (0.77 + (r ? 0.31 : 0.115) * sin(t * Math.PI)), 0.14 + 0.68 * t - 0.33, 0.045 + r * 0.033)
    for (let j = 0; j < 12; j++) {
      const a = j / 12,
        b = (j + 1) / 12
      quad(moon(a, 0), moon(b, 0), moon(b, 1), moon(a, 1), cream, gold, '#ffa75b', cream)
    }
    wire(
      samples(12, t => moon(t, 1)),
      0.018,
    )
    wire([moon(1, 1), f(s * 0.77, 0.94, 0.078)], 0.009)
    gem(moon(0, 0), 0.043, 0.083, 0.043, gold, brass)
    for (let i = -1; i <= 1; i++) {
      const x = i * 0.326,
        y = 0.038 + 0.125 * Math.abs(i)
      wire([f(x, y + 0.12), f(x, 0.94)], 0.008)
      facet(f, x, y + 0.224, 0.043, 0.067, 0, opals)
      const color = i === 0 ? '#ffe3a0' : i < 0 ? '#ffaecb' : '#dab4ff'
      star(f, x, y, 0.213, 0, cream, color)
      for (const k of [-1, 1]) {
        wire(
          samples(5, t => f(x + k * 0.052 + 0.043 * (t - 0.5), y - 0.028 * sin(t * Math.PI) + 0.006, 0.061)),
          0.009,
          ink,
          ink,
        )
        gem(f(x + k * 0.083, y - 0.031, 0.044), 0.024, 0.014, 0.016, '#ff92ad', '#ee678e')
        facet(f, x + k * 0.048, y + 0.195, 0.035, 0.071, k * 0.85, [mint, '#80b541', cream])
      }
      gem(f(x, y - 0.22), 0.028, 0.049, 0.028, cream, brass)
      if (i < 1) {
        const beads = samples(8, t => f(x + 0.326 * t, y - 0.19 - 0.112 * sin(t * 3.14) + (i < 0 ? -0.125 : 0.125) * t))
        wire(beads, 0.006)
        for (const b of beads) gem(b, 0.018, 0.018, 0.018, cream, '#e69ca1', 4)
      }
    }
  }
}

function wings({quad, wire, gem, star}) {
  // Maintain the two doorways beside the existing stage posts.
  for (const s of [-1, 1]) {
    const f = facing(31.4, 6.485, 34.13)
    const fold = (u, v) => {
      const wave = cos(tau * 6 * u),
        gather = sin(Math.PI * v)
      const x = s * (3.72 - u * (0.42 + 0.77 * v * v - 0.22 * gather))
      return f(x, 0.16 + 3.04 * v + 0.37 * u * (1 - v), 0.05 + 0.088 * wave + 0.092 * gather + 0.09 * u)
    }
    for (let i = 0; i < 24; i++) {
      const a = i / 24,
        b = (i + 1) / 24
      for (let j = 0; j < 5; j++) {
        const v = j / 5,
          w = (j + 1) / 5,
          bright = i % 4 === 0 || i % 4 === 3
        quad(
          fold(a, v),
          fold(b, v),
          fold(b, w),
          fold(a, w),
          bright ? '#c5385b' : ink,
          bright ? '#901246' : '#4b0a30',
          bright ? '#fa5168' : garnet,
          bright ? garnet : ink,
        )
      }
    }
    wire(
      samples(24, t => fold(t, 0)),
      0.023,
    )
    wire(
      samples(16, t => fold(1, t)),
      0.02,
    )
    for (let i = 0; i < 2; i++)
      wire(
        samples(10, t => f(s * (3.8 - 0.44 * t), 1.18 + 0.12 * t - 0.084 * sin(Math.PI * t) + i * 0.05, 0.36)),
        0.024,
      )
    wire([f(s * 3.43, 1.28, 0.36), f(s * 3.38, 0.96, 0.37)], 0.019)
    gem(f(s * 3.38, 0.84, 0.37), 0.094, 0.185, 0.085, gold, bronze)
    // Velvet returns turn the corner towards the audience on both sides.
    const side = (t, u) => f(s * (3.68 + 0.06 * cos(t * tau * 8) + u * 0.056), 3.24 - 0.58 * sin(Math.PI * t) + u * 0.44, 0.19 + t * 2.14)
    for (let i = 0; i < 32; i++) {
      const a = i / 32,
        b = (i + 1) / 32
      quad(side(a, 0), side(b, 0), side(b, 1), side(a, 1), i % 4 < 2 ? pink : garnet, garnet, ink, '#54082e')
    }
    wire(
      samples(32, t => side(t, 0)),
      0.033,
    )
    wire([side(1, 1), side(1, 0), offset(side(1, 0), 0, -0.42, 0)], 0.032)
    star(f, s * 3.74, 2.82, 0.293, 2.33, cream, brass)
  }
}

function inkStamps({tri, wire, gem, star}) {
  // The sampler hangs on the west end, keeping the south shelf and lift free.
  const f = facing(-14.003, 0.51, 52.727, -Math.PI / 2)
  for (const [i, c] of ['#ff8332', '#0ccaae', '#fd3168'].entries()) {
    const x = (i - 1) * 0.267
    const rim = samples(16, t => f(x + 0.126 * cos(tau * t), 0.04 + 0.139 * sin(tau * t), 0.014))
    wire(rim, 0.013, cream, brass)
    for (let j = 0; j < 16; j++) tri(f(x, 0.04, 0.023), rim[j], rim[j + 1], cream, cream, '#ffc888')
    const splat = samples(30, t => {
      const a = t * tau,
        r = 0.069 + 0.021 * cos(5 * a + i * 4) + 0.009 * sin(3 * a)
      return f(x + cos(a) * r, 0.04 + sin(a) * r, 0.033)
    })
    for (let j = 0; j < 30; j++) tri(f(x, 0.04, 0.052), splat[j], splat[j + 1], c, c, j % 3 ? c : '#ffddd3')
    gem(f(x - 0.021, 0.081, 0.054), 0.014, 0.009, 0.007, cream, cream)
    wire([f(x, -0.15, 0), f(x, -0.15, 0.065), f(x, -0.073, 0.069)], 0.022)
  }
  wire([f(-0.396, -0.171, 0.046), f(0.396, -0.171, 0.046)], 0.036, gold, garnet)
  star(f, 0, 0.253, 0.123, 0.034, cream, '#ff6832')
  for (const s of [-1, 1])
    for (let k = 0; k < 3; k++)
      gem(f(s * (0.17 + 0.08 * k), 0.23 + 0.04 * sin(k * 2), 0.026), 0.032, 0.031, 0.027, k % 2 ? pink : mint, garnet)
}

function boughs({wire, quad, gem, facet}) {
  for (const x of [-16, -10.5, -3.5, 3.5, 10.5, 16]) {
    const f = facing(x, 15.28, 55.87)
    facet(f, 0, 0.39, 0.151, 0.44, 0, [pink, garnet, brass], 0.22)
    for (const s of [-1, 1]) {
      const curve = (t, h = 0) => f(s * (0.118 + 2.55 * t), 1.16 * (1 - (1 - t) ** 3) + h, 0.042 + 0.24 * t)
      // Slotted bronze brackets, inlaid ribs and a pendant on the underside.
      for (let i = 0; i < 10; i++) {
        const a = i / 10,
          b = (i + 1) / 10
        quad(curve(a), curve(b), curve(b, -0.16), curve(a, -0.16), gold, brass, bronze, ink)
      }
      wire(
        samples(12, t => curve(t, -0.16)),
        0.024,
      )
      for (let i = 0; i < 4; i++) {
        const u = 0.15 + 0.18 * i
        const base = curve(u),
          end = offset(base, s * 0.85, -0.35 + 0.07 * i, -0.27)
        const mid = offset(base, s * 0.45, 0.12, -0.18)
        for (const k of [-1, 1]) {
          const rib = offset(mid, k * 0.07, -0.21, k * 0.19)
          quad(base, rib, end, mid, ink, k === 1 ? '#07836a' : '#77c351', '#ebd76d', jade)
        }
        wire([base, mid, end], 0.015, '#dce56a', '#416035')
      }
      // Train-side leaves fold out over the platform rather than into the train.
      for (let j = 0; j < 3; j++) {
        const q = curve(0.14 + 0.3 * j, -0.12)
        const leaf = (t, d) =>
          offset(
            q,
            s * (0.45 * t + 0.38 * d * sin(t * 3.14)),
            0.23 * sin(t * 3.14) - 0.3 * t - 0.21 * Math.abs(d) * sin(t * 3.14),
            -1.8 * t,
          )
        for (let n = 0; n < 6; n++)
          for (const d of [-1, 1]) {
            const a = n / 6,
              b = (n + 1) / 6
            quad(leaf(a, 0), leaf(b, 0), leaf(b, d), leaf(a, d), jade, '#9bdb48', d === 1 ? '#16695f' : '#4fa641', ink)
          }
        wire(
          samples(6, t => leaf(t, 0)),
          0.019,
          '#ebed83',
          jade,
        )
      }
      const stem = curve(0.47, -0.16),
        fruit = offset(stem, 0, -0.38, 0)
      wire([stem, offset(fruit, 0, 0.21, 0)], 0.018)
      gem(fruit, 0.159, 0.257, 0.156, '#ffab84', '#c21f61', 8)
      gem(offset(fruit, 0, 0.17, 0), 0.166, 0.09, 0.166, cream, brass)
      for (const a of [-0.65, 0, 0.65]) gem(offset(fruit, 0.127 * sin(a), -0.012, -0.127 * cos(a)), 0.044, 0.102, 0.042, cream, pink)
    }
  }
}

function grotto({quad, wire, star, facet}) {
  // A shallow reveal around the existing 2.78 m inner lip. The two mineral
  // clusters grow inward from the wall above the perimeter display cases.
  const f = facing(-30.53, 0, 44.16)
  const line = [
    [-4.58, 1.96],
    [-4.06, 2.73],
    [-3.31, 3.06],
    [-2.79, 3.02],
    [-2.19, 2.94],
    [-1.36, 3.14],
    [-0.72, 3.01],
    [0.17, 3.11],
    [0.87, 2.97],
    [1.58, 3.08],
    [2.28, 2.91],
    [2.87, 2.95],
    [3.67, 2.72],
    [4.37, 1.95],
  ]
  const cut = (j, b) => {
    const [x, y] = line[j]
    return f(x * (1 + b * 0.007), y + b * 0.084, -0.35 + 0.073 * b + 0.061 * cos(j * 3 + b * 0.4) + 0.051 * x * x)
  }
  const seams = ['#075760', '#1bb5ab', '#81f4df', '#ffb168', '#f26980', '#7d316f', '#b760c1', '#562c76']
  for (let j = 1; j < line.length; j++)
    for (let b = 0; b < seams.length - 1; b++) {
      quad(cut(j - 1, b), cut(j, b), cut(j, b + 1), cut(j - 1, b + 1), seams[b], seams[b + 1], seams[b + 1], seams[b])
    }
  // Tie the forward lip back into the original arch, including the soffit.
  const back = i => {
    const [x, y] = line[i]
    return f(x, y + 0.04, -1.45 + 0.061 * x * x)
  }
  for (let j = 1; j < line.length; j++) {
    quad(cut(j - 1, 0), cut(j, 0), back(j), back(j - 1), '#0e333f', '#16364c', jade, '#24456a')
  }
  for (const b of [1, 3])
    wire(
      line.map((_, i) => offset(cut(i, b), 0, 0, -0.012)),
      0.015,
      b === 1 ? mint : cream,
      b === 1 ? jade : brass,
    )
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = s * (3.59 + j * 0.184)
      facet(
        f,
        x,
        2.82 + 0.28 * sin(j * 2),
        0.235,
        0.65 + 0.19 * cos(j * 2),
        s * (j - 1) * 0.29,
        ['#e88dfa', '#9d47c0', '#422272', '#ffbdf6'],
        0.53 + j * 0.068,
      )
    }
    const p = t => f(s * (3.62 - 1.86 * t), 2.39 + 0.62 * sin(t * 1.73), 0.74 - 0.73 * t)
    wire(samples(12, p), 0.024)
    for (const t of [0.18, 0.52, 0.83]) {
      const tip = offset(p(t), 0, -0.22 - 0.13 * sin(t * 6), 0)
      wire([p(t), tip], 0.011)
      star(facing(...tip), 0, 0, 0.124, 0.012, cream, brass)
    }
  }
}

function pond({wire, facet, gem, tri}) {
  // Only the original Station east vanity. Cuffs and shell sconces sit above
  // the existing counter, including the 750 mm low basin and its knee recess.
  for (let j = 0; j < 4; j++) {
    const f = facing(32 + j, 2.292, 9.158, Math.PI)
    const arch = samples(16, t => f(0.5 - t, 0.22 * sin(Math.PI * t) ** 0.7))
    wire(arch, 0.033, gold, bronze)
    for (let k = -2; k <= 2; k++)
      facet(
        f,
        0.103 * k,
        0.155 - 0.038 * Math.abs(k),
        0.079,
        0.156,
        k * 0.57,
        Math.abs(k) === 2 ? [mint, jade, gold] : ['#ffb496', pink, garnet],
        0.058,
      )
    gem(f(0, 0.057, 0.117), 0.07, 0.07, 0.06, cream, brass)
    if (j === 3) continue
    const p = f(-0.5, -0.43, 0.076)
    for (let k = -3; k < 3; k++) {
      const q = a => offset(p, 0.135 * sin(a * 0.36), 0.217 * cos(a * 0.36), 0.042)
      tri(p, q(k), q(k + 1), gold, k % 2 ? cream : '#ffb394', cream)
    }
    gem(p, 0.041, 0.058, 0.051, gold, bronze)
  }
}

export function buildScenicTrim() {
  pocket(1, 'Listening Room · fluted root collar', resonator)
  pocket(2, 'Calyx · garnet tiara', tiara)
  pocket(2, 'Pellune · sleepy sprout mobiles', dreamers)
  pocket(1, 'Midway · tied velvet wings', wings)
  pocket(0, 'Print Shop · ink stamp sampler', inkStamps)
  pocket(2, 'Tree · bronze leaf brackets', boughs)
  pocket(0, 'Little Lagoon · cut agate arch', grotto)
  pocket(0, 'Pond · lotus sconce crowns', pond)
}

// Match the warm highlights in the base art without adding lights or a
// shader variant. Multiplication retains the value hierarchy of each ridge.
export function trimLighting(night) {
  material.color.set(night ? '#b3aec7' : '#ffffff')
}
