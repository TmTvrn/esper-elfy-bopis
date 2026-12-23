// Flat strips that follow a path: positions in the scene, u along the line in meters, v across it.
import * as T from 'three'

/** The right-hand normal at each point of a path, so strips bend without gaps. */
export function normals(path, closed) {
  const n = path.length
  return path.map((p, i) => {
    const a = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)],
      b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz) || 1
    return [dz / l, -dx / l]
  })
}

/** Collects strips into one geometry. `strip(path, closed, y, from, to, color)`: between two offsets right of the path. */
export function createStrips() {
  const pos = [],
    uv = [],
    col = [],
    ix = [],
    c = new T.Color()
  function strip(path, closed, y, from, to, color) {
    if (from > to) [from, to] = [to, from] // so its face is up
    const N = normals(path, closed),
      n = path.length + (closed ? 1 : 0),
      base = pos.length / 3
    let run = 0
    c.set(color)
    for (let k = 0; k < n; k++) {
      const i = k % path.length,
        [x, z] = path[i],
        [nx, nz] = N[i]
      if (k) run += Math.hypot(x - path[k - 1][0], z - path[k - 1][1])
      for (const [o, v] of [[from, 0], [to, 1]]) {
        pos.push(x + nx * o, y, -(z + nz * o))
        uv.push(run, v)
        col.push(c.r, c.g, c.b)
      }
      if (k) {
        const a = base + 2 * k - 2
        ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
  }
  /** A small flat shape: corners as [ahead, right] from a point facing `way`. */
  function mark(x, z, y, way, corners, color) {
    const base = pos.length / 3,
      s = Math.sin(way),
      t = Math.cos(way)
    c.set(color)
    for (const [a, o] of corners) {
      pos.push(x + s * a + t * o, y, -(z + t * a - s * o))
      uv.push(a, 0.5)
      col.push(c.r, c.g, c.b)
    }
    for (let i = 2; i < corners.length; i++) ix.push(base, base + i, base + i - 1) // face up
  }
  function geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    // Flat on the floor: every normal looks up.
    g.setAttribute(
      'normal',
      new T.Float32BufferAttribute(
        pos.map((_, i) => (i % 3 === 1 ? 1 : 0)),
        3,
      ),
    )
    g.setIndex(ix)
    g.computeBoundingSphere()
    return g
  }
  return {strip, mark, geometry}
}

/** Call fn(x, z, way) every `step` meters along a path. */
export function along(path, closed, step, fn) {
  const n = path.length
  let next = step / 2,
    done = 0
  for (let i = 1; i < n + (closed ? 1 : 0); i++) {
    const [ax, az] = path[i - 1],
      [bx, bz] = path[i % n],
      l = Math.hypot(bx - ax, bz - az)
    for (; next <= done + l; next += step) {
      const f = (next - done) / l
      fn(ax + (bx - ax) * f, az + (bz - az) * f, Math.atan2(bx - ax, bz - az))
    }
    done += l
  }
}
