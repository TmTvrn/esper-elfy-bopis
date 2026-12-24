// The parts both hosts are made of: the body under the clothes, eyes with lids, hands, feet and the badge.
import {T, V, TAU, loft, limb, shell, ribbon, tube, ball, turned, warp, blend, smooth01} from './shapes.mjs'

const UP = V(0, 1, 0)
export const skinTone = (base, drift) => (x, y, z) => blend(base, drift, smooth01(0.25, 1.1, Math.sin(x * 23 + y * 9) + Math.sin(y * 31 - z * 19) * 0.8 + Math.sin(z * 27 + x * 11) * 0.6))

/** A trunk from rows [y, x, z, rx, rz], turned by `yaw`. surf(y, φ, off) is a point on it, φ 0 in front, + toward its left. */
export function trunk(rows, yaw) {
  const L = V(Math.cos(yaw), 0, -Math.sin(yaw)),
    F = V(Math.sin(yaw), 0, Math.cos(yaw))
  const at = y => {
    let i = 0
    while (i < rows.length - 2 && y > rows[i + 1][0]) i++
    const a = rows[i],
      b = rows[i + 1],
      t = (y - a[0]) / (b[0] - a[0])
    return a.map((v, k) => v + (b[k] - v) * t)
  }
  const surf = (y, phi, off = 0) => {
    const [, x, z, rx, rz] = at(y)
    return V(x, y, z)
      .addScaledVector(L, (rx + off) * Math.sin(phi))
      .addScaledVector(F, (rz + off) * Math.cos(phi))
  }
  const normal = (y, phi) => {
    const [, , , rx, rz] = at(y)
    return L.clone()
      .multiplyScalar(Math.sin(phi) / rx)
      .addScaledVector(F, Math.cos(phi) / rz)
      .normalize()
  }
  const skin = (from = 0, to = rows.length) => loft(rows.slice(from, to).map(([y, x, z, rx, rz]) => ({p: [x, y, z], rx, rz})), {n: 12, side: L.toArray()})
  return {L, F, surf, normal, skin, at}
}

/** Turns a shape built facing +z so that it faces `n`, and puts it at p. */
export const facing = (p, n, up = UP) => {
  const z = V(n).normalize(),
    x = V(up).cross(z).normalize(),
    y = z.clone().cross(x)
  return new T.Matrix4().makeBasis(x, y, z).setPosition(V(p))
}

/** A cap of a ball: from angle `open` around the axis down to the pole, the pole toward +z. */
const cap = (r, open, n = 16) => {
  const rows = Array.from({length: 6}, (_, i) => open * (1 - i / 5)).map(a => [Math.max(0, r * Math.sin(a)), r * Math.cos(a)])
  return turned(rows, n).rotateX(Math.PI / 2)
}
/** The outer ring of the same surface, from angle `open` in to angle `to`. */
const band = (r, open, to, n = 16) => turned([open, (open + to) / 2, to].map(a => [r * Math.sin(a), r * Math.cos(a)]), n).rotateX(Math.PI / 2)

/** One eye in head space: ball, iris, pupil and the rim of skin. gaze is in head space. */
export function eye(b, part, M, c, r, gaze, {iris, edge, irisAngle, pupilAngle, tone, thick = 0.14, wide = 0.985, back = 0.2}) {
  const at = V(c),
    put = (kind, geo, color, m) => b.add(part, kind, geo, color, {matrix: M.clone().multiply(m)})
  const look = facing(at, V(gaze).normalize())
  put('eye', new T.IcosahedronGeometry(r, 3), '#d8d0c4', new T.Matrix4().setPosition(at))
  put('eye', band(r * 1.02, irisAngle, irisAngle * 0.8), edge, look)
  put('eye', cap(r * 1.02, irisAngle * 0.8), iris, look)
  put('eye', cap(r * 1.045, pupilAngle), '#150f22', look)
  // the rim of skin the ball sits in
  put('skin', new T.TorusGeometry(r * wide, r * thick, 6, 22), tone, new T.Matrix4().setPosition(at.clone().add(V(0, 0, -r * back))))
}
/** The upper lid of one eye, its edge resting `rest` radians above the middle: a deep cap tipped back, so that it can roll shut without a gap. */
export function lid(b, part, M, c, r, rest, tone, tilt = 0) {
  const R = r * 1.13,
    half = 1.75,
    back = half - (Math.PI / 2 - rest)
  const point = (around, from, k = 1) => [R * k * Math.sin(from) * Math.sin(around), R * k * Math.cos(from), R * k * Math.sin(from) * Math.cos(around)]
  const m = M.clone()
    .multiply(new T.Matrix4().setPosition(V(c)))
    .multiply(new T.Matrix4().makeRotationZ(tilt))
    .multiply(new T.Matrix4().makeRotationX(-back))
  b.add(part, 'skin', shell((u, v) => point((u - 0.5) * TAU, half - (half - 0.04) * v), 18, 5, r * 0.06), tone, {matrix: m})
  b.add(
    part,
    'skin',
    tube(
      Array.from({length: 11}, (_, i) => point((i / 10 - 0.5) * 3.6, half, 1.004)),
      r * 0.075,
      {n: 5, steps: 30},
    ),
    tone,
    {matrix: m},
  )
}

/** A long hand with three fingers. wrist, where the fingers point, where the back of the hand faces. curl: how far the tips rise. */
export function hand(b, part, wrist, along, back, tone, {size = 1, curl = 0, spread = 0.42} = {}) {
  const W = V(wrist),
    F = V(along).normalize(),
    N = V(back).normalize(),
    S = F.clone().cross(N).normalize()
  const at = (f, s, n) =>
    W.clone()
      .addScaledVector(F, f * size)
      .addScaledVector(S, s * size)
      .addScaledVector(N, n * size)
      .toArray()
  b.add(part, 'skin', limb([at(-0.012, 0, 0), at(0.035, 0, 0.006), at(0.075, 0, 0.002)], [0.033, 0.046, 0.038], {n: 8, steps: 5, side: S.toArray(), squash: 0.55}), tone)
  for (const e of [-1, 0, 1]) {
    const a = e * spread,
      long = e ? 0.1 : 0.118,
      p = (d, n) => at(0.058 + Math.cos(a) * d, e * 0.026 + Math.sin(a) * d, n)
    const tip = p(long, curl)
    b.add(part, 'skin', limb([p(0, 0), p(long * 0.4, 0.016 + curl * 0.2), p(long * 0.75, 0.004 + curl * 0.55), tip], [0.021, 0.016, 0.018, 0.013], {n: 6, steps: 7, side: S.toArray()}), tone)
    b.add(part, 'skin', ball(0.0195 * size, 1), tone, {matrix: new T.Matrix4().compose(V(tip), new T.Quaternion(), V(1, 0.75, 1))})
  }
}

/** A bare foot, flat on the floor, three round toes. */
export function foot(b, ankle, yaw, tone) {
  const add = (g, m) => b.add(null, 'skin', g, tone, {raw: true, matrix: m})
  const F = V(Math.sin(yaw), 0, Math.cos(yaw)),
    S = V(Math.cos(yaw), 0, -Math.sin(yaw)),
    at = (f, s, y) => V(ankle[0], y, ankle[2]).addScaledVector(F, f).addScaledVector(S, s).toArray()
  add(loft([[-0.055, 0.035, 0.038, 0.03], [-0.02, 0.045, 0.06, 0.045], [0.05, 0.035, 0.066, 0.033], [0.11, 0.024, 0.06, 0.022]].map(([f, y, rx, rz]) => ({p: at(f, 0, y), rx, rz})), {n: 9, side: S.toArray()}))
  add(limb([at(-0.012, 0, 0.11), at(-0.008, 0, 0.055), at(0.01, 0, 0.03)], [0.034, 0.037, 0.04], {n: 8, steps: 5, side: S.toArray()}))
  for (const e of [-1, 0, 1]) {
    const tip = at(e ? 0.165 : 0.185, e * 0.058, 0.02)
    add(limb([at(0.07, e * 0.028, 0.024), at(0.12, e * 0.045, 0.026), tip], [0.024, 0.018, 0.018], {n: 7, steps: 5, side: S.toArray()}))
    add(ball(0.023, 1), new T.Matrix4().compose(V(tip), new T.Quaternion(), V(1, 0.85, 1)))
  }
}

/** The badge: a ring inside a drop, cast in one piece on a cloth patch. */
export function badge(b, part, p, n, r = 0.055) {
  const M = facing(p, n)
  const drop = Array.from({length: 24}, (_, i) => {
    const a = (i / 24) * TAU,
      y = Math.cos(a)
    return [Math.sin(a) * r * 0.78 * (1 - 0.45 * Math.max(0, y) ** 1.5), y * r * (y > 0 ? 1.18 : 0.85), 0]
  })
  b.add(part, 'metal', tube(drop, r * 0.11, {closed: true, n: 6, steps: 36}), '#ffffff', {matrix: M})
  b.add(part, 'metal', new T.TorusGeometry(r * 0.34, r * 0.1, 6, 18), '#ffffff', {matrix: M.clone().multiply(new T.Matrix4().makeTranslation(0, -r * 0.2, 0))})
}

/** Bib, straps over the shoulders that cross at the back, buckles and belt. */
export function apron(b, T3, {from, to, wide, narrow, green, strap, leather}) {
  const {surf, normal} = T3
  b.add(null, 'cloth', shell((u, v) => surf(from + (to - from) * v, (u * 2 - 1) * (wide + (narrow - wide) * smooth01(0.15, 1, v)), 0.028 + 0.006 * Math.sin(u * 9) * (1 - v)).toArray(), 10, 9, 0.011), green)
  // the seam along the top of the bib and a pocket
  b.add(null, 'cloth', tube(Array.from({length: 9}, (_, i) => surf(to, (i / 4 - 1) * narrow, 0.028).toArray()), 0.01, {n: 6}), strap)
  for (const e of [-1, 1]) {
    const path = [
      [to - 0.015, e * narrow * 0.86, 0.034],
      [to + 0.075, e * 0.85, 0.034],
      [to + 0.12, e * 1.5, 0.03],
      [to + 0.085, e * 2.35, 0.03],
      [(from + to) / 2, e * 3.45, 0.032 + 0.006 * e],
      [from + 0.04, e * 4.1, 0.03],
    ]
    b.add(null, 'cloth', ribbon(path.map(([y, f, o]) => surf(y, f, o)), path.map(([y, f]) => normal(y, f).add(V(0, y > to + 0.06 ? 0.8 : 0, 0))), 0.034, 0.01, {nu: 2, nv: 30}), strap)
    b.add(null, 'metal', new T.TorusGeometry(0.019, 0.006, 6, 14), '#ffffff', {matrix: facing(surf(to - 0.012, e * narrow * 0.86, 0.042), normal(to, e * narrow * 0.86))})
  }
  b.add(null, 'cloth', tube(Array.from({length: 20}, (_, i) => surf(from + 0.025, (i / 20) * TAU, 0.034).toArray()), 0.018, {closed: true, n: 6, steps: 32}), leather)
  b.add(null, 'metal', new T.TorusGeometry(0.026, 0.008, 5, 4), '#ffffff', {matrix: facing(surf(from + 0.025, 0.12, 0.055), normal(from, 0.12))})
}

/** The skirt of the apron: folds that open toward the wet hem. */
export function skirt(b, rows, yaw, green, wet) {
  const L = [Math.cos(yaw), 0, -Math.sin(yaw)],
    fold = (a, t) => 1 + 0.13 * Math.sin(a * 5 + 1) * (1 - t * 0.8)
  const low = rows[0][0],
    high = rows.at(-1)[0]
  const tone = (x, y) => blend(wet, green, smooth01(low + 0.035, low + 0.14, y + 0.018 * Math.sin(x * 60)))
  const R = rows.map(([y, x, z, rx, rz]) => ({p: [x, y, z], rx, rz}))
  b.add(null, 'cloth', loft(R, {n: 30, side: L, fold}), tone)
  // the hem, turned over and stitched
  const [y0, x0, z0, rx, rz] = rows[0]
  const F = [Math.sin(yaw), 0, Math.cos(yaw)]
  b.add(
    null,
    'cloth',
    tube(
      Array.from({length: 40}, (_, i) => {
        const a = (i / 40) * TAU,
          k = fold(a, 0)
        return [x0 + L[0] * rx * k * Math.cos(a) + F[0] * rz * k * Math.sin(a), y0 + 0.006, z0 + L[2] * rx * k * Math.cos(a) + F[2] * rz * k * Math.sin(a)]
      }),
      0.012,
      {closed: true, n: 6, steps: 80},
    ),
    wet,
  )
  return high
}
/** A short sleeve that flares from the shoulder, with a cuff rolled twice. */
export function sleeve(b, part, shoulder, elbow, shirt, {till = 0.82} = {}) {
  const S = V(shoulder),
    E = V(elbow),
    axis = E.clone().sub(S).normalize(),
    side = V(0, 0, 1).cross(axis).normalize().toArray(),
    end = S.clone().lerp(E, till),
    row = (p, r) => ({p: p.toArray(), rx: r, rz: r}),
    on = d => end.clone().addScaledVector(axis, d)
  b.add(part, 'cloth', loft([row(S.clone().lerp(E, -0.14), 0.05), row(S.clone(), 0.068), row(S.clone().lerp(end, 0.55), 0.074), row(on(-0.035), 0.077)], {n: 10, side}), shirt)
  for (const d of [-0.045, -0.019]) b.add(part, 'cloth', loft([row(on(d), 0.072), row(on(d + 0.005), 0.09), row(on(d + 0.021), 0.088), row(on(d + 0.025), 0.068)], {n: 10, side}), '#cdb284')
}

/** Creases in the shirt: three under each arm, two at the waist. */
export function creases(b, {surf}, top, waist, shirt) {
  const crease = (y0, y1, from, to) =>
    b.add(null, 'cloth', tube(Array.from({length: 6}, (_, i) => surf(y0 + ((y1 - y0) * i) / 5 + 0.008 * Math.sin((i / 5) * Math.PI), from + ((to - from) * i) / 5, 0.001).toArray()), k => 0.002 + 0.011 * Math.sin(Math.PI * k), {n: 5, steps: 10}), shirt)
  for (const e of [-1, 1]) for (const [dy, out, dip] of [[0, 2.15, 0.05], [-0.035, 2.0, 0.035], [-0.068, 1.85, 0.018]]) crease(top + dy, top + dy - dip, e * 1.25, e * out)
  crease(waist, waist + 0.02, 1.2, 2.8)
  crease(waist + 0.045, waist + 0.02, -2.8, -1.25)
}

/** An open neck: a V of skin and two flat collar flaps that lie on the shirt. */
export function collar(b, {surf, normal}, top, low, tone, shirt) {
  b.add(null, 'skin', shell((u, v) => surf(low + 0.012 + (top - low - 0.012) * v, (u * 2 - 1) * (0.04 + 0.65 * v), 0.007).toArray(), 6, 5, 0.006), (x, y, z) => blend(tone(x, y, z), '#2c4560', 0.3))
  for (const e of [-1, 1]) {
    const path = [[top + 0.008, e * 2.0, 0.018], [top + 0.004, e * 1.15, 0.022], [top - 0.02, e * 0.66, 0.022], [low, e * 0.1, 0.02]]
    b.add(null, 'cloth', ribbon(path.map(([y, f, o]) => surf(y, f, o)), path.map(([y, f]) => normal(y, f).add(V(0, 0.7, 0))), 0.058, 0.01, {nu: 2, nv: 14}), shirt)
  }
}
export {T, V, TAU, loft, limb, shell, ribbon, tube, ball, turned, warp, blend, smooth01}
