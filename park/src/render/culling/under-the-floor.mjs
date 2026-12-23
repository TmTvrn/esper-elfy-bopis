// What lies under the ground floor and cannot be seen from above it.
import * as T from 'three'
import {still, BOX, M} from './what-moves.mjs'

// The ground floor as a plan: which quarter-metre squares are solid from above. What lies under the floor can only be
// seen where the sight line crosses ground level through an open square (a stair, a hatch, glass, or out of doors), so
// this holds at any angle, where the depth picture loses a floor seen nearly edge-on.
const STEP = 0.25

export function ground(scene) {
  const tris = [],
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  let x0 = 1e9,
    z0 = 1e9,
    x1 = -1e9,
    z1 = -1e9
  scene.traverse(o => {
    const g = o.geometry,
      m = o.material
    if (
      !o.isMesh ||
      !still(o) ||
      o.userData.slab ||
      o.userData.moving ||
      Array.isArray(m) ||
      m.transparent ||
      m.alphaTest ||
      m.alphaMap ||
      m.isShaderMaterial ||
      !m.depthWrite
    )
      return
    if (!g.boundingBox) g.computeBoundingBox()
    if (!o.isInstancedMesh) {
      BOX.copy(g.boundingBox).applyMatrix4(o.matrixWorld)
      if (BOX.min.y > 0.3 || BOX.max.y < -0.3) return
    }
    const pos = g.attributes.position,
      ix = g.index,
      n = (ix ? ix.count : pos.count) / 3,
      copies = o.isInstancedMesh ? o.count : 1
    for (let i = 0; i < copies; i++) {
      if (o.isInstancedMesh) {
        o.getMatrixAt(i, M)
        M.premultiply(o.matrixWorld)
        const y = M.elements[13],
          r = M.getMaxScaleOnAxis() * 2
        if (y - r > 0.3 || y + r < -0.3) continue
      } else M.copy(o.matrixWorld)
      for (let t = 0; t < n; t++) {
        a.fromBufferAttribute(pos, ix ? ix.getX(3 * t) : 3 * t).applyMatrix4(M)
        if (a.y < -0.25 || a.y > 0.25) continue
        b.fromBufferAttribute(pos, ix ? ix.getX(3 * t + 1) : 3 * t + 1).applyMatrix4(M)
        c.fromBufferAttribute(pos, ix ? ix.getX(3 * t + 2) : 3 * t + 2).applyMatrix4(M)
        if (b.y < -0.25 || b.y > 0.25 || c.y < -0.25 || c.y > 0.25) continue
        const up = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z)
        if (Math.abs(up) < STEP * STEP) continue
        // counter-clockwise from above, unless both sides are drawn
        const flip = o.matrixWorld.determinant() < 0
        if (m.side !== T.DoubleSide && (M.determinant() < 0 !== flip ? -up : up) * (m.side === T.BackSide ? -1 : 1) < 0) continue
        tris.push(a.x, a.z, b.x, b.z, c.x, c.z)
        x0 = Math.min(x0, a.x, b.x, c.x)
        x1 = Math.max(x1, a.x, b.x, c.x)
        z0 = Math.min(z0, a.z, b.z, c.z)
        z1 = Math.max(z1, a.z, b.z, c.z)
      }
    }
  })
  if (!tris.length) return null
  const w = Math.ceil((x1 - x0) / STEP) + 1,
    h = Math.ceil((z1 - z0) / STEP) + 1,
    full = new Uint8Array(w * h)
  for (let k = 0; k < tris.length; k += 6) {
    const ax = (tris[k] - x0) / STEP,
      ay = (tris[k + 1] - z0) / STEP,
      bx = (tris[k + 2] - x0) / STEP,
      by = (tris[k + 3] - z0) / STEP,
      cx = (tris[k + 4] - x0) / STEP,
      cy = (tris[k + 5] - z0) / STEP
    const s = Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax))
    for (let y = Math.max(0, Math.floor(Math.min(ay, by, cy))); y < Math.min(h, Math.ceil(Math.max(ay, by, cy))); y++)
      for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx))); x < Math.min(w, Math.ceil(Math.max(ax, bx, cx))); x++) {
        const u = x + 0.5,
          v = y + 0.5
        if (
          s * ((bx - ax) * (v - ay) - (by - ay) * (u - ax)) >= -1e-6 &&
          s * ((cx - bx) * (v - by) - (cy - by) * (u - bx)) >= -1e-6 &&
          s * ((ax - cx) * (v - cy) - (ay - cy) * (u - cx)) >= -1e-6
        )
          full[y * w + x] = 1
      }
  }
  // open squares, summed, so any rectangle can be asked about at once; a solid square next to an open one counts as open
  const open = new Int32Array((w + 1) * (h + 1))
  for (let y = 0; y < h; y++)
    for (let x = 0, row = 0; x < w; x++) {
      const solid =
        x &&
        y &&
        x < w - 1 &&
        y < h - 1 &&
        full[y * w + x] &&
        full[y * w + x - 1] &&
        full[y * w + x + 1] &&
        full[y * w + x - w] &&
        full[y * w + x + w]
      row += solid ? 0 : 1
      open[(y + 1) * (w + 1) + x + 1] = open[y * (w + 1) + x + 1] + row
    }
  // is everything inside this box, seen from the eye, behind solid floor?
  return (eye, x0b, y0b, z0b, x1b, y1b, z1b) => {
    if (y1b > -0.05 || eye.y < 0.3) return false
    let ax = 1e9,
      az = 1e9,
      bx = -1e9,
      bz = -1e9
    for (const y of [y0b, y1b]) {
      const t = eye.y / (eye.y - y)
      const p = eye.x + (x0b - eye.x) * t,
        q = eye.x + (x1b - eye.x) * t,
        r = eye.z + (z0b - eye.z) * t,
        v = eye.z + (z1b - eye.z) * t
      if (p < ax) ax = p
      if (q > bx) bx = q
      if (r < az) az = r
      if (v > bz) bz = v
    }
    const i = Math.floor((ax - x0) / STEP),
      j = Math.floor((az - z0) / STEP),
      I = Math.floor((bx - x0) / STEP) + 1,
      J = Math.floor((bz - z0) / STEP) + 1
    if (i < 0 || j < 0 || I > w || J > h) return false
    return open[J * (w + 1) + I] - open[j * (w + 1) + I] - open[J * (w + 1) + i] + open[j * (w + 1) + i] === 0
  }
}
