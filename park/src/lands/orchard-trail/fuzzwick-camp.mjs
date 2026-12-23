// Fuzzwick Provisions in the High Orchard camp: the camp cook, tent, fire, canopy and the pantry table with its provisions.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import * as T from 'three'
import {mixPoints} from '../../core/points.mjs'
import {frame, PI, IRON, FY, WOOD, plate, GOLD, GN, AMB} from './camp-kit.mjs'
import {randomAt} from '../../core/random.mjs'
import {tau} from '../../core/math.mjs'
import {cachedTriple} from '../../core/colors.mjs'

// ---------------------------------------------------------------------------------------------------------------------
// 090–094  FUZZWICK PROVISIONS. Cook, pantry and the little expedition sharing the threshold stone.
// Most of the cloth, fruit, utensils and stitches are drawn in one batch. The two-sided
// fabric has baked highlights at each crown and cool occlusion colours along the seams.
export function fuzzwick() {
  const {put, beam, sign} = ctx
  const ink = '#241529',
    ivory = '#fff1cc',
    copper = '#b64921',
    gold = '#ffba47',
    glint = '#fffda1',
    jade = '#187975',
    navy = '#192345',
    fire = '#81ffff'
  const solid = [[], []],
    glass = [[], []],
    colors = new Map()
  let local,
    batch = solid

  function tri(a, b, c, i, j = i, k = i) {
    for (const p of [a, b, c]) {
      const [x, y, z] = local(...p)
      batch[0].push(x, y, -z)
    }
    batch[1].push(...cachedTriple(i), ...cachedTriple(j), ...cachedTriple(k))
  }
  function patch(a, b, c, d, i, j = i, k = i, l = i) {
    tri(a, b, c, i, j, k)
    tri(a, c, d, i, k, l)
  }
  function rod(a, b, r, c, q = r, n = 5) {
    const t = new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const u = new T.Vector3(Math.abs(t.y) > 0.9 ? 1 : 0, Math.abs(t.y) > 0.9 ? 0 : 1, 0).cross(t).normalize(),
      v = t.clone().cross(u)
    function end(p, R, j) {
      return p.map((x, i) => x + R * (cos((j * tau) / n) * u.getComponent(i) + sin((j * tau) / n) * v.getComponent(i)))
    }
    for (let j = 0; j < n; j++) {
      const shade = cachedTriple(c).map(x => x * (0.77 + 0.26 * cos((j * tau) / n)))
      patch(end(a, r, j), end(a, r, j + 1), end(b, q, j + 1), end(b, q, j), shade)
    }
  }
  const cord = (p, r, c, n = 4) => p.slice(1).forEach((b, i) => rod(p[i], b, r, c, r, n))
  function stitch(a, b, n, c = ivory, r = 0.004) {
    for (let i = 0; i < n; i++) rod(mixPoints(a, b, (i + 0.15) / n), mixPoints(a, b, (i + 0.72) / n), r, c, r, 3)
  }
  // Revolved rings. Each section gives height, width, depth, dye and optional centre offset.
  function shape(x, y, z, profile, n = 9, flute = 0) {
    let last, previousWidth
    for (const [h, w, d, c, dx = 0, dz = 0] of profile) {
      const ring = Array.from({length: n}, (_, i) => {
        const a = (tau * i) / n,
          k = 1 + (i % 2) * flute
        return [
          [x + dx + sin(a) * k * w, y + h, z + dz + cos(a) * k * d],
          cachedTriple(c).map(v => v * (0.82 + 0.18 * cos(a + 0.78) + 0.025 * sin(a * 3))),
        ]
      })
      if (last)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            [a, A] = last[i],
            [b, B] = last[j],
            [p, P] = ring[i],
            [q, Q] = ring[j]
          if (previousWidth) tri(a, b, p, A, B, P)
          if (w) tri(p, b, q, P, B, Q)
        }
      last = ring
      previousWidth = w
    }
  }
  function bean(x, y, z, w, h, d, c, n = 8) {
    const lo = mixPoints(
        cachedTriple(c).map(t => t * 0.48),
        cachedTriple(ink),
        0.24,
      ),
      hi = mixPoints(cachedTriple(c), cachedTriple(ivory), 0.13)
    if (Math.max(w, h, d) < 0.038)
      return shape(x, y, z, [[-h, 0, 0, lo], [-h * 0.27, w, d, c], [0.62 * h, 0.79 * w, 0.79 * d, c], [h, 0, 0, hi]], 5)
    shape(
      x,
      y,
      z,
      [[-h, 0, 0, lo], [-h * 0.53, 0.88 * w, 0.88 * d, lo], [h * 0.16, w, d, c], [h * 0.77, w * 0.7, d * 0.7, c], [h, 0, 0, hi]],
      n,
    )
  }
  function jewel(x, y, z, r, h, c, tip = glint) {
    if (r < 0.04)
      return shape(x, y, z, [[-h, 0, 0, tip], [0.16 * h, r, r, c], [h, 0, 0, tip]], 5)
    shape(
      x,
      y,
      z,
      [
        [-h, 0, 0, tip],
        [0.16 * h, r, r, c],
        [0.63 * h, 0.74 * r, 0.74 * r, mixPoints(cachedTriple(c), cachedTriple(tip), 0.48)],
        [h, 0, 0, c],
      ],
      6,
    )
  }
  function oval(x, y, z, w, h, c, up = false, n = 12) {
    const point = a => (up ? [x + w * cos(a), y, z + h * sin(a)] : [x + w * cos(a), y + h * sin(a), z])
    for (let i = 0; i < n; i++) tri([x, y, z], point((tau * i) / n), point((tau * (i + 1)) / n), c)
  }
  function hoop(x, y, z, w, h, r, c, up = false, n = 12) {
    cord(
      Array.from({length: n + 1}, (_, i) =>
        up ? [x + w * cos((i * tau) / n), y, z + h * sin((i * tau) / n)] : [x + w * cos((i * tau) / n), y + h * sin((i * tau) / n), z],
      ),
      r,
      c,
    )
  }
  function spark(x, y, z, r, c) {
    for (const s of [-1, 1])
      for (const q of [-1, 1]) patch([x, y, z], [x + r * s, y, z], [x + r * 0.29 * s, y + r * 0.31 * q, z], [x, y + r * 1.27 * q, z], c)
  }
  function spoon(x, y, z, s) {
    bean(x, y, z, 0.13 * s, 0.04 * s, 0.092 * s, '#853415')
    hoop(x, y + 0.018 * s, z, 0.12 * s, 0.087 * s, 0.009 * s, gold, true)
    for (let i = -1; i <= 1; i++)
      jewel(x + 0.052 * s * i, y + (0.053 - 0.009 * i * i) * s, z + 0.018 * i * s, 0.033 * s, 0.039 * s, i ? '#ff9d0a' : '#ffec36')
  }
  function peak(x, y, z, s) {
    tri([x - s, y, z], [x + s, y, z], [x, y + 1.07 * s, z], ivory)
    tri([x - 0.83 * s, y + 0.06 * s, z + 0.002], [x + 0.83 * s, y + 0.06 * s, z + 0.002], [x, y + 0.96 * s, z + 0.002], navy)
    cord(
      [
        [x - 0.55 * s, y + 0.26 * s, z + 0.005],
        [x - 0.13 * s, y + 0.68 * s, z + 0.005],
        [x + 0.1 * s, y + 0.44 * s, z + 0.005],
        [x + 0.27 * s, y + 0.54 * s, z + 0.005],
        [x + 0.51 * s, y + 0.25 * s, z + 0.005],
      ],
      s * 0.071,
      gold,
    )
  }
  // Zip-out field mat, warm stitched amber/terracotta canvas and padded peacock-blue rain fly.
  // The back edge at z 38.65 clears the flower stem. Two recessed brackets bed the platform into the stone.
  const tent = frame(25.59, 13.19, 39.19, PI)
  local = tent
  function block(x, y, z, w, h, d, c) {
    put('box', ...local(x, y, z), w, h, d, c)
  }
  block(0, -0.045, -0.24, 2.22, 0.08, 0.6, '#472134')
  block(0, -0.01, -0.24, 2.21, 0.02, 0.6, navy)
  // The tray chamfer preserves the sightline to the Turning Tree plaque.
  const lip = [[-1.105, 0, 0.06], [-0.891, 0, 0.48], [1.105, 0, 0.48], [1.105, 0, 0.06]]
  const foot = lip.map(([x, y, z]) => [x, -0.085, z])
  patch(...lip, navy)
  patch(...foot, '#472134')
  for (let j = 0; j < 3; j++) patch(lip[j], lip[j + 1], foot[j + 1], foot[j], navy, navy, '#783e28', '#472134')
  for (const s of [-1, 1]) block(0.75 * s, -0.16, -0.22, 0.14, 0.27, 0.44, '#7b462e')
  const apex = [0, 0.9, 0.05],
    rear = [0, 0.86, -0.54]
  for (const s of [-1, 1]) {
    const hem = [s * 1.09, 0.004, 0.06],
      back = [s * 1.09, 0.004, -0.54],
      mid = [s * 0.58, 0.385, 0.04],
      tie = [s * 0.51, 0.465, 0.095]
    // Rear inner tent gable catches warm amber crown light + cool cyan campfire bounce near center floor.
    tri(rear, [0, 0.38, -0.54], [s * 0.55, 0.42, -0.54], '#d87c42', '#b85f3c', '#8a3d38')
    tri([0, 0.38, -0.54], [0, 0, -0.54], [s * 0.55, 0.42, -0.54], '#7ee3e8', '#39c4d6', '#6b4855')
    tri([0, 0, -0.54], back, [s * 0.55, 0.42, -0.54], '#2faec4', '#4e2339', '#6b323e')
    rod(rear, back, 0.016, copper)
    const rim = [apex, mid, hem]
    for (let i = 0; i < 2; i++) {
      const a = rim[i],
        b = rim[i + 1]
      // Outer rain fly + warm terracotta/amber inner canvas bathed in cyan-and-amber campfire bounce.
      const at = (p, z, h) => [p[0], p[1] + h, z]
      for (let j = 0; j < 5; j++) {
        const z = -0.54 + 0.116 * j,
          k = j % 2 ? 0.014 : 0
        patch(
          at(a, z, k),
          at(b, z, k),
          at(b, z + 0.116, 0.014 - k),
          at(a, z + 0.116, 0.014 - k),
          '#263973',
          '#13193c',
          '#34477a',
          j % 2 ? '#6774aa' : '#304990',
        )
        const nearFire = j >= 3,
          lowWall = i === 1
        const c0 = lowWall && nearFire ? '#f09b52' : '#e48a47'
        const c1 = lowWall && nearFire ? '#4ad6de' : lowWall ? '#723244' : '#964538'
        const c2 = lowWall && nearFire ? '#6ef2f2' : lowWall ? '#8e484d' : '#c76b41'
        const c3 = nearFire ? '#ffc26e' : '#f5a454'
        patch(at(a, z, -0.029), at(b, z, -0.029), at(b, z + 0.116, -0.029), at(a, z + 0.116, -0.029), c0, c1, c2, c3)
      }
      rod(a, b, 0.029, '#fc6523', 0.026, 7)
      stitch(at(a, 0.044, 0.048), at(b, 0.044, 0.048), 11, ivory, 0.006)
      const fold = i ? [s * 0.904, 0.006, 0.097] : [s * 0.22, 0.592, 0.088]
      tri(a, b, fold, '#fff3c6', '#edb377', '#b65c32')
      tri(a, fold, tie, '#ffdeb3', '#ce8156', '#fff0ce')
      tri(b, tie, fold, '#af5132', '#ffdc9c', '#fff6ce')
      rod(fold, tie, 0.021, ivory, 0.036)
    }
    cord([apex, [s * 0.224, 0.586, 0.103], tie, [s * 0.915, 0.005, 0.098]], 0.011, '#e09757')
    rod([s * 0.451, 0.408, 0.104], [s * 0.558, 0.513, 0.104], 0.024, copper)
    bean(...tie, 0.045, 0.038, 0.046, '#ff952a')
    hoop(s * 0.49, 0.44, 0.118, 0.014, 0.014, 0.004, gold)
    for (const j of [0, 1]) rod(tie, [s * (0.523 + j * 0.065), 0.345 + j * 0.018, 0.132], 0.008, gold, 0.016)
    stitch([s * 1.047, 0.009, -0.51], [s * 1.047, 0.009, 0.06], 10, ivory, 0.006)
    stitch([s * 1.047, 0.009, 0.06], [s < 0 ? -0.86 : 1.047, 0.009, 0.45], 6, ivory, 0.006)
    rod(back, hem, 0.017, copper)
  }
  rod(rear, apex, 0.033, '#fd8725')
  stitch([-0.86, 0.009, 0.445], [1.04, 0.009, 0.445], 31, ivory, 0.006)
  rod([-0.891, 0.008, 0.474], [1.09, 0.008, 0.474], 0.012, '#834426')
  // Patterned woven striped camp rug laid inside the tent with knotted cream fringe & cyan firelight wash.
  const rugBands = ['#9e3b2e', '#d97f36', '#1e6a73', '#e7c17a', '#8f333a', '#2a7b82', '#e29a48', '#a83f2f']
  for (let b = 0; b < rugBands.length; b++) {
    const z0 = -0.43 + b * 0.085,
      z1 = z0 + 0.085,
      base = rugBands[b]
    const lit = b >= 4 && b <= 6 ? mixPoints(cachedTriple(base), cachedTriple('#36e6ee'), 0.32) : base
    patch([-0.56, 0.0025, z0], [0.56, 0.0025, z0], [0.56, 0.0025, z1], [-0.56, 0.0025, z1], base, base, lit, lit)
    if (b % 2 === 1)
      for (let k = -4; k <= 4; k++) {
        const x = k * 0.115,
          zc = (z0 + z1) * 0.5
        tri([x - 0.035, 0.0032, zc], [x + 0.035, 0.0032, zc], [x, 0.0032, zc + 0.032], ivory)
        tri([x - 0.035, 0.0032, zc], [x + 0.035, 0.0032, zc], [x, 0.0032, zc - 0.032], gold)
      }
  }
  for (const s of [-1, 1])
    for (let t = 0; t < 9; t++) {
      const z = -0.41 + t * 0.08
      rod([s * 0.56, 0.004, z], [s * 0.615, 0.004, z + (t % 2 ? 0.009 : -0.009)], 0.0055, ivory, 0.004, 3)
    }
  // A luminous pool of electric-cyan & soft amber campfire bounce painted over the rug and field mat.
  for (let i = 0; i < 16; i++) {
    const edge = a => [0.012 + 0.48 * cos(a), 0.0035, 0.15 + 0.31 * sin(a)]
    const mid = a => [0.012 + 0.24 * cos(a), 0.0038, 0.15 + 0.16 * sin(a)]
    tri([0.012, 0.004, 0.15], mid((i * tau) / 16), mid(((i + 1) * tau) / 16), '#62ffff', '#27e8ee', '#27e8ee')
    patch(
      mid((i * tau) / 16),
      edge((i * tau) / 16),
      edge(((i + 1) * tau) / 16),
      mid(((i + 1) * tau) / 16),
      '#27e8ee',
      navy,
      navy,
      '#27e8ee',
    )
  }
  for (const [x, z, w, d] of [
    [-0.28, -0.1, 0.26, 0.2],
    [0.34, -0.04, 0.21, 0.15],
    [-0.746, 0.092, 0.24, 0.28],
    [0.013, 0.21, 0.22, 0.17],
    [-0.3, 0.21, 0.12, 0.11],
    [0.04, -0.34, 0.15, 0.11],
    [0.54, -0.24, 0.15, 0.09],
    [-0.13, 0.373, 0.217, 0.064],
    [0.53, 0.309, 0.15, 0.096],
  ])
    oval(x, 0.0045, z, w, d, '#100f2c', true)
  // Traveler 1: Patchwork explorer plush. Knitted orange cap, cyan firelight rim bounce, star-glint eyes, embroidered kerchief & lifted bean spoon.
  local = frame(...tent(-0.277, 0, -0.134), PI - 0.32)
  bean(0, 0.185, 0, 0.165, 0.185, 0.133, '#349ccc', 10)
  bean(0, 0.168, 0.079, 0.131, 0.11, 0.09, '#a236c1')
  bean(0.04, 0.185, 0.12, 0.078, 0.065, 0.04, '#4fe6f2') // cyan firelight bounce across plush belly
  for (const s of [-1, 1]) {
    bean(s * 0.12, 0.075, 0.074, 0.092, 0.084, 0.108, s < 0 ? '#184cd2' : '#ff7a2d')
    stitch([s * 0.08, 0.095, 0.16], [s * 0.15, 0.095, 0.16], 3, ivory, 0.0035)
    bean(s * 0.138, 0.476, -0.02, 0.063, 0.068, 0.065, s < 0 ? '#008899' : '#ff4275')
    stitch([s * 0.113, 0.492, 0.039], [s * 0.161, 0.509, 0.031], 3, ivory, 0.0035)
  }
  bean(-0.181, 0.193, 0.014, 0.065, 0.113, 0.082, '#a0bd10')
  rod([0.141, 0.204, 0], [0.236, 0.282, 0.04], 0.064, '#72b81b', 0.052, 7)
  bean(0.235, 0.28, 0.045, 0.061, 0.064, 0.055, '#c3da24')
  rod([0.203, 0.216, 0.046], [0.291, 0.378, 0.081], 0.009, '#6a3517', 0.012)
  spoon(0.303, 0.377, 0.09, 0.54)
  bean(0, 0.366, -0.003, 0.199, 0.157, 0.153, '#ff6922', 12)
  bean(0, 0.357, 0.057, 0.18, 0.117, 0.121, ivory, 12)
  for (let i = -4; i <= 4; i++)
    bean(i * 0.038, 0.45 - 0.003 * i * i, 0.125 - 0.003 * i * i, 0.027, 0.026, 0.029, i % 2 ? '#ff8912' : '#ed5315', 6)
  for (const s of [-1, 1]) {
    bean(s * 0.086, 0.374, 0.16, 0.045, 0.051, 0.021, '#180e25')
    spark(s * 0.086, 0.377, 0.183, 0.03, s > 0 ? '#ff94ae' : '#e5ff4b')
    oval(s * 0.086 - 0.014, 0.4, 0.182, 0.005, 0.006, '#fff')
    cord([[s * 0.155, 0.284, 0.036], [s * 0.115, 0.266, 0.126], [0, 0.238, 0.178]], 0.029, '#b42031', 6)
    stitch([s * 0.115, 0.276, 0.155], [0, 0.25, 0.204], 5, gold)
    tri([0, 0.231, 0.175], [s * 0.079, 0.157, 0.161], [s * 0.057, 0.235, 0.17], '#e23239', copper, '#fd6845')
  }
  bean(0, 0.236, 0.207, 0.032, 0.032, 0.013, gold)
  spark(0, 0.237, 0.223, 0.022, ivory)
  oval(0, 0.338, 0.179, 0.051, 0.019, ink)
  for (const i of [-1.5, -0.5, 0.5, 1.5]) bean(i * 0.021, 0.34 + 0.002 * i * i, 0.182, 0.0097, 0.01, 0.005, ivory, 5)
  // Traveler 2: Plum Star Navigator plush. Gold-stitched 5-point body, embroidered giant turquoise eye, braided apricot tassels & brass compass.
  local = frame(...tent(0.345, 0, -0.06), PI + 0.37)
  const ray = (i, scale = 1, z = 0) => {
    const a = (i * PI) / 5 + 0.18,
      r = (i % 2 ? 0.123 : 0.224) * scale
    return [r * sin(a), 0.235 + r * cos(a), z]
  }
  for (let i = 0; i < 10; i++) {
    const a = ray(i),
      b = ray(i + 1)
    const fireEdge = i >= 5 && i <= 8
    tri(a, b, [0, 0.235, 0.109], fireEdge ? '#9f4bb5' : i % 2 ? '#8e328c' : '#762584', fireEdge ? '#5bc2cf' : '#54226b', '#d64ab4')
    tri(a, b, [0, 0.235, -0.079], '#772c84', '#3b1757', '#9d449a')
    stitch(ray(i, 0.88, 0.018), ray(i + 1, 0.88, 0.018), 5, gold, 0.0034)
    if (i % 2) continue
    const [x, y, z] = a
    bean(x, y, z, 0.022, 0.021, 0.022, gold, 6)
    shape(x, y, z, [[-0.084, 0, 0, copper], [-0.072, 0.04, 0.032, '#ff9732'], [-0.018, 0.016, 0.014, gold], [0, 0, 0, copper]], 8, 0.22)
  }
  bean(0, 0.26, 0.093, 0.118, 0.108, 0.048, ink, 10)
  bean(0, 0.26, 0.103, 0.102, 0.093, 0.045, ivory, 10)
  hoop(0, 0.26, 0.128, 0.104, 0.098, 0.009, '#ff7c91')
  bean(-0.028, 0.263, 0.141, 0.056, 0.074, 0.022, '#08dacf')
  hoop(-0.028, 0.263, 0.151, 0.045, 0.061, 0.004, '#78fff5')
  bean(-0.037, 0.265, 0.157, 0.031, 0.059, 0.011, ink)
  oval(-0.052, 0.292, 0.169, 0.012, 0.017, ivory)
  spark(-0.014, 0.245, 0.168, 0.014, '#9affff')
  rod([-0.127, 0.113, 0.086], [0.14, 0.156, 0.086], 0.026, '#bdc822')
  stitch([-0.105, 0.124, 0.106], [0.118, 0.162, 0.106], 6, gold, 0.003)
  bean(0.03, 0.14, 0.11, 0.034, 0.034, 0.014, gold)
  hoop(0.03, 0.14, 0.124, 0.024, 0.024, 0.004, ivory)
  for (const s of [-1, 1]) bean(0.071 * s, 0.057, 0.07, 0.064, 0.054, 0.065, '#963886')
  // Compass with a recessed dial, brass lip, index and split needle.
  bean(-0.145, 0.178, 0.104, 0.066, 0.056, 0.048, '#862686')
  oval(-0.178, 0.188, 0.157, 0.068, 0.063, '#2a2138')
  hoop(-0.178, 0.188, 0.158, 0.068, 0.063, 0.009, gold)
  for (let i = 0; i < 8; i++) {
    const pt = r => [-0.178 + cos((i * PI) / 4) * r, 0.188 + sin((i * PI) / 4) * r, 0.159]
    rod(pt(0.044), pt(0.054), 0.003, ivory)
  }
  for (const s of [-1, 1])
    tri([-0.191, 0.196, 0.161], [-0.165, 0.18, 0.161], [-0.178 + s * 0.032, 0.188 + s * 0.044, 0.161], s < 0 ? ivory : '#ff4222')
  jewel(-0.178, 0.188, 0.165, 0.01, 0.01, gold)
  // Traveler 3: Quilted sleeping bag around the sleepy 3-tier saffron accordion traveler with folded map.
  local = tent
  const orange = '#ff6a13'
  bean(-0.72, 0.175, 0.044, 0.179, 0.155, 0.116, orange, 10)
  bean(-0.72, 0.175, 0.09, 0.161, 0.141, 0.109, '#164b94', 10)
  hoop(-0.72, 0.175, 0.163, 0.143, 0.119, 0.012, '#294cb4')
  jewel(-0.58, 0.18, 0.155, 0.014, 0.018, gold) // brass sleeping-bag drawstring toggle
  for (let i = 0; i < 3; i++) bean(-0.721 + (i % 2) * 0.016, 0.118 + i * 0.056, 0.16, 0.089, 0.042, 0.065, i === 1 ? '#ff9810' : '#ffc719')
  for (const s of [-1, 1]) {
    cord([[-0.716 + 0.029 * s, 0.237, 0.226], [-0.716 + 0.046 * s, 0.23, 0.219], [-0.716 + 0.063 * s, 0.239, 0.21]], 0.005, ink)
    oval(-0.716 + 0.062 * s, 0.219, 0.218, 0.011, 0.007, '#ff8c52')
  }
  oval(-0.715, 0.224, 0.227, 0.008, 0.005, ink)
  for (let i = 0; i < 4; i++) {
    const z = 0.193 + 0.053 * i,
      x = -0.721 + i * 0.031
    bean(x, 0.071, z, 0.173, 0.058, 0.066, i % 2 ? orange : '#eb4514', 10)
    for (let j = -1; j < 2; j++) bean(x + 0.093 * j, 0.108, z, 0.068, 0.04, 0.055, i % 2 ? '#fa5b17' : '#ff7514', 6)
    stitch([x - 0.13, 0.115, z + 0.03], [x + 0.13, 0.115, z + 0.03], 5, '#ffd48a', 0.0032)
  }
  peak(-0.614, 0.07, 0.413, 0.056)
  // A concertina-folded route sheet, with the same three paths on the field guide roll.
  function map(x, y, z, w, h) {
    const pt = (i, v) => [x + (i * w) / 4, y + h * v, z + (i % 2) * 0.019 - v * 0.028]
    for (let i = 0; i < 4; i++)
      patch(pt(i, 0), pt(i + 1, 0), pt(i + 1, 1), pt(i, 1), '#d0995d', '#ddbd83', i % 2 ? '#ffcb76' : ivory, '#ffe0a1')
    for (let j = 0; j < 3; j++)
      cord(
        Array.from({length: 5}, (_, i) => {
          const p = pt(i, 0.18 + j * 0.28 + 0.126 * sin(i * 2 + j))
          p[2] += 0.004
          return p
        }),
        0.005,
        ['#42ae81', '#1682e9', '#f6561b'][j],
      )
  }
  map(-0.646, 0.137, 0.31, 0.176, 0.116)
  bean(-0.635, 0.164, 0.326, 0.023, 0.029, 0.018, '#126adc')
  bean(-0.464, 0.163, 0.319, 0.023, 0.027, 0.018, '#126adc')
  rod([-0.31, 0.065, 0.364], [0.071, 0.065, 0.364], 0.053, '#e6c38e', 0.053, 10)
  for (const x of [-0.25, 0.018]) {
    rod([x - 0.021, 0.065, 0.364], [x + 0.021, 0.065, 0.364], 0.058, copper, 0.058, 10)
    block(x, 0.061, 0.423, 0.036, 0.025, 0.009, gold)
  }
  map(-0.222, 0.026, 0.427, 0.204, 0.084)
  for (const x of [-0.312, 0.072]) bean(x, 0.065, 0.364, 0.008, 0.051, 0.051, ivory)
  // Miniature brass toy camp stove & tiny bubbling pot beside the crystal campfire.
  local = frame(...tent(-0.3, 0, 0.21), PI + 0.22)
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3 + 0.4
    rod([0.06 * sin(a), 0.048, 0.06 * cos(a)], [0.095 * sin(a), 0.006, 0.095 * cos(a)], 0.009, gold, 0.012, 5)
  }
  shape(
    0,
    0,
    0,
    [
      [0.024, 0, 0, ink],
      [0.032, 0.072, 0.072, copper],
      [0.084, 0.074, 0.074, gold],
      [0.098, 0.056, 0.056, '#ffe17a'],
      [0.116, 0.042, 0.042, copper],
      [0.136, 0.05, 0.05, gold],
      [0.14, 0, 0, ink],
    ],
    12,
  )
  hoop(0, 0.058, 0, 0.076, 0.076, 0.007, copper, true, 12)
  rod([0.07, 0.064, 0.018], [0.118, 0.064, 0.032], 0.008, copper, 0.008, 5) // brass regulator stem
  bean(0.124, 0.064, 0.034, 0.017, 0.017, 0.01, gold, 6) // turn-knob valve
  hoop(0, 0.136, 0, 0.042, 0.042, 0.007, fire, true, 12) // glowing stove burner ring
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.35
    rod([0.038 * sin(a), 0.138, 0.038 * cos(a)], [0.064 * sin(a), 0.152, 0.064 * cos(a)], 0.006, IRON, 0.005, 4)
    jewel(0.026 * sin(a + 0.4), 0.144, 0.026 * cos(a + 0.4), 0.01, 0.015, i % 2 ? fire : '#ffbb33', '#fff')
  }
  // Tiny hammered-copper bubbling pot seated on the brass stove prongs.
  shape(
    0,
    0.148,
    0,
    [
      [0, 0, 0, ink],
      [0.01, 0.064, 0.064, '#7a3118'],
      [0.066, 0.068, 0.068, copper],
      [0.082, 0.074, 0.074, gold],
      [0.086, 0.066, 0.066, ink],
      [0.078, 0, 0, '#c44b12'],
    ],
    12,
  )
  for (const s of [-1, 1])
    cord([[s * 0.066, 0.206, -0.014], [s * 0.09, 0.214, 0], [s * 0.066, 0.206, 0.014]], 0.006, gold, 4)
  oval(0, 0.222, 0, 0.061, 0.061, '#ff9f1c', true, 12) // simmering golden-amber stew
  for (const [bx, by, bz, br, bc] of [
    [-0.02, 0.232, 0.015, 0.014, '#ffe261'],
    [0.018, 0.238, -0.01, 0.017, '#fff4a6'],
    [0, 0.254, 0.008, 0.011, '#ffd24d'],
    [0.028, 0.228, 0.02, 0.01, '#ffae24'],
    [-0.012, 0.268, -0.008, 0.008, '#fff9cc'],
  ])
    bean(bx, by, bz, br, br, br, bc, 6)
  rod([0.014, 0.215, 0.01], [0.072, 0.286, 0.042], 0.006, '#8a4722', 0.005, 4) // tiny wooden pot ladle
  // Propped-ajar miniature copper pot lid resting on the rear rim.
  shape(
    -0.024,
    0.234,
    -0.045,
    [[0, 0, 0, copper], [0.014, 0.054, 0.048, copper], [0.026, 0.024, 0.022, gold], [0.036, 0.011, 0.011, gold], [0.042, 0, 0, glint]],
    10,
  )
  // Slatted miniature wooden ration crate packed with trail jars & supply tin (rear center of tent).
  local = frame(...tent(0.04, 0, -0.34), PI - 0.08)
  for (let s = 0; s < 3; s++) {
    const y = 0.022 + s * 0.054,
      c = s % 2 ? '#9d5f30' : '#b8733c'
    patch([-0.135, y, 0.09], [0.135, y, 0.09], [0.135, y + 0.042, 0.09], [-0.135, y + 0.042, 0.09], c, c, '#d49052', '#b36e38')
    patch(
      [-0.135, y, -0.09],
      [0.135, y, -0.09],
      [0.135, y + 0.042, -0.09],
      [-0.135, y + 0.042, -0.09],
      '#6b3b1e',
      '#6b3b1e',
      '#874c27',
      '#6b3b1e',
    )
    for (const sx of [-1, 1])
      patch(
        [sx * 0.135, y, -0.09],
        [sx * 0.135, y, 0.09],
        [sx * 0.135, y + 0.042, 0.09],
        [sx * 0.135, y + 0.042, -0.09],
        '#7d4824',
        c,
        '#c78246',
        '#8a512a',
      )
  }
  patch([-0.13, 0.15, -0.086], [0.13, 0.15, -0.086], [0.13, 0.15, 0.086], [-0.13, 0.15, 0.086], '#3b2016', '#3b2016', '#4c2b1e', '#3b2016')
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) rod([sx * 0.137, 0.004, sz * 0.091], [sx * 0.137, 0.172, sz * 0.091], 0.01, gold, 0.01, 4)
  peak(0, 0.048, 0.094, 0.044)
  // Packed jars & brass provision tin peeking out of the open wooden ration crate.
  for (const [jx, jz, jc, jg] of [
    [-0.068, 0.01, '#fc3d2a', '#ffb84d'],
    [0, -0.015, '#ff9f1c', glint],
    [0.066, 0.012, '#b84bf2', '#ffadff'],
  ]) {
    shape(
      jx,
      0.145,
      jz,
      [
        [0, 0, 0, ink],
        [0.01, 0.028, 0.028, jc],
        [0.056, 0.028, 0.028, jg],
        [0.068, 0.02, 0.02, IRON],
        [0.078, 0.022, 0.022, gold],
        [0.08, 0, 0, IRON],
      ],
      7,
    )
  }
  block(0.03, 0.17, -0.04, 0.09, 0.042, 0.058, gold)
  // Rolled spare quilted camp bedroll tucked behind the Star Navigator.
  local = frame(...tent(0.54, 0, -0.24), PI + 0.52)
  rod([-0.12, 0.055, 0], [0.12, 0.055, 0], 0.055, '#1d7c7c', 0.055, 10)
  for (const x of [-0.065, 0.065]) rod([x - 0.014, 0.055, 0], [x + 0.014, 0.055, 0], 0.06, copper, 0.06, 8)
  for (const x of [-0.122, 0.122]) {
    oval(x, 0.055, 0, 0.044, 0.044, '#f0c06a', false, 10)
    hoop(x, 0.055, 0, 0.028, 0.028, 0.005, '#185a62', false, 8)
  }
  // Olive flask, braided leather holster and a hinged seed sampler.
  local = tent
  shape(
    -0.843,
    0,
    0.332,
    [
      [0, 0, 0, ink],
      [0.012, 0.085, 0.067, '#783622'],
      [0.056, 0.088, 0.07, copper],
      [0.067, 0.085, 0.069, gold],
      [0.071, 0.084, 0.069, '#6b7f22'],
      [0.18, 0.084, 0.069, '#9ea52f'],
      [0.207, 0.044, 0.044, '#d4c33b'],
      [0.219, 0.044, 0.044, gold],
      [0.224, 0.052, 0.052, ink],
      [0.251, 0.052, 0.052, '#535414'],
      [0.253, 0, 0, '#8e902a'],
    ],
    8,
  )
  peak(-0.843, 0.083, 0.405, 0.055)
  hoop(-0.844, 0.254, 0.332, 0.031, 0.026, 0.009, gold)
  cord([[-0.895, 0.21, 0.347], [-0.943, 0.163, 0.353], [-0.914, 0.084, 0.373]], 0.01, copper)
  block(0.423, 0.036, 0.319, 0.274, 0.067, 0.153, '#635022')
  block(0.423, 0.071, 0.319, 0.266, 0.009, 0.15, gold)
  block(0.423, 0.133, 0.247, 0.272, 0.142, 0.019, '#695825')
  block(0.423, 0.133, 0.26, 0.247, 0.116, 0.01, '#33281e')
  spark(0.423, 0.137, 0.268, 0.034, gold)
  for (let i = -1; i <= 1; i++) {
    const x = 0.423 + 0.082 * i
    oval(x, 0.078, 0.319, 0.038, 0.052, ink, true)
    jewel(x, 0.104, 0.319, 0.028, 0.05, ['#fa8a13', ivory, '#ff3b9b'][i + 1])
  }
  block(0.423, 0.048, 0.4, 0.062, 0.038, 0.012, gold)
  // Glowing electric-cyan crystal campfire on its three-footed brass emitter ringed by faceted charred hearth stones.
  local = frame(...tent(0.012, 0, 0.191), PI)
  for (let i = 0; i < 3; i++) {
    const t = (i * tau) / 3
    rod([0.12 * sin(t), 0.048, 0.12 * cos(t)], [0.173 * sin(t), 0.014, 0.173 * cos(t)], 0.02, gold, 0.025, 5)
  }
  // Ring of 9 faceted dark charred hearth stones catching bright electric-cyan & warm amber inner rim light.
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9 + 0.2,
      rx = 0.178 + (i % 2 ? 0.012 : -0.006),
      sx = rx * sin(a),
      sz = rx * cos(a)
    const sc = 0.034 + 0.009 * (i % 3),
      sh = 0.028 + 0.008 * ((i + 1) % 3)
    shape(
      sx,
      0.002,
      sz,
      [
        [0, 0, 0, '#171326'],
        [sh * 0.45, sc, sc * 0.85, '#2f273c'],
        [sh, sc * 0.72, sc * 0.62, i % 3 === 0 ? '#50b8c8' : '#5c4a58'],
        [sh * 1.22, 0, 0, i % 2 ? '#4de4f0' : '#a8704c'],
      ],
      5,
    )
  }
  shape(
    0,
    0,
    0,
    [
      [0.005, 0, 0, ink],
      [0.009, 0.154, 0.154, '#743824'],
      [0.046, 0.154, 0.154, '#cd691d'],
      [0.06, 0.148, 0.148, gold],
      [0.06, 0.123, 0.123, glint],
      [0.057, 0.116, 0.116, jade],
      [0.059, 0, 0, fire],
    ],
    16,
  )
  // Multi-spire electric-cyan crystal flame cluster: 7 faceted translucent aquamarine/white-hot spires + crisp glowing inner cores.
  for (const [x, z, h, q] of [
    [-0.068, 0.006, 0.218, -0.058],
    [0.064, 0.012, 0.198, 0.052],
    [0, -0.032, 0.308, 0.012],
    [0.018, 0.042, 0.152, -0.028],
    [-0.036, -0.042, 0.234, -0.025],
    [0.046, -0.036, 0.222, 0.038],
    [-0.014, 0.026, 0.176, 0.016],
  ]) {
    const a = [x * 0.34, 0.06, z],
      b = [x + q * 0.42, 0.065 + h * 0.48, z + 0.02],
      c = [x + q, 0.06 + h, z],
      d = [x * 0.58, 0.066 + h * 0.58, z - 0.038]
    batch = glass
    patch(a, b, c, d, '#fff', '#00d4ed', '#75ffff', '#008abf')
    tri(a, c, [x, 0.155, z + 0.042], fire, '#88ffff', '#03bfbf')
    batch = solid
    cord([a, b, c, d, a], 0.0028, fire, 3)
    jewel(x * 0.58, 0.118, z, 0.026, 0.056, '#28fffd', '#fff')
  }
  for (const [y, r] of [[0.09, 0.142], [0.165, 0.124]])
    hoop(0, y, 0, r, r, 0.0036, fire, true, 18)
  for (let i = 0; i < 10; i++)
    put(
      'box',
      ...local(0.105 * sin(i * 5.3), 0.225 + i * 0.024, 0.055 * cos(i * 3.7)),
      0.012,
      0.015,
      0.012,
      i % 3 === 0 ? '#fff39c' : fire,
      0,
      i * 0.5,
      0,
      true,
    )
  // Fuzzwick fluffy cream-wool explorer host turns toward the camp, holding tasting spoon & trail-treat tray.
  local = frame(28.95, FY, 38.4, PI + 1.07)
  const felt = '#ffe1af',
    hem = '#dca575',
    russet = '#ae3517'
  oval(0, 0.009, 0, 0.45, 0.37, '#38233a', true)
  shape(
    0,
    0,
    0,
    [
      [0.065, 0, 0, ink],
      [0.09, 0.414, 0.343, '#965938'],
      [0.15, 0.456, 0.369, ivory],
      [0.194, 0.442, 0.36, hem],
      [0.23, 0.461, 0.38, ivory],
      [0.69, 0.321, 0.279, hem],
      [0.89, 0.336, 0.324, felt],
      [1.175, 0.187, 0.17, ivory],
      [1.18, 0, 0, hem],
    ],
    18,
    0.083,
  )
  hoop(0, 0.155, 0, 0.458, 0.372, 0.012, jade, true, 18) // teal stitched hem piping
  for (const s of [-1, 1]) {
    bean(0.216 * s, 0.083, 0.129, 0.158, 0.082, 0.202, felt)
    rod([s * 0.231, 0.943, 0], [s * 0.418, 0.807, 0.196], 0.144, felt, 0.116, 8)
    rod([s * 0.418, 0.807, 0.196], [s * 0.342, 0.94, 0.355], 0.119, felt, 0.105, 8)
    rod([s * 0.367, 0.905, 0.329], [s * 0.342, 0.94, 0.355], 0.116, hem, 0.12, 8)
    hoop(s * 0.352, 0.925, 0.342, 0.112, 0.112, 0.009, jade, false, 10)
    bean(s * 0.337, 0.971, 0.385, 0.104, 0.112, 0.095, ivory)
    bean(s * 0.27, 0.991, 0.414, 0.058, 0.061, 0.049, felt)
  }
  // Embroidered stitched 3-leaf botanical apron, laced belt & gleaming copper ladle clasp.
  patch([-0.247, 0.307, 0.399], [0.248, 0.307, 0.399], [0.196, 0.685, 0.342], [-0.196, 0.685, 0.342], russet, copper, hem, gold)
  patch([-0.213, 0.335, 0.407], [0.222, 0.335, 0.407], [0.184, 0.681, 0.351], [-0.172, 0.681, 0.351], '#f1b85f', '#ffe3ad', felt, hem)
  stitch([-0.202, 0.356, 0.414], [0.207, 0.356, 0.414], 9, russet, 0.009)
  stitch([-0.176, 0.655, 0.364], [0.182, 0.655, 0.364], 8, gold, 0.007)
  for (const s of [-1, 1]) {
    stitch([0.2 * s, 0.36, 0.414], [0.171 * s, 0.65, 0.369], 7, copper, 0.006)
    tri([0, 0.453, 0.406], [0.114 * s, 0.559, 0.387], [0.04 * s, 0.538, 0.393], jade, '#8fba33', '#438029')
    tri([0, 0.495, 0.402], [0.082 * s, 0.595, 0.382], [0.025 * s, 0.572, 0.387], '#438029', '#b8de4e', jade)
  }
  tri([0, 0.535, 0.394], [-0.036, 0.618, 0.379], [0.036, 0.618, 0.379], jade, '#b8de4e', '#8fba33') // center crown leaf
  rod([0, 0.426, 0.41], [0.003, 0.605, 0.382], 0.009, jade)
  hoop(0, 0.698, 0, 0.369, 0.371, 0.039, russet, true, 16)
  hoop(0, 0.712, 0, 0.376, 0.383, 0.009, gold, true, 16)
  rod([-0.15, 0.691, 0.394], [-0.193, 0.461, 0.453], 0.02, copper)
  bean(-0.197, 0.476, 0.463, 0.074, 0.072, 0.033, copper)
  hoop(-0.197, 0.476, 0.487, 0.065, 0.066, 0.009, gold)
  spark(-0.176, 0.5, 0.501, 0.025, glint)
  // Stepped wool cheek fans folded over the shoulders + fluffy crown puffs; mint feelers clear of sign.
  bean(0, 1.347, 0, 0.405, 0.343, 0.325, felt, 12)
  for (let i = -2; i <= 2; i++)
    bean(i * 0.115, 1.59 - 0.018 * i * i, 0.16 - 0.02 * Math.abs(i), 0.095, 0.075, 0.085, i % 2 ? ivory : felt, 7)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = s * (0.314 + j * 0.053),
        y = 1.474 - j * 0.124,
        z = 0.018 + j * 0.025
      shape(
        x,
        y,
        z,
        [
          [-0.143, 0, 0, hem],
          [-0.081, 0.118, 0.148, jade, 0.036 * s],
          [-0.061, 0.128, 0.154, '#62b8a5', 0.043 * s],
          [0.016, 0.146, 0.146, ivory],
          [0.12, 0.068, 0.098, felt, -0.038 * s],
          [0.133, 0, 0, ivory, -0.038 * s],
        ],
        8,
      )
    }
    // The near feeler leans forward over the brow so the pantry name reads from the aisle.
    const tip = s < 0 ? [-0.204, 2.127, 0.158] : [0.461, 2.127, 0.011]
    cord(
      s < 0
        ? [[-0.184, 1.53, 0.138], [-0.234, 1.764, 0.165], [-0.238, 2.007, 0.16], tip]
        : [[0.186, 1.53, -0.031], [0.282, 1.776, -0.023], [0.435, 2.009, -0.01], tip],
      0.041,
      felt,
      7,
    )
    bean(...tip, 0.082, 0.088, 0.082, '#63ffcc')
    spark(tip[0] - 0.012, 2.152, tip[2] + 0.085, 0.03, '#f4ffe3')
  }
  bean(0, 1.321, 0.139, 0.357, 0.252, 0.21, ivory, 12)
  for (const s of [-1, 1]) {
    bean(s * 0.129, 1.395, 0.305, 0.079, 0.082, 0.044, '#d79859')
    bean(s * 0.12, 1.398, 0.329, 0.07, 0.076, 0.043, '#fff8e6')
    bean(s * 0.096, 1.384, 0.361, 0.059, 0.065, 0.044, ink)
    oval(s * 0.098 - 0.012, 1.412, 0.408, 0.015, 0.018, '#fff')
    oval(s * 0.098 + 0.015, 1.375, 0.405, 0.006, 0.007, '#aefcff')
    for (let i = 0; i < 3; i++) oval(s * (0.19 + 0.025 * i), 1.306, 0.327 - 0.01 * i, 0.011, 0.006, '#ed7e66')
  }
  jewel(0, 1.307, 0.396, 0.079, 0.081, '#ff9a0e')
  spark(-0.022, 1.328, 0.471, 0.024, ivory)
  cord([[-0.114, 1.255, 0.344], [-0.063, 1.213, 0.354], [0.05, 1.209, 0.354], [0.108, 1.241, 0.337]], 0.011, '#6a291d')
  rod([-0.465, 1.171, 0.404], [0.37, 1.258, 0.388], 0.014, '#76371e', 0.02, 7)
  spoon(0.426, 1.267, 0.391, 1.08)
  // Drawstring sack, brass toggles, tasting dish & little wooden tray of glowing trail treats.
  shape(
    0,
    1.713,
    0,
    [
      [-0.122, 0, 0, hem],
      [-0.069, 0.192, 0.151, hem],
      [0.026, 0.189, 0.157, felt],
      [0.186, 0.054, 0.062, hem],
      [0.249, 0.105, 0.084, ivory],
      [0.253, 0, 0, hem],
    ],
    12,
    0.23,
  )
  hoop(0, 1.883, 0, 0.087, 0.077, 0.016, russet, true)
  for (const s of [-1, 1]) {
    const end = [s * 0.079, 1.77 + 0.023 * s, 0.167]
    rod([0, 1.881, 0.079], end, 0.011, russet)
    jewel(...end, 0.027, 0.038, gold)
  }
  spoon(0.397, 1.054, 0.479, 1.03)
  // Little carved wooden tray of glowing ember-bean trail treats in the left mitten.
  shape(
    -0.31,
    1.028,
    0.475,
    [
      [0, 0, 0, '#5c2d17'],
      [0.01, 0.165, 0.125, '#8d4c24'],
      [0.032, 0.182, 0.138, '#c78446'],
      [0.036, 0.155, 0.115, '#6b3519'],
      [0.028, 0, 0, '#8d4c24'],
    ],
    10,
  )
  hoop(-0.31, 1.062, 0.475, 0.176, 0.134, 0.009, gold, true, 12)
  for (const [tx, tz, tc] of [
    [-0.07, 0.02, '#ff9a14'],
    [0.01, 0.045, '#ffe14a'],
    [0.075, 0.01, '#ff6624'],
    [-0.02, -0.038, '#ffbc2e'],
    [0.04, -0.04, '#ff8238'],
  ]) {
    jewel(-0.31 + tx, 1.092, 0.475 + tz, 0.033, 0.046, tc, glint)
  }
  // Overhanging living chandelier canopy (upper-left): gnarled boughs, emerald/jade leaves,
  // glowing peach/coral/amber teardrop fruit lanterns, star blossoms & glass dewdrops.
  local = frame(30.02, 15.53, 38.12, PI)
  const branch = [
    [-2.66, 1.86, -0.46],
    [-1.51, 1.37, -0.11],
    [-0.46, 0.98, 0.06],
    [0.018, 0.549, 0.014],
    [0.808, 0.83, 0.04],
    [1.37, 0.782, -0.08],
    [2.026, 0.923, -0.06],
    [2.69, 1.43, -0.52],
  ]
  for (let i = 1; i < branch.length; i++) {
    const a = branch[i - 1],
      b = branch[i]
    rod(a, b, 0.121 - 0.009 * i, '#762332', 0.112 - 0.009 * i, 7)
    rod(
      a.map((p, j) => p + [0, -0.061, 0.049][j]),
      b.map((p, j) => p + [0, -0.052, 0.042][j]),
      0.03,
      '#eb7222',
      0.025,
    )
  }
  // Secondary arching upper-left canopy bough framing the glowing lanterns & star blossoms.
  const subBranch = [[-1.51, 1.37, -0.11], [-0.88, 1.22, 0.28], [-0.18, 0.88, 0.34], [0.58, 1.05, 0.24], [1.32, 1.14, 0.14]]
  for (let i = 1; i < subBranch.length; i++) {
    rod(subBranch[i - 1], subBranch[i], 0.062 - 0.007 * i, '#8a2a36', 0.054 - 0.007 * i, 6)
    rod(
      subBranch[i - 1].map((p, j) => p + [0, -0.03, 0.025][j]),
      subBranch[i].map((p, j) => p + [0, -0.028, 0.022][j]),
      0.018,
      '#f2862e',
      0.015,
      4,
    )
  }
  // Three peel segments around a suspended faceted heart.
  const anchor = [0.018, 0.532, 0.014]
  rod(anchor, [0.018, 0.361, 0.014], 0.082, copper, 0.119, 9)
  hoop(0.018, 0.376, 0.014, 0.138, 0.123, 0.016, gold, true)
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3 - 0.28,
      pt = (r, y, t = 0) => [sin(a + t) * r, y, -cos(a + t) * r]
    for (const s of [-1, 1]) {
      const u = pt(0.469, 0.178),
        v = pt(0.671, -0.084),
        w = pt(0.714, -0.536)
      const p = pt(0.42, 0.113, 0.71 * s),
        q = pt(0.603, -0.127, 0.59 * s)
      tri([0, 0.39, 0], u, p, '#ffc754', '#ef4721', '#ff8256')
      patch(u, v, q, p, '#ff9a4a', '#ba220f', '#e64712', '#ff6545')
      tri(v, w, q, '#d34313', '#ffa21b', '#b71206')
      cord([[0, 0.394, 0], p, q, w], 0.01, '#ffc737')
      tri([0, 0.38, 0], p, [0, 0.233, 0], '#99212b', gold, '#b22c18')
    }
  }
  jewel(0.02, -0.063, 0.259, 0.225, 0.495, '#ffbf00', '#fffdb1')
  spark(-0.06, 0.044, 0.465, 0.072, '#fffbd9')
  for (const [j, x, y, z, r, pink] of [
    [2, -0.79, 0.13, 0.27, 0.198, 1],
    [4, 0.822, -0.061, 0.014, 0.258, 1],
    [4, 1.236, -0.099, 0.135, 0.118, 0],
    [5, 1.712, 0.238, 0.157, 0.102, 1],
    [6, 2.643, 0.115, 0.06, 0.252, 0],
    [6, 2.969, 0.426, 0.173, 0.122, 1],
    [7, 3.599, 0.038, -0.276, 0.228, 0],
    [7, 3.946, 0.012, -0.362, 0.108, 1],
    [7, 4.332, 0.694, -0.317, 0.158, 1],
    [3, -0.45, 0.36, 0.36, 0.132, 0],
    [5, 1.98, 0.18, 0.26, 0.144, 0],
  ]) {
    const stem = [x, y + 1.11 * r, z],
      joint = branch[j]
    cord([joint, [0.46 * x + 0.54 * joint[0], 0.4 * y + 0.6 * joint[1] + 0.062, z - 0.036], stem], 0.018, '#c0661e')
    shape(
      x,
      y,
      z,
      [
        [-1.34 * r, 0, 0, pink ? '#ffd5b8' : glint],
        [-0.414 * r, 0.8 * r, 0.8 * r, pink ? '#f92766' : '#ff8714'],
        [0.39 * r, r, r, pink ? '#ff6d94' : '#fc4531'],
        [0.89 * r, 0.631 * r, 0.631 * r, pink ? '#ab1953' : '#a92b12'],
        [1.1 * r, 0, 0, gold],
      ],
      8,
    )
    rod(stem, [x, y + 0.85 * r, z], 0.024, gold, 0.52 * r)
    hoop(x, y + 0.9 * r, z, 0.48 * r, 0.48 * r, 0.012, gold, true, 8)
    cord(
      [
        [x - 0.48 * r, y + 0.588 * r, z + 0.72 * r],
        [x - 0.49 * r, y + 0.182 * r, z + 0.81 * r],
        [x - 0.303 * r, y - 0.55 * r, z + 0.633 * r],
        [x, y - 1.34 * r, z],
      ],
      0.006,
      pink ? '#ffc8c8' : '#fff38a',
      3,
    )
  }
  // Glowing faceted coral/peach/cream star-blossoms tucked among the upper-left fruit lanterns.
  for (const [bx, by, bz, bs, c1, c2] of [
    [-0.95, 0.62, 0.36, 0.155, '#ff6e54', '#ffd79c'],
    [-0.38, 0.66, 0.4, 0.135, '#ff8c42', '#fff0b8'],
    [0.52, 0.48, 0.28, 0.14, '#ff5e8c', '#ffd4e0'],
    [1.48, 0.46, 0.22, 0.13, '#ff7f45', '#ffebb0'],
    [2.32, 0.62, 0.16, 0.135, '#ff6484', '#ffd8c2'],
  ]) {
    for (let p = 0; p < 5; p++) {
      const a = (p * tau) / 5 + 0.3,
        dx = cos(a) * bs,
        dy = sin(a) * bs
      const l = [-sin(a) * bs * 0.34, cos(a) * bs * 0.34]
      tri([bx, by, bz + 0.02], [bx + dx * 0.45 + l[0], by + dy * 0.45 + l[1], bz + 0.04], [bx + dx, by + dy, bz], c2, c1, '#fff2c4')
      tri([bx, by, bz + 0.02], [bx + dx, by + dy, bz], [bx + dx * 0.45 - l[0], by + dy * 0.45 - l[1], bz + 0.04], c2, '#fff2c4', c1)
    }
    jewel(bx, by, bz + 0.038, bs * 0.26, bs * 0.28, '#ffcf24', glint)
  }
  // Lush faceted emerald/jade overhanging leaves with golden-chartreuse veins & glass dewdrop crystals.
  for (let i = 0; i < 19; i++) {
    const a = i < 13 ? branch[2 + Math.floor(i / 3)] : subBranch[(i - 13) % subBranch.length],
      s = i % 2 ? 1 : -1,
      l = 0.58 + 0.48 * randomAt(i)
    const tip = [a[0] + s * l, a[1] - 0.22 - 0.44 * randomAt(i + 8), a[2] + 0.24 + 0.34 * randomAt(i + 22)],
      m = mixPoints(a, tip, 0.49)
    m[2] += 0.158
    for (const f of [-1, 1]) {
      const p = [m[0] + s * 0.11 * f, m[1] + 0.225 * f, m[2] - 0.14]
      tri(a, m, p, '#12333e', f > 0 ? '#6eb544' : '#157a62', '#175e4c')
      tri(m, p, tip, f > 0 ? '#87bd42' : '#28856a', '#0a3d3d', f > 0 ? '#b5d442' : '#18a498')
    }
    cord([a, m, tip], 0.01, '#e6cf4c', 3)
    if (i % 3 === 0) {
      batch = glass
      jewel(tip[0], tip[1] - 0.046, tip[2], 0.028, 0.062, '#85f5f2', '#ffffff')
      batch = solid
      spark(tip[0], tip[1] - 0.042, tip[2] + 0.026, 0.022, '#fffde0')
    }
  }
  // Giant sunlit alien marigold / sunburst flower crown framing upper-right (y >= 14.85 m, leaving art-garden.mjs lower base untouched).
  local = frame(24.3, 15.72, 37.98, PI - 0.52)
  // Ribbed emerald calyx collar & curved upper stalk ribs meeting the Stem & Soil stalk cleanly.
  shape(
    0,
    -0.34,
    -0.16,
    [
      [0, 0, 0, '#175c34'],
      [0.16, 0.11, 0.11, '#2d8742'],
      [0.32, 0.23, 0.22, '#53ab46'],
      [0.4, 0.18, 0.18, '#85c94c'],
      [0.44, 0, 0, '#2d8742'],
    ],
    8,
    0.18,
  )
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5 + 0.2
    tri(
      [0, -0.06, -0.08],
      [0.24 * cos(a), -0.16 + 0.24 * sin(a), 0.02],
      [0.36 * cos(a + 0.3), -0.12 + 0.36 * sin(a + 0.3), 0.06],
      '#1b6639',
      '#4ea845',
      '#a6d94c',
    )
  }
  // Two staggered rings of radiant faceted saffron/tangerine/lemon sunburst petals with glowing gold central veins.
  for (let ring = 0; ring < 2; ring++) {
    const nPet = ring ? 9 : 12,
      r0 = ring ? 0.12 : 0.18,
      L = ring ? 0.62 : 0.96,
      W = ring ? 0.17 : 0.23,
      zOff = ring ? 0.12 : 0.04
    for (let k = 0; k < nPet; k++) {
      const a = (k * tau) / nPet + (ring ? 0.22 : 0.04),
        ca = cos(a),
        sa = sin(a),
        px = -sa,
        py = ca
      const root = [r0 * ca, r0 * sa, zOff],
        mid = [(r0 + L * 0.52) * ca, (r0 + L * 0.52) * sa, zOff + 0.1]
      const tip = [(r0 + L) * ca, (r0 + L) * sa, zOff - 0.04]
      const eL = [mid[0] + px * W, mid[1] + py * W, zOff + 0.02],
        eR = [mid[0] - px * W, mid[1] - py * W, zOff + 0.02]
      const cBase = ring ? '#ff8c12' : '#e8650c',
        cMid = ring ? '#ffd129' : '#ffa61c',
        cTip = ring ? '#fff48c' : '#ffe44d'
      tri(root, eL, mid, cBase, cMid, cTip)
      tri(root, mid, eR, cBase, cTip, cMid)
      tri(mid, eL, tip, cTip, cMid, '#fff9b8')
      tri(mid, tip, eR, cTip, '#fff9b8', cMid)
      cord([root, mid, tip], 0.014, '#fff288', 3)
    }
  }
  shape(
    0,
    0,
    0.12,
    [
      [0, 0, 0, '#3b1a14'],
      [0.05, 0.18, 0.18, '#632919'],
      [0.12, 0.14, 0.14, '#d66d14'],
      [0.16, 0.09, 0.09, '#ffcf29'],
      [0.19, 0, 0, glint],
    ],
    10,
  )
  // ---- camp pantry table: 2.6 m long, wood top, dark body, back board on two posts
  const A = PI,
    T0 = frame(30.6, FY, 38.4, A),
    TB = (k, u, v, w, rx, ry, rz, c, lit = false) => put(k, ...T0(u, v, w), rx, ry, rz, c, 0, A, 0, lit)
  TB('box', 0, 0.4, 0, 2.5, 0.8, 0.8, '#3b2a33')
  TB('box', 0, 0.83, 0, 2.6, 0.06, 0.9, WOOD)
  // Two-faced board: the plate material is double sided, so the single plane showed mirrored text to anyone south of the table
  // (the official High Orchard view stands south of it). Each face is its own plane, 3 cm apart, turned to read from its own side.
  const board = (key, dw, yaw) =>
    plate(
      key,
      1024,
      300,
      (a, w, h) => {
        a.fillStyle = '#1d1a1a'
        a.fillRect(0, 0, w, h)
        a.strokeStyle = '#e5472b'
        a.lineWidth = 10
        a.strokeRect(14, 14, w - 28, h - 28)
        a.strokeStyle = GOLD
        a.lineWidth = 4
        a.strokeRect(30, 30, w - 60, h - 60)
        a.fillStyle = '#f4e9cc'
        a.textAlign = 'center'
        a.textBaseline = 'middle'
        a.font = 'bold 140px Georgia, serif'
        a.letterSpacing = '4px'
        a.fillText('FUZZWICK', w / 2, 112, 880)
        a.fillStyle = '#c9c4b4'
        a.font = 'bold 60px Georgia, serif'
        a.letterSpacing = '22px'
        a.fillText('PROVISIONS', w / 2 + 8, 208, 760)
      },
      ...T0(-0.217, 1.94, dw),
      1.94,
      0.56,
      yaw,
    )
  board('fuzzwick-board', -0.38, A) // north face, reads from the camp row and the atrium
  board('fuzzwick-board-back', -0.41, A + PI) // south face, reads from the threshold and the official High Orchard view
  put('box', ...T0(-0.217, 1.94, -0.395), 1.96, 0.58, 0.02, '#1d1a1a', 0, A, 0) // thin dark core between the faces
  for (const u of [-0.917, 0.917]) beam(T0(u - 0.217, 0.83, -0.38), T0(u - 0.217, 1.68, -0.38), 0.025, '#3b2a33')
  // Pantry counter fascia trim, brass rivets, glowing faceted trail jars, Swirlcrumb baskets,
  // clipped-on star-recessed cast-iron skillet (zero Earth fauna), miniature brass trail lantern & packs.
  local = T0
  block(0, 0.743, 0.409, 2.51, 0.042, 0.028, gold)
  block(0, 0.802, 0.462, 2.62, 0.022, 0.024, '#8f542a')
  for (let r = -4; r <= 4; r++) bean(r * 0.29, 0.743, 0.428, 0.014, 0.014, 0.012, gold, 5)
  // Lower open counter ledge holding stacked brass trail tins.
  block(0.55, 0.42, 0.38, 1.15, 0.035, 0.18, '#6c3c22')
  for (let k = 0; k < 4; k++) {
    const tx = 0.18 + k * 0.24
    shape(
      tx,
      0.44,
      0.38,
      [
        [0, 0, 0, ink],
        [0.01, 0.075, 0.075, k % 2 ? jade : copper],
        [0.13, 0.075, 0.075, k % 2 ? '#44a38f' : '#e0803a'],
        [0.15, 0.08, 0.08, gold],
        [0.155, 0, 0, ink],
      ],
      8,
    )
  }
  // Helper for faceted glass-and-brass glowing trail bean jars.
  function beanJar(x, z, c1, c2) {
    shape(
      x,
      0,
      z,
      [
        [0.865, 0, 0, ink],
        [0.878, 0.128, 0.128, copper],
        [1.106, 0.126, 0.126, '#703340'],
        [1.139, 0.104, 0.104, '#ffa053'],
        [1.144, 0, 0, ink],
      ],
      8,
    )
    for (let j = 0; j < 13; j++) {
      const a = 2.4 * j
      jewel(x + 0.118 * sin(a), 0.919 + 0.066 * (j % 3), z + 0.118 * cos(a), 0.039, 0.055, c1, c2)
    }
    batch = glass
    shape(x, 0, z, [[0.88, 0.134, 0.134, '#fff4d9'], [1.1, 0.134, 0.134, '#ffd8a8'], [1.13, 0.106, 0.106, '#ffffff']], 8)
    batch = solid
    TB('post', x, 1.167, z, 0.13, 0.068, 0.13, IRON)
    hoop(x, 1.137, z, 0.13, 0.13, 0.011, '#fa3d21', true)
    rod([x - 0.071, 0.908, z + 0.128], [x - 0.071, 1.121, z + 0.128], 0.006, ivory)
  }
  // Camera-visible west half directly beneath FUZZWICK PROVISIONS: 3 glowing trail jars + Swirlcrumb basket.
  const jarCols = [['#fc2c14', '#ffb72a'], ['#f6820c', glint], ['#c534ec', '#ffa5fa']]
  for (let i = 0; i < 3; i++) beanJar(0.24 + i * 0.3, 0.04, jarCols[i][0], jarCols[i][1])
  // Atrium-side matching trail jars & packs so both camera angles read richly stocked.
  for (let i = 0; i < 2; i++) beanJar(-0.34 + i * 0.28, 0.079, jarCols[i][0], jarCols[i][1])
  sign('Emberbean', ...T0(0.54, 0.743, 0.452), 0.49, 0.091, '#381d20', A, AMB)
  // Helper for woven wicker basket of lilac Swirlcrumb spiral buns in paper collars.
  function bunBasket(bx, bz) {
    shape(
      bx,
      0.867,
      bz,
      [[0, 0, 0, copper], [0.008, 0.205, 0.17, '#8a341f'], [0.148, 0.275, 0.225, '#d88432'], [0.154, 0, 0, '#482032']],
      10,
    )
    for (let i = 0; i < 3; i++) hoop(bx, 0.902 + i * 0.05, bz, 0.222 + i * 0.026, 0.186 + i * 0.02, 0.007, '#ffbe6a', true)
    for (let i = 0; i < 3; i++) {
      const x = bx + (i - 1) * 0.132,
        y = 1.062 + (i % 2) * 0.038,
        z = bz + 0.055 - (i % 2) * 0.12
      shape(x, y - 0.065, z, [[0, 0, 0, ivory], [0.055, 0.118, 0.098, '#f5e4c4'], [0.062, 0, 0, ivory]], 8, 0.12) // scalloped paper collar
      bean(x, y, z, 0.106, 0.076, 0.086, '#c079ed')
      cord(
        Array.from({length: 15}, (_, j) => [x + 0.0046 * j * sin(j), y + 0.0028 * j * cos(j), z + 0.076 - 0.0014 * j]),
        0.007,
        '#ffdcfd',
        3,
      )
    }
  }
  bunBasket(0.56, 0.29) // foreground camera-visible basket under FUZZWICK PROVISIONS
  bunBasket(-0.845, 0.158)
  sign('Swirlcrumb', ...T0(-0.845, 0.743, 0.452), 0.46, 0.091, '#381d20', A, '#e2beff')
  for (const [x, c] of [[-1.033, jade], [-0.627, '#b34021']]) {
    block(x, 1.136, -0.229, 0.358, 0.511, 0.244, c)
    block(x, 1.062, -0.094, 0.301, 0.278, 0.092, '#8e4927')
    rod([x - 0.187, 1.371, -0.097], [x + 0.187, 1.371, -0.097], 0.087, c, 0.087, 9)
    for (const s of [-1, 1]) {
      block(x + 0.119 * s, 1.218, 0.001, 0.029, 0.424, 0.024, '#632720')
      block(x + 0.119 * s, 1.254, 0.019, 0.061, 0.045, 0.015, gold)
    }
    peak(x, 1.014, -0.035, 0.085)
  }
  // Clipped-on cast-iron trail skillet with star-shaped glowing ember-cake recesses (replaces Earth-fauna skillet nap; zero animals).
  TB('post', 1.02, 0.885, 0.18, 0.24, 0.045, 0.24, IRON)
  shape(
    1.02,
    0.868,
    0.18,
    [[0, 0, 0, ink], [0.015, 0.245, 0.245, IRON], [0.052, 0.26, 0.26, '#3a3b45'], [0.058, 0.23, 0.23, ink], [0.042, 0, 0, '#272730']],
    12,
  )
  hoop(1.02, 0.924, 0.18, 0.248, 0.248, 0.011, '#5e6170', true, 12)
  rod([1.22, 0.915, 0.18], [1.42, 0.955, 0.18], 0.022, IRON, 0.016, 6)
  hoop(1.43, 0.958, 0.18, 0.026, 0.026, 0.008, gold, true, 8)
  for (let s = 0; s < 4; s++) {
    const a = (s * PI) / 2 + 0.4,
      sx = 1.02 + 0.095 * cos(a),
      sz = 0.18 + 0.095 * sin(a)
    oval(sx, 0.916, sz, 0.052, 0.052, '#4a2216', true, 8)
    jewel(sx, 0.936, sz, 0.036, 0.032, s % 2 ? '#ff9d14' : '#ffd238', glint)
  }
  // Miniature brass trail lantern glowing warmly on the front counter edge beside the basket & star skillet.
  shape(
    0.84,
    0.868,
    0.33,
    [
      [0, 0, 0, ink],
      [0.015, 0.082, 0.082, copper],
      [0.052, 0.075, 0.075, gold],
      [0.06, 0.058, 0.058, '#fff0a6'],
      [0.185, 0.058, 0.058, '#ffbe36'],
      [0.205, 0.088, 0.088, copper],
      [0.255, 0.042, 0.042, gold],
      [0.272, 0, 0, glint],
    ],
    8,
  )
  for (let k = 0; k < 4; k++) {
    const a = (k * PI) / 2 + 0.3
    rod([0.84 + 0.068 * cos(a), 0.92, 0.33 + 0.068 * sin(a)], [0.84 + 0.068 * cos(a), 1.06, 0.33 + 0.068 * sin(a)], 0.007, gold, 0.007, 4)
  }
  hoop(0.84, 1.155, 0.33, 0.048, 0.042, 0.007, gold, false, 10)
  // Warm wood 2-tier display shelf tucked behind Fuzzwick against the A1 wine wall (x 29.55..31.15, z 35.42),
  // framing the Turning Tree cleanly with 3 illuminated glass cloche seed domes & strapped trail packs.
  local = frame(30.35, FY, 35.42, PI)
  for (const sx of [-0.78, 0.78]) rod([sx, 0, -0.18], [sx, 2.18, -0.18], 0.035, '#754325', 0.035, 6)
  for (const sx of [-0.78, 0.78]) rod([sx, 0, 0.18], [sx, 2.18, 0.18], 0.032, '#8f542d', 0.032, 6)
  for (const sy of [1.34, 2.04]) {
    patch([-0.8, sy, -0.2], [0.8, sy, -0.2], [0.8, sy, 0.2], [-0.8, sy, 0.2], '#804a29', '#804a29', '#d99a56', '#c48241')
    patch([-0.8, sy - 0.045, 0.2], [0.8, sy - 0.045, 0.2], [0.8, sy, 0.2], [-0.8, sy, 0.2], '#5c311b', '#5c311b', '#b8753c', '#9d5d2b')
    rod([-0.8, sy + 0.004, 0.206], [0.8, sy + 0.004, 0.206], 0.01, gold, 0.01, 5)
  }
  // Top shelf (y = 14.12): 3 illuminated glass cloche seed domes with glowing golden-emerald sprouts.
  for (let c = -1; c <= 1; c++) {
    const cx = c * 0.48
    shape(
      cx,
      2.045,
      0,
      [
        [0, 0, 0, ink],
        [0.015, 0.155, 0.155, copper],
        [0.045, 0.162, 0.162, gold],
        [0.052, 0.135, 0.135, '#3d2b1c'],
        [0.055, 0, 0, '#5e4326'],
      ],
      10,
    )
    // Miniature glowing golden-emerald sprout inside each cloche.
    rod([cx, 2.095, 0], [cx, 2.24, 0], 0.012, '#82cf42', 0.009, 5)
    for (const s of [-1, 1]) tri([cx, 2.165, 0], [cx + s * 0.085, 2.245, 0.02], [cx + s * 0.035, 2.28, 0], '#459c42', '#c4f056', '#ffe66b')
    jewel(cx, 2.275, 0, 0.028, 0.042, '#ffdf42', glint)
    for (let p = 0; p < 3; p++) jewel(cx + (p - 1) * 0.055, 2.13 + 0.035 * (p % 2), 0.04, 0.014, 0.018, '#ffea66', '#ffffff')
    batch = glass
    shape(
      cx,
      2.09,
      0,
      [
        [0, 0.142, 0.142, '#b8f2ff'],
        [0.18, 0.14, 0.14, '#fff4d1'],
        [0.27, 0.105, 0.105, '#ffffff'],
        [0.315, 0.045, 0.045, '#ffe8b0'],
        [0.33, 0, 0, '#ffffff'],
      ],
      10,
    )
    batch = solid
    bean(cx, 2.425, 0, 0.024, 0.024, 0.024, gold, 6) // brass dome finial knob
  }
  // Lower shelf (y = 13.42): 2 strapped explorer backpacks + stacked trail tins & miniature lantern.
  for (const [px, pc, ac] of [[-0.38, jade, '#9e522c'], [0.16, '#8c3e24', '#572a1c']]) {
    patch([px - 0.19, 1.35, 0.13], [px + 0.19, 1.35, 0.13], [px + 0.19, 1.82, 0.13], [px - 0.19, 1.82, 0.13], pc, pc, '#58b8a6', pc)
    patch(
      [px - 0.19, 1.35, -0.12],
      [px - 0.19, 1.35, 0.13],
      [px - 0.19, 1.82, 0.13],
      [px - 0.19, 1.82, -0.12],
      '#134d4d',
      pc,
      pc,
      '#134d4d',
    )
    patch(
      [px + 0.19, 1.35, -0.12],
      [px + 0.19, 1.35, 0.13],
      [px + 0.19, 1.82, 0.13],
      [px + 0.19, 1.82, -0.12],
      '#134d4d',
      pc,
      pc,
      '#134d4d',
    )
    rod([px - 0.18, 1.85, 0.02], [px + 0.18, 1.85, 0.02], 0.065, ac, 0.065, 8)
    for (const s of [-1, 1]) {
      patch(
        [px + s * 0.1 - 0.018, 1.42, 0.14],
        [px + s * 0.1 + 0.018, 1.42, 0.14],
        [px + s * 0.1 + 0.018, 1.84, 0.14],
        [px + s * 0.1 - 0.018, 1.84, 0.14],
        ac,
      )
      bean(px + s * 0.1, 1.62, 0.148, 0.026, 0.022, 0.012, gold, 5)
    }
    peak(px, 1.44, 0.142, 0.068)
  }
  shape(
    0.58,
    1.345,
    0.02,
    [[0, 0, 0, ink], [0.015, 0.095, 0.095, copper], [0.18, 0.095, 0.095, gold], [0.2, 0.082, 0.082, '#fff2a6'], [0.22, 0, 0, copper]],
    8,
  )
  // Back wine-wall sweeping copper orchard trellises & cyan cove accent (z = 35.06, x = 26.15..32.15),
  // deepening the rich mulberry backdrop so the Stillgrove Turning Tree silhouette pops cleanly.
  local = frame(29.15, FY, 35.06, PI)
  for (let b = 0; b < 3; b++) {
    const bx = -2.0 + b * 2.0
    // Inset dark mulberry recessed bay panel + warm copper arch ribs & diamond finial.
    patch(
      [bx - 0.88, 0.95, -0.01],
      [bx + 0.88, 0.95, -0.01],
      [bx + 0.88, 3.45, -0.01],
      [bx - 0.88, 3.45, -0.01],
      '#33102b',
      '#33102b',
      '#4a153a',
      '#4a153a',
    )
    for (const sx of [-0.92, 0.92]) rod([bx + sx, 0.95, 0.02], [bx + sx, 2.85, 0.02], 0.032, copper, 0.032, 6)
    const archPts = Array.from({length: 13}, (_, k) => {
      const t = (PI * k) / 12
      return [bx - 0.92 * cos(t), 2.78 + 0.68 * sin(t), 0.025]
    })
    cord(archPts, 0.034, copper, 6)
    cord(
      archPts.map(([u, v, w]) => [u, v - 0.05, w + 0.012]),
      0.012,
      gold,
      4,
    )
    jewel(bx, 3.48, 0.035, 0.045, 0.065, gold, glint)
  }
  rod([-3.0, 3.82, 0.04], [3.0, 3.82, 0.04], 0.036, copper, 0.036, 6)
  rod([-3.0, 3.92, 0.045], [3.0, 3.92, 0.045], 0.026, '#62ffff', 0.026, 6) // glowing cyan cove line along upper wine wall
  // Grounded foreground lower-left faceted emerald spear leaves & coral-pink alien blossom
  // (rising cleanly from the Rootlight/spiral planter bed, strictly left of Stillgrove plaque & below Fuzzwick's face).
  local = frame(27.45, 12.88, 39.94, PI)
  for (const [lx, lz, ang, len, tilt, cA, cB] of [
    [-0.3, 0.04, -0.25, 0.56, 0.12, '#145c46', '#62b548'],
    [-0.12, 0.01, -0.05, 0.52, 0.08, '#196e52', '#86c94b'],
    [0.08, 0.02, 0.18, 0.48, 0.1, '#124e42', '#4ba85a'],
    [0.24, 0.0, 0.36, 0.42, 0.12, '#1a694c', '#7ec447'],
    [-0.42, 0.06, -0.42, 0.5, 0.14, '#0f473c', '#3f9c58'],
  ]) {
    const dx = sin(ang) * len,
      dy = cos(ang) * len,
      dz = -tilt * len
    const mid = [lx + dx * 0.52, dy * 0.56, lz + dz * 0.5 + 0.04],
      tip = [lx + dx, dy, lz + dz]
    const wx = cos(ang) * 0.075,
      wy = -sin(ang) * 0.045
    tri([lx, 0, lz], [mid[0] - wx, mid[1] - wy, mid[2] - 0.02], mid, cA, '#0d3b32', cB)
    tri([lx, 0, lz], mid, [mid[0] + wx, mid[1] + wy, mid[2] - 0.02], cA, cB, '#1a7859')
    tri(mid, [mid[0] - wx, mid[1] - wy, mid[2] - 0.02], tip, cB, '#0d3b32', '#b8e05a')
    tri(mid, tip, [mid[0] + wx, mid[1] + wy, mid[2] - 0.02], cB, '#b8e05a', '#298f66')
    cord([[lx, 0, lz], mid, tip], 0.007, '#d4e663', 3)
  }
  // Single delicate 5-petal coral-pink alien flower with glowing golden core at lower-left foreground.
  rod([0.2, 0, 0.04], [0.23, 0.34, 0.05], 0.01, '#3c8c42', 0.008, 5)
  for (let p = 0; p < 5; p++) {
    const a = (p * tau) / 5 + 0.2,
      fx = 0.23,
      fy = 0.36,
      fz = 0.05
    const dx = cos(a) * 0.095,
      dy = sin(a) * 0.095,
      px = -sin(a) * 0.032,
      py = cos(a) * 0.032
    tri(
      [fx, fy, fz],
      [fx + dx * 0.48 + px, fy + dy * 0.48 + py, fz + 0.015],
      [fx + dx, fy + dy, fz - 0.01],
      '#ff8fb8',
      '#ff4d88',
      '#ffd4e6',
    )
    tri(
      [fx, fy, fz],
      [fx + dx, fy + dy, fz - 0.01],
      [fx + dx * 0.48 - px, fy + dy * 0.48 - py, fz + 0.015],
      '#ff8fb8',
      '#ffd4e6',
      '#ff4d88',
    )
  }
  jewel(0.23, 0.36, 0.065, 0.024, 0.026, '#ffcf24', glint)
  for (const [vertices, tints] of [solid, glass]) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
    const translucent = vertices === glass[0]
    const mesh = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        transparent: translucent,
        opacity: translucent ? 0.6 : 1,
        depthWrite: !translucent,
      }),
    )
    mesh.name = translucent ? 'Fuzzwick · projector' : 'Fuzzwick · pantry, expedition and lanterns'
    ctx.groups[GN].add(mesh)
  }
}
