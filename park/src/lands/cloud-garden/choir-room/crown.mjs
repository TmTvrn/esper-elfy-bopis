// The ceiling is the inside of a geode, held in brass ribs. From its rim hang the forty voices of the choir, over the gate a ring of clear prisms.
import {Set3, T, V, turned, tube, ball, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, OLD_GOLD, BLACK, ROCK, cry} from './looks.mjs'
import {RING, onRing, gem, rivet, facing, button} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, UP = 5.86
const some = i => { const v = sin(i * 127.1 + 4.7) * 43758.5; return v - Math.floor(v) }

/** The stone of the vault: blunt crystals side by side, larger toward the rim. */
function vault(s) {
  const at = []
  // spread evenly over the oval, each new one where there is most room
  for (let n = 0; n < 140; n++) {
    let best, far = -1
    for (let k = 0; k < 14; k++) {
      const a = some(n * 31 + k * 7.3) * TAU, r = Math.sqrt(some(n * 17 + k * 3.1 + 0.5)) * 1.07, p = [r * cos(a), r * sin(a)]
      const d = Math.min(9, ...at.map(q => Math.hypot((q[0] - p[0]) * RING.rx, (q[1] - p[1]) * RING.rz)))
      if (d > far) (far = d), (best = p)
    }
    at.push(best)
  }
  at.forEach(([x, z], i) => {
    const r = 0.42 + 0.26 * some(i + 900), deep = 0.1 + 0.16 * some(i + 400), k = Math.hypot(x, z), n = 5 + (i % 2), lean = 0.45
    const g = turned([[r * 1.1, 0.26], [r, 0], [r * 0.32, -deep * 0.78], [0, -deep]].reverse(), n, {start: some(i) * TAU})
    const pale = i % 5 === 0
    s.add('crystal', g, {at: [RING.x + x * RING.rx, UP - 0.06 - 0.06 * k, RING.z + z * RING.rz], turn: [(some(i + 50) - 0.5) * lean, 0, (some(i + 80) - 0.5) * lean], ...cry('geode', pale ? 1.5 : 0.8), a: ['#8a2cc4', '#6c1ea4', '#a848dc', '#4c1480', '#d898ff'][i % 5], b: '#1e0638', c: pale ? '#ffe0ff' : '#d884ff'})
  })
  // dark stone behind them
  s.add('stone', turned([[1.16, 0], [0, 0]], 32).rotateX(PI).scale(RING.rx, 1, RING.rz), {at: [RING.x, UP + 0.02, RING.z], a: '#1a0a2c', b: '#0a0414', c: '#2c1444'})
  // the rock around it
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU, p = onRing(a, 1.1), q = 0.34 + 0.16 * some(i + 7)
    s.add('stone', hull(Array.from({length: 10}, (_, k) => [(some(i * 11 + k) - 0.5) * 2 * q, (some(i * 13 + k + 3) - 0.5) * 0.7, (some(i * 7 + k + 9) - 0.5) * 2 * q])), {at: [p[0], 5.78, p[2]], ...ROCK, a: '#4a3a5c'})
  }
}
/** Ribs of brass: two rings, twelve spokes, a lamp wherever they meet. */
function ribs(s) {
  const loop = (k, n = 48) => Array.from({length: n}, (_, i) => onRing((i / n) * TAU, k))
  for (const [k, r] of [[0.235, 0.042], [0.62, 0.046]]) s.add('brass', tube(loop(k), r, {n: 8, steps: 120, closed: true}), {smooth: 40, ...GOLD})
  // the rim: a broad band with a lip above and below
  const N = 96, band = [[-0.055, 0.075], [0.055, 0.075], [0.075, 0.05], [0.055, 0.02], [0.05, -0.05], [0.075, -0.075], [0.055, -0.1], [-0.055, -0.1], [-0.075, -0.075], [-0.05, -0.05], [-0.05, 0.02], [-0.075, 0.05]], pos = []
  const P = i => { const t = (i / N) * TAU, p = V(onRing(t)), out = V(cos(t) / RING.rx, 0, sin(t) / RING.rz).normalize(); return band.map(([o, y]) => p.clone().addScaledVector(out, o).setY(p.y + y).toArray()) }
  for (let i = 0; i < N; i++) { const [A, B] = [P(i), P(i + 1)]; band.forEach((_, j) => { const k = (j + 1) % band.length; pos.push(...A[j], ...A[k], ...B[k], ...A[j], ...B[k], ...B[j]) }) }
  s.add('brass', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {smooth: 30, ...GOLD})
  for (let i = 0; i < 12; i++) {
    const t = (i / 12) * TAU + PI / 2
    s.add('brass', tube([0.235, 0.36, 0.49, 0.62, 0.75, 0.88, 0.99].map(k => onRing(t, k)), 0.042, {n: 8, steps: 24}), {smooth: 40, ...GOLD})
    for (const [k, r] of [[0.235, 0.05], [0.62, 0.062], [0.965, 0.066]]) { const p = onRing(t, k); button(s, {at: [p[0], p[1] - 0.03, p[2]], turn: [PI, 0, 0]}, r, 1.3) }
  }
  // the heart: a great rose crystal in a claw
  const c = onRing(0, 0), y = c[1]
  s.add('brass', turned([[0.12, 0], [0.42, 0.02], [0.46, 0.08], [0.4, 0.14], [0.2, 0.2]], 24), {at: [RING.x, y - 0.06, RING.z], smooth: 30, ...RICH})
  s.add('crystal', turned([[0, -0.72], [0.14, -0.5], [0.34, -0.16], [0.3, 0.06], [0.12, 0.12]], 9), {at: [RING.x, y - 0.06, RING.z], ...cry('blush', 1.5)})
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.35, p = (r, h) => [RING.x + r * sin(a), y - 0.06 + h, RING.z + r * cos(a)]
    s.add('brass', tube([p(0.4, 0.06), p(0.42, -0.06), p(0.36, -0.2)], q => 0.026 * (1.1 - 0.7 * q), {n: 6}), {smooth: 40, ...RICH})
  }
}
/** What every voice sings, written on its cap: a dot with a tail, one or two rings above it. Alien, but plainly music. */
function note(s, m, k, r) {
  const b = (g, o = {}) => s.add('enamel', g, {matrix: m, ...BLACK, ...o})
  b(ball(r * 0.17, 1).scale(1, 0.8, 0.5).translate(-r * 0.12, -r * 0.3, 0))
  b(tube([[r * 0.02, -r * 0.28, 0], [r * 0.05, r * 0.08, 0], [-r * 0.06, r * 0.34, 0], [-r * 0.28, r * 0.36, 0], [-r * 0.32, r * 0.18, 0], [-r * 0.18, r * 0.14, 0]], r * 0.045, {n: 5, steps: 16}))
  for (let i = 0; i <= k % 3; i++) b(ball(r * 0.075, 0).scale(1, 1, 0.5).translate(r * 0.3, r * (0.3 - 0.22 * i), 0))
}
const COLORS = ['rose', 'sea', 'violet', 'amber', 'violet', 'rose', 'sea', 'rose', 'rose', 'violet', 'sea', 'amber', 'violet', 'sea', 'amber', 'rose', 'violet', 'sea', 'amber', 'violet']
export const VOICES = 40
function voices(s) {
  for (let i = 0; i < VOICES; i++) {
    const t = (i / VOICES) * TAU, p = onRing(t), into = 'voice' + (i % 8), look = COLORS[(i + 3) % 20], long = 0.66 + 0.2 * (1 + cos(4 * t + 0.34)), r = 0.128 + 0.018 * some(i), y = p[1] - 0.14
    if (i < 8) s.part(into)
    const o = {into, at: [p[0], y, p[2]], smooth: 28}
    // the cap: neck, two rolls, a band with the note
    s.add('brass', turned([[r * 1.2, -0.31], [r * 1.34, -0.3], [r * 1.36, -0.27], [r * 1.24, -0.255], [r * 1.2, -0.08], [r * 1.36, -0.065], [r * 1.4, -0.035], [r * 1.34, -0.005], [r * 0.7, 0.01], [r * 0.42, 0.03], [r * 0.42, 0.07]], 18), {...o, ...(i % 3 ? GOLD : RICH)})
    // it hangs out toward whoever stands in the middle
    const out = V(-cos(t) / RING.rx, 0, -sin(t) / RING.rz).normalize(), f = V(p).setY(y - 0.17).addScaledVector(out, r * 1.215)
    const m = facing(f.toArray(), f.clone().add(out).toArray())

    note({add: (k, g, w) => s.add(k, g, {...w, into})}, m, i, r)
    for (const a of [-1, 1]) s.add('brass', rivet(0.009), {into, matrix: m.clone().multiply(new T.Matrix4().makeRotationY(a * 0.75).setPosition(a * r * 0.83, 0, -r * 0.33)), ...OLD_GOLD})
    // the crystal: six long faces, a cut shoulder, a point
    const b = r * (1.02 + 0.1 * some(i + 5)), foot = -0.29 - long
    s.add('crystal', turned([[0, foot - b * 1.9], [b * 0.62, foot - b * 0.62], [b, foot], [b * 0.94, -0.27]], 6, {start: some(i + 60) * TAU}), {into, at: o.at, ...cry(look, 0.75)})
    // some were broken once, and mended with gold
    if (i % 7 === 5) {
      const a0 = some(i + 3) * TAU, w = a => { const e = a0 + a, k = Math.cos(PI / 6) / Math.cos(((e - some(i + 60) * TAU) % (PI / 3) + PI / 3) % (PI / 3) - PI / 6); return [b * 1.0 * k * sin(e), -0.42 - long * 0.35 + 0.1 * a + 0.03 * sin(a * 9), b * 1.0 * k * cos(e)] }
      s.add('brass', tube(Array.from({length: 11}, (_, q) => w(q * 0.34)), 0.0065, {n: 5, straight: true}), {into, at: o.at, ...RICH})
    }
  }
}
/** The ring of clear prisms over the gate: whatever light it catches, it takes apart. */
const PR = {x: -3.42, y: 3.62, z: -6.05, rx: 1.12, rz: 1.98}
function prisms(s) {
  const at = (t, k = 1, y = 0) => [PR.x + PR.rx * k * cos(t), PR.y + y, PR.z + PR.rz * k * sin(t)], N = 72, pos = []
  const prof = [[-0.03, 0.06], [0.03, 0.06], [0.045, 0.045], [0.03, 0.03], [0.03, -0.03], [0.045, -0.045], [0.03, -0.06], [-0.03, -0.06], [-0.045, -0.045], [-0.03, -0.03], [-0.03, 0.03], [-0.045, 0.045]]
  const P = i => { const t = (i / N) * TAU, p = V(at(t)), out = V(cos(t) / PR.rx, 0, sin(t) / PR.rz).normalize(); return prof.map(([o, y]) => p.clone().addScaledVector(out, o).setY(p.y + y).toArray()) }
  for (let i = 0; i < N; i++) { const [A, B] = [P(i), P(i + 1)]; prof.forEach((_, j) => { const k = (j + 1) % prof.length; pos.push(...A[j], ...A[k], ...B[k], ...A[j], ...B[k], ...B[j]) }) }
  s.add('brass', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {smooth: 30, ...GOLD})
  for (let i = 0; i < 4; i++) {
    const p = at((i / 4) * TAU + 0.5)
    chain(s, [p[0], p[1] + 0.06, p[2]], [p[0], 5.7, p[2]])
    s.add('brass', turned([[0.05, -0.02], [0.055, 0.02], [0.02, 0.07], [0.03, 0.1], [0, 0.13]], 12), {at: [p[0], p[1] + 0.06, p[2]], smooth: 40, ...RICH})
  }
  const hue = ['ice', 'violet', 'blush', 'clear', 'ice', 'rose', 'clear', 'violet']
  for (let i = 0; i < 26; i++) {
    const p = at((i / 26) * TAU), into = 'prism' + (i % 4), h = 0.15 + 0.13 * some(i + 11) + 0.05 * (i % 2), r = 0.058 + 0.018 * some(i + 21), y = p[1] - 0.12 - h
    if (i < 4) s.part(into)
    s.add('brass', turned([[0.018, -0.04], [0.036, -0.02], [0.03, 0.02], [0.012, 0.035], [0.012, 0.07]], 10), {into, at: [p[0], y + h + 0.02, p[2]], smooth: 40, ...RICH})
    s.add('crystal', gem(r, r * 1.35, r * 1.5, 6, h), {into, at: [p[0], y, p[2]], turn: [0, some(i) * 3, 0], ...cry(hue[i % 8], 1.5)})
    if (i % 2) s.add('lamp', ball(0.02, 1), {at: [p[0], p[1] - 0.07, p[2]], a: '#ffbe58', c: '#fff0c8', k: [1.2]})
  }
}
/** A fine chain from a to b (straight up). */
function chain(s, a, b) {
  const n = Math.round((b[1] - a[1]) / 0.075), link = tube([[0, -0.045, 0], [0.018, -0.03, 0], [0.018, 0.03, 0], [0, 0.045, 0], [-0.018, 0.03, 0], [-0.018, -0.03, 0]], 0.0055, {n: 4, steps: 10, closed: true})
  for (let i = 0; i < n; i++) s.add('brass', link.clone(), {at: [a[0], a[1] + 0.04 + (i / n) * (b[1] - a[1]), a[2]], turn: [0, (i % 2) * PI / 2, 0], smooth: 50, ...OLD_GOLD})
}
export function build() {
  const s = new Set3('crown')
  vault(s)
  ribs(s)
  voices(s)
  prisms(s)
  const group = s.finish(), v = Array.from({length: 8}, (_, i) => group.getObjectByName('voice' + i)), p = Array.from({length: 4}, (_, i) => group.getObjectByName('prism' + i))
  return {
    group,
    tick(t) {
      // a note goes round: each eighth of the choir sways a little after the last
      v.forEach((g, i) => { const a = Math.max(0, sin(t * 0.9 - (i / 8) * TAU)) ** 3; g.position.set(0.012 * a * sin(t * 5 + i), -0.006 * a, 0.012 * a * cos(t * 5 + i)) })
      p.forEach((g, i) => g.position.set(0.008 * sin(t * 0.8 + i), 0, 0.008 * cos(t * 0.7 + i * 2)))
    },
  }
}
