// Procedural geometry & leaf-patterned shirt shader for Grin Theatre's green sock puppet and his blue friend.
import {T, PI, TAU, turned, tube, ball, ring, block} from '../../../../style/pbr/kit.mjs'

/**
 * Build a stuffed felt sock-puppet neck swept along a CatmullRomCurve3,
 * with soft pinched cloth folds along the inner underside of the bend.
 */
export function buildStuffedNeck(curve, {steps = 28, ringSegs = 14, rHead = 0.19, rBase = 0.25} = {}) {
  const pos = []
  const idx = []
  const zAxis = new T.Vector3(0, 0, 1)

  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const c = curve.getPoint(u)
    const tan = curve.getTangent(u).normalize()
    // Normal pointing upward/outward in XY
    const up = new T.Vector3(-tan.y, tan.x, 0).normalize()
    if (up.y < 0) up.negate()
    const r = rHead + (rBase - rHead) * u

    // Soft cloth wrinkle folds along the inner underside of the S-bend (u in 0.2..0.85)
    const bendMask = Math.sin(u * PI)
    const foldWave = Math.sin(u * PI * 9) * 0.018 * bendMask

    for (let j = 0; j < ringSegs; j++) {
      const phi = (j / ringSegs) * TAU
      const cp = Math.cos(phi) // +1 = up (top of neck), -1 = down (inner bend)
      const sp = Math.sin(phi) // +1 = +Z, -1 = -Z
      const fold = cp < 0 ? foldWave * (-cp) : 0
      const rr = r + fold
      const px = c.x + up.x * cp * rr
      const py = c.y + up.y * cp * rr
      const pz = c.z + zAxis.z * sp * rr * 0.94
      pos.push(px, py, pz)
    }
  }

  // Winding check: curve goes from head (left) to body (right), so tan ≈ (+1, -0.5, 0), up ≈ (+0.5, +1, 0).
  // P = C + cos(phi)*up + sin(phi)*(+Z) => dP/dphi = -sin*up + cos*(+Z).
  // tan × dP/dphi = tan × (-sin*up + cos*(+Z)). Since tan × up = +Z and tan × (+Z) = -up:
  // tan × dP/dphi = -sin*(+Z) - cos*up = -OUTWARD! So flip winding: (a, c, b) and (a, d, c)!
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < ringSegs; j++) {
      const jn = (j + 1) % ringSegs
      const a = i * ringSegs + j
      const b = (i + 1) * ringSegs + j
      const c = (i + 1) * ringSegs + jn
      const d = i * ringSegs + jn
      idx.push(a, c, b, a, d, c)
    }
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/**
 * Build a rough hand-sewn seam (running cord + cross-stitch dashes) along a 3D curve.
 */
export function buildSewnSeam(pts, {stitchCount = 14, width = 0.032} = {}) {
  const geoms = []
  const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)))
  geoms.push(tube(pts, 0.008, {n: 4, steps: stitchCount * 2}))

  for (let i = 1; i < stitchCount; i++) {
    const u = i / stitchCount
    const p = curve.getPoint(u)
    const st = block(0.010, 0.009, width, 0.002)
    st.translate(p.x, p.y, p.z)
    geoms.push(st)
  }
  return geoms
}

/**
 * Build a turned round sewing button (with dish rim) + crossed sewing thread X.
 * Local +Z faces outward from the puppet head.
 */
export function buildButtonEye(radius = 0.11) {
  const profile = [
    [0, -0.015],
    [radius * 0.96, -0.015],
    [radius, 0.008],
    [radius * 0.92, 0.024],
    [radius * 0.72, 0.024],
    [radius * 0.65, 0.010],
    [0, 0.010],
  ]
  const button = turned(profile, 16)
  button.rotateX(PI / 2)

  // Crossed sewing thread X in the center of the button
  const span = radius * 0.42
  const threads = [
    tube([[-span, -span, 0.018], [0, 0, 0.026], [span, span, 0.018]], 0.012, {n: 5, steps: 4}),
    tube([[-span, span, 0.018], [0, 0, 0.028], [span, -span, 0.018]], 0.012, {n: 5, steps: 4}),
  ]
  return {button, threads}
}

/**
 * Build the crooked, slightly open metal zipper mouth with interlocking bright steel teeth,
 * brass slider, and hanging pull loop (shy grin!) in local head space.
 */
export function buildZipperMouth(R = 0.40) {
  const dark = []
  const teeth = []
  const pull = []

  const zipPts = [
    [0.14, 0.28, 0.25],
    [0.19, 0.12, 0.31],
    [0.15, -0.04, 0.35],
    [0.07, -0.20, 0.33],
    [-0.05, -0.32, 0.25],
  ]
  const surf = (p, off = 0) => {
    const v = new T.Vector3(...p).normalize().multiplyScalar(R + off)
    return [v.x, v.y, v.z]
  }
  const curvePts = zipPts.map(p => surf(p, 0.008))
  const curve = new T.CatmullRomCurve3(curvePts.map(p => new T.Vector3(...p)))

  // Slightly open dark mouth backing inside the zipper
  dark.push(tube(curvePts, 0.042, {n: 6, steps: 14}))

  // Two rows of 11 bright interlocking metal zipper teeth flanking the slightly open grin
  const teethCount = 11
  for (let i = 1; i < teethCount; i++) {
    const u = i / teethCount
    const p = curve.getPoint(u)
    const tan = curve.getTangent(u).normalize()
    const nrm = p.clone().normalize()
    const side = new T.Vector3().crossVectors(tan, nrm).normalize()
    const open = 0.025 + 0.028 * Math.sin(u * PI)

    for (const sgn of [-1, 1]) {
      const pos = p.clone().addScaledVector(side, sgn * open).addScaledVector(nrm, 0.015)
      const tooth = block(0.038, 0.032, 0.028, 0.005)
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), tan)
      tooth.applyQuaternion(q)
      tooth.translate(pos.x, pos.y, pos.z)
      teeth.push(tooth)
    }
  }

  // Brass zipper slider + hanging pull loop dangling downward at bottom-left of grin
  const endP = curve.getPoint(0.92)
  const slider = block(0.054, 0.062, 0.040, 0.008)
  slider.translate(endP.x, endP.y, endP.z + 0.020)
  pull.push(slider)

  const pullPts = [
    [endP.x, endP.y - 0.01, endP.z + 0.030],
    [endP.x - 0.040, endP.y - 0.10, endP.z + 0.038],
    [endP.x, endP.y - 0.18, endP.z + 0.036],
    [endP.x + 0.040, endP.y - 0.10, endP.z + 0.038],
    [endP.x, endP.y - 0.01, endP.z + 0.030],
  ]
  pull.push(tube(pullPts, 0.012, {n: 6, steps: 14}))

  return {dark, teeth, pull}
}

/**
 * Create a procedural 100%-code MeshStandardMaterial for his leaf-patterned cloth shirt.
 */
export function makeLeafShirtMaterial() {
  const mat = new T.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.90,
    metalness: 0.0,
  })
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vShirtP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvShirtP = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vShirtP;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Woven olive-teal cloth base with small autumn-red, ochre, and sage leaf motifs
        vec2 p = vShirtP.xy * 6.5 + vShirtP.z * 2.2;
        vec2 cell = floor(p);
        vec2 f = fract(p) - 0.5;
        float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
        float ang = h * 6.2831;
        mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
        vec2 lf = rot * f;
        // Almond leaf silhouette inside each cell
        float leafShape = length(vec2(lf.x * 1.15, lf.y * 2.35));
        float inLeaf = 1.0 - smoothstep(0.30, 0.38, leafShape);

        vec3 baseCol = vec3(0.09, 0.11, 0.055);
        vec3 leafRed = vec3(0.38, 0.08, 0.03);
        vec3 leafOchre = vec3(0.42, 0.24, 0.04);
        vec3 leafSage = vec3(0.18, 0.25, 0.08);
        vec3 leafCol = h < 0.33 ? leafRed : (h < 0.66 ? leafOchre : leafSage);

        diffuseColor.rgb = mix(baseCol, leafCol, inLeaf * 0.92);
        `,
      )
  }
  return mat
}
