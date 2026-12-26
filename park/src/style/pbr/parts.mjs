// Parts that come back in every finished room: gears, gems, stars, rivets, cloth with folds, fringe, and frames that point from one place to another.
import {T, V, slab, turned, tube, ball, PI, TAU} from './kit.mjs'
import {tracer} from './traced.mjs'

const {sin, cos, hypot, max} = Math

/** Reads places off an enlarged cut of the finished picture. camera: that of room.json. at(u, v, z) is a place in the room, wide(px, …) a length, lathe() a turned shape from half widths. */
export function cut(camera, left, top, scale) {
  const spot = tracer(camera, {left, top, scale}),
    at = (u, v, z) => spot([u, v], z).toArray(),
    wide = (px, u, v, z) => hypot(...spot([u + px, v], z).sub(spot([u, v], z)).toArray())
  /** profile: [half width, down] from top to foot in the cut, turned about the upright line through `u` at the middle of it. */
  const lathe = (u, z, profile, n = 24) => {
    const mid = (profile[0][1] + profile.at(-1)[1]) / 2, [x] = at(u, mid, z)
    return turned(profile.map(([w, v]) => [wide(w, u, v, z), at(u, v, z)[1]]).reverse(), n).translate(x, 0, z)
  }
  return {at, wide, lathe}
}
/** A frame at `a` whose y looks to `b`, for bars, cuffs and hands. twist turns it about its own length. */
export function toward(a, b, twist = 0) {
  const y = V(b).sub(V(a)).normalize(), ref = Math.abs(y.z) > 0.92 ? V(0, 1, 0) : V(0, 0, 1),
    x = y.clone().cross(ref).normalize(), z = x.clone().cross(y)
  return new T.Matrix4().makeBasis(x, y, z).setPosition(...a).multiply(new T.Matrix4().makeRotationY(twist))
}
/** The frame whose z looks from a to b. */
export const facing = (a, b, roll = 0) => {
  const z = V(b).sub(V(a)).normalize(), x = V(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x)
  return new T.Matrix4().makeBasis(x, y, z).setPosition(...a).multiply(new T.Matrix4().makeRotationZ(roll))
}
export const mixP = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

/** A gear in the xy plane, front +z: broad cut teeth, windows between its spokes. */
export function cog(R, {teeth = 12, deep = 0.08, rim = 0.68, hub = 0.26, spokes = 6, tooth = 0.17, bevel = 0.008} = {}) {
  const r = R * (1 - tooth), out = [], holes = []
  for (let i = 0; i < teeth; i++)
    for (const [f, q] of [[0.04, r], [0.12, R], [0.46, R], [0.54, r]]) out.push([q * cos(((i + f) / teeth) * TAU), q * sin(((i + f) / teeth) * TAU)])
  if (spokes)
    for (let i = 0; i < spokes; i++) {
      const half = PI / spokes, mid = (i / spokes) * TAU, bar = 0.05 * R, hole = []
      for (const [q, n] of [[R * rim, 6], [R * hub, 3]]) {
        const a = half - Math.asin(bar / q), side = []
        for (let k = 0; k <= n; k++) side.push([q * cos(mid - a + (2 * a * k) / n), q * sin(mid - a + (2 * a * k) / n)])
        hole.push(...(q === R * rim ? side : side.reverse()))
      }
      holes.push(hole)
    }
  else if (rim) holes.push(Array.from({length: 28}, (_, i) => [R * rim * cos((i / 28) * TAU), R * rim * sin((i / 28) * TAU)]))
  return slab(out, deep, bevel, {holes})
}
/** A star with five points and a ridge along each, front +z. */
export function star(R, r = R * 0.45, deep = R * 0.3, points = 5) {
  const pos = [], p = i => [(i % 2 ? r : R) * sin((i / points) * PI), (i % 2 ? r : R) * cos((i / points) * PI), 0]
  for (let i = 0; i < 2 * points; i++) for (const s of [1, -1]) pos.push(0, 0, s * deep, ...p(s > 0 ? i + 1 : i), ...p(s > 0 ? i : i + 1))
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A cut gem standing on its point: n sides, a belt of `waist` height. */
export const gem = (r, up, down = up, n = 6, waist = 0) => turned([[0, -down - waist / 2], [r, -waist / 2], ...(waist ? [[r, waist / 2]] : []), [0, up + waist / 2]], n, {start: PI / n})
/** A brilliant that looks along +z: flat table, crown, belt. */
export const brilliant = (r, high = r * 0.5, n = 8) => turned([[r, -high * 0.3], [r, 0], [r * 0.62, high * 0.7], [0, high]], n, {start: PI / n}).rotateX(PI / 2)
export const spring = (r, long, wire, turns, n = 9) =>
  tube(Array.from({length: turns * n + 1}, (_, i) => [r * cos((i / n) * TAU), (long * i) / (turns * n), r * sin((i / n) * TAU)]), wire, {n: 6, straight: true})

/** A ball, pulled long and moved: head and body shapes. */
export const warpBall = (r, at, size = [1, 1, 1], detail = 3) => ball(r, detail).scale(...size).translate(...at)

/** A screw with a domed head that looks along +z of `matrix`. */
export const rivet = r => turned([[r, 0], [r * 0.95, r * 0.35], [r * 0.5, r * 0.75], [0, r * 0.85]], 8).rotateX(PI / 2)

/** A sheet of cloth: fn(u, v) gives the place for u and v from 0 to 1. Its uv counts meters. */
export function sheet(fn, nu, nv) {
  const P = Array.from({length: nu + 1}, (_, i) => Array.from({length: nv + 1}, (_, j) => fn(i / nu, j / nv))), pos = [], uv = [],
    wide = hypot(...P[nu][0].map((v, i) => v - P[0][0][i])), high = hypot(...P[0][nv].map((v, i) => v - P[0][0][i]))
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++)
    for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]) pos.push(...P[a][b]), uv.push((a / nu) * wide, (b / nv) * high)
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
}
/** Gold threads along a line of places: strands with gaps, each a little different, hanging `long` down. */
export function fringe(points, long, step = 0.022) {
  const c = new T.CatmullRomCurve3(points.map(p => V(p))), n = max(4, Math.round(c.getLength() / step)), at = c.getSpacedPoints(n), pos = []
  for (let i = 0; i < n; i++) {
    const [a, b] = [at[i], at[i + 1]], d = b.clone().sub(a), out = V(-d.z, 0, d.x).normalize().multiplyScalar(-step * 0.34), l = long * (0.86 + 0.2 * Math.abs(sin(i * 12.9))), sway = sin(i * 0.7) * step * 0.3
    const A = a.clone().addScaledVector(d, 0.04), B = a.clone().addScaledVector(d, 0.96), M = a.clone().addScaledVector(d, 0.5).sub(out.clone().multiplyScalar(-1)),
      low = p => p.clone().lerp(M, 0.25).add(V(sway, -l, 0)), [Al, Bl, Ml] = [low(A), low(B), low(M)], K = M.clone().addScaledVector(out, -2), Kl = low(K)
    for (const q of [[A, Al, Ml, A, Ml, M], [M, Ml, Bl, M, Bl, B], [B, Bl, Kl, B, Kl, K], [K, Kl, Al, K, Al, A], [Al, Kl, Bl, Al, Bl, Ml]]) for (const p of q) pos.push(p.x, p.y, p.z)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** Cloth gathered between two places: folds that hang in bows. a, b: the upper corners. deep: how far the middle hangs, out: how far it stands off the wall. */
export function swag(a, b, {deep, out = 0.12, folds = 5, start = 0.12, lean = 0, nu = 26, nv = 30}) {
  if (a[0] > b[0]) [a, b] = [b, a] // or it would face the wall
  const fn = (u, v) => {
    const w = (4 * u * (1 - u)) ** 0.8, skew = u + lean * v * (1 - u) * u,
      fold = Math.abs(sin(v * folds * PI + 0.6 * sin(u * 5))) ** 0.7
    return [a[0] + (b[0] - a[0]) * skew, a[1] + (b[1] - a[1]) * skew - (start * v + deep * w * v), a[2] + (b[2] - a[2]) * skew + out * (0.25 + 0.75 * w) * (0.35 * fold + 0.65 * sin(v * PI * 0.62)) + 0.01]
  }
  return {geo: sheet(fn, nu, nv), hem: Array.from({length: 17}, (_, i) => fn(i / 16, 1))}
}
/** Turns a moving part about a fixed place, although everything in it was built where it stands in the room. */
export function swing(group, pivot, x = 0, y = 0, z = 0) {
  group.rotation.set(x, y, z)
  group.position.set(...pivot).sub(V(pivot).applyEuler(group.rotation))
}
/** Cuts a floor [x0, z0, x1, z1] into one stone around each seed: every spot belongs to the seed that is nearest. Gives outlines [[x, z], …]. */
export function cells(seeds, [x0, z0, x1, z1]) {
  return seeds.flatMap(([x, z], i) => {
    let cell = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
    seeds.forEach(([a, b], j) => {
      if (i === j || !cell.length) return
      const nx = a - x, nz = b - z, mid = ((a + x) * nx + (b + z) * nz) / 2, d = p => p[0] * nx + p[1] * nz - mid, next = []
      cell.forEach((p, k) => {
        const q = cell[(k + 1) % cell.length], [dp, dq] = [d(p), d(q)]
        if (dp <= 0) next.push(p)
        if (dp * dq < 0) next.push([p[0] + ((q[0] - p[0]) * dp) / (dp - dq), p[1] + ((q[1] - p[1]) * dp) / (dp - dq)])
      })
      cell = next
    })
    return cell.length > 2 ? [cell] : []
  })
}
