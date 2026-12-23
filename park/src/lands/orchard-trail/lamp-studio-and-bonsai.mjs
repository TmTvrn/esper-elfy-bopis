// The Pulse Garden lamp studio alcove and the Stillgrove bonsai in the west and south-west of High Orchard (product sheets #117,
// #119, #120). Daytime pieces are in group 'garden2', night lights in 'night2'.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {tau} from '../../core/math.mjs'
import {orientation} from '../../core/orientation.mjs'
import {lightPoolMaterial} from '../../core/light-pool.mjs'

const FY = 12.08 // Attic floor finish

const STONE = ['#e6d8bb', '#d6c39f', '#c8b189', '#ddcba8'],
  BRASS = '#d9a93c',
  AMBER = '#ffb845'
const NAVY = '#162447',
  NAVY2 = '#1f2f58',
  CORAL = '#ff5a45',
  TURQ = '#6fe3e6'
const MOSS = ['#8fb23a', '#6f9a2f', '#a5c443', '#7fa53a']
const add = (name, m) => ctx.groups[name].add(m)
const blk = (x, y0, z, w, h, d, c, ry = 0) => ctx.put('box', x, y0 + h / 2, z, w, h, d, c, 0, ry, 0)

// Orientation from two plan-space directions (local X, local Y); the third axis follows the right-hand rule.

// Soft additive pool of coloured light; rotY turns a flat disc to face a wall (0 = floor when up is set).

const disc = new T.CircleGeometry(1, 24)

function pool(x, y, z, r, rgb, wallY) {
  // wallY undefined: lies on the floor; otherwise a wall disc turned by wallY about the up axis
  const m = new T.Mesh(disc, lightPoolMaterial(rgb))
  m.position.copy(V(x, y, z))
  m.scale.setScalar(r)
  if (wallY === undefined) m.rotation.x = -Math.PI / 2
  else m.rotation.y = wallY
  add('night2', m)
}

function spot(from, to, power, angle, range, color = '#ffc98a') {
  const s = new T.SpotLight(color, power, range, angle, 0.6, 2)
  s.position.copy(V(...from))
  s.target.position.copy(V(...to))
  add('night2', s)
  add('night2', s.target)
}

function cone(from, to, r, op, color) {
  // faint visible light cone (Night only)
  const A = V(...from),
    B = V(...to),
    d = A.clone().sub(B)
  const m = new T.Mesh(
    new T.CylinderGeometry(0.05, r, d.length(), 16, 1, true),
    new T.MeshBasicMaterial({color, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide}),
  )
  m.position.copy(A.clone().add(B).multiplyScalar(0.5))
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())
  add('night2', m)
}

// Brass downlight can: physical brass housing in garden2 (visible day and night), lit lens/cone/spot in night2.
function can(x, y, z, tx, ty, tz, power, r, color = '#ffd9a0', op = 0.07) {
  const {put, group} = ctx
  group('garden2')
  put('post', x, y, z, 0.072, 0.14, 0.072, BRASS)
  put('post', x, y - 0.068, z, 0.064, 0.016, 0.064, '#2a2218')
  put('post', x, y + 0.078, z, 0.042, 0.022, 0.042, '#8a6828')
  group('night2')
  put('seed', x, y - 0.072, z, 0.052, 0.024, 0.052, '#fff1c4', 0, 0, 0, true)
  cone([x, y - 0.075, z], [tx, ty, tz], r, op, color)
  spot([x, y - 0.075, z], [tx, ty, tz], power, 0.46, 9, color)
  group('garden2')
}

// A ribbon loop (teardrop band) from a collar point c0 along direction d, in the plane spanned by d and p. Wide face along the plane normal.
function loopRibbon(c0, d, p, L, W, width, col, drops = true, n = 22) {
  const {put} = ctx
  const D = V(...d).normalize(),
    P = V(...p)
  P.sub(D.clone().multiplyScalar(P.dot(D))).normalize()
  const pts = []
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * tau,
      x = (L * (1 - cos(f))) / 2,
      y = (W / 2) * sin(f) * sin(f / 2)
    pts.push(V(...c0).add(D.clone().multiplyScalar(x)).add(P.clone().multiplyScalar(y)))
  }
  const N = new T.Vector3().crossVectors(D, P).normalize()
  for (let i = 0; i < n; i++) {
    const a = pts[i],
      b = pts[i + 1],
      t = b.clone().sub(a),
      len = t.length()
    t.normalize()
    const m = a.clone().add(b).multiplyScalar(0.5)
    const Z = N.clone(),
      Y = new T.Vector3().crossVectors(Z, t).normalize()
    const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(t, Y, Z))
    put('box', m.x, m.y, -m.z, len * 1.25, 0.022, width, i % 2 ? col[0] : col[1], q)
    if (drops && i % 2 === 1 && i > 1 && i < n - 1) {
      const inward = V(...c0).add(D.clone().multiplyScalar(L * 0.5)).sub(m).normalize().multiplyScalar(0.015)
      put('seed', m.x + inward.x, m.y + inward.y + (i % 4 === 1 ? 0.0 : 0), -(m.z + inward.z), 0.026, 0.026, 0.026, AMBER, 0, 0, 0, true)
    }
  }
}

export function buildLampStudioAndBonsai() {
  const {put, box, beam, tube, sign, group} = ctx
  const Y = FY
  group('garden2')

  // =====================================================================================
  // 117 PULSE GARDEN: LAMP STUDIO ALCOVE  (A4 west side, x 26.5–28.6, z 43.0–47.0; the lamp stands at 27.85, 45.0 and faces east)
  // =====================================================================================
  {
    const lx = 27.85,
      lz = 45.0,
      y0 = Y + 0.42
    // Alcove: a midnight-navy lacquer back panel (the photo's dark table and sky), flanked by two stone piers and capped by a stone lintel.
    box(26.62, Y + 1.51, lz, 0.2, 3.02, 3.9, NAVY)
    for (let k = 0; k < 5; k++) box(26.74, Y + 0.62 + k * 0.58, lz, 0.04, 0.03, 3.7, '#c9a24a') // thin brass rails across the lacquer
    for (const s of [-1, 1]) {
      const pz = lz + s * 1.95
      blk(27.5, Y, pz, 1.88, 3.0, 0.28, '#a89678') // recessed mortar core closes all course gaps
      for (let c = 0; c < 6; c++) {
        // stone piers, alternating courses meeting lintel cleanly
        blk(27.5 + (c % 2) * 0.04, Y + c * 0.5, pz, 2.0 - (c % 2) * 0.1, 0.492, 0.34, STONE[(c + (s > 0)) % 4])
      }
      blk(27.54, Y + 2.94, pz, 2.06, 0.06, 0.38, STONE[0]) // stone corbel capital seating the lintel
    }
    blk(27.55, Y + 3.0, lz, 2.1, 0.26, 4.3, STONE[1])
    box(27.55, Y + 3.28, lz, 2.16, 0.05, 4.34, BRASS) // lintel and brass cap
    box(28.606, Y + 3.13, lz, 0.014, 0.24, 2.34, BRASS)
    sign('Lamp studio', 28.618, Y + 3.13, lz, 2.28, 0.22, NAVY, Math.PI / 2, '#ff9a86') // east face of the lintel
    box(26.508, Y + 2.2, lz, 0.024, 0.36, 1.98, BRASS)
    box(26.494, Y + 2.2, lz, 0.016, 0.31, 1.92, NAVY) // flush west plaque on back panel
    sign('Lamp studio', 26.484, Y + 2.2, lz, 1.88, 0.28, NAVY, -Math.PI / 2, '#ff9a86') // west face, readable from the Attic plaza
    // star-points in the lacquer (lit): a quiet sky behind the lamp
    for (let k = 0; k < 16; k++)
      put(
        'seed',
        26.738,
        Y + 0.5 + randomAt(k + 2) * 2.3,
        lz - 1.4 + randomAt(k + 9) * 2.8,
        0.022,
        0.022,
        0.022,
        k % 3 ? '#9fe9ee' : '#ffc4b4',
        0,
        0,
        0,
        true,
      )
    // Low navy lacquer table with recessed toe-kick and non-z-fighting brass edge lip.
    blk(lx, Y, lz, 1.62, 0.06, 2.52, '#0e1730')
    blk(lx, Y + 0.06, lz, 1.7, 0.36, 2.6, NAVY2)
    box(lx, y0 - 0.028, lz, 1.74, 0.04, 2.64, BRASS) // top at y0-.008: crisp rim, zero table-top z-fighting
    // Base: grounded foot ring, low ribbed navy bell, supported coral silicone drum pad on its front lip and grounded blue striker.
    put('post', lx, y0 + 0.015, lz, 0.645, 0.03, 0.645, '#101b38')
    put('post', lx, y0 + 0.032, lz, 0.635, 0.012, 0.635, BRASS)
    put('flute', lx, y0 + 0.175, lz, 0.61, 0.29, 0.61, '#1d2b52')
    for (let k = 0; k < 18; k++) {
      const a = (k * tau) / 18
      beam([lx + cos(a) * 0.595, y0 + 0.025, lz + sin(a) * 0.595], [lx + cos(a) * 0.385, y0 + 0.31, lz + sin(a) * 0.385], 0.02, '#0f1a38')
    }
    put('post', lx, y0 + 0.33, lz, 0.37, 0.035, 0.37, '#2e7f95') // turquoise collar under the spine
    put('flute', lx + 0.42, y0 + 0.095, lz, 0.35, 0.19, 0.35, '#152142') // grounded drum-pad pedestal
    put('post', lx + 0.42, y0 + 0.205, lz, 0.36, 0.04, 0.36, '#1d2b52') // front lip
    put('post', lx + 0.42, y0 + 0.245, lz, 0.3, 0.04, 0.3, '#f0644e') // coral drum pad
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        if (Math.abs(i) + Math.abs(j) < 4) put('seed', lx + 0.42 + i * 0.09, y0 + 0.272, lz + j * 0.09, 0.02, 0.012, 0.02, '#ff8a74')
    put('post', lx + 0.7, y0 + 0.01, lz + 0.48, 0.045, 0.02, 0.045, '#101b38') // striker tail rest pad on table
    beam([lx + 0.55, y0 + 0.31, lz - 0.04], [lx + 0.7, y0 + 0.022, lz + 0.48], 0.022, '#4a7fb0')
    put('seed', lx + 0.55, y0 + 0.31, lz - 0.04, 0.05, 0.05, 0.05, '#4a7fb0')
    // Spine: translucent turquoise spring spine, hollow diamond heart in the middle (lit so it glows).
    const yb = y0 + 0.34
    beam([lx, yb, lz], [lx, yb + 0.46, lz], 0.075, TURQ, true)
    beam([lx, yb + 0.94, lz], [lx, yb + 1.3, lz], 0.075, TURQ, true)
    put('seed', lx, yb + 1.32, lz, 0.1, 0.14, 0.1, '#aef5f6', 0, 0, 0, true)
    for (let k = 0; k < 7; k++) {
      put('band', lx, yb + 0.04 + k * 0.065, lz, 0.11, 0.11, 0.11, '#e6ffff', Math.PI / 2, 0, 0, true)
    }
    for (let k = 0; k < 5; k++) {
      put('band', lx, yb + 0.96 + k * 0.065, lz, 0.11, 0.11, 0.11, '#e6ffff', Math.PI / 2, 0, 0, true)
    }
    tube(
      [
        [lx, yb + 0.44, lz],
        [lx, yb + 0.5, lz + 0.03],
        [lx, yb + 0.7, lz + 0.2],
        [lx, yb + 0.9, lz + 0.03],
        [lx, yb + 0.96, lz],
        [lx, yb + 0.9, lz - 0.03],
        [lx, yb + 0.7, lz - 0.2],
        [lx, yb + 0.5, lz - 0.03],
        [lx, yb + 0.44, lz],
      ],
      0.045,
      '#58d9dc',
      true,
      true,
    )
    // Nine pairs of beaded fibre tendrils, mirror-symmetric. Roots anchor directly on the spine or diamond-heart wall (no floating tips inside the heart).
    const ROOT = [0.065, 0.065, 0.068, 0.185, 0.16, 0.038, 0.065, 0.065, 0.065]
    const REACH = [0.62, 0.8, 0.95, 0.93, 0.98, 0.98, 0.84, 0.62, 0.36],
      LIFT = [0.1, 0.12, 0.14, 0.15, 0.2, 0.32, 0.46, 0.56, 0.64]
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1]) {
        const hs = yb + 0.28 + i * 0.125,
          u0 = ROOT[i]
        const at = t => {
          const u = u0 + REACH[i] * t
          return [lx, hs + 0.045 * sin(t * 5.2 + i) * Math.min(1, t * 3) + LIFT[i] * Math.pow(t, 2.3) - (i < 3 ? 0.05 * t : 0), lz + s * u]
        }
        const fibre = []
        for (let k = 0; k <= 8; k++) fibre.push(at(k / 8))
        tube(fibre, 0.0085, '#bfe6ea', false, true)
        put('seed', lx, hs, lz + s * u0, 0.022, 0.022, 0.022, '#7ceef0', 0, 0, 0, true) // anchored root socket bead
        const band = i >= 3 && i <= 5
        // Space the beads by arm length so the short upper rows keep a visible gap.
        const count = Math.round(4 + REACH[i] * 4)
        for (let k = 0; k < count; k++) {
          const t = 0.16 + (k / count) * 0.84,
            p = at(t),
            sz = 0.012 + 0.031 * Math.pow(t, 1.7)
          if (k % 3 === 0) put('seed', ...p, sz * 1.35, sz * 1.35, sz * 1.35, '#e8c9cc', 0, 0, 0, true)
          else if (band && t < 0.86) put('seed', ...p, sz * 1.15, sz * 1.15, sz * 1.15, CORAL, 0, 0, 0, true)
          else put('seed', ...p, sz * 0.8, sz * 0.8, sz * 0.8, '#f08674', 0, 0, 0, true)
        }
        const e = at(1)
        put('seed', ...e, 0.058, 0.058, 0.058, '#ffdccf', 0, 0, 0, true)
      }
    box(lx + 0.856, Y + 0.215, lz, 0.016, 0.27, 1.36, BRASS)
    box(lx + 0.866, Y + 0.215, lz, 0.014, 0.23, 1.3, NAVY)
    sign('Pulse Garden', lx + 0.876, Y + 0.215, lz, 1.28, 0.21, NAVY, Math.PI / 2, '#ffd9c9')
    // Flush brass downlight flange on lintel underside + Night coral glow contained strictly inside table, aisle floor and lacquer panel.
    put('post', 28.1, Y + 2.988, lz, 0.095, 0.024, 0.095, BRASS)
    can(28.1, Y + 2.91, lz, lx, y0 + 0.9, lz, 24, 0.72, '#bff6f8', 0.065)
    group('night2')
    pool(lx, y0 + 0.012, lz, 0.78, '255,110,80')
    pool(lx + 1.05, Y + 0.012, lz, 1.15, '255,100,70')
    pool(26.726, Y + 1.7, lz, 1.15, '255,110,90', Math.PI / 2)
    const pl = new T.PointLight('#ff6a52', 4.2, 4.0, 2)
    pl.position.copy(V(lx + 0.55, y0 + 1.0, lz))
    add('night2', pl)
    group('garden2')
  }

  // =====================================================================================
  // HALO STACK (Color mobile; placement-schedule A4-LAMP-ALCOVE, clearspace-grove): an optical puzzle. Only a pending text brief exists (no reviewed art).
  //   Built from the brief: a curved copper rail carrying three broad pale rings (powder blue, lilac, sea glass) whose offset centres leave one
  //   rounded-triangle gap, on a cream enamel base with a knurled hand wheel. Stands beside the alcove (x 27.2–28.9, z 47.75–48.85), facing east.
  // =====================================================================================
  {
    const hx = 28.05,
      hz = 48.3,
      hy = Y + 0.55,
      COPPER = '#c27a4a'
    blk(hx, Y, hz, 1.1, 0.55, 1.2, '#f3e8cf')
    box(hx, Y + 0.56, hz, 1.16, 0.03, 1.26, COPPER)
    blk(hx, hy, hz, 0.9, 0.1, 1.0, '#fbf3df')
    // knurled hand wheel on the east edge, linked continuously by a copper axle and bearing boss to the eccentric cam housing
    box(hx + 0.3, hy + 0.18, hz, 0.24, 0.2, 0.3, '#d7c9a6')
    put('post', hx + 0.46, hy + 0.14, hz, 0.055, 0.05, 0.055, COPPER, 0, 0, Math.PI / 2)
    beam([hx + 0.36, hy + 0.14, hz], [hx + 0.61, hy + 0.14, hz], 0.032, COPPER)
    put('post', hx + 0.58, hy + 0.14, hz, 0.15, 0.065, 0.15, '#e8dcc0', 0, 0, Math.PI / 2)
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12
      put('box', hx + 0.58, hy + 0.14 + cos(a) * 0.15, hz + sin(a) * 0.15, 0.065, 0.028, 0.028, COPPER, a)
    }
    // copper arch (curved rail) seated squarely in two copper sockets on the upper plinth; carries the rings below it on fine wires
    for (const s of [-1, 1]) put('post', hx, hy + 0.115, hz + s * 0.46, 0.048, 0.035, 0.048, COPPER)
    const arch = []
    for (let k = 0; k <= 16; k++) {
      const a = (Math.PI * k) / 16
      arch.push([hx, hy + 0.1 + sin(a) * 1.18, hz + cos(a) * 0.46])
    }
    tube(arch, 0.022, COPPER, false, true)
    // three overlapping broad rings in parallel planes (offset centres leave one empty rounded-triangle opening)
    const ring = (cz, cy, R, col, dx) => {
      const n = 28
      for (let k = 0; k < n; k++) {
        const a0 = (k * tau) / n,
          a1 = ((k + 1) * tau) / n,
          pa = [hx + dx, cy + sin(a0) * R, cz + cos(a0) * R],
          pb = [hx + dx, cy + sin(a1) * R, cz + cos(a1) * R]
        const t = [0, pb[1] - pa[1], pb[2] - pa[2]],
          len = Math.hypot(t[1], t[2]),
          rad = [0, sin(a0 + Math.PI / n), cos(a0 + Math.PI / n)]
        ctx.put('box', hx + dx, (pa[1] + pb[1]) / 2, (pa[2] + pb[2]) / 2, len * 1.2, 0.02, 0.15, col, orientation(t, rad), 0, 0, true)
      }
    }
    const cy = hy + 0.74,
      R = 0.3
    ring(hz - 0.17, cy + 0.09, R, '#a7cdf2', -0.09)
    ring(hz + 0.17, cy + 0.09, R, '#c4a9e6', 0)
    ring(hz, cy - 0.14, R, '#a8e0cc', 0.09)
    for (const [z, y, dx] of [[hz - 0.17, cy + 0.09 + R, -0.09], [hz + 0.17, cy + 0.09 + R, 0], [hz, cy - 0.14 + R, 0.09]]) {
      const ay = hy + 0.1 + 1.18 * Math.sqrt(Math.max(0.02, 1 - Math.pow((z - hz) / 0.46, 2)))
      put('seed', hx, ay, z, 0.024, 0.024, 0.024, COPPER) // copper suspension eyelet on arch
      beam([hx, ay, z], [hx + dx, y, z], 0.004, '#e6d8c0')
    }
    box(hx + 0.558, Y + 0.28, hz, 0.016, 0.24, 1.06, COPPER)
    box(hx + 0.568, Y + 0.28, hz, 0.016, 0.2, 1.0, '#f3e8cf')
    sign('Halo Stack', hx + 0.578, Y + 0.28, hz, 0.96, 0.18, '#f3e8cf', Math.PI / 2, '#6a3c1f')
    group('night2')
    pool(hx + 1.15, Y + 0.012, hz - 0.3, 0.52, '150,190,255')
    pool(hx + 1.35, Y + 0.012, hz + 0.12, 0.52, '190,150,240')
    pool(hx + 1.18, Y + 0.012, hz + 0.5, 0.46, '140,230,200')
    spot([hx, Y + 3.4, hz], [hx, cy, hz], 20, 0.42, 8, '#fff2dc')
    group('garden2')
  }

  // =====================================================================================
  // SOUND VASE (Products 148, placeholder "Hum Pot"): a new garden product around the fluted blue pot and the red clay platform of the 148 art.
  //   Per the verdict the protruding elements are gone (no handles, no stems or ribbon loops: three flush sockets in a cream cap) and the wordmark is
  //   left to a refined placeholder sign. Small display east of the bonsai: platform x 29.85–31.15, z 38.6–39.6.
  // =====================================================================================
  {
    const vx = 32.7,
      vz = 38.5,
      vy = Y + 0.16 // east end of the camp row (was beside the bonsai, overlapping the Fuzzwick pantry table)
    blk(vx, Y, vz, 1.3, 0.1, 1.0, '#9c4524')
    blk(vx, Y + 0.1, vz, 1.2, 0.06, 0.9, '#b4502a')
    for (let k = 0; k < 26; k++)
      put(
        'seed',
        vx - 0.5 + randomAt(k) * 1.0,
        vy + 0.005,
        vz - 0.35 + randomAt(k + 40) * 0.7,
        0.05 + 0.03 * randomAt(k + 9),
        0.012,
        0.04,
        k % 2 ? '#c86238' : '#a24a28',
      ) // fired-clay grain
    put('post', vx, vy + 0.04, vz, 0.24, 0.08, 0.24, '#1f3fb0') // broad rounded foot
    put('round', vx, vy + 0.34, vz, 0.33, 0.3, 0.33, '#2848c4') // belly
    put('post', vx, vy + 0.66, vz, 0.22, 0.2, 0.22, '#2848c4') // shoulder, no handles
    for (let k = 0; k < 14; k++) {
      // wavy vertical flutes
      const a = (k * tau) / 14,
        pts = []
      for (let j = 0; j <= 8; j++) {
        const t = j / 8,
          yy = 0.1 + t * 0.5,
          r = Math.max(0.215, 0.33 * Math.sqrt(Math.max(0, 1 - Math.pow((yy - 0.34) / 0.3, 2))) + 0.012),
          w = a + 0.16 * sin(t * 7 + k)
        pts.push([vx + cos(w) * r, vy + yy, vz + sin(w) * r])
      }
      tube(pts, 0.026, k % 2 ? '#4a6af0' : '#1d38a6', false, true)
    }
    put('post', vx, vy + 0.78, vz, 0.25, 0.04, 0.25, '#efe4cc') // cream cap
    for (const a of [0, tau / 3, (2 * tau) / 3])
      put('post', vx + cos(a + 0.5) * 0.12, vy + 0.805, vz + sin(a + 0.5) * 0.12, 0.045, 0.012, 0.045, '#2a2230') // three flush sockets
    put('post', vx + 0.12 * cos(0.5 + (tau / 3) * 2), vy + 0.81, vz + 0.12 * sin(0.5 + (tau / 3) * 2), 0.05, 0.012, 0.05, '#b8892c') // brass collar on the front socket
    // Grounded brass stanchion sign board seated on the lower clay step, clear of the pot belly.
    for (const s of [-1, 1]) {
      beam([vx + s * 0.32, Y + 0.1, vz + 0.45], [vx + s * 0.32, Y + 0.26, vz + 0.45], 0.018, BRASS)
      put('post', vx + s * 0.32, Y + 0.112, vz + 0.45, 0.038, 0.024, 0.038, BRASS)
    }
    box(vx, Y + 0.38, vz + 0.465, 0.88, 0.28, 0.032, '#14392c')
    box(vx, Y + 0.38, vz + 0.446, 0.92, 0.32, 0.018, BRASS)
    sign('Hum Pot', vx, Y + 0.445, vz + 0.485, 0.8, 0.165, '#14392c', Math.PI, '#f2ead2')
    sign('Sound vase', vx, Y + 0.305, vz + 0.485, 0.8, 0.09, '#14392c', Math.PI, '#e7b830')
    group('night2')
    pool(vx, vy + 0.012, vz, 0.42, '255,150,90')
    spot([vx, Y + 3.3, vz], [vx, vy + 0.5, vz], 18, 0.36, 7, '#ffe6c8')
    group('garden2')
  }

  // =====================================================================================
  // 119 LANTERN TERRACE + 120 TURNING TREE: STILLGROVE BONSAI  (A4 south-west corner; plinth x 26.5–29.1, z 36.0–38.0; tray centre 27.8, 37.0)
  //   119 provides the base (green glazed tray, crescent stone wall under four lamps, loose end block, stone well, moss, ribbon sprout, root handle).
  //   120 provides the larger plant: the three-bough tree in a clay planter seated in the well, brass swivel collars, amber-beaded ribbon loops.
  // =====================================================================================
  {
    const Tx = 27.8,
      Tz = 37.0,
      py = Y + 0.5
    blk(Tx, Y, Tz, 2.6, 0.5, 2.0, STONE[2])
    blk(Tx, Y + 0.5, Tz, 2.7, 0.06, 2.1, STONE[0])
    for (const s of [-1, 1]) box(Tx + s * 1.0, Y + 0.25, Tz + 1.01, 0.02, 0.48, 0.02, '#a89268') // flanking stone pilasters (clear of front plaque)
    // Four grounded pine-green & brass ceramic bonsai tray feet seated flush on the plinth cap (4.5 cm shadow reveal under the tray).
    const capTop = py + 0.06
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        put('post', Tx + sx * 0.78, capTop + 0.012, Tz + sz * 0.54, 0.15, 0.024, 0.11, BRASS)
        put('flute', Tx + sx * 0.78, capTop + 0.042, Tz + sz * 0.54, 0.14, 0.048, 0.105, '#174535', Math.PI)
      }
    const ty = capTop + 0.045 // tray base y, seated cleanly onto feet
    // Glazed oval tray: pine green with one brass stripe and a rolled rim standing proud of the dark soil.
    put('post', Tx, ty + 0.2, Tz, 1.2, 0.4, 0.95, '#1f5a45')
    put('post', Tx, ty + 0.19, Tz, 1.215, 0.035, 0.965, BRASS)
    const rim = []
    for (let k = 0; k <= 28; k++) {
      const a = (k * tau) / 28
      rim.push([Tx + cos(a) * 1.2, ty + 0.42, Tz + sin(a) * 0.95])
    }
    tube(rim, 0.048, '#2b7a5c', false, true)
    put('post', Tx, ty + 0.425, Tz, 1.17, 0.07, 0.89, '#3a2c20') // soil top cleanly meets top = ty+.46
    const top = ty + 0.46
    // Moss cushions: nestled inside the glazed tray rim and around the outside of the stone well (zero clipping).
    for (const [x, z, s, h] of [
      [-0.66, 0.34, 0.24, 0.16],
      [-0.52, 0.12, 0.2, 0.14],
      [-0.46, -0.16, 0.19, 0.13],
      [0.85, 0.1, 0.19, 0.13],
      [0.78, 0.38, 0.15, 0.11],
      [-0.34, 0.62, 0.18, 0.11],
      [-0.24, -0.28, 0.16, 0.1],
    ])
      put('round', Tx + x, top + h * 0.32, Tz + z, s, h, s * 0.85, MOSS[Math.floor(randomAt(x * 7 + z * 3) * 3.99)])
    // Crescent retaining wall (rear half), elliptical stone arc staying strictly inside the oval tray rim; four collared lamps tucked under capstones.
    const wallC = [Tx - 0.04, Tz - 0.04],
      WRx = 0.76,
      WRz = 0.66
    const tang = a => Math.atan2(cos(a), -sin(a))
    const tangE = (a, rx, rz) => Math.atan2(rz * cos(a), -rx * sin(a))
    for (let c = 0; c < 4; c++) {
      const n = 6 + (c % 2),
        a0 = 3.56 + (c % 2) * 0.07,
        span = 2.18,
        rx = WRx - 0.008 * c,
        rz = WRz - 0.008 * c
      for (let k = 0; k < n; k++) {
        const a = a0 + (span * (k + 0.5)) / n
        put(
          'box',
          wallC[0] + cos(a) * rx,
          top + 0.062 + c * 0.128,
          wallC[1] + sin(a) * rz,
          0.31,
          0.124,
          0.2,
          STONE[(c + k) % 4],
          0,
          tangE(a, rx, rz) + 0.025 * (randomAt(k + c * 9) - 0.5),
          0,
        )
      }
    }
    const bulbs = []
    for (let k = 0; k < 4; k++) {
      const a = 3.56 + (2.18 * (k + 0.5)) / 4,
        rx = WRx - 0.012,
        rz = WRz - 0.012
      const cx = wallC[0] + cos(a) * rx,
        cz = wallC[1] + sin(a) * rz
      let nx = cos(a) / rx,
        nz = sin(a) / rz
      const nm = Math.hypot(nx, nz)
      nx /= nm
      nz /= nm
      put('box', cx, top + 0.565, cz, 0.44, 0.095, 0.27, STONE[(k + 1) % 4], 0, tangE(a, rx, rz) + 0.015, 0) // capstone strictly inside tray rim
      const bx = cx - nx * 0.105,
        bz = cz - nz * 0.105
      put('post', bx, top + 0.512, bz, 0.046, 0.024, 0.046, '#5a4326') // anchored bronze under-capstone lamp socket
      put('seed', bx, top + 0.49, bz, 0.034, 0.026, 0.034, '#ffe2a0', 0, 0, 0, true)
      bulbs.push([cx - nx * 0.115, cz - nz * 0.115, nx, nz]) // exact inner-wall pool anchor
    }
    for (let k = 0; k < 7; k++) {
      const a = 3.5 + (2.3 * (k + 0.5)) / 7
      put(
        'box',
        wallC[0] + cos(a) * 0.58,
        top + 0.048,
        wallC[1] + sin(a) * 0.5,
        0.27,
        0.096,
        0.18,
        STONE[(k + 2) % 4],
        0,
        tangE(a, 0.58, 0.5),
        0,
      )
    } // low stepped arc
    // Loose end section beside its matching mortise (strictly inside the east tray rim and clear of the well).
    for (let k = 0; k < 3; k++)
      put('box', Tx + 0.86, top + 0.064 + k * 0.128, Tz - 0.22, 0.26, 0.124, 0.2, STONE[(k + 1) % 4], 0, 0.5 + 0.04 * k, 0)
    blk(Tx + 0.68, top, Tz - 0.46, 0.32, 0.088, 0.24, STONE[2], 0.5) // the notch it seats in
    // Stone well (the planter seat), grounded on the soil with a front triangular locating stone.
    const Wx = Tx + 0.18,
      Wz = Tz + 0.2
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12
      put('box', Wx + cos(a) * 0.42, top + 0.085, Wz + sin(a) * 0.42, 0.27, 0.17, 0.15, STONE[k % 4], 0, tang(a), 0)
    }
    put('post', Wx, top + 0.02, Wz, 0.34, 0.04, 0.34, '#9b8a68')
    put('tri', Wx, top + 0.165, Wz + 0.43, 0.18, 0.095, 0.11, STONE[1], 0, Math.PI, 0)
    // Root handle (continuous root winding round the left rim into a closed loop, both ends grounded into soil and tucked inside plinth).
    tube(
      [
        [Tx - 0.76, top - 0.01, Tz + 0.42],
        [Tx - 0.94, top + 0.04, Tz + 0.28],
        [Tx - 1.2, top + 0.28, Tz + 0.12],
        [Tx - 1.3, top + 0.62, Tz - 0.1],
        [Tx - 1.12, top + 0.74, Tz - 0.38],
        [Tx - 0.96, top + 0.52, Tz - 0.4],
        [Tx - 1.06, top + 0.28, Tz - 0.2],
        [Tx - 0.92, top - 0.01, Tz + 0.06],
      ],
      0.032,
      '#6a4a2e',
      false,
      true,
    )
    tube(
      [[Tx - 0.76, top - 0.005, Tz + 0.42], [Tx - 0.54, top + 0.018, Tz + 0.64], [Tx - 0.22, top - 0.005, Tz + 0.68]],
      0.024,
      '#6a4a2e',
      false,
      true,
    )
    // Ribbon sprout (the 119 foliage): grounded stalk with three hollow ribbon loops cupping amber drops, clear below Bough 2.
    {
      const sx = Tx - 0.62,
        sz = Tz + 0.4,
        sy = top + 0.16
      tube([[sx, top - 0.01, sz], [sx + 0.01, sy + 0.09, sz], [sx, sy + 0.24, sz]], 0.022, '#9fd05a', false, true)
      for (const [d, pp] of [[[-0.55, 0.75, 0.1], [0, 0, 1]], [[0.55, 0.7, 0.2], [0, 0, 1]], [[0, 0.8, -0.6], [1, 0, 0]]])
        loopRibbon([sx, sy + 0.24, sz], d, pp, 0.31, 0.18, 0.065, ['#a9d96a', '#8fc65a'])
    }
    // ---- 120 Turning Tree: clay planter seated in the well; flared honey-wood root collar; twisted trunk; three collared boughs with ribbon loops ----
    {
      const px = Wx,
        pz = Wz,
        pb = top + 0.04
      put('flute', px, pb + 0.09, pz, 0.31, 0.18, 0.31, '#b5603a', Math.PI) // wider at the lip, grounded on well floor
      put('tri', px, pb + 0.09, pz + 0.285, 0.14, 0.09, 0.09, '#b5603a', 0, Math.PI, 0) // terracotta index lug clear inside well wall
      put('post', px, pb + 0.182, pz, 0.315, 0.034, 0.315, '#d77e4c') // terracotta rim lip
      put('post', px, pb + 0.194, pz, 0.272, 0.016, 0.272, '#34261d') // dark planter soil
      put('flute', px, pb + 0.235, pz, 0.185, 0.08, 0.185, '#8c562c') // flared nebari root collar seated on soil
      for (let k = 0; k < 6; k++) {
        const a = (k * tau) / 6 + 0.3
        tube(
          [
            [px, pb + 0.29, pz],
            [px + cos(a) * 0.11, pb + 0.22, pz + sin(a) * 0.11],
            [px + cos(a) * 0.235, pb + 0.195, pz + sin(a) * 0.235],
          ],
          0.032,
          '#a9703a',
          false,
          true,
        )
      }
      put('flute', px, pb + 0.31, pz, 0.145, 0.28, 0.145, '#9a6232')
      const tPts = [[0, 0.28, 0], [0.05, 0.5, 0.02], [-0.04, 0.78, 0], [0.06, 1.05, -0.02], [0.0, 1.28, 0]]
      const trunkAt = y => {
        for (let j = 0; j < tPts.length - 1; j++)
          if (y >= tPts[j][1] && y <= tPts[j + 1][1]) {
            const f = (y - tPts[j][1]) / (tPts[j + 1][1] - tPts[j][1])
            return [px + tPts[j][0] + f * (tPts[j + 1][0] - tPts[j][0]), pb + 0.17 + y, pz + tPts[j][2] + f * (tPts[j + 1][2] - tPts[j][2])]
          }
        return [px, pb + 0.17 + y, pz]
      }
      const trunk = tPts.map(p => [px + p[0], pb + 0.17 + p[1], pz + p[2]])
      tube(trunk, 0.065, '#7d4b27', false, true)
      for (let k = 0; k < 8; k++) {
        // engraved swivel tick marks hugging the curved trunk
        const y = 0.32 + k * 0.115,
          p0 = trunkAt(y),
          p1 = trunkAt(y + 0.065),
          ox = 0.022 * sin(k * 1.7)
        beam([p0[0] + ox, p0[1], p0[2] + 0.06], [p1[0] + ox + 0.012, p1[1], p1[2] + 0.06], 0.011, '#5a3418')
      }
      // Each hollow bough cradles one seed, echoing the split lanterns overhead; east bough stays clear of Fuzzwick camp aisle, west bough clears sprout.
      const boughs = [
        [0.68, [0.78, 0.55, 0.36], [0, 1, 0], 0.7],
        [0.95, [-0.38, 0.92, 0.08], [1, 0, 0], 0.58],
        [0.54, [-0.88, 0.32, 0.08], [0, 1, 0], 0.58],
      ]
      boughs.forEach(([h, d, pp, L], i) => {
        const c0 = trunkAt(h),
          dn = V(...d).normalize()
        const dv = [dn.x, dn.y, -dn.z]
        const c1 = [c0[0] + dv[0] * 0.26, c0[1] + dv[1] * 0.26, c0[2] + dv[2] * 0.26]
        tube([c0, [c0[0] + dv[0] * 0.13, c0[1] + dv[1] * 0.13, c0[2] + dv[2] * 0.13], c1], 0.052, '#7d4b27', false, true)
        beam(
          [c1[0] - dv[0] * 0.06, c1[1] - dv[1] * 0.06, c1[2] - dv[2] * 0.06],
          [c1[0] + dv[0] * 0.06, c1[1] + dv[1] * 0.06, c1[2] + dv[2] * 0.06],
          0.075,
          BRASS,
        )
        beam(
          [c1[0] - dv[0] * 0.02, c1[1] - dv[1] * 0.02, c1[2] - dv[2] * 0.02],
          [c1[0] + dv[0] * 0.02, c1[1] + dv[1] * 0.02, c1[2] + dv[2] * 0.02],
          0.085,
          '#b88a2c',
        )
        const start = c1.map((v, j) => v + dv[j] * 0.05)
        loopRibbon(start, d, pp, L, L * 0.72, 0.21, ['#aed960', '#65a942'], false)
        const seed = start.map((v, j) => v + dv[j] * L * 0.64)
        beam(
          seed,
          start.map((v, j) => v + dv[j] * L),
          0.012,
          BRASS,
        )
        put('stone', ...seed, 0.075, 0.095, 0.075, AMBER, 0, i, 0, true)
      })
    }
    // Plaques on the plinth front (north face): framed cleanly below the stone cap overhang (Y+.04..Y+.48) with crisp rim separation.
    box(Tx, Y + 0.26, Tz + 1.012, 1.46, 0.44, 0.012, BRASS)
    box(Tx, Y + 0.26, Tz + 1.022, 1.38, 0.39, 0.016, '#17402e')
    sign('Stillgrove', Tx, Y + 0.33, Tz + 1.034, 1.28, 0.21, '#17402e', Math.PI, '#e8ca64')
    sign('Turning Tree', Tx, Y + 0.165, Tz + 1.034, 1.08, 0.135, '#17402e', Math.PI, '#e8ca64')
    // Ceiling-anchored hanging brass downlight under the solid A4 south soffit (z = 36.82 <= 37.0, lid2 bottom y = 18.30).
    put('post', Tx + 0.02, 18.285, Tz - 0.18, 0.085, 0.03, 0.085, BRASS)
    beam([Tx + 0.02, 18.31, Tz - 0.18], [Tx + 0.02, Y + 3.86, Tz - 0.18], 0.012, '#5a4a2a')
    can(Tx + 0.02, Y + 3.78, Tz - 0.18, Wx, top + 0.65, Wz, 26, 0.72, '#ffd9a0', 0.065)
    // Night: honey light pools hugging the curved stone wall and a warm pool contained strictly inside the glazed tray.
    group('night2')
    for (const [wx, wz, nx, nz] of bulbs) pool(wx, top + 0.32, wz, 0.2, '255,190,100', Math.atan2(-nx, nz))
    pool(Tx - 0.05, top + 0.012, Tz + 0.05, 0.82, '255,200,120')
    group('garden2')
  }
}
