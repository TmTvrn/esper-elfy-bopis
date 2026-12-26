// The Forgotten: a wave of old layers that curled up and stayed, with square sockets where forgotten parcels lay, one golden cube and a crown
// of crystals. The dig crew lined its inside with rolled steel, and since then everybody slides down it. It is a friend: guests say hello to it.
import {Set3, T, V, block, tube, turned, slab, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BRASS, GOLD, SHEET, SLIDE, ROCK, IRON, MARROW, AMETHYST, PINK_GEM, ICE_GEM, EYE_GEM, OLD_BONE, STRATA, DARK_WOOD, HAZARD, CASE, ROPE, BULB} from './looks.mjs'
import {random, seal, shard, boulder, rock} from './rocks.mjs'
export const ready = true
/** What a guest says hello to. The old figure was an instanced mesh with this name; the park looks for one (guest/touch/touch-finder.mjs). Keep it. */
export function greeter() {
  const m = new T.InstancedMesh(new T.BoxGeometry(1.32, 2.6, 2.66).translate(0, 1.3, 0), new T.MeshBasicMaterial({visible: false}), 1)
  m.setMatrixAt(0, new T.Matrix4().makeTranslation(2.8, 0, -6.2))
  m.name = 'fig_the_forgotten_dig'
  Object.assign(m.userData, {moving: true, level: '0'})
  return m
}
// The curl, [z, y] of its inside and of its outside, from the foot of the slide (0) up the back (5) and over to the lip (10)
const CURL = [
  [[-4.93, 0.1], [-4.9, 0]], [[-5.5, 0.17], [-5.5, 0]], [[-6.05, 0.36], [-6.2, 0]], [[-6.45, 0.66], [-7.15, 0]], [[-6.72, 1.08], [-7.5, 0.5]], [[-6.8, 1.52], [-7.52, 1.35]],
  [[-6.66, 1.94], [-7.42, 2.08]], [[-6.32, 2.18], [-6.95, 2.6]], [[-5.95, 2.1], [-6.25, 2.77]], [[-5.7, 1.78], [-5.42, 2.52]], [[-5.6, 1.3], [-5.06, 1.36]],
]
const curves = [0, 1].map(k => new T.CatmullRomCurve3(CURL.map(p => new T.Vector3(0, p[k][1], p[k][0]))))
const LAST = CURL.length - 1
/** A spot between inside (k 0) and outside (k 1), t 0 to 10: [z, y]. */
const spot = (t, k) => { const [a, b] = curves.map(c => c.getPoint(Math.min(1, Math.max(0, t / LAST)))); return [a.z + (b.z - a.z) * k, Math.max(0, a.y + (b.y - a.y) * k)] }
const XR = 3.41, XL = z => 2.19 + 0.46 * T.MathUtils.smoothstep(z, -6.75, -5.25) // the mouth is cut at a slant and looks at whoever comes in
const chute = t => 1 - T.MathUtils.smoothstep(t, 2.2, 4.4) // 1 where one sits, 0 in the curl
const left = (t, z) => XL(z) * (1 - chute(t)) + 2.19 * chute(t)
const skin = list => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(list, 3))
const quad = (p, a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d)

export function build() {
  const s = new Set3('forgotten'), r = random(4711), brass = (g, o) => s.add('brass', g, {...BRASS, ...o})
  r()
  const N = 24, step = i => (i / N) * LAST

  // ------------------------------------------------ the layers, on both cut sides. Every bed stands out a little more than the one inside it
  const jag = [0, 1, 2, 3].map(() => Array.from({length: N + 1}, () => (r() - 0.5) * 0.055))
  const edge = (b, i) => b === 0 ? 0 : b === 5 ? 1 : [[0.2, 0.36, 0.53, 0.74], [0.2, 0.28, 0.4, 0.68]].map(q => q[b - 1]).reduce((a, c) => a + (c - a) * T.MathUtils.smoothstep(i / N, 0.6, 0.8)) + jag[b - 1][i] + 0.025 * Math.sin(i * 0.9 + b * 2)
  const PROUD = [0, 0.012, 0.004, 0.026, 0.048]
  const face = (side, t, k, up = 0) => { const [z, y] = spot(t, k); return [side < 0 ? left(t, z) - up : XR + up, y, z] }
  const COLOR = ['#c8a480', '#a85c74', '#b87a34', '#bc5a30']
  for (const side of [-1, 1])
    for (let b = 0; b < 5; b++) {
      const p = []
      for (let i = 0; i < N; i++) {
        const [t0, t1] = [step(i), step(i + 1)], up = PROUD[b], put = (...q) => side > 0 ? quad(p, ...q) : quad(p, q[1], q[0], q[3], q[2])
        const [a, c, d, e] = [face(side, t0, edge(b, i), up), face(side, t1, edge(b, i + 1), up), face(side, t1, edge(b + 1, i + 1), up), face(side, t0, edge(b + 1, i), up)]
        // a fold in the middle of each bed, so that no bed is a flat band
        const m0 = a.map((v, q) => (v + e[q]) / 2 + (q ? 0 : side * 0.012 * (0.4 + r()))), m1 = c.map((v, q) => (v + d[q]) / 2 + (q ? 0 : side * 0.012 * (0.4 + r())))
        put(a, m0, m1, c)
        put(m0, e, d, m1)
        if (b) { const lo = -0.03; put(face(side, t0, edge(b, i), lo), a, c, face(side, t1, edge(b, i + 1), lo)) } // its inner step
        if (b < 4) { const lo = -0.03; put(e, face(side, t0, edge(b + 1, i), lo), face(side, t1, edge(b + 1, i + 1), lo), d) }
      }
      b < 4 ? s.add('stone', skin(p), {tint: COLOR[b], ...STRATA}) : s.add('stone', skin(p), ROCK.plum)
    }

  // ------------------------------------------------ the outside: big broken faces of plum rock
  const C = 7, FROM = 7, rows = []
  // large flat breaks: the bumps are thrown on a coarse net and run straight between its knots
  const net = Array.from({length: 9}, () => Array.from({length: 5}, () => [(r() - 0.4) * 0.34, (r() - 0.5) * 0.16])),
    bump = (i, j, k) => { const [a, b] = [i / 2.6, j / 2.34], [u, v] = [Math.floor(a), Math.floor(b)], [f, g] = [a - u, b - v]; return (net[u][v][k] * (1 - f) + net[u + 1][v][k] * f) * (1 - g) + (net[u][v + 1][k] * (1 - f) + net[u + 1][v + 1][k] * f) * g }
  for (let i = FROM; i <= N + 1; i++) {
    const t = step(Math.min(i, N)), [z, y] = i > N ? spot(LAST, 0.03) : spot(t, 1), [cz, cy] = spot(t, 0), l = Math.hypot(z - cz, y - cy) || 1
    rows.push(Array.from({length: C + 1}, (_, j) => {
      const side = j === 0 || j === C, x0 = i > N ? left(t, z) - 0.03 : left(t, z) - PROUD[4], x = x0 + (XR + PROUD[4] - x0) * (j / C),
        out = side || i === FROM ? 0 : bump(i - FROM, j, 0) + 0.05 * Math.sin((j / C) * PI),
        slip = side ? 0 : bump(i - FROM, j, 1)
      return [x + slip, Math.max(0, y + ((y - cy) / l) * out + (i > N ? (j / C) * 0.02 : 0) - (i >= N && !side ? 0.05 * r() + 0.05 * Math.sin(j) : 0)), z + ((z - cz) / l) * out]
    }))
  }
  const plum = []
  for (let i = 0; i < rows.length - 1; i++)
    for (let j = 0; j < C; j++) {
      const [a, b, c, d] = [rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]], p = plum
      if ((i * 3 + j) % 4 < 2) p.push(...a, ...c, ...b, ...a, ...d, ...c)
      else p.push(...a, ...d, ...b, ...b, ...d, ...c)
    }
  s.add('stone', skin(plum), ROCK.plum)
  /** On the outside: i along the curl (0 at the floor), j across (0 to 7). A matrix whose z looks out of the rock. */
  const outside = (i, j, up = 0, spin = 0) => {
    const [a, b] = [Math.min(rows.length - 2, Math.floor(i)), Math.min(C - 1, Math.floor(j))], [f, g] = [i - a, j - b],
      at = (u, v) => V(rows[a][b]).multiplyScalar((1 - u) * (1 - v)).add(V(rows[a][b + 1]).multiplyScalar((1 - u) * v)).add(V(rows[a + 1][b]).multiplyScalar(u * (1 - v))).add(V(rows[a + 1][b + 1]).multiplyScalar(u * v)),
      du = at(1, g).sub(at(0, g)), dv = at(f, 1).sub(at(f, 0)), n = dv.clone().cross(du).normalize().negate(), x = dv.normalize(), y = n.clone().cross(x)
    if (n.dot(at(f, g).sub(V(at(f, g).x, 1.4, -6.2))) < 0) n.negate()
    return new T.Matrix4().makeBasis(x, n.clone().cross(x), n).setPosition(at(f, g).addScaledVector(n, up)).multiply(new T.Matrix4().makeRotationZ(spin))
  }
  // a teal vein that opened over the lip, full of crystal
  const vein = [[16.4, 0.5], [15.4, 1.6], [14.75, 2.9], [14.65, 4.4], [14.4, 6.3]]
  {
    // one seam with a jagged border, sunk between two raised lips of plum
    const path = new T.CatmullRomCurve3(vein.map(([i, j]) => new T.Vector3(i, j, 0))), n = 26, seam = [], lip = [], rim = []
    for (let q = 0; q <= n; q++) {
      const {x: i, y: j} = path.getPoint(q / n), w = (0.09 + 0.17 * Math.sin((q / n) * PI)) * (0.55 + 0.9 * r()), v = (0.09 + 0.15 * Math.sin((q / n) * PI)) * (0.55 + 0.9 * r()), a = outside(i, j),
        put = (y, up) => V(0, y, up).applyMatrix4(a).toArray()
      rim.push([put(w + 0.06, -0.02), put(w, 0.062), put(w - 0.012, 0.048), put(0, 0.075), put(0.012 - v, 0.048), put(-v, 0.062), put(-v - 0.06, -0.02)])
    }
    for (let q = 0; q < n; q++) for (let k = 0; k < 6; k++) quad(k > 1 && k < 4 ? seam : lip, rim[q][k], rim[q][k + 1], rim[q + 1][k + 1], rim[q + 1][k])
    for (const [g, look] of [[seam, ROCK.teal], [lip, ROCK.plum]]) s.add('stone', skin(g), {...look, side: 'both'})
    for (let q = 0; q < 34; q++) {
      const {x: i, y: j} = path.getPoint(0.06 + 0.88 * r())
      s.add('crystal', shard(0.02 + 0.025 * r(), 0.01 + 0.01 * r(), q), {matrix: outside(i, j, 0.06).multiply(new T.Matrix4().makeTranslation(0, (r() - 0.5) * 0.12, 0)).multiply(new T.Matrix4().makeRotationX(PI / 2 - 0.5 + r())), ...(q % 2 ? {...MARROW, wear: 0} : ICE_GEM)})
    }
  }
  s.add('bone', seal(0.13), {matrix: outside(16.7, 5.3, 0.175, 0.4), smooth: 40, ...OLD_BONE.plain})
  s.add('bone', seal(0.07), {matrix: outside(6.3, 1.4, 0.1, 1.4), smooth: 40, ...OLD_BONE.plain})
  // loose shoulders of rock that break its outline
  for (const [i, j, w, h, d, k, spin, look] of [
    [11.4, 3.6, 1.0, 0.55, 0.26, 5, -0.2, 'plum'],
    [10.4, 1.1, 0.5, 0.5, 0.2, 6, 0.3, 'plum'], [10.0, 6.1, 0.6, 0.6, 0.26, 7, 0.1, 'violet'], [6.3, 1.4, 0.7, 0.55, 0.22, 8, 0.4, 'plum'], [6.5, 5.3, 0.9, 0.55, 0.26, 9, -0.2, 'violet'], [3.4, 3.2, 1.0, 0.6, 0.22, 10, 0.1, 'plum'], [2.0, 6.0, 0.6, 0.6, 0.2, 11, 0.2, 'plum'], [1.8, 1.0, 0.6, 0.5, 0.2, 12, -0.2, 'violet'],
    [12.2, 1.6, 0.52, 0.5, 0.24, 21, 0.08, 'plum'], [12.2, 3.8, 0.62, 0.56, 0.28, 22, -0.1, 'violet'], [11.9, 5.9, 0.56, 0.5, 0.26, 23, 0.12, 'plum'], [16.5, 2.7, 0.62, 0.28, 0.17, 24, -0.06, 'plum'], [16.1, 5.1, 0.7, 0.38, 0.2, 25, 0.1, 'plum'],
  ]) s.add('stone', rock(w * 1.12, h * 1.05, d * 0.95, 60 + k, 0.34), {matrix: outside(i, j, -0.02, spin), ...ROCK[look]})
  // the crown
  const crown = outside(8.6, 3.2, -0.02).elements.slice(12, 15)
  for (const [x, z, h, w, lx, lz, look] of [[0.0, 0.0, 0.46, 0.085, 0.1, -0.3, {...EYE_GEM, a: '#ffc04a', b: '#b4581a', c: '#fff0b0'}], [-0.2, 0.08, 0.32, 0.07, -0.45, 0.05, PINK_GEM], [0.2, 0.06, 0.34, 0.066, 0.42, -0.1, {...MARROW, wear: 0}], [-0.1, -0.16, 0.3, 0.06, -0.3, -0.6, AMETHYST], [0.16, -0.18, 0.22, 0.05, 0.5, -0.6, ICE_GEM]])
    s.add('crystal', shard(h, w, Math.round(h * 100)), {at: [crown[0] + x, crown[1] - 0.05, crown[2] + z], turn: [lz, 0, -lx], ...look})
  for (const [x, z, q] of [[-0.28, -0.08, 1], [0.3, -0.06, 2], [0.06, 0.18, 3], [-0.02, -0.26, 4]]) s.add('stone', boulder(0.26, 0.16, 0.2, 80 + q, 13), {at: [crown[0] + x, crown[1] - 0.02, crown[2] + z], ...(q % 2 ? ROCK.plum : ROCK.violet)})

  // ------------------------------------------------ square sockets of forgotten parcels
  const onFace = (side, t, k, up, spin, size = 1) => {
    const [z, y] = spot(t, k), a = face(side, t, k, up), yaw = side < 0 ? -PI / 2 + Math.atan(0.4 * (1 - chute(t)) * (z > -6.7 ? 1 : 0)) : PI / 2
    return new T.Matrix4().compose(V(a), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, spin, 'YXZ')), new T.Vector3(size, size, size))
  }
  const socket = (m, w) => {
    // a frame that slopes in to a dark floor
    const h = w / 2, o = [[-h, -h], [h, -h], [h, h], [-h, h]], p = [], q = 0.62, deep = 0.045
    for (let i = 0; i < 4; i++) {
      const [a, b] = [o[i], o[(i + 1) % 4]], at = (c, k, z) => [c[0] * k, c[1] * k, z]
      quad(p, at(a, 1.12, -0.02), at(b, 1.12, -0.02), at(b, 1.04, deep), at(a, 1.04, deep))
      quad(p, at(a, 1.04, deep), at(b, 1.04, deep), at(b, 0.9, deep), at(a, 0.9, deep))
      quad(p, at(a, 0.9, deep), at(b, 0.9, deep), at(b, q, 0.006), at(a, q, 0.006))
    }
    s.add('stone', skin(p), {matrix: m, tint: '#a8685a', ...STRATA})
    s.add('wood', block(w * q, w * q, 0.012, 0.002), {matrix: m.clone().multiply(new T.Matrix4().makeTranslation(0, 0, 0.004)), along: 'x', ...DARK_WOOD})
  }
  for (const [side, t, k, w, spin] of [[-1, 3.5, 0.66, 0.2, 0.5], [-1, 4.35, 0.68, 0.16, 0.2], [-1, 5.05, 0.6, 0.22, -0.15], [-1, 5.7, 0.78, 0.12, 0.3], [-1, 6.4, 0.72, 0.18, -0.6], [-1, 7.4, 0.68, 0.1, 0.4], [-1, 2.75, 0.6, 0.12, 0.2], [1, 3.6, 0.6, 0.22, 0.4], [1, 4.6, 0.7, 0.16, -0.2], [1, 5.5, 0.55, 0.2, 0.2], [1, 6.5, 0.7, 0.14, 0.7], [1, 7.6, 0.6, 0.18, 0.3], [1, 8.8, 0.6, 0.13, -0.4]]) socket(onFace(side, t, k, 0.045, spin), w)
  // the golden cube that nobody ever fetched, and one small parcel that came back
  const cube = onFace(-1, 4.25, 0.3, 0.02, 0.3)
  s.add('enamel', block(0.24, 0.24, 0.17, 0.022), {matrix: cube, tint: '#ffb41e', ...CASE})
  s.add('brass', slab([[-0.075, -0.075], [0.075, -0.075], [0.075, 0.075], [-0.075, 0.075]], 0.012, 0.004, {holes: [[[-0.045, -0.045], [-0.045, 0.045], [0.045, 0.045], [0.045, -0.045]]]}), {matrix: cube.clone().multiply(new T.Matrix4().makeTranslation(0, 0, 0.082)), ...BRASS})
  const parcel = onFace(-1, 5.05, 0.6, 0.075, -0.15)
  s.add('enamel', block(0.115, 0.1, 0.07, 0.008), {matrix: parcel, tint: '#2f9a94', ...CASE})
  for (const q of [0, PI / 2]) s.add('rope', tube([[-0.06, 0, 0], [-0.056, 0, 0.038], [0.056, 0, 0.038], [0.06, 0, 0]], 0.006, {n: 5, straight: true}), {matrix: parcel.clone().multiply(new T.Matrix4().makeRotationZ(q)), ...ROPE})

  // ------------------------------------------------ inside: rolled steel, its sides turned up, seams, and rims that a thousand hands polished
  const R = 46, W = 14, lipUp = t => 0.045 + 0.07 * chute(t), at = (t, u) => {
    const [z, y] = spot(t, 0), a = curves[0].getTangent(Math.min(1, t / LAST)), n = [a.y, -a.z], x0 = left(t, z) + 0.02, e = Math.abs(2 * u - 1) ** 5 * lipUp(t) // n: [z, y] toward the middle of the curl
    return [x0 + (XR - 0.02 - x0) * u, y - n[1] * -1 * -e * -1, z + n[0] * e]
  }
  const pos = [], uv = [], len = []
  for (let i = 0; i <= R; i++) len.push(i ? len[i - 1] + V(at((i / R) * LAST, 0.5)).distanceTo(V(at(((i - 1) / R) * LAST, 0.5))) : 0)
  for (let i = 0; i < R; i++) for (let j = 0; j < W; j++) {
    const g = (q, w) => at((q / R) * LAST, w / W), [a, b, c, d] = [g(i, j), g(i, j + 1), g(i + 1, j + 1), g(i + 1, j)]
    quad(pos, a, b, c, d)
    const U = (q, w) => [(w / W) * 1.2, len[q]]
    for (const v of [U(i, j), U(i, j + 1), U(i + 1, j + 1), U(i, j), U(i + 1, j + 1), U(i + 1, j)]) uv.push(...v)
  }
  s.add('brass', skin(pos).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)), {smooth: 70, tint: (x, y, z) => { // polished where they slide, dark where the lamp does not reach and along the turned-up sides
    const run = 0.1 * Math.sin(z * 1.7), g = (c, w) => Math.exp(-(((x - c - run) / w) ** 2)), low = 1 - T.MathUtils.smoothstep(y, 0.45, 1.7), wave = 0.6 + 0.4 * Math.sin(z * 4.1 + x * 2)
    const gold = (g(2.42, 0.12) * wave + 0.8 * g(3.22, 0.1) * (1.2 - wave)) * (0.25 + 0.75 * low), white = g(2.86, 0.13) * low * (0.55 + 0.45 * Math.sin(z * 3.3 - 1)), blue = g(3.02, 0.2) * Math.exp(-(((y - 0.55) / 0.35) ** 2)), rib = 0.05 * Math.sin(x * 47 + Math.sin(z * 2))
    return new T.Color(0.2 + rib + 0.85 * gold + 0.75 * white + 0.1 * blue, 0.19 + rib + 0.5 * gold + 0.72 * white + 0.25 * blue, 0.22 + rib + 0.2 * gold + 0.75 * white + 0.6 * blue)
  }, ...SHEET, along: 'uv'})
  // scratches of buttons, buckles and one crown
  for (let q = 0; q < 22; q++) {
    const t = 0.4 + 3.6 * r(), u = 0.25 + 0.5 * r(), d = 0.15 + 0.4 * r(), w = (r() - 0.5) * 0.12, p = [], on = (tt, uu, e) => { const a = curves[0].getTangent(tt / LAST), o = at(tt, uu); return [o[0] + e, o[1] - a.z * 0.0025, o[2] + a.y * 0.0025] }
    for (let k = 0; k < 3; k++) { const f = e => on(t + (d * e) / 3, u + (w * e) / 3, 0), g = e => on(t + (d * e) / 3, u + (w * e) / 3, 0.0035); quad(p, f(k), g(k), g(k + 1), f(k + 1)) }
    s.add('brass', skin(p), {tint: '#ffffff', smooth: 70, ...SHEET, along: 'uv'})
  }
  // a bar along the curl: section [[toward the middle, out to the side], …]
  const bar = (mat, side, t0, t1, n, section, o) => {
    const p = [], ring = i => {
      const t = t0 + ((t1 - t0) * i) / n, [z, y] = spot(t, 0), a = curves[0].getTangent(Math.min(1, Math.max(0, t / LAST))), up = [a.y, -a.z], x = side < 0 ? left(t, z) : XR, f = section(t)
      return f.map(([h, w]) => [x + side * w, Math.max(0.004, y + up[1] * h), z + up[0] * h])
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = [ring(i), ring(i + 1)]
      for (let q = 0; q < a.length; q++) { const k = (q + 1) % a.length; side > 0 ? quad(p, a[k], a[q], b[q], b[k]) : quad(p, a[q], a[k], b[k], b[q]) }
    }
    for (const [i, turn] of [[0, 1], [n, -1]]) { const a = ring(i); for (let q = 1; q < a.length - 1; q++) p.push(...(side * turn < 0 ? [a[0], a[q + 1], a[q]] : [a[0], a[q], a[q + 1]]).flat()) }
    s.add(mat, skin(p), o)
  }
  const rim = (h0, w0, w1) => t => { const h = lipUp(t) + h0; return [[-0.04, w0], [-0.04, w1 - 0.012], [-0.028, w1], [h - 0.028, w1], [h - 0.006, w1 - 0.014], [h, w1 - 0.035], [h - 0.006, w0 + 0.012], [h - 0.03, w0]] }
  bar('brass', -1, 0, LAST, 44, rim(-0.012, 0.004, 0.056), {smooth: 34, ...GOLD})
  bar('steel', -1, 0, LAST, 44, rim(0.014, -0.045, 0.002), {smooth: 34, ...SLIDE, along: 'z'})
  bar('steel', 1, 0, LAST, 44, rim(0.014, -0.035, 0.05), {smooth: 34, ...SLIDE, along: 'z'})
  // the plate ring around the mouth, bolted to the cut face, with brass at its lower end
  const plate = t => [[-0.035, -0.01], [-0.035, 0.05], [-0.047, 0.062], [-0.178, 0.062], [-0.19, 0.05], [-0.19, -0.01]].reverse()
  bar('steel', -1, 4.9, LAST, 26, plate, {smooth: 30, ...IRON, a: '#8d879a', b: '#2c2634', rough: 0.3, wear: 0.3})
  bar('brass', -1, 9.72, LAST - 0.01, 3, () => [[-0.03, -0.01], [-0.03, 0.07], [-0.196, 0.07], [-0.196, -0.01]].reverse(), GOLD)
  for (let q = 0; q < 8; q++) {
    const t = 5.25 + q * 0.6, [z, y] = spot(t, 0), a = curves[0].getTangent(t / LAST)
    brass(turned([[0.026, 0], [0.024, 0.01], [0.013, 0.02], [0, 0.022]], 9).rotateZ(PI / 2), {at: [left(t, z) - 0.06, y + a.z * 0.113, z - a.y * 0.113], smooth: 60})
  }
  // seams between the sheets, with flush rivets
  for (const t of [1.55, 3.3, 5.1, 6.9, 8.6]) {
    const p = [], D = 0.09, up = (tt, u) => { const a = curves[0].getTangent(tt / LAST), q = at(tt, u); return [q[0], q[1] - a.z * 0.004, q[2] + a.y * 0.004] }
    for (let j = 0; j < W; j++) quad(p, up(t, j / W), up(t, (j + 1) / W), up(t + D, (j + 1) / W), up(t + D, j / W))
    s.add('brass', skin(p), {smooth: 70, tint: '#6a6672', ...SHEET, along: 'uv'})
  }
  // the foot: a rolled nose of steel, and brass along the floor where shoes and brooms go
  s.add('steel', tube([[2.17, 0.085, -4.93], [2.8, 0.085, -4.93], [3.43, 0.085, -4.93]], 0.034, {n: 10, steps: 6}), {smooth: 60, ...GOLD})
  s.add('steel', block(1.26, 0.07, 0.05, 0.01), {at: [2.8, 0.037, -4.94], ...IRON})
  for (const [x, z0, z1] of [[2.155, -5.05, -7.1], [3.445, -5.05, -7.1]]) for (let i = 0; i < 3; i++) brass(block(0.03, 0.05, (z0 - z1) / 3 - 0.01, 0.008), {at: [x, 0.027, z0 + ((z1 - z0) * (i + 0.5)) / 3]})
  // a caged bulb under the roof of the curl, so that nobody slides in the dark
  {
    const [x, y, z] = [2.72, 1.98, -6.2]
    brass(turned([[0.075, 0.16], [0.075, 0.12], [0.05, 0.1], [0.045, 0.06], [0, 0.06]].reverse(), 12), {at: [x, y, z], smooth: 50})
    s.add('lamp', turned([[0, -0.06], [0.035, -0.045], [0.045, -0.01], [0.03, 0.04], [0.02, 0.06]], 10), {at: [x, y, z], smooth: 60, ...BULB})
    for (const a of [0, PI / 2]) brass(tube([[-0.062, 0.07, 0], [-0.066, -0.02, 0], [0, -0.09, 0], [0.066, -0.02, 0], [0.062, 0.07, 0]], 0.005, {n: 5, steps: 12}), {at: [x, y, z], turn: [0, a, 0], smooth: 60})
  }
  // a little hook and chain at the top of the mouth, for the sign "closed" that nobody ever hung there
  {
    const t = 7.9, [z, y] = spot(t, 0), x = left(t, z) - 0.075
    brass(tube([[x, y + 0.24, z - 0.02], [x - 0.02, y + 0.2, z], [x - 0.03, y + 0.12, z + 0.01], [x - 0.015, y + 0.07, z + 0.01], [x + 0.005, y + 0.09, z + 0.01]], 0.009, {n: 6}), {smooth: 60})
    brass(turned([[0.03, 0], [0.028, 0.01], [0, 0.018]], 10).rotateZ(PI / 2), {at: [x + 0.01, y + 0.24, z - 0.02], smooth: 60})
  }
  s.own(greeter())
  return {group: s.finish()}
}
