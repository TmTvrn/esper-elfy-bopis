// The square before the doors: hexagons worn round in the middle, and the thin channel of water that shows the way in.
import {Set3} from '../../style/pbr/kit.mjs'
import {T, V, some, WALK, channel, toChannel, along, tuft, turned, ball, leaf, tube, star, PI, TAU} from './places.mjs'
import {PAVE, GOLD, RICH, OLD_GOLD, ROCK, LEAF, MOSS} from './looks.mjs'
export const ready = true
const {sin, cos, sqrt, abs, max, min, hypot} = Math, R = 0.52

/** One stone with six corners: `lift` how round it is worn, wet joints around it. */
function hex(x, z, seed) {
  const r = R - 0.022, pos = [], h = 0.03, mid = 1 - min(1, abs(x - WALK.x) / 5), dome = 0.004 + 0.006 * mid, tip = [(some(seed, 1) - 0.5) * 0.014, (some(seed, 2) - 0.5) * 0.014],
    P = (k, q, y) => { const a = (k / 6) * TAU, j = q * (1 + 0.035 * (some(seed * 7 + (k % 6), 3) - 0.5)), u = j * cos(a), v = j * sin(a); return [u, y + u * tip[0] + v * tip[1], v] }
  for (let k = 0; k < 6; k++) {
    const [a, b] = [P(k + 1, r, -h), P(k, r, -h)], [c, d] = [P(k + 1, r, -0.012), P(k, r, -0.012)], [e, f] = [P(k + 1, r - 0.03, 0), P(k, r - 0.03, 0)]
    pos.push(...a, ...b, ...d, ...a, ...d, ...c, ...c, ...d, ...f, ...c, ...f, ...e, ...e, ...f, 0, dome, 0)
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
export function build() {
  const s = new Set3('floor'), {x: mid, half, from, to} = WALK
  s.add('stone', new T.PlaneGeometry(2 * half + 0.3, to - from).rotateX(-PI / 2), {at: [mid, -0.012, (to + from) / 2], a: '#33222c', b: '#140c14', c: '#4c3c30', rough: 0.35})
  let n = 0
  for (let j = 0; j * R * 1.5 < 2 * half + 1; j++) for (let i = 0; i * R * sqrt(3) < to - from + 1; i++) {
    const x = mid - half + 0.1 + j * R * 1.5, z = from + (i + (j % 2) / 2) * R * sqrt(3) + 0.3; n++
    if (abs(x - mid) > half - 0.2 || z > to || toChannel(x, z) < 0.86) continue
    const near = z > -12
    s.add('stone', hex(x, z, n), {at: [x, 0.012, z], tint: PAVE[Math.floor(some(n) * PAVE.length)], a: '#ffffff', b: '#8c7078', c: '#fff0dc', rough: 0.42, smooth: 12, wear: 0.4})
    // little plants in the joints, more to the sides where nobody walks
    const edge = abs(x - mid) / half
    if (some(n, 9) < 0.05 + 0.4 * edge ** 3) tuft(s, [x + R * 0.96 * cos(PI / 6) * 0.98, 0.008, z + R * 0.5], near ? 0.05 + 0.03 * some(n, 5) : 0.07, n, near ? 5 : 3)
  }
  // the channel: a kerb of long stones, brass on both edges, a bed of glazed tiles, coins and the water
  const N = channel.length - 1
  for (const e of [-1, 1]) {
    const w = (a, b, y, y2) => (e > 0 ? along(a, b, y, y2) : along(-b, -a, y2 ?? y, y))
    for (let i = 0; i < N; i += 3) s.add('stone', e > 0 ? along(0.56, 0.95, 0.02, 0.014, i, min(N, i + 3)) : along(-0.95, -0.56, 0.014, 0.02, i, min(N, i + 3)), {tint: PAVE[Math.floor(some(i, e + 4) * 6)], a: '#e8d8d4', b: '#806870', c: '#fff0dc', rough: 0.45})
    s.add('brass', w(0.45, 0.56, 0.034, 0.034), {...GOLD, rough: 0.34, along: 'uv'})
    s.add('brass', w(0.56, 0.575, 0.034, 0.016), {...OLD_GOLD, along: 'uv'})
    s.add('brass', w(0.435, 0.45, -0.05, 0.034), {...OLD_GOLD, along: 'uv'})
    let run = 0
    for (let i = 1; i < N; i++) { run += channel[i].distanceTo(channel[i - 1]); if (run < 0.42) continue; run = 0
      const d = channel[i + 1].clone().sub(channel[i - 1]).normalize(); s.add('brass', turned([[0.03, 0], [0.026, 0.01], [0, 0.015]], 8), {at: [channel[i].x - d.z * e * 0.505, 0.034, channel[i].z + d.x * e * 0.505], smooth: 40, ...RICH}) }
  }
  s.add('ceramic', along(-0.45, 0.45, -0.045), {a: '#1c8c9c', b: '#0a4458', c: '#7ce4dc', rough: 0.2})
  s.add('water', along(-0.45, 0.45, 0.012), {a: '#58d8d8', b: '#1488a4', c: '#f4fffc', k: [0.42]})
  for (let i = 0; i < 26; i++) { const p = channel[Math.floor(20 + some(i, 6) * 100)], r = 0.028 + 0.012 * some(i, 7); s.add('brass', turned([[r, 0], [r, 0.006], [0, 0.007]], 12), {at: [p.x + (some(i, 8) - 0.5) * 0.6, -0.038, p.z + (some(i, 3) - 0.5) * 0.5], turn: [0.15 * sin(i), 0, 0.15 * cos(i)], ...RICH}) }
  // kerbs at both sides
  for (const e of [-1, 1]) for (let i = 0; i < (to - from) / 0.9; i++) s.add('stone', new T.BoxGeometry(0.26, 0.16, 0.88), {at: [mid + e * (half + 0.02), 0.05, from + 0.45 + i * 0.9], ...ROCK, a: i % 3 ? '#74546c' : '#84647c'})
  return {group: s.finish()}
}
