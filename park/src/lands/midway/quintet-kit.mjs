// The modelling helpers of the Midway: painted plates, marquee lettering and the faceted brass shapes the automatons are built from.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {turnY, turnX} from '../../core/quaternions.mjs'
import {mixPoints, addScaled, cross} from '../../core/points.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {turnedFrame} from '../../props/turned-frame.mjs'
const PI = Math.PI,
  tau = PI * 2

export function quintetKit() {
  const {put, group, tube, beam} = ctx
  const frame = turnedFrame(put)

  const G = group('midway1')
  const FL = 6.085

  const LIME = '#b6ff1f',
    AMETH = '#b050ff',
    COB = '#2a6bff',
    TAN = '#ff8a1f',
    PINK = '#ff5fb8',
    YEL = '#ffd43a',
    AQUA = '#47e4ff',
    VIO = '#b88aff',
    CORAL = '#ff6a52',
    TURQ = '#2fd8c8'
  const BRASS = '#d4a444',
    BRASS2 = '#9c6a2a',
    COPPER = '#c9703c',
    PLUM = '#2e1747',
    PLUM2 = '#512a78',
    TEAL = '#16a79a',
    CREAM = '#f6ead0'

  // Flat painted planes (canvas texture, cached by key). The mesh takes a quaternion so it can sit on a tilted face.
  const mats = new Map()
  function plateQ(X, Y, Z, w, h, q, key, paint) {
    if (!mats.has(key)) {
      const cw = 512,
        ch = Math.max(64, Math.round((512 * h) / w))
      const cv = document.createElement('canvas')
      cv.width = cw
      cv.height = ch
      paint(cv.getContext('2d'), cw, ch)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      t.anisotropy = 4
      mats.set(key, new T.MeshBasicMaterial({map: t, side: T.DoubleSide, transparent: true, alphaTest: 0.04}))
    }
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mats.get(key))
    m.position.copy(V(X, Y, Z))
    m.quaternion.copy(q)
    G.add(m)
  }
  // A plate on a frame face: (u,h,v) centre, tilt as in plane().
  const facePlate = (f, u, h, v, w, hh, key, paint, tilt = 0) =>
    plateQ(...f.at(u, h, v), w, hh, turnY(f.ry).multiply(turnX(tilt)), key, paint)
  // Lit marquee lettering on a dark ground with a gold rule.
  const marquee =
    (str, bg, ink, rule, font = 900) =>
    (a, cw, ch) => {
      a.fillStyle = bg
      a.fillRect(0, 0, cw, ch)
      a.strokeStyle = rule
      a.lineWidth = Math.max(4, ch * 0.05)
      a.strokeRect(ch * 0.07, ch * 0.07, cw - ch * 0.14, ch * 0.86)
      a.font = `${font} ${Math.round(ch * 0.58)}px sans-serif`
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillStyle = 'rgba(0,0,0,.45)'
      a.fillText(str, cw / 2 + 4, ch / 2 + 7, cw * 0.88)
      a.fillStyle = ink
      a.fillText(str, cw / 2, ch / 2 + 2, cw * 0.88)
    }
  // Row of lit bulbs along a straight line in plan (x,y,z to x,y,z), n bulbs, alternating colours.
  const bulbs = (a, b, n, cols, r = 0.04) => {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0.5
      put(
        'seed',
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        r,
        r,
        r,
        cols[i % cols.length],
        0,
        0,
        0,
        true,
      )
    }
  }
  // =====================================================================================================
  // FLOOR: a warm confetti carpet in front of the cabinets, a dark star ring under the band, kept thin so it never tags a cart.
  // THE CLOCKWORK QUINTET: bandstand on the north screen wall (z 34.9), facing south into the plaza.
  // Stage x 27.6..35.2, z 31.1..34.88, top y 6.485 (0.4 m). Frame fS: origin on the wall at x 31.4, u runs east, v runs south (toward the audience).
  // =====================================================================================================
  const ST = 0.4
  const fS = frame(31.4, FL + ST, 34.88, -PI / 2)

  const ppl = (f, pl, tilt, a, b, c, w, h, key, paint) => plateQ(...pl.P(a, b, c), w, h, turnY(f.ry).multiply(turnX(tilt)), key, paint)
  // The music box uses two batches. Facets are coloured at the corners, including
  // amber reflections from below, cool rims, and the dark side of the brass.
  const gold = '#ffb037',
    sun = '#ffed99',
    ink = '#21142f',
    bronze = '#9a4426',
    ox = '#54233a',
    rose = '#fb294f',
    white = '#fff5dc'
  const berry = '#a81449',
    jade = '#167a82',
    mint = '#8bfff0',
    navy = '#212053',
    violet = '#7b35cd',
    lemon = '#fffc57'
  const X = [1, 0, 0],
    Y = [0, 1, 0],
    Z = [0, 0, 1],
    sides = [-1, 1]

  const unit = a => a.map(x => x / Math.hypot(...a))

  const colours = new Map()
  const color = c => {
    if (typeof c !== 'string') return c
    if (!colours.has(c)) colours.set(c, new T.Color(c))
    return colours.get(c)
  }
  const tint = (c, k) => color(c).clone().multiplyScalar(k)
  const mix = (c, b, t) => color(c).clone().lerp(color(b), t)
  const solid = {xyz: [], rgb: [], ix: []},
    glow = {xyz: [], rgb: [], ix: []}
  function face(pts, cols, b = solid) {
    const base = b.xyz.length / 3
    pts.forEach((p, i) => {
      b.xyz.push(...p)
      const c = color(cols[i] ?? cols[0])
      b.rgb.push(...[c.r, c.g, c.b].map(v => Math.min(255, Math.round(v * 255))))
      if (i >= 2) b.ix.push(base, base + i - 1, base + i)
    })
  }
  const quad = (a, b, c, d, l, h = l) => face([a, b, c, d], [l, l, h, h])
  const tri = (a, b, c, l, h = l) => face([a, b, c], [l, l, h])
  const plane =
    (p, u = X, v = Y, w = Z) =>
    (x, y, z = 0) =>
      addScaled(addScaled(addScaled(p, u, x), v, y), w, z)
  const basis = dir => {
    const w = unit(dir),
      u = unit(cross(Math.abs(w[1]) > 0.95 ? Z : Y, w)),
      v = cross(w, u)
    return [u, v, w]
  }
  // Lathed enamel, joint pins, tapered tubing and bezels. Rings can share
  // the same axial height, to form a horizontal lip or a recessed seat.
  function spin(p, dir, profile, n = 10, caps = true) {
    const [u, v, w] = basis(dir),
      P = plane(p, u, v, w)
    let last, prev
    for (const [z, r, c] of profile) {
      const ring = aroundCircle(n, a => P(r * cos(a), r * sin(a), z))
      if (last)
        ring.forEach((pt, i) => {
          const j = (i + 1) % n,
            a = (tau * (i + 0.5)) / n,
            k = 0.74 + 0.27 * cos(a * 2 + 0.7) + 0.12 * sin(a * 3)
          const shade = C => (C === gold ? mix(tint(C, k), sun, Math.max(0, cos(a * 3 + 0.5)) ** 8 * 0.69) : tint(C, k))
          quad(last[i], last[j], ring[j], pt, shade(prev), shade(c))
        })
      else if (caps) face(ring, [tint(c, 0.53)])
      last = ring
      prev = c
    }
    if (caps) face(last, [prev])
  }
  function bar(a, b, r, c = gold, R = r, h = c, n = 6, caps = false) {
    const d = addScaled(b, a, -1)
    spin(a, d, [[0, r, c], [Math.hypot(...d), R, h]], n, caps)
  }
  const path = (pts, r, c, n = 5) => pts.slice(1).forEach((q, i) => bar(pts[i], q, r, c, r, c, n))
  function band(p, axis, r, width, c, n = 12) {
    const P = plane(p, ...basis(axis))
    const pair = a => [P((r - width) * cos(a), (r - width) * sin(a)), P(r * cos(a), r * sin(a))]
    let last = pair(0)
    for (let i = 1; i <= n; i++) {
      const next = pair((tau * i) / n)
      quad(last[0], next[0], next[1], last[1], tint(c, 0.64), c)
      last = next
    }
  }
  function gem(p, r, lo, hi = white, h = r, d = r, n = 6) {
    const rim = aroundCircle(n, a => addScaled(p, [r * cos(a), 0, d * sin(a)]))
    rim.forEach((q, i) => {
      const m = rim[(i + 1) % n],
        c = mix(lo, hi, 0.2 + 0.15 * sin(i * 2))
      tri(q, m, addScaled(p, Y, h), c, hi)
      tri(q, m, addScaled(p, Y, -h), c, tint(lo, 0.5))
    })
  }
  function star(p, r, c = gold, tip = sun, roll = 0) {
    const rim = aroundCircle(10, (a, i) => addScaled(p, [-sin(a + roll), cos(a + roll), 0], i % 2 ? r * 0.44 : r))
    rim.forEach((q, i) => {
      const m = rim[(i + 1) % 10]
      tri(q, m, addScaled(p, Z, r * 0.31), i % 2 ? c : tip, white)
      tri(q, m, addScaled(p, Z, -r * 0.24), bronze, c)
    })
  }
  // Small halos use additive vertex gradients, with no sprite textures.
  function halo(p, r, c, axis = Z, k = 0.27) {
    const P = plane(p, ...basis(axis)),
      rim = aroundCircle(10, a => P(cos(a) * r, sin(a) * r))
    rim.forEach((pt, i) => face([p, pt, rim[(i + 1) % 10]], [tint(c, k * 0.45), inkBlack, inkBlack], glow))
  }
  const inkBlack = '#000000'
  const lamp = (p, r, c) => {
    gem(p, r, c, white)
    halo(addScaled(p, Z, r * 0.6), r * 2.6, c)
  }
  const block = (p, w, h, d, c, roll = 0) => fS.part('box', ...p, w, h, d, c, roll, 0, true)
  const shell = (p, w, h, d, c, roll = 0) => fS.part('round', ...p, w, h, d, c, roll)
  function jewel(p, r, c) {
    spin(p, Z, [[-r * 0.23, r, ink], [0, r, gold], [r * 0.13, r * 0.84, sun], [r * 0.14, r * 0.71, bronze]], 10)
    gem(addScaled(p, Z, r * 0.18), r * 0.72, c, white, r * 0.72, r * 0.44, 8)
    gem(addScaled(p, [0.21, 0.38, 0.5], r), r * 0.14, white)
  }
  function key(p, sign = 1, r = 0.095) {
    const q = addScaled(p, X, sign * r * 3.6)
    bar(p, q, 0.032, bronze, 0.047, gold)
    for (const s of sides) {
      const o = addScaled(q, Y, s * r * 0.92)
      spin(
        o,
        Z,
        [
          [-0.041, r, bronze],
          [0.02, r, gold],
          [0.042, r * 0.87, sun],
          [0.042, r * 0.55, gold],
          [-0.041, r * 0.55, bronze],
          [-0.041, r, bronze],
        ],
        9,
        false,
      )
    }
  }
  // Cogs have a solid toothed edge, dark aperture and spokes. Turntables
  // reuse the same profile laid flat, with an inlaid shadow on the deck.
  function cog(p, R, n, axis, depth, c = gold, hub = null) {
    const [u, v, w] = basis(axis),
      P = plane(p, u, v, w),
      top = addScaled(p, w, depth)
    const rim = []
    for (let i = 0; i < n * 4; i++) {
      const a = (tau * i) / (4 * n),
        r = R * (i % 4 < 2 ? 1 : 0.87)
      rim.push([P(r * cos(a), r * sin(a)), P(r * cos(a), r * sin(a), depth), P(0.69 * R * cos(a), 0.69 * R * sin(a), depth)])
    }
    rim.forEach(([a, b, m], i) => {
      const [d, e, l] = rim[(i + 1) % rim.length],
        h = i % 4 === 0 ? c : tint(c, 0.49)
      quad(a, d, e, b, tint(h, 0.26), h)
      quad(b, e, l, m, i % 4 === 0 ? mix(c, sun, 0.28) : c, tint(c, 0.68))
    })
    spin(p, w, [[0, R * 0.79, bronze], [depth * 0.78, R * 0.79, axis === Y ? '#582939' : '#41213d']], n)
    if (axis === Y) {
      band(top, Y, R * 0.78, R * 0.095, sun, 2 * n)
      halo(addScaled(p, Y, 0.017), R * 1.3, c, Y, 0.18)
    } else {
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6 + 0.22
        bar(P(0, 0, depth * 0.74), P(0.72 * R * cos(a), 0.72 * R * sin(a), depth * 0.74), R * 0.05, tint(c, 0.7), R * 0.05, c, 4)
      }
      jewel(top, R * 0.42, hub)
    }
  }
  function shadowDisc(p, rx, rz = rx, y = 0.009, n = 14) {
    const c = [p[0], y, p[2]],
      inC = '#12071b',
      midC = '#220d29',
      outC = '#4b1d3d'
    const r1 = aroundCircle(n, a => [p[0] + rx * 0.62 * cos(a), y + 0.002, p[2] + rz * 0.62 * sin(a)])
    const r2 = aroundCircle(n, a => [p[0] + rx * cos(a), y, p[2] + rz * sin(a)])
    r1.forEach((q, i) => {
      const j = (i + 1) % n
      tri(c, q, r1[j], inC, midC)
      quad(q, r1[j], r2[j], r2[i], midC, outC)
    })
  }
  function grin(p, w, h, roll = 0, cLip = gold, teeth = 4) {
    const cs = cos(roll),
      sn = sin(roll)
    const pt = (u, v, z = 0) => addScaled(p, [u * cs - v * sn, u * sn + v * cs, z])
    const segs = 8,
      top = [],
      bot = []
    for (let i = 0; i <= segs; i++) {
      const t = (i / segs) * 2 - 1,
        u = t * w,
        z = -0.022 * t * t
      top.push(pt(u, h * 0.28 * (t * t - 0.35), z))
      bot.push(pt(u, -h * (1 - 0.72 * t * t), z))
    }
    for (let i = 0; i < segs; i++) quad(top[i], top[i + 1], bot[i + 1], bot[i], ink, '#140a20')
    for (let i = 1; i <= teeth; i++) {
      const t = (i / (teeth + 1)) * 2 - 1,
        u = t * w * 0.86,
        z = -0.02 * t * t + 0.006
      const a = pt(u, h * 0.18 * (t * t - 0.35), z),
        b = pt(u, -h * 0.74 * (1 - 0.72 * t * t), z)
      bar(a, b, w * 0.065, CREAM, w * 0.055, white, 4)
    }
    path(
      top.map(q => addScaled(q, Z, 0.009)),
      h * 0.15,
      cLip,
      4,
    )
    path(
      bot.map(q => addScaled(q, Z, 0.011)),
      h * 0.18,
      mix(cLip, sun, 0.35),
      4,
    )
  }
  function brow(p, w, tilt = 0, c = gold) {
    const cs = cos(tilt),
      sn = sin(tilt)
    bar(addScaled(p, [-w * cs, -w * sn, 0]), addScaled(p, [w * cs, w * sn, 0]), 0.017, bronze, 0.019, mix(c, sun, 0.35), 5, true)
  }
  function dais(x, z, r, h = 0.125) {
    shadowDisc([x, 0, z], r * 1.26, r * 1.22, 0.009, 16)
    spin([x, 0.016, z], Y, [[0, r * 1.04, ink], [0.012, r * 1.04, ink]], 16)
    cog([x, 0.026, z], r, r > 0.6 ? 20 : 13, Y, h - 0.026)
    band([x, h + 0.004, z], Y, r * 0.64, 0.018, gold, 18)
  }
  // Ball-and-socket elbows, sliding wrist sleeves and jointed fingers.
  function limb(a, b, d, c, cuff = gold, r = 0.049) {
    for (const p of [a, b]) {
      gem(p, r * 1.65, ox, gold)
      spin(p, Z, [[0.032, r * 1.24, bronze], [0.067, r * 1.15, gold], [0.073, r * 0.73, ink]], 7)
    }
    bar(a, b, r * 1.19, c, r * 0.72, bronze, 7)
    bar(b, d, r * 0.65, gold, r * 0.7, sun)
    bar(mixPoints(b, d, 0.17), mixPoints(b, d, 0.69), r * 0.84, c, r * 1.06, c, 7, true)
    bar(mixPoints(b, d, 0.62), mixPoints(b, d, 0.83), r * 1.22, bronze, r * 1.34, cuff, 8, true)
    bar(mixPoints(b, d, 0.79), mixPoints(b, d, 0.84), r * 1.39, gold, r * 1.39, sun)
  }
  function grip(p, c = ink, r = 0.079) {
    shell(p, r, r * 0.91, r, c)
    for (let i = -1; i <= 1; i++) {
      const a = addScaled(p, [i * 0.6, 0.53, 0.4], r),
        b = addScaled(p, [i * 0.63, 0.05, 1.04], r)
      bar(a, b, r * 0.24, c, r * 0.25, white, 5)
      bar(b, addScaled(b, [0.13, -0.47, -0.06], r), r * 0.25, white, r * 0.19, gold, 5, true)
    }
  }
  function strike(p, m, c, r = 0.084) {
    bar(mixPoints(p, m, -0.28), m, 0.018, bronze, 0.014, sun, 6, true)
    gem(m, r, c, white, r * 1.12, r, 8)
    halo(m, r * 2, c)
    grip(p)
  }
  function optic(p, r, iris = YEL, dx = 0) {
    spin(
      p,
      Z,
      [[-r * 0.55, r * 0.8, ink], [0, r * 1.14, bronze], [0.11 * r, r * 1.14, sun], [0.18 * r, r, gold], [0.19 * r, r * 0.82, ink]],
      12,
    )
    const q = addScaled(p, [dx, 0.05, 0.22], r)
    gem(q, r * 0.74, iris, lemon, r * 0.75, 0.22 * r, 8)
    gem(addScaled(q, Z, 0.17 * r), r * 0.33, ink, navy, r * 0.44, r * 0.16)
    gem(addScaled(q, [0.18, 0.27, 0.34], r), r * 0.14, white)
    gem(addScaled(q, [-0.16, -0.18, 0.31], r), r * 0.08, sun)
  }
  // Separate boots and bent legs on all four instrumentalists. Each waist
  // terminates in a different layered enamel shell and a real winding arbor.
  function player(x, z, r, hip, shoulder, c, accent, s, flare) {
    dais(x, z, r)
    halo([x, 0.03, z], r * 3.1, accent, Y, 0.3)
    halo([x, 0.034, z + 0.12], r * 1.9, mix(accent, white, 0.4), Y, 0.2)
    for (const side of sides) {
      const shoe = [x + 0.18 * side, 0.19, z - 0.074 * side]
      const knee = mixPoints(shoe, hip, 0.53)
      knee[0] += 0.088 * side
      knee[2] += 0.123
      limb(addScaled(hip, X, 0.11 * side), knee, addScaled(shoe, Y, 0.048), accent, gold, 0.045)
      shell(addScaled(shoe, Z, 0.04), 0.113, 0.09, 0.166, c)
      bar(addScaled(shoe, Y, -0.056), addScaled(shoe, Y, -0.034), 0.117, bronze, 0.112, gold, 8, true)
    }
    const mid = mixPoints(hip, shoulder, 0.48)
    bar(hip, shoulder, 0.118, ink, 0.143, bronze, 8)
    spin(hip, Y, [[-0.07, flare, gold], [-0.047, flare, c], [0.106, 0.158, accent], [0.139, 0.172, gold]], 10)
    shell(mid, 0.188, 0.224, 0.165, c)
    bar(mid, shoulder, 0.142, accent, 0.218, c, 9, true)
    bar(addScaled(shoulder, Y, -0.024), shoulder, 0.225, bronze, 0.215, gold, 9)
    key(addScaled(mid, Z, -0.108), s)
    star(addScaled(mid, Z, 0.178), 0.074)
  }
  return {
    put,
    group,
    tube,
    beam,
    frame,
    G,
    FL,
    LIME,
    AMETH,
    COB,
    TAN,
    PINK,
    YEL,
    AQUA,
    VIO,
    CORAL,
    TURQ,
    BRASS,
    BRASS2,
    COPPER,
    PLUM,
    PLUM2,
    TEAL,
    CREAM,
    mats,
    plateQ,
    facePlate,
    marquee,
    bulbs,
    ST,
    fS,
    ppl,
    gold,
    sun,
    ink,
    bronze,
    ox,
    rose,
    white,
    berry,
    jade,
    mint,
    navy,
    violet,
    lemon,
    X,
    Y,
    Z,
    sides,
    unit,
    colours,
    color,
    tint,
    mix,
    solid,
    glow,
    face,
    quad,
    tri,
    plane,
    basis,
    spin,
    bar,
    path,
    band,
    gem,
    star,
    halo,
    inkBlack,
    lamp,
    block,
    shell,
    jewel,
    key,
    cog,
    shadowDisc,
    grin,
    brow,
    dais,
    limb,
    grip,
    strike,
    optic,
    player,
    PI,
    tau,
  }
}
