// Small shape helpers of the ceiling: swept flat bars, and the picture's own pixels turned into points on a plane in the room.
import {T, block, hull, turned} from '../../../../style/pbr/kit.mjs'

const AT = new T.Vector3(0, 1.57, 0),
  F = new T.Vector3(0.2, -0.47, -5).normalize(),
  R = F.clone().cross(new T.Vector3(0, 1, 0)).normalize(),
  U = R.clone().cross(F),
  FOCAL = 470.5 / Math.tan((35 * Math.PI) / 180)
/** The point behind pixel (px, py) of the picture (1672 x 941) at depth z. */
export function deep(px, py, z) {
  const d = F.clone().addScaledVector(R, (px - 836) / FOCAL).addScaledVector(U, -(py - 470.5) / FOCAL)
  return AT.clone().addScaledVector(d, (z - AT.z) / d.z)
}

/** A flat bar with cut edges swept along points [[x, y], …] in a plane z. w: width, number or fn(0..1). Back at z0, face at z1. */
export function bar(pts, w, z0, z1, {cut = 0.006, z = null} = {}) {
  const n = pts.length,
    wide = typeof w === 'function' ? w : () => w
  const rings = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(n - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = -(b[1] - a[1]) / l,
      ny = (b[0] - a[0]) / l,
      h = wide(i / (n - 1)) / 2,
      c = Math.min(cut, h * 0.6),
      lift = z ? z(i / (n - 1)) : 0
    return [[-h, z0], [-h, z1 - c], [-h + c, z1], [h - c, z1], [h, z1 - c], [h, z0]].map(([o, d]) => [p[0] + nx * o, p[1] + ny * o, d + lift])
  })
  const pos = [],
    tri = (a, b, c) => pos.push(...a, ...b, ...c)
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < 6; j++) {
      const k = (j + 1) % 6,
        [a, b, c, d] = [rings[i][j], rings[i + 1][j], rings[i + 1][k], rings[i][k]]
      tri(a, b, c), tri(a, c, d)
    }
  for (let j = 1; j < 5; j++) tri(rings[0][0], rings[0][j], rings[0][j + 1]), tri(rings[n - 1][0], rings[n - 1][j + 1], rings[n - 1][j])
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** A smooth line through points, `per` steps between two of them. */
export function smooth(pts, per = 4) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal')
  return c.getPoints((pts.length - 1) * per).map(p => [p.x, p.y])
}
/** A domed bolt head that stands toward +z. */
export const bolt = (r, n = 7) => turned([[r, 0], [r, r * 0.35], [r * 0.62, r * 0.8], [0, r * 0.95]], n).rotateX(Math.PI / 2)
export {block, hull, turned}
