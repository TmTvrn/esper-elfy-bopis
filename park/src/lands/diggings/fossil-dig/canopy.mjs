// ROUGH: only the large shapes, in their right places. studio/scene/fossil-dig/brief.md says what it becomes.
import {Set3, T, tube, block} from '../../../style/pbr/kit.mjs'
import {CANVAS, CANVAS_DEEP, CANVAS_SUN, SUN} from './looks.mjs'
export const ready = true
/** One swag: hangs between two ropes at z0 and z1, from x0 to x1, `sag` deep in the middle. */
function swag(x0, x1, z0, z1, y, sag, n = 10, m = 8) {
  const at = (i, j) => {
      const u = i / n,
        v = j / m,
        fold = 0.035 * Math.sin(v * 19 + u * 3) * Math.sin(u * Math.PI)
      return [x0 + (x1 - x0) * u, y - sag * Math.sin(u * Math.PI) * (0.35 + 0.65 * v) - 0.12 * v + fold, z0 + (z1 - z0) * v - 0.25 * Math.sin(u * Math.PI)]
    },
    p = []
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const q of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) p.push(...at(...q))
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3))
}
export function build() {
  const s = new Set3('canopy')
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 4; c++) {
      const thin = r === 1 && c === 1
      s.add('cloth', swag(-9.5 + c * 3.78, -9.5 + (c + 1) * 3.78, 1.6 - r * 1.85, -0.75 - r * 1.85, 5.42, r > 3 ? 0.42 : 0.36), {...(thin ? CANVAS_SUN : r > 3 || c === 3 ? CANVAS_DEEP : CANVAS), side: 'both', smooth: 50, wear: 0.2})
    }
  s.add('cloth', block(15.1, 0.02, 11.7, 0.004), {at: [-1.95, 5.5, -4.2], ...CANVAS_DEEP}) // the deep of the tent, so that no hole shows the slab
  s.add('cloth', block(0.03, 1.15, 9.6, 0.006), {at: [-9.75, 4.98, -5.2], ...CANVAS_DEEP}) // the west valance, behind the beam
  s.add('lamp', block(13.6, 0.16, 0.02, 0.004), {at: [-1.41, 5.3, -9.96], ...SUN})
  return {group: s.finish()}
}
