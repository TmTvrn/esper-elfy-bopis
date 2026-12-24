// Sculpted planar low-poly geometry for the Orchard Trail stone giant: locked stone planes, tilted continuous strata,
// expressive stone profile, separate thick fingers cradling a bright alpine peak, and a monumental slab mane along the back.
import * as T from 'three'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {SAND, RIDGE} from '../../core/rock-geometry.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {ramp} from '../../core/colors.mjs'
import {addFlower, hangingVine, TRAIL_GREENS} from '../../props/small-plants.mjs'

const GOLD = '#e8ae48',
  BARK = '#7a5238'

// Local-space strata coordinate shared across the entire giant so every part reads as carved from one tilted bed.
const strataOf = p => (p[1] + 0.26 * p[0] - 0.14 * p[2]) / 0.34

// Outward-oriented triangle helper in Gem local coordinates (Gem mirrors z via V(), so verify normal against outward ref).
function outTri(g, a, b, c, ref, ink) {
  const ax = a[0], ay = a[1], az = -a[2]
  const bx = b[0] - ax, by = b[1] - ay, bz = -b[2] - az
  const cx = c[0] - ax, cy = c[1] - ay, cz = -c[2] - az
  const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx
  const mx = (a[0] + b[0] + c[0]) / 3 - ref[0]
  const my = (a[1] + b[1] + c[1]) / 3 - ref[1]
  const mz = -(a[2] + b[2] + c[2]) / 3 - -ref[2]
  if (nx * mx + ny * my + nz * mz >= 0) g.tri(a, b, c, ink)
  else g.tri(a, c, b, ink)
}

function outQuad(g, a, b, c, d, ref, ink) {
  outTri(g, a, b, c, ref, ink)
  outTri(g, a, c, d, ref, ink)
}

// Unified sandstone strata shader: strong tilted geological beds flowing continuously across every body part.
function strataInk(localMid, {pal = SAND, lift = 0, dark = 0} = {}) {
  const s = strataOf(localMid),
    band = Math.floor(s),
    frac = s - band
  // Distinct alternating sandstone strata (deep terracotta seam, warm ochre, pale buff ledge) tied at one tilt.
  const cycle = [0.22, -0.16, 0.08, -0.24, 0.16, -0.08][((band % 6) + 6) % 6]
  const seam = frac < 0.16 ? -0.18 : frac > 0.84 ? 0.1 : 0
  return (n, _p, h) => {
    const shade = 0.38 + 0.28 * n.y + 0.06 * n.x + cycle + seam + (h - 0.5) * 0.05 + lift - dark
    return ramp(pal, Math.max(0.03, Math.min(0.97, shade)))
  }
}

// Sculpted closed faceted loft from rings of local 3D points, with optional tilted strata ledges.
function loft(g, rings, {pal = SAND, lift = 0, dark = 0, capBot = true, capTop = true} = {}) {
  const n = rings[0].length,
    center = [0, 0, 0]
  let cnt = 0
  for (const r of rings)
    for (const p of r) {
      center[0] += p[0]
      center[1] += p[1]
      center[2] += p[2]
      cnt++
    }
  center[0] /= cnt
  center[1] /= cnt
  center[2] /= cnt
  for (let k = 0; k < rings.length - 1; k++) {
    const A = rings[k],
      B = rings[k + 1]
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      const mid = [
        (A[i][0] + A[j][0] + B[j][0] + B[i][0]) / 4,
        (A[i][1] + A[j][1] + B[j][1] + B[i][1]) / 4,
        (A[i][2] + A[j][2] + B[j][2] + B[i][2]) / 4,
      ]
      outQuad(g, A[i], A[j], B[j], B[i], center, strataInk(mid, {pal, lift, dark}))
    }
  }
  const cap = (ring, yBias) => {
    const c = [0, 0, 0]
    for (const p of ring) {
      c[0] += p[0]
      c[1] += p[1]
      c[2] += p[2]
    }
    c[0] /= n
    c[1] = c[1] / n + yBias
    c[2] /= n
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      outTri(g, ring[i], ring[j], c, center, strataInk(c, {pal, lift, dark}))
    }
  }
  if (capBot) cap(rings[0], -0.02)
  if (capTop) cap(rings.at(-1), 0.02)
}

// Build an angular rock ring centered at [cx, cy, cz] with radii [rx, rz], optional strata ledge step & irregular planes.
function rockRing(cx, cy, cz, rx, rz, n, {seed = 1, squarish = 0.78, tiltZ = 0, tiltX = 0, step = 0.055, frontFlat = 0, backFlat = 0} = {}) {
  return Array.from({length: n}, (_, i) => {
    const a = (tau * i) / n + 0.18,
      ca = cos(a),
      sa = sin(a)
    let px = Math.sign(ca) * Math.pow(Math.abs(ca), squarish) * rx
    let pz = Math.sign(sa) * Math.pow(Math.abs(sa), squarish) * rz
    if (frontFlat && pz < 0) pz *= 1 - frontFlat
    if (backFlat && pz > 0) pz *= 1 - backFlat
    const py = cy + px * tiltX + pz * tiltZ
    const s = strataOf([cx + px, py, cz + pz])
    const ledge = 1 + step * Math.sin(s * tau) + 0.055 * (randomAt2Offset(i * 3 + seed, Math.floor(s)) - 0.5)
    return [cx + px * ledge, py, cz + pz * ledge]
  })
}

// Chiseled rock limb segment between 3D waypoints with angular cross-sections & tilted strata shading.
function stoneLimb(g, pts, radii, n = 7, {seed = 10, pal = SAND, lift = 0} = {}) {
  const rings = pts.map((p, k) => {
    const a = pts[Math.max(0, k - 1)],
      c = pts[Math.min(pts.length - 1, k + 1)]
    const dir = new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize()
    const ref = Math.abs(dir.y) > 0.88 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)
    const u = new T.Vector3().crossVectors(ref, dir).normalize()
    const v = new T.Vector3().crossVectors(dir, u).normalize()
    const [rx, ry] = Array.isArray(radii[k]) ? radii[k] : [radii[k], radii[k]]
    return Array.from({length: n}, (_, i) => {
      const ang = (tau * i) / n + 0.25,
        ca = cos(ang),
        sa = sin(ang)
      const qx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.78) * rx
      const qy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78) * ry
      const j = 1 + 0.07 * (randomAt2Offset(k * 11 + i, seed) - 0.5)
      const pt = [
        p[0] + (u.x * qx + v.x * qy) * j,
        p[1] + (u.y * qx + v.y * qy) * j,
        p[2] + (u.z * qx + v.z * qy) * j,
      ]
      const ledge = 1 + 0.04 * Math.sin(strataOf(pt) * tau)
      return [
        p[0] + (pt[0] - p[0]) * ledge,
        pt[1],
        p[2] + (pt[2] - p[2]) * ledge,
      ]
    })
  })
  loft(g, rings, {pal, lift})
}

// Sculpted chiseled stone slab for the monumental mane along crown, nape, shoulders and back.
function maneSlab(g, base, tip, w, th, {seed = 1, lift = 0, roll = 0, pal = SAND} = {}) {
  const a = new T.Vector3(...base),
    b = new T.Vector3(...tip),
    d = b.clone().sub(a)
  let side = new T.Vector3(d.z, 0, -d.x)
  if (side.lengthSq() < 1e-4) side.set(1, 0, 0)
  side.normalize()
  let nn = d.clone().normalize().cross(side).normalize()
  if (roll) {
    const cr = cos(roll), sr = sin(roll)
    const s2 = side.clone().multiplyScalar(cr).addScaledVector(nn, sr)
    const n2 = nn.clone().multiplyScalar(cr).addScaledVector(side, -sr)
    side = s2
    nn = n2
  }
  const at = (t, u, v) => {
    const q = a.clone().addScaledVector(d, t).addScaledVector(side, u * w).addScaledVector(nn, v * th)
    return [q.x, q.y, q.z]
  }
  // 6-vertex beveled hexagonal slab section -> crisp chamfered sandstone/basalt monolith plate.
  const sec = (t, ws, ts, skew = 0) => [
    at(t, -0.5 * ws + skew, 0),
    at(t, -0.28 * ws + skew, 0.52 * ts),
    at(t, 0.28 * ws + skew, 0.52 * ts),
    at(t, 0.5 * ws + skew, 0),
    at(t, 0.28 * ws + skew, -0.45 * ts),
    at(t, -0.28 * ws + skew, -0.45 * ts),
  ]
  const jw = 0.92 + 0.16 * randomAt2Offset(seed, 3),
    sk = 0.08 * (randomAt2Offset(seed, 9) - 0.5)
  const r0 = sec(0.0, 0.85, 0.95, 0),
    r1 = sec(0.54, 1.05 * jw, 1.0, sk),
    r2 = sec(0.88, 0.62 * jw, 0.68, sk * 1.4),
    end = at(1.0, sk * 1.6, 0.12)
  const center = at(0.45, 0, 0)
  for (const [A, B] of [[r0, r1], [r1, r2]])
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6
      const mid = [(A[i][0] + B[j][0]) / 2, (A[i][1] + B[j][1]) / 2, (A[i][2] + B[j][2]) / 2]
      outQuad(g, A[i], A[j], B[j], B[i], center, strataInk(mid, {pal, lift}))
    }
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    outTri(g, r2[i], r2[j], end, center, strataInk(end, {pal, lift: lift + 0.05}))
  }
  // Close base cleanly
  const rootC = at(0, 0, 0)
  for (let i = 0; i < 6; i++) outTri(g, r0[i], r0[(i + 1) % 6], rootC, center, strataInk(rootC, {pal, dark: 0.12}))
}

// Deep recessed shadow fracture wedge pressed into large body planes for bold carved cracks.
function crackSeam(g, pts, width, depth) {
  const crackCol = (n, _p, h) => new T.Color(mix('#2e181d', '#4f2b29', Math.max(0, Math.min(1, 0.35 + 0.35 * n.y + (h - 0.5) * 0.2))))
  for (let k = 0; k < pts.length - 1; k++) {
    const a = pts[k],
      c = pts[k + 1]
    const dx = c[0] - a[0], dy = c[1] - a[1], dz = c[2] - a[2]
    const len = Math.hypot(dx, dy, dz) || 1
    // Offset perpendicular to edge along approximate outward normal
    const w = width * (k === 0 || k === pts.length - 2 ? 0.55 : 1)
    const px = (-dy / len) * w, py = (dx / len) * w
    const aL = [a[0] + px, a[1] + py, a[2]], aR = [a[0] - px, a[1] - py, a[2]]
    const cL = [c[0] + px, c[1] + py, c[2]], cR = [c[0] - px, c[1] - py, c[2]]
    const aM = [a[0], a[1], a[2] + depth], cM = [c[0], c[1], c[2] + depth]
    g.quad(aL, cL, cM, aM, crackCol)
    g.quad(aM, cM, cR, aR, crackCol)
  }
}

// Sculpted low-poly head with heavy overhanging brow, broad nose, deep gentle eye sockets, cheekbones & tapered jaw.
function sculptHead(g, b) {
  const cx = 0.12, cy = 3.12, cz = -0.62
  // Main head mass: sculpted 10-sided cranium + cheeks + small jaw (no spheres!)
  const headRings = [
    // Chin & small jaw (y = 2.52)
    rockRing(cx, 2.52, cz - 0.24, 0.34, 0.36, 8, {seed: 31, squarish: 0.72, frontFlat: 0.12}),
    // Lower jaw / mouth plane (y = 2.74)
    rockRing(cx, 2.74, cz - 0.22, 0.54, 0.5, 8, {seed: 32, squarish: 0.74, frontFlat: 0.14}),
    // High cheekbones & under-orbit plane (y = 3.00)
    rockRing(cx, 3.00, cz - 0.12, 0.78, 0.64, 8, {seed: 33, squarish: 0.76, frontFlat: 0.18}),
    // Deep-set eye level (slightly recessed in front!) (y = 3.22)
    rockRing(cx, 3.22, cz - 0.04, 0.84, 0.64, 8, {seed: 34, squarish: 0.76, frontFlat: 0.24}),
    // Broad forehead & brow base (y = 3.48)
    rockRing(cx, 3.48, cz - 0.1, 0.86, 0.74, 8, {seed: 35, squarish: 0.74, tiltZ: -0.06}),
    // Crown plateau (y = 3.74)
    rockRing(cx, 3.74, cz + 0.06, 0.68, 0.62, 8, {seed: 36, squarish: 0.74}),
  ]
  loft(g, headRings, {lift: 0.05})

  // Heavy jutting faceted brow shelf overhanging the eyes
  const brow = [
    [
      [cx - 0.8, 3.36, cz - 0.38], [cx - 0.42, 3.32, cz - 0.66], [cx, 3.30, cz - 0.72],
      [cx + 0.42, 3.32, cz - 0.66], [cx + 0.8, 3.36, cz - 0.38], [cx + 0.64, 3.44, cz - 0.06],
      [cx, 3.46, cz - 0.02], [cx - 0.64, 3.44, cz - 0.06],
    ],
    [
      [cx - 0.78, 3.55, cz - 0.34], [cx - 0.44, 3.58, cz - 0.64], [cx, 3.57, cz - 0.7],
      [cx + 0.44, 3.58, cz - 0.64], [cx + 0.78, 3.55, cz - 0.34], [cx + 0.64, 3.62, cz - 0.02],
      [cx, 3.65, cz + 0.02], [cx - 0.64, 3.62, cz - 0.02],
    ],
  ]
  loft(g, brow, {lift: 0.12})

  // Broad chiseled stone nose (bridge + flared nostrils + flat underside)
  const nose = [
    [
      [cx - 0.14, 2.86, cz - 0.62], [cx - 0.22, 2.88, cz - 0.74], [cx, 2.84, cz - 0.85],
      [cx + 0.22, 2.88, cz - 0.74], [cx + 0.14, 2.86, cz - 0.62],
    ],
    [
      [cx - 0.11, 3.04, cz - 0.58], [cx - 0.17, 3.04, cz - 0.76], [cx, 3.01, cz - 0.87],
      [cx + 0.17, 3.04, cz - 0.76], [cx + 0.11, 3.04, cz - 0.58],
    ],
    [
      [cx - 0.12, 3.32, cz - 0.56], [cx - 0.14, 3.32, cz - 0.7], [cx, 3.33, cz - 0.74],
      [cx + 0.14, 3.32, cz - 0.7], [cx + 0.12, 3.32, cz - 0.56],
    ],
  ]
  loft(g, nose, {lift: 0.14})

  // Sculpted angular cheekbones and side ear-plates (jaw & chin integrated cleanly in headRings)
  for (const s of [-1, 1]) {
    // Side stone ear-plate
    maneSlab(g, [cx + s * 0.76, 3.06, cz + 0.06], [cx + s * 0.98, 2.94, cz + 0.2], 0.34, 0.18, {seed: 40 + s, lift: 0.02})
    // Faceted cheekbone ledge under each eye
    stoneLimb(g, [
      [cx + s * 0.28, 2.88, cz - 0.54],
      [cx + s * 0.52, 2.93, cz - 0.5],
      [cx + s * 0.68, 2.98, cz - 0.3],
    ], [[0.13, 0.11], [0.15, 0.13], [0.13, 0.11]], 5, {seed: 44 + s, lift: 0.06})
  }

  // Deep-set gentle blue eyes under angled stone lids, looking down toward the mountain in his hand
  for (const s of [-1, 1]) {
    const ex = cx + s * 0.4,
      ey = 3.17,
      ez = cz - 0.6
    // Dark recessed eye socket backing
    b.ball(0.18, ex, ey, ez + 0.02, {c: '#2a1826', s: [1.2, 0.85, 0.45], detail: 1})
    // Luminous sclera + soft sky-blue iris + crisp dark pupil + bright glint
    b.ball(0.14, ex - 0.015, ey - 0.02, ez - 0.05, {c: '#eafcff', glow: true, s: [1.14, 0.78, 0.42], detail: 1})
    b.ball(0.095, ex - 0.04, ey - 0.045, ez - 0.1, {c: '#3f9ee8', glow: true, s: [1, 0.95, 0.36], detail: 1})
    b.ball(0.052, ex - 0.05, ey - 0.05, ez - 0.135, {c: '#142045', s: [1, 1, 0.36], detail: 0})
    b.ball(0.022, ex - 0.022, ey - 0.005, ez - 0.155, {c: '#ffffff', glow: true})
    // Sculpted upper eyelid stone wedge tilted gently downward toward center
    stoneLimb(g, [
      [ex - s * 0.2, ey + 0.14, ez - 0.05],
      [ex, ey + 0.12, ez - 0.11],
      [ex + s * 0.18, ey + 0.08, ez - 0.04],
    ], [[0.06, 0.06], [0.08, 0.07], [0.06, 0.06]], 5, {seed: 90 + s, lift: 0.08})
  }
  // Gentle carved smile crease sitting cleanly across the tapered stone jaw
  b.bar([[cx - 0.24, 2.71, cz - 0.62], [cx, 2.67, cz - 0.69], [cx + 0.24, 2.71, cz - 0.62]], 0.026, {c: '#462624', n: 4, seg: 4})
}

// Sculpted faceted alpine mountain held in the palm: a bright, crisp second shape clearly separated from warm stone.
function sculptMountain(g, b) {
  const peak = (x, y, z, r, h, s) => {
    const n = 7,
      R = [[1.0, 0], [0.72, 0.32], [0.42, 0.66], [0, 1.0]]
    const pt = (k, i) => {
      const [q, u] = R[k],
        a = (tau * (i + 0.32 * randomAt2Offset(k, s))) / n,
        j = 1 + 0.2 * (randomAt2Offset(i % n, k + s) - 0.5)
      return [
        x + r * q * j * cos(a),
        y + h * u * (1 + 0.1 * (randomAt2Offset((i % n) + 3, k + s) - 0.5) * (k < 3)),
        z + r * q * j * sin(a),
      ]
    }
    const center = [x, y + h * 0.3, z]
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < n; i++) {
        // Crisp alpine tiers: indigo-violet foothills -> bright lavender-blue mid-rock -> gleaming snow-white summit!
        const c = k === 2 ? ['#eef4ff', '#ffffff'] : k === 1 ? ['#8b8cf0', '#c8c4ff'] : ['#4a56b2', '#7c82d8']
        const ink = (nn, _p, q) =>
          new T.Color(mix(c[0], c[1], Math.max(0, Math.min(1, 0.42 + 0.48 * nn.y - 0.35 * nn.x + (q - 0.5) * 0.22))))
        if (k === 2) outTri(g, pt(k, i), pt(k, i + 1), pt(k + 1, 0), center, ink)
        else outQuad(g, pt(k, i), pt(k, i + 1), pt(k + 1, i + 1), pt(k + 1, i), center, ink)
      }
  }
  peak(-0.3, 0.82, -1.9, 0.56, 0.9, 2)
  peak(0.12, 0.8, -2.02, 0.37, 0.52, 5)
  peak(-0.72, 0.81, -1.98, 0.35, 0.44, 8)
  // Bright meadow cushions and tiny alpine blooms strictly on top of the cupped palm rim
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16,
      x = -0.3 + cos(a) * (0.72 + 0.14 * randomAt2Offset(i)),
      z = -1.92 + sin(a) * (0.48 + 0.08 * randomAt2Offset(i, 2))
    b.ball(0.11, x, 0.85, z, {c: TRAIL_GREENS[i % 4], s: [1.35, 0.45, 1.15], detail: 0})
    if (i % 2 === 0) addFlower(b, x, 0.88, z, 0.85 + 0.3 * randomAt2Offset(i, 3), ['#ff9ac8', '#ffffff', '#c7a0ff'][i % 3])
  }
}

// Low-poly sculpted moss pads & plants placed strictly on upward-facing top ledges.
function sculptTopPlants(b) {
  const topPads = [
    // Left shoulder top ledge
    [-1.65, 3.24, 0.18, 0.28], [-1.35, 3.36, 0.32, 0.25], [-1.85, 3.12, -0.04, 0.22],
    [-1.48, 3.3, -0.14, 0.2], [-1.18, 3.44, 0.08, 0.2],
    // Right shoulder top ledge (around sapling)
    [1.62, 3.24, 0.22, 0.3], [1.35, 3.38, 0.38, 0.26], [1.84, 3.12, 0.0, 0.22],
    [1.48, 3.3, -0.12, 0.21], [1.18, 3.44, 0.14, 0.2],
    // Upper nape / mane crown ledges (strictly upward-facing shelves)
    [-0.55, 3.88, 0.55, 0.22], [0.58, 3.86, 0.58, 0.22], [0.05, 4.02, 0.42, 0.24],
    // Right knee flat top ledge
    [1.48, 1.24, -0.68, 0.22], [1.66, 1.22, -0.82, 0.18],
  ]
  topPads.forEach(([x, y, z, r], i) => {
    b.ball(r, x, y, z, {c: TRAIL_GREENS[i % 4], s: [1.28, 0.34, 1.15], detail: 0})
    if (i % 2 === 0) addFlower(b, x + 0.04, y + 0.08, z - 0.02, 1.1, i % 4 === 0 ? '#ff9ac8' : '#c7a0ff')
  })
  for (let i = 0; i < 6; i++)
    hangingVine(
      b,
      -2.16 - 0.08 * randomAt2Offset(i),
      2.72 + 0.25 * randomAt2Offset(i, 3),
      -0.25 + i * 0.14,
      0.55 + 0.65 * randomAt2Offset(i, 8),
      i,
    )
  // Pink-blossom sapling rooted cleanly on the right shoulder ledge
  b.bar([[1.5, 3.28, 0.4], [1.6, 3.8, 0.42], [1.5, 4.25, 0.4]], t => 0.07 - 0.03 * t, {c: BARK, n: 5, seg: 4})
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5
    b.ball(0.25, 1.5 + 0.23 * cos(a), 4.3 + 0.09 * (i % 2), 0.4 + 0.23 * sin(a), {
      c: i % 2 ? '#ff9ac8' : '#ffc9e0',
      s: [1, 0.72, 1],
      detail: 0,
    })
  }
}

export function buildSculptedGiant(g, b) {
  // 1. Seated monolithic torso: locked planes for hips, terraced back, chest and broad shoulders
  const torsoRings = [
    rockRing(0, 0.02, 0.56, 1.82, 1.32, 10, {seed: 1, squarish: 0.74, backFlat: 0.08}),
    rockRing(0, 0.62, 0.58, 1.78, 1.28, 10, {seed: 2, squarish: 0.74, frontFlat: 0.1}),
    rockRing(0, 1.32, 0.64, 1.48, 1.16, 10, {seed: 3, squarish: 0.74, frontFlat: 0.14}),
    rockRing(0, 2.08, 0.64, 1.66, 1.18, 10, {seed: 4, squarish: 0.72, frontFlat: 0.16, tiltZ: -0.05}),
    rockRing(0, 2.86, 0.62, 1.88, 1.18, 10, {seed: 5, squarish: 0.7, frontFlat: 0.18, tiltZ: -0.08}),
    rockRing(0.04, 3.44, 0.74, 1.5, 1.02, 10, {seed: 6, squarish: 0.72, tiltZ: -0.1}),
    rockRing(0.06, 3.82, 0.86, 0.92, 0.72, 10, {seed: 7, squarish: 0.74}),
  ]
  loft(g, torsoRings)

  // Deep tectonic crack seams across chest & terraced back
  crackSeam(g, [[-0.95, 2.52, -0.34], [-0.22, 2.28, -0.42], [0.55, 2.42, -0.36]], 0.06, 0.12)
  crackSeam(g, [[-0.6, 1.82, -0.38], [0.15, 1.66, -0.44], [0.85, 1.78, -0.36]], 0.05, 0.1)
  crackSeam(g, [[-0.9, 2.35, 1.76], [0.0, 2.05, 1.82], [0.95, 2.32, 1.74]], 0.07, -0.14)
  crackSeam(g, [[-1.05, 1.15, 1.82], [0.05, 0.95, 1.88], [1.05, 1.12, 1.8]], 0.07, -0.14)

  // 2. Locked seated thighs, right knee, shin, foot and four blocky separate toes
  // Left thigh tucked along the ground
  stoneLimb(g, [[-0.86, 0.66, 0.34], [-1.36, 0.56, -0.06], [-1.72, 0.36, -0.58]], [[0.68, 0.56], [0.64, 0.52], [0.46, 0.38]], 7, {seed: 75})
  // Right raised thigh + angular knee cap + shin + planted stone foot
  stoneLimb(
    g,
    [[0.82, 0.78, 0.35], [1.46, 0.88, -0.62], [1.56, 0.68, -1.16], [1.54, 0.24, -1.62]],
    [[0.72, 0.64], [0.62, 0.58], [0.46, 0.44], [0.46, 0.24]],
    7,
    {seed: 71},
  )
  // Four thick separate chiseled toes on the right foot
  for (let i = 0; i < 4; i++) {
    const tx = 1.22 + i * 0.22,
      tz = -1.92 + 0.05 * Math.abs(i - 1.5)
    stoneLimb(g, [[tx, 0.18, tz], [tx, 0.15, tz - 0.34]], [[0.1, 0.13], [0.085, 0.1]], 5, {seed: 80 + i, lift: 0.08})
  }

  // 3. Sculpted head & expressive face profile
  sculptHead(g, b)

  // 4. Monumental mane of tilted rock slabs cascading from brow across shoulders & down the ENTIRE back (best rear view!)
  // Row 0: sweeping crown crest framing the head
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) / 2
    maneSlab(
      g,
      [0.12 + u * 0.74, 3.55 - 0.14 * u * u, -0.62 + 0.18 * Math.abs(u)],
      [0.12 + u * 1.18, 4.46 - 0.36 * u * u, 0.28 + 0.2 * Math.abs(u)],
      0.58,
      0.26,
      {seed: 10 + i, lift: 0.12, roll: u * 0.35},
    )
  }
  // Row 1: sweeping upper-nape & shoulder-crest plates arching proud over the back
  for (let i = 0; i < 6; i++) {
    const u = (i - 2.5) / 2.5
    maneSlab(
      g,
      [0.06 + u * 1.12, 3.68 - 0.26 * u * u, 0.22 + 0.22 * u * u],
      [0.06 + u * 1.56, 4.24 - 0.62 * u * u, 1.62 + 0.14 * (1 - u * u)],
      0.68,
      0.28,
      {seed: 20 + i, lift: 0.06, roll: u * 0.42},
    )
  }
  // Row 2: bold overlapping mantle slabs cascading across the upper-mid back (clearly proud of back hull, inside footprint)
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) / 2
    maneSlab(
      g,
      [0.04 + u * 1.05, 3.36 - 0.28 * u * u, 1.14 + 0.14 * (1 - u * u)],
      [0.04 + u * 1.36, 2.72 - 0.38 * u * u, 2.06 + 0.12 * (1 - u * u)],
      0.74,
      0.28,
      {seed: 30 + i, lift: 0.1, roll: u * 0.3},
    )
  }
  // Row 3: mid-back fan plates overlapping down the spine
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) / 1.5
    maneSlab(
      g,
      [0.02 + u * 0.78, 2.56 - 0.22 * u * u, 1.3 + 0.1 * (1 - u * u)],
      [0.02 + u * 1.04, 1.72 - 0.28 * u * u, 2.12 + 0.1 * (1 - u * u)],
      0.72,
      0.26,
      {seed: 36 + i, lift: -0.02, roll: u * 0.22},
    )
  }
  // Row 4: tapered dorsal tail-slabs anchoring the monumental mane down to the hips
  for (let i = 0; i < 3; i++) {
    const u = i - 1
    maneSlab(
      g,
      [u * 0.48, 1.78 - 0.12 * Math.abs(u), 1.44],
      [u * 0.62, 0.88 - 0.1 * Math.abs(u), 2.12 - 0.12 * Math.abs(u)],
      0.64,
      0.25,
      {seed: 42 + i, lift: 0.06, roll: u * 0.16},
    )
  }

  // 5. Near (left) arm + cupped planar palm + five thick separate articulated fingers cradling the mountain
  stoneLimb(
    g,
    [
      [-1.5, 2.84, 0.28],
      [-1.98, 2.28, -0.06],
      [-2.02, 1.56, -0.52],
      [-1.68, 0.96, -1.16],
      [-1.08, 0.68, -1.72],
    ],
    [[0.78, 0.72], [0.6, 0.56], [0.56, 0.54], [0.54, 0.48], [0.46, 0.38]],
    7,
    {seed: 51},
  )
  // Broad cupped planar stone palm
  const palmRings = [
    rockRing(-0.34, 0.28, -1.92, 0.92, 0.72, 8, {seed: 58, squarish: 0.72}),
    rockRing(-0.32, 0.54, -1.92, 1.02, 0.8, 8, {seed: 59, squarish: 0.72}),
    rockRing(-0.32, 0.78, -1.92, 0.88, 0.68, 8, {seed: 60, squarish: 0.72}),
  ]
  loft(g, palmRings, {lift: 0.05})
  // Four thick separate articulated fingers curling up around the mountain's rim
  for (const [fx, fz, t, len, sId] of [
    [0.52, -1.5, 0.36, 0.62, 1],
    [0.64, -1.92, 0.1, 0.7, 2],
    [0.52, -2.32, -0.2, 0.64, 3],
    [0.2, -2.58, -0.58, 0.52, 4],
  ]) {
    const p0 = [fx - 0.14 * cos(t), 0.54, fz - 0.14 * sin(t)]
    const p1 = [fx + len * 0.52 * cos(t), 0.58, fz + len * 0.42 * sin(t)]
    const p2 = [fx + len * 0.86 * cos(t), 0.98, fz + len * 0.66 * sin(t)]
    stoneLimb(g, [p0, p1, p2], [[0.18, 0.16], [0.16, 0.15], [0.13, 0.13]], 6, {seed: 60 + sId, lift: 0.1})
  }
  // Thick curved opposable stone thumb cradling the near edge
  stoneLimb(
    g,
    [[-0.86, 0.62, -1.36], [-0.74, 0.84, -1.28], [-0.52, 1.06, -1.3]],
    [[0.2, 0.18], [0.18, 0.16], [0.14, 0.14]],
    6,
    {seed: 77, lift: 0.11},
  )

  // 6. Far (right) arm resting calmly on the right knee with four separate fingers draped over the kneecap
  stoneLimb(
    g,
    [
      [1.54, 2.82, 0.28],
      [2.0, 2.18, -0.14],
      [1.96, 1.62, -0.62],
      [1.68, 1.38, -1.16],
    ],
    [[0.76, 0.7], [0.56, 0.52], [0.5, 0.48], [0.44, 0.36]],
    7,
    {seed: 61},
  )
  // Broad back of right hand + 4 thick separate draped fingers
  for (let i = 0; i < 4; i++) {
    const fx = 1.32 + i * 0.24,
      fz = -1.42 + 0.05 * i
    stoneLimb(g, [[fx, 1.34, fz], [fx, 1.24 - 0.03 * i, fz - 0.24], [fx, 0.96 - 0.03 * i, fz - 0.34]], [[0.11, 0.1], [0.1, 0.09], [0.085, 0.08]], 5, {
      seed: 67 + i,
      lift: 0.1,
    })
  }

  // 7. Belt, pouches, gold clasp, cross-strap and woven sash
  b.bar(
    [[-1.44, 1.48, -0.15], [-0.82, 1.4, -0.56], [0, 1.36, -0.68], [0.82, 1.4, -0.56], [1.44, 1.48, -0.15]],
    0.125,
    {c: ['#4b2c28', '#8a5238'], n: 5, seg: 8},
  )
  for (const [x, z] of [[-0.82, -0.72], [0.82, -0.72], [1.2, -0.52]])
    b.chamfer(0.34, 0.36, 0.2, x, 1.3, z, {c: ['#6d3f30', '#b06c44'], r: 0.04})
  b.ball(0.17, 0, 1.4, -0.84, {c: GOLD, gem: true, s: [1, 1.1, 0.5]})
  b.bar([[1.35, 3.25, -0.22], [0.9, 2.48, -0.72], [0.3, 1.68, -0.74], [-0.2, 1.38, -0.74]], 0.095, {c: ['#5a332c', '#96583a'], n: 5, seg: 6})
  b.slab([[-0.2, 0.0], [0.2, 0.0], [0.3, -0.72], [0, -0.98], [-0.3, -0.72]], 0.07, 0.02, 1.3, -0.82, {c: '#7f3b3e'})
  for (let i = 0; i < 4; i++) b.box(0.42 - 0.02 * i, 0.05, 0.02, 0.02, 1.12 - i * 0.17, -0.865, {c: i % 2 ? '#e2a34e' : '#d8c49a'})

  // 8. Bright alpine mountain + meadow in the palm, top-ledge plants, and fingertip pod-guide
  sculptMountain(g, b)
  sculptTopPlants(b)
  b.at(0.84, 1.16, -2.02, 0.7, () => {
    b.lathe([[0.05, 0], [0.17, 0.05], [0.24, 0.2], [0.19, 0.42], [0.1, 0.56], [0, 0.6]], 0, 0.1, 0, {n: 8, c: ['#dff0a0', '#8fc65a']})
    for (const s of [-1, 1]) {
      b.ball(0.08, s * 0.1, 0.05, -0.05, {c: '#5f9a44', s: [1, 0.6, 1.5], detail: 0})
      b.bar([[s * 0.18, 0.42, -0.02], [s * 0.3, 0.4, -0.14], [s * 0.16, 0.5, -0.3]], 0.035, {c: '#8fc65a', n: 4, seg: 3})
      b.bar([[s * 0.07, 0.66, -0.02], [s * 0.12, 0.8, -0.04]], 0.028, {c: '#8fc65a', n: 4, seg: 2})
      b.ball(0.095, s * 0.13, 0.87, -0.06, {c: '#fff7df', detail: 1})
      b.ball(0.05, s * 0.13, 0.87, -0.135, {c: '#26163e', detail: 0})
      b.ring(0.1, 0.018, s * 0.13, 0.87, -0.1, {c: GOLD, n: 8})
    }
    for (let i = 0; i < 6; i++) {
      const a = PI * 0.65 + (i * PI * 1.7) / 6
      b.slab(
        [[-0.1, 0], [0, -0.42], [0.1, 0], [0, 0.06]],
        0.02,
        0.2 * cos(a),
        0.56,
        0.2 * sin(a),
        {c: i % 2 ? '#8a3f6e' : '#b0578a', ry: -a + PI / 2, rx: -0.25},
      )
    }
    b.cyl(0.035, 0.34, 0.02, 0.55, -0.4, {c: GOLD, rx: PI / 2 - 0.2, n: 6})
    b.ring(0.045, 0.012, 0.02, 0.585, -0.56, {c: '#fff0b0', n: 8})
  })
}

// Lean angular clearing stone prism (replaces 80-tri detail=1 icosahedrons around the base).
export function clearingStone(g, x, y, z, rx, ry, rz, seed) {
  const rings = [
    rockRing(x, y - ry * 0.4, z, rx, rz, 5, {seed, squarish: 0.72, step: 0.04}),
    rockRing(x, y + ry * 0.55, z, rx * 0.72, rz * 0.72, 5, {seed: seed + 1, squarish: 0.72, step: 0.04}),
  ]
  loft(g, rings, {pal: RIDGE, lift: 0.04})
}
