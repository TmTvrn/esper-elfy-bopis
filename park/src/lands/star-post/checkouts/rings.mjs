// The brass machine around the sun: four tracks for the moons, gears that turn them, arms, and the dial of the night above.
// The tracks are flat bands that lean inward like the inside of a bowl, so whoever stands below reads the signs cut into them.
import {Set3, T, turned, tube, block, ring, join, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, NIGHT} from './looks.mjs'
import {bolt, stud, star, gear, strokes, sign, WAX} from './works.mjs'
export const ready = true
export const HUB = [2.95, 0, 2.97]
const cos = Math.cos,
  sin = Math.sin
/** The middle line of track 0 (outside) to 3 (inside) at angle a. The moons of sun.mjs run on tracks 1 to 3. */
export const track = (i, a) => {
  const r = [1, 0.84, 0.62, 0.42][i]
  return [HUB[0] + 3.56 * r * cos(a), [4.165, 3.91 + 0.11 * cos(a), 3.8 - 0.19 * cos(a + 0.35), 4 + 0.17 * sin(a)][i], HUB[2] - 2.17 * r * sin(a)]
}
/** How the band stands at angle a: out (away from the hub), up, along. `lean` tips its inner edge up. */
export function stand(i, a, lean = 0) {
  const p = track(i, a),
    q = track(i, a + 0.01),
    d = new T.Vector3(q[0] - p[0], 0, q[2] - p[2]).normalize(),
    o = new T.Vector3(d.z, 0, -d.x).negate(),
    u = new T.Vector3(0, 1, 0)
  if (o.x * (p[0] - HUB[0]) + o.z * (p[2] - HUB[2]) < 0) o.negate()
  return {p: new T.Vector3(...p), d, o: o.clone().multiplyScalar(cos(lean)).addScaledVector(u, -sin(lean)), u: u.clone().multiplyScalar(cos(lean)).addScaledVector(o, sin(lean))}
}
/** A closed outline [[out, up], …], counterclockwise, drawn along a track. */
export function sweep(i, outline, lean = 0, n = 96, from = 0, to = TAU) {
  const c = Array.from({length: n + 1}, (_, k) => {
      const {p, o, u} = stand(i, from + ((to - from) * k) / n, lean)
      return outline.map(([s, t]) => p.clone().addScaledVector(o, s).addScaledVector(u, t).toArray())
    }),
    pos = [],
    m = outline.length
  for (let k = 0; k < n; k++)
    for (let j = 0; j < m; j++) {
      const l = (j + 1) % m
      pos.push(...c[k][j], ...c[k + 1][j], ...c[k + 1][l], ...c[k][j], ...c[k + 1][l], ...c[k][l])
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A flat band along a track, wide across (in the plan) and high. */
export const band = (i, wide, high, n = 72) => sweep(i, [[-wide / 2, -high / 2], [wide / 2, -high / 2], [wide / 2, high / 2], [-wide / 2, high / 2]], 0, n)
const LEAN = [0.5, 0.5, 0.45, 0.45],
  WIDE = [0.35, 0.22, 0.17, 0.13]
/** Something lying on the lower face of a track: x runs along the track, y toward its inner edge, z out of the brass. */
function on(i, a, out = 0, lift = 0) {
  const {p, d, o, u} = stand(i, a, LEAN[i]),
    z = u.clone().negate(),
    y = o.clone().negate(),
    x = y.clone().cross(z)
  return new T.Matrix4().makeBasis(x, y, z).setPosition(p.addScaledVector(o, out).addScaledVector(z, lift))
}
/** Evenly spaced by length and not by angle, because the tracks are long ovals. */
function places(i, n, shift = 0) {
  const N = 720,
    l = [0]
  for (let k = 1; k <= N; k++) l.push(l[k - 1] + Math.hypot(...track(i, (k * TAU) / N).map((v, q) => v - track(i, ((k - 1) * TAU) / N)[q])))
  return Array.from({length: n}, (_, k) => {
    const want = ((k + shift) / n) * l[N]
    let q = l.findIndex(v => v >= want)
    q = Math.max(1, q)
    return ((q - 1 + (want - l[q - 1]) / (l[q] - l[q - 1])) / N) * TAU
  })
}
const step = i => WIDE[i] / 2

export function build() {
  const s = new Set3('rings'),
    FIELD = {...GOLD, a: '#d8a44e', b: '#40240c', rough: 0.2},
    put = (mat, g, matrix, look) => s.add(mat, g, {matrix, ...look}),
    SM = {smooth: 40}
  // ---- the tracks: two rounded rims and a sunk field between them
  for (let i = 0; i < 4; i++) {
    const w = step(i),
      r = [0.045, 0.034, 0.03, 0.026][i], // how wide a rim is
      h = [0.034, 0.028, 0.024, 0.02][i], // half of its height
      k = 0.012,
      n = [92, 78, 64, 52][i]
    for (const e of [-1, 1]) {
      const c = e * (w - r / 2)
      s.add('brass', sweep(i, [[c - r / 2, -h + k * 0.6], [c - r / 2 + k, -h], [c + r / 2 - k, -h], [c + r / 2, -h + k * 0.6], [c + r / 2, h], [c - r / 2, h]], LEAN[i], n), {...GOLD, ...SM})
    }
    s.add('brass', sweep(i, [[-w + r - 0.004, -h + 0.017], [w - r + 0.004, -h + 0.017], [w - r + 0.004, h - 0.012], [-w + r - 0.004, h - 0.012]], LEAN[i], n), {...FIELD, ...SM})
  }
  // ---- what is cut into the outer ring: signs between fine ticks, and every fourth place a star or a half moon of dots
  const lift = 0.0195,
    marks = (i, h) => h - 0.017 + 0.0025
  {
    const cut = marks(0, 0.034),
      a0 = places(0, 88)
    a0.forEach((a, k) => {
      const M = on(0, a, 0, cut)
      if (k % 4 === 2) {
        if (k % 8 === 2) put('brass', star(0.066, {n: 6, high: 0.012, waist: 0.4}), M, {...GOLD, ...SM})
        else
          for (let q = 0; q < 7; q++) {
            const b = 0.55 + (q / 6) * (TAU - 1.1)
            put('brass', stud(0.0075 + 0.003 * sin((q / 6) * PI), 5).rotateX(PI / 2).translate(0.05 * cos(b), 0.05 * sin(b), 0), M, {...GOLD, ...SM})
          }
      } else put('enamel', strokes(sign(k * 5 + (k >> 2), 0, 0, 0.112)), M, WAX)
    })
    places(0, 176, 0.5).forEach((a, k) => put('enamel', strokes([[0, 0.092, 0, k % 2 ? 0.125 : 0.112, 0.007], [0, -0.125, 0, k % 2 ? -0.092 : -0.104, 0.007]]), on(0, a, 0, cut), WAX))
    // rivets on both rims
    const pin = stud(0.012, 6).rotateX(PI / 2)
    places(0, 42, 0.5).forEach(a => [-1, 1].forEach(e => put('brass', pin, on(0, a, e * (step(0) - 0.0225), 0.033), {...DARK_GOLD, ...SM})))
    // six joints: a bridge plate with four bolts
    places(0, 6, 0.32).forEach(a => {
      const M = on(0, a, 0, 0.034)
      put('brass', block(0.1, 0.385, 0.022, 0.007), M, {...GOLD, ...SM})
      put('brass', block(0.05, 0.25, 0.02, 0.008).translate(0, 0, 0.014), M, {...DARK_GOLD, ...SM})
      for (const x of [-0.034, 0.034]) for (const y of [-0.162, 0.162]) put('brass', stud(0.013, 6).rotateX(PI / 2).translate(x, y, 0.011), M, {...DARK_GOLD, ...SM})
    })
  }
  for (const [i, n, size] of [[1, 64, 0.09], [2, 52, 0.066]]) {
    const cut = marks(i, [0, 0.028, 0.024][i])
    places(i, n).forEach((a, k) => {
      if (k % 5) put('enamel', strokes(k % 5 === 3 ? [[-0.02, -size / 2, -0.02, size / 2, 0.011], [0.02, -size / 2, 0.02, size / 2, 0.011]] : sign(k * 3 + i, 0, 0, size)), on(i, a, 0, cut), WAX)
      else put('brass', stud(0.016, 6).rotateX(PI / 2), on(i, a, 0, cut - 0.002), {...GOLD, ...SM})
    })
    places(i, 5, 0.2 * i).forEach(a => put('brass', block(0.085, WIDE[i] + 0.022, 0.018, 0.006), on(i, a, 0, [0, 0.028, 0.024][i]), {...DARK_GOLD, ...SM}))
  }
  places(3, 24).forEach(a => put('brass', stud(0.011, 6).rotateX(PI / 2), on(3, a, 0, 0.004), {...GOLD, ...SM}))

  // ---- the dial: 32 wedges of night, brass lines between them, stars that nobody has named yet
  const RX = 3.44,
    RZ = 2.07,
    Y = 4.322,
    N = 32,
    q = (r, a) => [HUB[0] + RX * r * cos(a), Y + 0.03 * r * r * 0, HUB[2] + RZ * r * sin(a)]
  const wedge = [[], []]
  for (let k = 0; k < N; k++)
    for (const [r0, r1, o] of [[0.0, 0.36, 0], [0.36, 0.72, 1], [0.72, 1, 0]]) {
      const [a, b] = [(k / N) * TAU, ((k + 1) / N) * TAU],
        [A, B, C, D] = [q(r0, a), q(r1, a), q(r1, b), q(r0, b)]
      wedge[(k + o) % 2].push(...A, ...B, ...C)
      if (r0) wedge[(k + o) % 2].push(...A, ...C, ...D)
    }
  wedge.forEach((pos, k) => s.add('enamel', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...NIGHT, a: k ? '#2c2360' : '#352a72', b: '#140f2c', c: k ? '#3a2f78' : '#463a8c', wear: 0.1}))
  // its rim goes up into the ceiling
  s.add('brass', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({length: 64}, (_, k) => {
    const [a, b] = [(k / 64) * TAU, ((k + 1) / 64) * TAU],
      e = (r, y, t) => [HUB[0] + RX * r * cos(t), y, HUB[2] + RZ * r * sin(t)],
      line = [[0.985, Y + 0.002], [0.985, Y - 0.018], [1, Y - 0.026], [1.018, Y - 0.018], [1.018, 4.56]]
    return line.slice(1).flatMap(([r, y], j) => {
      const [r0, y0] = line[j],
        [A, B, C, D] = [e(r0, y0, a), e(r, y, a), e(r, y, b), e(r0, y0, b)]
      return [...A, ...B, ...C, ...A, ...C, ...D]
    })
  }).flat(), 3)), {...DARK_GOLD, ...SM})
  const flat = (x0, z0, x1, z1, w) => {
    const g = strokes([[x0, -z0, x1, -z1, w]]) // drawn from below
    g.applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(0, -1, 0)).multiply(new T.Matrix4().makeScale(1, 1, 1)))
    return g.translate(0, Y - 0.003, 0)
  }
  const lines = []
  for (let k = 0; k < N; k++) {
    const a = (k / N) * TAU,
      [A, B] = [q(k % 2 ? 0.36 : 0.16, a), q(0.985, a)]
    lines.push(flat(A[0], A[2], B[0], B[2], 0.011))
  }
  for (const r of [0.36, 0.72])
    for (let k = 0; k < 64; k++) {
      const [A, B] = [q(r, (k / 64) * TAU), q(r, ((k + 1.02) / 64) * TAU)]
      lines.push(flat(A[0], A[2], B[0], B[2], 0.012))
    }
  // ways of the post from star to star: loops, forks and spirals of this world
  const WAYS = [
    [[0.44, 0.3], [0.52, 0.5], [0.64, 0.52], [0.68, 0.36], [0.6, 0.2]],
    [[0.78, 0.9], [0.9, 1.02], [0.8, 1.16], [0.92, 1.3]],
    [[0.42, 1.5], [0.56, 1.42], [0.66, 1.62], [0.56, 1.85], [0.44, 1.78]],
    [[0.8, 2.2], [0.9, 2.36], [0.76, 2.5]],
    [[0.44, 2.8], [0.6, 2.7], [0.68, 2.95], [0.54, 3.1]],
    [[0.8, 3.4], [0.92, 3.52], [0.82, 3.7], [0.9, 3.9]],
    [[0.42, 4], [0.5, 4.2], [0.62, 4.1], [0.68, 4.35], [0.58, 4.55]],
    [[0.78, 4.8], [0.9, 4.95], [0.8, 5.12]],
    [[0.45, 5.3], [0.6, 5.2], [0.66, 5.48], [0.5, 5.6]],
    [[0.8, 5.8], [0.92, 5.95], [0.82, 6.1]],
  ]
  const dots = []
  WAYS.forEach(w => {
    const p = w.map(([r, a]) => q(r, a))
    p.forEach((v, k) => {
      if (k) lines.push(flat(p[k - 1][0], p[k - 1][2], v[0], v[2], 0.009))
      dots.push([v[0], v[2], 0.036 - 0.006 * (k % 3)])
    })
  })
  for (let k = 0; k < 40; k++) {
    const [x, , z] = q(0.2 + 0.76 * ((k * 0.618) % 1), k * 2.4)
    dots.push([x, z, 0.016 + 0.006 * (k % 3)])
  }
  s.add('enamel', join(lines), {a: '#c08a5a', b: '#6a4430', c: '#a8745c', wear: 0, rough: 0.3})
  for (const [x, z, r] of dots) s.add('brass', star(r * 1.7, {n: 4, high: 0.008, waist: 0.3}), {at: [x, Y - 0.004, z], turn: [PI / 2, x * 5, 0], ...GOLD, a: '#ffe8b0', wear: 0, rough: 0.35, ...SM})

  // ---- the hub: a great gear under the dial, two small ones that run in it, and the stem of the sun
  s.add('brass', turned([[0, 4.31], [0.42, 4.31], [0.42, 4.29], [0.36, 4.275], [0.2, 4.265], [0.17, 4.2], [0.12, 4.18], [0.12, 4.12], [0, 4.12]].reverse(), 20), {at: HUB, ...GOLD, ...SM})
  for (let k = 0; k < 8; k++) s.add('brass', stud(0.016, 6), {at: [HUB[0] + 0.33 * cos(k * 0.785), 4.273, HUB[2] + 0.33 * sin(k * 0.785)], turn: [PI, 0, 0], ...DARK_GOLD, ...SM})
  // six arms, flat on edge and pierced, from the hub to the outer ring
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + 0.28,
      {p, o} = stand(0, a, 0),
      A = [HUB[0] + 0.36 * cos(a), 4.27, HUB[2] - 0.36 * sin(a)],
      B = [p.x - o.x * 0.1, 4.262, p.z - o.z * 0.1]
    s.add('brass', tube([A, B], t => 0.026 - 0.008 * t, {n: 4, steps: 6}), {...DARK_GOLD, ...SM})
    for (const f of [0.35, 0.7]) s.add('brass', turned([[0.02, -0.03], [0.036, -0.014], [0.036, 0.014], [0.02, 0.03]], 8), {matrix: new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...B).sub(new T.Vector3(...A)).normalize())).setPosition(new T.Vector3(...A).lerp(new T.Vector3(...B), f)), ...GOLD, ...SM})
    s.add('brass', block(0.07, 0.05, 0.07, 0.012), {at: B, turn: [0, a, 0], ...GOLD, ...SM})
  }
  // rods that carry the tracks, each with a clamp round the band
  for (const [i, n, shift] of [[0, 8, 0.45], [1, 6, 0.2], [2, 5, 0.6], [3, 4, 0.1]])
    places(i, n, shift).forEach(a => {
      const {p} = stand(i, a, 0)
      s.add('brass', tube([[p.x, p.y + 0.02, p.z], [p.x, 4.4, p.z]], 0.009, {n: 6, straight: true}), {...DARK_GOLD, ...SM})
      s.add('brass', turned([[0.034, 0.0], [0.034, 0.022], [0.018, 0.034], [0.016, 0.07], [0.024, 0.078], [0.024, 0.092], [0.009, 0.1]], 8), {at: [p.x, p.y + 0.012, p.z], ...GOLD, ...SM})
      if (i) s.add('brass', turned([[0.05, 0], [0.05, -0.012], [0.02, -0.026]].reverse(), 8), {at: [p.x, 4.316, p.z], ...GOLD, ...SM})
    })

  // ---- gears that turn
  const turning = [],
    wheel = (name, at, R, teeth, speed, drop) => {
      s.part(name, at)
      turning.push([name, speed])
      s.add('brass', gear(R, {teeth, thick: 0.052, arms: R > 0.2 ? 6 : 0}), {into: name, ...GOLD, ...SM})
      const hub = turned([[0, -0.062], [R * 0.2, -0.062], [R * 0.24, -0.045], [R * 0.34, -0.034], [R * 0.36, -0.024], [R * 0.36, 0.024], [R * 0.34, 0.034], [R * 0.2, 0.045], [R * 0.2, 0.07], [0, 0.07]], 14),
        rim = turned([[R * 0.7, -0.026], [R * 0.71, -0.04], [R * 0.78, -0.04], [R * 0.8, -0.026]], 28)
      s.add('brass', hub, {into: name, ...GOLD, ...SM}).add('brass', rim, {into: name, ...GOLD, ...SM})
      if (R > 0.15) for (let k = 0; k < 6; k++) s.add('brass', stud(0.014, 6), {into: name, at: [R * 0.53 * cos(((k * 2) * PI) / 6), -0.026, R * 0.53 * sin(((k * 2) * PI) / 6)], turn: [PI, 0, 0], ...GOLD, ...SM})
      const [x, y, z] = at
      // the shaft stands still: a turned stem up to the ceiling, and what hangs below
      s.add('brass', turned([[0.016, 0.06], [0.03, 0.07], [0.034, 0.1], [0.02, 0.125], [0.014, 0.2], [0.028, 0.215], [0.028, 0.235], [0.013, 0.25], [0.013, 4.4 - y]], 10), {at, ...DARK_GOLD, ...SM})
      if (drop) s.add('brass', turned(drop, 12), {at, ...GOLD, ...SM})
      return [x, y, z]
    }
  const [gx, gy, gz] = wheel('gear a', [4.22, 3.72, 1.88], 0.23, 24, 0.12, [[0, -0.27], [0.03, -0.26], [0.04, -0.235], [0.062, -0.22], [0.07, -0.19], [0.07, -0.11], [0.05, -0.085], [0.045, -0.055], [0.09, -0.05]])
  s.add('brass', tube([[gx, gy - 0.26, gz], [gx, gy - 0.44, gz]], 0.009, {n: 6, straight: true}), {...DARK_GOLD, ...SM})
  s.add('brass', turned([[0, -0.5], [0.014, -0.485], [0.03, -0.46], [0.022, -0.435], [0, -0.425]], 8), {at: [gx, gy, gz], ...GOLD, ...SM})
  // a hook over it, as on a hanging scale
  s.add('brass', ring(0.045, 0.011, {n: 14, m: 6, arc: 4.6}), {at: [gx, gy + 0.36, gz], turn: [0, 0.8, 0], ...GOLD, ...SM})
  wheel('gear b', [4.94, 3.75, 3.56], 0.2, 20, -0.17, [[0, -0.215], [0.035, -0.212], [0.05, -0.2], [0.05, -0.185], [0.062, -0.18], [0.066, -0.11], [0.05, -0.085], [0.045, -0.055], [0.075, -0.05]])
  for (const [name, a, speed] of [['gear c', 2.75, 0.3], ['gear d', -0.55, -0.24]]) wheel(name, [HUB[0] + 0.98 * cos(a), 4.12, HUB[2] + 0.98 * sin(a) * 0.62], 0.125, 14, speed, [[0, -0.1], [0.02, -0.095], [0.03, -0.075], [0.03, -0.05]])
  const group = s.finish(),
    parts = turning.map(([n, v]) => [group.getObjectByName(n), v])
  return {group, tick: t => parts.forEach(([p, v]) => (p.rotation.y = t * v))}
}
