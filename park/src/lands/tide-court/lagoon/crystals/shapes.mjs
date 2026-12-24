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
 * A six-sided prism grown from `root` out through `mid`. `len` is the length that shows around mid, `r` the radius there.
 * Every long edge has a narrow cut, two shoulders are chipped, the tip is a chisel.
 */
export function shard(root, mid, len, r, seed, sides = 6) {
  const rnd = chance(seed * 977 + 31),
    dir = V(mid).sub(V(root)),
    reach = dir.length(),
    total = reach + len / 2,
    tip = Math.min(r * 1.15, total * 0.4),
    pts = [],
    turn = rnd() * TAU,
    k = Array.from({length: sides}, () => 0.84 + 0.3 * rnd()),
    ringAt = (y, scale, chip) => {
      for (let i = 0; i < sides; i++) {
        const R = r * scale * k[i],
          cut = chip.includes(i) ? 0.82 : 1
        for (const d of [-0.075, 0.075]) {
          const a = turn + (i / sides) * TAU + d
          pts.push([R * cut * Math.cos(a), y - (1 - cut) * tip * 1.6, R * cut * Math.sin(a)])
        }
      }
    },
    c1 = Math.floor(rnd() * sides)
  ringAt(0, 0.62, [])
  ringAt(Math.max(total * 0.3, reach - len * 0.2), 1, [])
  ringAt(total - tip, 0.9, [c1, (c1 + 3) % sides])
  // broken planes: a low point on every side splits the face into a few cuts
  for (let i = 0; i < sides; i++) {
    const a = turn + ((i + 0.3 + 0.4 * rnd()) / sides) * TAU,
      R = r * 0.94 * Math.cos(Math.PI / sides) * ((k[i] + k[(i + 1) % sides]) / 2) * (1.03 + 0.05 * rnd())
    pts.push([R * Math.cos(a), total * (0.25 + 0.55 * rnd()), R * Math.sin(a)])
  }
  const lean = (rnd() - 0.5) * r * 0.5
  for (const s of [-1, 1]) pts.push([lean + s * r * 0.28 * Math.cos(turn), total - (s > 0 ? tip * 0.12 : 0), lean + s * r * 0.28 * Math.sin(turn)])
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

/** A star of five points in the xy plane, ridged front and back with a cut rim. R across the points, deep at the middle. */
export function star(R, deep, rim = deep * 0.34) {
  const out = Array.from({length: 10}, (_, i) => {
      const a = Math.PI / 2 + (i / 10) * TAU,
        k = i % 2 ? R * 0.5 : R
      return [k * Math.cos(a), k * Math.sin(a)]
    }),
    pos = [],
    mid = [0, 0, deep],
    back = [0, 0, -deep]
  for (let i = 0; i < 10; i++) {
    const [p, q] = [out[i], out[(i + 1) % 10]],
      pf = [...p, rim],
      qf = [...q, rim],
      pb = [...p, -rim],
      qb = [...q, -rim]
    pos.push(...mid, ...pf, ...qf, ...back, ...qb, ...pb, ...pf, ...pb, ...qb, ...pf, ...qb, ...qf)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}

/** A thick leaf folded along the middle, with a notch at the tip. Grows along +y from 0, face to +z. */
export function frond(long, wide, thick = 0.012, fold = 0.35, bend = 0.25) {
  const rows = [[0, 0.05], [0.16, 0.66], [0.38, 1], [0.64, 0.88], [0.86, 0.6], [1.04, 0.3]],
    pos = [],
    uv = [],
    at = (i, s, side) => {
      const [t, w] = rows[i],
        y = i === rows.length - 1 && !s ? 0.82 : t,
        x = (s * w * wide) / 2
      return [[x, long * y, Math.abs(x) * fold + long * bend * y * y + (s ? 0 : (side * thick * Math.min(1, w * 1.6)) / 2)], [s, y]]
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

/** The triangles of a shape in two heaps: 0 the plain faces, 1 the narrow cuts and the faces turned to the light below. */
export function split(g, light = V(-0.1, -0.55, 0.8).normalize()) {
  const P = g.attributes.position.array,
    out = [[], []],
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
    out[thin < 0.045 || n.normalize().dot(light) > 0.8 ? 1 : 0].push(...P.slice(i, i + 9))
  }
  return out.map((list, i) => [i, list]).filter(([, list]) => list.length).map(([i, list]) => [i, new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(list, 3))])
}
