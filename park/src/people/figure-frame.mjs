// The small local frame each toy display figure is built in, and the colors they share.
import {cos, sin, ctx} from '../core/scene-context.mjs'
import * as T from 'three'

export const PI = Math.PI

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across, lz+ is the figure's right)
// at plan (nx, nz) on floor height y0, turned phi radians: 0 faces west, PI/2 south, PI east, -PI/2 north.
export function frame(nx, y0, nz, phi, s = 1) {
  const c = cos(phi),
    sn = sin(phi),
    qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), phi)
  const P = (lx, lz) => [nx + (lx * c - lz * sn) * s, nz + (lx * sn + lz * c) * s]
  const put = (kind, x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0, lit = false) => {
    const [X, Z] = P(x, z)
    const ql = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    ctx.put(kind, X, y0 + y * s, Z, w * s, h * s, d * s, col, qY.clone().multiply(ql), 0, 0, lit)
  }
  const B = (x, y, z, w, h, d, col, lit = false, rz = 0) => put('box', x, y, z, w, h, d, col, 0, 0, rz, lit) // box, w along x, h up, d across
  const R = (x, y, z, rx, ry, rz, col, lit = false) => put('round', x, y, z, rx, ry, rz, col, 0, 0, 0, lit) // squashable blob, radii
  const S = (x, y, z, r, col, lit = false) => put('seed', x, y, z, r, r, r, col, 0, 0, 0, lit) // smooth bead
  const L = (a, b, r, col, lit = false) => {
    const [x1, z1] = P(a[0], a[2]),
      [x2, z2] = P(b[0], b[2])
    ctx.beam([x1, y0 + a[1] * s, z1], [x2, y0 + b[1] * s, z2], r * s, col, lit)
  }
  const C = (x, yb, z, r, h, col, lit = false) => put('post', x, yb + h / 2, z, r, h, r, col, 0, 0, 0, lit) // upright cylinder, yb is the bottom
  const K = (kind, x, y, z, w, h, d, col, rx, ry, rz, lit) => put(kind, x, y, z, w, h, d, col, rx, ry, rz, lit)
  // Name plate on the figure's front side.
  const plate = (str, x, y, z, w, h, bg, fg) => {
    const [X, Z] = P(x, z)
    ctx.sign(str, X, y0 + y * s, Z, w * s, h * s, bg, -PI / 2 + phi, fg)
  }
  return {put, B, R, S, L, C, K, plate, P}
}
// ---- shared bits ---------------------------------------------------------------------------------------------------
export const INK = '#17121f',
  GOLD = '#e6b44a'

export function crystal(f, x, y, z, h, r, col, tip, lean = 0) {
  // a tall violet spire from y with a bright tip
  f.K('spire', x, y + h / 2, z, r, h, r, col, 0, 0, lean, false)
  f.K('spire', x - Math.sin(lean) * h * 0.4, y + h * 0.86, z, r * 0.4, h * 0.28, r * 0.4, tip, 0, 0, lean, true)
}
export const tint = (hex, t) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, '0'),
    )
    .join('')
