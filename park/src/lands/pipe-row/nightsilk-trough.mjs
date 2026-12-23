// The liquid, lamp ports and shop of the black goo trough in the Goo Sluice.
import {PI, L, plateMat, SERIF, TIN_WORDS, drip} from './goo-plates.mjs'
import * as T from 'three'
import {ctx, sin, cos, V} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'

// #80. Sections, folds and highlights share vertices. All positions here are
// sluice-local. No transparent shells or lights are needed to see into the gel.
export function nightsilk(group) {
  const ink = 0x09071a,
    black = 0x04030c,
    plum = 0x391a44,
    slate = 0x445075,
    steel = 0x728fba,
    sky = 0x95e6ff,
    white = 0xfffaff,
    amber = 0xff9822,
    gold = 0xffcc55,
    cream = 0xfff3ac,
    rust = 0x91303b,
    orange = 0xf95f1b,
    pink = 0xff2198,
    violet = 0x9a32ff,
    indigo = 0x3028ae,
    mint = 0x45ffe4,
    teal = 0x06767e,
    lime = 0xcaff27,
    sea = 0x163e66
  const pos = [],
    rgb = [],
    idx = [],
    colors = new Map(),
    tau = 2 * PI
  function pt([x, y, z], c, k = 1) {
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    const a = colors.get(c)
    rgb.push(k * a.r, k * a.g, k * a.b)
    return pos.push(x - 34, y, -18 - z) / 3 - 1
  }
  function quad(a, b, c, d, A, B = A, C = B, D = A) {
    const i = pt(a, A),
      j = pt(b, B),
      k = pt(c, C),
      l = pt(d, D)
    idx.push(i, j, k, i, k, l)
  }

  const join = (a, b, wrap = true) => {
    for (let i = 0; i < a.length - (wrap ? 0 : 1); i++) {
      const j = (i + 1) % a.length
      idx.push(a[i], a[j], b[j], b[j], b[i], a[i])
    }
  }
  function rows(list, fn, wrap = true) {
    let last
    list.forEach((row, i) => {
      const next = fn(row, i)
      if (last) join(last, next, wrap)
      last = next
    })
  }
  const box = (x, y, z, w, h, d, c) => ctx.put('box', ...L(x, y, z), w, h, d, c, 0, 0, 0, true)
  const rod = (a, b, r, c) => ctx.beam(L(...a), L(...b), r, c, true)
  const ball = (x, y, z, w, h, d, c) => ctx.put('stone', ...L(x, y, z), w, h, d, c, 0, 0, 0, true)
  // Local face of a display. Right is south for a west-facing fitting.
  const front =
    (x, y, z, a = 0) =>
    (u, h, d = 0) => [x + sin(a) * u - cos(a) * d, y + h, z - cos(a) * u - sin(a) * d]
  function oval(f, w, h, d, c, n = 9, b = c) {
    const mid = pt(f(0, 0, d), c),
      rim = aroundCircle(n, t => pt(f(w * cos(t), h * sin(t), d), sin(t) > 0.1 ? b : c))
    for (let i = 0; i < n; i++) idx.push(mid, rim[i], rim[(i + 1) % n])
  }
  function panel(f, w, h, d, r, a, b, c) {
    const rect = (w, h, e, A, B) =>
      [
        [-w + r, -h],
        [w - r, -h],
        [w, -h + r],
        [w, h - r],
        [w - r, h],
        [-w + r, h],
        [-w, h - r],
        [-w, -h + r],
      ].map(([u, v]) => pt(f(u, v, e), v > 0 ? B : A))
    const edge = rect(w, h, 0, ink, slate),
      rim = rect(w - r * 0.24, h - r * 0.24, d, a, b)
    join(edge, rim)
    const face = rect(w - r * 0.56, h - r * 0.56, d + 0.002, c, a)
    join(rim, face)
    for (let i = 1; i < 7; i++) idx.push(face[0], face[i], face[i + 1])
  }
  function star(f, r, c = white) {
    const i = pt(f(0, 0), c)
    const a = aroundCircle(8, (t, j) => pt(f(cos(t) * r * (j % 2 ? 0.21 : 1), sin(t) * r * (j % 2 ? 0.21 : 1.25)), j % 2 ? white : c))
    for (let j = 0; j < 8; j++) idx.push(i, a[j], a[(j + 1) % 8])
  }

  // A breaking sheet. Each cross-section joins the long trailing edge to
  // the undercut lip. Three shallow flutes pull the light into the curl.
  const spine = [
    [2.77, 0.417, 9.3, 3.19, 0.416, 6.1, 0.398],
    [2.74, 0.56, 9.04, 3.1, 0.59, 6.46, 0.369],
    [2.68, 0.69, 8.57, 2.99, 0.86, 6.84, 0.325],
    [2.69, 0.99, 8.04, 2.94, 1.14, 6.97, 0.32],
    [2.73, 1.44, 7.64, 2.98, 1.37, 6.92, 0.318],
    [2.81, 1.84, 7.25, 3.03, 1.56, 6.79, 0.294],
    [2.94, 2.12, 6.86, 3.12, 1.71, 6.55, 0.27],
    [3.1, 2.246, 6.599, 3.19, 1.804, 6.449, 0.235],
    [3.223, 2.23, 6.39, 3.22, 1.845, 6.333, 0.217],
    [3.344, 2.12, 6.22, 3.26, 1.831, 6.302, 0.184],
    [3.402, 1.931, 6.181, 3.265, 1.73, 6.271, 0.142],
    [3.386, 1.76, 6.209, 3.287, 1.638, 6.265, 0.091],
    [3.35, 1.622, 6.248, 3.321, 1.61, 6.264, 0.038],
  ]
  const oil = [indigo, violet, 0xf12ec7, 0xff5156, amber, lime, 0x03edba, 0x00eaff, 0x1472ff, 0x563aff]
  const film = v => oil[(v + 100) % 10]
  const stroke = [
    0, 0.015, 0.04, 0.1, 0.15, 0.18, 0.235, 0.29, 0.323, 0.385, 0.41, 0.47, 0.51, 0.558, 0.595, 0.63, 0.7, 0.75, 0.8, 0.87, 0.91, 0.941,
    0.964, 0.985, 1,
  ]
  function fold(i, t, s) {
    const [x, y, z, u, h, v, d] = spine[i],
      bow = 4 * t * (1 - t)
    const f = t + 0.056 * sin(i * 1.22 + t * 5) * bow
    const l = d * Math.sqrt(4 * f * (1 - f)) * (0.92 + 0.087 * cos(5.9 * PI * t + 0.5 * i)) * s
    return [x + (u - x) * f - l, y + (h - y) * f + 0.038 * sin(t * 6 * PI + i * 0.48) * bow, z + (v - z) * f - l * 0.27]
  }
  for (const s of [-1, 1]) {
    rows(
      spine,
      (_, i) => {
        const j = i + (s > 0 ? 0 : 4)
        const palette = [
          0x271333,
          0xf687ff,
          ink,
          black,
          0x1f1238,
          ink,
          0x14112b,
          black,
          0x361d69,
          film(j + 5),
          film(j + 2),
          film(j),
          0x2b0e53,
          black,
          ink,
          0x151025,
          black,
          0x261538,
          0x120923,
          ink,
          0x633352,
          black,
          0x381120,
          0xff9724,
          0x411322,
        ]
        if (i === 2 || i === 3 || i === 8 || i === 9) palette[9] = 0x272275
        if ([1, 4, 5, 7, 8, 10].includes(i)) palette[1] = white
        if ([2, 3, 6, 7, 11].includes(i)) palette[5] = i % 2 ? 0xffdcfc : 0xb5a4ff
        if (i === 4 || i === 5 || i === 6) palette[19] = i === 5 ? white : pink
        if (i === 1 || i === 2) {
          palette[18] = film(j + 4)
          palette[19] = film(j + 7)
        }
        if (i === 7 || i === 8) palette[14] = i === 7 ? white : violet
        return stroke.map((t, k) => pt(fold(i, t, s), palette[k]))
      },
      false,
    )
  }
  // Two loose satin edges peel off the trough and twist into the wave.
  // Join their roots to the skin, leaving a sliver of air behind each fold.
  for (const side of [-1, 1]) {
    rows(
      spine.slice(0, 10),
      (_, i) => {
        const q = i / 9,
          bow = sin(PI * q),
          t = side < 0 ? 0.12 : 0.83
        const [x, y, z] = fold(i, t, 1)
        const a = side * (q * PI * 1.4 - 0.6)
        return [ink, film(i + 4), white, film(i + 2), indigo, ink].map((c, k) => {
          const w = (k / 5 - 0.5) * 0.125 * bow
          return pt([x - 0.097 * bow + w * sin(a), y + 0.056 * bow + w * cos(a), z + side * 0.164 * bow + w * sin(a)], c)
        })
      },
      false,
    )
  }
  // Oil trapped in a spiral. The eye follows the bank of the near face.
  const eye = front(2.663, 1.713, 6.863, 0.49)
  // Raised lens interfaces the spiral with the fluted body on both sides.
  rows(
    [[0.185, -0.128, 0x211631], [0.154, -0.023, 0x482060], [0.142, 0.001, ink], [0.088, 0.023, black], [0.002, 0.038, ink]],
    ([r, d, c]) => aroundCircle(16, a => pt(eye(r * cos(a), r * sin(a), d), c)),
  )
  const spiral = t => 0.023 + t * 0.108
  rows(
    Array.from({length: 52}, (_, i) => i / 51),
    t => {
      const a = t * PI * 5.4,
        r = spiral(t)
      return [r, r + 0.012].map((v, i) => pt(eye(v * cos(a), v * sin(a), 0.045 - v * v * 1.8), i ? ink : film(Math.floor(t * 19))))
    },
    false,
  )
  oval(eye, 0.051, 0.057, 0.052, ink, 13, teal)
  oval(eye, 0.032, 0.037, 0.055, mint, 12, white)
  oval(eye, 0.013, 0.022, 0.057, 0x00b7df)
  star(front(...fold(6, 0.014, 1), 0.7), 0.075)
  star(front(...fold(3, 0.18, 1), 0.7), 0.045)
  star(front(...fold(9, 0.04, 1), 0.7), 0.038, cream)

  // Iridescent meridians. Narrow paired lines continue uninterrupted from
  // the root of each drop to the bulb, with a reflected warm horizon below.
  function liquor(x, z, profile, silver = false) {
    const hues = silver
      ? [plum, white, sky, slate, black, amber, gold, ink, white, sky, slate, ink]
      : [ink, 0x351159, black, 0x1c0b3d, violet, ink, black, 0x110d22, black, 0x804496, ink, black]
    rows(profile, ([y, r], i) =>
      aroundCircle(16, (a, j) => {
        let c = [ink, amber, black, ink, ink, plum, black, sky, white, ink, violet, black, ink, 0xed813e, ink, black][j]
        if (silver && i >= 2) c = hues[(j + Math.floor(i / 2)) % 12]
        if (i === profile.length - 2) c = silver || j % 3 === 0 ? gold : plum
        if (i === profile.length - 1) c = white
        return pt([x + r * cos(a), y, z + r * sin(a)], c)
      }),
    )
  }
  function drop(x, y, z, l, r, chrome = false) {
    const b = y - l
    liquor(
      x,
      z,
      [
        [y, r * 0.87],
        [y - l * 0.17, r * 0.265],
        [b + 1.91 * r, r * 0.19],
        [b + 0.98 * r, r * 0.68],
        [b + 0.33 * r, 0.96 * r],
        [b, r],
        [b - 0.57 * r, 0.86 * r],
        [b - 0.9 * r, 0.44 * r],
        [b - r, 0.025 * r],
      ],
      chrome,
    )
  }
  drop(3.335, 1.69, 6.25, 0.389, 0.115, true)
  star(front(3.245, 1.34, 6.184, 0.65), 0.063)
  for (const [i, h, r] of [[6, 0.213, 0.038], [7, 0.34, 0.048], [8, 0.158, 0.036], [9, 0.245, 0.031]]) {
    const [x, y, z] = fold(i, 1, 1)
    drop(x, y + 0.036, z, h, r)
  }

  // Oil surface. The outer section vertices stay glued to both steel lips.
  // Leave the original three 0.90 m plates and the casting bench dry.
  const spans = [[2.34, 3.845], [4.755, 9.445], [10.355, 13.145]]
  const swells = [
    [2.7, 2.72, 0.16],
    [3.24, 3.49, 0.1],
    [2.68, 5.22, 0.119],
    [2.998, 5.79, 0.123],
    [2.68, 6.37, 0.107],
    [2.608, 8.87, 0.099],
    [2.97, 10.78, 0.166],
    [2.66, 11.65, 0.113],
    [3.06, 12.32, 0.175],
    [2.62, 12.91, 0.098],
  ]
  function depth(x, z) {
    let y = 0.434
    for (const [a, b, h] of swells) y += h * Math.exp(-18 * (x - a) ** 2 - 10 * (z - b) ** 2)
    return y
  }
  const edge = [0, 0.025, 0.08, 0.14, 0.167, 0.19, 0.255, 0.34, 0.38, 0.42, 0.49, 0.52, 0.55, 0.66, 0.69, 0.705, 0.78, 0.87, 0.925, 0.97, 1]
  for (const [start, end] of spans) {
    const n = Math.ceil((end - start) * 10)
    rows(
      Array.from({length: n + 1}, (_, i) => start + ((end - start) * i) / n),
      (z, i) => {
        const palette = [
          mint,
          ink,
          0x2a1757,
          black,
          i % 5 === 2 ? white : 0x8134b7,
          ink,
          black,
          0x110c24,
          0x251540,
          ink,
          0x1d1142,
          film(1 + Math.floor(i / 4)),
          0x372561,
          black,
          plum,
          i % 7 === 2 ? sky : 0x554380,
          black,
          ink,
          0x511863,
          black,
          violet,
        ]
        return edge.map((t, j) => {
          const x = 2.396 + 1.108 * t + Math.sin(t * PI) * (0.104 * sin(4.7 * z + 1.65 * t) + 0.056 * cos(2.4 * z))
          const y = depth(x, z) + 0.024 * sin(12.6 * t + z * 3) * sin(PI * t) ** 2
          return pt([x, y, z], palette[j])
        })
      },
      false,
    )
  }
  // The open throats show a thin dark underflow beneath each steel tread.
  for (const z of [4.3, 9.9, 13.6]) box(2.95, 0.39, z, 1.1, 0.02, 0.9, black)
  // Original low waterline beneath the live casting dies at the far end.
  box(2.95, 0.404, 14.6, 1.04, 0.06, 1.1, ink)
  function bubble(x, y, z, r, face = 0) {
    const n = face ? 20 : 12
    rows(
      [[0, 1], [0.4, 0.93], [0.69, 0.76], [0.79, 0.64], [0.91, 0.437], [0.987, 0.15], [1, 0]],
      ([h, w], i) =>
        aroundCircle(n, (t, j) => {
          const u = t + 0.08 * i
          let c = [0x7036d9, ink, black, ink, 0x140c29, plum, 0x2e184e][i]
          if (i === 3 && j % 6 === 0) c = violet
          if (i === 4 && j % 5 === 0) c = j % 2 ? pink : sky
          if (i === 5 && j % 4 === 0) c = white
          if (i === 2 && j < n * 0.35) c = 0x883b38
          return pt([x + r * w * cos(u), y + h * r, z + r * w * sin(u)], c)
        }),
    )
    const f = front(x, y, z, 0.87)
    if (face) {
      for (const s of [-1, 1]) {
        const E = front(...f(s * r * 0.244, r * 0.584, r * 0.774), 0.87)
        oval(E, 0.131 * r, 0.144 * r, 0.017, 0x34174d)
        oval(E, 0.08 * r, 0.101 * r, 0.02, mint, 8, white)
      }
      if (face > 0) {
        oval(f, r * 0.123, r * 0.169, r * 0.955, slate)
        oval(f, r * 0.074, r * 0.113, r * 0.97, black)
      } else
        for (const s of [-1, 1])
          quad(
            f(0, r * 0.256, r * 0.974),
            f(s * r * 0.194, r * 0.363, r * 0.96),
            f(s * r * 0.194, r * 0.399, r * 0.955),
            f(0, r * 0.31, r * 0.981),
            violet,
            white,
            plum,
            ink,
          )
    }
    oval(front(...f(-r * 0.3, 0.793 * r, 0.525 * r), 0.895), r * 0.147, r * 0.09, 0.015, white)
  }
  for (const [i, [x, z]] of swells.entries()) {
    const r = [0.134, 0.095, 0.124, 0.201, 0.137, 0.116, 0.197, 0.075, 0.133, 0.073][i]
    bubble(x, depth(x, z) - 0.035, z, r, i === 3 ? 1 : i === 6 ? -1 : 0)
    bubble(x - 0.18, depth(x - 0.18, z + 0.152) - 0.018, z + 0.152, r * 0.46)
  }
  // Iron returns sit against the existing wall, clear of the Galltank
  // label and the test course. Bright rims pick up the two ceiling lamps.
  for (const z of [3.8, 5.38, 7.494, 8.53, 10.45]) {
    const f = front(5.832, 2.22, z)
    quad(f(-0.5, 0), f(0.5, 0), f(0.5, 1.46), f(-0.5, 1.46), plum, 0x201934, ink, 0x292546)
    const path = [[5.716, 2.2], [5.716, 3.08], [5.576, 3.29], [5.39, 3.394], [4.91, 3.453]]
    for (let i = 1; i < path.length; i++) {
      const [x, y] = path[i - 1],
        [a, b] = path[i]
      rod([x, y, z], [a, b, z], 0.105, 0x48253e)
      rod([x - 0.062, y - 0.049, z - 0.054], [a - 0.062, b - 0.049, z - 0.054], 0.036, i === 2 ? rust : 0x773252)
    }
  }
  for (const z of [5.5, 8, 10.5, 13]) {
    const f = (t, d, h) => [3.86 + d * cos(t), h, z + d * sin(t)]
    rows(
      [
        [3.69, 0.167, plum],
        [3.58, 0.429, orange],
        [3.546, 0.454, amber],
        [3.511, 0.448, rust],
        [3.481, 0.359, gold],
        [3.422, 0.271, cream],
        [3.385, 0.141, white],
        [3.38, 0.005, white],
      ],
      ([y, r, c]) => aroundCircle(12, t => pt(f(t, r, y), c, 0.86 + 0.14 * cos(t))),
    )
    for (let i = 0; i < 6; i++) {
      const t = (i * PI) / 3
      rod(f(t, 0.365, 3.504), f(t, 0.264, 3.381), 0.014, 0x74312c)
      rod(f(t, 0.264, 3.381), f(t + PI / 3, 0.264, 3.381), 0.013, 0x74312c)
    }
    // Claret and indigo compression ribs on the original side mains.
    for (const [x, tint] of [[4.43, 0x94153d], [5.41, 0x2d328a]]) {
      const p = (a, r, q) => [x + r * cos(a), 4.68 + r * sin(a), z + q]
      const ribs = [[-0.445, 0.46, plum], [-0.401, 0.473, amber], [-0.331, 0.461, orange], [-0.313, 0.412, plum]]
      for (let j = 0; j < 4; j++) ribs.push([-0.243 + 0.14 * j, 0.445, tint], [-0.178 + 0.14 * j, 0.403, ink])
      ribs.push([0.311, 0.449, amber], [0.34, 0.477, orange], [0.395, 0.468, rust])
      rows(ribs, ([q, r, c]) => aroundCircle(12, a => pt(p(a, r, q), c, 0.65 - 0.35 * sin(a))))
    }
  }
  // Black pipettes from the existing overhead main, each at a different
  // stage of separation. Impact ripples follow the local swell.
  const jets = [[3.45, 2.9, 2.6], [3.45, 5, 3.1], [3.45, 8.1, 2.3], [3.3, 8.8, 0], [3.45, 11.4, 3.4], [3.45, 12.6, 2.0]]
  for (const [x, z, h] of jets) {
    rows(
      [
        [4.43, 0.203, rust],
        [4.178, 0.202, orange],
        [4.157, 0.244, amber],
        [4.062, 0.243, 0x8d3719],
        [4.043, 0.145, gold],
        [4.02, 0.136, ink],
      ],
      ([y, r, c]) => aroundCircle(12, a => pt([x + r * cos(a), y, z + r * sin(a)], c, 0.64 + 0.36 * cos(a - 4))),
    )
    if (h) {
      drop(x, 4.04, z, 4.04 - h, 0.105)
      const b = h - 0.55 - 0.15 * sin(z)
      liquor(x, z, [[b + 0.118, 0.002], [b + 0.059, 0.035], [b, 0.052], [b - 0.045, 0.042], [b - 0.068, 0.006]])
    } else
      liquor(x, z, [[4.04, 0.128], [3.88, 0.083], [3.124, 0.046], [1.54, 0.036], [0.67, 0.049], [0.526, 0.089], [0.45, 0.18]])
    for (let j = 0; j < 3; j++) {
      const r = 0.054 + j * 0.064
      rows([r, r + 0.015], (R, k) =>
        aroundCircle(18, (a, i) => {
          const u = x + 0.92 * R * cos(a),
            t = z + 1.23 * R * sin(a)
          return pt([Math.min(3.5, u), depth(u, t) + 0.016 + 0.017 * (1 - k), t], k ? ink : i % 4 === 0 ? white : [violet, sky, pink][j])
        }),
      )
    }
    bubble(3.49, 0.43, z, 0.055)
  }
  // Porthole castings on both banks. Small lenses have a bright lower
  // caustic and a chain of bubbles running up the inside of the glass.
  for (const s of [-1, 1])
    for (const [start, end] of spans) {
      const count = Math.round((end - start) / 0.77)
      for (let i = 0; i < count; i++) {
        const w = (end - start) / count / 2,
          z = start + (2 * i + 1) * w
        const f = front(2.95 + s * 0.649, 0.21, z, s > 0 ? PI : 0)
        panel(f, w - 0.012, 0.18, 0.023, 0.056, 0x243961, steel, sea)
        const lamp = i % 4 === 2
        panel((u, v, d) => f(u, v, d + 0.027), w - 0.089, 0.125, 0.015, 0.035, ink, sky, lamp ? amber : 0x00efd1)
        if (lamp) {
          oval(f, 0.158, 0.103, 0.048, amber, 10, cream)
          for (const u of [-0.119, 0, 0.119]) box(...f(u, 0, 0.058), 0.013, 0.24, 0.022, ink)
          box(...f(0, 0, 0.059), 0.014, 0.018, w * 1.71, plum)
        } else {
          for (let k = 0; k < 7; k++) {
            const u = (k - 3) * 0.072,
              v = -0.035 + 0.061 * sin(k * 4 + i),
              r = 0.014 + 0.027 * sin(i + k) ** 2
            oval((a, b, d) => f(a + u, b + v, d), r, r, 0.05, mint, 7, teal)
            oval((a, b, d) => f(a + u - 0.25 * r, b + v + 0.56 * r, d), 0.31 * r, 0.25 * r, 0.052, white, 5)
          }
          for (const a of [-0.17, 0.02])
            quad(
              f(a, -0.086, 0.054),
              f(a + 0.026, -0.086, 0.054),
              f(a + 0.14, 0.086, 0.054),
              f(a + 0.107, 0.086, 0.054),
              teal,
              mint,
              white,
              teal,
            )
        }
        for (const a of [-1, 1]) {
          ball(...f(a * (w - 0.056), a * 0.11, 0.03), 0.019, 0.027, 0.026, amber)
          quad(
            f(a * 0.124, 0.156, 0.03),
            f(a * 0.209, 0.155, 0.03),
            f(a * 0.169, 0.137, 0.03),
            f(a * 0.151, 0.148, 0.03),
            gold,
            orange,
            rust,
            rust,
          )
        }
      }
    }
  // Bolt-on hinge leaves, safety arrows and tread diamonds over the
  // original continuous plates. Flush relief never exceeds 18 mm.
  for (const z of [4.3, 9.9, 13.6]) {
    for (const s of [-1, 1]) {
      box(2.95, 0.463, z + s * 0.409, 1.79, 0.013, 0.06, amber)
      for (const x of [2.34, 3.56]) {
        rod([x, 0.451, z + s * 0.323], [x, 0.451, z + s * 0.14], 0.035, 0xcb6330)
        rod([x, 0.451, z + s * 0.278], [x, 0.451, z + s * 0.228], 0.037, gold)
      }
      const p = (u, v) => [2.95 + s * u, 0.466, z + v]
      for (const side of [-1, 1]) quad(p(0.153, 0.16 * side), p(0.268, 0), p(0.384, 0), p(0.252, 0.16 * side), gold, amber, gold, gold)
      for (let i = 0; i < 6; i++)
        for (const v of [-0.268, 0.268]) {
          const x = i * 0.142 + 0.065
          quad(p(x - 0.042, v), p(x - 0.009, v - 0.019), p(x + 0.042, v), p(x + 0.009, v + 0.019), slate, sky, steel, ink)
        }
    }
  }
  // An articulated pressure dial puts the little scout under the tear.
  const scout = front(3.433, 0.634, 6.188, 0.599)
  for (const [y, w, c] of [[0.468, 0.154, rust], [0.546, 0.136, sea], [0.609, 0.163, slate], [0.635, 0.155, amber]])
    rod([3.433, y - 0.063, 6.188], [3.433, y, 6.188], w, c)
  for (const s of [-1, 1]) {
    ball(...scout(0.065 * s, 0.047, 0.022), 0.056, 0.046, 0.061, violet)
    rod(scout(0.062 * s, 0.054), scout(0.04 * s, 0.151), 0.019, gold)
    rod(scout(0.062 * s, 0.19), scout(0.13 * s, 0.239 + 0.079 * s), 0.018, gold)
    rod(scout(0.03 * s, 0.293), scout(0.067 * s, 0.355), 0.014, amber)
    ball(...scout(0.067 * s, 0.355), 0.029, 0.029, 0.029, lime)
  }
  ctx.put('round', ...L(...scout(0, 0.212)), 0.115, 0.121, 0.112, gold, 0, 0, 0, true)
  for (const s of [-1, 1]) {
    oval((u, v, d) => scout(u + 0.042 * s, v + 0.25, d), 0.022, 0.026, 0.105, ink)
    ball(...scout(0.042 * s, 0.26, 0.107), 0.009, 0.009, 0.01, white)
  }
  oval((u, v, d) => scout(u, v + 0.19, d), 0.026, 0.025, 0.117, plum)
  rod(scout(0.126, 0.276), scout(0.19, 0.445), 0.032, sky)
  rod(scout(0.126, 0.276), scout(0.159, 0.366), 0.034, indigo)
  rod(scout(0.18, 0.425), scout(0.19, 0.445), 0.044, cream)
  rod([3.46, 0.42, 6.462], [3.46, 0.719, 6.462], 0.053, rust)
  const valve = aroundCircle(10, t => [3.46 + 0.112 * cos(t), 0.726, 6.462 + 0.112 * sin(t)])
  valve.forEach((p, i) => rod(p, valve[(i + 1) % 10], 0.015, orange))
  rod(valve[0], valve[5], 0.018, gold)

  // Low jelly bodies. Apricot kick at the feet, reflected stripe at the
  // shoulder, narrow pools of white on the crown, no transparency passes.
  const gels = [[0xc40769, 0xff269f, 0xff8ce8], [0x006452, 0x00d598, 0xa4ffd3], [0xb94712, 0xff9814, 0xffec83]]
  function explorer(x, y, z, id) {
    const k = id % 3,
      [shade, c, lit] = gels[k]
    const f = front(x, y, z, 0.27 + 0.36 * sin(id * 1.19))
    const w = [0.174, 0.152, 0.142][k],
      h = [0.326, 0.36, 0.396][k],
      a = (u, v, d) => f(u * w, v * h, d * w)
    const bead = (u, v, d, r, m) => ball(...f(u, v, d), r, r, r, m)
    const bar = (p, q, r, m) => rod(f(...p), f(...q), r, m)
    const dot = (u, v, d, w, h, c, b = c) => oval((p, q, r) => f(u + p, v + q, r), w, h, d, c, 9, b)
    rows(
      [[0.08, 0.45, gold], [0.17, 0.828, c], [0.42, 1, shade], [0.63, 0.981, c], [0.827, 0.78, c], [0.96, 0.454, lit], [1, 0.01, c]],
      ([v, r, t], i) => aroundCircle(12, (b, j) => pt(a(r * cos(b), v, r * sin(b)), i === 4 && j === 4 ? white : t, 0.86 + 0.14 * cos(b))),
    )
    for (const s of [-1, 1]) {
      const u = w * 0.636 * s
      ball(...f(u, 0.038, 0.065), 0.079, 0.044, 0.066, c)
      ball(...f(u, 0.022, 0.074), 0.072, 0.021, 0.068, lit)
      ball(...f(u, 0.066, 0.099), 0.033, 0.013, 0.028, white)
      if (id !== 5) {
        const top = h + 0.053 + (id % 2 ? s * 0.012 : 0)
        bar([s * 0.057, h - 0.027, 0], [s * 0.091, top, 0.007], 0.018, c)
        bead(0.091 * s, top, 0.007, 0.04, c)
        bead(0.091 * s - 0.009, top + 0.012, 0.026, 0.017, lit)
        bead(0.091 * s - 0.013, top + 0.018, 0.036, 0.009, white)
      }
      const reach = id % 3 === 0 && s < 0 ? 0.186 : 0.142,
        up = 0.14 + 0.049 * sin(id * 2 + s)
      bar([s * 0.113, 0.114, 0], [s * reach, up, 0.08], 0.029, c)
      bead(reach * s, up, 0.08, 0.041, c)
    }
    const eyes = id === 5 ? 3 : 2
    for (let j = 0; j < eyes; j++) {
      const u = (j - (eyes - 1) * 0.5) * (eyes === 3 ? 0.073 : 0.126),
        v = h * 0.659 + u * 0.086,
        d = w * (0.97 - (1.6 * u * u) / w)
      dot(u, v, d, 0.037, 0.045, ink, plum)
      dot(u, v, d + 0.004, 0.027, 0.038, black)
      dot(u - 0.01, v + 0.017, d + 0.007, 0.011, 0.012, white)
      dot(u + 0.012, v - 0.017, d + 0.007, 0.007, 0.007, mint)
    }
    const m = h * 0.387
    dot(0, m, w + 0.003, id % 2 ? 0.048 : 0.039, id % 2 ? 0.044 : 0.022, plum, ink)
    dot(0.004, m - 0.014, w + 0.005, 0.024, 0.011, pink)
    dot(-0.048, h * 0.866, w * 0.747, 0.027, 0.01, white)
    if (id === 3) {
      // Pathfinder, three-footed, with brass spyglass
      ball(...f(0, 0.037, 0.119), 0.071, 0.04, 0.068, c)
      bar([-0.061, 0.221, 0.124], [-0.112, 0.258, 0.271], 0.036, amber)
      bar([-0.099, 0.247, 0.238], [-0.132, 0.275, 0.309], 0.053, rust)
      bar([-0.12, 0.262, 0.289], [-0.132, 0.275, 0.311], 0.057, gold)
      bar([-0.132, 0.275, 0.311], [-0.136, 0.278, 0.32], 0.043, teal)
      bead(-0.14, 0.291, 0.326, 0.017, white)
      bead(-0.11, 0.2, 0.2, 0.047, pink)
    } else if (id === 4) {
      // Swimming ring and fin
      rows(aroundCircle(15, a => a).concat(tau), t =>
        aroundCircle(6, a =>
          pt(
            f((0.17 + 0.041 * cos(a)) * cos(t), 0.121 + 0.045 * sin(a), (0.17 + 0.041 * cos(a)) * sin(t)),
            cos(5 * t) > 0.62 ? cream : sin(a) > 0.3 ? 0xff8461 : 0xff3040,
          ),
        ),
      )
      for (const s of [-1, 1])
        quad(
          f(0.09, 0.067, 0.089),
          f(0.182, 0.025, 0.15),
          f(0.221, 0.085 + 0.034 * s, 0.17),
          f(0.156, 0.091, 0.118),
          orange,
          gold,
          cream,
          amber,
        )
    } else if (id === 5) {
      // Triple-eyed pilot with a chrome ladle
      for (let i = -2; i <= 2; i++) bead(0.021 * i, h + 0.037 - 0.009 * i * i, 0.052 * i, 0.044 - 0.004 * i * i, i % 2 ? sky : 0x0065ec)
      for (const s of [-1, 1]) {
        bar([-0.125, 0.25 + s * 0.069, 0.134], [0.125, 0.272 + s * 0.069, 0.134], 0.012, gold)
        bar([s * 0.122, 0.193, 0.134], [s * 0.122, 0.326, 0.134], 0.015, orange)
      }
      bar([0.115, 0.108, 0.091], [0.203, 0.251, 0.146], 0.012, steel)
      dot(0.202, 0.249, 0.156, 0.042, 0.045, white, slate)
      dot(0.205, 0.257, 0.158, 0.034, 0.031, plum, sky)
    } else if (id === 0) {
      // The atlas has two leaves and a dotted trail
      for (const s of [-1, 1]) {
        quad(f(0, 0.048, 0.229), f(0.13 * s, 0.082, 0.184), f(0.13 * s, 0.213, 0.184), f(0, 0.18, 0.229), gold, cream, cream, amber)
        for (let j = 1; j < 5; j++) bead(s * 0.026 * j, 0.119 + 0.027 * sin(j * 2 + s), 0.237 - 0.009 * j, 0.011, j === 3 ? pink : teal)
      }
    } else if (id === 1) {
      // Snorkel
      bar([0.147, 0.164, 0.038], [0.164, 0.387, 0.097], 0.02, violet)
      bar([0.164, 0.387, 0.097], [0.114, 0.41, 0.11], 0.02, white)
      for (const s of [-1, 1]) bar([-0.126, 0.23 + s * 0.058, 0.153], [0.126, 0.23 + s * 0.058, 0.153], 0.014, sky)
    } else if (id === 2) {
      // Track lamp
      dot(0.017, 0.341, 0.121, 0.064, 0.06, rust)
      dot(0.017, 0.341, 0.125, 0.05, 0.049, amber, white)
      bar([-0.125, 0.301, 0.09], [0.125, 0.315, 0.09], 0.017, indigo)
    } else if (id === 6) {
      for (const s of [-1, 1]) {
        bead(0.15 * s, 0.214, 0, 0.067, slate)
        bead(0.16 * s, 0.22, 0.034, 0.052, sky)
        bar([s * 0.157, 0.219, 0], [s * 0.103, 0.348, 0], 0.014, indigo)
      }
      bar([-0.108, 0.34, 0], [0.108, 0.34, 0], 0.014, steel)
    } else if (id === 7) {
      for (const s of [-1, 1]) {
        const f0 = (t, r = 0.064) => f(0.063 * s + r * cos(t), 0.239 + r * 0.88 * sin(t), 0.149)
        for (let i = 0; i < 9; i++) rod(f0((i * tau) / 9), f0(((i + 1) * tau) / 9), 0.009, gold)
      }
    } else if (id === 8) {
      bar([0, 0.354, 0], [0, 0.375, 0], 0.207, amber)
      bar([0, 0.376, 0], [0, 0.432, 0], 0.134, orange)
      bar([0, 0.382, 0], [0, 0.405, 0], 0.143, indigo)
    } else {
      bead(-0.124, 0.138, -0.08, 0.09, violet)
      bar([-0.128, 0.129, 0], [-0.063, 0.054, 0.113], 0.021, sky)
      for (const s of [-1, 1]) bead(0.066 * s, 0.062, 0.126, 0.032, mint)
    }
  }
  // The two formed trays retain their original lower pitches at the south
  // end. The other ten nests sit under a warm valance on the same shelves.
  for (const [b, z] of [5.02, 6.59].entries()) {
    box(5.683, 1.134, z, 0.17, 2.27, 1.56, plum)
    box(5.423, 0.42, z, 0.76, 0.84, 1.56, rust)
    box(5.38, 0.006, z, 0.82, 0.01, 1.6, black)
    for (const [row, y] of [0.84, 1.49, 2.18].entries()) {
      box(5.382, y, z, 0.754, 0.093, 1.56, rust)
      box(5.382, y + 0.041, z, 0.74, 0.011, 1.53, 0xe36338)
      panel(front(4.999, y, z), 0.775, 0.069, 0.024, 0.034, 0x92304b, orange, orange)
      for (let j = 0; j < 3; j++) {
        const t = z + (1 - j) * 0.471
        box(4.966, y - 0.016, t, 0.027, 0.07, 0.326, plum)
        box(4.951, y - 0.01, t, 0.012, 0.044, 0.276, amber)
        box(4.944, y - 0.009, t, 0.006, 0.026, 0.247, cream)
        if (row === 2) continue
        const f = front(5.525, y + 0.336, t)
        quad(f(-0.231, -0.27), f(0.231, -0.27), f(0.231, 0.278), f(-0.231, 0.278), 0xba4222, 0x702036, black, plum)
        if (!b && !row && j > 0) {
          box(5.33, y + 0.127, t, 0.45, 0.159, 0.46, 0xfbaf23)
          box(5.33, y + 0.211, t, 0.38, 0.016, 0.39, 0x985524)
          box(5.33, y + 0.145, t, 0.4, 0.13, 0.026, 0xe09618)
          continue
        }
        const socket = [5.262, y + 0.05, t]
        rod(socket, [5.262, y + 0.061, t], 0.217, gold)
        rod([5.262, y + 0.062, t], [5.262, y + 0.068, t], 0.189, plum)
        explorer(5.251, y + 0.068, t, row ? 3 * b + j : b ? 6 + j : 9)
      }
    }
    for (const s of [-1, 1]) {
      box(5.396, 1.503, z + s * 0.756, 0.77, 1.414, 0.053, 0xc34b40)
      panel(front(4.99, 1.524, z + s * 0.75), 0.044, 0.664, 0.04, 0.017, 0xa42a38, amber, orange)
      for (const v of [0.94, 1.425, 1.587, 2.091]) ball(4.938, v, z + s * 0.75, 0.014, 0.023, 0.023, gold)
    }
    // Six small pickup hatches, each with a colour-matched gel in its
    // own illuminated package, and a raised smiling lock under the handle.
    for (let i = 0; i < 3; i++) {
      const t = z + (1 - i) * 0.489,
        [dark, c, light] = gels[i]
      const f = front(4.996, 0.411, t)
      panel(f, 0.238, 0.357, 0.026, 0.043, 0x762239, orange, rust)
      panel(front(4.958, 0.609, t), 0.194, 0.151, 0.031, 0.036, amber, cream, plum)
      const mote = (u, v, w, h, e, A, B = A) => oval((x, y, d) => f(x + u, y + v, d), w, h, e, A, 9, B)
      mote(0, 0.177, 0.109, 0.103, 0.079, c, dark)
      for (const s of [-1, 1]) {
        mote(0.069 * s, 0.276, 0.025, 0.028, 0.081, c, light)
        mote(0.041 * s, 0.195, 0.019, 0.028, 0.082, black)
        mote(0.041 * s - 0.005, 0.205, 0.006, 0.008, 0.084, white)
        mote(0.047 * s, -0.209, 0.016, 0.021, 0.049, plum)
        mote(0.078 * s, -0.168, 0.025, 0.022, 0.049, gold)
      }
      mote(0, 0.135, 0.028, 0.019, 0.083, plum)
      quad(f(-0.138, 0.088, 0.087), f(-0.11, 0.088, 0.087), f(0.027, 0.303, 0.087), f(0.017, 0.303, 0.087), dark, light, white, c)
      mote(0, -0.222, 0.105, 0.076, 0.042, amber, orange)
      mote(0, -0.248, 0.044, 0.015, 0.049, rust)
      box(4.932, 0.391, t, 0.083, 0.049, 0.291, ink)
      box(4.888, 0.406, t, 0.031, 0.042, 0.241, gold)
      box(4.868, 0.416, t, 0.012, 0.014, 0.21, cream)
      box(4.929, 0.624, t - 0.165, 0.024, 0.094, 0.037, ink)
      ball(4.919, 0.53, t - 0.167, 0.017, 0.024, 0.023, amber)
    }
  }
  // Raised enamel sunset and actual chrome clasp; the lettering borrows
  // the cream-and-teal dip of the tin. Leave the S3 drop medallion clear.
  const sign = front(5.13, 2.644, 6.429)
  for (const z of [5.564, 7.262]) box(5.286, 2.45, z, 0.364, 0.521, 0.064, slate)
  panel(sign, 1.058, 0.335, 0.082, 0.128, 0x793225, steel, plum)
  panel(front(5.035, 2.644, 6.429), 0.988, 0.281, 0.035, 0.102, 0x37192b, 0x20233b, black)
  for (const u of [-0.971, 0.971]) ball(...sign(u, 0, 0.145), 0.023, 0.034, 0.034, amber)
  const mark = plateMat('nightsilk-shop', 768, 192, (a, w) => {
    a.textAlign = 'center'
    a.textBaseline = 'alphabetic'
    a.lineJoin = 'round'
    a.font = 'italic 1000 117px ' + SERIF
    const word = TIN_WORDS.join(''),
      scale = 696 / a.measureText(word).width
    a.translate(w / 2, 0)
    a.scale(scale, 1)
    for (const [y, c, r] of [[143, '#01020d', 14], [138, '#005664', 10], [132, '#1bbdb8', 7], [129, '#fff6c0', 4]]) {
      a.strokeStyle = a.fillStyle = c
      a.lineWidth = r
      a.strokeText(word, 0, y)
      a.fillText(word, 0, y)
    }
    const g = a.createLinearGradient(0, 69, 0, 133)
    g.addColorStop(0, '#fffef9')
    g.addColorStop(0.4, '#ffe7a5')
    g.addColorStop(0.67, '#9effd3')
    g.addColorStop(1, '#00c794')
    a.fillStyle = g
    a.fillText(word, 0, 129)
    for (let i = 0; i < word.length; i++) {
      const px = a.measureText(word.slice(0, i)).width - a.measureText(word).width * 0.5 + 0.21 * a.measureText(word[i]).width
      const len = 13 + 13 * sin(i * 2.14) ** 2
      drip(a, px, 131, len, 7, '#009c81')
      drip(a, px - 1, 130, len, 3, '#37f6c7')
    }
  })
  const letters = new T.Mesh(new T.PlaneGeometry(1.912, 0.485), mark)
  letters.position.copy(V(...L(...sign(0, -0.01, 0.14))))
  letters.rotation.y = -PI / 2
  group.add(letters)
  oval((u, v, d) => sign(u, v + 0.239, d), 0.218, 0.173, 0.101, orange, 20, amber)
  oval((u, v, d) => sign(u, v + 0.217, d), 0.348, 0.025, 0.142, pink, 18, orange)
  for (const s of [-1, 1]) {
    const p = [[0, -0.231], [0.061, -0.337], [0.063, -0.393], [0.032, -0.423], [0, -0.426]].map(([u, v]) => sign(u * s, v, 0.156))
    for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], 0.018, i === 1 ? steel : i === 2 ? white : sky)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(idx)
  const display = new T.Mesh(geo, new T.MeshBasicMaterial({side: T.DoubleSide, vertexColors: true}))
  display.name = 'Nightsilk • gel, portholes and enamel'
  group.add(display)
}
