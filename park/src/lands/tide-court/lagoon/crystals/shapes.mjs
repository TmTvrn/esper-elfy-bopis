// Shapes of the crystal piece: prisms with cut edges, rough rock, star lamps, notched leaves.
import {T, hull, turned, TAU, V} from '../../../../style/pbr/kit.mjs'

/** A repeatable source of chance, 0..1. */
export const chance = seed => () => ((seed = (seed * 16807 + 12345) % 2147483647) / 2147483647)
const Y = V(0, 1, 0)

/** Turns a shape made along +y so that it points along dir, and sets its foot at `from`. */
export function aim(g, from, dir) {
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, V(dir).normalize()))
  g.translate(...from)
  return g
}

/**
 * A thick six-sided gem column grown from `root` out through `mid`. `len` is the length that shows around mid, `r` the radius there.
 * Every long edge has a 2.5 cm wide flat bevel cut; the tip is a slanted pyramid of 3 to 5 clean flat faces (never a thin paper splinter).
 */
export function shard(root, mid, len, r, seed, sides = 6) {
  const rnd = chance(seed * 977 + 31),
    dir = V(mid).sub(V(root)),
    reach = dir.length(),
    total = reach + len / 2,
    tip = Math.min(r * 1.05, total * 0.36),
    pts = [],
    turn = rnd() * TAU,
    slantAng = rnd() * TAU,
    // regular-ish hexagonal column (solid & weighty)
    k = Array.from({length: sides}, () => 0.92 + 0.16 * rnd()),
    bevel = Math.min(0.013, r * 0.14), // ~2.5 cm wide cut along every long edge
    ringAt = (y, scale, slant = 0) => {
      for (let i = 0; i < sides; i++) {
        const R = r * scale * k[i],
          da = bevel / Math.max(0.04, R),
          sy = slant * tip * 0.24 * Math.cos((i / sides) * TAU - slantAng)
        for (const d of [-da, da]) {
          const a = turn + (i / sides) * TAU + d
          pts.push([R * Math.cos(a), y + sy, R * Math.sin(a)])
        }
      }
    }
  ringAt(0, 0.84, 0)
  ringAt(Math.max(total * 0.28, reach - len * 0.22), 1.0, 0)
  ringAt(total - tip, 0.95, 1)
  // slanted apex offset toward the high side of the bevel so 3–5 broad faces form the tip
  const lean = r * (0.14 + 0.18 * rnd())
  pts.push([lean * Math.cos(turn + slantAng), total, lean * Math.sin(turn + slantAng)])
  return aim(hull(pts), root, dir.toArray())
}

/** A lump of rock. */
export function rock(at, rx, ry, rz, seed, n = 14) {
  const rnd = chance(seed * 131 + 7)
  return hull(
    Array.from({length: n}, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / n,
        q = Math.sqrt(1 - y * y),
        a = i * 2.4,
        k = 0.75 + 0.45 * rnd()
      return [at[0] + rx * k * q * Math.cos(a), at[1] + ry * k * y, at[2] + rz * k * q * Math.sin(a)]
    }),
  )
}

/** A plump star of five points in the xy plane, tips cut to 2 cm, ridged front and back. R across the points, deep at the middle. */
export function star(R, deep, rim = deep * 0.4) {
  const out = []
  for (let i = 0; i < 5; i++) {
    const a = Math.PI / 2 + (i / 5) * TAU,
      [c, n] = [Math.cos(a), Math.sin(a)],
      half = 0.01
    out.push([R * c + half * n, R * n - half * c], [R * c - half * n, R * n + half * c], [R * 0.6 * Math.cos(a + TAU / 10), R * 0.6 * Math.sin(a + TAU / 10)])
  }
  const pos = [],
    mid = [0, 0, deep],
    back = [0, 0, -deep]
  for (let i = 0; i < out.length; i++) {
    const [p, q] = [out[i], out[(i + 1) % out.length]],
      pf = [...p, rim],
      qf = [...q, rim],
      pb = [...p, -rim],
      qb = [...q, -rim]
    pos.push(...mid, ...pf, ...qf, ...back, ...qb, ...pb, ...pf, ...pb, ...qb, ...pf, ...qb, ...qf)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}

/** A heart-shaped leaf with rounded shoulders, a V-fold along the midrib, and a pointed tip bent gently to one side.
 *  Grows along +y from stem notch 0, face to +z. */
export function frond(long, wide, thick = 0.008, fold = 0.42, bend = 0.22, skew = 0.22) {
  // [midribY, edgeY, halfWidthFrac] — heart lobes bulge back behind y=0 at the rounded shoulder, then taper to a pointed tip
  const rows = [
      [0.0, -0.09, 0.34],
      [0.08, 0.05, 0.86],
      [0.24, 0.22, 1.0],
      [0.48, 0.46, 0.82],
      [0.74, 0.73, 0.42],
      [1.0, 1.0, 0.0],
    ],
    pos = [],
    uv = [],
    at = (i, s, side) => {
      const [ym, ye, w] = rows[i],
        y = s ? ye : ym,
        t = Math.max(0, y),
        // pointed tip bends gently to one side
        skewX = skew * wide * t * t,
        x = (s * w * wide) / 2 + skewX,
        z = (s ? (w * wide * 0.5) * fold : (side * thick * Math.min(1, w * 1.4 + 0.25)) / 2) + long * bend * t * t
      return [[x, long * y, z], [s, t]]
    }
  for (let i = 0; i < rows.length - 1; i++)
    for (const s of [-1, 1])
      for (const side of [-1, 1]) {
        const [a, b, c, d] = [at(i, 0, side), at(i, s, side), at(i + 1, s, side), at(i + 1, 0, side)]
        for (const q of s * side > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) pos.push(...q[0]), uv.push(q[1][0], q[1][1] * 0.45)
      }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}

/** A faceted drop hanging from 0 downward: short crown, long point. */
export const drop = (r, long, n = 6) => turned([[0, -long], [r * 0.55, -long * 0.72], [r, -long * 0.34], [r * 0.78, -long * 0.12], [r * 0.3, 0], [0, 0]], n)

/** The triangles of a shape in three heaps: 0 faces turned from the light, 1 faces turned to it, 2 the narrow edge cuts. */
export function split(g, light = V(-0.55, -0.45, 0.7).normalize()) {
  const P = g.attributes.position.array,
    out = [[], [], []],
    a = V(0, 0, 0),
    b = V(0, 0, 0),
    c = V(0, 0, 0)
  for (let i = 0; i < P.length; i += 9) {
    a.fromArray(P, i)
    b.fromArray(P, i + 3)
    c.fromArray(P, i + 6)
    const n = b.clone().sub(a).cross(c.clone().sub(a)),
      longest = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)),
      thin = n.length() / (longest || 1)
    out[thin < 0.032 ? 2 : n.normalize().dot(light) > 0.42 ? 1 : 0].push(...P.slice(i, i + 9))
  }
  return out.map((list, i) => [i, list]).filter(([, list]) => list.length).map(([i, list]) => [i, new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(list, 3))])
}
