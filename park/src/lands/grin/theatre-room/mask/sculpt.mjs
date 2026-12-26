// The ring of the guardian and the velvet gathered in it.
import {T, PI, TAU} from '../../../../style/pbr/kit.mjs'

/**
 * Sample an elliptical ring polyline centered at [cx, cy, cz] with radii [rx, ry].
 */
export function ellipsePoints(cx, cy, cz, rx, ry, segs = 48, a0 = 0, a1 = TAU) {
  return Array.from({length: segs + 1}, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / segs
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz]
  })
}

/**
 * Build a gathered velvet curtain panel inside one side of the ring (side = -1 left, +1 right).
 * Hugs the inner curve of the ring from y = 0.55 to y = 4.0 while keeping x in [-8.9, -5.9]
 * completely free up to y = 3.6 so guests and carts pass through unimpeded!
 */
export function gatheredRingCurtain(side = -1, {cx = -7.35, cy = 2.75, cz = -9.92} = {}) {
  const cols = 12, rows = 14
  const nx = cols + 1, ny = rows + 1
  const front = new Float32Array(nx * ny * 3)
  const back = new Float32Array(nx * ny * 3)
  const uvs = new Float32Array(nx * ny * 2)

  for (let iy = 0; iy < ny; iy++) {
    const v = iy / rows // 0 = floor (0.55), 1 = top under hands (4.25)
    const y = 0.55 + v * 3.70
    // Inner boundary stays outside [-8.9, -5.9] for y < 3.6!
    const dy = (y - cy) / 2.02
    const ringX = cx + side * 2.04 * Math.sqrt(Math.max(0.04, 1 - Math.min(0.96, dy * dy)))
    // Swoop gathered inward at mid-height (v ~ 0.45) and flare gently at top & bottom
    const pinch = 0.24 * Math.sin(v * PI)
    const innerEdge =
      side < 0
        ? Math.min(-8.92, ringX + 0.52 - pinch)
        : Math.max(-5.88, ringX - 0.52 + pinch)
    const outerEdge = ringX + side * 0.14

    for (let ix = 0; ix < nx; ix++) {
      const u = ix / cols
      const x = outerEdge + (innerEdge - outerEdge) * u
      const fold = 0.08 * Math.sin(u * PI * 5.0 + v * 1.4 + side)
      const z = cz + fold
      const idx = iy * nx + ix
      front[idx * 3] = x
      front[idx * 3 + 1] = y
      front[idx * 3 + 2] = z + 0.012
      back[idx * 3] = x
      back[idx * 3 + 1] = y
      back[idx * 3 + 2] = z - 0.012
      uvs[idx * 2] = u
      uvs[idx * 2 + 1] = v
    }
  }

  const pos = []
  const uv = []
  const pushTri = (a, b, c, ua, ub, uc) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1])
  }
  const fp = i => [front[i * 3], front[i * 3 + 1], front[i * 3 + 2]]
  const bp = i => [back[i * 3], back[i * 3 + 1], back[i * 3 + 2]]
  const fu = i => [uvs[i * 2], uvs[i * 2 + 1]]

  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const i00 = iy * nx + ix, i10 = i00 + 1, i01 = i00 + nx, i11 = i01 + 1
      pushTri(fp(i00), fp(i10), fp(i11), fu(i00), fu(i10), fu(i11))
      pushTri(fp(i00), fp(i11), fp(i01), fu(i00), fu(i11), fu(i01))
      pushTri(bp(i00), bp(i11), bp(i10), fu(i00), fu(i11), fu(i10))
      pushTri(bp(i00), bp(i01), bp(i11), fu(i00), fu(i01), fu(i11))
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}
