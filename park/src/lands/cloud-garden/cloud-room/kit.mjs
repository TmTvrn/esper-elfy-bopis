// Shared kit of the Cloud Room: its soft palette, the place of the reading pit, lamps and light pools, cloud puffs and the
// sewn-fabric mesh with its piping and stitches.
import {ctx, V, cos, sin} from '../../../core/scene-context.mjs'
import * as T from 'three'
import {randomAt} from '../../../core/random.mjs'
import {times} from '../../../core/lists.mjs'
import {mixPoints, addScaled} from '../../../core/points.mjs'
import {tau} from '../../../core/math.mjs'
import {lightPoolMaterial} from '../../../core/light-pool.mjs'

export const FY = 12.08
export const PI = Math.PI
export const add = (name, m) => ctx.groups[name].add(m)
// Soft palette: every colour here sits between L* 65 and 98 so the room stays lighter and softer than Crystal Choir.
export const CREAM = '#fff0d6',
  BLUSH = '#f4c7d8',
  LAV = '#cdbdf0',
  BUTTER = '#fae3a0',
  MINT = '#c6ead9',
  WHITE = '#fffaf0'
export const PERI = '#7352bd',
  PERI2 = '#c997d1',
  AMBER = '#ffae24',
  INK = '#3a2a4a',
  JADE = '#6fe0a8'
// Nibbin lower-left palette (Products 314): yellow, green, purple, salmon, plus the cream of the plates.
export const NY = '#f4c430',
  NG = '#2e9b82',
  NP = '#8a63c9',
  NS = '#f2705d',
  NC = '#f6ecd8'
// Baby Muscles (Products 296).
export const BG = '#9ac43a',
  BG2 = '#7fa82c',
  CARD = '#efe6cc',
  IRIS = '#7a52a8'
export const y0 = r => FY + r
export const put = (...a) => ctx.put(...a)
export const blob = (x, y, z, rx, ry, rz, c, lit = false, kind = 'seed') => put(kind, x, y, z, rx, ry, rz, c, 0, 0, 0, lit)
// ---- night helpers ---------------------------------------------------------------------------------------------------

const disc = new T.CircleGeometry(1, 24)

export function pool(x, y, z, rx, rz, rgb = '255,190,110', wallY) {
  const m = new T.Mesh(disc, lightPoolMaterial(rgb))
  m.position.copy(V(x, y, z))
  if (wallY === undefined) {
    m.rotation.x = -PI / 2
    m.scale.set(rx, rz, 1)
  } else {
    m.rotation.y = wallY
    m.scale.set(rx, rz, 1)
  }
  add('night2', m)
}

export function glow(x, y, z, power, range, color = '#ffc98a') {
  const p = new T.PointLight(color, power, range, 2)
  p.position.copy(V(x, y, z))
  add('night2', p)
}

export function spot(from, to, power, angle, range, color = '#ffd9a0') {
  const s = new T.SpotLight(color, power, range, angle, 0.6, 2)
  s.position.copy(V(...from))
  s.target.position.copy(V(...to))
  add('night2', s)
  add('night2', s.target)
}

// ---- soft masses ----------------------------------------------------------------------------------------------------------
// A cloud puff: a cluster of overlapping ellipsoids. r is the overall radius, flat the height ratio.
export function puff(cx, cy, cz, r, col, seed, flat = 0.62, under = null) {
  if (under) blob(cx, cy - r * flat * 0.4, cz, r * 1.06, r * flat * 0.65, r * 1.0, under, true) // lit underbelly: the shaded underside of a cloud stays pale
  const n = 5
  for (let i = 0; i < n; i++) {
    const a = randomAt(seed * 7 + i) * tau,
      d = i ? r * (0.38 + 0.22 * randomAt(seed * 3 + i)) : 0,
      s = i ? r * (0.55 + 0.2 * randomAt(seed * 5 + i)) : r
    blob(cx + cos(a) * d, cy + (i ? r * flat * 0.12 * randomAt(seed + i * 2) : 0), cz + sin(a) * d, s, s * flat, s * 0.94, col)
  }
}
// Tube loop through points given as [x,y,z]; used for the ear hoops and the pack ring handle.
export const loop = (pts, r, col, smooth = true) => ctx.tube(pts, r, col, false, smooth)
// ---- geometry of the room --------------------------------------------------------------------------------------------------
export const PIT = {x: -30.9, z: 22.6, rx: 2.2, rz: 1.8}
// Tailored fabric, piping and baked illumination share one indexed mesh. Heights
// are above the finished floor. Keep the plan's north convention until upload.
export const GOLD = '#ffbf59',
  PEACH = '#ff9777',
  PLUM = '#663459',
  THREAD = '#ffda91'
export const along = (n, f) => times(n + 1, i => f(i / n))
export const shade = (c, k) => new T.Color(c).multiplyScalar(k)

export function sewing() {
  const xyz = [],
    rgb = [],
    indices = []
  function pin([x, y, z], c, k = 1) {
    const {r, g, b} = shade(c, k)
    xyz.push(x, FY + y, -z)
    rgb.push(r, g, b)
    return xyz.length / 3 - 1
  }
  function sew(a, b, closed = true) {
    for (let i = 0; i < a.length - (closed ? 0 : 1); i++) {
      const j = (i + 1) % a.length
      if (a[i] !== a[j]) indices.push(a[i], b[i], a[j])
      if (b[i] !== b[j]) indices.push(a[j], b[i], b[j])
    }
  }
  function panel([a, b, c, d], col, lo = 0.54, hi = 1) {
    sew([pin(a, col, lo), pin(b, col, lo)], [pin(d, col, hi), pin(c, col, hi)], false)
  }
  // Sweep the cord with a transported normal, so the spirals have no twist at corners.
  function cord(path, r, c, n = 4) {
    let prev, axis
    for (let i = 0; i < path.length; i++) {
      const t = new T.Vector3(...path[Math.min(i + 1, path.length - 1)]).sub(new T.Vector3(...path[Math.max(i - 1, 0)])).normalize()
      axis ??= Math.abs(t.z) < 0.85 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0)
      axis.addScaledVector(t, -axis.dot(t)).normalize()
      const b = new T.Vector3().crossVectors(t, axis)
      const row = times(n, j => {
        const a = (j * tau) / n,
          d = axis.clone().multiplyScalar(cos(a)).addScaledVector(b, sin(a))
        return pin(d.clone().multiplyScalar(r).add(new T.Vector3(...path[i])).toArray(), c, 0.75 + 0.33 * d.y - 0.14 * d.x - 0.07 * d.z)
      })
      if (prev) sew(prev, row)
      prev = row
    }
  }
  // A line of running stitch on a narrow trim. Each dash is just two triangles.
  function hem(path, offset, c = THREAD) {
    const shift = p => p.map((x, i) => x + offset[i])
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = mixPoints(a, path[i], 0.68)
      panel([a, b, shift(b), shift(a)], c, 0.83, 1.15)
    }
  }
  // Cross-stitches along a seam path: crisp hand-sewn 'X' marks in the merged fabric mesh.
  function xstitch(path, sideVec, c = THREAD, thick = 0.012) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = mixPoints(a, path[i], 0.56)
      const seg = b.map((v, j) => v - a[j]),
        len = Math.hypot(...seg) || 1
      const t = seg.map(v => (v / len) * thick)
      for (const sg of [-1, 1]) {
        const p0 = addScaled(a, sideVec, sg),
          p1 = addScaled(b, sideVec, -sg)
        panel([p0, p1, addScaled(p1, t, 1), addScaled(p0, t, 1)], c, 0.86, 1.16)
      }
    }
  }
  // Two-tone vertically shaded faceted orb (warm glowing underside into soft upper tint).
  function orb([x, y, z], rx, ry, rz, cBot, cTop, n = 12) {
    const lo = new T.Color(cBot),
      hi = new T.Color(cTop)
    let prev
    for (const [dy, r, t, k] of [
      [-1, 0, 0, 1.08],
      [-0.62, 0.8, 0.18, 1.05],
      [0, 1, 0.48, 0.96],
      [0.62, 0.8, 0.82, 0.84],
      [1, 0, 1, 0.74],
    ]) {
      const col = lo.clone().lerp(hi, t)
      const row = r
        ? times(n, i => {
            const a = (tau * i) / n
            return pin([x + rx * cos(a) * r, y + ry * dy, z + rz * sin(a) * r], col, k + 0.09 * sin(a * 3 + dy * 4) - 0.08 * cos(a))
          })
        : Array(n).fill(pin([x, y + ry * dy, z], col, k))
      if (prev) sew(prev, row)
      prev = row
    }
  }
  // Plump faceted plush star (facing -z at yaw=0) for pillows, badges and celestial canopy charms.
  function star([x, y, z], r, thick, c, yaw = 0, pts = 5) {
    const cy = cos(yaw),
      sy = sin(yaw),
      m = pts * 2
    const pt = (u, v, w) => [x + u * cy - w * sy, y + v, z - u * sy - w * cy]
    const rim = times(m, i => {
      const a = PI / 2 + (i * tau) / m,
        rad = i % 2 ? r * 0.46 : r
      return pin(pt(cos(a) * rad, sin(a) * rad, 0), c, i % 2 ? 0.76 : 0.98)
    })
    const front = Array(m).fill(pin(pt(0, 0, thick), c, 1.18))
    const back = Array(m).fill(pin(pt(0, 0, -thick), c, 0.68))
    sew(rim, front)
    sew(back, rim)
  }
  function bead([x, y, z], rx, ry, rz, c, n = 8) {
    let prev
    for (const [dy, r, k] of [[-1, 0, 0.25], [-0.61, 0.8, 0.45], [0, 1, 0.76], [0.64, 0.79, 1], [1, 0, 1.3]]) {
      const row = r
        ? times(n, i => {
            const a = (tau * i) / n
            return pin([x + rx * cos(a) * r, y + ry * dy, z + rz * sin(a) * r], c, k - 0.13 * cos(a) + 0.11 * sin(3 * a))
          })
        : Array(n).fill(pin([x, y + ry * dy, z], c, k))
      if (prev) sew(prev, row)
      prev = row
    }
  }
  function oval(x, y, z, rx, rz, c, edge, n = 16) {
    const core = Array(n).fill(pin([x, y, z], c))
    sew(
      core,
      times(n, i => pin([x + rx * cos((tau * i) / n), y, z + rz * sin((tau * i) / n)], edge)),
    )
  }
  function finish() {
    // Under the park's lamps the pale floor and the cloud ceiling keep their shapes only in a deeper tone.
    for (let i = 0; i < xyz.length; i += 3) {
      const y = xyz[i + 1],
        k = y < 12.2 ? 0.66 : y > 16.2 ? 0.7 : y > 14.5 ? 0.86 : 1
      if (k < 1) for (let j = 0; j < 3; j++) rgb[i + j] *= k
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    geo.setIndex(indices)
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
    m.name = 'Cloud Room · stitched quilts and nightlights'
    add('cloud2', m)
  }
  return {pin, sew, cord, hem, xstitch, panel, bead, orb, star, oval, finish}
}
