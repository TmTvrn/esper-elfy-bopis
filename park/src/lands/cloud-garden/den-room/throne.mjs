// Pellune on the reading throne: a fur body, three amber eyes, ears like hoops with a bead in each, and the book of the evening.
import {Set3, T, V, slab, turned, tube, ball, block, PI, TAU} from '../../../style/pbr/kit.mjs'
import {RICH, FUR, PAW, PEACH, JADE, ROPE, BLACK, OAK} from './looks.mjs'
import {PIT, some, stitches, star, sheet, warpBall, swing, crescent} from './parts.mjs'
import {TOP} from './pit.mjs'

export const ready = true
const {sin, cos} = Math, C = [PIT[0], TOP, -6.15], WOOD = {...OAK, a: '#a8703c', b: '#48280f', c: '#e0a860'}
const at = (x, y, z) => [C[0] + x, C[1] + y, C[2] + z]

export function build() {
  const s = new Set3('throne')
  chair(s)
  const move = pellune(s)
  const group = s.finish()
  return {group, tick: move(group)}
}
function chair(s) {
  // the seat, a round cushion on a drum
  const seat = (r, y0, y1) => turned([[r, y0], [r + 0.02, y0 + 0.03], [r + 0.02, y1 - 0.05], [r - 0.03, y1], [0, y1 + 0.015]], 40).scale(1, 1, 0.86)
  s.add('velvet', seat(0.86, 0, 0.2), {at: at(0, 0, 0.18), smooth: 36, ...PEACH, a: '#a85038'})
  s.add('velvet', seat(0.82, 0.19, 0.33), {at: at(0, 0, 0.16), smooth: 36, ...PEACH})
  for (const [r, y] of [[0.885, 0.2], [0.845, 0.32]]) s.add('rope', tube(Array.from({length: 40}, (_, i) => at(r * cos((i / 40) * TAU), y, 0.17 + r * 0.86 * sin((i / 40) * TAU))), 0.014, {n: 6, steps: 90, closed: true}), {smooth: 50, ...ROPE})
  // the back: a carved frame around tufted velvet
  const half = [[0.0, 2.12], [0.2, 2.08], [0.36, 1.98], [0.5, 1.8], [0.72, 1.72], [1.0, 1.6], [1.16, 1.36], [1.12, 1.08], [1.0, 0.8], [0.94, 0.5], [0.9, 0.1]], edge = [...half, ...half.slice(1).map(([x, y]) => [-x, y]).reverse()], line = half.slice().reverse().map(([x, y]) => [-x, y]).concat(half.slice(1)), c = new T.CatmullRomCurve3(line.map(([x, y]) => V(x, y, 0)))
  const pts = c.getSpacedPoints(80).map(p => [p.x, p.y])
  s.add('wood', slab(pts, 0.14, 0.03).translate(0, 0, -0.62), {at: C, along: 'y', ...WOOD})
  s.add('wood', tube(pts.map(([x, y]) => at(x * 0.985, y, -0.44)), 0.062, {n: 10, steps: 130}), {smooth: 50, ...WOOD})
  s.add('brass', tube(pts.map(([x, y]) => at(x * 0.93, y - 0.035, -0.41)), 0.014, {n: 6, steps: 130}), {smooth: 50, ...RICH})
  // the back of it: velvet in a gold bead, a crescent with its star, for those who browse behind
  s.add('velvet', slab(pts.map(([x, y]) => [-x * 0.82, 0.32 + (y - 0.1) * 0.84]).reverse(), 0.03, 0.008).rotateY(PI), {at: at(0, 0, -0.615), ...PEACH, a: '#8a4058', b: '#40182a', c: '#d08aa0'})
  s.add('brass', tube(pts.map(([x, y]) => at(x * 0.82, 0.32 + (y - 0.1) * 0.84, -0.645)), 0.016, {n: 6, steps: 110}), {smooth: 50, ...RICH})
  s.add('brass', crescent(0.34, 0.1), {at: at(0, 1.2, -0.66), turn: [0, PI, 0.4], smooth: 30, ...RICH, a: '#f0c060'})
  s.add('brass', star(0.13, 0.055, 0.05), {at: at(-0.16, 1.22, -0.65), turn: [0, PI, 0], ...RICH})
  // tufts: the cloth falls into a button at every crossing
  const wide = y => { let best = 0.88; for (const p of pts) if (p[0] > 0 && Math.abs(p[1] - y) < 0.05) best = Math.max(best === 0.88 ? 0 : best, p[0]); return best * 0.94 }
  const P = (u, v) => { const y = 0.25 + 1.8 * v, w = wide(y), x = (2 * u - 1) * w, a = (((x / 0.29 + y / 0.33) % 1) + 1) % 1, b = (((x / 0.29 - y / 0.33) % 1) + 1) % 1; return at(x, y, -0.5 + 0.11 * (sin(a * PI) * sin(b * PI)) ** 0.45) }
  s.add('velvet', sheet((u, v) => P(u, 1 - v), 52, 60), {smooth: 50, ...PEACH})
  for (let i = -4; i <= 4; i++) for (let j = 1; j < 13; j++) { const x = i * 0.29 + (j % 2 ? 0.145 : 0), y = j * 0.165; if (y > 0.3 && y < 2 && Math.abs(x) < wide(y) - 0.05) s.add('brass', ball(0.018, 1), {at: at(x, y, -0.475), smooth: 60, ...RICH}) }
  // the crest: a fan of five petals over two scrolls
  for (let i = -2; i <= 2; i++) s.add('wood', warpBall(0.1, [0, 0.1, 0], [0.42, 1.25, 0.42], 3).rotateZ(-i * 0.5), {at: at(0, 2.1, -0.46), smooth: 60, ...WOOD, a: '#c08848'})
  s.add('brass', ball(0.05, 2), {at: at(0, 2.13, -0.4), smooth: 60, ...RICH})
  const scroll = (x, y, z, R, d, turns, r, look = WOOD) => s.add(look === WOOD ? 'wood' : 'brass', tube(Array.from({length: 34}, (_, i) => { const q = i / 33, a = q * TAU * turns, k = R * (1 - 0.82 * q); return [x + d * k * cos(a + PI / 2), y + k * sin(a + PI / 2), z] }), q => r * (1 - 0.45 * q), {n: 8, steps: 60}), {at: C, smooth: 50, ...look})
  for (const d of [-1, 1]) { scroll(d * 0.25, 2.05, -0.42, 0.1, d, 1.4, 0.03); scroll(d * 0.42, 1.92, -0.42, 0.08, -d, 1.3, 0.024) }
  // arms: rolls of velvet that end in a carved spiral
  for (const d of [-1, 1]) {
    const x = d * 1.04
    s.add('velvet', tube([[x, 0.72, -0.5], [x + d * 0.03, 0.74, 0], [x + d * 0.05, 0.7, 0.52]], q => 0.235 + 0.02 * sin(q * 26), {n: 22, steps: 26}), {at: C, smooth: 50, ...PEACH})
    s.add('velvet', slab([[-0.15, 0], [0.15, 0], [0.17, 0.62], [-0.17, 0.62]], 0.98, 0.03), {at: at(x, 0, -0.5), ...PEACH, a: '#b85c40'})
    s.add('wood', turned([[0.235, 0], [0.245, 0.03], [0.2, 0.05], [0, 0.05]], 28).rotateX(PI / 2), {at: at(x + d * 0.05, 0.7, 0.5), smooth: 40, ...WOOD, a: '#7a4824'})
    scroll(x + d * 0.05, 0.7, 0.57, 0.215, -d, 2.1, 0.036)
    scroll(x + d * 0.05, 0.7, 0.6, 0.17, -d, 1.8, 0.014, RICH)
    s.add('brass', ball(0.036, 2), {at: at(x + d * 0.05, 0.7, 0.59), smooth: 60, ...RICH})
    s.add('wood', tube([[x + d * 0.22, 0.6, 0.55], [x + d * 0.12, 0.38, 0.56], [x + d * 0.04, 0.2, 0.55], [x + d * 0.1, 0.03, 0.55]], q => 0.062 - 0.012 * sin(q * PI), {n: 10}), {at: C, smooth: 50, ...WOOD})
    s.add('brass', tube([[x + d * 0.23, 0.58, 0.61], [x + d * 0.13, 0.38, 0.625], [x + d * 0.05, 0.2, 0.61], [x + d * 0.1, 0.04, 0.6]], 0.012, {n: 6}), {at: C, smooth: 50, ...RICH})
  }
}
const Y = 0.33, HEAD = at(0, Y + 0.62, 0.05), ARM = at(-0.36, Y + 0.68, 0.18), ARM2 = at(0.36, Y + 0.68, 0.18)
function pellune(s) {
  for (const n of ['body', 'ears0', 'ears1', 'arm0', 'arm1']) s.part(n)
  const b = (into, k, g, o) => s.add(k, g, {into, at: C, smooth: 60, ...o})
  // one soft egg: hips, belly, head without a neck
  const prof = [[0, Y - 0.02], [0.36, Y], [0.52, Y + 0.14], [0.54, Y + 0.3], [0.48, Y + 0.5], [0.4, Y + 0.64], [0.42, Y + 0.72], [0.485, Y + 0.84], [0.485, Y + 0.96], [0.42, Y + 1.1], [0.3, Y + 1.21], [0.15, Y + 1.27], [0, Y + 1.28]], shape = new T.CatmullRomCurve3(prof.map(([r, y]) => V(r, y, 0))).getPoints(34).map(p => [Math.max(0, p.x), p.y])
  const flat = 0.86, R = y => { let i = 1; while (i < shape.length - 1 && shape[i][1] < y) i++; const [p, q] = [shape[i - 1], shape[i]], t = Math.min(1, Math.max(0, (y - p[1]) / (q[1] - p[1] || 1))); return p[0] + (q[0] - p[0]) * t }
  b('body', 'velvet', turned(shape, 40).scale(1, 1, flat).translate(0, 0, 0.05), FUR)
  /** A spot on the body: a = 0 faces the reader. */
  const on = (a, y, out = 0) => { const r = R(y) + out; return [r * sin(a), y, 0.05 + r * flat * cos(a)] }
  fur(s, 'body', 2600, i => { const y = Y + 0.03 + 1.21 * some(i, 1), a = some(i, 2) * TAU, p = on(a, y); if (Math.hypot(p[0] / 0.3, (y - Y - 0.42) / 0.29) < 1 && cos(a) > 0) return null; return [p, V(sin(a), -0.55, cos(a))] })
  // belly: a patch of rose cloth, sewn on with a vine of gold thread
  const belly = sheet((u, v) => { const t = u * TAU, k = v, x = 0.29 * k * cos(t), y = Y + 0.42 + 0.28 * k * sin(t); const r = R(y); return [x, y, 0.05 + flat * Math.sqrt(Math.max(0, r * r - x * x)) + 0.022 * (1 - k ** 6)] }, 36, 8)
  b('body', 'cloth', belly, {side: 'both', ...PAW, k: [300], a: '#b8709c'})
  const rim = k => Array.from({length: 40}, (_, i) => { const t = (i / 40) * TAU, x = 0.29 * k * cos(t), y = Y + 0.42 + 0.28 * k * sin(t), r = R(y); return at(x, y, 0.05 + flat * Math.sqrt(r * r - x * x) + 0.02) })
  s.add('rope', tube(rim(0.97), 0.008, {n: 5, steps: 80, closed: true}), {into: 'body', ...ROPE})
  stitches(s, rim(0.86), {step: 0.045, r: 0.005, into: 'body', closed: true})
  rim(0.9).forEach((p, i) => { if (i % 2) return; const t = (i / 40) * TAU + (i % 4 ? 0.7 : -0.7); s.add('leaf', warpBall(0.02, [0, 0.014, 0], [0.35, 1, 0.25], 1), {into: 'body', matrix: new T.Matrix4().makeRotationZ(t).setPosition(p[0], p[1], p[2] + 0.006), a: '#e0b050', b: '#7a5018', c: '#ffe8a0'}) })
  b('body', 'brass', star(0.05, 0.02, 0.01), {at: at(0.02, Y + 0.44, 0.05 + flat * 0.51 + 0.02), ...RICH})
  // the face
  for (const [a, y, r] of [[0, Y + 1.09, 0.1], [-0.46, Y + 0.95, 0.098], [0.46, Y + 0.95, 0.098]]) {
    const p = on(a, y, -0.014), m = new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeRotationX(-0.12)).setPosition(...at(...p)), e = (k, g, o) => s.add(k, g, {into: 'body', matrix: m, smooth: 60, ...o})
    e('velvet', new T.TorusGeometry(r * 1.06, r * 0.2, 8, 26), {...FUR, a: '#5c349c'})
    e('eye', ball(r, 3).scale(1, 1, 0.62), {a: '#f8a81c', b: '#b05c08', c: '#ffe070'})
    e('enamel', turned([[r * 0.5, 0], [r * 0.42, r * 0.07], [0, r * 0.11]], 22).rotateX(PI / 2), {at: [0, -r * 0.05, r * 0.555], ...BLACK, a: '#24120c'})
    e('lamp', ball(r * 0.15, 1), {at: [-r * 0.2, r * 0.22, r * 0.63], a: '#ffffff', c: '#ffffff', k: [0.9]})
    e('lamp', ball(r * 0.07, 1), {at: [r * 0.2, -r * 0.2, r * 0.64], a: '#ffe8c0', c: '#ffffff', k: [0.7]})
    e('velvet', warpBall(r * 1.08, [0, r * 0.86, r * 0.02], [1, 0.34, 0.7], 2), {...FUR, a: '#6a40b0'})
  }
  for (const d of [-1, 1]) b('body', 'cloth', turned([[0.05, 0], [0.04, 0.008], [0, 0.01]], 16).scale(1, 1, 1).rotateX(PI / 2).scale(1.15, 0.75, 1).rotateY(d * 0.62), {at: at(...on(d * 0.7, Y + 0.8, 0.0)), a: '#f07c90', b: '#b84c68', c: '#ffb8c0'})
  b('body', 'enamel', tube([on(-0.2, Y + 0.845, 0.004), on(-0.13, Y + 0.812, 0.008), on(0, Y + 0.795, 0.01), on(0.13, Y + 0.812, 0.008), on(0.2, Y + 0.845, 0.004)], 0.011, {n: 6}), {a: '#2c1048', b: '#14061f'})
  // ears: each a hoop, a jade bead on a thread and a pompon
  for (const d of [-1, 1]) {
    const into = d < 0 ? 'ears0' : 'ears1', cx = d * 0.5, cy = Y + 1.36, r = 0.23
    const hoop = Array.from({length: 22}, (_, i) => { const a = -1.15 + (i / 21) * 5.0; return [cx - d * r * cos(a), cy + r * sin(a), 0.03 + 0.03 * sin(a)] })
    b(into, 'velvet', tube([[d * 0.24, Y + 1.08, 0.04], ...hoop], q => 0.1 - 0.022 * q, {n: 14, steps: 54}), FUR)
    fur(s, into, 260, i => { const a = -1 + 4.6 * some(i, 3), v = some(i, 4) * TAU, o = V(-d * cos(a) * cos(v), sin(a) * cos(v), sin(v)); return [[cx - d * r * cos(a) + o.x * 0.085, cy + r * sin(a) + o.y * 0.085, 0.03 + o.z * 0.085], o.add(V(0, -0.4, 0))] })
    s.add('rope', tube([at(cx, cy + r * 0.8, 0.05), at(cx, cy - 0.26, 0.07)], 0.004, {n: 4, straight: true}), {into, ...ROPE})
    b(into, 'ceramic', turned([[0, -0.05], [0.035, -0.035], [0.05, 0], [0.035, 0.035], [0, 0.05]], 8), {at: at(cx, cy - 0.0, 0.06), smooth: 20, a: '#98d098', b: '#386c50', c: '#e0f8d0'})
    b(into, 'velvet', ball(0.075, 2), {at: at(cx, cy - 0.27, 0.08), ...JADE, k: [0.9]})
    fur(s, into, 120, i => { const v = V(some(i, 11) - 0.5, some(i, 12) - 0.5, some(i, 13) - 0.5).normalize(); return [[cx + v.x * 0.07, cy - 0.27 + v.y * 0.07, 0.08 + v.z * 0.07], v] }, JADE, 0.022)
  }
  // legs and toes toward the reader
  for (const d of [-1, 1]) {
    b('body', 'velvet', warpBall(0.18, [d * 0.27, Y + 0.13, 0.5], [0.95, 0.92, 1.0], 4), FUR)
    fur(s, 'body', 190, i => { const v = V(some(i, 21) - 0.5, some(i, 22) - 0.5, some(i, 23) - 0.75).normalize(); return [[d * 0.27 + v.x * 0.165, Y + 0.13 + v.y * 0.16, 0.5 + v.z * 0.175], v] })
    b('body', 'velvet', warpBall(0.115, [d * 0.27, Y + 0.105, 0.615], [1.02, 0.78, 0.66], 3), PAW)
    for (const k of [-1, 0, 1]) b('body', 'velvet', warpBall(0.043, [d * 0.27 + k * 0.066, Y + 0.185 - 0.014 * Math.abs(k), 0.665], [1, 1.1, 0.7], 2), PAW)
  }
  // arms: one on the cushion, one that holds the book
  const arm = (into, pts, hand, turn) => {
    b(into, 'velvet', tube(pts, q => 0.125 - 0.012 * q, {n: 16, steps: 24}), FUR)
    const c = new T.CatmullRomCurve3(pts.map(p => V(p)))
    fur(s, into, 320, i => { const t = 0.06 + 0.9 * some(i, 31), p = c.getPoint(t), v = V(some(i, 32) - 0.5, some(i, 33) - 0.5, some(i, 34) - 0.5).normalize(), o = v.clone().addScaledVector(c.getTangent(t), -v.dot(c.getTangent(t))).normalize(); return [p.addScaledVector(o, 0.112).toArray(), o.addScaledVector(c.getTangent(t), 0.7)] })
    b(into, 'velvet', warpBall(0.1, hand, [1.05, 0.95, 0.9], 3), PAW)
    for (const k of [-1, 0, 1]) b(into, 'velvet', warpBall(0.042, [0, -0.075, 0.03], [0.85, 1.35, 0.9], 2).rotateZ(k * 0.45).rotateX(turn).translate(...hand), PAW)
  }
  arm('arm0', [[-0.34, Y + 0.68, 0.16], [-0.55, Y + 0.5, 0.26], [-0.56, Y + 0.3, 0.4]], [-0.53, Y + 0.18, 0.48], -0.2)
  arm('arm1', [[0.34, Y + 0.68, 0.16], [0.6, Y + 0.48, 0.3], [0.58, Y + 0.38, 0.5]], [0.53, Y + 0.4, 0.62], -1.1)
  // the book: two covers, pages that curl
  const B = new T.Matrix4().makeRotationX(-0.28).setPosition(...at(0.3, Y + 0.26, 0.7)), COVER = {a: '#5a1c24', b: '#240810', c: '#a85058'}
  for (const d of [-1, 1]) {
    const m = B.clone().multiply(new T.Matrix4().makeRotationY(d * 0.5)), q = {into: 'arm1', matrix: m}
    s.add('vinyl', block(0.32, 0.42, 0.016, 0.006), {...q, at: [d * 0.165, 0.21, 0], ...COVER})
    s.add('paper', sheet((u, v) => { const x = (d < 0 ? 1 - u : u) * 0.3; return [d * (x + 0.008), 0.02 + 0.39 * (1 - v), -0.012 - 0.055 * sin((x / 0.3) * PI * 0.9) - 0.012] }, 12, 2), {...q, side: 'both', smooth: 50, a: '#f4e0bc', b: '#b89468'})
    s.add('paper', block(0.3, 0.39, 0.022, 0.004), {...q, at: [d * 0.158, 0.215, -0.018], a: '#e8cfa4', b: '#a88458'})
    for (const [x, y] of [[0.03, 0.02], [0.3, 0.02], [0.03, 0.4], [0.3, 0.4]]) s.add('brass', star(0.022, 0.012, 0.005, 4), {...q, at: [d * x, y, 0.009], ...RICH})
    s.add('brass', tube([[0.045, 0.045], [0.285, 0.045], [0.285, 0.375], [0.045, 0.375]].map(([x, y]) => [d * x, y, 0.009]), 0.003, {n: 4, closed: true, straight: true}), {...q, ...RICH})
    s.add('brass', star(0.06, 0.026, 0.01), {...q, at: [d * 0.165, 0.21, 0.009], ...RICH})
  }
  s.add('vinyl', tube([[0, 0, 0.004], [0, 0.42, 0.004]], 0.026, {n: 10, straight: true}), {into: 'arm1', matrix: B, smooth: 50, ...COVER})
  return group => { const g = n => group.getObjectByName(n); return t => {
    const breath = sin(t * 1.1)
    g('body').scale.set(1, 1 + 0.008 * breath, 1); g('body').position.y = -0.008 * breath * (C[1] + Y)
    swing(g('ears0'), HEAD, 0, 0, 0.035 * sin(t * 0.8)); swing(g('ears1'), HEAD, 0, 0, 0.035 * sin(t * 0.8 + 1.2))
    swing(g('arm0'), ARM, 0.03 * sin(t * 1.1), 0, 0); swing(g('arm1'), ARM2, 0.025 * sin(t * 0.7), 0.02 * sin(t * 0.45), 0)
  } }
}
/** Tufts of fur: place(i) gives [where, which way it falls]. */
function fur(s, into, n, place, look = FUR, long = 0.05) {
  const pos = []
  for (let i = 0; i < n; i++) {
    const g = place(i); if (!g) continue
    const p = V(g[0]), d = g[1].normalize(), side = V(d.y, -d.x, d.z * 0.3).cross(d).normalize().multiplyScalar(0.011), tip = p.clone().addScaledVector(d, long * (0.7 + 0.6 * some(i, 41))).add(V(0, -long * 0.25, 0))
    p.addScaledVector(d, -0.008)
    for (const q of [p.clone().add(side), p.clone().sub(side), tip]) pos.push(q.x + C[0], q.y + C[1], q.z + C[2])
  }
  s.add('velvet', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {into, side: 'both', ...look})
}
