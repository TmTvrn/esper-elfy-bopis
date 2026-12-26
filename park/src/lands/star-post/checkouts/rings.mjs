// The brass machine around the sun: tracks, gears, arms and the dial of the night. Rough so far: brief.md says what it becomes.
import {Set3, T, PI, TAU} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, NIGHT} from './looks.mjs'
export const ready = false
export const HUB = [2.95, 0, 2.97]
const cos = Math.cos,
  sin = Math.sin
/** The middle line of track 0 (outside) to 3 (inside) at angle a. The moons of sun.mjs run on tracks 1 to 3. */
export const track = (i, a) => {
  const r = [1, 0.89, 0.64, 0.42][i]
  return [HUB[0] + 3.56 * r * cos(a), [4.21, 3.91 + 0.11 * cos(a), 3.8 - 0.19 * cos(a + 0.35), 4 + 0.17 * sin(a)][i], HUB[2] - 2.17 * r * sin(a)]
}
/** A flat band along a track, wide across (in the plan) and high. */
export function band(i, wide, high, n = 72) {
  const pos = [],
    c = []
  for (let k = 0; k <= n; k++) {
    const p = track(i, (k * TAU) / n),
      q = track(i, ((k + 0.5) * TAU) / n),
      d = new T.Vector3(q[0] - p[0], 0, q[2] - p[2]).normalize()
    c.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [p[0] + (d.z * s * wide) / 2, p[1] + (t * high) / 2, p[2] - (d.x * s * wide) / 2]))
  }
  for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) {
    const l = (j + 1) % 4
    pos.push(...c[k][j], ...c[k + 1][l], ...c[k + 1][j], ...c[k][j], ...c[k][l], ...c[k + 1][l])
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
export function build() {
  const s = new Set3('rings'),
    [w, h] = [[0.3, 0.2, 0.17, 0.14], [0.13, 0.08, 0.07, 0.06]]
  for (let i = 0; i < 4; i++) s.add('brass', band(i, w[i], h[i]), {smooth: 30, ...GOLD})
  const dial = new T.CylinderGeometry(1, 1, 0.03, 64)
  dial.scale(3.5, 1, 2.12)
  s.add('enamel', dial, {at: [HUB[0], 4.4, HUB[2]], ...NIGHT})
  s.add('brass', new T.CylinderGeometry(0.13, 0.16, 0.5, 12), {at: [HUB[0], 4.25, HUB[2]], ...DARK_GOLD})
  return {group: s.finish()}
}
