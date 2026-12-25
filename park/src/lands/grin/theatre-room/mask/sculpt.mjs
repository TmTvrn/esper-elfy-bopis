// Sculpted procedural geometry for the Grin Theatre two-faced guardian mask,
// curved jester horns, 4-finger articulated hands, elliptical 3-tube ring, and gathered curtain.
import {T, tube, ball, turned, slab, PI, TAU} from '../../../../style/pbr/kit.mjs'

/**
 * Build one sculpted half-face shell (side = -1 for left calm violet face, +1 for right sly red face).
 * Uses a parametric teardrop/shield grid with a carved recessed almond eye socket,
 * cheek swell, and pointed chin, closed on the back so it is solid from all sides.
 * Local origin is at the center of the mask; chin reaches y ≈ -0.92, crown reaches y ≈ +0.88.
 */
export function halfFaceShell(side = -1, {cols = 18, rows = 20} = {}) {
  const nx = cols + 1
  const ny = rows + 1
  const front = new Float32Array(nx * ny * 3)
  const back = new Float32Array(nx * ny * 3)
  const uvs = new Float32Array(nx * ny * 2)

  // Eye socket center in local (u, v) normalized coordinates
  const eyeU = 0.44
  const eyeV = side < 0 ? 0.56 : 0.58

  for (let iy = 0; iy < ny; iy++) {
    const v = iy / rows // 0 = pointed chin, 1 = forehead crown
    // Width profile of one half-face: pointed chin -> full cheek -> broad temple -> rounded crown
    const wProf =
      v < 0.15
        ? 0.08 + 0.48 * Math.pow(v / 0.15, 0.7)
        : v < 0.72
          ? 0.56 + 0.54 * Math.sin(((v - 0.15) / 0.57) * PI * 0.68)
          : 1.06 * Math.cos(((v - 0.72) / 0.28) * PI * 0.48)
    const halfW = 1.05 * Math.max(0.03, wProf)

    for (let ix = 0; ix < nx; ix++) {
      const u = ix / cols // 0 = central split seam, 1 = outer cheek edge
      // Lean each half-face apart from the center seam
      const xRaw = side * u * halfW
      const yRaw = -0.92 + v * 1.80
      // Slight outward fan tilt per half
      const tilt = side * 0.14
      const x = xRaw * Math.cos(tilt) - (yRaw + 0.65) * Math.sin(tilt) * 0.42
      const y = yRaw + Math.sin(u * PI) * 0.06 * (v > 0.5 ? 1 : -0.4)

      // Smooth forward dome bulge across face + extra cheek fullness
      const domeU = Math.cos(u * PI * 0.5)
      const domeV = Math.sin(Math.max(0, Math.min(1, v)) * PI)
      let z = 0.52 * Math.pow(Math.max(0, domeU), 0.72) * Math.pow(Math.max(0, domeV), 0.55)
      // Cheekbone swell below eye
      const chkD = Math.hypot((u - 0.46) / 0.34, (v - 0.38) / 0.22)
      if (chkD < 1) z += 0.12 * Math.pow(Math.cos(chkD * PI * 0.5), 1.6)

      // Wide carved recessed almond eye socket (1.7x wider for deep eerie black hollow)
      const eu = (u - eyeU) / 0.36
      const ev = (v - eyeV - (side > 0 ? 0.07 * (u - eyeU) : -0.04 * (u - eyeU))) / 0.14
      const ed = Math.hypot(eu, ev)
      if (ed < 1) {
        const depth = Math.pow(Math.cos(ed * PI * 0.5), 1.25)
        z -= 0.28 * depth
      }

      // Crisp central split crease along u = 0
      if (u < 0.06) z -= 0.025 * (1 - u / 0.06)

      const idx = iy * nx + ix
      front[idx * 3] = x
      front[idx * 3 + 1] = y
      front[idx * 3 + 2] = z
      // Back shell hollowed slightly behind front
      back[idx * 3] = x * 0.96
      back[idx * 3 + 1] = y
      back[idx * 3 + 2] = Math.min(z - 0.08, -0.06)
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
      const i00 = iy * nx + ix
      const i10 = i00 + 1
      const i01 = i00 + nx
      const i11 = i01 + 1
      if (side > 0) {
        pushTri(fp(i00), fp(i10), fp(i11), fu(i00), fu(i10), fu(i11))
        pushTri(fp(i00), fp(i11), fp(i01), fu(i00), fu(i11), fu(i01))
        pushTri(bp(i00), bp(i11), bp(i10), fu(i00), fu(i11), fu(i10))
        pushTri(bp(i00), bp(i01), bp(i11), fu(i00), fu(i01), fu(i11))
      } else {
        pushTri(fp(i00), fp(i11), fp(i10), fu(i00), fu(i11), fu(i10))
        pushTri(fp(i00), fp(i01), fp(i11), fu(i00), fu(i01), fu(i11))
        pushTri(bp(i00), bp(i10), bp(i11), fu(i00), fu(i10), fu(i11))
        pushTri(bp(i00), bp(i11), bp(i01), fu(i00), fu(i11), fu(i01))
      }
    }
  }
  // Stitch outer perimeter edge (ix = cols) and center seam (ix = 0)
  for (let iy = 0; iy < rows; iy++) {
    const a = iy * nx + cols, b = (iy + 1) * nx + cols
    if (side > 0) {
      pushTri(fp(a), bp(a), bp(b), fu(a), fu(a), fu(b))
      pushTri(fp(a), bp(b), fp(b), fu(a), fu(b), fu(b))
    } else {
      pushTri(fp(a), bp(b), bp(a), fu(a), fu(b), fu(a))
      pushTri(fp(a), fp(b), bp(b), fu(a), fu(b), fu(b))
    }
    const c = iy * nx, d = (iy + 1) * nx
    if (side > 0) {
      pushTri(fp(c), bp(d), bp(c), fu(c), fu(d), fu(c))
      pushTri(fp(c), fp(d), bp(d), fu(c), fu(d), fu(d))
    } else {
      pushTri(fp(c), bp(c), bp(d), fu(c), fu(c), fu(d))
      pushTri(fp(c), bp(d), fp(d), fu(c), fu(d), fu(d))
    }
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/**
 * Build a deep, nearly-black slanted almond eye hollow (rx ≈ 0.35, ry ≈ 0.16, depth ≈ 0.09 m)
 * with a crisp beveled rim and a dark recessed cup behind it so a small glowing eye fills ~1/3 inside.
 */
export function eyeHollowCup({rx = 0.35, ry = 0.165, depth = 0.09, segs = 22} = {}) {
  const pos = []
  const uv = []
  const pushTri = (a, b, c) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(0, 0, 1, 0, 1, 1)
  }
  const almond = (t, sx, sy, z) => {
    const a = t * TAU
    // Pinch corners slightly into a true slanted almond
    const c = Math.cos(a), s = Math.sin(a)
    const pinch = 1 - 0.18 * c * c
    return [c * sx, s * sy * pinch, z]
  }
  const backCenter = [0, 0, -depth]
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs, t1 = (i + 1) / segs
    const f0 = almond(t0, rx, ry, 0)
    const f1 = almond(t1, rx, ry, 0)
    const b0 = almond(t0, rx * 0.72, ry * 0.68, -depth)
    const b1 = almond(t1, rx * 0.72, ry * 0.68, -depth)
    // Inner walls facing inward toward camera
    pushTri(f0, b0, b1)
    pushTri(f0, b1, f1)
    // Dark back floor of hollow
    pushTri(b0, backCenter, b1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/**
 * Build a calligraphic tapering gold brushstroke scroll along a 3D Catmull-Rom spline.
 * Swells wide in the middle (maxR) and tapers to crisp pointed tips (minR), raised 1.5–2 cm proud.
 */
export function taperedScroll(points, {maxR = 0.036, minR = 0.007, steps = 20, radial = 6} = {}) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)))
  const spine = curve.getPoints(steps)
  const rings = []

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const p = spine[i]
    const prev = spine[Math.max(0, i - 1)]
    const next = spine[Math.min(steps, i + 1)]
    const Tvec = next.clone().sub(prev).normalize()
    // Build stable frame using +Z forward as reference
    const Z = new T.Vector3(0, 0, 1)
    const Side = new T.Vector3().crossVectors(Z, Tvec)
    if (Side.lengthSq() < 1e-5) Side.set(1, 0, 0)
    else Side.normalize()
    const Out = new T.Vector3().crossVectors(Tvec, Side).normalize()

    // Brushstroke swell: thick in belly, tapering gracefully to fine tips
    const swell = Math.sin(t * PI)
    const rW = minR + (maxR - minR) * Math.pow(Math.max(0, swell), 0.75)
    const rZ = Math.max(0.012, rW * 0.58) // raised 1.5–2 cm proud of cheek

    const ringPts = []
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * TAU
      const ca = Math.cos(a), sa = Math.sin(a)
      ringPts.push([
        p.x + Side.x * ca * rW + Out.x * sa * rZ,
        p.y + Side.y * ca * rW + Out.y * sa * rZ,
        p.z + Side.z * ca * rW + Out.z * sa * rZ,
      ])
    }
    rings.push(ringPts)
  }

  const pos = []
  const uv = []
  const pushTri = (a, b, c) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(0, 0, 1, 0, 1, 1)
  }
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < radial; j++) {
      const jn = (j + 1) % radial
      pushTri(rings[i][j], rings[i][jn], rings[i + 1][jn])
      pushTri(rings[i][j], rings[i + 1][jn], rings[i + 1][j])
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/**
 * Build a pointed, gracefully curved jester-cap horn (NOT a cat ear!).
 * Sweeps upward from base, arches outward, and curls slightly down to a sharp tip where a gold ball hangs.
 * Returns {geo, tip} in local mask space.
 */
export function jesterHorn(side = -1, {segs = 12, radial = 7} = {}) {
  const spine = []
  const radii = []
  for (let i = 0; i <= segs; i++) {
    const t = i / segs
    const x = side * (0.42 + 0.92 * Math.pow(t, 1.15) + 0.14 * Math.sin(t * PI))
    const y = 0.68 + 0.86 * Math.sin(t * PI * 0.72) - 0.24 * Math.pow(t, 3.2)
    const z = 0.12 - 0.16 * t + 0.10 * Math.sin(t * PI)
    spine.push([x, y, z])
    radii.push(0.29 * Math.pow(Math.max(0.015, 1 - t), 1.05))
  }

  const rings = []
  for (let i = 0; i <= segs; i++) {
    const p = spine[i]
    const prev = spine[Math.max(0, i - 1)]
    const next = spine[Math.min(segs, i + 1)]
    const tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2]
    const tl = Math.hypot(tx, ty, tz) || 1
    const Tvec = [tx / tl, ty / tl, tz / tl]
    let bx = Tvec[1], by = -Tvec[0], bz = 0
    const bl = Math.hypot(bx, by, bz) || 1
    const B = [bx / bl, by / bl, bz / bl]
    const N = [
      B[1] * Tvec[2] - B[2] * Tvec[1],
      B[2] * Tvec[0] - B[0] * Tvec[2],
      B[0] * Tvec[1] - B[1] * Tvec[0],
    ]
    const r = radii[i]
    const ringPts = []
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * TAU
      const ca = Math.cos(a), sa = Math.sin(a)
      ringPts.push([
        p[0] + r * (ca * B[0] + sa * N[0]),
        p[1] + r * (ca * B[1] + sa * N[1]),
        p[2] + r * (ca * B[2] + sa * N[2]),
      ])
    }
    rings.push(ringPts)
  }

  const pos = []
  const uv = []
  const pushTri = (a, b, c) => {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2])
    uv.push(0, 0, 1, 0, 1, 1)
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const jn = (j + 1) % radial
      pushTri(rings[i][j], rings[i][jn], rings[i + 1][jn])
      pushTri(rings[i][j], rings[i + 1][jn], rings[i + 1][j])
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return {geo: g, tip: spine[segs], base: spine[0]}
}

/**
 * Add one full, sculptural carved violet hand gripping the golden ring at `at` (side = -1 left, +1 right).
 * Broad back of hand + four 40%-thicker tapering fingers with prominent knuckles and fingertips pressing onto the ring.
 */
export function addGrippingHand(s, {at, side = -1, look}) {
  const [hx, hy, hz] = at
  // Broader sculpted back-of-hand / palm arching over the top of the ring
  const palm = ball(0.36, 2)
  palm.scale(1.42, 0.72, 1.05)
  s.add('enamel', palm, {at: [hx, hy + 0.14, hz - 0.04], turn: [0.30, side * -0.20, side * -0.22], smooth: 80, ...look})

  // Sturdy wrist emerging from behind the ring/mask
  s.add(
    'enamel',
    tube(
      [
        [hx - side * 0.26, hy + 0.24, hz - 0.46],
        [hx - side * 0.13, hy + 0.19, hz - 0.22],
        [hx, hy + 0.14, hz - 0.04],
      ],
      0.21,
      {n: 8, steps: 6},
    ),
    {smooth: 80, ...look},
  )

  // Four 40%-thicker tapering fingers (3 joints each) with prominent knuckles and fingertips pressing onto the ring
  const fingerSpecs = [
    {ox: -0.32, len: 0.80, spread: -0.30, r: 0.095},
    {ox: -0.11, len: 0.92, spread: -0.10, r: 0.104},
    {ox: 0.11, len: 0.88, spread: 0.10, r: 0.100},
    {ox: 0.31, len: 0.75, spread: 0.28, r: 0.090},
  ]

  for (const f of fingerSpecs) {
    const sx = side * f.ox
    const ang = side * f.spread
    const L = f.len
    const j0 = [hx + sx, hy + 0.11, hz + 0.01]
    const j1 = [j0[0] + Math.sin(ang) * L * 0.34, j0[1] - L * 0.10, j0[2] + 0.25]
    const j2 = [j1[0] + Math.sin(ang) * L * 0.28, j1[1] - L * 0.36, j1[2] + 0.07]
    const j3 = [j2[0] + Math.sin(ang) * L * 0.14, j2[1] - L * 0.30, j2[2] - 0.11]

    // Tapering phalanx segments + clear bulbous knuckles + flattened fingertip pad pressing onto ring
    s.add('enamel', tube([j0, j1], f.r, {n: 8, steps: 3}), {smooth: 80, ...look})
    s.add('enamel', tube([j1, j2], f.r * 0.84, {n: 8, steps: 3}), {smooth: 80, ...look})
    s.add('enamel', tube([j2, j3], f.r * 0.68, {n: 8, steps: 3}), {smooth: 80, ...look})
    s.add('enamel', ball(f.r * 1.22, 1), {at: j0, smooth: 80, ...look})
    s.add('enamel', ball(f.r * 1.12, 1), {at: j1, smooth: 80, ...look})
    s.add('enamel', ball(f.r * 0.96, 1), {at: j2, smooth: 80, ...look})
    const tipPad = ball(f.r * 0.72, 1)
    tipPad.scale(1.05, 1.15, 0.75)
    s.add('enamel', tipPad, {at: j3, smooth: 80, ...look})
  }
}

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
