// Procedural geometry and glowing 3-ring iris shader for Grin Theatre's six watching eyes.
import {T, PI, TAU, tube, ball, block} from '../../../../style/pbr/kit.mjs'

/**
 * Build a smooth, rounded cast-brass almond petal eyelid shell wrapping a wide bulging almond eyeball.
 * Uses 20 longitude segments so the curve is silky smooth with no visible polygonal corners.
 */
export function buildLidShell({
  rx = 0.68,
  ry = 0.43,
  rz = 0.35,
  thickness = 0.055,
  latArch = 0.62,
  bandWidth = 0.72,
  lonSpan = 1.44,
  lonSegs = 20,
  latSegs = 4,
  upper = true,
} = {}) {
  const sgn = upper ? 1 : -1
  const pos = []
  const idx = []

  const stride = (latSegs + 1) * (lonSegs + 1)
  for (let side = 0; side < 2; side++) {
    const off = side === 0 ? thickness : 0
    for (let i = 0; i <= latSegs; i++) {
      const v = i / latSegs
      for (let j = 0; j <= lonSegs; j++) {
        const u = j / lonSegs
        const c = u * 2 - 1 // -1..+1
        const arch = Math.max(0, 1 - c * c)
        const lat0 = sgn * latArch * arch
        const band = bandWidth * (0.28 + 0.72 * arch)
        const lat = Math.max(-1.42, Math.min(1.42, lat0 + sgn * band * v))
        const lon = c * lonSpan
        const cl = Math.cos(lat)
        const sl = Math.sin(lat)
        const x = Math.sin(lon) * cl * (rx + off)
        const y = sl * (ry + off)
        const z = Math.cos(lon) * cl * (rz + off)
        pos.push(x, y, z)
      }
    }
  }

  const at = (side, i, j) => side * stride + i * (lonSegs + 1) + j
  const flip = !upper

  const pushQuad = (a, b, c, d, rev) => {
    if (rev) idx.push(a, c, b, a, d, c)
    else idx.push(a, b, c, a, c, d)
  }

  for (let i = 0; i < latSegs; i++) {
    for (let j = 0; j < lonSegs; j++) {
      pushQuad(at(0, i, j), at(0, i, j + 1), at(0, i + 1, j + 1), at(0, i + 1, j), flip)
      pushQuad(at(1, i, j), at(1, i, j + 1), at(1, i + 1, j + 1), at(1, i + 1, j), !flip)
    }
  }

  for (let j = 0; j < lonSegs; j++) {
    pushQuad(at(0, 0, j), at(1, 0, j), at(1, 0, j + 1), at(0, 0, j + 1), flip)
    pushQuad(at(0, latSegs, j), at(0, latSegs, j + 1), at(1, latSegs, j + 1), at(1, latSegs, j), flip)
  }

  for (let i = 0; i < latSegs; i++) {
    pushQuad(at(0, i, 0), at(0, i + 1, 0), at(1, i + 1, 0), at(1, i, 0), flip)
    pushQuad(at(0, i, lonSegs), at(1, i, lonSegs), at(1, i + 1, lonSegs), at(0, i + 1, lonSegs), flip)
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/**
 * Build two smooth rolled brass folds on each lid (an inner thin lip + an outer thick rounded fold),
 * plus 3–4 domed rivets, corner spiral curls, and the mending screw on the sleepy lower-right eye.
 */
export function buildLidTrim({
  rx = 0.72,
  ry = 0.47,
  rz = 0.39,
  latArch = 0.62,
  bandWidth = 0.72,
  lonSpan = 1.44,
  innerLipRadius = 0.036,
  outerFoldRadius = 0.068,
  rivetCount = 4,
  upper = true,
  mended = false,
} = {}) {
  const sgn = upper ? 1 : -1
  const geoms = []

  const pt = (u, vFrac, rOff = 0, zOff = 0) => {
    const c = u * 2 - 1
    const arch = Math.max(0, 1 - c * c)
    const lat0 = sgn * latArch * arch
    const band = bandWidth * (0.28 + 0.72 * arch)
    const lat = Math.max(-1.40, Math.min(1.40, lat0 + sgn * band * vFrac))
    const lon = c * lonSpan
    const cl = Math.cos(lat)
    const sl = Math.sin(lat)
    return [
      Math.sin(lon) * cl * (rx + rOff),
      sl * (ry + rOff),
      Math.cos(lon) * cl * (rz + rOff) + zOff,
    ]
  }

  // 1. Inner thin rolled lip hugging the almond opening
  const innerPts = []
  for (let i = 0; i <= 18; i++) innerPts.push(pt(i / 18, 0.02, -0.01, 0.015))
  geoms.push(tube(innerPts, innerLipRadius, {n: 8, steps: 20}))

  // 2. Outer thick rounded fold framing the brow/cheek of the lid
  const outerPts = []
  for (let i = 0; i <= 18; i++) outerPts.push(pt(i / 18, 0.68, 0.022, 0.012))
  geoms.push(tube(outerPts, outerFoldRadius, {n: 8, steps: 20}))

  // 3 or 4 cast-brass rivets nestled cleanly between the inner lip and outer fold
  for (let k = 0; k < rivetCount; k++) {
    const u = 0.16 + ((k + 0.5) / rivetCount) * 0.68
    const p = pt(u, 0.34, 0.024, 0.012)
    const riv = ball(0.026, 0)
    riv.translate(p[0], p[1], p[2])
    geoms.push(riv)
  }

  // Small decorative spiral curls at both left and right corners
  for (const sgnX of [-1, 1]) {
    const base = innerPts[sgnX < 0 ? 0 : innerPts.length - 1]
    const curlPts = [
      [base[0], base[1], base[2]],
      [base[0] + sgnX * 0.085, base[1] + sgn * 0.025, base[2] - 0.01],
      [base[0] + sgnX * 0.130, base[1] + sgn * 0.090, base[2] - 0.015],
      [base[0] + sgnX * 0.080, base[1] + sgn * 0.140, base[2] - 0.008],
      [base[0] + sgnX * 0.035, base[1] + sgn * 0.092, base[2]],
    ]
    geoms.push(tube(curlPts, 0.025, {n: 6, steps: 8}))
  }

  // Sleepy lower-right eye mend: brass patch plate + oversized slotted screw on upper lid
  if (mended) {
    const p = pt(0.46, 0.36, 0.032, 0.022)
    const plate = block(0.24, 0.12, 0.036, 0.008)
    plate.rotateZ(-0.14)
    plate.translate(p[0], p[1], p[2])
    geoms.push(plate)
    const screw = ball(0.044, 0)
    screw.scale(1, 1, 0.55)
    screw.translate(p[0] + 0.01, p[1], p[2] + 0.028)
    geoms.push(screw)
    const slot = block(0.072, 0.014, 0.018, 0.002)
    slot.rotateZ(0.45)
    slot.translate(p[0] + 0.01, p[1], p[2] + 0.045)
    geoms.push(slot)
  }

  return geoms
}

/**
 * Build the static cast-brass back housing bowl + corner hinge sockets.
 */
export function buildEyeHousing({rx = 0.72, ry = 0.47, rz = 0.39} = {}) {
  const gold = []
  const dark = []

  // Back hemisphere bowl so the eye is solid from behind and 3/4 views
  const backBowl = new T.SphereGeometry(1, 12, 6, 0, TAU, 0, PI * 0.55)
  backBowl.rotateX(-PI / 2)
  backBowl.scale(rx * 0.96, ry * 1.02, rz * 0.90)
  gold.push(backBowl)

  // Corner hinge barrels on left & right ends
  for (const sgnX of [-1, 1]) {
    const cx = sgnX * rx * 1.02
    const hinge = ball(0.078, 0)
    hinge.scale(0.85, 0.95, 1.05)
    hinge.translate(cx, 0, 0.04)
    dark.push(hinge)

    const cap = ball(0.056, 0)
    cap.translate(cx + sgnX * 0.055, 0, 0.03)
    gold.push(cap)
  }

  return {gold, dark}
}

/**
 * Build a wide, softly bulging almond sclera ellipsoid (1.6x wider than tall)
 * that fills the lids cleanly from corner to corner with zero dark gaps.
 */
export function buildScleraEllipsoid({rx = 0.65, ry = 0.40, rz = 0.32} = {}) {
  const g = new T.SphereGeometry(1, 20, 14)
  g.scale(rx, ry, rz)
  return g
}

/**
 * Build a clear wet glass cornea dome covering the front of the almond eyeball.
 */
export function buildCorneaDome({rx = 0.67, ry = 0.42, rz = 0.35} = {}) {
  const g = new T.SphereGeometry(1, 16, 10, 0, TAU, 0, PI * 0.48)
  g.rotateX(PI / 2)
  g.scale(rx, ry, rz)
  return g
}

/**
 * Build a large spherical iris cap (R = 1.05 pivoted at z = -0.72, radius ~0.275 m — 1.5x larger!)
 * that glides smoothly over the (0.65, 0.40, 0.32) sclera ellipsoid without ever clipping.
 */
export function buildIrisCap(R = 1.05, maxAngle = 0.27) {
  const g = new T.SphereGeometry(R, 24, 8, 0, TAU, 0, maxAngle)
  g.rotateX(PI / 2)
  return g
}

/**
 * Create a procedural 100%-code MeshPhysicalMaterial for the large glowing iris:
 * bright glowing yellow around the upright vertical slit pupil, deep fiery orange outside,
 * dark crimson limbal ring, and rich internal glow.
 */
export function makeIrisMaterial() {
  const mat = new T.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.08,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  })
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vIrisPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvIrisPos = position;')

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vIrisPos;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float rIris = length(vIrisPos.xy);
        float ang = atan(vIrisPos.y, vIrisPos.x);
        float fib = 0.5 + 0.5 * sin(ang * 34.0 + sin(ang * 7.0 + rIris * 30.0) * 1.5);
        float fib2 = 0.5 + 0.5 * cos(ang * 19.0 - rIris * 22.0);
        float tex = 0.78 + 0.22 * (fib * 0.65 + fib2 * 0.35);

        // Linear-space rich glowing colors: bright yellow around slit -> deep orange -> dark crimson rim
        vec3 cYellow = vec3(1.00, 0.76, 0.04) * tex;
        vec3 cOrange = vec3(0.95, 0.16, 0.005) * tex;
        vec3 cDarkRed = vec3(0.28, 0.012, 0.004) * (0.75 + 0.25 * fib);
        vec3 cRim = vec3(0.06, 0.002, 0.002);

        vec3 irisCol = mix(cYellow, cOrange, smoothstep(0.105, 0.175, rIris));
        irisCol = mix(irisCol, cDarkRed, smoothstep(0.205, 0.245, rIris));
        irisCol = mix(irisCol, cRim, smoothstep(0.255, 0.278, rIris));

        // Sharp upright vertical slit pupil
        float yNorm = clamp(abs(vIrisPos.y) / 0.215, 0.0, 1.0);
        float slitHalfW = 0.044 * pow(max(0.0, 1.0 - yNorm * yNorm), 0.72);
        float inY = 1.0 - smoothstep(0.205, 0.220, abs(vIrisPos.y));
        float pupil = (1.0 - smoothstep(slitHalfW - 0.007, slitHalfW + 0.006, abs(vIrisPos.x))) * inY;

        diffuseColor.rgb = mix(irisCol, vec3(0.004, 0.002, 0.003), pupil);
        `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // Strong warm golden-yellow & deep orange inner glow matching target.webp
        float rEm = length(vIrisPos.xy);
        float yN = clamp(abs(vIrisPos.y) / 0.215, 0.0, 1.0);
        float sW = 0.044 * pow(max(0.0, 1.0 - yN * yN), 0.72);
        float inYE = 1.0 - smoothstep(0.205, 0.220, abs(vIrisPos.y));
        float pMask = 1.0 - (1.0 - smoothstep(sW - 0.007, sW + 0.006, abs(vIrisPos.x))) * inYE;
        float glowRing = (1.0 - smoothstep(0.11, 0.255, rEm)) * pMask;
        totalEmissiveRadiance += mix(vec3(1.00, 0.20, 0.006), vec3(1.55, 1.00, 0.06), 1.0 - smoothstep(0.04, 0.16, rEm)) * glowRing * 1.45;
        `,
      )
  }
  return mat
}
