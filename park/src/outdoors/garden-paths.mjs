// The park's own paving, laid where people go: flags in three warm tones between violet kerb stones, with low lamps.
// Every path is 2.4 m clear and flush; where one meets another its kerb stops, so a chair or a pushchair rolls through.
import {mix} from '../core/prop-kit.mjs'
import {randomAt2} from '../core/random.mjs'
import {addStillModel} from '../core/place-model.mjs'

const HALF = 1.2
// [x, y, z] along each way. Heights ramp no steeper than 1 in 20.
const WAYS = {
  // from the green walk's zebra, through the empty bay G08
  lot: [[-35.5, 0.012, -29], [-35.5, 0.03, -31], [-35.5, 0.03, -36.5], [-35.5, 0.02, -39.5], [-35.6, 0.02, -42.6]],
  // to the pavilion's walk
  spiral: [[-35.6, 0.02, -42.6], [-38.5, 0.02, -42], [-42.5, 0.02, -41], [-46, 0.02, -40.6], [-50.5, 0.022, -40.6]],
  // to the walk round the lake
  lake: [[-35.6, 0.02, -42.6], [-30, 0.02, -44], [-24, 0.03, -44.8], [-20, 0.08, -45.4], [-17.1, 0.14, -45.6]],
  // from the ferry landing along the water's edge to the pier
  beach: [[38, 0.05, -30.7], [41, 0.08, -30.6], [46, 0.08, -30.4], [50, 0.08, -30.6], [53, 0.1, -31], [54.6, 0.12, -31.7]],
}
const near = (pts, x, z) => {
  let best = 1e9
  for (let i = 1; i < pts.length; i++) {
    const [ax, , az] = pts[i - 1],
      [bx, , bz] = pts[i],
      dx = bx - ax,
      dz = bz - az,
      t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t))
  }
  return best
}
/** True where a kerb stone would stand on another way. */
export const onWay = (x, z, except, m = HALF + 0.1) => Object.entries(WAYS).some(([k, p]) => k !== except && near(p, x, z) < m)

function lay(b, name, pts, {lamps = true} = {}) {
  // even points along the run
  const L = [pts[0]]
  for (let i = 1; i < pts.length; i++) {
    const [a, c] = [pts[i - 1], pts[i]],
      n = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / 1.3))
    for (let k = 1; k <= n; k++) L.push(a.map((v, j) => v + ((c[j] - v) * k) / n))
  }
  const N = L.map((p, i) => {
    const a = L[Math.max(0, i - 1)],
      c = L[Math.min(L.length - 1, i + 1)],
      dx = c[0] - a[0],
      dz = c[2] - a[2],
      l = Math.hypot(dx, dz) || 1
    return [-dz / l, dx / l]
  })
  let run = 2,
    side = 1
  for (let i = 0; i + 1 < L.length; i++) {
    const p = L[i],
      q = L[i + 1],
      [nx, nz] = N[i],
      [mx, mz] = N[i + 1],
      at = (s, o, up = 0) => (s ? [q[0] + mx * o, q[1] + up, q[2] + mz * o] : [p[0] + nx * o, p[1] + up, p[2] + nz * o])
    const cut = [-HALF, -0.4 + (i % 2 ? 0.24 : -0.1), 0.42 + (i % 3 ? 0.12 : -0.2), HALF]
    for (let j = 0; j < 3; j++) {
      const c = mix(['#e2a987', '#c98f86', '#eec09a', '#b98a9a'][Math.floor(randomAt2(i, j) * 4)], '#fff1dc', randomAt2(j, i) * 0.2),
        e = 0.03
      b.tri(at(0, cut[j] + e), at(1, cut[j + 1] - e), at(0, cut[j + 1] - e), {c})
      b.tri(at(0, cut[j] + e), at(1, cut[j] + e), at(1, cut[j + 1] - e), {c})
    }
    b.tri(at(0, -HALF, -0.008), at(1, HALF, -0.008), at(0, HALF, -0.008), {c: '#8d6072'})
    b.tri(at(0, -HALF, -0.008), at(1, -HALF, -0.008), at(1, HALF, -0.008), {c: '#8d6072'})
    for (const s of [-1, 1]) {
      const u = at(0, s * (HALF + 0.11)),
        v = at(1, s * (HALF + 0.11)),
        x = (u[0] + v[0]) / 2,
        z = (u[2] + v[2]) / 2,
        l = Math.hypot(v[0] - u[0], v[2] - u[2])
      if (onWay(x, z, name) || (name === 'lot' && z > -37)) continue
      b.box(0.2, 0.14, l * 0.96, x, (p[1] + q[1]) / 2 - 0.035, z, {
        c: i % 2 ? '#6a5490' : '#856cab',
        ry: Math.atan2(v[0] - u[0], -(v[2] - u[2])),
      })
    }
    run += Math.hypot(q[0] - p[0], q[2] - p[2])
    if (lamps && run > 6) {
      const x = p[0] + nx * side * (HALF + 0.42),
        z = p[2] + nz * side * (HALF + 0.42)
      if (!onWay(x, z, name, HALF + 0.35) && !(name === 'lot' && z > -38)) {
        run = 0
        side = -side
        b.cyl(0.07, 0.56, x, p[1] + 0.26, z, {n: 6, c: '#1a7f86'})
        b.cyl(0.13, 0.07, x, p[1] + 0.62, z, {n: 6, c: '#f0bd55'})
        b.cyl(0.085, 0.12, x, p[1] + 0.53, z, {n: 6, c: '#ffe7ae', glow: true})
      }
    }
  }
}

export function buildGardenPaths() {
  addStillModel(
    'Park paths',
    'Site',
    b => {
      for (const [name, pts] of Object.entries(WAYS)) lay(b, name, pts)
    },
    true,
  )
}
