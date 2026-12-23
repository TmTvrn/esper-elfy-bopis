// The glazed showcase case on the jewelry counter, one vertex-painted mesh.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle, eachPairAround} from '../../../core/lists.mjs'

const PI = Math.PI

// One vertex-painted case, in the same (u,h,v) coordinates as the counter.
// The rear forms, diadem bands, sample wheels and lamps are in atelier-pin-spinner.mjs.
export function buildShowcase({f, FY, WALL, CZ, BAY, DECK}) {
  const pos = [],
    rgb = [],
    colors = new Map(),
    tau = 2 * PI
  const white = '#fffef4',
    ivory = '#ffe4aa',
    gold = '#ffbb51',
    wine = '#410e34',
    ink = '#160c25'
  const brass = ['#79301c', '#cb6022', gold, '#fff1aa'],
    ice = ['#223873', '#4975ee', '#77edff', '#fff9fe']
  const tide = ['#053e67', '#048db4', '#2df3e3', '#d8fffe'],
    dawn = ['#aa241f', '#ff5919', '#ffbe37', '#fff9c1']
  const dusk = ['#44147e', '#9a46ed', '#ef97ff', '#ffecff'],
    rose = ['#8b1149', '#f52664', '#ff9193', '#fff0cc']
  const silver = ['#2a2347', '#72517c', '#d8cce9', white],
    pearl = ['#592e72', '#b28dd2', '#ffd1ef', '#cbffff']
  const opals = [rose, tide, dawn, dusk, ice],
    sides = [-1, 1]

  const flat = (a, b, c = 0) => [a, b, c]
  let place = flat
  function vertex(p, c) {
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    const tint = colors.get(c)
    pos.push(...place(...p))
    rgb.push(tint.r, tint.g, tint.b)
  }
  function tri(a, b, c, A, B = A, C = A) {
    vertex(a, A)
    vertex(b, B)
    vertex(c, C)
  }
  function quad(a, b, c, d, A, B = A, C = A, D = A) {
    tri(a, b, c, A, B, C)
    tri(a, c, d, A, C, D)
  }
  function panel(x, y, z, w, h, a, b, c = a, d = b) {
    quad([x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z], a, b, c, d)
  }
  // A crease carries a narrow specular plane along both stiff wires and soft folds.
  function wire(path, r, p = brass, closed = false) {
    const n = path.length
    const sections = path.map(([x, y, z], i) => {
      const a = path[i - 1] || (closed ? path[n - 1] : path[0]),
        b = path[i + 1] || (closed ? path[0] : path[n - 1])
      const t = Math.atan2(b[1] - a[1], b[0] - a[0]),
        w = Array.isArray(r) ? r[i] : r
      return [[x + w * sin(t), y - w * cos(t), z], [x, y, z + w * 0.8], [x - w * sin(t), y + w * cos(t), z]]
    })
    for (let i = closed ? 0 : 1; i < n; i++) {
      const [a, b, c] = sections[(i + n - 1) % n],
        [d, e, g] = sections[i]
      quad(a, b, e, d, p[0], p[2], p[3], p[1])
      quad(b, c, g, e, p[3], p[2], p[1], p[3])
      if ((Array.isArray(r) ? r[i] : r) > 0.01) quad(a, d, g, c, p[0], p[1], p[0], p[1])
    }
  }
  function hoop(x, y, z, w, h, r, p = brass, n = 10) {
    wire(
      aroundCircle(n, t => [x + w * cos(t), y + h * sin(t), z]),
      r,
      p,
      true,
    )
  }
  // Shallow rose cuts with dark pavilion facets opposite the window highlights.
  function shard(x, y, z, w, h, p, tilt = 0, d = w * 0.66) {
    const P = (u, v, b) => [x + u * cos(tilt) + v * sin(tilt), y + v * cos(tilt) - u * sin(tilt), z + b]
    const top = P(0, h, 0),
      base = P(0, -h, 0),
      waist = aroundCircle(5, t => P(w * sin(t), h * 0.13, d * cos(t)))
    eachPairAround(waist, (a, b, i) => {
      tri(a, b, top, p[i % 2 ? 0 : 2], p[i % 3 ? 2 : 3], p[3])
      tri(a, b, base, p[i % 2 ? 2 : 1], p[i % 3 ? 0 : 2], p[2])
    })
    tri(P(0, 0.13 * h, d), P(0.65 * w, 0.49 * h, 0.37 * d), P(0.12 * w, 0.74 * h, 0.33 * d), white, p[3], p[2])
  }
  function flash(x, y, z, r) {
    eachPairAround(
      aroundCircle(8, (a, i) => [x + r * cos(a) * (i % 2 ? 0.2 : 1), y + r * sin(a) * (i % 2 ? 0.2 : 1), z]),
      (a, b) => tri([x, y, z + 0.003], a, b, white, white, ivory),
    )
  }
  function plinth(x, y, z, w, d, h, p, n = 10, scallop = 0) {
    const rim = t =>
      aroundCircle(n, (a, i) => [x + w * cos(a) * (i % 2 ? 1 - scallop : 1), y + t, z + d * sin(a) * (i % 2 ? 1 - scallop : 1)])
    const bottom = rim(0),
      top = rim(h)
    eachPairAround(top, (a, b, i) => {
      quad(bottom[i], bottom[(i + 1) % n], b, a, p[0], p[1], p[2], p[i % 3 ? 2 : 3])
      tri(a, b, [x, y + h, z], p[3], p[2], p[0])
    })
  }
  const slope = (x, y, z, t) => (a, b, c) => [x + a, y + b * cos(t) - c * sin(t), z + b * sin(t) + c * cos(t)]
  // Polished garnet glass with the caustics of the three displays baked into the inlay.
  const cuts = ['#542041', '#b26057', '#ffcca7', '#76476c', '#482244', '#bd568e', '#733452', '#ffd3a6']
  for (let i = 0; i < 24; i++) {
    const x = -2.25 + i * 0.1875,
      c = cuts[i % 8],
      a = cuts[(i + 1) % 8]
    quad([x, 0.876, 0.915], [x + 0.1875, 0.876, 0.915], [x + 0.1875, 0.876, 0.09], [x, 0.876, 0.09], c, a, wine, ink)
    quad(
      [x, 0.836, 0.921],
      [x + 0.1875, 0.836, 0.921],
      [x + 0.1875, 0.875, 0.921],
      [x, 0.875, 0.921],
      brass[0],
      brass[1],
      i % 4 ? gold : white,
      i % 4 === 1 ? ivory : gold,
    )
  }
  for (const u of BAY) {
    quad([u - 0.68, 0.877, 0.38], [u + 0.62, 0.877, 0.38], [u + 0.51, 0.877, 0.79], [u - 0.56, 0.877, 0.77], ink, ink, wine, '#57233c')
    for (const s of sides)
      wire([[u - 0.57, 0.5 + s * 0.139, 0.916], [u + 0.57, 0.5 + s * 0.139, 0.916]], 0.006)
  }
  // Glass Grove. Seven forked lamp buds arranged around a curved champagne stem.
  place = (x, y, z) => [x - 1.5, 1.284 + y, 0.46 + z]
  plinth(0, 0, 0, 0.216, 0.18, 0.027, brass, 14)
  plinth(0, 0.027, 0, 0.146, 0.124, 0.022, brass, 12)
  wire(
    [[0, 0.045, 0], [-0.024, 0.135, 0], [-0.03, 0.32, 0], [0.008, 0.53, 0], [0.026, 0.697, 0], [0.007, 0.88, 0]],
    [0.105, 0.046, 0.033, 0.027, 0.019, 0.013],
  )
  const branch = [
    [[-0.025, 0.305, 0], [-0.135, 0.485, 0.012], [-0.29, 0.56, 0.019], [-0.48, 0.574, 0.02], -1.33, dawn],
    [[-0.135, 0.485, 0.012], [-0.193, 0.625, 0], [-0.26, 0.676, -0.033], [-0.356, 0.727, -0.026], -0.88, dusk],
    [[0.008, 0.53, 0], [-0.072, 0.65, 0], [-0.118, 0.746, 0.023], [-0.168, 0.825, 0.028], -0.47, tide],
    [[0.026, 0.697, 0], [0.015, 0.79, 0], [0.007, 0.88, 0], [0.003, 0.952, 0], -0.08, dusk],
    [[0.008, 0.53, 0], [0.128, 0.659, 0.024], [0.185, 0.766, 0.028], [0.211, 0.846, 0.017], 0.44, dawn],
    [[-0.027, 0.335, 0], [0.11, 0.521, 0], [0.273, 0.644, 0], [0.361, 0.724, 0], 0.86, tide],
    [[0.273, 0.644, 0], [0.35, 0.645, -0.01], [0.412, 0.624, -0.034], [0.488, 0.625, -0.044], 1.35, dusk],
  ]
  for (const [a, b, c, e, t, p] of branch) {
    wire([a, b, c, e], [0.021, 0.018, 0.014, 0.011])
    const P = (u, h, v = 0) => [e[0] + u * cos(t) + h * sin(t), e[1] + h * cos(t) - u * sin(t), e[2] + v]
    const body = e[1] > 0.94 ? 1.19 : e[0] > 0.47 ? 0.72 : 1
    const cup = aroundCircle(8, a => P(0.044 * cos(a), 0.047, 0.044 * sin(a)))
    eachPairAround(cup, (l, r, i) => {
      const B = k => P(0.019 * cos((k * PI) / 4), 0, 0.019 * sin((k * PI) / 4))
      quad(B(i), B(i + 1), r, l, brass[0], gold, i % 3 ? gold : white, brass[1])
    })
    for (const s of sides) {
      const R = (u, y, v = 0) => P(u * s * body, 0.045 + y * body, v * body)
      const A = R(0.034, 0),
        B = R(0.092, 0.074),
        C = R(0.066, 0.234),
        D = R(0.024, 0.256),
        E = R(0.016, 0.112),
        F = R(0, 0.082, 0.067)
      const G = R(0.048, 0.105, 0.071),
        H = R(0.036, 0.231, 0.041),
        I = R(0, 0, 0.033)
      tri(A, B, G, p[3], p[0], p[2])
      tri(A, G, I, p[2], white, p[3])
      tri(I, F, G, ivory, white, p[2])
      quad(B, C, H, G, p[0], p[2], p[3], p[1])
      tri(C, H, D, white, p[1], p[3])
      quad(D, E, G, H, p[2], p[0], p[2], white)
      tri(E, F, G, p[1], white, p[2])
      const back = R(0.035, 0.109, -0.058)
      for (const [a, b] of [[A, B], [B, C], [C, D], [D, E], [E, A]])
        tri(a, b, back, p[2], p[3], p[0])
      wire([B, C, D], 0.003, [p[1], p[2], p[3], white])
      wire([R(0.014, 0.012, 0.055), R(0.006, 0.075, 0.073), R(0.014, 0.103, 0.056)], 0.004)
    }
  }
  for (const [x, y, h, p] of [[-0.43, 0.576, 0.236, tide], [-0.333, 0.587, 0.16, dusk], [0.414, 0.628, 0.137, dawn]]) {
    wire([[x, y, 0.032], [x, y - h + 0.068, 0.03]], 0.004)
    hoop(x, y - h + 0.055, 0.03, 0.017, 0.019, 0.004)
    shard(x, y - h, 0.032, 0.032, 0.057, p)
  }
  place = slope(-1.52, DECK + 0.155, 0.48, -1.08)
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 5; i++) {
      const x = -0.268 + i * 0.09,
        y = 0.091 - j * 0.18
      panel(x, y, 0.029, 0.043, 0.086, ink, '#593150', wine, ink)
      shard(x, y, 0.049, 0.036, 0.076, opals[(i + j) % 5], 0.18, 0.023)
    }
  for (const s of sides)
    wire([[0.162, 0.046, 0.037], [0.203 + s * 0.012, 0.08, 0.04], [0.281 + s * 0.017, 0.168, 0.038]], 0.008)
  hoop(0.193, -0.084, 0.045, 0.047, 0.056, 0.012)
  for (let i = 0; i < 5; i++) {
    const x = 0.132 + i * 0.009
    quad(
      [x, -0.19, 0.032],
      [x + 0.009, -0.19, 0.032],
      [x + 0.086, -0.031, 0.032],
      [x + 0.077, -0.031, 0.032],
      ink,
      ink,
      opals[i][2],
      opals[i][2],
    )
  }
  shard(0.281, -0.101, 0.052, 0.031, 0.072, dusk, -0.1)
  // Virelight. A ridged pin on a swivel, with an actual loose loop on the velvet.
  place = slope(0, DECK + 0.215, 0.49, -0.94)
  panel(0, 0, 0.034, 0.369, 0.269, '#08232f', '#067573', '#042229', '#137272')
  eachPairAround(
    aroundCircle(24, t => [0.281 * cos(t), 0.24 * sin(t) - 0.021, 0.035]),
    (a, b, i) => {
      tri(a, b, [0, 0, 0.035], i > 12 ? '#523622' : '#063738', '#061921', '#030d13')
    },
  )
  const chain = new T.CatmullRomCurve3(
    [
      [0.11, 0.159, 0.057],
      [0.274, 0.163, 0.044],
      [0.272, 0.028, 0.044],
      [0.328, -0.134, 0.044],
      [0.285, -0.198, 0.044],
      [0.172, -0.143, 0.044],
      [0.11, -0.085, 0.047],
    ].map(p => new T.Vector3(...p)),
  )
  const links = chain.getSpacedPoints(29)
  links.forEach(({x, y, z}, i) => {
    const tangent = chain.getTangentAt(i / 29),
      h = i % 2 ? 0.004 : 0.009
    const edge = t => [x + 0.016 * cos(t) * tangent.x - h * sin(t) * tangent.y, y + 0.016 * cos(t) * tangent.y + h * sin(t) * tangent.x, z]
    wire(aroundCircle(6, edge), 0.0034, brass, true)
  })
  // Slight turn about the bearing reveals the fluted edge. The pad stays fixed.
  const mount = place
  place = (x, y, z) => mount(x * 0.996 + z * 0.085, y, z * 0.996 - x * 0.085)
  const radial = (a, r, z) => [r * cos(a), r * sin(a), z]
  for (let i = 0; i < 72; i++) {
    const t = (i * tau) / 72,
      b = ((i + 1) * tau) / 72,
      r = i % 2 ? 0.244 : 0.237
    const a0 = radial(t, r, 0.051),
      b0 = radial(b, i % 2 ? 0.237 : 0.244, 0.051)
    const a1 = radial(t + 0.018, r, 0.1),
      b1 = radial(b + 0.018, i % 2 ? 0.237 : 0.244, 0.1)
    quad(a0, b0, b1, a1, i % 2 ? brass[0] : gold, brass[0], i % 2 ? brass[1] : ivory, i % 2 ? gold : white)
    const mid = radial(t + 0.018, 0.222, 0.106),
      midB = radial(b + 0.018, 0.222, 0.106)
    quad(a1, b1, midB, mid, brass[1], i % 4 ? gold : ivory, gold, ivory)
    tri(mid, midB, [0, 0, 0.106], '#0a1021', '#100917', '#004a51')
  }
  for (let j = 0; j < 24; j++) {
    const t = (j * PI) / 12,
      a = t + (j % 2 ? -0.042 : 0.042)
    wire([radial(t, 0.104, 0.109), radial(t, 0.14, 0.109), radial(a, 0.156, 0.109), radial(a, 0.204, 0.109)], 0.0035)
    if (j % 6 !== 4) shard(...radial(t, 0.105, 0.113), 0.009, 0.011, tide)
    shard(...radial(a, 0.204, 0.112), 0.008, 0.008, brass)
  }
  for (let j = 0; j < 14; j++) {
    const t = (j * tau) / 14,
      a = t + tau / 14
    const A = radial(t, 0.066, 0.11),
      B = radial(a, 0.066, 0.11)
    quad(A, B, radial(a, 0.104, 0.108), radial(t, 0.104, 0.108), '#00fbd6', '#148a8f', '#05202b', '#042027')
    const C = radial(a, 0.047, 0.145),
      D = radial(t, 0.047, 0.145)
    quad(A, B, C, D, '#16cbd2', j % 3 ? '#005785' : '#31ffe8', j % 2 ? '#4dffea' : '#047593', '#00fadd')
    tri(C, D, [0, 0, 0.159], j < 7 ? '#006091' : '#5dfefa', '#02c6cc', '#20ffe6')
  }
  flash(-0.029, 0.029, 0.153, 0.019)
  tri([0, -0.23, 0.115], [-0.026, -0.261, 0.11], [0.026, -0.261, 0.11], white, brass[1], gold)
  place = flat

  // Hinged Calyx lids. Each different enamel profile is cut into the lid itself.
  for (let i = 0; i < 3; i++) {
    const x = 1.04 + i * 0.46,
      p = [dawn, tide, dusk][i],
      face = [['#c44344', '#ffa17a', '#fff8ba'], ['#20245e', '#3f74ca', '#62fbfb'], ['#77207b', '#d98deb', '#ffe7ff']][i]
    const mirror = i === 0 ? 1 : -1
    const P = (u, v, d = 0) => [x + u * mirror, 1.344 + v, 0.682 - v * 0.145 + d]
    const paint = (a, b, c, r, s = r, t = r) => tri(P(...a), P(...b), P(...c), r, s, t)
    const frame = s => [P(-s, -0.179), P(s, -0.179), P(s, 0.146), P(-s, 0.146)]
    quad(...frame(0.195), wine, p[0], ink, p[0])
    wire(frame(0.193), 0.009, brass, true)
    // Neck, pointed jaw and brow. Deeply shaded back edges and a lit cheek.
    const cheek = [0.009, 0.023, 0.007]
    const outline = [
      [-0.078, 0.052, 0.002],
      [-0.006, 0.098, 0.002],
      [0.062, 0.071, 0.002],
      [0.106, 0.017, 0.002],
      [0.128, 0.001, 0.002],
      [0.095, -0.003, 0.002],
      [0.083, -0.038, 0.002],
      [-0.001, -0.029, 0.002],
      [-0.057, -0.014, 0.002],
    ]
    eachPairAround(outline, (a, b, j) => paint(a, b, cheek, face[j > 5 ? 0 : 1], face[j < 5 ? 2 : 1], face[2]))
    paint([-0.039, 0.006, 0.001], [0.046, -0.129, 0.001], [-0.105, -0.128, 0.001], face[1], face[2], p[0])
    paint([-0.158, -0.128, 0.004], [0.061, -0.054, 0.004], [0.113, -0.128, 0.004], p[0], gold, ivory)
    paint([-0.013, 0.034, 0.011], [0.084, 0.026, 0.011], [0.047, 0.008, 0.011], ink, ink, p[0])
    shard(...P(0.052, 0.023, 0.012), 0.009, 0.009, brass)
    paint([0.064, -0.011, 0.01], [0.095, -0.009, 0.01], [0.084, -0.018, 0.01], ink, rose[0], rose[1])
    if (i === 0) {
      for (let k = 0; k < 5; k++)
        paint([-0.01, 0.069, 0.011], [-0.174, 0.124 - k * 0.067, 0.011], [-0.073, 0.02 - k * 0.033, 0.011], ivory, rose[1], dawn[0])
      flash(...P(-0.147, 0.099, 0.012), 0.029)
    } else if (i === 1) {
      wire(
        [
          [0.083, 0.064],
          [-0.004, 0.11],
          [-0.112, 0.066],
          [-0.142, -0.029],
          [-0.102, -0.077],
          [-0.07, -0.036],
          [-0.092, -0.012],
        ].map(a => P(...a, 0.014)),
        [0.005, 0.022, 0.043, 0.03, 0.016, 0.01, 0.002],
        tide,
      )
      hoop(...P(0.147, 0.103, 0.01), 0.021, 0.016, 0.004)
    } else {
      for (const s of sides)
        wire(
          [[s * 0.045, 0.059], [s * 0.09, 0.086], [s * 0.092, 0.119], [s * 0.064, 0.135]].map(a => P(...a, 0.011)),
          [0.022, 0.018, 0.01, 0.002],
          [ink, '#4c146b', '#993cbd', '#fff0ff'],
        )
      wire([P(0.138, 0.123, 0.01), P(0.149, 0.091, 0.01), P(0.169, 0.094, 0.01)], [0.002, 0.009, 0.002])
    }
    for (const s of sides) wire([P(0.17 * s, 0.145), P(0.176 * s, 0.145, -0.029), P(0.176 * s, -0.18, -0.029), P(0.168 * s, -0.18)], 0.012)
    for (let j = 0; j < 2; j++) shard(...P(-0.045 + j * 0.043, 0.081, 0.022), 0.017, 0.027 + j * 0.008, p, (j - 0.5) * 0.51)
    wire([P(-0.18, -0.167, 0.005), P(0.18, -0.167, 0.005)], 0.014)
    // Low-cut side settings follow the existing central Calyx peaks.
    for (const s of sides) {
      shard(x + s * 0.103, 1.157, 0.836, 0.043, [0.077, 0.094, 0.082][i], p, s * [0.76, 0.38, 0.2][i])
      shard(x + s * 0.148, 1.123, 0.775, 0.022, 0.056, [rose, ice, dusk][i], s * 0.56)
      wire([[x + s * 0.184, 0.96, 0.796], [x + s * 0.184, 0.975, 0.834], [x + s * 0.184, 0.941, 0.853]], 0.009, p)
    }
  }
  // Six separate settings on the existing strings of pearls. Their lowest
  // drops sit above the city and between the towers, not on the glazing.
  for (let j = 0; j < 6; j++) {
    const x = -1.87 + j * 0.751,
      p = [rose, tide, dawn, rose, ice, dawn][j]
    const P = (u, y, d = 0) => [x + u, 1.592 + y, 0.513 + d - 0.18 * Math.abs(u)]
    for (const s of sides) {
      wire(
        [P(s * 0.172, 0.212, -0.12), P(s * 0.114, 0.158, -0.065), P(s * 0.073, 0.098, -0.029), P(0, 0.049)],
        0.005,
        j === 3 ? silver : brass,
      )
      for (let k = 0; k < 3; k++) {
        const a = P(s * (0.052 + k * 0.036), 0.08 + k * 0.036, -k * 0.029)
        hoop(...a, 0.022, 0.018, 0.004, j === 3 ? silver : brass, 6)
        if (j === 1 || j === 5) shard(...a, 0.023, 0.032, p, s * 0.21)
      }
    }
    if (!j) {
      for (let k = 0; k < 3; k++) {
        const y = 0.095 - k * 0.065
        wire(
          [P(0.084, y + 0.031, 0.009), P(0.045, y - 0.027, 0.018), P(-0.024, y - 0.054, 0.023), P(-0.146 + k * 0.044, y - 0.04, 0.005)],
          [0.022, 0.03, 0.021, 0.002],
          rose,
        )
      }
    } else if (j === 2) {
      for (let k = 0; k < 8; k++) {
        const t = (k * PI) / 4
        shard(...P(0.066 * sin(t), 0.045 + 0.065 * cos(t), 0.018), 0.023, 0.057, dawn, t)
      }
      wire([P(0, 0.045, 0.029), P(0.02, -0.133, 0.029)], 0.004)
      shard(...P(0.021, -0.134, 0.027), 0.018, 0.035, dawn)
    } else if (j === 3) {
      for (const s of sides) shard(...P(0.046 * s, 0.026 * s, 0.028), 0.044, 0.108, s === 1 ? rose : dusk, 0.23)
    } else if (j === 4) {
      const spiral = Array.from({length: 23}, (_, k) =>
        P((0.11 - 0.0045 * k) * cos(k * 0.55), 0.011 + (0.107 - 0.0045 * k) * sin(k * 0.55), 0.029),
      )
      wire(spiral, 0.019, tide)
      for (let k = 0; k < 6; k++) shard(...P(0.134 * cos(k * 1.047), 0.014 + 0.112 * sin(k * 1.047)), 0.021, 0.021, pearl)
    } else {
      shard(...P(0, -0.019, 0.014), 0.062, 0.113, p)
      if (j === 5)
        for (const s of sides)
          for (let k = 0; k < 3; k++)
            shard(...P(s * (0.061 + 0.043 * k), 0.016 + 0.035 * k, 0.018), 0.022, 0.066, rose, s * (0.18 + k * 0.37))
    }
    if (j !== 4) shard(...P(0, 0.063, 0.064), 0.027, 0.033, brass)
    // Gold pendant clips on the footplates.
    for (const s of sides) {
      const u = x + s * 0.117
      wire([[u, 1.393, 0.435], [u, 1.47, 0.435], [u + s * 0.026, 1.47, 0.455]], 0.003)
      shard(u + s * 0.026, 1.437, 0.455, 0.013, 0.032, p)
    }
  }

  // The little city is set into the front 9 cm of the rear ledge. Narrow
  // towers rise through the gaps and the wheel sightlines stay open.
  function tower(x, z, h, r, p) {
    const y = 1.366,
      foot = aroundCircle(6, t => [x + r * cos(t), y, z + r * sin(t)])
    const roof = foot.map(([a, b, c]) => [a, b + h * 0.68, c])
    eachPairAround(foot, (a, b, i) => {
      const A = roof[i],
        B = roof[(i + 1) % 6]
      quad(a, b, B, A, p[0], p[2], p[i % 2 ? 1 : 2], p[3])
      tri(A, B, [x + 0.006, y + h, z], p[i % 2 ? 1 : 2], p[i % 2 ? 3 : 0], white)
    })
    plinth(x, y + h * 0.655, z, r * 1.13, r * 1.13, 0.008, brass, 6)
    for (let k = 0; k < (h > 0.186 ? 3 : 2); k++)
      for (const s of sides) {
        const a = x + s * r * 0.35,
          b = y + 0.013 + k * h * 0.19
        const win = ([u, v]) => [a + u, b + v, z + 0.888 * r]
        const col = (s + k) % 2 ? '#ff9b2d' : '#ffed94'
        tri(win([-0.006, 0]), win([0.006, 0]), win([0, h * 0.177]), col, col, white)
      }
  }
  for (const [i, x] of [-2.105, -1.516, -0.758, 0.012, 0.739, 1.48].entries()) {
    const z = 0.447
    plinth(x, 1.339, z, 0.173, 0.077, 0.027, pearl, 18, 0.18)
    const tall = [0.224, 0.262, 0.316, 0.156, 0.258, 0.214][i]
    tower(x - 0.054, z, tall, 0.041, i % 2 ? dusk : ice)
    tower(x - 0.118, z + 0.008, tall * 0.53, 0.027, pearl)
    tower(x + 0.038, z + 0.019, tall * 0.635, 0.033, ice)
    tower(x + 0.102, z + 0.01, tall * 0.43, 0.026, dusk)
    wire(
      [[x - 0.052, 1.378 + tall * 0.41, z], [x + 0.006, 1.373 + tall * 0.32, z + 0.01], [x + 0.045, 1.378 + tall * 0.32, z + 0.02]],
      0.005,
    )
    // Pendant gardens in miniature beneath the skyline
    for (let k = 0; k < 3; k++) {
      const u = x - 0.021 + k * 0.029,
        h = 1.414 - (k % 2) * 0.016
      wire([[u, 1.361, 0.492], [u, h, 0.492]], 0.004)
      for (const s of sides) shard(u + s * 0.009, h, 0.492, 0.017, 0.013, rose, s * 0.6)
    }
  }
  // A bead tram travels the catenary to a crescent observatory.
  const track = Array.from({length: 13}, (_, i) => [-0.804 + 0.067 * i, 1.495 - 0.083 * sin((PI * i) / 12), 0.53])
  wire(track, 0.004)
  wire([track[7], [-0.335, 1.383, 0.535]], 0.004)
  plinth(-0.335, 1.37, 0.536, 0.049, 0.024, 0.026, brass, 8)
  panel(-0.335, 1.387, 0.56, 0.027, 0.008, ivory, '#ff7423')
  for (const s of sides)
    wire([[0.16 + s * 0.036, 1.338, 0.47], [0.16 + s * 0.059, 1.522, 0.47]], 0.005)
  plinth(0.16, 1.506, 0.47, 0.111, 0.055, 0.022, brass, 12)
  wire(
    [[0.209, 1.632, 0.47], [0.161, 1.643, 0.47], [0.122, 1.609, 0.47], [0.13, 1.564, 0.47], [0.175, 1.544, 0.47], [0.218, 1.568, 0.47]],
    [0.002, 0.014, 0.021, 0.02, 0.014, 0.002],
  )
  flash(0.191, 1.593, 0.483, 0.018)
  for (const x of [-0.12, 1.38]) {
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4
      wire([[x, 1.56, 0.398], [x + 0.076 * cos(a), 1.56 + 0.114 * sin(a), 0.397]], 0.0027)
    }
    hoop(x, 1.56, 0.398, 0.087, 0.122, 0.006, brass, 16)
  }
  wire([[-2.212, 1.341, 0.538], [2.213, 1.341, 0.538]], 0.005, tide)
  for (const x of [-2.16, -0.749, 0.762, 1.518]) {
    tri([x, 1.397, 0.539], [x + 0.137, 1.869, 0.539], [x + 0.02, 1.438, 0.539], '#79ece1', '#fff5db', '#b0a7da')
  }

  // The folded glass valance has a dark return to silhouette the gold header.
  const spectral = ['#573074', '#b84298', '#ff8c86', '#ffda96', '#73ddff', '#6369cc', '#cf70f0']
  for (let k = 0; k < 4; k++) {
    const x = -2.37 + k * 1.185
    const tip = [x + 0.48, 2.603, 0.102],
      fold = [x + 0.53, 2.886, 0.29]
    for (let j = 0; j < 9; j++) {
      const edge = a => [x + (1.185 * a) / 9, 3.21 + 0.092 * cos(a), 0.28 + 0.23 * sin((a * PI) / 9)]
      const a = edge(j),
        b = edge(j + 1),
        p = spectral[(j + k) % 7],
        q = spectral[(j + k + 1) % 7]
      const mid = [(a[0] + fold[0]) * 0.5, 2.842 + 0.058 * sin(j), 0.226 + 0.069 * cos(j)]
      tri(a, b, mid, p, q, spectral[(j + 3) % 7])
      tri(tip, a, mid, wine, p, q)
      tri(tip, mid, b, brass[1], p, q)
      if (j % 4 === 0) wire([tip, a], 0.009)
    }
    const a = [x, 2.604, 0.105],
      b = [x + 1.185, 2.604, 0.105]
    tri(a, tip, [x, 3.21, 0.277], wine, brass[1], spectral[k])
    tri(b, tip, [x + 1.185, 3.12, 0.279], wine, brass[1], spectral[k + 1])
    wire([a, b], 0.012)
  }
  // Opaline looks back along the counter. Her fingers and the crest are
  // turned into the space above the end case, clear of the spinner.
  place = (x, y, z) => [2.131 + 0.655 * x - 0.756 * z, 1.744 + y - 0.11 * x, 0.649 + 0.756 * x + 0.655 * z]
  function opalBody(rows, n) {
    let last
    for (const [x, y, z, w, d] of rows) {
      const row = aroundCircle(n, t => [x + w * cos(t), y, z + d * sin(t)])
      if (last)
        eachPairAround(row, (a, b, i) => {
          const l = last[i],
            r = last[(i + 1) % n]
          const lit = i < n / 2
          quad(l, r, b, a, lit ? pearl[1] : pearl[0], pearl[1], lit ? pearl[2] : pearl[1], lit ? pearl[3] : pearl[2])
        })
      last = row
    }
  }
  opalBody(
    [
      [0, -0.383, -0.039, 0.116, 0.055],
      [0, -0.292, -0.03, 0.137, 0.087],
      [0, -0.175, -0.02, 0.161, 0.073],
      [0, -0.11, -0.015, 0.086, 0.056],
    ],
    10,
  )
  opalBody(
    [
      [0.316, -0.231, -0.081, 0.005, 0.007],
      [0.245, -0.125, -0.09, 0.057, 0.067],
      [0.194, 0.062, -0.088, 0.122, 0.121],
      [0.141, 0.19, -0.09, 0.138, 0.112],
      [0.124, 0.236, -0.094, 0.074, 0.071],
      [0.109, 0.247, -0.09, 0.004, 0.004],
    ],
    11,
  )
  opalBody(
    [
      [-0.025, -0.123, 0, 0.085, 0.085],
      [0, -0.097, 0, 0.184, 0.123],
      [0, -0.027, 0, 0.244, 0.157],
      [0.006, 0.042, 0, 0.222, 0.157],
      [0.015, 0.122, -0.01, 0.156, 0.107],
      [0.032, 0.154, -0.02, 0.082, 0.058],
      [0.04, 0.161, -0.02, 0.009, 0.004],
    ],
    14,
  )
  for (const s of sides) {
    const P = (x, y, z) => [s * x, y, z]
    const a = P(0.037, -0.018, 0.16),
      b = P(0.169, 0.039, 0.132),
      c = P(0.108, 0.041, 0.152),
      d = P(0.124, -0.017, 0.145)
    quad(a, c, b, d, '#52102c', '#b11d25', '#531345', '#631139')
    quad(
      P(0.051, -0.011, 0.162),
      P(0.104, 0.029, 0.157),
      P(0.158, 0.032, 0.139),
      P(0.117, -0.01, 0.15),
      '#ffb811',
      '#ea2810',
      '#ff6811',
      '#ffb233',
    )
    shard(...P(0.098, 0.007, 0.161), 0.008, 0.016, dawn, s * 0.26)
    flash(...P(0.111, 0.018, 0.166), 0.007)
    for (let i = 0; i < 3; i++) shard(...P(0.134 + 0.021 * i, -0.04 + 0.012 * i, 0.129 - 0.011 * i), 0.006, 0.008, brass)
  }
  tri([-0.051, -0.04, 0.157], [0.041, -0.041, 0.157], [-0.007, -0.078, 0.147], ink, ink, '#165747')
  tri([-0.031, -0.054, 0.16], [0.021, -0.057, 0.159], [-0.006, -0.071, 0.159], '#19e1b4', '#6aff7c', '#73ffbb')
  for (let j = 0; j < 3; j++) shard(-0.005, 0.028 + j * 0.034, 0.161 - j * 0.011, 0.008, 0.009, pearl)
  wire(
    [[-0.143, -0.299, 0.044], [-0.041, -0.253, 0.088], [0.063, -0.188, 0.071], [0.133, -0.163, 0.028]],
    [0.031, 0.039, 0.036, 0.019],
    silver,
  )
  wire([[-0.137, -0.329, 0.034], [0.003, -0.307, 0.072], [0.123, -0.191, 0.053]], [0.023, 0.029, 0.022], silver)
  shard(0.11, -0.177, 0.089, 0.022, 0.023, brass)
  wire(
    [[0.115, -0.177, -0.011], [0.194, -0.231, 0.005], [0.214, -0.107, 0.058], [0.186, 0.009, 0.104]],
    [0.043, 0.036, 0.024, 0.029],
    pearl,
  )
  for (let j = 0; j < 3; j++)
    wire([[0.193, 0.013, 0.11], [0.16, 0.047 + j * 0.012, 0.13], [0.105, 0.06 + j * 0.016, 0.144]], [0.012, 0.009, 0.004], pearl)
  wire([[-0.117, -0.176, 0], [-0.166, -0.24, 0.037], [-0.219, -0.182, 0.12], [-0.219, -0.054, 0.16]], [0.049, 0.039, 0.026, 0.017], pearl)
  for (let j = 0; j < 4; j++) {
    const a = j * 0.416 - 0.63,
      x = -0.219 + 0.041 * sin(a * 2),
      y = -0.009 + 0.009 * cos(a)
    wire([[-0.219, -0.055, 0.16], [x, -0.029, 0.17], [x, y, 0.18]], [0.019, 0.012, 0.007], pearl)
    shard(x + 0.066 * sin(a), y + 0.067 * cos(a), 0.18, 0.022, 0.08, [rose, dawn, tide, ice][j], a)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
  mesh.position.copy(V(WALL, FY, CZ))
  mesh.rotation.y = f.ry
  mesh.name = 'Glass Grove · night market in crystal, Virelight, Calyx and Opaline'
  ctx.groups.jewelry2.add(mesh)
}
