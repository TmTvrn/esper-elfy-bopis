// Chunky rocks for both walls: a hull around a box whose corners are pushed about. Same seed, same rock.
import {hull, T, PI} from '../../../style/pbr/kit.mjs'
export const random = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
/** w along x, h up, d along z, middle at 0. cut: how much the corners are broken, 0 to 0.5. */
export function rock(w, h, d, seed, cut = 0.28) {
  const r = random(seed * 7919 + 13),
    p = []
  r()
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) {
        const a = [r(), r(), r()].map(v => 1 - cut * (0.25 + v))
        p.push([x * w * 0.5, y * h * 0.5 * a[1], z * d * 0.5 * a[2]], [x * w * 0.5 * a[0], y * h * 0.5, z * d * 0.5 * a[1]])
      }
  return hull(p)
}
/** A block split off a bed: the same broken box, but two or three ridges run over each side, so that no face stays flat. swell: how far they stand out. */
export function split(w, h, d, seed, cut = 0.34, swell = 0.1) {
  const r = random(seed * 5689 + 29),
    p = []
  r()
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) {
        const a = [r(), r(), r(), r()].map(v => 1 - cut * (0.2 + v))
        p.push([x * w * 0.5, y * h * 0.5 * a[1], z * d * 0.5 * a[2]], [x * w * 0.5 * a[0], y * h * 0.5, z * d * 0.5 * a[1]], [x * w * 0.5 * a[3], y * h * 0.5 * a[0], z * d * 0.5])
      }
  const size = [w, h, d]
  for (const axis of [0, 1, 2])
    for (const side of [-1, 1])
      for (let i = 0; i < (axis === 1 ? 1 : 3); i++) {
        const q = [0, 0, 0],
          [b, c] = [(axis + 1) % 3, (axis + 2) % 3]
        q[axis] = side * (size[axis] * 0.5 + Math.min(w, h, d) * swell * (0.45 + r()))
        q[b] = size[b] * (r() - 0.5) * 0.62
        q[c] = size[c] * (r() - 0.5) * 0.62
        p.push(q)
      }
  return hull(p)
}
/** A small bar without beveled edges, for fittings of a few millimeters: a quarter of the triangles of block(). */
export const chip = (w, h, d) => hull([-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [(x * w) / 2, (y * h) / 2, (z * d) / 2]))))
/** A slab let into the floor: a flat top with sloping edges and nothing below. */
export const plaque = (w, h, d, b) => {
  const p = [[-1, 1], [1, 1], [1, -1], [-1, -1]],
    top = p.map(([x, z]) => [x * (w / 2 - b), h / 2, z * (d / 2 - b)]),
    low = p.map(([x, z]) => [(x * w) / 2, h / 2 - b, (z * d) / 2]),
    out = [...top[0], ...top[1], ...top[2], ...top[0], ...top[2], ...top[3]]
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; out.push(...low[i], ...low[j], ...top[j], ...low[i], ...top[j], ...top[i]) }
  return skin(out)
}
/** A stone that lay in a river bed: a few flat cuts around an egg. Middle at 0. */
export function boulder(w, h, d, seed, n = 17) {
  const r = random(seed * 613 + 5),
    p = []
  r()
  for (let i = 0; i < n; i++) {
    const u = 1 - ((i + 0.5) / n) * 2,
      a = i * 2.4 + r() * 0.7,
      k = Math.sqrt(1 - u * u),
      q = 0.84 + 0.3 * r()
    p.push([w * 0.5 * k * Math.cos(a) * q, h * 0.5 * Math.sign(u) * Math.abs(u) ** 0.8 * q, d * 0.5 * k * Math.sin(a) * q])
  }
  return hull(p)
}
/** Where a line along x first meets one of these skins: for things that sit on a wall. side: which way the wall looks. */
export function touch(skins, side = 1) {
  const meshes = skins.map(g => new T.Mesh(g, new T.MeshBasicMaterial({side: T.DoubleSide}))),
    ray = new T.Raycaster()
  return (y, z, otherwise) => {
    ray.set(new T.Vector3(0, y, z), new T.Vector3(-side, 0, 0))
    return ray.intersectObjects(meshes)[0]?.point.x ?? otherwise
  }
}
const skin = list => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(list, 3))
/**
 * One bed of a rock wall, broken into long pieces at slanted cracks. The wall runs along z and shows its front to side (+1 or -1 in x).
 * z0 > z1: its ends. lo(z), hi(z): its lower and upper border. front(z): how far its nose comes out. back: x where it ends in the wall.
 * long: length of the pieces, step: how coarse the facets are, nose: how round it bulges, rough: how far corners jump. Same seed, same bed.
 */
export function bed({z0, z1, lo, hi, front, back, side = 1, long = [1.1, 2.4], step = 0.3, nose = 0.1, rough = 0.05, jump = 0.05, seed = 1}) {
  const r = random(seed * 977 + 31),
    p = []
  r()
  let a = z0
  while (a > z1 + 0.02) {
    let b = a - long[0] - r() * (long[1] - long[0])
    if (b < z1 + long[0] * 0.55) b = z1
    const n = Math.max(3, Math.round((a - b) / step)),
      out = (r() - 0.5) * 2 * jump,
      tilt = [(r() - 0.5) * 0.24, (r() - 0.5) * 0.24], // the cracks at its two ends lean
      belly0 = 0.32 + 0.3 * r(),
      drift = (r() < 0.5 ? -1 : 1) * (0.25 + 0.3 * r()), // the ridge along the nose climbs or falls, so that no block looks like a log
      rows = []
    for (let i = -1; i <= n + 1; i++) {
      const cap = i < 0 || i > n,
        t = Math.min(1, Math.max(0, i / n)),
        zz = a + (b - a) * t,
        y0 = lo(zz),
        y1 = hi(zz),
        h = y1 - y0,
        X = front(zz) + out,
        row = (r() - 0.5) * 2 * rough,
        k = () => row + (r() - 0.5) * 0.7 * rough,
        belly = Math.min(0.74, Math.max(0.2, belly0 + drift * (t - 0.5)))
      const line = [[-0.16 - nose, 0.0], [-nose * 0.55, 0.04], [k() - nose * 0.12, belly * 0.55], [k() * 0.8, belly], [k() - nose * 0.25, 0.8], [-nose * 0.8, 0.985], [-0.18 - nose, 1.0]]
      const lean = (i <= 0 ? tilt[0] * (1 - t) : 0) + (i >= n ? tilt[1] * t : 0),
        gap = i <= 0 ? -0.012 : i >= n ? 0.012 : 0
      rows.push([[back, y0, zz + gap], ...line.map(([dx, u]) => [X + dx - (cap ? 0.075 : 0), y0 + h * u + (u > 0.01 && u < 0.99 ? (r() - 0.5) * 0.05 * h : 0), zz + gap + (cap ? 0 : i === 0 ? -0.05 : i === n ? 0.05 : (row / rough) * step * 0.25) + lean * (u - 0.5) * 2 * Math.min(h, 0.5)]), [back, y1, zz + gap]])
    }
    const at = q => [side * q[0], q[1], q[2]],
      quad = (A, B, C, D) => {
        const l = [A, B, C, D].map(at)
        const [w, x, y, z] = side > 0 ? l : [l[1], l[0], l[3], l[2]]
        if (r() < 0.5) p.push(...w, ...x, ...y, ...w, ...y, ...z)
        else p.push(...w, ...x, ...z, ...x, ...y, ...z)
      }
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[i].length - 1; j++) quad(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1], rows[i][j + 1])
    // both ends closed
    for (const [row, dir] of [[rows[0], 1], [rows[rows.length - 1], -1]]) {
      const m = [front(row[0][2]) - 0.3, (row[1][1] + row[row.length - 2][1]) / 2, row[0][2]]
      for (let j = 0; j < row.length; j++) {
        const [A, B] = [row[j], row[(j + 1) % row.length]]
        p.push(...at(m), ...at(dir * side > 0 ? A : B), ...at(dir * side > 0 ? B : A))
      }
    }
    a = b
  }
  return skin(p)
}
/** A crystal: six sides, a slanted cut point. h high, r thick, foot at 0. */
export function shard(h, r, seed = 1) {
  const q = random(seed * 331 + 7),
    p = []
  q()
  const tip = [(q() - 0.5) * r * 0.9, h, (q() - 0.5) * r * 0.9],
    twist = q() * 2
  for (let i = 0; i < 6; i++) {
    const a = twist + (i / 6) * 2 * PI,
      k = r * (0.86 + 0.28 * q()),
      s = h * (0.62 + 0.16 * q())
    p.push([k * 0.8 * Math.sin(a), 0, k * 0.8 * Math.cos(a)], [k * Math.sin(a), s, k * Math.cos(a)])
  }
  p.push(tip, [tip[0] + r * 0.16, h * 0.985, tip[2] + r * 0.1])
  return hull(p)
}
/** A cluster: [[x, z, height, thick, lean x, lean z, look], …] on a spot. looks: the gems it is made of. */
export function cluster(s, at, list, looks, matrix) {
  list.forEach(([x, z, h, r, lx, lz, k = 0], i) => s.add('crystal', shard(h, r, i * 7 + Math.round(h * 100)), {at: [at[0] + x, at[1], at[2] + z], turn: [lz, 0, -lx], matrix, ...looks[k]}))
}
/** A seal bone: a three-lobed disc with fine ribs around a ring with a pit. Flat on its back at z 0, it faces +z. r: its radius, lobe: how far the lobes stand out, comb: how deep the ribs are. */
export function seal(r, n = 28, lobe = 0.17, comb = 1) {
  const H = [[0, 0.1], [0.13, 0.12], [0.2, 0.3], [0.3, 0.34], [0.38, 0.2], [0.46, 0.18], [0.66, 0.31], [0.86, 0.25], [1, 0.08], [1.0, 0]],
    p = [],
    at = (i, j) => {
      const a = (i / n) * 2 * PI,
        [k, h] = H[j],
        out = k < 0.42 ? 1 : 1 + lobe * Math.cos(3 * a) * ((k - 0.42) / 0.58),
        rib = k > 0.5 && k < 0.99 ? (i % 2 ? 0.05 : -0.02) * comb : 0
      return [r * k * out * 0.86 * Math.sin(a), r * k * out * 0.86 * Math.cos(a), r * (h + rib)]
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < H.length - 1; j++) {
      const [A, B, C, D] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      if (j) p.push(...A, ...B, ...C)
      p.push(...A, ...C, ...D)
    }
  return skin(p)
}
