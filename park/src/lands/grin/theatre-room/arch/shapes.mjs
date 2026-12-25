// Procedural geometry builders for the Grin Theatre laughing-mouth arch:
// sculpted scalloped gum rolls, chunky faceted ivory teeth, and cast-brass mends.
import {T, PI, TAU, turned, tube, ball, block} from '../../../../style/pbr/kit.mjs'

/**
 * Build a sculpted gum roll swept along a 3D CatmullRomCurve3.
 * Swells plumply around each tooth root (`rootUs`) and dips in valleys between them.
 */
export function buildGumRoll(curve, {
  steps = 104,
  ringSegs = 10,
  radiusXY = 0.23,
  radiusZ = 0.25,
  rootUs = [],
  swell = 0.34,
  inwardFlare = 0.28,
  dip = 0.14,
  minY = 0.97,
  zBias = 0,
} = {}) {
  const pos = []
  const idx = []

  // Precompute frame along curve (curve lies roughly in XY plane, +Z toward camera)
  const zAxis = new T.Vector3(0, 0, 1)
  const rings = []

  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const c = curve.getPoint(u)
    const tan = curve.getTangent(u).normalize()
    // Outward normal in XY: if curve goes left->top->right (clockwise in XY),
    // tan × +Z points outward from the mouth center!
    const out = new T.Vector3().crossVectors(tan, zAxis).normalize()
    // Re-orthogonalize B so out × B = tan
    const b = new T.Vector3().crossVectors(tan, out).normalize() // ≈ -Z
    // Flip b to point toward +Z, and adjust sign of out so out × b = tan
    // Check: tan × (+Z) = out => (+Z) × tan = -out => out × (+Z) = -tan.
    // Let's keep N = out, B = zAxis, so N × B = -tan (i.e. B × N = tan).
    // We'll compute winding directly from outward check below.
    void b

    // Modulate radius by proximity to tooth roots (strong plump swells + deep valleys)
    let rootPeak = 0
    for (let k = 0; k < rootUs.length; k++) {
      const du = (u - rootUs[k]) / 0.028
      const bump = Math.exp(-(du * du))
      if (bump > rootPeak) rootPeak = bump
    }
    // Taper gently at the very ends so the gum feet sit cleanly above y = 0.95
    const endTaper = Math.min(1, Math.min(u, 1 - u) / 0.04)
    const endScale = 0.72 + 0.28 * endTaper

    const rBase = (1 - dip + (swell + dip) * rootPeak) * endScale
    const rN = radiusXY * rBase
    const rB = radiusZ * (0.90 + 0.28 * rootPeak) * endScale

    const ring = []
    for (let j = 0; j < ringSegs; j++) {
      const phi = (j / ringSegs) * TAU
      const cp = Math.cos(phi) // +1 = outward (away from mouth), -1 = inward (toward teeth)
      const sp = Math.sin(phi) // +1 = +Z (toward camera), -1 = -Z (toward curtain)

      // Flare the inner side (-out) strongly around each tooth root so the gum hugs the tooth
      let localN = cp * rN
      if (cp < 0) {
        localN *= 1 + inwardFlare * rootPeak * (-cp)
      }
      // Subtle organic facet ripple on the front face
      const ripple = 1 + 0.04 * Math.sin(u * TAU * 14 + phi * 2)
      const px = c.x + out.x * localN * ripple
      const py = Math.max(minY, c.y + out.y * localN * ripple)
      const pz = c.z + zBias + sp * rB * ripple
      ring.push([px, py, pz])
    }
    rings.push({center: [c.x, Math.max(minY, c.y), c.z + zBias], ring})
  }

  // Push ring vertices
  for (let i = 0; i <= steps; i++) {
    for (let j = 0; j < ringSegs; j++) {
      const p = rings[i].ring[j]
      pos.push(p[0], p[1], p[2])
    }
  }

  // Winding: dP/du × dP/dphi = +OUTWARD => (a, b, c) and (a, c, d)
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < ringSegs; j++) {
      const jn = (j + 1) % ringSegs
      const a = i * ringSegs + j
      const b = (i + 1) * ringSegs + j
      const c = (i + 1) * ringSegs + jn
      const d = i * ringSegs + jn
      idx.push(a, b, c, a, c, d)
    }
  }

  // Start cap (faces -tan)
  const startCenterIdx = pos.length / 3
  pos.push(...rings[0].center)
  for (let j = 0; j < ringSegs; j++) {
    const jn = (j + 1) % ringSegs
    idx.push(startCenterIdx, jn, j)
  }

  // End cap (faces +tan)
  const endCenterIdx = pos.length / 3
  pos.push(...rings[steps].center)
  const base = steps * ringSegs
  for (let j = 0; j < ringSegs; j++) {
    const jn = (j + 1) % ringSegs
    idx.push(endCenterIdx, base + j, base + jn)
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  const faceted = g.toNonIndexed()
  faceted.computeVertexNormals()
  g.dispose()
  return faceted
}

/**
 * Build a plump scalloped gum cuff that wraps tightly around the root of one tooth
 * (local space: tooth root at y = 0, tooth grows along +Y).
 */
export function buildGumCuff({width = 0.58, depthRatio = 0.80} = {}) {
  const rx = width * 0.56
  const rz = width * 0.56 * depthRatio
  const segs = 10
  // Plump crescent collar around y = 0.04..0.22
  const pts = []
  for (let i = 0; i <= segs; i++) {
    const th = (i / segs) * TAU
    // Dip slightly lower on the sides (x) and arch slightly higher on front/back (z)
    const yDip = 0.14 - 0.04 * Math.abs(Math.sin(th))
    pts.push([Math.cos(th) * rx, yDip, Math.sin(th) * rz])
  }
  return tube(pts, 0.085, {n: 6, steps: 14, closed: true})
}

/**
 * Build one chunky faceted conical ivory tooth in local space:
 * root at y = 0 (buried in gum), tip at y = length (pointing along +Y).
 * x is along the arch tangent, z is front-to-back (+z toward camera).
 */
export function buildTooth({
  width = 0.58,
  length = 1.05,
  depthRatio = 0.82,
  sides = 8,
  bendX = 0,
  bendZ = 0.045,
  twist = 0.07,
  seed = 1,
  chipped = false,
} = {}) {
  const rnd = n => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453
    return x - Math.floor(x)
  }

  // Slightly irregular facet angles for hand-carved look
  const angles = []
  let sum = 0
  const weights = []
  for (let j = 0; j < sides; j++) {
    const w = 0.84 + 0.32 * rnd(j + 1)
    weights.push(w)
    sum += w
  }
  let acc = rnd(99) * 0.35
  for (let j = 0; j < sides; j++) {
    angles.push(acc)
    acc += (weights[j] / sum) * TAU
  }

  // Fat, plump, chunky conical profile: broad shoulders right outside the gum cuff, curving smoothly to a bold tip
  const stations = [
    [0.00, 0.80, 0.78],
    [0.10, 0.98, 0.95],
    [0.24, 1.08, 1.04],
    [0.46, 1.02, 0.98],
    [0.68, 0.80, 0.77],
    [0.85, 0.48, 0.46],
    [0.95, 0.20, 0.19],
  ]

  const rx0 = width * 0.5
  const rz0 = width * 0.5 * depthRatio
  const pos = []
  const idx = []

  const ringCount = stations.length
  for (let i = 0; i < ringCount; i++) {
    const [v, sx, sz] = stations[i]
    const y = v * length
    const bx = bendX * v * v
    const bz = bendZ * Math.sin(v * PI)
    const tw = twist * v

    for (let j = 0; j < sides; j++) {
      const th = angles[j] + tw
      const facetVar = 0.95 + 0.10 * rnd(j * 7 + i * 3)
      let x = Math.cos(th) * rx0 * sx * facetVar + bx
      let z = Math.sin(th) * rz0 * sz * facetVar + bz
      let py = y

      // Chipped tip: bold diagonal fracture cut on the +x/+z side near the tip
      if (chipped && v >= 0.62) {
        const chipSide = Math.cos(th) * 0.85 + Math.sin(th) * 0.35
        if (chipSide > 0.05) {
          const cut = (v - 0.58) * chipSide
          py -= cut * length * 0.52
          x -= cut * width * 0.34
        }
      }
      pos.push(x, py, z)
    }
  }

  // Side quads: +Y × +theta = OUTWARD => (a, b, c) and (a, c, d)
  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < sides; j++) {
      const jn = (j + 1) % sides
      const a = i * sides + j
      const b = (i + 1) * sides + j
      const c = (i + 1) * sides + jn
      const d = i * sides + jn
      idx.push(a, b, c, a, c, d)
    }
  }

  // Tip cap
  const tipIdx = pos.length / 3
  const tipY = chipped ? length * 0.87 : length
  const tipX = bendX + (chipped ? -width * 0.10 : 0)
  pos.push(tipX, tipY, 0)
  const topBase = (ringCount - 1) * sides
  for (let j = 0; j < sides; j++) {
    const jn = (j + 1) % sides
    idx.push(topBase + j, tipIdx, topBase + jn)
  }

  // Root cap (faces -Y)
  const rootIdx = pos.length / 3
  pos.push(0, 0, 0)
  for (let j = 0; j < sides; j++) {
    const jn = (j + 1) % sides
    idx.push(rootIdx, j, jn)
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  const faceted = g.toNonIndexed()
  faceted.computeVertexNormals()
  g.dispose()
  return faceted
}

/**
 * Build a thin organic tea-stained enamel root sleeve wrapping the lower third of a tooth
 * (tapers flush into the tooth at its undulating upper edge so there is no hard shelf).
 */
export function buildRootStain({
  width = 0.60,
  length = 1.15,
  depthRatio = 0.82,
  sides = 8,
  bendX = 0,
  bendZ = 0.045,
  twist = 0.07,
  seed = 1,
} = {}) {
  const rnd = n => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453
    return x - Math.floor(x)
  }
  const angles = []
  let sum = 0
  const weights = []
  for (let j = 0; j < sides; j++) {
    const w = 0.84 + 0.32 * rnd(j + 1)
    weights.push(w)
    sum += w
  }
  let acc = rnd(99) * 0.35
  for (let j = 0; j < sides; j++) {
    angles.push(acc)
    acc += (weights[j] / sum) * TAU
  }

  // 3 rings from gumline up to undulating tea-stain edge, tapering flush at top ring
  const stations = [
    [0.08, 0.99, 0.96, 0.010],
    [0.22, 1.08, 1.04, 0.008],
    [0.36, 1.05, 1.01, -0.003],
  ]
  const rx0 = width * 0.5
  const rz0 = width * 0.5 * depthRatio
  const pos = []
  const idx = []

  for (let i = 0; i < stations.length; i++) {
    const [vBase, sx, sz, outset] = stations[i]
    for (let j = 0; j < sides; j++) {
      // Undulate the upper tea-stain boundary organically per facet
      const v = i === 2 ? vBase + (rnd(j * 13 + 5) - 0.5) * 0.11 : vBase
      const y = v * length
      const bx = bendX * v * v
      const bz = bendZ * Math.sin(v * PI)
      const th = angles[j] + twist * v
      const facetVar = 0.95 + 0.10 * rnd(j * 7 + (i + 1) * 3)
      const x = Math.cos(th) * (rx0 * sx * facetVar + outset) + bx
      const z = Math.sin(th) * (rz0 * sz * facetVar + outset) + bz
      pos.push(x, y, z)
    }
  }

  for (let i = 0; i < stations.length - 1; i++) {
    for (let j = 0; j < sides; j++) {
      const jn = (j + 1) % sides
      const a = i * sides + j
      const b = (i + 1) * sides + j
      const c = (i + 1) * sides + jn
      const d = i * sides + jn
      idx.push(a, b, c, a, c, d)
    }
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  const faceted = g.toNonIndexed()
  faceted.computeVertexNormals()
  g.dispose()
  return faceted
}

/**
 * Evaluate a tooth's local cross-section point at height fraction `v` and angle `th`.
 * Used to hug mends (band, staple, gold filling, scroll) tightly to the tooth surface.
 */
export function toothSurfacePoint(spec, v, th, outset = 0.015) {
  const {width = 0.60, length = 1.15, depthRatio = 0.82, bendX = 0, bendZ = 0.045} = spec
  let s
  if (v < 0.24) s = 0.90 + (v / 0.24) * 0.18
  else if (v < 0.46) s = 1.08 - ((v - 0.24) / 0.22) * 0.06
  else if (v < 0.68) s = 1.02 - ((v - 0.46) / 0.22) * 0.22
  else s = Math.max(0.20, 0.80 - ((v - 0.68) / 0.27) * 0.60)

  const rx = width * 0.5 * s + outset
  const rz = width * 0.5 * depthRatio * s + outset
  const bx = bendX * v * v
  const bz = bendZ * Math.sin(v * PI)
  return [Math.cos(th) * rx + bx, v * length, Math.sin(th) * rz + bz]
}

/**
 * Build a fluted cast-brass bulb socket (local +Y = bulb axis).
 */
export function buildSocket(scale = 1) {
  return turned([
    [0.105 * scale, -0.03 * scale],
    [0.118 * scale, 0.005 * scale],
    [0.098 * scale, 0.028 * scale],
    [0.080 * scale, 0.060 * scale],
    [0.092 * scale, 0.088 * scale],
    [0.074 * scale, 0.102 * scale],
  ], 10)
}

/**
 * Build a fist-sized marquee bulb (local +Y = bulb axis, seated in socket).
 */
export function buildBulb(r = 0.098) {
  const g = ball(r, 1)
  g.scale(1.0, 1.12, 1.0)
  g.translate(0, r * 1.18, 0)
  return g
}

/**
 * Build story details in local tooth space (returns arrays of {mat, geom} in local coords).
 */
export function buildToothStory(spec) {
  const gold = []
  const dark = []
  const iron = []

  if (spec.story === 'band') {
    // Riveted cast-brass band wrapping around the tooth waist (v = 0.48)
    const v = 0.48
    const pts = []
    const segs = 14
    for (let i = 0; i <= segs; i++) {
      const th = (i / segs) * TAU
      const vLocal = v + 0.025 * Math.sin(th)
      pts.push(toothSurfacePoint(spec, vLocal, th, 0.024))
    }
    gold.push(tube(pts, 0.038, {n: 6, steps: 20, closed: true}))
    const topPts = pts.map(p => [p[0], p[1] + 0.030, p[2]])
    const botPts = pts.map(p => [p[0], p[1] - 0.030, p[2]])
    dark.push(tube(topPts, 0.013, {n: 5, steps: 18, closed: true}))
    dark.push(tube(botPts, 0.013, {n: 5, steps: 18, closed: true}))
    for (const th of [0.55, 1.05, 1.57, 2.09, 2.59]) {
      const p = toothSurfacePoint(spec, v + 0.025 * Math.sin(th), th, 0.060)
      const riv = ball(0.024, 0)
      riv.translate(p[0], p[1], p[2])
      gold.push(riv)
    }
  } else if (spec.story === 'staple') {
    // Crack across the front face + chunky cast-brass butterfly/bow-tie staple
    const crackPts = [
      toothSurfacePoint(spec, 0.34, 0.95, 0.008),
      toothSurfacePoint(spec, 0.40, 1.30, 0.010),
      toothSurfacePoint(spec, 0.45, 1.62, 0.012),
      toothSurfacePoint(spec, 0.50, 1.95, 0.010),
      toothSurfacePoint(spec, 0.56, 2.25, 0.008),
    ]
    iron.push(tube(crackPts, 0.015, {n: 5, steps: 10}))
    const pA = toothSurfacePoint(spec, 0.38, 1.50, 0.028)
    const pMid = toothSurfacePoint(spec, 0.45, 1.62, 0.038)
    const pB = toothSurfacePoint(spec, 0.52, 1.74, 0.028)
    gold.push(tube([pA, pMid, pB], 0.028, {n: 6, steps: 6}))
    for (const p of [pA, pB]) {
      const pin = block(0.068, 0.044, 0.040, 0.010)
      pin.translate(p[0], p[1], p[2])
      gold.push(pin)
    }
    const qA = toothSurfacePoint(spec, 0.36, 1.24, 0.022)
    const qB = toothSurfacePoint(spec, 0.46, 1.38, 0.022)
    dark.push(tube([qA, qB], 0.016, {n: 5, steps: 4}))
  } else if (spec.story === 'filling') {
    // Diagonal jagged crack with molten gold filling poured into it (kintsugi)
    const mainCrack = [
      toothSurfacePoint(spec, 0.28, 0.85, 0.014),
      toothSurfacePoint(spec, 0.38, 1.22, 0.018),
      toothSurfacePoint(spec, 0.45, 1.58, 0.020),
      toothSurfacePoint(spec, 0.56, 1.95, 0.018),
      toothSurfacePoint(spec, 0.64, 2.30, 0.014),
    ]
    gold.push(tube(mainCrack, 0.024, {n: 6, steps: 12}))
    // Secondary branch of gold filling
    const branch = [
      toothSurfacePoint(spec, 0.45, 1.58, 0.018),
      toothSurfacePoint(spec, 0.54, 1.42, 0.016),
      toothSurfacePoint(spec, 0.63, 1.28, 0.012),
    ]
    gold.push(tube(branch, 0.016, {n: 5, steps: 6}))
    // Dark seam border right under the gold filling
    const seam = mainCrack.map(p => [p[0], p[1] - 0.014, p[2] - 0.004])
    iron.push(tube(seam, 0.012, {n: 4, steps: 8}))
  } else if (spec.story === 'scroll') {
    // Ornate carved cast-brass C-scroll flourish near the tooth root (v = 0.18..0.38)
    const leftCurl = [
      toothSurfacePoint(spec, 0.20, 1.57, 0.024),
      toothSurfacePoint(spec, 0.16, 1.25, 0.026),
      toothSurfacePoint(spec, 0.24, 1.00, 0.026),
      toothSurfacePoint(spec, 0.34, 1.15, 0.024),
      toothSurfacePoint(spec, 0.30, 1.36, 0.022),
    ]
    const rightCurl = [
      toothSurfacePoint(spec, 0.20, 1.57, 0.024),
      toothSurfacePoint(spec, 0.16, 1.89, 0.026),
      toothSurfacePoint(spec, 0.24, 2.14, 0.026),
      toothSurfacePoint(spec, 0.34, 1.99, 0.024),
      toothSurfacePoint(spec, 0.30, 1.78, 0.022),
    ]
    gold.push(tube(leftCurl, 0.024, {n: 6, steps: 12}))
    gold.push(tube(rightCurl, 0.024, {n: 6, steps: 12}))
    // Center drop crest jewel / boss
    const crest = [
      toothSurfacePoint(spec, 0.15, 1.57, 0.028),
      toothSurfacePoint(spec, 0.27, 1.57, 0.032),
      toothSurfacePoint(spec, 0.38, 1.57, 0.022),
    ]
    gold.push(tube(crest, 0.022, {n: 6, steps: 6}))
    const boss = ball(0.032, 0)
    const bp = toothSurfacePoint(spec, 0.23, 1.57, 0.034)
    boss.translate(bp[0], bp[1], bp[2])
    gold.push(boss)
  }

  return {gold, dark, iron}
}
