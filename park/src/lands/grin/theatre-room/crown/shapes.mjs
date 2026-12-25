// Procedural geometry & glowing eye shader builders for the Grin Theatre crown mask and pleated paper collar.
import {T, PI, TAU, tube, ball, block} from '../../../../style/pbr/kit.mjs'

/**
 * Build the sculpted heart-shaped crimson lacquered mask face with a sharp central ridge
 * and large clear faceted planes (solid front + recessed back thickness).
 * Local origin at face center `(0, 0, 0)` corresponding to `[0.45, 6.55, -9.36]`.
 * Chin at `y = -0.85`, top peak at `y = +0.95`, max width `±0.78`.
 */
export function buildMaskFace() {
  // Perimeter outline in XY (clockwise from top peak)
  // Carefully sculpted long theatrical heart shape (never animal ears or beak)
  const outline = [
    [0.00, 0.95, -0.06],   // 0: top peak above forehead eye
    [0.32, 0.72, -0.09],   // 1: upper-right forehead
    [0.66, 0.44, -0.13],   // 2: right temple
    [0.70, 0.06, -0.11],   // 3: right cheek
    [0.54, -0.34, -0.08],  // 4: right lower cheek
    [0.28, -0.64, -0.04],  // 5: right jaw
    [0.00, -0.85, 0.06],   // 6: pointed chin
    [-0.28, -0.64, -0.04], // 7: left jaw
    [-0.54, -0.34, -0.08], // 8: left lower cheek
    [-0.70, 0.06, -0.11],  // 9: left cheek
    [-0.66, 0.44, -0.13],  // 10: left temple
    [-0.32, 0.72, -0.09],  // 11: upper-left forehead
  ]

  // Inner raised ridge spine & brow planes for bold faceted theatrical relief
  const ridge = [
    [0.00, 0.62, 0.18],  // 12: upper ridge (above forehead eye)
    [0.00, 0.16, 0.27],  // 13: bridge between the 3 eyes (sharpest forward peak)
    [0.00, -0.32, 0.23], // 14: nose/lower ridge
    [0.00, -0.62, 0.16], // 15: chin ridge above diamond
  ]
  const cheeks = [
    [0.38, 0.34, 0.09],  // 16: right brow plane
    [0.40, -0.12, 0.12], // 17: right cheek plane
    [-0.38, 0.34, 0.09], // 18: left brow plane
    [-0.40, -0.12, 0.12],// 19: left cheek plane
  ]

  const pts = [...outline, ...ridge, ...cheeks]

  // Front face triangles (CCW looking from +Z -> +Z outward normals)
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

  const depth = 0.08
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

  const goldLines = []
  const lift = (p, dz = 0.018) => [p[0], p[1], p[2] + dz]
  goldLines.push(tube([outline[0], ridge[0], ridge[1], ridge[2], ridge[3], outline[6]].map(p => lift(p, 0.016)), 0.016, {n: 5, steps: 14}))
  const borderPts = [...outline, outline[0]].map(p => lift(p, 0.014))
  goldLines.push(tube(borderPts, 0.025, {n: 6, steps: 28}))
  goldLines.push(tube([ridge[0], cheeks[0], outline[2]].map(p => lift(p, 0.014)), 0.013, {n: 5, steps: 8}))
  goldLines.push(tube([ridge[0], cheeks[2], outline[10]].map(p => lift(p, 0.014)), 0.013, {n: 5, steps: 8}))
  goldLines.push(tube([cheeks[0], cheeks[1], outline[5]].map(p => lift(p, 0.014)), 0.013, {n: 5, steps: 8}))
  goldLines.push(tube([cheeks[2], cheeks[3], outline[7]].map(p => lift(p, 0.014)), 0.013, {n: 5, steps: 8}))

  return {faceGeo: faceted, backGeo, goldLines}
}

/**
 * Build a swept curved crimson horn or ornamental side leaf with a thumb-thick gold rim
 * and a cast-gold ball on its tip. Smoothly shaded along the spine so lacquer catches clean highlights.
 */
export function buildHornOrLeaf(spine, {thickness = 0.075, rimRadius = 0.032, tipBall = 0.068} = {}) {
  const n = spine.length
  const upperEdge = []
  const lowerEdge = []
  const pos = []
  const idx = []

  for (let i = 0; i < n; i++) {
    const [x, y, z, hw] = spine[i]
    const prev = spine[Math.max(0, i - 1)]
    const next = spine[Math.min(n - 1, i + 1)]
    const tx = next[0] - prev[0]
    const ty = next[1] - prev[1]
    const len = Math.hypot(tx, ty) || 1
    let nx = -ty / len
    let ny = tx / len
    if (ny < 0) {
      nx = -nx
      ny = -ny
    }
    const taper = 1 - (i / (n - 1)) * 0.55
    const th = thickness * taper

    const up = [x + nx * hw, y + ny * hw, z - 0.02]
    const dn = [x - nx * hw, y - ny * hw, z - 0.02]
    const fr = [x, y, z + th]
    const bk = [x, y, z - th]

    upperEdge.push(up)
    lowerEdge.push(dn)

    pos.push(...fr, ...up, ...bk, ...dn)
  }

  const goingRight = spine[n - 1][0] >= spine[0][0]
  const pushQuad = (a, b, c, d) => {
    if (goingRight) idx.push(a, b, c, a, c, d)
    else idx.push(a, c, b, a, d, c)
  }

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < 4; j++) {
      const jn = (j + 1) % 4
      const a = i * 4 + j
      const b = (i + 1) * 4 + j
      const c = (i + 1) * 4 + jn
      const d = i * 4 + jn
      pushQuad(a, b, c, d)
    }
  }

  const rootBase = 0
  if (goingRight) idx.push(rootBase + 0, rootBase + 3, rootBase + 2, rootBase + 0, rootBase + 2, rootBase + 1)
  else idx.push(rootBase + 0, rootBase + 1, rootBase + 2, rootBase + 0, rootBase + 2, rootBase + 3)

  const bladeGeo = new T.BufferGeometry()
  bladeGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  bladeGeo.setIndex(idx)
  bladeGeo.computeVertexNormals()

  const tip = spine[n - 1]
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
 * Local origin at eye center, major axis along +Y, facing +Z.
 */
export function buildCrownEye({rx = 0.145, ry = 0.30, rz = 0.085, rimR = 0.034} = {}) {
  // Almond eyeball dome (scaled sphere front half)
  const eyeGeo = new T.SphereGeometry(1, 18, 10, 0, TAU, 0, PI * 0.52)
  eyeGeo.rotateX(PI / 2)
  eyeGeo.scale(rx, ry, rz)

  // Raised cast-gold almond rim hugging the perimeter
  const rimPts = []
  const segs = 20
  for (let i = 0; i <= segs; i++) {
    const th = (i / segs) * TAU
    // Pinch slightly toward pointed almond tips at sin(th) = ±1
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
 * (matching the family of the six watching eyes in #209, dimmed to k ~0.7 warm glow).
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
        // Normalize local almond coordinates (rx ~0.15, ry ~0.30)
        vec2 q = vec2(vCrownEye.x / 0.15, vCrownEye.y / 0.30);
        float r = length(q);
        float ang = atan(q.y, q.x);
        float fib = 0.5 + 0.5 * sin(ang * 24.0 + sin(ang * 6.0 + r * 14.0) * 1.4);
        float tex = 0.80 + 0.20 * fib;

        // Same yellow -> deep orange -> dark crimson family as the six watching eyes
        vec3 cYellow = vec3(1.00, 0.72, 0.05) * tex;
        vec3 cOrange = vec3(0.92, 0.18, 0.006) * tex;
        vec3 cDarkRed = vec3(0.30, 0.015, 0.005);

        vec3 col = mix(cYellow, cOrange, smoothstep(0.32, 0.72, r));
        col = mix(col, cDarkRed, smoothstep(0.76, 0.98, r));

        // Sharp dark vertical slit pupil along the almond's major axis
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
        // Warm amber glow (dimmer than a bulb, ~0.7)
        totalEmissiveRadiance += mix(vec3(0.95, 0.22, 0.008), vec3(1.35, 0.85, 0.06), 1.0 - smoothstep(0.15, 0.65, rE)) * glow * 0.95;
        `,
      )
  }
  return mat
}

/**
 * Build the wide fan-shaped pleated paper collar with 20 deep accordion folds,
 * pale front edges, brown valleys, printed gold line near the hem, two torn corners, and one patch.
 * Local origin at collar fan apex `(0, 0, 0)` placed under the mask chin.
 */
export function buildPleatedCollar({
  folds = 20,
  rInner = 0.26,
  rOuter = 1.48,
  yScale = 0.68,
  arcStart = -PI * 0.96,
  arcEnd = -PI * 0.04,
  pleatDepth = 0.095,
  thick = 0.014,
} = {}) {
  const ribs = folds * 2 // 41 radial vertices from 0..ribs
  const pos = []
  const idx = []
  const goldPts = []

  // Two torn outer corners (on rib 8 and rib 32) — notches clipped back ~16% of outer radius
  const isTorn = k => k === 8 || k === 32

  // Compute inner and outer rib positions for front and back surfaces
  const frontIn = []
  const frontOut = []
  const backIn = []
  const backOut = []

  for (let k = 0; k <= ribs; k++) {
    const u = k / ribs
    const ang = arcStart + (arcEnd - arcStart) * u
    const ca = Math.cos(ang)
    const sa = Math.sin(ang) // negative (hanging downward)
    const isPeak = k % 2 === 0
    const zPleat = isPeak ? pleatDepth : -pleatDepth * 0.85

    // Fan silhouette: slightly taller at the bottom center, sweeping smoothly to 1.5 m sides
    const rOutLocal = rOuter * (isTorn(k) ? 0.82 : 1.0)
    const rInLocal = rInner

    const ix = ca * rInLocal
    const iy = sa * rInLocal * yScale
    const iz = zPleat * 0.35

    const ox = ca * rOutLocal
    const oy = sa * rOutLocal * yScale
    const oz = zPleat

    frontIn.push([ix, iy, iz + thick * 0.5])
    frontOut.push([ox, oy, oz + thick * 0.5])
    backIn.push([ix, iy, iz - thick * 0.5])
    backOut.push([ox, oy, oz - thick * 0.5])

    // Printed gold line running 9 cm up from the lower hem across every fold
    const gFrac = isTorn(k) ? 0.78 : 0.91
    goldPts.push([
      ix + (ox - ix) * gFrac,
      iy + (oy - iy) * gFrac,
      iz + (oz - iz) * gFrac + thick * 0.5 + 0.008,
    ])
  }

  // Push vertices: 0..ribs (frontIn), (ribs+1)..(2*ribs+1) (frontOut),
  // then backIn, backOut
  const stride = ribs + 1
  for (const p of frontIn) pos.push(...p)
  for (const p of frontOut) pos.push(...p)
  for (const p of backIn) pos.push(...p)
  for (const p of backOut) pos.push(...p)

  const fIn = k => k
  const fOut = k => stride + k
  const bIn = k => 2 * stride + k
  const bOut = k => 3 * stride + k

  // Winding check: ang goes from -PI (left) to 0 (right), so +k is +X (counterclockwise around origin).
  // Radial vector (fOut - fIn) points downward (-Y).
  // (+X) × (-Y) = -Z! So to face +Z (camera), use (fIn(k), fOut(k), fOut(k+1)) -> (-Y) × (+X) = +Z!
  for (let k = 0; k < ribs; k++) {
    // Front pleated surface (+Z)
    idx.push(fIn(k), fOut(k), fOut(k + 1), fIn(k), fOut(k + 1), fIn(k + 1))
    // Back pleated surface (-Z)
    idx.push(bIn(k), bOut(k + 1), bOut(k), bIn(k), bIn(k + 1), bOut(k + 1))
    // Outer hem edge connecting frontOut to backOut
    idx.push(fOut(k), bOut(k), bOut(k + 1), fOut(k), bOut(k + 1), fOut(k + 1))
  }
  // Left & right end caps
  idx.push(fIn(0), bIn(0), bOut(0), fIn(0), bOut(0), fOut(0))
  idx.push(fIn(ribs), fOut(ribs), bOut(ribs), fIn(ribs), bOut(ribs), bIn(ribs))

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  const faceted = g.toNonIndexed()
  faceted.computeVertexNormals()
  g.dispose()

  // Printed gold hem line across all 20 folds
  const goldHem = tube(goldPts, 0.011, {n: 4, steps: ribs * 2, straight: true})

  // One neat stitched paper patch glued over fold #12 (lower-right-center)
  const pk = 24
  const pMid = [
    (frontIn[pk][0] + frontOut[pk][0]) * 0.56,
    (frontIn[pk][1] + frontOut[pk][1]) * 0.56,
    (frontIn[pk][2] + frontOut[pk][2]) * 0.56 + 0.014,
  ]
  const patchGeo = block(0.18, 0.22, 0.016, 0.003)
  patchGeo.rotateZ(0.28)
  patchGeo.translate(pMid[0], pMid[1], pMid[2])

  const stitches = []
  for (let s = -1; s <= 1; s++) {
    const st = block(0.04, 0.010, 0.010, 0.002)
    st.rotateZ(0.28)
    st.translate(pMid[0] - 0.075, pMid[1] + s * 0.06, pMid[2] + 0.010)
    stitches.push(st)
  }

  return {collarGeo: faceted, goldHem, patchGeo, stitches}
}
