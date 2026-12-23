// The lantern launch. Plan coordinates throughout, +z towards the hotel.
import * as T from 'three'
import {ctx, cos, sin} from '../core/scene-context.mjs'
import {addScaled, cross} from '../core/points.mjs'
import {aroundCircle} from '../core/lists.mjs'
import {tau} from '../core/math.mjs'
import {cachedTriple} from '../core/colors.mjs'

const pi = Math.PI,
  sides = [-1, 1],
  up = [0, 1, 0]
const navy = '#26183f',
  ink = '#17112e',
  plum = '#55284e',
  violet = '#583687',
  mulberry = '#7f1e5a',
  crimson = '#c82055',
  rose = '#df245e',
  peach = '#ff9575'
const brass = '#ac5027',
  gold = '#ffac35',
  amber = '#ffc94d',
  sun = '#fff685',
  cream = '#fff4bc',
  white = '#ffffff'
const petrol = '#144363',
  teal = '#009298',
  aqua = '#1de4dc',
  ice = '#4bf9ed',
  mint = '#acffe4'
const sub = (p, q) => addScaled(p, q, -1),
  mix = (p, q, s) => addScaled(p, sub(q, p), s)
const unit = p => p.map(x => x / (Math.hypot(...p) || 1))

const noise = i => 0.5 + 0.5 * sin(17.61 * i + cos(4.53 * i))

export function buildFerryLanding() {
  const site = ctx.group('Site'),
    people = ctx.group('peopleSite')
  const palette = new Map()
  const shade = (c, m) => cachedTriple(c).map(v => Math.min(1, v * m))
  const pos = [],
    color = [],
    glass = [],
    translucent = []
  let world = p => p
  function at(x, y, z, angle, s, fn) {
    const parent = world,
      u = cos(angle),
      v = sin(angle)
    world = ([i, j, k]) => parent([x + s * (i * u - k * v), y + s * j, z + s * (i * v + k * u)])
    fn()
    world = parent
  }
  function tri(a, b, c, A, B = A, C = A) {
    pos.push(...world(a), ...world(b), ...world(c))
    color.push(...cachedTriple(A), ...cachedTriple(B), ...cachedTriple(C))
  }
  function quad(a, b, c, d, A, B = A, C = A, D = A) {
    tri(a, b, c, A, B, C)
    tri(c, d, a, C, D, A)
  }
  function filter(a, b, c, A, B = A, C = A) {
    glass.push(...world(a), ...world(b), ...world(c))
    translucent.push(...A, ...B, ...C)
  }
  function flush(g, name) {
    for (const [points, colors, alpha] of [[pos, color, false], [glass, translucent, true]]) {
      if (!points.length) continue
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, alpha ? 4 : 3))
      const m = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, transparent: alpha, depthWrite: !alpha})
      m.forceSinglePass = true
      const o = new T.Mesh(geo, m)
      o.name = name + (alpha ? ' · glass and shadows' : '')
      o.scale.z = -1
      g.add(o)
      points.length = colors.length = 0
    }
  }
  function shadow(x, y, z, w, d, o = 0.6, c = navy) {
    const ring = aroundCircle(12, a => [x + cos(a) * w, y, z + sin(a) * d])
    ring.forEach((p, i) =>
      filter([x, y, z], p, ring[(i + 1) % 12], [...cachedTriple(c), o], [...cachedTriple(c), 0], [...cachedTriple(c), 0]),
    )
  }
  // Soft radial translucent pool for cyan hover-drive reflections and warm lantern spill.
  function glowDisc(x, y, z, w, d, cIn, cOut, aIn, aOut = 0, n = 12) {
    const ring = aroundCircle(n, a => [x + cos(a) * w, y, z + sin(a) * d])
    const ci = [...cachedTriple(cIn), aIn],
      co = [...cachedTriple(cOut), aOut]
    ring.forEach((p, i) => filter([x, y, z], p, ring[(i + 1) % n], ci, co, co))
  }
  function belt(a, b, c, d = c) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length,
        f = 0.77 + 0.24 * cos((tau * (i + 0.5)) / a.length + 1.4)
      quad(a[i], a[j], b[j], b[i], shade(c, f), shade(c, f * 0.9), shade(d, f), shade(d, f * 1.09))
    }
  }
  function lathe([x, y, z], tbl, n = 8) {
    let prev, base, lo
    for (const [h, w, d, c, u = 0, v = 0] of tbl) {
      const pt = [x + u, y + h, z + v],
        row = w ? aroundCircle(n, a => addScaled(pt, [w * cos(a), 0, d * sin(a)])) : null
      if (lo) {
        if (prev && row) belt(prev, row, lo, c)
        else
          (prev || row).forEach((p, i, list) =>
            tri(p, list[(i + 1) % n], prev ? pt : base, prev ? lo : c, shade(prev ? lo : c, 0.83), prev ? c : lo),
          )
      }
      prev = row
      base = pt
      lo = c
    }
  }
  function gem(p, w, h, d, c, t = shade(c, 1.38), n = 7) {
    if (Math.max(w, h, d) < 0.069) {
      lathe(p, [[-h, 0, 0, shade(c, 0.47)], [0, w, d, c], [h, 0, 0, t]], Math.min(n, 5))
      return
    }
    lathe(
      p,
      [
        [-h, 0, 0, shade(c, 0.4)],
        [-0.48 * h, 0.85 * w, 0.85 * d, shade(c, 0.7)],
        [0.22 * h, w, d, c],
        [0.73 * h, 0.73 * w, 0.73 * d, t],
        [h, 0, 0, t],
      ],
      n,
    )
  }
  function box([x, y, z], w, h, d, c, t = shade(c, 1.1)) {
    const a = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => [x + (i * w) / 2, y - h / 2, z + (j * d) / 2]),
      b = a.map(p => addScaled(p, up, h))
    belt(a, b, shade(c, 0.63), c)
    quad(...a, shade(c, 0.48))
    quad(...b, t)
  }
  function wire(pts, r, c, n = 4) {
    let prev, v
    pts.forEach((p, i) => {
      const t = unit(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]))
      const u = unit(cross(t, v || (Math.abs(t[1]) > 0.9 ? [1, 0, 0] : up)))
      v = cross(u, t)
      const ring = aroundCircle(n, a => addScaled(addScaled(p, u, r * cos(a)), v, r * sin(a)))
      if (prev) belt(prev, ring, c, shade(c, 1.25))
      prev = ring
    })
  }
  function blade(a, b, v, c, t = cream, offset = [0, 0.07, -0.04]) {
    const center = addScaled(mix(a, b, 0.42), offset),
      m = addScaled(center, offset)
    for (const s of sides) {
      const q = addScaled(center, v, s),
        f = shade(c, s === 1 ? 0.73 : 1.14)
      tri(a, q, m, shade(c, 0.45), f, t)
      tri(m, q, b, c, f, t)
      tri(a, q, b, c, f, t)
    }
  }
  // Faceted wrought-brass hanging lantern with glowing amber-white core and soft halo shell.
  function lantern(x, y, z, r, halo = false) {
    at(x, y, z, 0, r, () => {
      lathe(
        [0, 0, 0],
        [
          [-0.68, 0, 0, gold],
          [-0.5, 0.09, 0.09, brass],
          [-0.43, 0.13, 0.13, gold],
          [0.07, 0.52, 0.52, sun],
          [0.13, 0.55, 0.55, amber],
          [0.36, 0.15, 0.15, brass],
          [0.43, 0.09, 0.09, gold],
          [0.49, 0, 0, sun],
        ],
        6,
      )
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6,
          b = a + tau / 6,
          p = (h, d) => [cos(a) * d, h, sin(a) * d],
          q = (h, d) => [cos(b) * d, h, sin(b) * d]
        tri(p(-0.42, 0.13), p(0.08, 0.53), p(0.01, 0.54), amber, white, cream)
        tri(p(-0.44, 0.12), p(0.08, 0.53), q(0.08, 0.53), amber, i % 2 ? white : cream, i % 2 ? sun : amber)
        tri(p(0.08, 0.53), q(0.08, 0.53), p(0.35, 0.15), gold, amber, brass)
        wire([p(-0.47, 0.11), p(0.1, 0.545), p(0.37, 0.14)], 0.024, brass)
      }
      gem([0, -0.59, 0], 0.085, 0.135, 0.085, gold, white, 5)
      if (halo) {
        const ring = aroundCircle(6, a => [cos(a) * 0.86, 0.04, sin(a) * 0.86])
        const hi = [...cachedTriple(sun), 0.24],
          lo = [...cachedTriple(gold), 0]
        ring.forEach((pt, i) => {
          const nx = ring[(i + 1) % 6]
          filter([0, 0.56, 0], pt, nx, lo, hi, hi)
          filter([0, -0.62, 0], nx, pt, lo, hi, hi)
        })
      }
    })
  }
  // Flat enamel on a vertical face, always seen riding in a rose crescent.
  function seal(x, y, z, s) {
    at(x, y, z, 0, s, () => {
      let prev
      for (let i = -5; i <= 5; i++) {
        const u = i / 5,
          a = [u, 0.68 * u * u - 0.35, 0],
          b = [u, 0.99 * u * u - 0.66, 0]
        if (prev) quad(prev[0], a, b, prev[1], peach, gold, rose, rose)
        prev = [a, b]
      }
      gem([0, 0.08, -0.03], 0.466, 0.456, 0.046, gold, sun, 9)
      for (const d of sides) gem([d * 0.173, 0.127, -0.086], 0.073, 0.114, 0.016, ink, ink, 5)
      tri([-0.1, 0, -0.09], [0.1, 0, -0.09], [0, -0.113, -0.09], plum)
    })
  }
  // Sculpted quay-side alien flower planter with hexagonal plum-gold basin and crystal blooms.
  function planter(x, y, z, s = 1, angle = 0) {
    at(x, y, z, angle, s, () => {
      shadow(0, 0.01, 0, 0.78, 0.72, 0.68)
      lathe(
        [0, 0, 0],
        [
          [0, 0.44, 0.44, navy],
          [0.08, 0.48, 0.48, gold],
          [0.14, 0.44, 0.44, plum],
          [0.46, 0.56, 0.56, violet],
          [0.52, 0.61, 0.61, gold],
          [0.57, 0.57, 0.57, cream],
          [0.58, 0.46, 0.46, ink],
        ],
        6,
      )
      for (let i = 0; i < 6; i++) {
        const a = (i * tau) / 6 + 0.3
        blade(
          [0.14 * cos(a), 0.54, 0.14 * sin(a)],
          [0.74 * cos(a), 0.92 + 0.12 * (i % 2), 0.74 * sin(a)],
          [0.12 * sin(a), 0.07, -0.12 * cos(a)],
          i % 2 ? teal : '#27a66e',
          i % 2 ? mint : '#c6ff75',
          [0, 0.09, 0],
        )
      }
      for (let i = 0; i < 5; i++) {
        const a = (i * tau) / 5 + 0.15,
          r = 0.2 + 0.07 * (i % 2)
        blade(
          [0.08 * cos(a), 0.58, 0.08 * sin(a)],
          [r * cos(a), 1.15 + 0.14 * (i % 2), r * sin(a)],
          [0.09 * sin(a), 0.05, -0.09 * cos(a)],
          i % 2 ? crimson : rose,
          i % 2 ? '#ffc2d4' : sun,
          [0, 0.05, 0],
        )
        gem([r * cos(a), 1.17 + 0.14 * (i % 2), r * sin(a)], 0.07, 0.11, 0.07, i % 2 ? '#ff6ea8' : peach, white, 5)
      }
      gem([0, 1.02, 0], 0.12, 0.22, 0.12, '#ff66b5', cream, 6)
    })
  }
  // The landing's paving is drawn in park/lake.mjs (landing).
  // Straight quay wall coping starts cleanly at x=21 where the west landing tongue joins the dock,
  // preventing coping blocks from poking up through arrival.mjs's diagonal tongue deck.
  for (let i = 0; i < 21; i++) {
    const x = 20.95 + i * 0.812
    box([x + 0.406, -0.135, -40.015], 0.806, 0.318, 0.22, i % 3 ? violet : plum)
    box([x + 0.406, 0.038, -40.051], 0.81, 0.032, 0.138, gold, sun)
    // Keep coping studs clear of the boarding gate opening (x 23.6..25.95) so nothing clips the fan-gate jambs.
    if (i > 0 && i % 3 === 0 && (x < 23.6 || x > 25.95)) gem([x, 0.093, -40.07], 0.11, 0.075, 0.103, gold, sun, 4)
  }
  // Continuous turquoise-and-gold waterfront guide band flush at y=0.055 along the quay edge.
  for (const [u, v, c] of [
    [0, 0.045, gold],
    [0.045, 0.078, navy],
    [0.078, 0.485, '#19dfd8'],
    [0.485, 0.515, petrol],
    [0.515, 0.57, gold],
  ]) {
    quad([20.95, 0.055, -40 + u], [38, 0.055, -40 + u], [38, 0.055, -40 + v], [20.95, 0.055, -40 + v], c, c, shade(c, 1.18), shade(c, 1.18))
  }
  // Flush west landing tongue junction: seamlessly joins arrival.mjs's diagonal approach (y=0.041..0.050)
  // to the quay edge at [21,-40] with solid waterside stonework only (zero vertical blade slicing across the walk).
  const end = [21, 0.054, -40],
    axis = [-0.879, 0, 0.476],
    right = [0.476, 0, 0.879]
  const edge = (u, k, h) => addScaled(addScaled(addScaled(end, axis, u), right, k), up, h)
  // Smooth flush top cap over the junction zone (u=0..2.5) at y=0.052..0.055 (above arrival.mjs 0.041/0.050).
  quad(
    edge(0, -1.36, -0.002),
    edge(2.5, -1.36, -0.002),
    edge(2.5, 1.36, -0.002),
    edge(0, 1.36, -0.002),
    '#eea47e',
    '#f3ad83',
    '#e99f7b',
    '#f2aa80',
  )
  for (const [k0, k1, c] of [
    [-0.585, -0.52, gold],
    [-0.52, -0.435, navy],
    [-0.435, 0.435, '#19dfd8'],
    [0.435, 0.52, navy],
    [0.52, 0.585, gold],
  ]) {
    quad(edge(0, k0, 0.001), edge(2.5, k0, 0.001), edge(2.5, k1, 0.001), edge(0, k1, 0.001), c, c, shade(c, 1.16), shade(c, 1.16))
  }
  // Solid waterside stone foundation + gold coping along the tongue's outer waterside face and waterside corner only.
  for (let i = 0; i < 5; i++) {
    const a = edge(i, -1.36, 0),
      b = edge(i + 1, -1.36, 0)
    const ai = edge(i, -1.22, 0),
      bi = edge(i + 1, -1.22, 0)
    quad(a, b, addScaled(b, up, -0.032), addScaled(a, up, -0.032), sun, gold, gold, amber)
    quad(a, b, bi, ai, sun, gold, amber, gold)
    quad(
      addScaled(a, up, -0.032),
      addScaled(b, up, -0.032),
      addScaled(b, up, -0.31),
      addScaled(a, up, -0.31),
      i % 2 ? violet : plum,
      plum,
      navy,
      navy,
    )
    gem(edge(i + 0.48, -1.29, 0.028), 0.105, 0.058, 0.102, gold, sun, 4)
  }
  // Waterside end-return wall from outer corner (k=-1.36, z=-41.19) to quay line (k=0, z=-40.0) only.
  const wa = edge(0, -1.36, 0),
    wb = edge(0, 0, 0),
    wai = edge(0.14, -1.36, 0),
    wbi = edge(0.14, 0, 0)
  quad(wa, wb, addScaled(wb, up, -0.032), addScaled(wa, up, -0.032), sun, gold, gold, amber)
  quad(wa, wb, wbi, wai, sun, gold, amber, gold)
  quad(addScaled(wa, up, -0.032), addScaled(wb, up, -0.032), addScaled(wb, up, -0.31), addScaled(wa, up, -0.31), violet, plum, navy, navy)
  // Flush quay-side passenger landing apron aligned cleanly between the open brass fan-gate posts (x=23.91..25.643)
  // with its waterside docking lip exactly parallel to the moored hover-gondola doorway (angle -36.87 deg).
  {
    const topY = 0.062,
      baseY = 0.055,
      footY = -0.31
    const qBL = [24.02, topY, -39.46],
      qBR = [25.54, topY, -39.46]
    const qWL = [24.09, topY, -40.01],
      qWR = [25.03, topY, -40.7],
      qWC = [25.54, topY, -40.01]
    // Flush beveled threshold ramp down to the quay walk (y=0.055) on inland and side edges (zero z-fighting).
    quad(qBL, qBR, qWC, qWL, '#f2b28b', '#f2b28b', '#d89275', '#e29a7c')
    tri(qWL, qWC, qWR, '#e29a7c', '#d89275', '#cf846e')
    // Turquoise inlay continuation strip recessed neatly across the quay apron.
    quad(
      [24.05, topY + 0.002, -39.96],
      [25.51, topY + 0.002, -39.96],
      [25.51, topY + 0.002, -39.52],
      [24.05, topY + 0.002, -39.52],
      '#1be3dc',
      '#1be3dc',
      '#2ff2e8',
      '#2ff2e8',
    )
    // Crisp gold bevel trims tapering smoothly onto the quay walk.
    quad(qBL, qBR, [25.56, baseY, -39.41], [24.0, baseY, -39.41], gold, sun, amber, gold)
    quad(qBL, qWL, [24.04, baseY, -40.01], [24.0, baseY, -39.41], gold, sun, amber, gold)
    quad(qBR, qWC, [25.56, baseY, -40.01], [25.56, baseY, -39.41], gold, sun, amber, gold)
    // Solid waterside apron stone foundation + gold docking lip + twin protective bumper pads.
    for (const [p0, p1] of [[qWL, qWR], [qWR, qWC]]) {
      quad(p0, p1, addScaled(p1, up, -0.038), addScaled(p0, up, -0.038), sun, gold, amber, gold)
      quad(addScaled(p0, up, -0.038), addScaled(p1, up, -0.038), [p1[0], footY, p1[2]], [p0[0], footY, p0[2]], violet, plum, navy, ink)
    }
    // Paired dark-navy and gold docking bumpers on the angled waterside lip.
    for (const f of [0.24, 0.76]) {
      const bp = mix(qWL, qWR, f)
      at(bp[0], topY - 0.02, bp[2], -0.6435011, 1, () => {
        box([0, 0, -0.06], 0.28, 0.12, 0.09, navy, plum)
        box([0, 0.065, -0.055], 0.31, 0.025, 0.1, gold, sun)
      })
    }
  }

  // Lifted scalloped lotus pagoda canopies. Swept concave slopes grade from deep mulberry/crimson
  // through amethyst to cerulean with coral glass inserts, gilded curled corner volutes, and carved teal columns.
  function parasol(x, index) {
    const z = -37
    shadow(x, 0.064, z, 3.68, 3.9, 0.55)
    shadow(x, 0.067, z, 0.99, 0.78, 0.86)
    // Carved teal-and-gold fluted column with stepped plinth and sunburst capital collar.
    lathe(
      [x, 0, z],
      [
        [0.04, 0.48, 0.48, navy],
        [0.18, 0.45, 0.45, plum],
        [0.26, 0.41, 0.41, brass],
        [0.35, 0.38, 0.38, gold],
        [0.43, 0.35, 0.35, cream],
        [0.47, 0.31, 0.31, petrol],
        [1.86, 0.268, 0.268, teal],
        [3.22, 0.275, 0.275, petrol],
        [3.29, 0.365, 0.365, brass],
        [3.46, 0.39, 0.39, gold],
        [3.54, 0.44, 0.44, cream],
        [3.6, 0.47, 0.47, brass],
      ],
      10,
    )
    // Fluted vertical gold-accented grooves and inlaid gold diamond medallions on the teal shaft.
    for (let k = 0; k < 4; k++) {
      const a = (k * pi) / 2 + pi / 4
      if (index < 3)
        wire([[x + 0.285 * cos(a), 0.52, z + 0.285 * sin(a)], [x + 0.278 * cos(a), 3.18, z + 0.278 * sin(a)]], 0.014, petrol, 3)
    }
    for (const d of sides) {
      blade([x, 2.66, z + d * 0.305], [x, 3.22, z + d * 0.305], [0.11, 0, 0], gold, sun, [0, 0, d * 0.038])
      gem([x, 2.94, z + d * 0.32], 0.05, 0.09, 0.035, sun, white, 4)
    }
    const ribs = [],
      eaves = [],
      roofPalette = [navy, '#4c1e86', '#7234b8', '#3572d4', '#76d4ff']
    for (let j = 0; j <= 16; j++) {
      const a = (j * tau) / 16 + pi / 4,
        k = 1 / Math.max(Math.abs(cos(a)), Math.abs(sin(a)))
      const u = cos(a) * k,
        v = sin(a) * k,
        corner = Math.abs(u * v)
      const scallop = 0.085 * Math.cos((j * pi) / 2) // subtle lotus-petal edge wave between corners
      const pt = (r, y) => [x + u * r * (2.02 + 0.09 * corner * r), y, z + v * (1.22 + (1.5 + 0.09 * corner * r) * r)]
      const rim = pt(1, 3.8 + 0.41 * corner * corner + scallop * 0.32)
      const roof = [
        pt(0.005, 5.04 + 0.35 * Math.abs(v)),
        pt(0.19, 4.62 + 0.23 * Math.abs(v)),
        pt(0.49, 4.23 + 0.15 * corner),
        pt(0.76, 3.96 + 0.21 * corner),
        rim,
      ]
      const underside = [
        [x + 0.33 * cos(a), 3.46, z + 0.33 * sin(a)],
        [x + 0.64 * cos(a), 3.69, z + 0.7 * sin(a)],
        pt(0.54, 3.86 + 0.07 * corner),
        addScaled(rim, up, -0.085),
        rim,
      ]
      if (j) {
        const prev = ribs[j - 1]
        for (let t = 0; t < 4; t++) {
          const pink = (j % 8 === 6 || j % 8 === 7 || j % 8 === 2 || j % 8 === 3) && t > 0
          const edgeCrimson = t === 3
          const c = pink ? crimson : edgeCrimson ? mulberry : roofPalette[t]
          const d = pink ? peach : edgeCrimson ? crimson : roofPalette[t + 1]
          const m = 0.72 + 0.38 * noise(8 * j + t)
          quad(prev.roof[t], roof[t], roof[t + 1], prev.roof[t + 1], shade(c, m), c, shade(d, m), d)
          quad(
            prev.underside[t],
            underside[t],
            underside[t + 1],
            prev.underside[t + 1],
            [mulberry, '#5a1d48', navy, brass][t],
            shade(plum, 0.62),
            [plum, navy, mulberry, gold][t],
            t === 3 ? sun : '#9e3858',
          )
        }
      }
      if (j % 4 === 0 || j % 4 === 2) wire(roof, j % 4 === 0 ? 0.054 : 0.042, gold, 5)
      if (j < 16 && (!index || j % 2 === 0)) wire(underside.slice(0, 4), j % 2 ? 0.022 : 0.04, j % 2 ? '#b95f3c' : gold)
      // Sweeping gilded curled pagoda corner tips at all 4 outer eaves corners (j=0,4,8,12).
      if (j < 16 && j % 4 === 0) {
        const dir = unit([u, 0, v]),
          curl = []
        for (let q = 0; q <= 8; q++) {
          const s = q / 8,
            ang = -0.2 + s * 3.45,
            rad = 0.24 - 0.09 * s
          curl.push([
            rim[0] + dir[0] * (0.12 + 0.22 * sin(s * pi * 0.75) - rad * cos(ang) * 0.45),
            rim[1] + 0.08 + 0.36 * s + rad * sin(ang) * 0.32,
            rim[2] + dir[2] * (0.12 + 0.22 * sin(s * pi * 0.75) - rad * cos(ang) * 0.45),
          ])
        }
        wire(curl, 0.052, gold, 5)
        gem(curl[8], 0.068, 0.078, 0.068, sun, white, 5)
      }
      // Ornamental gilded lotus eave pendants on the waterside arch edge.
      if (j < 16 && v < -0.5 && j % 2 === 1) gem(addScaled(rim, up, -0.14), 0.048, 0.092, 0.048, gold, sun, 4)
      ribs.push({roof, underside})
      eaves.push(rim)
    }
    wire(eaves, 0.052, gold, 5)
    wire(
      eaves.map(p => addScaled(p, up, -0.088)),
      0.035,
      brass,
    )
    wire([[x, 5.39, z - 1.22], [x, 5.17, z - 0.58], [x, 5.1, z], [x, 5.17, z + 0.58], [x, 5.39, z + 1.22]], 0.072, gold)
    for (const s of sides) {
      const curl = []
      for (let j = 0; j <= 10; j++) {
        const a = 4.72 + j * 0.515,
          r = 0.31 - 0.017 * j
        curl.push([x + 0.012, 5.66 + r * sin(a), z + s * (1.22 + r * cos(a))])
      }
      wire(curl, 0.07, gold, 6)
      gem(curl[10], 0.085, 0.085, 0.085, sun, white, 5)
    }
    // Glowing faceted warm amber hanging lantern beneath every parasol arch (with soft halo on near bays).
    const lx = x + 0.59,
      lz = z - 1.64
    wire([[lx, 3.96, lz], [lx, 3.44, lz]], 0.026, brass)
    lantern(lx, 3.15, lz, 0.86, index < 3)
    const c = [crimson, '#1276d4', '#f57229', '#7b44cc', teal][index],
      bx = x + 0.82
    wire([[x, 3.04, z], [x + 1.23, 3.04, z]], 0.032, gold)
    const flag = [[bx - 0.33, 3.04, z], [bx + 0.33, 3.04, z], [bx + 0.33, 1.81, z], [bx, 2.03, z - 0.04], [bx - 0.33, 1.81, z]]
    quad(flag[0], flag[1], flag[2], flag[3], shade(c, 0.7), c, c, shade(c, 1.16))
    tri(flag[3], flag[4], flag[0], c, c, shade(c, 0.7))
    wire([...flag, flag[0]], 0.025, gold)
    seal(bx, 2.528, z - 0.06, 0.26)
  }
  for (const [i, x] of [21, 25, 29, 33, 37].entries()) parasol(x, i)
  // Crisp illuminated DOCK plaque with stepped gold bevel, dark aubergine face, high-contrast letters, and crescent emblem.
  at(29, 3.05, -40, -0.36, 1, () => {
    box([0, 0, 0], 3.94, 1.06, 0.168, gold, sun)
    box([0, 0, 0], 3.82, 0.94, 0.214, ink, navy)
    for (const s of sides) {
      wire([[s * 1.38, 0.5, 0], [s * 1.38, 0.73, 0.07], [s * 1.38, 0.84, 1.16]], 0.042, gold)
      at(0, 0, 0, s < 0 ? pi : 0, 1, () => {
        const glyphs = [
          [[0, 0], [0, 1], [0.44, 1], [0.74, 0.77], [0.74, 0.23], [0.44, 0], [0, 0]],
          [[0.2, 0], [0, 0.22], [0, 0.77], [0.2, 1], [0.55, 1], [0.75, 0.77], [0.75, 0.22], [0.55, 0], [0.2, 0]],
          [[0.7, 0.76], [0.51, 1], [0.2, 1], [0, 0.76], [0, 0.24], [0.2, 0], [0.51, 0], [0.7, 0.24]],
          [[0, 1], [0, 0], [0, 0.42], [0.65, 1], [0.185, 0.58], [0.71, 0]],
        ]
        glyphs.forEach((pts, i) =>
          wire(
            pts.map(([u, v]) => [-1.59 + 0.668 * i + u * 0.56, (v - 0.5) * 0.555, -0.166]),
            0.074,
            white,
            6,
          ),
        )
        seal(1.34, 0.014, -0.132, 0.405)
      })
    }
  })
  flush(site, 'South landing · pennants and lantern parasols')
  // The lake itself, its shore and the beach are drawn in park/shore.mjs.
  function ripple(x, z, w, d, count, c) {
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count,
        r = 0.91 + noise(i * 1.5) * 0.13
      const p = (k, b) => [x + w * k * cos(a + b), 0.047, z + d * k * sin(a + b)]
      tri(p(r, 0), p(r + 0.048, 0.024), p(r, 0.24 * noise(i) + 0.038), c, ice, aqua)
    }
  }
  // Crisp faceted shoreline foam ribbon along the quay wall, boarding apron, and west landing tongue.
  for (let i = 0; i < 34; i++) {
    const x0 = 20.9 + i * 0.505,
      x1 = x0 + 0.505
    const zOut = -40.17 - 0.22 * noise(i * 5.3),
      zOut2 = -40.17 - 0.22 * noise((i + 1) * 5.3)
    quad([x0, 0.042, -40.13], [x1, 0.042, -40.13], [x1, 0.042, zOut2], [x0, 0.042, zOut], white, mint, ice, aqua)
    if (i % 3 === 0)
      tri([x0 + 0.1, 0.045, zOut - 0.03], [x1 + 0.15, 0.045, zOut2 - 0.09], [x0 + 0.25, 0.045, zOut - 0.18], white, mint, ice)
  }
  for (let i = 0; i < 9; i++) {
    const u0 = i * 0.52,
      u1 = u0 + 0.52
    const p0 = edge(u0, -1.39, -0.011),
      p1 = edge(u1, -1.39, -0.011)
    const q0 = edge(u0, -1.64 - 0.12 * noise(i * 4), -0.011),
      q1 = edge(u1, -1.64 - 0.12 * noise((i + 1) * 4), -0.011)
    quad(p0, p1, q1, q0, white, mint, ice, aqua)
  }
  // Sparkling white-and-gold sunlit wave glints across the open turquoise harbor.
  for (let i = 0; i < 26; i++) {
    const x = 19.8 + 24 * noise(i * 3.7),
      z = -40.9 - 7.8 * noise(i * 7.1 + 2)
    if (Math.hypot((x - 23.25) / 2.9, (z + 42.21) / 1.7) < 1) continue
    const r = 0.14 + 0.22 * noise(i * 2.3),
      h = 0.044
    tri([x - r, h, z], [x + r, h, z + 0.03], [x, h, z + 0.11], white, i % 3 ? ice : cream, aqua)
  }
  // Shimmering broken golden-amber vertical water reflections beneath every parasol lantern & greeter lamp.
  for (const [lx, len] of [[20.55, 14], [21.59, 18], [25.59, 18], [29.59, 16], [33.59, 14], [37.59, 12]]) {
    for (let i = 0; i < len; i++) {
      const x = lx + (noise(i * 3 + lx) - 0.5) * 0.46 - 0.18 * i,
        z = -40.28 - 0.28 * i + 0.09 * noise(i * 2.4)
      const h = 0.046 + noise(i) * 0.002,
        r = 0.11 + 0.26 * noise(i * 1.7 + lx)
      quad([x - r, h, z], [x, h, z + 0.068], [x + r, h, z + 0.072], [x - 0.02, h, z - 0.045], amber, sun, i % 2 ? white : cream, gold)
    }
  }
  // Glowing harbor channel buoys guiding incoming resort launches.
  for (const [x, z] of [[32, -46], [37, -48], [39, -44.5], [47, -48.5], [50, -43.2]]) {
    ripple(x, z, 1.08, 0.7, 24, white)
    glowDisc(x, 0.042, z, 1.35, 0.95, sun, aqua, 0.34, 0, 10)
    lathe(
      [x, 0, z],
      [
        [0.03, 0.38, 0.38, navy],
        [0.17, 0.49, 0.49, brass],
        [0.215, 0.5, 0.5, gold],
        [0.28, 0.39, 0.39, sun],
        [0.315, 0.17, 0.17, plum],
        [0.56, 0.08, 0.08, gold],
      ],
      9,
    )
    lantern(x, 0.8, z, 0.53, x < 42)
    gem([x, 1.19, z], 0.12, 0.21, 0.12, rose, white, 6)
    for (let k = 0; k < 4; k++) {
      const rz = z - 0.38 - 0.24 * k,
        rw = 0.24 - 0.03 * k
      quad(
        [x - rw, 0.046, rz],
        [x + rw, 0.046, rz + 0.03],
        [x + rw * 0.7, 0.046, rz - 0.06],
        [x - rw * 0.7, 0.046, rz - 0.05],
        gold,
        white,
        sun,
        amber,
      )
    }
  }
  // Distant shimmering resort ferry skiffs gliding across the open harbor channel.
  function skiff(x, y, z, angle, s, hullCol, trimCol) {
    at(x, y, z, angle, s, () => {
      glowDisc(0, 0.042 - y, 0, 2.2, 1.1, ice, aqua, 0.42, 0, 12)
      // Swept V-shaped white spray wake fanning behind the distant ferry.
      for (const side of sides) {
        for (let k = 0; k < 5; k++) {
          const wx = 1.2 + k * 0.85,
            wz = side * (0.45 + k * 0.38)
          tri([wx, 0.045 - y, wz], [wx + 0.78, 0.045 - y, wz + side * 0.26], [wx + 0.22, 0.045 - y, wz + side * 0.42], white, ice, aqua)
        }
      }
      lathe(
        [0, 0.08, 0],
        [[0, 0.65, 0.42, navy], [0.18, 1.55, 0.72, hullCol], [0.42, 1.72, 0.82, trimCol], [0.52, 1.52, 0.72, gold], [0.54, 0, 0, plum]],
        10,
      )
      // Translucent curved sapphire-glass dome over the warm illuminated cabin.
      lathe([0.05, 0.52, 0], [[0, 1.05, 0.56, gold], [0.34, 0.82, 0.44, sun], [0.56, 0.42, 0.24, amber], [0.62, 0, 0, white]], 8)
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8,
          b = a + tau / 8
        const p0 = [0.05 + 1.16 * cos(a), 0.54, 0.62 * sin(a)],
          p1 = [0.05 + 1.16 * cos(b), 0.54, 0.62 * sin(b)]
        const q0 = [0.05 + 0.72 * cos(a), 1.06, 0.38 * sin(a)],
          q1 = [0.05 + 0.72 * cos(b), 1.06, 0.38 * sin(b)]
        const cA = [...cachedTriple('#42b8ff'), 0.52],
          cB = [...cachedTriple(ice), 0.35]
        filter(p0, p1, q1, cA, cB, cB)
        filter(q1, q0, p0, cB, cA, cA)
        filter(q0, q1, [0.05, 1.22, 0], cB, cA, [...cachedTriple(white), 0.55])
      }
      wire([[-1.6, 0.46, 0], [-1.88, 0.84, 0], [-1.72, 1.04, 0]], 0.06, gold, 5)
      gem([-1.72, 1.04, 0], 0.08, 0.09, 0.08, sun, white, 4)
    })
  }
  skiff(44, 0.16, -46.2, -0.34, 0.92, teal, gold)
  skiff(55, 0.16, -42.8, -0.22, 0.72, '#199e9b', amber)
  // Foreground left hexagonal amethyst rocks, emerald foliage sprouts, star petals, and glowing swimmer.
  for (const [rx, ry, rz, rw, rh, rd, ang] of [
    [19.15, 0.16, -41.02, 0.52, 0.34, 0.44, 0.4],
    [18.62, 0.2, -41.48, 0.48, 0.38, 0.46, 1.1],
    [19.68, 0.1, -41.52, 0.36, 0.22, 0.34, 0.2],
  ]) {
    at(rx, ry, rz, ang, 1, () => {
      lathe(
        [0, -0.22, 0],
        [
          [0, rw * 1.1, rd * 1.1, ink],
          [0.22, rw, rd, navy],
          [0.42, rw * 0.82, rd * 0.82, violet],
          [0.58, rw * 0.48, rd * 0.48, '#8c5cc4'],
          [0.65, 0, 0, '#b58ce6'],
        ],
        6,
      )
      for (let k = 0; k < 3; k++) {
        const a = k * 2.1 + 0.3
        blade(
          [0.08 * cos(a), 0.38, 0.08 * sin(a)],
          [0.38 * cos(a), 0.66 + 0.08 * k, 0.38 * sin(a)],
          [0.07 * sin(a), 0.04, -0.07 * cos(a)],
          '#289c68',
          '#c4ff6e',
          [0, 0.05, 0],
        )
      }
    })
  }
  for (let i = 0; i < 14; i++) {
    const x = 19.25 + 1.65 * noise(i),
      z = -40.95 - 0.65 * noise(i + 7)
    for (let j = 0; j < 4; j++)
      blade(
        [x, 0.052, z],
        [x + 0.078 * cos((j * pi) / 2), 0.07, z + 0.078 * sin((j * pi) / 2)],
        [0.026, 0.006, 0.029],
        rose,
        '#ffc5d8',
        [0, 0.01, 0],
      )
  }
  at(20.51, 0.086, -42.42, -0.6, 0.78, () => {
    glowDisc(0, -0.038, 0, 0.44, 0.28, ice, aqua, 0.38, 0, 10)
    gem([0, 0, 0], 0.265, 0.094, 0.14, '#2573d6', ice)
    for (const s of sides) {
      blade([-0.15, 0, 0], [-0.42, 0.092, s * 0.13], [0, 0.044, 0], aqua, mint)
      blade([0.085, 0, 0.042 * s], [-0.13, 0.07, 0.23 * s], [0.05, 0, 0], violet, ice)
      gem([0.16, 0.055, 0.082 * s], 0.044, 0.042, 0.025, ink, white, 5)
    }
  })
  // The far horizon: the headland with its arch and falls,
  // and the islands beyond are drawn in park/lake.mjs and park/hills.mjs.
  flush(site, 'Glacier shallows and approach beacons')

  // At rest the launch sits diagonally, with the only door and bridge facing the dock.
  const moored = fn => at(23.25, 0, -42.21, -0.6435011, 1, fn)
  function eye(x, y, z, r) {
    gem([x, y, z], r, r * 1.24, r * 0.61, ink, '#3e2757', 9)
    gem([x - r * 0.21, y + r * 0.51, z - r * 0.47], r * 0.341, r * 0.33, r * 0.22, white, white, 6)
    gem([x + r * 0.31, y - r * 0.18, z - r * 0.61], r * 0.129, r * 0.129, r * 0.1, ice, white, 5)
  }
  function smile(x, y, z, w) {
    tri([x - w, y, z], [x + w, y, z], [x, y - w * 0.87, z - 0.006], ink, ink, rose)
    tri([x - 0.47 * w, y - w * 0.411, z - 0.009], [x + w * 0.35, y - w * 0.49, z - 0.009], [x, y - 0.8 * w, z - 0.008], peach, rose, peach)
  }
  function pilot(x, y, z, r) {
    at(x, y, z, 0, r, () => {
      gem([0, 0, 0], 0.235, 0.242, 0.213, gold, sun, 10)
      for (const s of sides) {
        eye(s * 0.09, 0.041, -0.189, 0.041)
        blade([0.036 * s, -0.166, -0.035], [0.318 * s, 0.271, -0.043], [0.049, 0.063, -0.029], rose, cream, [0.087 * s, 0.003, -0.047])
      }
      smile(0, -0.018, -0.217, 0.046)
      seal(0, -0.15, -0.207, 0.18)
    })
  }
  function drive(x, z, w, d, s) {
    // Inset annular turbine, pitched outward at the sill, with glowing cyan under-hull hover pools.
    glowDisc(x, 0.043, z, w * 1.62, d * 1.62, white, ice, 0.62, 0, 14)
    glowDisc(x, 0.041, z, w * 2.15, d * 2.15, ice, aqua, 0.34, 0, 14)
    const point = (a, r, h) => [x + w * r * cos(a), h + 0.116 * r * sin(a) * s, z + d * r * sin(a)]
    const bands = [
      [0.47, 0.245, ice],
      [0.65, 0.2, white],
      [0.738, 0.192, ice],
      [0.768, 0.209, petrol],
      [0.925, 0.273, ink],
      [1, 0.323, gold],
      [1, 0.384, aqua],
      [0.928, 0.474, ice],
      [0.671, 0.546, petrol],
    ]
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16,
        b = a + tau / 16
      for (let j = 1; j < bands.length; j++) {
        const [r, y, c] = bands[j - 1],
          [q, h, t] = bands[j]
        quad(point(a, r, y), point(b, r, y), point(b, q, h), point(a, q, h), c, shade(c, 0.85), t, t)
      }
      tri(point(a, 0.76, 0.217), point(a + 0.12, 0.94, 0.312), point(a + 0.31, 0.84, 0.277), aqua, ice, petrol)
      tri(point(a, 0.47, 0.245), point(b, 0.47, 0.245), [x, 0.26, z], ice, mint, white)
    }
    ripple(x, z, w * 1.38, d * 1.38, 28, ice)
    ripple(x, z, w * 1.68, d * 1.68, 24, white)
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      const spray = (b, r, y) => point(b, r, y - 0.116 * r * sin(b) * s)
      tri(spray(a, 1, 0.049), spray(a + 0.075, 1.24, 0.085), spray(a + 0.11, 1.3, 0.085 + noise(i) * 0.115), aqua, ice, white)
    }
  }
  function caseBox(x, y, z, s, c) {
    at(x, y, z, 0, s, () => {
      box([0, 0.26, 0], 0.783, 0.47, 0.48, c)
      box([0, 0.48, 0], 0.805, 0.143, 0.508, shade(c, 1.36))
      box([0, 0.408, 0], 0.819, 0.032, 0.514, gold, sun)
      for (const a of sides) {
        box([a * 0.236, 0.285, 0], 0.053, 0.544, 0.526, plum)
        box([a * 0.236, 0.386, -0.279], 0.087, 0.098, 0.036, gold, sun)
        for (const b of sides) for (const h of [0.069, 0.49]) gem([a * 0.366, h, b * 0.211], 0.066, 0.058, 0.057, gold, cream, 5)
      }
      wire([[-0.096, 0.55, 0], [-0.094, 0.63, 0], [-0.062, 0.66, 0], [0.083, 0.66, 0], [0.093, 0.55, 0]], 0.022, gold)
      seal(0, 0.237, -0.251, 0.152)
      wire([[0.36, 0.474, -0.23], [0.437, 0.44, -0.242], [0.452, 0.34, -0.274]], 0.011, gold)
      box([0.448, 0.28, -0.275], 0.087, 0.14, 0.017, cream)
      seal(0.449, 0.287, -0.29, 0.041)
    })
  }
  moored(() => {
    // Crisp, tight sapphire under-hull shadow so surrounding cyan hover glow pools shine vibrantly.
    shadow(0, 0.039, 0, 3.15, 1.48, 0.58, navy)
    const sections = [
      [-2.82, 0.13, 1.635, 1.543],
      [-2.975, 0.194, 1.484, 1.278],
      [-2.99, 0.258, 1.288, 1.03],
      [-2.835, 0.44, 1.13, 0.692],
      [-2.527, 0.617, 1.015, 0.471],
      [-2.015, 0.799, 0.916, 0.336],
      [-1.512, 0.922, 0.867, 0.295],
      [-0.66, 0.995, 0.84, 0.265],
      [0.51, 0.989, 0.839, 0.265],
      [1.18, 0.983, 0.89, 0.281],
      [1.947, 0.902, 1.004, 0.305],
      [2.56, 0.689, 1.048, 0.477],
      [3.078, 0.25, 1.059, 0.77],
      [3.211, 0.04, 1.093, 0.981],
    ]
    for (const s of sides) {
      let last
      const edge = [],
        rail = []
      for (const [i, [x, w, h, b]] of sections.entries()) {
        const door = s === 1 && (i === 7 || i === 8)
        const top = door ? 0.47 : h
        const pts = [
          [x, b, 0],
          [x, b + 0.026, s * w * 0.66],
          [x, b + (top - b) * 0.31, s * w * 0.926],
          [x, top - 0.053, s * w],
          [x, top, s * w],
          [x, top, s * (w - 0.078)],
          [x, Math.max(b, 0.421), s * w * 0.83],
        ]
        if (last)
          for (let j = 0; j < 6; j++) {
            const a = [ink, navy, '#851548', brass, gold, '#a1234e'][j],
              cB = [navy, '#7a1842', crimson, sun, cream, mulberry][j]
            quad(last[j], pts[j], pts[j + 1], last[j + 1], shade(a, 0.84), a, shade(cB, 0.82 + 0.34 * noise(i)), cB)
          }
        last = pts
        edge.push(pts[4])
        if (i >= 5 && i <= 11) rail.push(addScaled(pts[4], up, 0.095))
      }
      wire(edge, 0.038, gold, 6)
      if (s === -1) wire(rail, 0.022, cream)
      for (const [a, b] of [[-1.94, -0.68], [0.56, 1.85]]) {
        wire([[a, 0.815, 0.88 * s], [a + 0.069, 0.957, 0.881 * s], [b - 0.057, 0.957, 0.931 * s], [b, 0.83, 0.93 * s]], 0.029, cream, 5)
      }
      const stripe = [[-2.66, 0.688, 0.591], [-2.14, 0.52, 0.801], [-1.45, 0.501, 0.922], [-1.008, 0.687, 0.987], [-0.69, 0.681, 1.002]]
      for (let j = 1; j < stripe.length; j++) {
        const p = ([x, y, z]) => [x, y, s * z],
          a = p(stripe[j - 1]),
          b = p(stripe[j])
        quad(a, b, addScaled(b, up, 0.074), addScaled(a, up, j === 1 ? 0.02 : 0.095), gold, sun, cream, gold)
      }
      wire([[1.313, 0.54, s * 0.682], [1.385, 0.458, s * 1.003], [1.652, 0.404, s * 1.163]], 0.085, brass, 6)
      drive(1.59, s * 1.158, 0.772, 0.448, s)
      // Sleek glowing cyan-and-gold outboard hover-fin cowlings.
      blade([0.618, 0.442, s * 1.234], [2.806, 0.879, s * 1.272], [0.028, 0.175, s * 0.23], aqua, mint, [0.19, 0.165, s * 0.125])
      wire([[0.619, 0.44, s * 1.23], [1.17, 0.756, s * 1.421], [1.83, 0.893, s * 1.509], [2.79, 0.881, s * 1.272]], 0.036, gold, 5)
      wire([[0.72, 0.5, s * 1.25], [1.35, 0.72, s * 1.4], [2.15, 0.84, s * 1.44]], 0.022, ice, 4)
    }
    // Swept sculpted golden prow scroll curling dramatically above the cherry crescent bow.
    {
      const scroll = []
      for (let q = 0; q <= 10; q++) {
        const t = q / 10,
          ang = -1.05 + t * 4.25,
          r = 0.28 - 0.14 * t
        scroll.push([-2.86 - 0.24 * sin(t * pi * 0.8) + r * cos(ang) * 0.75, 1.62 + 0.42 * t + r * sin(ang) * 0.42, 0])
      }
      wire(scroll, 0.058, gold, 6)
      gem(scroll[10], 0.075, 0.085, 0.075, sun, white, 6)
      blade([-2.92, 1.44, 0], [-2.95, 1.92, 0], [0, 0.04, 0.14], crimson, gold, [-0.07, 0.06, 0])
    }
    box([-0.017, 0.401, 0], 4.036, 0.114, 1.68, navy, '#90506f')
    box([2.272, 0.746, 0], 0.816, 0.399, 1.17, plum)
    caseBox(2.342, 0.95, -0.179, 0.843, '#8a49a2')
    drive(-1.76, 0, 0.637, 0.608, 0)
    lathe(
      [-2.33, 0, -0.135],
      [[0.49, 0.092, 0.092, navy], [0.874, 0.083, 0.083, brass], [1, 0.257, 0.244, rose], [1.046, 0.293, 0.264, gold], [1.056, 0, 0, sun]],
    )
    pilot(-2.33, 1.23, -0.135, 0.96)
    wire([[-2.288, 1.073, 0], [-2.292, 1.33, 0], [-2.393, 1.574, 0], [-2.495, 1.576, 0]], 0.033, gold)
    gem([-2.485, 1.57, 0], 0.048, 0.072, 0.044, sun, white)
    seal(-1.674, 0.699, -0.93, 0.162)
    // Staggered plush terracotta-and-gold shell seats give every passenger an unobstructed view.
    for (const [x, z] of [[-1.09, -0.418], [-1.09, 0.418], [0.922, 0.418], [1.414, -0.418]]) {
      box([x, 0.568, z], 0.635, 0.213, 0.68, plum)
      gem([x, 0.682, z], 0.39, 0.132, 0.354, '#c24436', peach, 9)
      lathe(
        [x, 0, z],
        [
          [0.61, 0.157, 0.333, plum, 0.273],
          [1.074, 0.162, 0.349, '#c44b3f', 0.387],
          [1.212, 0.133, 0.327, '#f27a4c', 0.433],
          [1.253, 0, 0, peach, 0.433],
        ],
        8,
      )
      wire(
        [
          [x + 0.186, 0.69, z - 0.291],
          [x + 0.332, 1.169, z - 0.29],
          [x + 0.384, 1.261, z - 0.23],
          [x + 0.384, 1.261, z + 0.23],
          [x + 0.332, 1.169, z + 0.29],
          [x + 0.186, 0.69, z + 0.291],
        ],
        0.023,
        gold,
      )
    }
    // Hinged curved sapphire-glass canopy dome with faceted jewel sheen and champagne-gold ribs.
    const canopy = (t, v) => [
      2.341 - 2.56 * t + 0.174 * v * v,
      1.026 + 1.487 * (1 - (1 - t) ** 2) - 0.259 * v * v * (0.15 + t) + 0.036 * sin(5 * t),
      v * (0.79 + 0.28 * sin(pi * t)),
    ]
    for (let j = 0; j <= 8; j++) {
      const v = j / 4 - 1,
        path = []
      for (let i = 0; i <= 10; i++) {
        const t = i / 10,
          p = canopy(t, v)
        path.push(p)
        if (i && j) {
          const a = canopy(t - 0.1, v - 0.25),
            b = canopy(t - 0.1, v),
            c = canopy(t, v - 0.25)
          const l = [...cachedTriple(j % 3 ? '#35b8ff' : '#8a63f8'), 0.5],
            k = [...cachedTriple(ice), 0.28],
            f = [...cachedTriple(white), 0.56]
          filter(a, b, p, l, k, i === 10 ? f : l)
          filter(p, c, a, k, i === 7 ? f : l, k)
        }
      }
      if (j % 2 === 0) wire(path, j === 0 || j === 8 ? 0.056 : j === 4 ? 0.034 : 0.022, j % 4 === 0 ? gold : amber, j % 4 === 0 ? 6 : 4)
    }
    for (const t of [0, 0.33, 0.66, 1])
      wire(
        Array.from({length: 9}, (_, i) => canopy(t, i / 4 - 1)),
        t === 1 ? 0.042 : 0.03,
        t === 1 ? cream : gold,
      )
    for (const s of sides) {
      gem([2.34, 1.035, s * 0.788], 0.176, 0.122, 0.118, gold, sun)
      wire([[1.64, 0.941, s * 0.875], [1.802, 1.318, s * 0.879], canopy(0.36, s)], 0.04, brass, 5)
    }
    // Aligned 100%-planar solid passenger landing plate (retractable boat step + perpendicular planar gangway)
    // meeting the quay landing apron's parallel docking lip cleanly at k=2.28, y=0.064 (zero twist, gap, or clipping).
    {
      const i0 = -0.63,
        i1 = 0.49,
        kDoor = 0.99,
        kStep = 1.3,
        kQuay = 2.28,
        yStep = 0.465,
        yQuay = 0.064,
        th = 0.065
      // 1) Horizontal retractable boat boarding step flush with the open doorway sill.
      const s0 = [i0, yStep, kDoor],
        s1 = [i1, yStep, kDoor],
        s2 = [i1, yStep, kStep],
        s3 = [i0, yStep, kStep]
      const sb0 = addScaled(s0, up, -th),
        sb1 = addScaled(s1, up, -th),
        sb2 = addScaled(s2, up, -th),
        sb3 = addScaled(s3, up, -th)
      quad(s0, s1, s2, s3, plum, violet, '#d68d76', '#e29a7f')
      quad(sb0, sb3, sb2, sb1, ink, navy, navy, ink)
      quad(s0, s3, sb3, sb0, gold, amber, plum, navy)
      quad(s1, sb1, sb2, s2, gold, navy, plum, amber)
      wire([mix(s0, s3, 0.55), mix(s1, s2, 0.55)], 0.016, cream, 4)
      // 2) 100%-planar solid beveled gangway plate (edges k=1.30 and k=2.28 are strictly parallel).
      const g0 = [i0, yStep, kStep],
        g1 = [i1, yStep, kStep],
        g2 = [i1, yQuay, kQuay],
        g3 = [i0, yQuay, kQuay]
      const gb0 = addScaled(g0, up, -th),
        gb1 = addScaled(g1, up, -th),
        gb2 = [i1, yQuay - 0.025, kQuay],
        gb3 = [i0, yQuay - 0.025, kQuay]
      quad(g0, g1, g2, g3, '#cb7f6d', '#be7367', '#f2b088', '#f4b58d')
      quad(gb0, gb3, gb2, gb1, ink, navy, plum, navy)
      quad(g0, g3, gb3, gb0, gold, amber, plum, navy)
      quad(g1, gb1, gb2, g2, gold, navy, plum, amber)
      // Flush brass threshold hinge lip resting cleanly on the quay landing apron.
      quad(g3, g2, [i1, yQuay - 0.002, kQuay + 0.09], [i0, yQuay - 0.002, kQuay + 0.09], sun, gold, amber, gold)
      // Raised beveled gold side curbs + underside petrol girders anchored cleanly above the quay edge.
      for (const [p, q, pb, qb] of [[g0, g3, gb0, gb3], [g1, g2, gb1, gb2]]) {
        wire([addScaled(p, up, 0.016), addScaled(q, up, 0.016)], 0.038, gold, 5)
        wire([[p[0], 0.34, kDoor + 0.05], addScaled(pb, up, -0.01), addScaled(qb, up, 0.01)], 0.036, petrol, 5)
        gem(addScaled(p, up, 0.018), 0.044, 0.044, 0.044, gold, sun, 5)
      }
      // Six flush cream non-slip tread ribs sitting strictly +0.01m above the planar gangway deck.
      for (let r = 1; r <= 5; r++) {
        const f = r / 6
        wire([addScaled(mix(g0, g3, f), up, 0.01), addScaled(mix(g1, g2, f), up, 0.01)], 0.014, cream, 4)
      }
    }
  })
  flush(site, 'Cherry lantern · hinged roof and twin ring fans')
  // Foreground luggage glides on individual glowing hover pucks with crisp low-poly silhouettes.
  function sled(x, z, r, c, hat) {
    at(x, 0.069, z, -0.46, r, () => {
      shadow(0, 0, 0, 0.74, 0.56, 0.88)
      glowDisc(0, 0.003, 0, 0.52, 0.38, white, ice, 0.74, 0, 12)
      glowDisc(0, 0.001, 0, 0.74, 0.54, ice, aqua, 0.34, 0, 12)
      lathe(
        [0, 0, 0],
        [
          [0.044, 0, 0, white],
          [0.069, 0.22, 0.166, ice],
          [0.106, 0.25, 0.186, petrol],
          [0.156, 0.49, 0.335, navy],
          [0.219, 0.581, 0.391, brass],
          [0.271, 0.596, 0.398, gold],
          [0.294, 0.56, 0.37, sun],
          [0.297, 0, 0, plum],
        ],
        12,
      )
      caseBox(0, 0.292, 0, 1.08, c)
      for (let i = 0; i < 8; i++) gem([0.574 * cos((i * pi) / 4), 0.23, 0.392 * sin((i * pi) / 4)], 0.024, 0.028, 0.024, sun, cream, 4)
      if (!hat) return
      lathe(
        [0.027, 0.891, 0],
        [
          [0, 0.185, 0.17, plum],
          [0.034, 0.226, 0.203, gold],
          [0.196, 0.231, 0.206, '#a244bd'],
          [0.221, 0.244, 0.21, gold],
          [0.258, 0.234, 0.209, '#e98cfb'],
          [0.266, 0, 0, '#bf66d5'],
        ],
        11,
      )
      wire([[-0.062, 1.15, 0], [-0.034, 1.216, 0], [0.096, 1.216, 0], [0.117, 1.15, 0]], 0.018, gold)
      seal(0.02, 1.03, -0.214, 0.115)
      const pts = [
        [-0.319, 0.911, 0.088],
        [-0.396, 0.915, -0.096],
        [-0.448, 0.887, -0.236],
        [-0.471, 0.794, -0.304],
        [-0.462, 0.713, -0.311],
        [-0.481, 0.631, -0.316],
        [-0.515, 0.564, -0.337],
      ]
      for (let j = 1; j < pts.length; j++) {
        const a = pts[j - 1],
          b = pts[j],
          sc = j % 2 ? crimson : cream
        quad(a, b, addScaled(b, [0.122, 0.014, -0.008]), addScaled(a, [0.122, 0.014, -0.008]), sc, sc, shade(sc, 0.76), sc)
      }
      for (let i = 0; i < 3; i++)
        tri(
          addScaled(pts[6], [0.04 * i, 0, 0]),
          addScaled(pts[6], [0.04 * i + 0.03, 0, 0]),
          addScaled(pts[6], [0.04 * i + 0.015, -0.075, 0]),
          cream,
          sun,
          gold,
        )
      for (let i = 0; i < 8; i++) {
        const p = a => [0.13 * cos(a), 0.565 + 0.13 * sin(a), -0.284]
        wire([[0, 0.565, -0.284], p((i * tau) / 8), p(((i + 1) * tau) / 8)], 0.01, sun, 3)
      }
    })
  }
  sled(18.68, -37.105, 1.201, teal, true)
  sled(20.133, -34.328, 0.753, '#f16527', false)
  // Lush quay-side alien flower planters framing the stone promenade clear of the walking lane.
  planter(19.05, 0.04, -35.35, 0.92, 0.3)
  planter(23.15, 0.04, -35.65, 0.84, -0.4)
  planter(31.25, 0.04, -35.65, 0.82, 0.5)
  planter(36.05, 0.04, -35.85, 0.78, -0.2)
  // Paired open brass fan-gate leaves folded at the two jambs flanking the aligned boarding plate.
  for (const [x, d] of [[23.91, -1], [25.643, 1]]) {
    box([x, 0.55, -39.951], 0.147, 1, 0.133, petrol)
    for (let i = 0; i < 6; i++)
      wire([[x, 0.177, -39.984], [x + d * 0.721 * sin((i * pi) / 10), 0.208 + 0.848 * cos((i * pi) / 10), -39.984]], 0.025, gold)
    wire(
      Array.from({length: 8}, (_, i) => [x + d * 0.721 * sin((i * pi) / 14), 0.208 + 0.848 * cos((i * pi) / 14), -39.984]),
      0.046,
      gold,
    )
    gem([x, 1.124, -39.947], 0.082, 0.115, 0.082, gold, sun)
  }
  // Illuminated boarding pass reader pedestal beside the near gate jamb.
  box([21.769, 0.62, -38.002], 0.271, 1.129, 0.241, petrol)
  box([21.769, 1.084, -38.002], 0.367, 0.403, 0.296, gold, sun)
  box([21.769, 1.084, -38.16], 0.286, 0.33, 0.027, navy)
  quad([21.68, 1.14, -38.18], [21.86, 1.14, -38.18], [21.86, 1.02, -38.18], [21.68, 1.02, -38.18], ice, mint, aqua, ice)
  seal(21.769, 1.084, -38.186, 0.119)
  // A small hotel key kiosk and crescent waiting benches in the sheltered bays.
  at(23.64, 0.042, -32.28, -0.76, 1, () => {
    shadow(0, 0.004, 0, 2.03, 1.4)
    lathe(
      [0, 0, 0],
      [
        [0, 1.157, 0.738, navy],
        [0.122, 1.19, 0.76, gold],
        [0.199, 1.051, 0.695, plum],
        [0.807, 1.09, 0.679, '#a64355'],
        [0.861, 1.186, 0.801, gold],
        [0.967, 1.199, 0.814, cream],
        [0.973, 0, 0, plum],
      ],
      10,
    )
    for (const s of sides) {
      wire([[s * 0.956, 0.893, 0], [s * 0.956, 2.35, 0]], 0.057, brass, 6)
      lantern(s * 0.769, 1.944, 0, 0.36)
    }
    for (let i = 0; i < 4; i++) {
      box([-0.3 + i * 0.192, 1.108, 0.077], 0.149, 0.241, 0.071, i % 2 ? gold : teal)
      gem([-0.3 + i * 0.192, 1.202, 0.03], 0.037, 0.041, 0.017, sun, cream, 5)
    }
    lathe(
      [0, 0, 0],
      [
        [2.217, 0, 0, plum],
        [2.237, 1.35, 0.96, brass],
        [2.312, 1.394, 0.962, gold],
        [2.451, 1.182, 0.886, rose],
        [2.73, 0.546, 0.479, peach],
        [2.86, 0, 0, gold],
      ],
      10,
    )
    seal(0, 2.544, -0.88, 0.269)
  })
  for (const x of [26.9, 31.3, 35.28]) {
    shadow(x, 0.061, -35.34, 1.699, 0.948)
    for (let i = -2; i <= 2; i++)
      at(x + i * 0.466, 0.043, -35.24 - 0.067 * i * i, -i * 0.216, 1, () => {
        box([0, 0.22, 0], 0.36, 0.398, 0.401, plum)
        box([0, 0.441, 0], 0.493, 0.145, 0.618, gold)
        gem([0, 0.542, 0], 0.328, 0.145, 0.32, '#ad385e', peach)
        gem([0, 0.847, 0.217], 0.331, 0.473, 0.169, '#ab244a', peach)
      })
  }
  flush(site, 'Porter sleds and hotel key pavilion')

  // Cane-swept fins, jelly stalks or petal gills give each face its own expressive silhouette.
  function face(x, y, z, r, c, t, type, angle = 0) {
    at(x, y, z, angle, r, () => {
      if (type === 0 || type === 1) {
        for (const s of sides)
          for (let j = 0; j < 3; j++) {
            const tip = [s * (0.72 - 0.09 * j), 0.35 - j * 0.18, 0.11 + 0.04 * j]
            blade([s * 0.157, 0.053 - j * 0.049, 0], tip, [0, 0.114, 0.014], c, type === 1 ? '#ff7696' : '#ffd28c', [
              s * 0.078,
              0.064,
              -0.039,
            ])
            if (type === 1 && j === 0) blade([s * 0.379, 0.193, 0], [s * 0.54, 0.49, 0.126], [0.08, 0, 0], violet, '#ff7f96')
          }
      } else if (type === 2) {
        for (const s of sides) {
          wire([[0.114 * s, 0.226, 0], [0.163 * s, 0.393, 0], [0.268 * s, 0.469, 0], [0.381 * s, 0.466, 0]], 0.023, gold)
          gem([0.381 * s, 0.466, 0], 0.078, 0.068, 0.076, gold, sun)
        }
      } else
        for (let i = 0; i < 5; i++) {
          const a = (i * pi) / 4
          blade(
            [0.18 * cos(a), 0.16 * sin(a), 0.013],
            [0.53 * cos(a), 0.49 * sin(a), 0.024],
            [0.085 * sin(a), -0.094 * cos(a), 0.044],
            c,
            '#ffb2d2',
          )
        }
      lathe(
        [0, 0, 0],
        [
          [-0.278, 0, 0, shade(c, 0.83), 0, -0.053],
          [-0.201, 0.241, 0.192, c, 0, -0.029],
          [-0.043, 0.338, 0.268, c],
          [0.122, 0.364, 0.275, t],
          [0.226, 0.268, 0.178, t],
          [0.294, 0, 0, t],
        ],
        12,
      )
      for (const s of sides) {
        eye(0.144 * s, 0.022, -0.247, 0.088)
        gem([s * 0.23, -0.074, -0.207], 0.05, 0.02, 0.018, peach, '#ffd4ca', 5)
        wire([[s * 0.091, 0.157, -0.211], [s * 0.152, 0.174, -0.206], [s * 0.201, 0.161, -0.181]], 0.013, plum, 3)
      }
      smile(0, -0.083, -0.27, 0.09)
    })
  }
  function arm(points, c, skin, r = 0.058, wave = false) {
    wire(points, r, c, 6)
    const p = points.at(-1)
    gem(p, r * 1.26, r * 1.36, r, skin, shade(skin, 1.38))
    if (wave)
      for (let i = -1; i <= 1; i++)
        wire([addScaled(p, [i * 0.023, 0.036, 0]), addScaled(p, [i * 0.068, 0.145 - 0.019 * i * i, -0.016])], 0.02, skin, 5)
  }
  function guest(x, z, r, angle, c, t, skin, tip, type, guide = false) {
    at(x, 0.052, z, angle, r, () => {
      shadow(0, 0.012, 0, 0.627, 0.348, 0.81)
      for (const s of sides) {
        const foot = [0.167 * s, 0.115, -0.069 * s]
        wire([foot, [0.157 * s, 0.314, 0.033 * s], [0.105 * s, 0.518, 0]], 0.074, navy, 6)
        gem(addScaled(foot, [0.025, -0.045, -0.066]), 0.111, 0.075, 0.151, ink, plum)
        wire([foot, addScaled(foot, [0, 0.08, 0])], 0.078, brass, 6)
      }
      lathe(
        [0, 0, 0],
        [
          [0.313, 0.261, 0.214, navy],
          [0.37, 0.275, 0.22, gold],
          [0.402, 0.261, 0.209, c],
          [0.664, 0.155, 0.136, c],
          [0.722, 0.173, 0.143, gold],
          [0.76, 0.154, 0.147, navy],
          [1.009, 0.228, 0.192, c, 0.036],
          [1.115, 0.113, 0.116, t, 0.074],
        ],
        9,
      )
      for (let j = 0; j < 6; j++) {
        const a = (j * pi) / 5
        const q = u => [0.078 + 0.201 * cos(u), 1.046, 0.162 * sin(u)],
          b = u => [-0.127 + 0.477 * cos(u), 0.49 + 0.065 * cos(5 * u), 0.382 * sin(u) + 0.136]
        const lo = b(a + 0.315)
        quad(q(a), q(a + 0.628), b(a + 0.628), lo, c, t, c, shade(c, 0.62))
        tri(q(a), b(a), lo, t, c, c)
        wire([b(a), lo, b(a + 0.628)], 0.02, gold, 3)
      }
      gem([0.083, 1.042, 0], 0.242, 0.108, 0.221, t, gold)
      gem([0.133, 0.961, -0.209], 0.06, 0.09, 0.028, gold, sun)
      face(0.118, 1.292, -0.032, 1, skin, tip, type, guide ? 0.19 : 0)
      if (guide) {
        // Peaked bellhop cap with gold braid, crescent badge, cape emblem, and glowing welcome lantern.
        lathe(
          [0.112, 1.516, -0.01],
          [
            [0, 0.219, 0.217, brass],
            [0.039, 0.244, 0.228, gold],
            [0.066, 0.217, 0.196, navy],
            [0.174, 0.262, 0.236, '#364387'],
            [0.194, 0.255, 0.221, gold],
            [0.21, 0, 0, navy],
          ],
          9,
        )
        gem([0.13, 1.556, -0.183], 0.22, 0.028, 0.175, navy, gold)
        seal(0.13, 1.65, -0.248, 0.098)
        seal(-0.14, 0.68, -0.18, 0.11)
        arm([[0.219, 0.961, 0], [0.439, 0.858, -0.121], [0.786, 1.051, -0.302]], '#b34360', skin, 0.058)
        arm([[-0.121, 0.936, -0.051], [-0.327, 0.748, -0.155], [-0.526, 0.826, -0.295]], navy, skin, 0.058, true)
        wire([[0.72, 1.063, -0.284], [0.826, 1.094, -0.328], [0.897, 1.079, -0.387], [0.898, 0.862, -0.419]], 0.018, brass, 5)
        lantern(0.898, 0.713, -0.419, 0.4, true)
      } else
        for (const s of sides)
          arm([[s * 0.19, 0.936, 0], [s * 0.299, 0.756, -0.04], [s * 0.29, 0.693, -0.196]], c, skin)
    })
  }
  guest(20.12, -38.146, 1.102, 0.243, '#313b91', '#616ece', '#55d6ae', '#c4ffe0', 0, true)
  guest(23.597, -32.05, 1.016, -0.547, rose, gold, '#edf092', sun, 2)
  guest(28.103, -34.516, 0.913, -1.056, '#8857c7', peach, teal, mint, 3)
  guest(26.64, -33.688, 1.078, 0.573, teal, ice, '#ff897e', cream, 1)
  guest(31.117, -37.87, 0.834, -0.7, rose, peach, '#bb81f6', '#fed0ff', 0)
  wire([[27.64, 0.91, -34.47], [27.71, 1.103, -34.47], [27.71, 2.124, -34.47]], 0.022, brass)
  for (let j = 0; j < 12; j++) {
    const p = a => [27.71 + 0.724 * cos(a), 1.925, -34.47 + 0.724 * sin(a)]
    tri(p((j * pi) / 6), p(((j + 1) * pi) / 6), [27.71, 2.244, -34.47], j % 2 ? peach : gold, j % 2 ? rose : sun, cream)
  }
  moored(() => {
    for (const [x, z, r, c, t, skin, cap, type] of [
      [-1.291, -0.292, 0.855, '#9a297d', peach, '#ffcf32', sun, 2],
      [0.822, 0.31, 1.055, '#47418b', gold, '#7672e6', '#a6d2ff', 1],
      [1.397, -0.417, 0.78, teal, mint, '#38d2be', mint, 3],
    ]) {
      at(x, 0.742, z, -0.344, r, () => {
        for (const s of sides) {
          wire([[0.084 * s, 0.056, 0], [s * 0.112, 0.073, -0.277], [s * 0.107, -0.18, -0.319]], 0.062, navy)
          gem([s * 0.106, -0.183, -0.343], 0.08, 0.069, 0.113, brass, gold)
        }
        lathe(
          [0, 0, 0],
          [[0, 0.203, 0.169, navy], [0.067, 0.247, 0.205, c], [0.312, 0.219, 0.163, c], [0.381, 0.239, 0.192, t], [0.452, 0.142, 0.124, t]],
          9,
        )
        face(0, 0.644, -0.021, 0.88, skin, cap, type, -0.095)
        wire([[-0.172, 0.383, -0.136], [0.023, 0.221, -0.192], [0.196, 0.067, -0.157]], 0.041, plum)
        gem([0.052, 0.19, -0.223], 0.052, 0.044, 0.02, gold, sun)
        const adult = type === 1,
          kidWave = type === 3
        arm(
          [
            [-0.183, 0.334, 0],
            [-0.319, 0.395, -0.056],
            adult ? [-0.48, 0.76, -0.19] : kidWave ? [-0.44, 0.68, -0.18] : [-0.48, 0.48, -0.18],
          ],
          c,
          skin,
          0.055,
          adult || kidWave,
        )
        arm([[0.18, 0.321, 0], [0.258, 0.207, -0.064], [0.239, 0.222, -0.259]], c, skin)
        if (type === 2) pilot(-0.51, 0.63, -0.24, 0.62)
        if (adult) {
          for (let i = 0; i < 3; i++) {
            const mx = -0.172 + 0.141 * i,
              mz = -0.304 + (i % 2) * 0.047
            quad(
              [mx, 0.102, mz],
              [mx + 0.141, 0.118, -0.265 - (i % 2) * 0.052],
              [mx + 0.141, 0.412, -0.27 - (i % 2) * 0.05],
              [mx, 0.45, mz],
              i % 2 ? mint : ice,
              cream,
              sun,
              '#fcab48',
            )
          }
          wire([[-0.134, 0.309, -0.334], [-0.028, 0.252, -0.334], [0.068, 0.368, -0.334], [0.178, 0.273, -0.334]], 0.016, rose, 3)
        }
      })
    }
  })
  flush(people, 'The first holiday · lantern exchange')
  ctx.group('Site')
}
