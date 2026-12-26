// Shapes traced from a finished picture. Read the outline off an enlarged cut of the picture, and it stands where the picture has it.
import {T, PI, TAU} from './kit.mjs'

/** camera: {at, look, fov} of the room (room.json). cut: {left, top, scale} of the enlarged piece you read spots from, in the picture of 1672 × 941.
 * Returns spot([across, down], z): the place in the room, at that depth, which covers this spot. */
export function tracer({at, look, fov}, {left = 0, top = 0, scale = 1} = {}) {
  const eye = new T.PerspectiveCamera(fov, 1672 / 941, 0.1, 100)
  eye.position.set(...at)
  eye.lookAt(...look)
  eye.updateMatrixWorld()
  return ([u, v], z) => {
    const d = new T.Vector3(((u / scale + left) / 1672) * 2 - 1, 1 - ((v / scale + top) / 941) * 2, 0.5).unproject(eye).sub(eye.position)
    return eye.position.clone().addScaledVector(d, (z - eye.position.z) / d.z)
  }
}
/** n + 1 even steps along a smooth line through the points. */
export const spline = (pts, n, closed = false) => new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), closed, 'centripetal').getSpacedPoints(n).map(p => [p.x, p.y])

/** A smooth dome over a traced outline, for masks, shells, petals, cushions. edge: the outline, seen from every side of `middle`. z: the depth it hangs at,
 * high: how far it stands out, round: 2.3 is a full cheek, 1 a tent. lids: an almond pressed in for an eye, `sink` deep.
 * back: how far the edge turns back to a wall. behind: for a body that stands free, how far it swells to the back instead.
 * Returns {geo, at(u, v, up) for things that lie on it, lid}. */
export function relief(spot, {z, high, middle: [mu, mv], edge, lids, sink = 0.1, round = 2.3, back = 0.22, behind = 0, around = 72, rings = 26}) {
  const N = around, R = rings,
    rim = spline(edge, 240, true),
    lid = lids && spline(lids, 90, true)
  const reach = Array.from({length: 361}, (_, i) => {
    const a = (i / 360) * TAU - PI
    let best = 0
    for (let k = 0; k < 240; k++) {
      const [ax, ay] = [rim[k][0] - mu, rim[k][1] - mv], [bx, by] = [rim[k + 1][0] - mu, rim[k + 1][1] - mv],
        c = Math.cos(a), s = Math.sin(a), d1 = ax * s - ay * c, d2 = bx * s - by * c
      if (d1 * d2 > 0 || d1 === d2) continue
      const f = d1 / (d1 - d2), r = (ax + (bx - ax) * f) * c + (ay + (by - ay) * f) * s
      if (r > best) best = r
    }
    return best
  })
  const far = a => {
    const i = ((a + PI) / TAU) * 360, k = Math.min(359, Math.floor(i))
    return reach[k] + (reach[k + 1] - reach[k]) * (i - k)
  }
  const inLid = (u, v) => {
    let inside = false, near = 1e9
    for (let i = 0, j = lid.length - 1; i < lid.length; j = i++) {
      const [a, b] = lid[i], [c, d] = lid[j]
      if (b > v !== d > v && u < ((c - a) * (v - b)) / (d - b) + a) inside = !inside
      near = Math.min(near, Math.hypot(u - a, v - b))
    }
    return inside ? near : -near
  }
  const height = (u, v) => {
    const a = Math.atan2(v - mv, u - mu), t = Math.min(1, Math.hypot(u - mu, v - mv) / far(a)),
      e = lid ? inLid(u, v) : -99
    return z + high * Math.sqrt(Math.max(0, 1 - t ** round)) - sink * T.MathUtils.smoothstep(e, -34, 30)
  }
  const at = (u, v, up = 0) => spot([u, v], height(u, v) + up)
  const pos = []
  const p = (i, r) => {
    const a = (i / N) * TAU - PI, k = (r / R) ** 0.8, q = far(a) * k * 0.9999
    return at(mu + Math.cos(a) * q, mv + Math.sin(a) * q)
  }
  const grid = Array.from({length: N}, (_, i) => Array.from({length: R + 1}, (_, r) => p(i, r)))
  const tri = (a, b, c) => pos.push(...a.toArray(), ...c.toArray(), ...b.toArray()) // down in the picture is down in the room, so the way round turns over
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N
    for (let r = 0; r < R; r++) {
      if (r) tri(grid[i][r], grid[j][r + 1], grid[j][r])
      tri(grid[i][r], grid[i][r + 1], grid[j][r + 1])
    }
    if (behind) {
      const deep = (k, r) => {
        const q = grid[k][r], t = (r / R) ** 0.8
        return r === R ? q : new T.Vector3(q.x, q.y, z - behind * Math.sqrt(1 - t ** round))
      }
      for (let r = 0; r < R; r++) {
        if (r) tri(deep(i, r), deep(j, r), deep(j, r + 1))
        tri(deep(i, r), deep(j, r + 1), deep(i, r + 1))
      }
      continue
    }
    // the edge turns back to the wall
    const wall = q => new T.Vector3(q.x, q.y, z - back), [a, b] = [grid[i][R], grid[j][R]]
    tri(a, wall(a), wall(b))
    tri(a, wall(b), b)
  }
  return {geo: new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), at, lid}
}
