// Procedural folded velvet geometry for the Grin Theatre curtains and swags.
// Every sheet has real 3D thickness (front + back + stitched edges) so it is solid from all angles.
import {T, PI} from '../../../../style/pbr/kit.mjs'

/**
 * Uneven curtain fold displacement (meters in +z) for a vertical hanging drape.
 * Depth swings 12–18 cm in 8–10 uneven vertical folds (wide and narrow, some drifting/merging
 * on the way down), pressed tighter at the top (v = 1) and open at the hem (v = 0).
 */
export function curtainFoldZ(u, v, {amp = 0.16, folds = 9, seed = 0, calm = false} = {}) {
  if (calm) {
    // Behind the star: almost calm with gentle, shallow folds so her pale head stands out
    const a = amp * (0.75 + 0.35 * (1 - v))
    const p1 = u * 9.5 + seed + 0.18 * Math.sin(v * 2.4 + seed)
    const p2 = u * 16.0 - seed * 1.3 + 0.25 * (1 - v)
    return a * (0.65 * Math.sin(p1) + 0.35 * Math.sin(p2))
  }
  // Non-uniform u warp so fold widths vary naturally and neighboring pleats drift/merge downward
  const open = 0.62 + 0.48 * Math.pow(Math.max(0, 1 - v), 0.75)
  const uw =
    u +
    0.042 * Math.sin(u * PI * 3.1 + seed) +
    0.022 * Math.cos(u * PI * 5.7 - seed * 1.4) +
    0.028 * (1 - v) * Math.sin(u * PI * 4.0 + seed * 0.7)
  const phi = uw * folds * PI * 2 + seed
  // Primary deep fold + secondary uneven harmonic + pinch pleat near top
  const primary = Math.sin(phi)
  const asym = 0.26 * Math.sin(phi * 0.5 + seed * 1.3 + 0.6 * (1 - v))
  const pinch = 0.18 * Math.sin(phi * 2.0 + 0.4) * (0.35 * v + 0.08)
  const raw = 0.74 * primary + asym + pinch
  // Crisp ridges & deep valleys so velvet sheen catches crests while troughs go nearly black
  const shaped = Math.sign(raw) * Math.pow(Math.min(1.25, Math.abs(raw)), 0.82)
  return amp * open * shaped
}

/**
 * Check if a world-space point (x, y) lies inside any ragged moth hole.
 * Each hole: {x, y, rx, ry, seed}.
 */
export function inMothHole(x, y, holes) {
  if (!holes || !holes.length) return false
  for (const h of holes) {
    const dx = (x - h.x) / h.rx
    const dy = (y - h.y) / h.ry
    const ang = Math.atan2(dy, dx)
    const jag =
      1 +
      0.24 * Math.sin(ang * 3 + h.seed) +
      0.16 * Math.cos(ang * 5 - h.seed * 1.7) +
      0.11 * Math.sin(ang * 8 + h.seed * 2.3)
    if (dx * dx + dy * dy < jag * jag) return true
  }
  return false
}

/**
 * Build a solid two-sided vertical folded curtain sheet.
 * Spans x in [x0, x1], y in [y0, y1], centered at z0.
 * Optional `holes` punches ragged moth holes cleanly through front and back and bridges their rims.
 * Optional `bottomFn(u)` overrides bottom y per column (for torn/angled cascades).
 */
export function drapeSheet({
  x0,
  x1,
  y0,
  y1,
  z0,
  cols = 48,
  rows = 16,
  amp = 0.16,
  folds = 9,
  seed = 0,
  calm = false,
  thick = 0.022,
  flare = 0,
  pull = null,
  holes = null,
  bottomFn = null,
  vMin = 0,
  vMax = 1,
}) {
  const nx = cols + 1
  const ny = rows + 1
  const frontPts = new Float32Array(nx * ny * 3)
  const backPts = new Float32Array(nx * ny * 3)
  const frontUvs = new Float32Array(nx * ny * 2)

  for (let iy = 0; iy < ny; iy++) {
    const ty = iy / rows
    const v = vMin + (vMax - vMin) * ty
    const p = pull ? pull(v) : {dx: 0, dz: 0}
    for (let ix = 0; ix < nx; ix++) {
      const u = ix / cols
      const yBot = bottomFn ? bottomFn(u) : y0
      const y = yBot + (y1 - yBot) * ty
      const x = x0 + (x1 - x0) * u + flare * (1 - v) * (u - 0.5) + p.dx * (1 - Math.abs(u - 0.5) * 0.4)
      const fz = curtainFoldZ(u, v, {amp, folds, seed, calm})
      const z = z0 + fz + p.dz
      const idx = iy * nx + ix
      frontPts[idx * 3] = x
      frontPts[idx * 3 + 1] = y
      frontPts[idx * 3 + 2] = z + thick * 0.5
      backPts[idx * 3] = x
      backPts[idx * 3 + 1] = y
      backPts[idx * 3 + 2] = z - thick * 0.5
      frontUvs[idx * 2] = u
      frontUvs[idx * 2 + 1] = v
    }
  }

  // Mark active cells (excluding moth holes)
  const active = new Uint8Array(cols * rows)
  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const i00 = iy * nx + ix
      const i11 = (iy + 1) * nx + (ix + 1)
      const cx = 0.5 * (frontPts[i00 * 3] + frontPts[i11 * 3])
      const cy = 0.5 * (frontPts[i00 * 3 + 1] + frontPts[i11 * 3 + 1])
      active[iy * cols + ix] = inMothHole(cx, cy, holes) ? 0 : 1
    }
  }

  const pos = []
  const uv = []
  const pushTri = (a, b, c, ua, ub, uc) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1])
  }
  const fp = i => [frontPts[i * 3], frontPts[i * 3 + 1], frontPts[i * 3 + 2]]
  const bp = i => [backPts[i * 3], backPts[i * 3 + 1], backPts[i * 3 + 2]]
  const fu = i => [frontUvs[i * 2], frontUvs[i * 2 + 1]]

  const bridgeEdge = (iA, iB) => {
    const fA = fp(iA), fB = fp(iB), bA = bp(iA), bB = bp(iB)
    const uA = fu(iA), uB = fu(iB)
    pushTri(fA, bA, bB, uA, uA, uB)
    pushTri(fA, bB, fB, uA, uB, uB)
  }

  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      if (!active[iy * cols + ix]) continue
      const i00 = iy * nx + ix
      const i10 = i00 + 1
      const i01 = i00 + nx
      const i11 = i01 + 1

      // Front face (+z)
      pushTri(fp(i00), fp(i10), fp(i11), fu(i00), fu(i10), fu(i11))
      pushTri(fp(i00), fp(i11), fp(i01), fu(i00), fu(i11), fu(i01))
      // Back face (-z)
      pushTri(bp(i00), bp(i11), bp(i10), fu(i00), fu(i11), fu(i10))
      pushTri(bp(i00), bp(i01), bp(i11), fu(i00), fu(i01), fu(i11))

      // Bridge boundary edges (outer border AND torn moth hole edges!)
      if (iy === 0 || !active[(iy - 1) * cols + ix]) bridgeEdge(i10, i00)
      if (iy === rows - 1 || !active[(iy + 1) * cols + ix]) bridgeEdge(i01, i11)
      if (ix === 0 || !active[iy * cols + (ix - 1)]) bridgeEdge(i00, i01)
      if (ix === cols - 1 || !active[iy * cols + (ix + 1)]) bridgeEdge(i11, i10)
    }
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/**
 * Build a swooping U-shaped velvet swag between two gathered points p0=[x0,y0,z0] and p1=[x1,y1,z1].
 * Has 5–7 crisp curved folds pinched at both corners and sagging deeply in the middle.
 * Returns {geo, bottomCurve} where bottomCurve is an array of [x,y,z] along the lower edge for braid & fringe.
 */
export function swagSheet({
  p0,
  p1,
  sag = 1.45,
  topSag = 0.28,
  folds = 6,
  foldDepth = 0.13,
  cols = 24,
  rows = 14,
  thick = 0.02,
  seed = 0,
}) {
  const nx = cols + 1
  const ny = rows + 1
  const frontPts = new Float32Array(nx * ny * 3)
  const backPts = new Float32Array(nx * ny * 3)
  const uvs = new Float32Array(nx * ny * 2)
  const bottomCurve = []

  for (let iy = 0; iy < ny; iy++) {
    const v = iy / rows // 0 = bottom swoop edge, 1 = top edge
    // Concentric fold wave across v (strongest in middle of swag, pinched to 0 at u=0 and u=1)
    const foldPhase = (1 - v) * folds * PI * 2 + seed
    const foldWave = Math.sin(foldPhase) + 0.25 * Math.sin(foldPhase * 1.7 + 0.9)
    const sCurve = 1 - Math.pow(Math.max(0, v), 1.35) // lower folds sag more than upper folds

    for (let ix = 0; ix < nx; ix++) {
      const u = ix / cols
      const arch = Math.max(0, Math.sin(u * PI)) // 0 at gathered corners, 1 in center
      const archSoft = Math.pow(arch, 0.85)
      const x = p0[0] + (p1[0] - p0[0]) * u
      const yBase = p0[1] + (p1[1] - p0[1]) * u
      const zBase = p0[2] + (p1[2] - p0[2]) * u

      const drop = (topSag + (sag - topSag) * sCurve) * archSoft
      // Pinched corners pull slightly back; center belly swells forward in +z
      const belly = 0.14 * arch * (0.35 + 0.65 * Math.sin(v * PI))
      const fz = foldDepth * arch * foldWave * (0.75 + 0.25 * (1 - v))
      const fy = -0.025 * arch * Math.cos(foldPhase)

      const y = yBase - drop + fy
      const z = zBase + belly + fz

      const idx = iy * nx + ix
      frontPts[idx * 3] = x
      frontPts[idx * 3 + 1] = y
      frontPts[idx * 3 + 2] = z + thick * 0.5
      backPts[idx * 3] = x
      backPts[idx * 3 + 1] = y
      backPts[idx * 3 + 2] = z - thick * 0.5
      uvs[idx * 2] = u
      uvs[idx * 2 + 1] = v

      if (iy === 0) bottomCurve.push([x, y, z + thick * 0.5 + 0.012])
    }
  }

  const pos = []
  const uv = []
  const pushTri = (a, b, c, ua, ub, uc) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1])
  }
  const fp = i => [frontPts[i * 3], frontPts[i * 3 + 1], frontPts[i * 3 + 2]]
  const bp = i => [backPts[i * 3], backPts[i * 3 + 1], backPts[i * 3 + 2]]
  const fu = i => [uvs[i * 2], uvs[i * 2 + 1]]

  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const i00 = iy * nx + ix
      const i10 = i00 + 1
      const i01 = i00 + nx
      const i11 = i01 + 1
      pushTri(fp(i00), fp(i10), fp(i11), fu(i00), fu(i10), fu(i11))
      pushTri(fp(i00), fp(i11), fp(i01), fu(i00), fu(i11), fu(i01))
      pushTri(bp(i00), bp(i11), bp(i10), fu(i00), fu(i11), fu(i10))
      pushTri(bp(i00), bp(i01), bp(i11), fu(i00), fu(i01), fu(i11))
    }
  }

  // Close bottom edge so braid meets solid cloth
  for (let ix = 0; ix < cols; ix++) {
    const i0 = ix, i1 = ix + 1
    pushTri(fp(i1), bp(i1), bp(i0), fu(i1), fu(i1), fu(i0))
    pushTri(fp(i1), bp(i0), fp(i0), fu(i1), fu(i0), fu(i0))
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return {geo: g, bottomCurve}
}

/**
 * Build a merged fringe of thick hanging 3-sided thread bars along a 3D polyline.
 * Default density ~60 threads per meter as specified in #214.
 */
export function fringeStrip(points, {perMeter = 60, len = 0.14, rad = 0.0055, seed = 0} = {}) {
  // Compute arc length
  const cum = [0]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i]
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]))
  }
  const total = cum[cum.length - 1]
  const count = Math.max(4, Math.round(total * perMeter))

  const pos = []
  const uv = []
  const pushTri = (a, b, c, u0, u1, u2) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(u0[0], u0[1], u1[0], u1[1], u2[0], u2[1])
  }

  const sample = d => {
    let seg = 0
    while (seg < cum.length - 2 && cum[seg + 1] < d) seg++
    const span = Math.max(1e-5, cum[seg + 1] - cum[seg])
    const t = (d - cum[seg]) / span
    const a = points[seg], b = points[seg + 1]
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  }

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count
    const p = sample(t * total)
    const h = len * (0.9 + 0.18 * Math.sin(i * 2.7 + seed))
    const swayX = 0.007 * Math.sin(i * 1.9 + seed)
    const swayZ = 0.007 * Math.cos(i * 2.3 + seed)
    const a0 = seed + i * 0.7

    const top = [], bot = []
    for (let k = 0; k < 3; k++) {
      const ang = a0 + (k * PI * 2) / 3
      const rTop = rad
      const rBot = rad * 0.72
      top.push([p[0] + Math.cos(ang) * rTop, p[1], p[2] + Math.sin(ang) * rTop])
      bot.push([p[0] + swayX + Math.cos(ang) * rBot, p[1] - h, p[2] + swayZ + Math.sin(ang) * rBot])
    }
    for (let k = 0; k < 3; k++) {
      const kn = (k + 1) % 3
      pushTri(top[k], bot[k], bot[kn], [k / 3, 1], [k / 3, 0], [kn / 3, 0])
      pushTri(top[k], bot[kn], top[kn], [k / 3, 1], [kn / 3, 0], [kn / 3, 1])
    }
    pushTri(bot[0], bot[2], bot[1], [0, 0], [0.5, 0], [1, 0])
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/**
 * Build a thick conical skirt of 3-sided threads for a tassel.
 */
export function tasselSkirt({count = 64, topR = 0.08, botR = 0.16, len = 0.52, rad = 0.009, seed = 0} = {}) {
  const pos = []
  const uv = []
  const pushTri = (a, b, c, u0, u1, u2) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(u0[0], u0[1], u1[0], u1[1], u2[0], u2[1])
  }

  // Two concentric rings (outer + inner) so the tassel looks genuinely thick and full
  const rings = [
    {n: Math.round(count * 0.65), rT: topR, rB: botR, lScale: 1.0},
    {n: Math.round(count * 0.35), rT: topR * 0.55, rB: botR * 0.58, lScale: 0.94},
  ]

  let idx = 0
  for (const ring of rings) {
    for (let i = 0; i < ring.n; i++) {
      const ang = (i / ring.n) * PI * 2 + seed + ring.rT * 7
      const h = len * ring.lScale * (0.92 + 0.14 * Math.sin(idx * 2.1 + seed))
      const tx = Math.cos(ang) * ring.rT
      const tz = Math.sin(ang) * ring.rT
      const bx = Math.cos(ang) * ring.rB + 0.008 * Math.sin(idx * 3.1)
      const bz = Math.sin(ang) * ring.rB + 0.008 * Math.cos(idx * 2.7)

      const top = [], bot = []
      for (let k = 0; k < 3; k++) {
        const ka = ang + (k * PI * 2) / 3
        top.push([tx + Math.cos(ka) * rad, 0, tz + Math.sin(ka) * rad])
        bot.push([bx + Math.cos(ka) * rad * 0.85, -h, bz + Math.sin(ka) * rad * 0.85])
      }
      for (let k = 0; k < 3; k++) {
        const kn = (k + 1) % 3
        pushTri(top[k], bot[k], bot[kn], [k / 3, 1], [k / 3, 0], [kn / 3, 0])
        pushTri(top[k], bot[kn], top[kn], [k / 3, 1], [kn / 3, 0], [kn / 3, 1])
      }
      pushTri(bot[0], bot[2], bot[1], [0, 0], [0.5, 0], [1, 0])
      idx++
    }
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}
