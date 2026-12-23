// The parcel dispatch machine at Star Post: the orrery, the pneumatic tubes and their mail.
import {cos, sin, ctx} from '../../core/scene-context.mjs'
import {turn, GOLD, TAU, PLUM, amber, shine, bronze, PI, CREAM, face, deep, giftBox, W, teal, compass, wings} from './star-post-shapes.mjs'
import {randomAt} from '../../core/random.mjs'
import * as T from 'three'

// The departure clock is recessed below the 4.42 m ceiling rails. Three
// eccentric brass tracks hung from one socket, with a different camber each.
function orrery(b) {
  const X = -26.65,
    Z = 7.21
  const hub = (y, x, z) => [X + x, y, Z + z]
  const arc = (a, r, y) => hub(y, 3.56 * r * cos(a), 2.17 * r * sin(a))
  const cobalt = '#292361',
    cream = '#fff8d4'
  const brass = (x, z, y, h, r = 0.023) =>
    turn(
      b,
      (t, u, v) => [x + u, t, z + v],
      [[y, r], [h, r, GOLD]],
      5,
    )
  const jewel = (x, y, z, r, c, h = r) =>
    turn(
      b,
      (t, u, v) => [x + u, y + t, z + v],
      [[-h, 0], [-0.42 * h, 0.88 * r, c], [0.23 * h, r, c], [h, 0, cream]],
      7,
    )
  for (let j = 0; j < 64; j++) {
    const a = (j * TAU) / 64,
      e = ((j + 1) * TAU) / 64,
      P = (t, r, y = 4.327) => arc(t, r, y)
    b.tri(hub(4.3, 0, 0), P(a, 1), P(e, 1), ['#433889', cobalt, '#3b3779', '#201b4b'][j % 4], 1.68, 0.42, 0.7)
    b.quad(P(a, 1), P(e, 1), P(e, 1, 4.51), P(a, 1, 4.51), PLUM, 0.52, 0.58, 1.25, 1.2)
    if (j % 2 === 0) {
      const c = a + 0.041
      b.quad(P(a, 1, 4.29), P(c, 1, 4.29), P(c, 1.047, 4.29), P(a, 1.047, 4.29), amber, 0.54, 0.86, 1.22, 1.13)
      b.quad(P(a, 1.047, 4.29), P(c, 1.047, 4.29), P(c, 1.047, 4.419), P(a, 1.047, 4.419), GOLD, 0.59, 0.67, 1.44, 1.12)
    }
    const star = i => arc((i * TAU) / 64, 0.49 + 0.34 * randomAt(i), 4.298)
    const [x, y, z] = star(j),
      r = j % 3 ? 0.029 : 0.05
    for (const s of [-1, 1]) b.tri([x, y, z + s * r], [x - r * 0.63, y, z], [x + r * 0.63, y, z], j % 3 ? shine : cream, 1, 0.8, 1.44)
    if (j % 5) {
      const [u, v, w] = star(j - 1)
      b.quad([x, y, z], [x + 0.009, y, z + 0.009], [u + 0.009, v, w + 0.009], [u, v, w], amber)
    }
  }
  const rail = (i, a) =>
    arc(a, [1, 0.89, 0.64, 0.42][i], [4.291, 3.99 + 0.11 * cos(a), 3.88 - 0.19 * cos(a + 0.35), 4.08 + 0.17 * sin(a)][i])
  for (let i = 0; i < 4; i++) {
    const n = [64, 56, 48, 32][i],
      w = i ? 0.026 : 0.048,
      h = i ? 0.033 : 0.067
    for (let j = 0; j < n; j++) {
      const edge = (k, d, t) => {
        const [x, y, z] = rail(i, (k * TAU) / n)
        return [x + (x - X) * d * w, y + t * h, z + (z - Z) * d * w]
      }
      const l = 0.81 + 0.33 * cos(j * 1.9)
      for (const s of [-1, 1]) {
        b.quad(edge(j, s, -1), edge(j + 1, s, -1), edge(j + 1, s, 1), edge(j, s, 1), s > 0 ? amber : GOLD, l * 0.53, 0.81, 1.3, l * 1.2)
        b.quad(edge(j, -1, s), edge(j + 1, -1, s), edge(j + 1, 1, s), edge(j, 1, s), s < 0 ? shine : bronze, l * 0.55, l, 0.86, 1.5)
      }
      if (i && j % 8 === 1) {
        const [x, y, z] = rail(i, (j * TAU) / n)
        brass(x, z, y, 4.324)
        jewel(x, y - 0.028, z, 0.084, cream)
      }
    }
  }
  // Sun, meridian sockets and chased rays. The tips are set in the plane
  // of the dial while the centre drops below the tracks for a clear profile.
  brass(X, Z, 3.71, 4.39, 0.134)
  const ray = (a, r, h) => hub(h, r * cos(a), r * sin(a))
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6,
      T = ray(a, j % 3 ? 0.62 : 1.02, 3.835)
    for (const s of [-1, 1]) {
      const p = ray(a + s * 0.34, 0.365, 3.8)
      b.tri(T, p, ray(a, 0.21, 3.57), s < 0 ? amber : GOLD, 1.34, 0.68, 1.42)
      b.tri(T, p, ray(a, 0.18, 4), s < 0 ? shine : amber)
    }
  }
  turn(
    b,
    hub,
    [[3.352, 0], [3.415, 0.217, cream], [3.56, 0.35, '#fff377'], [3.756, 0.394, GOLD], [3.949, 0.336, '#ff9d0c'], [4.1, 0, amber]],
    12,
  )
  // Three satellites ride separate drop pins.
  const planet = (i, a, r, c, shade, h) => {
    const [x, y, z] = rail(i, a)
    brass(x, z, h, y, 0.039)
    const P = (t, u, v) => [x + u, h + t, z + v]
    turn(b, P, [[-r, 0], [-0.76 * r, 0.69 * r, shade], [-0.25 * r, r, c], [0.2 * r, r, c], [r * 0.78, 0.7 * r, shade], [r, 0, c]], 10)
    return P
  }
  const sea = planet(2, 3.86, 0.353, '#0bcaca', '#125f89', 3.618)
  turn(
    b,
    (y, x, z) => sea(y - x * 0.19 + z * 0.14, x, z),
    [[0, 0.42], [0, 0.48, '#ffe2a7'], [0, 0.583, '#ff9355'], [-0.017, 0.59, CREAM]],
    28,
  )
  const moon = planet(3, 4.25, 0.213, '#ff4d78', '#a52261', 3.74)
  for (const t of [-0.095, 0, 0.095])
    turn(
      b,
      (v, u, w) => moon(v + w * 0.18, u, w),
      [[t, 0.224], [t + 0.02, 0.222, '#ff9a8b']],
      10,
    )
  const comet = planet(1, 3.36, 0.121, '#caff44', '#39ca88', 3.71)
  for (let j = -1; j <= 1; j++)
    b.tri(
      comet(j * 0.065, -0.02, -0.045),
      comet(0.087 + j * 0.068, -0.072, 0),
      comet(0.248 + j * 0.17, -0.55, 0.17 + j * 0.077),
      j ? GOLD : '#dcff88',
      1,
      1.4,
      0.5,
    )
  // A foil courier on the south rim. Bow-tied mail rests on the upper wing.
  const [sx, sy, sz] = rail(1, 4.91)
  brass(sx, sz, 3.57, sy, 0.043)
  const F = face(sx, 3.649, sz, -2.51)
  turn(
    b,
    (t, u, v) => F(t, u, v),
    [
      [-0.571, 0],
      [-0.407, 0.13, shine],
      [-0.271, 0.19, '#22e8f6'],
      [-0.24, 0.2, GOLD],
      [0.102, 0.152, deep],
      [0.13, 0.164, GOLD],
      [0.38, 0.069, amber],
      [0.49, 0.096, bronze],
      [0.51, 0, '#ff7595'],
    ],
    9,
  )
  for (const s of [-1, 1]) {
    b.tri(F(-0.141, 0, s * 0.17), F(0.436, 0.077, s * 0.464), F(0.253, -0.037, s * 0.058), GOLD, 1.36, 0.84, 0.49)
    b.tri(F(0.157, 0.03, s * 0.085), F(0.434, 0.244, s * 0.131), F(0.391, 0, s * 0.04), '#fb4f6a')
    b.tri(F(0.45, 0.014, s * 0.06), F(0.49, -0.034, s * 0.04), F(0.978, 0.046, 0.017), s < 0 ? shine : '#ff95dd')
  }
  giftBox(b, (u, v, t) => F(0.131 + u, 0.252 + v, t), 0.274, 0.185, 0.209, '#fa208d')
}

export function dispatch(b, glass) {
  orrery(b)
  const {box, beam, put, sign} = ctx
  // Keep the openings between the long ceiling luminaires.
  for (let i = 0; i < 9; i++) {
    const x = -34 + i * 3
    for (const s of [-1, 1]) box(x + s * 0.14, 4.493, 6.25, 0.08, 0.14, 8.67, '#8d4532')
    box(x + 0.85, 4.536, 6.24, 0.14, 0.128, 12.18, '#994939')
  }
  for (const z of [1.72, 10.77]) box(-21.3, 4.52, z, 28.25, 0.16, 0.19, '#9a4837')
  // The horizontal sorting drum hangs on a stepped socket. The shallow return
  // along the underside lets the ratchet teeth stand out at a guest's eye level.
  const X = -19.72,
    Z = 7.62,
    yaw = W - 0.39
  const hub = (y, x, z) => [X + x, y, Z + z]
  turn(
    b,
    hub,
    [
      [4.61, 1.22],
      [4.41, 1.28, bronze],
      [4.34, 1.52, amber],
      [4.25, 1.57, shine],
      [4.03, 1.57, teal],
      [3.97, 1.53, '#1b98a2'],
      [3.96, 1.29, deep],
      [3.92, 1.26, PLUM],
      [3.88, 1.22, amber],
      [3.88, 1.17, shine],
      [3.96, 1.14, bronze],
      [3.96, 0.87, deep],
      [3.91, 0.84, teal],
      [3.9, 0.78, amber],
      [3.88, 0.59, deep],
      [3.8, 0.54, teal],
      [3.77, 0.45, GOLD],
      [3.76, 0.41, bronze],
      [3.76, 0, deep],
    ],
    32,
  )
  // Warm cove glow rings recessed into the sorting drum underside.
  put('band', X, 3.885, Z, 1.2, 1.2, 0.4, shine, PI / 2, 0, 0, true)
  put('band', X, 3.905, Z, 0.81, 0.81, 0.35, '#ffcf6b', PI / 2, 0, 0, true)
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16 + 0.24,
      at = (r, y) => hub(y, r * cos(a), r * sin(a))
    box(...at(0.99, 3.946), 0.33, 0.068, 0.09, i % 2 ? amber : teal, 0, a)
    if (i % 2) {
      box(...at(1.54, 4.136), 0.154, 0.43, 0.19, amber, 0, a)
      box(...at(1.34, 3.92), 0.54, 0.087, 0.19, amber, 0, a)
      box(...at(1.34, 3.875), 0.42, 0.011, 0.093, shine, 0, a, 0, true)
      put('stone', ...at(1.627, 4.08), 0.06, 0.06, 0.06, GOLD, 0, a, 0, true)
    } else {
      put('post', ...at(1.39, 3.939), 0.106, 0.095, 0.106, bronze)
      put('post', ...at(1.39, 3.889), 0.084, 0.018, 0.084, shine, 0, 0, 0, true)
      put('stone', ...at(1.39, 3.861), 0.074, 0.062, 0.074, ['#ff429e', '#52ffed', GOLD, '#04c9ff'][(i / 2) % 4], 0, 0, 0, true)
    }
  }
  // Medallion dressing: eight gilded spokes and gem studs on the soffit, a lit inner ring, and outward gilt braces that lock the rim into the ceiling.
  for (let i = 0; i < 8; i++) {
    const a = (TAU * i) / 8 + PI / 8,
      at = (r, y) => hub(y, r * cos(a), r * sin(a)),
      gem = ['#ff4fa0', '#37e8d8', GOLD, '#7a8cff'][i % 4]
    box(...at(0.98, 3.722), 0.98, 0.036, 0.1, i % 2 ? GOLD : amber, 0, a)
    box(...at(0.98, 3.7), 0.9, 0.012, 0.04, shine, 0, a, 0, true)
    put('stone', ...at(1.42, 3.715), 0.07, 0.05, 0.07, gem, 0, 0, 0, true)
    put('stone', ...at(0.56, 3.71), 0.045, 0.035, 0.045, shine, 0, 0, 0, true)
    const h = at(1.55, 4.27),
      k = at(2.35, 4.6)
    beam(h, k, 0.04, bronze)
    beam(at(1.55, 4.34), at(2.35, 4.6), 0.012, shine, true)
    box(k[0], 4.585, k[2], 0.3, 0.03, 0.3, amber, 0, a)
    put('stone', k[0], 4.56, k[2], 0.045, 0.03, 0.045, shine, 0, 0, 0, true)
  }
  put('band', X, 3.745, Z, 0.5, 0.5, 0.2, '#ffe9a0', PI / 2, 0, 0, true)
  const center = face(X, 0, Z, yaw)
  // Cant the pivot out from the drum, with a gold boss behind the centre.
  beam([X, 3.83, Z], center(0, 3.56, 0.75), 0.103, bronze)
  compass(b, (u, v, d) => center(u, 3.56 + v * 0.66 - d * 0.55, 0.73 + v * 0.75 + d * 0.8), 0.47, 0.426, 0.146)
  const at = face(...center(0, 2.909, 0.065), yaw)
  for (const s of [-1, 1])
    for (const r of [0.87, 1.25]) {
      beam(at(r * s, 0.136), at(r * s, 1.06), 0.022, amber)
      for (const y of [0.194, 0.99]) put('post', ...at(r * s, y), 0.048, 0.083, 0.048, GOLD)
    }
  wings(b, at, 1.08, 0.49, 0.117)
  // Chamfered enamel bezel and inset type, readable from both directions.
  const corners = [
    [1.06, 0.254],
    [1.183, 0.138],
    [1.183, -0.138],
    [1.06, -0.254],
    [-1.06, -0.254],
    [-1.183, -0.138],
    [-1.183, 0.138],
    [-1.06, 0.254],
  ]
  for (const s of [-1, 1]) {
    const p = (i, k, d) => at(corners[i % 8][0] * (1 - k * 0.22), corners[i % 8][1] * (1 - k), s * d)
    for (let i = 0; i < 8; i++) {
      b.quad(p(i, 0, 0), p(i + 1, 0, 0), p(i + 1, 0, 0.07), p(i, 0, 0.07), bronze)
      b.quad(p(i, 0, 0.07), p(i + 1, 0, 0.07), p(i + 1, 0.13, 0.092), p(i, 0.13, 0.092), i % 2 ? shine : amber, 0.74, 1.1, 1.22, 1.25)
      b.tri(p(i, 0.13, 0.092), p(i + 1, 0.13, 0.092), at(0, 0, s * 0.092), deep)
    }
    sign('S T A R   P O S T', ...at(0, 0, s * 0.095), 2.075, 0.402, deep, yaw + (s < 0 ? PI : 0), CREAM)
    for (const e of [-1, 1]) put('stone', ...at(e * 1.12, 0, s * 0.096), 0.03, 0.03, 0.02, shine, 0, yaw, 0, true)
  }
  wings(b, (u, v, d) => at(u, v + 0.26, d + 0.1), 0.03, 0.255, 0.045)
  compass(b, (u, v, d) => at(u, v + 0.262, d + 0.125), 0.139, 0.16, 0.045)

  // Continuous polygon glazing with two fine reflection lines. Each coupling
  // follows the local tangent so the gaskets also meet cleanly at the elbows.
  function conduit(points, r, n, collars, mail, gifts = []) {
    const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)))
    const frames = curve.computeFrenetFrames(n, false)
    const frame = i => {
      const o = curve.getPointAt(i / n),
        u = frames.tangents[i],
        v = frames.normals[i],
        w = frames.binormals[i]
      return (x, y, z) => o.clone().addScaledVector(u, x).addScaledVector(v, y).addScaledVector(w, z).toArray()
    }
    const skin = (F, a) => F(0, r * cos((a * TAU) / 10), r * sin((a * TAU) / 10))
    for (let i = 0; i < n; i++) {
      const f = frame(i),
        g = frame(i + 1)
      for (let j = 0; j < 10; j++)
        glass.quad(
          skin(f, j),
          skin(g, j),
          skin(g, j + 1),
          skin(f, j + 1),
          ['#f9baff', '#868eff', '#6c69e9', '#ab77fa', '#ffd597'][j % 5],
          0.66,
          1,
          0.85,
          1.16,
        )
      for (const j of [1, 4, 7]) b.quad(skin(f, j), skin(g, j), skin(g, j + 0.041), skin(f, j + 0.041), j === 4 ? shine : '#ffcfee')
    }
    for (const i of collars) {
      const f = frame(i)
      turn(
        b,
        f,
        [
          [-0.12, r * 0.97],
          [-0.11, r * 1.17, bronze],
          [-0.08, r * 1.2, GOLD],
          [-0.06, r * 1.15, bronze],
          [0.06, r * 1.15, amber],
          [0.08, r * 1.2, shine],
          [0.11, r * 1.17, GOLD],
          [0.12, r * 0.97, bronze],
        ],
        10,
      )
      for (let j = 0; j < 5; j++)
        put('stone', ...f(0, r * 1.17 * cos((j * TAU) / 5), r * 1.17 * sin((j * TAU) / 5)), 0.026, 0.026, 0.026, shine, 0, 0, 0, true)
      const [x, y, z] = f(0, 0, 0)
      box(x, (4.6 + y) / 2, z, 0.087, 4.6 - y, 0.11, bronze)
    }
    for (const [i, c] of mail) {
      const f = frame(i),
        v = frames.normals[i],
        w = frames.binormals[i]
      const a = Math.atan2(-w.x + 0.42 * w.z, -v.x + 0.42 * v.z)
      const parcel = (u, y, d) => f(u, d * cos(a) - y * sin(a), d * sin(a) + y * cos(a))
      turn(
        b,
        f,
        [
          [-r * 1.43, 0],
          [-r * 1.28, r * 0.53, shine],
          [-r * 1.1, r * 0.59, amber],
          [-r, r * 0.59, CREAM],
          [-r, r * 0.55, c],
          [r, r * 0.55, c],
          [r, r * 0.59, CREAM],
          [r * 1.1, r * 0.59, GOLD],
          [r * 1.28, r * 0.53, amber],
          [r * 1.43, 0, shine],
        ],
        8,
      )
      turn(b, f, [[-0.019, r * 0.56], [0.019, r * 0.56, GOLD]], 8)
      compass(b, (u, y, d) => parcel(u, y, r * 0.55 + d), r * 0.49, r * 0.47, 0.028)
    }
    for (const [i, c] of gifts) {
      const o = curve.getPointAt(i / n)
      giftBox(b, face(o.x, o.y, o.z, yaw), r * 1.12, r * 0.96, r * 0.88, c, GOLD)
    }
    return curve
  }
  conduit(
    [
      [X, 4.12, Z],
      [-19.42, 4.09, 9],
      [-19.37, 4.2, 10.21],
      [-19.38, 4.05, 11.36],
      [-19.12, 3.94, 11.98],
      [-18.43, 3.84, 12.12],
      [-15.4, 3.8, 12.06],
      [-13.45, 3.6, 11.9],
      [-11.44, 3.54, 11.71],
      [-10.83, 3.83, 11.6],
      [-10.78, 4.6, 11.6],
    ],
    0.224,
    48,
    [6, 12, 16, 23, 30, 37, 45],
    [[9, '#ff329f'], [14, '#1dcdda'], [20, '#ac45fb'], [27, '#ff5499'], [34, '#52fab5'], [41, '#ff8267']],
    [[11, '#ff4fa0']],
  )
  conduit(
    [[-20.84, 4.1, 6.78], [-21.55, 3.914, 6.63], [-22.16, 3.81, 6.98], [-22.76, 4.077, 7.19], [-23.38, 4.16, 7.21]],
    0.166,
    14,
    [3, 8, 12],
    [],
    [[5, '#ef287a'], [10, '#6f54eb']],
  )
  conduit(
    [[X, 4.12, Z], [-20.28, 4.07, 6.1], [-20.39, 4.02, 5.1], [-20.68, 4.15, 4.49], [-20.82, 4.6, 4.36]],
    0.246,
    20,
    [8, 16],
    [],
    [[11, '#9d32e8']],
  )
  conduit(
    [
      [-20.37, 4.02, 5.15],
      [-20.23, 3.59, 5.1],
      [-20.08, 3.28, 4.72],
      [-20.08, 3.05, 4.25],
      [-20.08, 2.91, 3.78],
      [-20.41, 2.65, 3.38],
      [-20.45, 1.64, 3.34],
    ],
    0.155,
    22,
    [3, 11, 16, 22],
    [[7, '#ffac32'], [19, '#1ad5dc']],
  )
  // Overhead capsule run: leaves the drum eastward over the till lanes in a lazy S, riding on paired rod hangers, and climbs into the ceiling
  // above the island. Everything stays above y 3.9 so the queue, the lane marks and the departure are untouched.
  {
    const run = conduit(
      [
        [X, 4.12, Z],
        [-18.4, 4.08, 7.75],
        [-16.6, 4.0, 8.5],
        [-14.6, 4.02, 8.15],
        [-12.6, 4.08, 7.1],
        [-11.2, 4.2, 7.0],
        [-10.2, 4.4, 7.3],
        [-10.1, 4.6, 7.4],
      ],
      0.2,
      64,
      [13, 34, 52],
      [[9, '#ffd23a'], [19, '#ff5ea8'], [28, '#38d8c8'], [38, '#8d6bff'], [47, '#ff8c3a'], [57, '#5ad0ff']],
      [[23, '#ff4fa0'], [43, '#37c9d8']],
    )
    for (const i of [5, 13, 22, 31, 40, 50, 58]) {
      const o = run.getPointAt(i / 64),
        top = o.y + 0.23,
        len = 4.6 - top
      if (len < 0.04) continue
      // saddle yoke around the pipe, twin rods up to a brass ceiling plate with a star bolt
      for (const s of [-1, 1]) {
        box(o.x + s * 0.1, top + len / 2, o.z, 0.026, len, 0.026, bronze)
        put('stone', o.x + s * 0.1, top + 0.02, o.z, 0.03, 0.03, 0.03, GOLD, 0, 0, 0, true)
      }
      box(o.x, o.y + 0.215, o.z, 0.28, 0.03, 0.07, GOLD)
      box(o.x, 4.585, o.z, 0.34, 0.03, 0.1, amber)
      put('stone', o.x, 4.565, o.z, 0.04, 0.025, 0.04, shine, 0, 0, 0, true)
    }
  }
}
