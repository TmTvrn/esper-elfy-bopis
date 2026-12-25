// Procedural geometry & glowing eye shader builders for the Grin Theatre crown mask and pleated linen collar.
import {T, PI, TAU, tube, ball, ring} from '../../../../style/pbr/kit.mjs'

/**
 * Build the wide heart-shaped crimson lacquered mask face:
 * spreads almost flat from the forehead eye to broad shoulders (~40% wider at eye height),
 * then sweeps in long concave cheek lines to a sharp pointed chin, with a 3.6 cm raised gold edge band.
 */
export function buildMaskFace() {
  // Wide heart outline (clockwise from top peak)
  const outline = [
    [0.00, 0.95, -0.02],   // 0: top peak above forehead eye
    [0.48, 0.78, -0.04],   // 1: upper-right flat brow spread
    [0.98, 0.54, -0.08],   // 2: broad right shoulder (above slanted eye)
    [0.84, 0.16, -0.09],   // 3: upper concave cheek
    [0.54, -0.26, -0.06],  // 4: mid concave cheek
    [0.26, -0.60, -0.02],  // 5: lower concave jaw
    [0.00, -0.86, 0.08],   // 6: sharp pointed chin
    [-0.26, -0.60, -0.02], // 7: lower-left concave jaw
    [-0.54, -0.26, -0.06], // 8: mid-left concave cheek
    [-0.84, 0.16, -0.09],  // 9: upper-left concave cheek
    [-0.98, 0.54, -0.08],  // 10: broad left shoulder
    [-0.48, 0.78, -0.04],  // 11: upper-left flat brow spread
  ]

  // Sharp central ridge spine & broad sculpted brow/cheek planes
  const ridge = [
    [0.00, 0.62, 0.20],  // 12: upper ridge
    [0.00, 0.16, 0.28],  // 13: bridge between the 3 eyes
    [0.00, -0.32, 0.24], // 14: lower ridge
    [0.00, -0.62, 0.17], // 15: chin ridge above diamond
  ]
  const cheeks = [
    [0.52, 0.42, 0.11],  // 16: right broad shoulder plane
    [0.42, -0.12, 0.13], // 17: right cheek plane
    [-0.52, 0.42, 0.11], // 18: left broad shoulder plane
    [-0.42, -0.12, 0.13],// 19: left cheek plane
  ]

  const pts = [...outline, ...ridge, ...cheeks]

  const frontTris = [
    [0, 12, 1],
    [1, 12, 16],
    [1, 16, 2],
    [12, 13, 16],
    [2, 16, 3],
    [16, 13, 17],
    [16, 17, 3],
    [3, 17, 4],
    [13, 14, 17],
    [17, 14, 4],
    [4, 14, 5],
    [14, 15, 5],
    [5, 15, 6],
    [0, 11, 12],
    [11, 18, 12],
    [11, 10, 18],
    [12, 18, 13],
    [10, 9, 18],
    [18, 19, 13],
    [18, 9, 19],
    [9, 8, 19],
    [13, 19, 14],
    [19, 8, 14],
    [8, 7, 14],
    [14, 7, 15],
    [7, 6, 15],
  ]

  const depth = 0.09
  const pos = []
  const idx = []

  for (const p of pts) pos.push(p[0], p[1], p[2])
  for (let i = 0; i < 12; i++) {
    const p = outline[i]
    pos.push(p[0] * 0.96, p[1] * 0.96, p[2] - depth)
  }

  for (const [a, b, c] of frontTris) idx.push(a, b, c)

  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12
    const f0 = i
    const f1 = j
    const b0 = 20 + i
    const b1 = 20 + j
    idx.push(f0, f1, b1, f0, b1, b0)
  }

  const faceGeo = new T.BufferGeometry()
  faceGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  faceGeo.setIndex(idx)
  const faceted = faceGeo.toNonIndexed()
  faceted.computeVertexNormals()
  faceGeo.dispose()

  // Dark lacquered back shell closing the back of the mask
  const backPos = []
  const backIdx = []
  backPos.push(0, 0.05, -0.22)
  for (let i = 0; i < 12; i++) {
    const p = outline[i]
    backPos.push(p[0] * 0.96, p[1] * 0.96, p[2] - depth)
  }
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12
    backIdx.push(0, 1 + i, 1 + j)
  }
  const backGeo = new T.BufferGeometry()
  backGeo.setAttribute('position', new T.Float32BufferAttribute(backPos, 3))
  backGeo.setIndex(backIdx)
  backGeo.computeVertexNormals()

  // Raised gold band (3.6 cm) along the whole heart edge from shoulders to chin + fine gold plane lines
  const goldLines = []
  const lift = (p, dz = 0.018) => [p[0], p[1], p[2] + dz]
  // Thick raised gold band from left shoulder -> concave jaw -> chin -> concave jaw -> right shoulder
  const lowerEdge = [outline[10], outline[9], outline[8], outline[7], outline[6], outline[5], outline[4], outline[3], outline[2]].map(p => lift(p, 0.020))
  goldLines.push(tube(lowerEdge, 0.036, {n: 8, steps: 28}))
  // Upper brow gold rim from left shoulder -> forehead peak -> right shoulder
  const upperEdge = [outline[10], outline[11], outline[0], outline[1], outline[2]].map(p => lift(p, 0.018))
  goldLines.push(tube(upperEdge, 0.028, {n: 7, steps: 16}))
  // Central sharp ridge gold line
  goldLines.push(tube([outline[0], ridge[0], ridge[1], ridge[2], ridge[3], outline[6]].map(p => lift(p, 0.016)), 0.016, {n: 5, steps: 14}))
  // Subtle plane accent lines across the broad shoulders & cheeks
  goldLines.push(tube([ridge[0], cheeks[0], outline[2]].map(p => lift(p, 0.015)), 0.014, {n: 5, steps: 8}))
  goldLines.push(tube([ridge[0], cheeks[2], outline[10]].map(p => lift(p, 0.015)), 0.014, {n: 5, steps: 8}))
  goldLines.push(tube([cheeks[0], cheeks[1], outline[5]].map(p => lift(p, 0.014)), 0.013, {n: 5, steps: 8}))
  goldLines.push(tube([cheeks[2], cheeks[3], outline[7]].map(p => lift(p, 0.014)), 0.013, {n: 5, steps: 8}))

  return {faceGeo: faceted, backGeo, goldLines}
}

/**
 * Build a full, rounded sculptural horn or side leaf that grows seamlessly out of the mask shoulder,
 * with an 8-sided rounded cross-section thinning toward the gold ball on the tip.
 * `spine`: array of `[x, y, z, halfWidth, halfDepth]` from root (inside face shoulder) to tip.
 */
export function buildHornOrLeaf(spine, {rimRadius = 0.034, tipBall = 0.072} = {}) {
  const n = spine.length
  const ringSegs = 8
  const upperEdge = []
  const lowerEdge = []
  const pos = []
  const idx = []

  const goingRight = spine[n - 1][0] >= spine[0][0]

  for (let i = 0; i < n; i++) {
    const [x, y, z, hw, hd = hw * 0.62] = spine[i]
    const prev = spine[Math.max(0, i - 1)]
    const next = spine[Math.min(n - 1, i + 1)]
    const tx = next[0] - prev[0]
    const ty = next[1] - prev[1]
    const len = Math.hypot(tx, ty) || 1
    // Normal pointing upward in XY
    let nx = -ty / len
    let ny = tx / len
    if (ny < 0) {
      nx = -nx
      ny = -ny
    }

    upperEdge.push([x + nx * hw * 0.96, y + ny * hw * 0.96, z + hd * 0.15])
    lowerEdge.push([x - nx * hw * 0.96, y - ny * hw * 0.96, z + hd * 0.15])

    // 8-sided full rounded elliptical cross-section around the spine
    for (let j = 0; j < ringSegs; j++) {
      const phi = (j / ringSegs) * TAU
      const cp = Math.cos(phi) // +1 = front (+Z), -1 = back (-Z)
      const sp = Math.sin(phi) // +1 = up (+N), -1 = down (-N)
      const px = x + nx * sp * hw
      const py = y + ny * sp * hw
      const pz = z + cp * hd
      pos.push(px, py, pz)
    }
  }

  // Winding check: for goingRight (+X): +i is +X, +j at phi=0 moves from +Z toward +N (+Y).
  // (+X) × (+Y) = +Z (OUTWARD!). For goingLeft (-X), flip!
  const pushQuad = (a, b, c, d) => {
    if (goingRight) idx.push(a, b, c, a, c, d)
    else idx.push(a, c, b, a, d, c)
  }

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < ringSegs; j++) {
      const jn = (j + 1) % ringSegs
      const a = i * ringSegs + j
      const b = (i + 1) * ringSegs + j
      const c = (i + 1) * ringSegs + jn
      const d = i * ringSegs + jn
      pushQuad(a, b, c, d)
    }
  }

  // Tip cap
  const tip = spine[n - 1]
  const tipIdx = pos.length / 3
  pos.push(tip[0], tip[1], tip[2])
  const lastBase = (n - 1) * ringSegs
  for (let j = 0; j < ringSegs; j++) {
    const jn = (j + 1) % ringSegs
    if (goingRight) idx.push(lastBase + j, tipIdx, lastBase + jn)
    else idx.push(lastBase + j, lastBase + jn, tipIdx)
  }

  const bladeGeo = new T.BufferGeometry()
  bladeGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  bladeGeo.setIndex(idx)
  bladeGeo.computeVertexNormals()

  const goldGeoms = [
    tube(upperEdge, rimRadius, {n: 6, steps: n * 3}),
    tube(lowerEdge, rimRadius * 0.92, {n: 6, steps: n * 3}),
  ]
  if (tipBall > 0) {
    const b = ball(tipBall, 1)
    b.translate(tip[0], tip[1], tip[2])
    goldGeoms.push(b)
  }

  return {bladeGeo, goldGeoms}
}

/**
 * Build one glowing almond eye bezel (raised cast-gold rim) + almond eye geometry.
 */
export function buildCrownEye({rx = 0.145, ry = 0.30, rz = 0.085, rimR = 0.034} = {}) {
  const eyeGeo = new T.SphereGeometry(1, 18, 10, 0, TAU, 0, PI * 0.52)
  eyeGeo.rotateX(PI / 2)
  eyeGeo.scale(rx, ry, rz)

  const rimPts = []
  const segs = 20
  for (let i = 0; i <= segs; i++) {
    const th = (i / segs) * TAU
    const s = Math.sin(th)
    const c = Math.cos(th)
    const pinch = 1 - 0.16 * s * s
    rimPts.push([c * rx * 1.06 * pinch, s * ry * 1.05, 0.012 + (1 - s * s) * 0.015])
  }
  const rimGeo = tube(rimPts, rimR, {n: 7, steps: 24, closed: true})

  return {eyeGeo, rimGeo}
}

/**
 * Create the glowing amber-orange almond iris shader for the crown's three eyes
 * (matching the family of the six watching eyes in #209, warm amber glow).
 */
export function makeCrownIrisMaterial() {
  const mat = new T.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  })
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCrownEye;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCrownEye = position;')

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCrownEye;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 q = vec2(vCrownEye.x / 0.15, vCrownEye.y / 0.30);
        float r = length(q);
        float ang = atan(q.y, q.x);
        float fib = 0.5 + 0.5 * sin(ang * 24.0 + sin(ang * 6.0 + r * 14.0) * 1.4);
        float tex = 0.80 + 0.20 * fib;

        vec3 cYellow = vec3(1.00, 0.72, 0.05) * tex;
        vec3 cOrange = vec3(0.92, 0.18, 0.006) * tex;
        vec3 cDarkRed = vec3(0.30, 0.015, 0.005);

        vec3 col = mix(cYellow, cOrange, smoothstep(0.32, 0.72, r));
        col = mix(col, cDarkRed, smoothstep(0.76, 0.98, r));

        float yNorm = clamp(abs(q.y) / 0.80, 0.0, 1.0);
        float slitW = 0.19 * pow(max(0.0, 1.0 - yNorm * yNorm), 0.72);
        float inY = 1.0 - smoothstep(0.76, 0.82, abs(q.y));
        float pupil = (1.0 - smoothstep(slitW - 0.04, slitW + 0.04, abs(q.x))) * inY;

        diffuseColor.rgb = mix(col, vec3(0.006, 0.002, 0.004), pupil);
        `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec2 qE = vec2(vCrownEye.x / 0.15, vCrownEye.y / 0.30);
        float rE = length(qE);
        float yNE = clamp(abs(qE.y) / 0.80, 0.0, 1.0);
        float sWE = 0.19 * pow(max(0.0, 1.0 - yNE * yNE), 0.72);
        float inYE = 1.0 - smoothstep(0.76, 0.82, abs(qE.y));
        float pMask = 1.0 - (1.0 - smoothstep(sWE - 0.04, sWE + 0.04, abs(qE.x))) * inYE;
        float glow = (1.0 - smoothstep(0.35, 0.96, rE)) * pMask;
        totalEmissiveRadiance += mix(vec3(0.95, 0.22, 0.008), vec3(1.35, 0.85, 0.06), 1.0 - smoothstep(0.15, 0.65, rE)) * glow * 0.95;
        `,
      )
  }
  return mat
}

/**
 * Build a soft, warm 16-pleat heavy-linen collar with round wavy folds that swing out at the hem,
 * a printed gold hem line, two subtle torn corners, and small stamped gold signs on every second pleat.
 * Kept indexed so `smooth: 60` shades the wavy folds like heavy draped linen.
 */
export function buildPleatedCollar({
  folds = 16,
  subPerFold = 6,
  radSteps = 5,
  rInner = 0.26,
  rOuter = 1.50,
  yScale = 0.68,
  arcStart = -PI * 0.96,
  arcEnd = -PI * 0.04,
  pleatDepth = 0.095,
  thick = 0.018,
} = {}) {
  const cols = folds * subPerFold // 96 smooth radial ribs across 16 round waves
  const rows = radSteps
  const pos = []
  const idx = []

  // Two subtle torn corners near the left & right lower hem
  const tornFactor = u => {
    const d1 = Math.abs(u - 0.22)
    const d2 = Math.abs(u - 0.78)
    const cut1 = d1 < 0.024 ? (1 - d1 / 0.024) * 0.14 : 0
    const cut2 = d2 < 0.024 ? (1 - d2 / 0.024) * 0.14 : 0
    return 1 - Math.max(cut1, cut2)
  }

  const evalPt = (u, v, zSide) => {
    const ang = arcStart + (arcEnd - arcStart) * u
    const ca = Math.cos(ang)
    const sa = Math.sin(ang)
    // Round sinusoidal linen wave swinging out smoothly toward the lower hem
    const wave = Math.cos(u * folds * TAU)
    const rMax = rOuter * tornFactor(u)
    const r = rInner + (rMax - rInner) * v
    // Outward bell swing at the hem like heavy linen
    const swing = v * v * 0.12
    const zWave = wave * pleatDepth * (0.25 + 0.75 * Math.pow(v, 1.1)) + swing
    return [ca * r, sa * r * yScale, zWave + zSide * thick * 0.5]
  }

  const stride = (rows + 1) * (cols + 1)
  // Front surface (0) and Back surface (1)
  for (let side = 0; side < 2; side++) {
    const zSide = side === 0 ? 1 : -1
    for (let i = 0; i <= rows; i++) {
      const v = i / rows
      for (let j = 0; j <= cols; j++) {
        const u = j / cols
        pos.push(...evalPt(u, v, zSide))
      }
    }
  }

  const at = (side, i, j) => side * stride + i * (cols + 1) + j

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      // Front (+Z): (a, b, c) with b = +v (-Y), c = +v,+u (+X) => (-Y)×(+X) = +Z!
      idx.push(at(0, i, j), at(0, i + 1, j), at(0, i + 1, j + 1), at(0, i, j), at(0, i + 1, j + 1), at(0, i, j + 1))
      // Back (-Z)
      idx.push(at(1, i, j), at(1, i + 1, j + 1), at(1, i + 1, j), at(1, i, j), at(1, i, j + 1), at(1, i + 1, j + 1))
    }
  }

  // Outer hem rim connecting front and back
  for (let j = 0; j < cols; j++) {
    idx.push(at(0, rows, j), at(1, rows, j), at(1, rows, j + 1), at(0, rows, j), at(1, rows, j + 1), at(0, rows, j + 1))
  }
  // Left & right side rims
  for (let i = 0; i < rows; i++) {
    idx.push(at(0, i, 0), at(1, i, 0), at(1, i + 1, 0), at(0, i, 0), at(1, i + 1, 0), at(0, i + 1, 0))
    idx.push(at(0, i, cols), at(0, i + 1, cols), at(1, i + 1, cols), at(0, i, cols), at(1, i + 1, cols), at(1, i, cols))
  }

  const collarGeo = new T.BufferGeometry()
  collarGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  collarGeo.setIndex(idx)
  collarGeo.computeVertexNormals()

  // Continuous printed gold line running near the hem across all 16 wavy folds
  const goldPts = []
  for (let j = 0; j <= cols; j++) {
    const u = j / cols
    const p = evalPt(u, 0.90, 1)
    goldPts.push([p[0], p[1], p[2] + 0.008])
  }
  const goldHem = tube(goldPts, 0.011, {n: 5, steps: cols})

  // Small stamped gold signs near the hem on every second pleat (8 signs total)
  const stampedSigns = []
  for (let f = 1; f < folds; f += 2) {
    const u = f / folds
    const p = evalPt(u, 0.78, 1)
    const ang = arcStart + (arcEnd - arcStart) * u
    if (f % 4 === 1) {
      // Stamped small gold diamond sign
      const d = new T.OctahedronGeometry(0.052, 0)
      d.scale(0.72, 1.15, 0.22)
      d.rotateZ(ang + PI / 2)
      d.translate(p[0], p[1], p[2] + 0.012)
      stampedSigns.push(d)
    } else {
      // Stamped small gold ring medallion sign
      const rSign = ring(0.044, 0.011, {n: 10, m: 5})
      rSign.translate(p[0], p[1], p[2] + 0.012)
      stampedSigns.push(rSign)
    }
  }

  return {collarGeo, goldHem, stampedSigns}
}
