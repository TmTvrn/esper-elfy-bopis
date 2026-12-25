// Procedural geometry & checkered purse shader builders for Grin Theatre's star of the evening.
import {T, PI, TAU, turned, tube, ball, ring, block} from '../../../../style/pbr/kit.mjs'

/**
 * Build the turned pear-shaped porcelain head (1.1 m high, wide above, narrow at chin)
 * with a sculpted vertical mouth recess running down the middle front from brow to chin.
 * Local origin at head center (0, 0, 0) -> chin at y = -0.56, top at y = +0.56.
 */
export function buildDollHead({height = 1.12, maxR = 0.49, segs = 28, rings = 20} = {}) {
  const pos = []
  const idx = []

  // Pear profile radius(v) for v in [0..1] (0 = chin, 1 = crown)
  const pearR = v => {
    // Narrow chin at v=0, full wide forehead around v=0.66, gentle top dome
    const s = Math.sin(v * PI)
    const bulb = 0.62 + 0.56 * Math.pow(v, 0.72)
    return maxR * Math.pow(Math.max(0, s), 0.72) * bulb
  }

  for (let i = 0; i <= rings; i++) {
    const v = i / rings
    const y = (v - 0.5) * height
    const rBase = pearR(v)

    for (let j = 0; j < segs; j++) {
      const th = (j / segs) * TAU
      // th = PI/2 is +Z (front center of face)
      const c = Math.cos(th)
      const s = Math.sin(th)
      let rx = rBase * 1.04
      let rz = rBase * 0.92
      let py = y

      // Gentle subtle heart-dip at the very top-center above the vertical mouth
      if (v > 0.86 && s > 0.2) {
        const dFront = Math.max(0, s)
        py -= (v - 0.86) * 0.28 * dFront * Math.exp(-(c * c) * 6)
      }

      // Vertical mouth recess along front center (th ≈ PI/2, v in 0.12..0.90)
      let px = c * rx
      let pz = s * rz
      if (s > 0.5 && v > 0.10 && v < 0.92) {
        const mv = (v - 0.51) / 0.41 // -1..+1
        const mouthOpen = Math.max(0, 1 - mv * mv)
        const halfW = 0.105 * Math.pow(mouthOpen, 0.75)
        const distX = Math.abs(px)
        if (distX < halfW * 1.45) {
          const t = Math.max(0, 1 - distX / (halfW * 1.45))
          // Indent cleanly into the mouth cavity
          pz -= t * t * 0.16 * mouthOpen
        }
      }

      pos.push(px, py, pz)
    }
  }

  // Winding: +Y × +theta = OUTWARD => (a, b, c) and (a, c, d)
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const jn = (j + 1) % segs
      const a = i * segs + j
      const b = (i + 1) * segs + j
      const c = (i + 1) * segs + jn
      const d = i * segs + jn
      idx.push(a, b, c, a, c, d)
    }
  }

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/**
 * Build the dark inner vertical mouth cavity + two neat rows of tiny ivory teeth
 * lining the split head mouth (local head coordinates).
 */
export function buildHeadMouth() {
  // Dark almond backing inside the open mouth slit
  const cavity = new T.SphereGeometry(1, 14, 14)
  cavity.scale(0.095, 0.42, 0.08)
  cavity.translate(0, 0.02, 0.36)

  // Raised thin crimson lip border around the vertical mouth
  const lipPts = []
  const steps = 24
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * TAU
    const c = Math.cos(th)
    const s = Math.sin(th)
    const pinch = 1 - 0.18 * s * s
    const lx = c * 0.108 * pinch
    const ly = 0.02 + s * 0.43
    // Follow pear head surface Z
    const v = Math.max(0.08, Math.min(0.94, ly / 1.12 + 0.5))
    const rBase = 0.49 * Math.pow(Math.max(0.01, Math.sin(v * PI)), 0.72) * (0.62 + 0.56 * Math.pow(v, 0.72))
    const lz = rBase * 0.90 * Math.sqrt(Math.max(0.2, 1 - (lx / (rBase * 1.04)) ** 2))
    lipPts.push([lx, ly, lz])
  }
  const lipRim = tube(lipPts, 0.016, {n: 6, steps: 28, closed: true})

  // Two neat rows of 11 small ivory teeth pointing inward across the vertical mouth
  const teeth = []
  const count = 11
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count // 0..1
    const mv = u * 2 - 1 // -1..+1
    const open = Math.max(0.15, 1 - mv * mv)
    const ly = 0.02 + mv * 0.37
    const v = Math.max(0.10, Math.min(0.92, ly / 1.12 + 0.5))
    const rBase = 0.49 * Math.pow(Math.max(0.01, Math.sin(v * PI)), 0.72) * (0.62 + 0.56 * Math.pow(v, 0.72))
    const lx = 0.098 * Math.pow(open, 0.75)
    const lz = rBase * 0.89

    for (const sgn of [-1, 1]) {
      const len = 0.042 + 0.032 * open
      const rad = 0.018 + 0.008 * open
      const tGeo = new T.ConeGeometry(rad, len, 6)
      // Point inward toward x = 0: cone points +Y; rotateZ(sgn * PI/2) points -sgn*X
      tGeo.rotateZ(sgn * (PI / 2))
      tGeo.translate(sgn * (lx - len * 0.25), ly, lz)
      teeth.push(tGeo)
    }
  }

  return {cavity, lipRim, teeth}
}

/**
 * Build one jaunty bunch of flat tapered golden-straw ribbons tied with a wide ribbon bow.
 * `side`: -1 for viewer's left, +1 for viewer's right.
 */
export function buildPigtailBunch(side = -1) {
  const geoms = []

  // Helper: build a flat tapered ribbon strip along 3D spine points
  const ribbonStrip = (pts, w0, w1, thick = 0.014) => {
    const n = pts.length
    const pos = []
    const idx = []
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const w = (w0 + (w1 - w0) * t) * 0.5
      const [x, y, z] = pts[i]
      const prev = pts[Math.max(0, i - 1)]
      const next = pts[Math.min(n - 1, i + 1)]
      const tx = next[0] - prev[0]
      const ty = next[1] - prev[1]
      const len = Math.hypot(tx, ty) || 1
      const nx = -ty / len
      const ny = tx / len
      // 4 corners: top-front, bot-front, bot-back, top-back
      pos.push(
        x + nx * w, y + ny * w, z + thick * 0.5,
        x - nx * w, y - ny * w, z + thick * 0.5,
        x - nx * w, y - ny * w, z - thick * 0.5,
        x + nx * w, y + ny * w, z - thick * 0.5,
      )
    }
    const flip = side < 0
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < 4; j++) {
        const jn = (j + 1) % 4
        const a = i * 4 + j
        const b = (i + 1) * 4 + j
        const c = (i + 1) * 4 + jn
        const d = i * 4 + jn
        if (flip) idx.push(a, b, c, a, c, d)
        else idx.push(a, c, b, a, d, c)
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }

  // Center bow knot
  const knot = ball(0.058, 1)
  knot.scale(1.1, 0.9, 0.75)
  geoms.push(knot)

  // Two wide flat bow loops above the knot
  for (const lSgn of [-1, 1]) {
    const loop = ball(0.095, 1)
    loop.scale(1.35, 0.72, 0.42)
    loop.rotateZ(lSgn * -0.35)
    loop.translate(lSgn * 0.11, 0.08, 0.01)
    geoms.push(loop)
  }

  // 5 flat tapered golden-straw ribbons fanning outward
  const ribbons = [
    {ang: 0.28, len: 0.52, droop: -0.16, z: 0.03, w0: 0.082, w1: 0.035},
    {ang: 0.06, len: 0.58, droop: -0.24, z: 0.01, w0: 0.088, w1: 0.038},
    {ang: -0.18, len: 0.55, droop: -0.30, z: -0.01, w0: 0.085, w1: 0.036},
    {ang: -0.44, len: 0.48, droop: -0.34, z: -0.03, w0: 0.078, w1: 0.032},
    {ang: -0.72, len: 0.42, droop: -0.32, z: 0.02, w0: 0.070, w1: 0.028},
  ]
  for (const r of ribbons) {
    const ca = Math.cos(r.ang)
    const sa = Math.sin(r.ang)
    const pts = [
      [0, 0, r.z * 0.4],
      [side * ca * r.len * 0.42, sa * r.len * 0.42 + r.droop * 0.25, r.z],
      [side * ca * r.len * 0.78, sa * r.len * 0.78 + r.droop * 0.72, r.z * 0.8],
      [side * ca * r.len, sa * r.len + r.droop, r.z * 0.5],
    ]
    geoms.push(ribbonStrip(pts, r.w0, r.w1, 0.016))
  }

  return geoms
}

/**
 * Build the wide vintage old-gold silk skirt in 10 deep sculpted folds with a scalloped hem,
 * plus a finely ruffled cream lace petticoat peeking beneath the hem.
 */
export function buildFoldedSkirt({
  folds = 10,
  rTop = 0.18,
  rBot = 0.74,
  height = 0.68,
  foldAmp = 0.150,
  scallopAmp = 0.062,
} = {}) {
  const segs = folds * 8 // 80 smooth radial steps
  const rows = 7

  const makeSkirtGeo = (rScale, yOff, hScale, fCount, fAmp, scAmp) => {
    const pos = []
    const idx = []
    for (let i = 0; i <= rows; i++) {
      const v = i / rows
      const bell = Math.pow(v, 0.76)
      for (let j = 0; j < segs; j++) {
        const th = (j / segs) * TAU
        const wave = Math.cos(th * fCount)
        const r = (rTop + (rBot * rScale - rTop) * bell) + wave * fAmp * bell * rScale
        const xFlare = Math.cos(th) < 0 ? 1.15 : 1.0
        const px = Math.cos(th) * r * xFlare
        const pz = Math.sin(th) * r * 0.86
        const py = yOff - v * height * hScale + (v > 0.68 ? Math.abs(wave) * scAmp * ((v - 0.68) / 0.32) : 0)
        pos.push(px, py, pz)
      }
    }
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < segs; j++) {
        const jn = (j + 1) % segs
        const a = i * segs + j
        const b = (i + 1) * segs + j
        const c = (i + 1) * segs + jn
        const d = i * segs + jn
        idx.push(a, c, b, a, d, c)
      }
    }
    const botCenter = pos.length / 3
    pos.push(0, yOff - height * hScale * 0.75, 0)
    const botBase = rows * segs
    for (let j = 0; j < segs; j++) {
      const jn = (j + 1) % segs
      idx.push(botCenter, botBase + j, botBase + jn)
    }

    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }

  const silkSkirt = makeSkirtGeo(1.0, 0, 1.0, folds, foldAmp, scallopAmp)
  // Finely ruffled cream lace petticoat tucked inside the skirt folds, peeking only beneath the scalloped hem
  const laceHem = makeSkirtGeo(0.84, -0.07, 1.04, folds * 2, foldAmp * 0.30, scallopAmp * 0.45)
  return {silkSkirt, laceHem}
}

/**
 * Build an articulated doll arm (upper arm -> elbow ball -> forearm -> palm -> 4 articulated fingers).
 */
export function buildArticulatedArm(shoulder, elbow, wrist, {openHand = false, pointUp = false} = {}) {
  const geoms = []
  geoms.push(tube([shoulder, elbow], 0.040, {n: 8, steps: 6}))
  geoms.push(tube([elbow, wrist], 0.034, {n: 8, steps: 6}))

  const ej = ball(0.042, 1)
  ej.translate(...elbow)
  geoms.push(ej)

  // Palm
  const palm = ball(0.056, 1)
  palm.scale(1.0, 1.1, 0.65)
  palm.translate(...wrist)
  geoms.push(palm)

  if (pointUp) {
    // Index finger pointing straight up to hold the floating ring of teeth + 3 curled fingers
    const [wx, wy, wz] = wrist
    geoms.push(tube([[wx, wy + 0.03, wz], [wx, wy + 0.21, wz]], 0.017, {n: 6, steps: 4}))
    for (let k = 0; k < 3; k++) {
      const ox = (k - 1) * 0.026
      geoms.push(tube([
        [wx + ox - 0.02, wy + 0.01, wz + 0.02],
        [wx + ox - 0.04, wy - 0.02, wz + 0.05],
        [wx + ox - 0.01, wy - 0.05, wz + 0.03],
      ], 0.015, {n: 5, steps: 4}))
    }
  } else if (openHand) {
    // Graceful theatrical 4-fingered hand splayed outward-right
    const [wx, wy, wz] = wrist
    const angles = [0.46, 0.14, -0.16, -0.48]
    const lens = [0.16, 0.21, 0.19, 0.15]
    for (let k = 0; k < 4; k++) {
      const a = angles[k]
      const l = lens[k]
      geoms.push(tube([
        [wx + 0.03, wy + Math.sin(a) * 0.03, wz],
        [wx + Math.cos(a) * l * 0.55, wy + Math.sin(a) * l * 0.55, wz + 0.01],
        [wx + Math.cos(a) * l, wy + Math.sin(a) * l, wz + 0.02],
      ], 0.016, {n: 5, steps: 4}))
    }
  }

  return geoms
}

/**
 * Build a scuffed red Mary-Jane shoe at local origin (sole at y = 0).
 */
export function buildShoe(turnY = 0) {
  const g = new T.Group()
  const parts = []
  // Rounded toe & heel shoe body
  const toe = ball(0.11, 1)
  toe.scale(0.88, 0.65, 1.38)
  toe.translate(0, 0.072, 0.04)
  parts.push(toe)
  // Low heel block
  const heel = block(0.13, 0.06, 0.12, 0.015)
  heel.translate(0, 0.03, -0.07)
  parts.push(heel)
  // Mary-Jane ankle strap
  const strap = ring(0.088, 0.016, {n: 10, m: 5})
  strap.rotateX(PI / 2 - 0.25)
  strap.translate(0, 0.12, -0.01)
  parts.push(strap)

  if (turnY) {
    for (const p of parts) p.rotateY(turnY)
  }
  void g
  return parts
}

/**
 * Create a procedural 100%-code MeshStandardMaterial for her black-and-white checkered purse.
 */
export function makeCheckeredPurseMaterial() {
  const mat = new T.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.72,
    metalness: 0.05,
  })
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPurseP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPurseP = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPurseP;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Crisp diagonal black-and-cream harlequin checkerboard pattern
        vec2 u = vPurseP.xy * 11.5;
        vec2 rot = vec2(u.x + u.y, u.x - u.y);
        float chk = mod(floor(rot.x) + floor(rot.y), 2.0);
        vec3 darkSq = vec3(0.025, 0.018, 0.020);
        vec3 lightSq = vec3(0.86, 0.72, 0.52);
        diffuseColor.rgb = mix(darkSq, lightSq, chk);
        `,
      )
  }
  return mat
}

/**
 * Build the theatrical gold lantern cane:
 * gold rod from bottom `[x0, y0, z]` up to ovoid 8-ribbed lantern at `[x1, y1, z]` with ball under it.
 */
export function buildLanternCane({
  foot = [1.32, 1.06, -10.3],
  lampCenter = [1.37, 2.59, -10.3],
} = {}) {
  const gold = []
  const [fx, fy, fz] = foot
  const [lx, ly, lz] = lampCenter

  // Slender turned gold shaft from foot up to base of lantern ball
  const ballY = ly - 0.34
  gold.push(tube([[fx, fy, fz], [lx, ballY, lz]], 0.032, {n: 8, steps: 8}))

  // Decorative brass rings along the shaft & ferrule base
  for (const frac of [0.02, 0.35, 0.72, 0.94]) {
    const ry = fy + (ballY - fy) * frac
    const rx = fx + (lx - fx) * frac
    const r = ring(0.042, 0.014, {n: 10, m: 5})
    r.rotateX(PI / 2)
    r.translate(rx, ry, lz)
    gold.push(r)
  }

  // Sculpted gold ball & calyx collar directly under the lantern
  const underBall = ball(0.072, 1)
  underBall.translate(lx, ballY + 0.04, lz)
  gold.push(underBall)

  const cup = turned([
    [0.045, 0],
    [0.095, 0.04],
    [0.14, 0.09],
    [0.12, 0.11],
  ], 12)
  cup.translate(lx, ballY + 0.08, lz)
  gold.push(cup)

  // 8 curved cast-gold vertical ribs wrapping around the glowing lantern core
  const ribRx = 0.245
  const ribRy = 0.275
  for (let k = 0; k < 8; k++) {
    const th = (k / 8) * TAU
    const c = Math.cos(th)
    const s = Math.sin(th)
    const pts = []
    for (let i = 0; i <= 8; i++) {
      const a = -PI * 0.44 + (i / 8) * PI * 0.88
      const rr = Math.cos(a) * ribRx
      const ry = Math.sin(a) * ribRy
      pts.push([lx + c * rr, ly + ry, lz + s * rr])
    }
    gold.push(tube(pts, 0.017, {n: 5, steps: 10}))
  }

  // Equatorial gold hoop around the 8 ribs
  const eq = ring(ribRx, 0.018, {n: 16, m: 6})
  eq.rotateX(PI / 2)
  eq.translate(lx, ly, lz)
  gold.push(eq)

  // Turned gold finial cap on top of the lantern
  const finial = turned([
    [0.13, 0],
    [0.11, 0.03],
    [0.075, 0.07],
    [0.085, 0.11],
    [0.045, 0.15],
    [0.0, 0.18],
  ], 10)
  finial.translate(lx, ly + ribRy - 0.02, lz)
  gold.push(finial)

  // Warm pale glowing ovoid lamp core inside the 8 ribs
  const lampCore = ball(1, 2)
  lampCore.scale(ribRx * 0.86, ribRy * 0.88, ribRx * 0.86)
  lampCore.translate(lx, ly, lz)

  return {gold, lampCore}
}

/**
 * Build the round wooden podium (x from -1.08 to 1.79 -> center x = 0.355, R = 1.435, top y = 1.05, h = 0.35)
 * with a cast-gold rim hoop and vertical side moldings.
 */
export function buildPodium({center = [0.355, 0.70, -10.4], radius = 1.435, height = 0.35} = {}) {
  const [cx, cy, cz] = center
  const wood = []
  const gold = []

  // Turned wooden drum & beveled top deck
  const drum = turned([
    [radius * 1.02, 0],
    [radius * 1.02, 0.05],
    [radius * 0.98, 0.06],
    [radius * 0.98, height - 0.06],
    [radius * 1.01, height - 0.05],
    [radius * 1.01, height - 0.01],
    [radius * 0.99, height],
    [0, height],
  ], 28)
  drum.translate(cx, cy, cz)
  wood.push(drum)

  // Cast-gold hoops around upper & lower rims of the podium
  const topHoop = ring(radius * 1.01, 0.024, {n: 28, m: 6})
  topHoop.rotateX(PI / 2)
  topHoop.translate(cx, cy + height - 0.03, cz)
  gold.push(topHoop)

  const botHoop = ring(radius * 1.02, 0.020, {n: 28, m: 6})
  botHoop.rotateX(PI / 2)
  botHoop.translate(cx, cy + 0.03, cz)
  gold.push(botHoop)

  // Subtle decorative vertical brass strips around the front face of the podium drum
  for (let k = 0; k < 12; k++) {
    const th = (k / 12) * TAU
    const bx = cx + Math.cos(th) * (radius * 0.99)
    const bz = cz + Math.sin(th) * (radius * 0.99)
    const strip = block(0.036, height - 0.10, 0.028, 0.005)
    strip.rotateY(-th + PI / 2)
    strip.translate(bx, cy + height * 0.5, bz)
    gold.push(strip)
  }

  return {wood, gold}
}
