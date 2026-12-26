// Two drums with a green light coiled in their skins, on a stand set with crystals.
import {Set3, T, turned, tube, hull, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, COPPER, NAVY, OAK} from './looks.mjs'
import {FLOOR, cut, gem, rivet, facing} from './parts.mjs'

export const ready = true
const {sin, cos} = Math, {at, wide} = cut(900, 440, 3), Z = -4.35
const DRUMS = [[375, 588, 182, 0.0], [660, 680, 112, 0.05], [96, 690, 104, -0.06]]
export function build() {
  const s = new Set3('drums'), spins = []
  // stand: a low ring of worn wood with a brass edge
  const x = at(425, 870, Z)[0], R = 0.74
  s.add('wood', turned([[R, FLOOR], [R * 0.97, FLOOR + 0.27], [R * 0.93, FLOOR + 0.3], [0, FLOOR + 0.3]], 20).scale(1, 1, 0.62), {at: [x, 0, Z - 0.05], ...OAK, a: '#4c3038', b: '#1e1016', c: '#7a5a58'})
  s.add('brass', turned([[R * 0.98, FLOOR + 0.25], [R * 1.02, FLOOR + 0.26], [R * 1.02, FLOOR + 0.295], [R * 0.93, FLOOR + 0.315]], 20).scale(1, 1, 0.62), {at: [x, 0, Z - 0.05], ...COPPER})
  s.add('brass', turned([[R * 1.01, FLOOR], [R * 1.02, FLOOR + 0.03], [R * 0.98, FLOOR + 0.04]], 20).scale(1, 1, 0.62), {at: [x, 0, Z - 0.05], ...COPPER})
  for (let i = 0; i < 7; i++) {
    const a = -1.5 + i * 0.5, big = 1.12, p = [x + R * 1.03 * sin(a), FLOOR + 0.005, Z - 0.05 + R * 0.65 * cos(a)]
    s.add('crystal', gem(0.135 * big, 0.17 * big, 0.17 * big, 4), {at: [p[0], p[1] + 0.17 * big, p[2]], turn: [0, a + PI / 4, 0], a: '#c8b4b4', b: '#5c4454', c: '#e8c8c0', k: [0.12, 1, 1]})
  }
  DRUMS.forEach(([u, v, r, dz], n) => {
    const rad = wide(r, u, v, Z), p = at(u, v, Z + 0.12 + dz), dir = [-0.12 + n * 0.02, 0.34, 1], M = facing(p, p.map((q, i) => q + dir[i])), o = {matrix: M}
    // the shell with rods and claws, the hoop, the skin
    s.add('enamel', turned([[rad * 0.78, -0.3], [rad * 0.9, -0.26], [rad * 0.94, -0.05], [rad * 0.9, 0]], 28).rotateX(PI / 2), {...o, smooth: 34, ...NAVY, a: '#2c3c7a'})
    s.add('brass', turned([[rad * 0.88, -0.06], [rad, -0.05], [rad * 1.01, 0.0], [rad * 0.98, 0.035], [rad * 0.86, 0.035], [rad * 0.84, 0.005]], 32).rotateX(PI / 2), {...o, smooth: 26, ...COPPER, a: '#d08a58'})
    s.add('enamel', turned([[rad * 0.86, 0.004], [0, 0.008]], 32).rotateX(PI / 2), {...o, a: '#0c3a18', b: '#041408', wear: 0.1, rough: 0.35})
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.13, c = [rad * 0.93 * cos(a), rad * 0.93 * sin(a), 0.034]
      s.add('brass', rivet(0.016), {...o, at: c, ...RICH})
      if (i % 2) s.add('brass', tube([[rad * 0.99 * cos(a), rad * 0.99 * sin(a), 0.01], [rad * 0.96 * cos(a), rad * 0.96 * sin(a), -0.24]], 0.011, {n: 6, straight: true}), {...o, ...GOLD})
    }
    // the coil: rings that join into one line, and a hot middle
    const into = 'coil' + n
    s.part(into, [0, 0, 0])
    const turns = n ? 3.2 : 3.6, pts = []
    for (let i = 0; i <= 150; i++) { const t = i / 150, a = t * turns * TAU, q = rad * (0.09 + 0.66 * t); pts.push([q * cos(a), q * sin(a), 0]) }
    s.add('lamp', tube(pts, q => rad * 0.034 * (0.5 + 0.5 * Math.min(1, q * 6)) * Math.min(1, (1 - q) * 14 + 0.2), {n: 5, steps: 260}).scale(1, 1, 0.35), {into, a: '#62d414', c: '#c4ff48', k: [0.75]})
    s.add('lamp', turned([[rad * 0.09, 0], [rad * 0.06, 0.008], [0, 0.01]], 16).rotateX(PI / 2), {into, a: '#7ae81c', c: '#e0ff90', k: [0.85]})
    spins.push([into, M.clone().multiply(new T.Matrix4().makeTranslation(0, 0, 0.012))])
    // the arm that carries it
    s.add('brass', tube([[p[0], FLOOR + 0.3, Z - 0.1], [p[0], p[1] - rad * 0.5, Z - 0.05]], 0.05, {n: 8, straight: true}), {...GOLD})
  })
  // saddles between the drums
  for (const [a, b, h] of [[520, 610, 760], [175, 260, 770]]) s.add('brass', hull([[a, 800], [b, 800], [(a + b) / 2 - 14, h - 60], [(a + b) / 2 + 14, h - 60]].flatMap(([u, v]) => [at(u, v, Z + 0.24), at(u, v, Z)])), {...COPPER})
  const group = s.finish()
  const g = spins.map(([n, m]) => { const e = group.getObjectByName(n); e.matrixAutoUpdate = false; return [e, m] })
  return {group, tick: t => g.forEach(([e, m], i) => { e.matrix.copy(m).multiply(new T.Matrix4().makeRotationZ(-t * (0.5 + i * 0.12))); e.matrixWorldNeedsUpdate = true })}
}
