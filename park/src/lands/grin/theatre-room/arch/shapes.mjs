// Procedural geometry builders for the Grin Theatre laughing-mouth arch:
// smooth wet sculpted gum rolls, plump ivory teeth with UV root-to-tip gradient,
// and cast-brass mends.
import {T, PI, TAU, turned, tube, ball, block} from '../../../../style/pbr/kit.mjs'

/**
 * Build a thick, smoothly shaded wet gum roll swept along a 3D CatmullRomCurve3.
 * Round cross-section that swells plumply over every tooth root and dips between teeth.
 */
export function buildGumRoll(curve, {
  steps = 104,
  ringSegs = 16,
  radiusXY = 0.35,
  radiusZ = 0.37,
  rootUs = [],
  swell = 0.36,
  inwardFlare = 0.34,
  dip = 0.18,
  minY = 0.96,
  zBias = 0,
} = {}) {
  const pos = []
  const idx = []
  const zAxis = new T.Vector3(0, 0, 1)
  const rings = []

  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const c = curve.getPoint(u)
    const tan = curve.getTangent(u).normalize()
    const out = new T.Vector3().crossVectors(tan, zAxis).normalize()

    // Plump swell over every tooth root, dipping into valleys between teeth
    let rootPeak = 0
    for (let k = 0; k < rootUs.length; k++) {
      const du = (u - rootUs[k]) / 0.030
      const bump = Math.exp(-(du * du))
      if (bump > rootPeak) rootPeak = bump
    }
    const endTaper = Math.min(1, Math.min(u, 1 - u) / 0.045)
    const endScale = 0.70 + 0.30 * endTaper

    const rBase = (1 - dip + (swell + dip) * rootPeak) * endScale
    const rN = radiusXY * rBase
    const rB = radiusZ * (0.92 + 0.24 * rootPeak) * endScale

    const ring = []
    for (let j = 0; j < ringSegs; j++) {
      const phi = (j / ringSegs) * TAU
      const cp = Math.cos(phi) // +1 = outward, -1 = inward toward teeth
      const sp = Math.sin(phi) // +1 = +Z (camera), -1 = -Z (curtain)

      let localN = cp * rN
      if (cp < 0) {
        localN *= 1 + inwardFlare * rootPeak * (-cp)
      }
      const px = c.x + out.x * localN
      const py = Math.max(minY, c.y + out.y * localN)
      const pz = c.z + zBias + sp * rB
      ring.push([px, py, pz])
    }
    rings.push({center: [c.x, Math.max(minY, c.y), c.z + zBias], ring})
  }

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

  // Keep indexed so vertex normals are smooth and light draws thin wet lines along the roll
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/**
 * Build a smooth plump scalloped gum cuff hugging the base of one tooth.
 */
export function buildGumCuff({width = 0.72, depthRatio = 0.80} = {}) {
  const rx = width * 0.54
  const rz = width * 0.54 * depthRatio
  const segs = 12
  const pts = []
  for (let i = 0; i <= segs; i++) {
    const th = (i / segs) * TAU
    const yDip = 0.16 - 0.05 * Math.abs(Math.sin(th))
    pts.push([Math.cos(th) * rx, yDip, Math.sin(th) * rz])
  }
  const g = tube(pts, 0.105, {n: 10, steps: 16, closed: true})
  g.computeVertexNormals()
  return g
}

/**
 * Build one plump conical ivory tooth in local space:
 * root at y = 0 (v = 0), tip at y = length (v = 1, pointing along +Y).
 * Smoothly shaded across 12–14 sides with 1–2 subtle carved accent facets on the front,
 * and `uv.y` running 0..1 from root to tip so the ivory shader stains the root softly.
 */
export function buildTooth({
  width = 0.72,
  length = 1.24,
  depthRatio = 0.82,
  sides = 14,
  bendX = 0,
  bendZ = 0.05,
  twist = 0.06,
  seed = 1,
  chipped = false,
} = {}) {
  const rnd = n => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453
    return x - Math.floor(x)
  }

  // Evenly spaced angles with subtle organic variation
  const angles = []
  for (let j = 0; j < sides; j++) {
    angles.push((j / sides) * TAU + (rnd(j + 1) - 0.5) * 0.08)
  }

  // Pick 1–2 front-facing accent angles to carve into subtle flat facets
  const accentA = 1.15 + (rnd(41) - 0.5) * 0.35
  const accentB = 2.05 + (rnd(42) - 0.5) * 0.35

  // Plump cone profile: widest around v = 0.32 (about a third of the length), tapering smoothly to a bold tip
  const stations = [
    [0.00, 0.82, 0.80],
    [0.10, 0.98, 0.96],
    [0.22, 1.08, 1.04],
    [0.34, 1.12, 1.07],
    [0.50, 1.03, 0.99],
    [0.66, 0.84, 0.81],
    [0.80, 0.58, 0.56],
    [0.91, 0.30, 0.29],
    [0.97, 0.12, 0.12],
  ]

  const rx0 = width * 0.5
  const rz0 = width * 0.5 * depthRatio
  const pos = []
  const uv = []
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
      let x = Math.cos(th) * rx0 * sx + bx
      let z = Math.sin(th) * rz0 * sz + bz
      let py = y

      // Subtle hand-carved cut-facet accent on 1–2 front planes (v = 0.25..0.85)
      if (v > 0.22 && v < 0.88) {
        const dA = Math.abs(Math.atan2(Math.sin(th - accentA), Math.cos(th - accentA)))
        const dB = Math.abs(Math.atan2(Math.sin(th - accentB), Math.cos(th - accentB)))
        const flat = Math.max(
          dA < 0.38 ? (1 - dA / 0.38) * 0.08 : 0,
          dB < 0.34 ? (1 - dB / 0.34) * 0.065 : 0,
        ) * Math.sin(((v - 0.22) / 0.66) * PI)
        x *= 1 - flat
        z *= 1 - flat
      }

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
      uv.push(j / sides, v)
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
  uv.push(0.5, 1)
  const topBase = (ringCount - 1) * sides
  for (let j = 0; j < sides; j++) {
    const jn = (j + 1) % sides
    idx.push(topBase + j, tipIdx, topBase + jn)
  }

  // Root cap (faces -Y)
  const rootIdx = pos.length / 3
  pos.push(0, 0, 0)
  uv.push(0.5, 0)
  for (let j = 0; j < sides; j++) {
    const jn = (j + 1) % sides
    idx.push(rootIdx, j, jn)
  }

  // Keep indexed so sides shade softly across the 12–14 facets
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/**
 * Evaluate a tooth's local cross-section point at height fraction `v` and angle `th`.
 * Matches the plumper profile so mends hug the tooth surface cleanly.
 */
export function toothSurfacePoint(spec, v, th, outset = 0.015) {
  const {width = 0.72, length = 1.24, depthRatio = 0.82, bendX = 0, bendZ = 0.05} = spec
  let s
  if (v < 0.22) s = 0.90 + (v / 0.22) * 0.18
  else if (v < 0.34) s = 1.08 + ((v - 0.22) / 0.12) * 0.04
  else if (v < 0.50) s = 1.12 - ((v - 0.34) / 0.16) * 0.09
  else if (v < 0.66) s = 1.03 - ((v - 0.50) / 0.16) * 0.19
  else s = Math.max(0.12, 0.84 - ((v - 0.66) / 0.31) * 0.72)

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
    const v = 0.48
    const pts = []
    const segs = 16
    for (let i = 0; i <= segs; i++) {
      const th = (i / segs) * TAU
      const vLocal = v + 0.025 * Math.sin(th)
      pts.push(toothSurfacePoint(spec, vLocal, th, 0.022))
    }
    gold.push(tube(pts, 0.038, {n: 6, steps: 20, closed: true}))
    const topPts = pts.map(p => [p[0], p[1] + 0.030, p[2]])
    const botPts = pts.map(p => [p[0], p[1] - 0.030, p[2]])
    dark.push(tube(topPts, 0.013, {n: 5, steps: 18, closed: true}))
    dark.push(tube(botPts, 0.013, {n: 5, steps: 18, closed: true}))
    for (const th of [0.55, 1.05, 1.57, 2.09, 2.59]) {
      const p = toothSurfacePoint(spec, v + 0.025 * Math.sin(th), th, 0.058)
      const riv = ball(0.024, 0)
      riv.translate(p[0], p[1], p[2])
      gold.push(riv)
    }
  } else if (spec.story === 'staple') {
    const crackPts = [
      toothSurfacePoint(spec, 0.34, 0.95, 0.008),
      toothSurfacePoint(spec, 0.40, 1.30, 0.010),
      toothSurfacePoint(spec, 0.45, 1.62, 0.012),
      toothSurfacePoint(spec, 0.50, 1.95, 0.010),
      toothSurfacePoint(spec, 0.56, 2.25, 0.008),
    ]
    iron.push(tube(crackPts, 0.015, {n: 5, steps: 10}))
    const pA = toothSurfacePoint(spec, 0.38, 1.50, 0.026)
    const pMid = toothSurfacePoint(spec, 0.45, 1.62, 0.036)
    const pB = toothSurfacePoint(spec, 0.52, 1.74, 0.026)
    gold.push(tube([pA, pMid, pB], 0.028, {n: 6, steps: 6}))
    for (const p of [pA, pB]) {
      const pin = block(0.068, 0.044, 0.040, 0.010)
      pin.translate(p[0], p[1], p[2])
      gold.push(pin)
    }
    const qA = toothSurfacePoint(spec, 0.36, 1.24, 0.020)
    const qB = toothSurfacePoint(spec, 0.46, 1.38, 0.020)
    dark.push(tube([qA, qB], 0.016, {n: 5, steps: 4}))
  } else if (spec.story === 'filling') {
    const mainCrack = [
      toothSurfacePoint(spec, 0.28, 0.85, 0.014),
      toothSurfacePoint(spec, 0.38, 1.22, 0.018),
      toothSurfacePoint(spec, 0.45, 1.58, 0.020),
      toothSurfacePoint(spec, 0.56, 1.95, 0.018),
      toothSurfacePoint(spec, 0.64, 2.30, 0.014),
    ]
    gold.push(tube(mainCrack, 0.024, {n: 6, steps: 12}))
    const branch = [
      toothSurfacePoint(spec, 0.45, 1.58, 0.018),
      toothSurfacePoint(spec, 0.54, 1.42, 0.016),
      toothSurfacePoint(spec, 0.63, 1.28, 0.012),
    ]
    gold.push(tube(branch, 0.016, {n: 5, steps: 6}))
    const seam = mainCrack.map(p => [p[0], p[1] - 0.014, p[2] - 0.004])
    iron.push(tube(seam, 0.012, {n: 4, steps: 8}))
  } else if (spec.story === 'scroll') {
    const leftCurl = [
      toothSurfacePoint(spec, 0.22, 1.57, 0.024),
      toothSurfacePoint(spec, 0.18, 1.25, 0.026),
      toothSurfacePoint(spec, 0.26, 1.00, 0.026),
      toothSurfacePoint(spec, 0.36, 1.15, 0.024),
      toothSurfacePoint(spec, 0.32, 1.36, 0.022),
    ]
    const rightCurl = [
      toothSurfacePoint(spec, 0.22, 1.57, 0.024),
      toothSurfacePoint(spec, 0.18, 1.89, 0.026),
      toothSurfacePoint(spec, 0.26, 2.14, 0.026),
      toothSurfacePoint(spec, 0.36, 1.99, 0.024),
      toothSurfacePoint(spec, 0.32, 1.78, 0.022),
    ]
    gold.push(tube(leftCurl, 0.024, {n: 6, steps: 12}))
    gold.push(tube(rightCurl, 0.024, {n: 6, steps: 12}))
    const crest = [
      toothSurfacePoint(spec, 0.17, 1.57, 0.028),
      toothSurfacePoint(spec, 0.29, 1.57, 0.032),
      toothSurfacePoint(spec, 0.40, 1.57, 0.022),
    ]
    gold.push(tube(crest, 0.022, {n: 6, steps: 6}))
    const boss = ball(0.032, 0)
    const bp = toothSurfacePoint(spec, 0.25, 1.57, 0.034)
    boss.translate(bp[0], bp[1], bp[2])
    gold.push(boss)
  }

  return {gold, dark, iron}
}
