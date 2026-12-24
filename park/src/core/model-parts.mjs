// Shared parts for models: two ways to make a body, and the small things every character or cart needs. Change their size, shape and
// color to suit the model. Heads, bodies and outlines stay each model's own.
// `b` is a builder. x right, y up, front towards -z, meters. Sizes in the comments are for a grown character of 1.6 m.
import {PI, tau, sin, cos, mix, shaded} from './model-builder.mjs'

const INK = '#1b1030',
  GLINT = '#fffdf4'
const add = (p, q, k = 1) => p.map((v, i) => v + q[i] * k),
  minus = (p, q) => p.map((v, i) => v - q[i]),
  cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]],
  unit = p => {
    const l = Math.hypot(...p) || 1
    return p.map(v => v / l)
  }
const pick = (c, i, n) => (Array.isArray(c) ? c[Math.min(c.length - 1, Math.floor((i * c.length) / n))] : c)

// Skins rings of equally many points and closes both ends. c: one color, or a list from the first band to the last.
function skin(b, rings, c, o = {}) {
  const n = rings[0].length,
    bands = rings.length - 1,
    end = (ring, color, turn) => {
      const mid = ring.reduce((s, p) => add(s, p, 1 / n), [0, 0, 0])
      for (let j = 0; j < n; j++) {
        const p = ring[j],
          q = ring[(j + 1) % n]
        b.tri(...(turn ? [mid, p, q] : [mid, q, p]), {...o, c: color})
      }
    }
  for (let i = 0; i < bands; i++)
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n,
        [p, q, r, s] = [rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]],
        color = pick(c, i, bands)
      b.tri(p, r, q, {...o, c: color})
      b.tri(p, s, r, {...o, c: color})
    }
  if (o.foot !== false) end(rings[0], pick(c, 0, bands), true)
  if (o.top !== false) end(rings[bands], pick(c, bands - 1, bands), false)
  return b
}

/** A body, coat, head, boot or pot from stacked ovals, foot first: rows of [y, half width, half depth, z shift, x shift].
 *  o: n sides (10), c one color or a list for the bands, square 0 oval to 1 boxy, foot: false or top: false leaves an end open. */
export function loft(b, rows, o = {}) {
  const n = o.n || 10,
    k = 1 - 0.65 * (o.square || 0),
    bend = v => Math.sign(v) * Math.abs(v) ** k
  return skin(
    b,
    rows.map(([y, w, d, z = 0, x = 0]) =>
      Array.from({length: n}, (_, i) => {
        const a = ((i + 0.5) * tau) / n
        return [x + w * bend(sin(a)), y, z - d * bend(cos(a))]
      }),
    ),
    o.c || '#ffffff',
    {glow: o.glow, glass: o.glass, foot: o.foot, top: o.top},
  )
}

/** An arm, leg, neck, tail, horn or finger through points [x,y,z], with one radius for each point. Closed at both ends.
 *  o: n sides (6), c one color or a list for the bands, flat: how thick it is across its bend plane (1 round, 0.5 flat). */
export function limb(b, points, radii, o = {}) {
  const n = o.n || 6,
    last = points.length - 1,
    way = points.map((p, i) => unit(minus(points[Math.min(last, i + 1)], points[Math.max(0, i - 1)])))
  let side = unit(cross(way[0], Math.abs(way[0][0]) > 0.9 ? [0, 0, 1] : [1, 0, 0]))
  const rings = points.map((p, i) => {
    side = unit(add(side, way[i], -side.reduce((s, v, k) => s + v * way[i][k], 0)))
    const other = cross(way[i], side),
      r = Math.max(1e-4, Array.isArray(radii) ? radii[i] : radii)
    return Array.from({length: n}, (_, j) => {
      const a = ((j + 0.5) * tau) / n
      return add(add(p, side, r * cos(a)), other, r * sin(a) * (o.flat || 1))
    })
  })
  return skin(b, rings, o.c || '#ffffff', {glow: o.glow, glass: o.glass})
}

/** The park's eye: dark rim, colored iris, tall pupil, one glint. Sits on a surface whose front is at z. r about 0.07. 48 triangles.
 *  o: iris, rim, white (a white ball round the iris), look [-1..1, -1..1], turn (radians, to follow a round head), lid color, shut 0..1 */
export function eye(b, x, y, z, r, o = {}) {
  const [u, v] = o.look || [0, 0],
    disc = (R, up, rise, c, n, glow, s = 1, dx = 0, dy = 0) =>
      b.lathe([[R, 0], [R * 0.93, rise], [0, rise * 1.25]], dx, dy, -up, {n, rx: PI / 2, s: [1, 1, s], c, glow})
  return b.at(x, y, z, o.turn || 0, () => {
    disc(r * 1.24, 0, r * 0.2, o.rim || INK, 8, false, 1.06)
    if (o.white) disc(r * 1.05, r * 0.14, r * 0.1, GLINT, 8, true, 1.06)
    disc(r * (o.white ? 0.74 : 1), r * 0.2, r * 0.1, o.iris || '#ffd45a', 8, true, 1.06, u * r * 0.2, v * r * 0.2)
    disc(r * (o.white ? 0.42 : 0.55), r * 0.31, r * 0.05, INK, 6, false, 1.2, u * r * 0.34, v * r * 0.3)
    const g = [u * r * 0.3 + r * 0.26, v * r * 0.3 + r * 0.32, -r * 0.42]
    b.tri(add(g, [-r * 0.2, 0, 0]), add(g, [r * 0.18, -r * 0.16, 0]), add(g, [r * 0.06, r * 0.22, 0]), {c: GLINT, glow: true})
    if (o.lid) {
      const low = 1.2 - 1.9 * (o.shut ?? 0.3),
        edge = [-1.3, -0.7, 0, 0.7, 1.3].map(q => [q * r, r * (low + 0.16 * (1 - q * q))]),
        brow = [1.3, 0.85, 0, -0.85, -1.3].map((q, i) => [q * r, r * [low + 0.1, 1.15, 1.45, 1.15, low + 0.1][i]])
      b.slab([...edge, ...brow], r * 0.3, 0, 0, -r * 0.38, {c: o.lid})
    }
  })
}

/** A mitten hand that hangs from the wrist at (x, y, z): palm, thumb and two fingers. side -1 left, 1 right. s 1 is 0.17 m long.
 *  o: c, tip color, curl 0 open to 1 fist, and rx, rz to turn it at the wrist. 120 triangles. */
export function hand(b, x, y, z, side, o = {}) {
  const s = o.s || 1,
    c = o.c || '#8fa8f0',
    tip = o.tip || mix(c, '#ffffff', 0.35),
    curl = o.curl ?? 0.3,
    [sx, cx, sz, cz] = [sin(o.rx || 0), cos(o.rx || 0), sin(o.rz || 0), cos(o.rz || 0)],
    at = ([u, v, w]) => {
      const [p, q] = [u * cz - v * sz, u * sz + v * cz]
      return [x + s * p, y + s * (q * cx - w * sx), z + s * (q * sx + w * cx)]
    },
    line = (pts, r, colors, flat) => limb(b, pts.map(at), r.map(v => v * s), {n: 6, c: colors, flat})
  line([[0, 0.01, 0], [0, -0.04, 0], [0, -0.09, -0.004]], [0.026, 0.046, 0.04], c, 0.72)
  for (const [k, long] of [[-0.021, 1], [0.021, 0.92]]) {
    const a = curl * 1.5,
      p = [k, -0.085, -0.002],
      q = [k * 1.15, -0.085 - 0.042 * long * cos(a * 0.7), -0.002 - 0.042 * long * sin(a * 0.7)],
      e = [k * 1.1, q[1] - 0.036 * long * cos(a * 1.9), q[2] - 0.036 * long * sin(a * 1.9)]
    line([p, q, e], [0.021, 0.023, 0.013], [c, tip])
  }
  line(
    [[-side * 0.026, -0.035, -0.008], [-side * 0.06, -0.062, -0.022], [-side * 0.058, -0.092, -0.034 - 0.02 * curl]],
    [0.018, 0.02, 0.011],
    [c, tip],
  )
  return b
}

/** A shoe standing on y with the ankle over (x, z), toe to the front. s 1 is 0.25 m long. o: c, sole, cuff colors, turn. 92 triangles. */
export function shoe(b, x, y, z, o = {}) {
  const s = o.s || 1,
    c = o.c || '#e0702c'
  return b.at(x, y, z, o.turn || 0, () => {
    loft(b, [[0, 0.056 * s, 0.118 * s, -0.045 * s], [0.026 * s, 0.062 * s, 0.128 * s, -0.045 * s]], {n: 8, c: o.sole || INK, square: 0.3})
    loft(
      b,
      [
        [0.026 * s, 0.056 * s, 0.118 * s, -0.045 * s],
        [0.065 * s, 0.055 * s, 0.105 * s, -0.036 * s],
        [0.1 * s, 0.045 * s, 0.056 * s, 0.004 * s],
        [0.13 * s, 0.047 * s, 0.05 * s, 0.006 * s],
      ],
      {n: 8, c: [c, c, o.cuff || shaded(c, 0.25)], foot: false},
    )
  })
}

/** A cuff, collar or hem with real thickness: a ring round the y axis at (x, y, z). r inside radius, h height, t thickness. 6 n triangles. */
export const cuff = (b, x, y, z, r, h, o = {}) => {
  const t = o.t || r * 0.22
  return b.lathe([[r, 0], [r + t, 0], [r + t * 0.85, h], [r, h]], x, y, z, {n: o.n || 10, c: o.c || '#ff9b45', rx: o.rx, rz: o.rz, s: o.s})
}

/** A wheel that stands on y and rolls to the front. r radius, w width. o: tire, hub, cap colors, n sides. 12 n triangles. */
export function wheel(b, x, y, z, r, w, o = {}) {
  const n = o.n || 12,
    turned = (prof, c) => b.lathe(prof, x, y + r, z, {n, rz: PI / 2, c})
  turned([[r * 0.62, -w / 2], [r * 0.92, -w / 2], [r, -w * 0.3], [r, w * 0.3], [r * 0.92, w / 2], [r * 0.62, w / 2]], o.tire || '#251f3a')
  for (const s of [-1, 1])
    b.lathe([[r * 0.62, w * 0.5], [r * 0.5, w * 0.34], [r * 0.2, w * 0.34], [0, w * 0.52]], x, y + r, z, {n, rz: (-s * PI) / 2, c: o.hub || '#ffc24d'})
  return b
}

/** A swivel caster under a cart: plate at height h over y, fork and wheel. 110 triangles with n 8. */
export function caster(b, x, y, z, h, o = {}) {
  const r = o.r || h * 0.38,
    steel = o.c || '#8f97ad'
  b.chamfer(r * 1.5, h * 0.09, r * 1.5, x, y + h * 0.955, z, {c: steel, r: h * 0.02})
  for (const s of [-1, 1])
    b.slab([[-r * 0.3, 0], [r * 0.3, 0], [r * 0.55, h * 0.91 - r], [-r * 0.55, h * 0.91 - r]], r * 0.14, x + s * r * 0.5, y + r, z, {c: steel, ry: PI / 2})
  b.lathe([[0, -r * 0.3], [r * 0.9, -r * 0.3], [r, 0], [r * 0.9, r * 0.3], [0, r * 0.3]], x, y + r, z, {n: o.n || 8, rz: PI / 2, c: o.tire || '#251f3a'})
  return b
}

/** A closed carton standing on y: soft edges, tape over the top and down both ends, a label at the front. 58 triangles. */
export function carton(b, x, y, z, w, h, d, o = {}) {
  const c = o.c || '#c08a55',
    tape = o.tape || mix(c, '#fff1d0', 0.55),
    e = 0.003
  b.at(x, y, z, o.turn || 0, () => {
    b.chamfer(w, h, d, 0, h / 2, 0, {c: [shaded(c, 0.14), c], r: Math.min(w, h, d) * 0.045})
    const t = Math.min(w, d) * 0.1,
      down = h * 0.74
    const patch = (p, q, r, v, color) => b.tri(p, q, r, {c: color}).tri(p, r, v, {c: color})
    patch([-t, h + e, -d / 2], [t, h + e, -d / 2], [t, h + e, d / 2], [-t, h + e, d / 2], tape)
    for (const s of [-1, 1]) {
      const zz = s * (d / 2 + e)
      patch([-s * t, h + e, zz], [s * t, h + e, zz], [s * t, down, zz], [-s * t, down, zz], tape)
    }
    if (o.label === false) return
    const f = -d / 2 - e
    patch([w * 0.08, h * 0.2, f], [w * 0.4, h * 0.2, f], [w * 0.4, h * 0.5, f], [w * 0.08, h * 0.5, f], o.label || '#fff6e2')
  })
  return b
}

/** A folded leaf from its root: two halves with a crease, seen from both sides. to: its tip, wide: half width. o: c, back color, sag. 8 triangles. */
export function leaf(b, root, to, wide, o = {}) {
  const c = o.c || '#4fae4a',
    dark = shaded(c, 0.16),
    way = unit(minus(to, root)),
    across = unit(cross(way, Math.abs(way[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0])),
    up = cross(across, way),
    mid = add(add(root, minus(to, root), 0.45), up, wide * (o.sag ?? 0.5))
  for (const s of [-1, 1]) {
    const edge = add(add(root, minus(to, root), 0.4), across, s * wide),
      paint = s < 0 ? c : dark
    for (const [p, q, r] of [[root, mid, edge], [mid, to, edge]])
      b.tri(p, q, r, {c: s < 0 ? paint : o.back || dark}).tri(p, r, q, {c: s < 0 ? o.back || dark : paint})
  }
  return b
}

/** A tuft of leaves, moss, grass or wool round (x, y, z). o: count, long, wide, lean 0 upright to 1 flat, c a list of colors, seed. */
export function tuft(b, x, y, z, o = {}) {
  const count = o.count || 7,
    colors = [].concat(o.c || ['#3f9a4a', '#6cc04f', '#2f7d4c'])
  for (let i = 0; i < count; i++) {
    const wild = k => (sin((i + 1) * 12.9898 * k + (o.seed || 0) * 7.7) * 43758.5453) % 1,
      a = (i * tau) / count + wild(1) * 0.3,
      l = (o.long || 0.25) * (0.86 + 0.18 * wild(2)),
      lean = (o.lean ?? 0.5) * (1 + 0.2 * wild(3)) * (PI / 2)
    leaf(b, [x, y, z], [x + l * sin(lean) * cos(a), y + l * cos(lean), z + l * sin(lean) * sin(a)], o.wide || 0.06, {c: colors[i % colors.length], sag: o.sag})
  }
  return b
}
