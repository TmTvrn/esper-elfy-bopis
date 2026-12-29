// The curtain of goo along the west wall: one broad folded sheet that pours over a claret gutter, bright strands that run in front of it, and foam where it lands.
// It draws back behind Quiver Glop, who stands on the tank between z -10.3 and -12.1.
import {Set3, tube, T} from '../../../style/pbr/kit.mjs'
import {GOO, GOO_FALL, FOAM, CLARET, COPPER} from './looks.mjs'
import {tracer} from '../../../style/pbr/traced.mjs'
import {wisp, dice, steam, pipe, bubble, put, ball, join, turned, PI} from './parts.mjs'
import {melt, string} from './sculpt.mjs'
export const ready = true
const LIT = {...GOO, a: '#c2f63c', b: '#6cb814', k: [3.2, 0, 0]} // the strands that shine through the sheet
const NEAR = -7.35, FAR = -15.75, LOW = 1.42,
  soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) },
  gutter = z => 4.32 + ((z - NEAR) / (FAR - NEAR)) * 0.16, // y of the middle of the gutter
  niche = z => soft(-9.75, -10.25, z) * (1 - soft(-12.2, -12.7, z)) // 1 behind Quiver Glop

export function build() {
  const s = new Set3('falls'), d = dice(21)
  // ropes: where the sheet runs thick. Each wanders a little, some join on the way down
  const ropes = Array.from({length: 46}, (_, i) => ({z: NEAR - 0.1 - (i + d(-0.35, 0.35)) * 0.183, wide: d(0.035, 0.085), out: d(0.05, 0.15) * (i % 4 === 0 ? 1.5 : 1), go: d(-0.16, 0.16), wave: d(0, 6)}))
  const ropeAt = (r, v) => r.z + r.go * v * v + 0.022 * Math.sin(v * 5 + r.wave)
  const skin = (z, v) => {
    const top = gutter(z) + 0.2, y = top + (LOW - top) * v, k = niche(z)
    let x = 0
    for (const r of ropes) { const e = (z - ropeAt(r, v)) / (r.wide * (1 + 0.5 * v)); if (Math.abs(e) < 3) x += r.out * Math.exp(-e * e) * (0.55 + 0.45 * Math.sin(v * 4.2 + r.wave) ** 2) }
    x += 0.09 * Math.sin(z * 2.3 + 0.6 * v) + 0.05 * Math.sin(z * 5.1 + 2)
    const over = v < 0.045 ? -0.34 * (1 - v / 0.045) : 0 // it comes over the back of the gutter
    return [-4.66 + x * soft(0, 0.12, v) + over + 0.16 * soft(0.86, 1, v) - k * (0.12 + 1.02 * soft(0.0, 0.16, v)), y - 0.07 * (v < 0.045 ? (1 - v / 0.045) ** 2 : 0), z]
  }
  const N = 170, rows = [0, 0.02, 0.045, 0.075, 0.115, 0.17, 0.25, 0.34, 0.44, 0.54, 0.64, 0.74, 0.83, 0.9, 0.96, 1], pos = []
  for (let i = 0; i < N; i++) for (let j = 0; j < rows.length - 1; j++) {
    const z = k => NEAR + ((FAR - NEAR) * k) / N, [a, b, c, e] = [skin(z(i), rows[j]), skin(z(i), rows[j + 1]), skin(z(i + 1), rows[j + 1]), skin(z(i + 1), rows[j])]
    pos.push(...a, ...c, ...b, ...a, ...e, ...c)
  }
  s.add('ooze', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {...GOO_FALL, side: 'both'})
  // bright strands that ride on the thickest ropes, and a few that hang free
  ropes.forEach((r, i) => {
    if (r.out < 0.11 || niche(r.z) > 0.6) return
    const to = i % 3 === 0 ? d(0.5, 0.8) : 1, from = 0.05
    const line = Array.from({length: 10}, (_, k) => { const v = from + ((to - from) * k) / 9, p = skin(ropeAt(r, v), v); return [p[0] + 0.012, p[1], p[2]] })
    s.add('ooze', tube(line, t => r.wide * (0.62 - 0.3 * Math.sin(Math.min(1, t * 1.15) * PI) + (to < 1 ? 0.5 * Math.exp(-(((t - 0.96) / 0.05) ** 2)) : 0.35 * t ** 6)), {n: 7, steps: 16}), LIT)
  })
  // lips: thick swells where it leaves the gutter, with webs from one to the next
  const lip = (z, o = 0.1) => [-4.56 + o, gutter(z) + 0.06, z]
  for (const [a, b] of [[-7.45, -8.6], [-8.75, -9.7], [-12.75, -13.8], [-13.95, -15.6]]) {
    const m = [], n = Math.round((a - b) / 0.3)
    for (let i = 0; i <= n; i++) {
      const z = a + ((b - a) * i) / n, p = lip(z, d(0, 0.06)), long = d(0.35, 1.5) * (i % 2 ? 0.55 : 1), r = d(0.035, 0.062)
      m.push([[[p[0] - 0.1, p[1] + 0.12, z], 0.1], [[p[0], p[1] - 0.05, z], 0.085], [[p[0] + 0.02, p[1] - 0.24, z], r]], string([p[0] + 0.02, p[1] - 0.2, z], long, r * 1.15, {neck: r * 0.6}))
      if (i) m.push([[lip(z + 0.3, 0.0), 0.09], [[p[0] - 0.01, p[1] - 0.07, z + 0.15], 0.075], [lip(z, 0.0), 0.09]])
    }
    s.add('ooze', melt(m, {cell: 0.068, blend: 0.085}), GOO)
  }
  // foam rings and bubbles where it lands behind the rail, a bubble or two that ride down
  const foam = [], ride = []
  for (let i = 0; i < 30; i++) { const z = d(NEAR - 0.1, FAR + 0.1); if (niche(z) < 0.2) foam.push(put(ball(1, 1), [-4.36 + d(-0.14, 0.12), 1.6 + d(-0.03, 0.05), z], [0, 0, 0], d(0.035, 0.105))) }
  for (const [z, v, r] of [[-7.95, 0.52, 0.1], [-8.02, 0.8, 0.07], [-9.3, 0.62, 0.06], [-13.3, 0.45, 0.09], [-14.6, 0.7, 0.07]]) { const p = skin(z, v); ride.push(put(bubble(r), [p[0] - 0.01, p[1], z], [0, PI / 2, 0], [1, 1.2, 0.8])) }
  s.add('ooze', join(foam), FOAM)
  s.add('ooze', join(ride), GOO)
  // what Quiver Glop stands on: a copper lid on the tank, with goo that crept over its edge
  s.add('brass', turned([[0, 1.2], [0.66, 1.2], [0.7, 1.24], [0.7, 1.38], [0.64, 1.44], [0, 1.45]], 24), {at: [-4.62, 0, -11.12], size: [1, 1, 1.24], ...COPPER, smooth: 40})
  // the gutter
  const line = [0, 0.25, 0.5, 0.75, 1].map(t => { const z = -7.1 + t * -9.15; return [-4.88, gutter(z), z] })
  pipe(s, line, 0.2, CLARET, {n: 14, bands: [0.02, 0.33, 0.44, 0.55, 0.98], wide: 0.12})
  for (const z of [-7.3, -9.95, -12.5, -15.9]) s.add('brass', tube([[-5.5, 5.1, z], [-4.9, 4.95, z], [-4.88, gutter(z) + 0.2, z]], 0.028, {n: 7, steps: 10}), {...COPPER, smooth: 40})
  const mist = [[-4.15, 1.5, -8.6, 2.6, 1.3, 0.34], [-4.15, 1.5, -13.6, 3.0, 1.5, 0.4]].map(([x, y, z, w, h, p]) => s.own(steam([x, y, z], w, h, p, '#8fd040')))
  // warm air winds up beside the monster's ear
  const seen = tracer({at: [0, 1.6, 0], look: [-2, 3, -8.4], fov: 66}, {left: 0, top: 0, scale: 1})
  mist.push(s.own(wisp([[572, 556], [590, 522], [572, 500], [586, 488], [606, 474], [590, 452], [558, 430], [552, 408], [576, 390], [598, 366], [586, 338], [548, 322], [508, 334]].map(p => seen(p, -5.0).toArray()))))
  return {group: s.finish(), tick: t => { for (const m of mist) m.material.uniforms.uTime.value = t } }
}
