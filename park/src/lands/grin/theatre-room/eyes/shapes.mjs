// Procedural geometry and iris shader builders for Grin Theatre's six watching eyes.
import {T, PI, TAU, tube, ball, block} from '../../../../style/pbr/kit.mjs'

/**
 * Build a thick cast-brass almond-arched petal eyelid shell (5+ cm thick) wrapping a 0.36 m eyeball.
 * Opens wide in a smooth almond arch at the center (`latArch`) and pinches cleanly to the corners.
 */
export function buildLidShell({
  rInner = 0.382,
  thickness = 0.058,
  latArch = 0.72,
  bandWidth = 0.72,
  lonSpan = 1.44,
  lonSegs = 14,
  latSegs = 4,
  xScale = 1.56,
  yScale = 1.14,
  upper = true,
} = {}) {
  const rOuter = rInner + thickness
  const sgn = upper ? 1 : -1
  const pos = []
  const idx = []

  const stride = (latSegs + 1) * (lonSegs + 1)
  for (let side = 0; side < 2; side++) {
    const r = side === 0 ? rOuter : rInner
    for (let i = 0; i <= latSegs; i++) {
      const v = i / latSegs
      for (let j = 0; j <= lonSegs; j++) {
        const u = j / lonSegs
        const c = u * 2 - 1 // -1..+1
        const arch = Math.max(0, 1 - c * c)
        const lat0 = sgn * latArch * arch
        const band = bandWidth * (0.30 + 0.70 * arch)
        const lat = Math.max(-1.44, Math.min(1.44, lat0 + sgn * band * v))
        const lon = c * lonSpan
        const cl = Math.cos(lat)
        const sl = Math.sin(lat)
        const x = Math.sin(lon) * cl * r * xScale
        const y = sl * r * yScale
        const z = Math.cos(lon) * cl * r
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

  // Front lip rim (i = 0) and outer back rim (i = latSegs)
  for (let j = 0; j < lonSegs; j++) {
    pushQuad(at(0, 0, j), at(1, 0, j), at(1, 0, j + 1), at(0, 0, j + 1), flip)
    pushQuad(at(0, latSegs, j), at(0, latSegs, j + 1), at(1, latSegs, j + 1), at(1, latSegs, j), flip)
  }

  // Corner edges (j = 0 and j = lonSegs)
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
 * Build the rolled cast-brass lip along the almond arch + outer brow ridge + rivets + corner curls.
 */
export function buildLidTrim({
  r = 0.428,
  latArch = 0.72,
  bandWidth = 0.72,
  lonSpan = 1.42,
  xScale = 1.56,
  yScale = 1.14,
  lipRadius = 0.042,
  rivetCount = 4,
  upper = true,
  mended = false,
} = {}) {
  const sgn = upper ? 1 : -1
  const geoms = []
  const darkGeoms = []

  const pt = (u, vFrac, rOff = 0, zOff = 0) => {
    const c = u * 2 - 1
    const arch = Math.max(0, 1 - c * c)
    const lat0 = sgn * latArch * arch
    const band = bandWidth * (0.30 + 0.70 * arch)
    const lat = Math.max(-1.42, Math.min(1.42, lat0 + sgn * band * vFrac))
    const lon = c * lonSpan
    const cl = Math.cos(lat)
    const sl = Math.sin(lat)
    const rr = r + rOff
    return [Math.sin(lon) * cl * rr * xScale, sl * rr * yScale, Math.cos(lon) * cl * rr + zOff]
  }

  // Rolled lip along the open almond edge (vFrac = 0)
  const lipPts = []
  for (let i = 0; i <= 12; i++) lipPts.push(pt(i / 12, 0.02, 0.005, 0.015))
  geoms.push(tube(lipPts, lipRadius, {n: 6, steps: 14}))

  // Outer decorative molding ridge along the outer edge of the lid (vFrac = 0.74)
  const ridgePts = []
  for (let i = 0; i <= 10; i++) ridgePts.push(pt(i / 10, 0.74, 0.016, 0.005))
  geoms.push(tube(ridgePts, 0.026, {n: 5, steps: 10}))

  // 3 or 4 cast-brass rivets centered on the lid crescent (vFrac = 0.40)
  for (let k = 0; k < rivetCount; k++) {
    const u = 0.16 + ((k + 0.5) / rivetCount) * 0.68
    const p = pt(u, 0.40, 0.024, 0.010)
    const riv = ball(0.026, 0)
    riv.translate(p[0], p[1], p[2])
    geoms.push(riv)
  }

  // Small decorative spiral curls at both left and right almond corners
  for (const sgnX of [-1, 1]) {
    const base = lipPts[sgnX < 0 ? 0 : lipPts.length - 1]
    const curlPts = [
      [base[0], base[1], base[2]],
      [base[0] + sgnX * 0.08, base[1] + sgn * 0.02, base[2] - 0.01],
      [base[0] + sgnX * 0.12, base[1] + sgn * 0.08, base[2] - 0.015],
      [base[0] + sgnX * 0.075, base[1] + sgn * 0.125, base[2] - 0.008],
      [base[0] + sgnX * 0.032, base[1] + sgn * 0.082, base[2]],
    ]
    geoms.push(tube(curlPts, 0.023, {n: 5, steps: 8}))
  }

  // Sleepy lower-right eye mend: riveted brass patch plate + oversized slotted screw on upper lid
  if (mended) {
    const p = pt(0.48, 0.36, 0.026, 0.018)
    const plate = block(0.22, 0.11, 0.034, 0.008)
    plate.rotateZ(-0.14)
    plate.translate(p[0], p[1], p[2])
    geoms.push(plate)
    const screw = ball(0.042, 0)
    screw.scale(1, 1, 0.55)
    screw.translate(p[0] + 0.01, p[1], p[2] + 0.026)
    darkGeoms.push(screw)
    const slot = block(0.068, 0.013, 0.016, 0.002)
    slot.rotateZ(0.45)
    slot.translate(p[0] + 0.01, p[1], p[2] + 0.042)
    geoms.push(slot)
  }

  return {geoms, darkGeoms}
}

/**
 * Build the static cast-brass back housing bowl + corner hinges + dark recessed corner pockets.
 */
export function buildEyeHousing({r = 0.435, xScale = 1.56, yScale = 1.14} = {}) {
  const gold = []
  const dark = []

  // Back hemisphere bowl so the eye is solid from behind and 3/4 views
  const backBowl = new T.SphereGeometry(r, 10, 6, 0, TAU, 0, PI * 0.56)
  backBowl.rotateX(-PI / 2)
  backBowl.scale(xScale * 0.92, yScale, 0.85)
  gold.push(backBowl)

  // Corner hinge barrels & dark dirt recesses in the almond corners
  for (const sgnX of [-1, 1]) {
    const cx = sgnX * r * xScale * 0.96
    const hinge = ball(0.072, 0)
    hinge.scale(0.85, 0.95, 1.05)
    hinge.translate(cx, 0, 0.04)
    dark.push(hinge)

    const cap = ball(0.052, 0)
    cap.translate(cx + sgnX * 0.05, 0, 0.03)
    gold.push(cap)

    // Dark recessed corner shadow behind the sclera edge ("dark dirt in the corners")
    const nook = ball(0.11, 0)
    nook.scale(1.1, 1.15, 0.65)
    nook.translate(sgnX * 0.50, 0, 0.08)
    dark.push(nook)
  }

  return {gold, dark}
}

/**
 * Build delicate raised crimson veins hugging the outer sclera of the eye.
 * Spooky and cozy, never bloody or gory.
 */
export function buildEyeVeins(R = 0.366, xStretch = 1.0, seed = 1) {
  const rnd = n => {
    const x = Math.sin(seed * 91.3 + n * 217.7) * 43758.5453
    return x - Math.floor(x)
  }
  const geoms = []
  const sph = (lon, lat) => [
    Math.sin(lon) * Math.cos(lat) * R * xStretch,
    Math.sin(lat) * R,
    Math.cos(lon) * Math.cos(lat) * R,
  ]

  // 3 fine branching veins on each side (left & right), curving smoothly along the sclera
  for (const sgn of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const lat0 = (k - 1) * 0.24 + (rnd(k * 7 + (sgn > 0 ? 10 : 0)) - 0.5) * 0.10
      const lonStart = sgn * 1.16
      const lonEnd = sgn * (0.34 + rnd(k * 11 + 3) * 0.14)
      const pts = []
      for (let s = 0; s <= 5; s++) {
        const t = s / 5
        const lon = lonStart + (lonEnd - lonStart) * t
        const lat = lat0 + Math.sin(t * PI * 1.5 + k) * 0.06
        pts.push(sph(lon, lat))
      }
      geoms.push(tube(pts, 0.0044, {n: 4, steps: 6}))
      const forkMid = pts[2]
      const forkEnd = sph(lonEnd + sgn * 0.05, lat0 + (k % 2 ? 0.12 : -0.12))
      geoms.push(tube([forkMid, forkEnd], 0.0032, {n: 4, steps: 3}))
    }
  }
  return geoms
}

/**
 * Build a spherical front cap for the moving iris + upright slit pupil (r = 0.369 m, radius ~0.18 m).
 */
export function buildIrisCap(R = 0.369, maxAngle = 0.53) {
  const g = new T.SphereGeometry(R, 20, 8, 0, TAU, 0, maxAngle)
  g.rotateX(PI / 2)
  return g
}

/**
 * Build a clear wet glass cornea dome covering the front of the eyeball.
 */
export function buildCorneaDome(R = 0.375, xStretch = 1.04) {
  const g = new T.SphereGeometry(R, 14, 8, 0, TAU, 0, PI * 0.48)
  g.rotateX(PI / 2)
  g.scale(xStretch, 1.0, 1.0)
  return g
}

/**
 * Create a procedural 100%-code MeshPhysicalMaterial for the 3-ring iris (amber, orange, dark red)
 * in linear RGB space so it renders rich, fiery, and glowing, with an upright vertical slit pupil.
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
        float fib = 0.5 + 0.5 * sin(ang * 32.0 + sin(ang * 7.0 + rIris * 42.0) * 1.6);
        float fib2 = 0.5 + 0.5 * cos(ang * 19.0 - rIris * 28.0);
        float tex = 0.74 + 0.26 * (fib * 0.65 + fib2 * 0.35);

        // Linear-space saturated colors: glowing golden amber -> vivid orange -> deep dark red
        vec3 cAmber = vec3(1.00, 0.48, 0.02) * tex;
        vec3 cOrange = vec3(0.90, 0.13, 0.005) * tex;
        vec3 cDarkRed = vec3(0.24, 0.008, 0.004) * (0.75 + 0.25 * fib);
        vec3 cRim = vec3(0.05, 0.002, 0.002);

        vec3 irisCol = mix(cAmber, cOrange, smoothstep(0.075, 0.112, rIris));
        irisCol = mix(irisCol, cDarkRed, smoothstep(0.132, 0.162, rIris));
        irisCol = mix(irisCol, cRim, smoothstep(0.172, 0.188, rIris));

        // Sharp upright vertical slit pupil
        float yNorm = clamp(abs(vIrisPos.y) / 0.152, 0.0, 1.0);
        float slitHalfW = 0.032 * pow(max(0.0, 1.0 - yNorm * yNorm), 0.72);
        float inY = 1.0 - smoothstep(0.144, 0.156, abs(vIrisPos.y));
        float pupil = (1.0 - smoothstep(slitHalfW - 0.006, slitHalfW + 0.005, abs(vIrisPos.x))) * inY;

        diffuseColor.rgb = mix(irisCol, vec3(0.005, 0.002, 0.003), pupil);
        `,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // Rich warm amber-orange inner glow matching target.webp (linear RGB)
        float rEm = length(vIrisPos.xy);
        float yN = clamp(abs(vIrisPos.y) / 0.152, 0.0, 1.0);
        float sW = 0.032 * pow(max(0.0, 1.0 - yN * yN), 0.72);
        float inYE = 1.0 - smoothstep(0.144, 0.156, abs(vIrisPos.y));
        float pMask = 1.0 - (1.0 - smoothstep(sW - 0.006, sW + 0.005, abs(vIrisPos.x))) * inYE;
        float glowRing = (1.0 - smoothstep(0.085, 0.172, rEm)) * pMask;
        totalEmissiveRadiance += mix(vec3(0.95, 0.16, 0.006), vec3(1.40, 0.62, 0.025), 1.0 - smoothstep(0.03, 0.11, rEm)) * glowRing * 1.25;
        `,
      )
  }
  return mat
}
