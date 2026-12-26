// Carpet and walls: a deep violet pile, and quilted velvet with a brass button in every crossing.
import {Set3, T, V, block, tube, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, RICH, PLUM, PATCH, WALNUT} from './looks.mjs'
import {WEST, EAST, BACK, FRONT, some, stitches} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('shell')
  floor(s)
  // left wall: seen from the room its u runs from the back to the front
  quilt(s, new T.Matrix4().makeRotationY(PI / 2).setPosition(WEST, 0, FRONT), FRONT - BACK, 0.12, 5.75, 0.62, 1)
  quilt(s, new T.Matrix4().makeRotationY(-PI / 2).setPosition(EAST, 0, -12), 11.9, 0.12, 5.75, 0.74, 2)
  rails(s)
  return {group: s.finish()}
}
function floor(s) {
  const nx = 46, nz = 52, pos = [], uv = [], P = (i, j) => { const x = WEST + (i / nx) * (EAST - WEST), z = BACK + (j / nz) * (FRONT - BACK), y = 0.012 + 0.006 * sin(x * 3.1 + sin(z * 2.2)) * sin(z * 2.7); return [x, Math.max(0.006, y), z] }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]) { const p = P(a, b); pos.push(...p); uv.push(p[0], p[2]) }
  s.add('velvet', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)), {smooth: 60, a: '#705c84', b: '#443654', c: '#b4a0c4', k: [1], wear: 0})
}
/** A quilted wall: diamonds that swell between the buttons. Drawn from the front: u to the right, y up. */
export function quilt(s, matrix, L, y0, y1, w, seed) {
  const n = Math.round(L / w), W = L / n, H = W * 1.12, sub = 6, pos = [], nu = n * sub, nv = Math.round(((y1 - y0) / H) * sub)
  const P = (i, j) => {
    const u = i / sub, v = j / sub, a = (((u + v) % 1) + 1) % 1, b = (((u - v) % 1) + 1) % 1, puff = (sin(a * PI) * sin(b * PI)) ** 0.42
    return [u * W, Math.min(y1, y0 + v * H), 0.12 * puff - 0.02 * sin(i * 0.37 + seed) * cos(j * 0.29) * puff]
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; pos.push(...a, ...b, ...c, ...a, ...c, ...d) }
  s.add('velvet', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {matrix, smooth: 50, ...PLUM})
  const rows = Math.floor((y1 - y0) / (H / 2))
  for (let r = 1; r < rows; r++) for (let i = 0; i <= n; i++) {
    const u = (i + (r % 2 ? 0.5 : 0)) * W, y = y0 + (r / 2) * H
    if (u > 0.1 && u < L - 0.1 && some(i, r + seed) > 0.06) s.add('brass', new T.SphereGeometry(0.032, 7, 2, 0, 2 * PI, 0, PI / 2).rotateX(PI / 2).scale(1, 1, 0.75), {matrix, at: [u, y, 0.004], smooth: 60, ...RICH})
  }
  // mended here and there with cloth from the box of leftovers
  for (let k = 0; k < 9; k++) {
    const u = (0.06 + 0.88 * some(k, seed)) * L, y = 2.7 + 2.2 * some(k + 4, seed), r = 0.13 + 0.08 * some(k + 8, seed), t = some(k + 2, seed) * 1.2, look = PATCH[(k * 3 + seed) % 7], q = {matrix: matrix.clone().multiply(new T.Matrix4().makeRotationZ(t).setPosition(u, y, 0.11))}
    s.add('cloth', block(2 * r, 2 * r, 0.014, 0.004), {...q, ...look})
    const c = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, yy]) => V(x * 0.9, yy * 0.9, 0.01).applyMatrix4(q.matrix).toArray())
    for (let e = 0; e < 4; e++) stitches(s, [c[e], c[(e + 1) % 4]], {step: 0.05, r: 0.005})
  }
}
function rails(s) {
  for (const [x, z0, z1, y0, y1] of [[EAST - 0.1, -11.9, -0.2, 3.35, 4.55]]) {
    s.add('brass', tube([[x, y0, z0], [x, y1, z1]], 0.032, {n: 10, straight: true}), {smooth: 40, ...GOLD})
    for (let i = 0; i < 7; i++) { const t = (i + 0.5) / 7; s.add('brass', tube([[x + 0.12, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t], [x, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t]], 0.018, {n: 6, straight: true}), {...RICH}) }
  }
  s.add('wood', block(0.1, 0.24, FRONT + 16.9, 0.02), {at: [WEST + 0.06, 0.12, (FRONT - 16.9) / 2], along: 'z', ...WALNUT})
  s.add('wood', block(0.1, 0.24, 11.9, 0.02), {at: [EAST - 0.06, 0.12, -6.05], along: 'z', ...WALNUT})
}
