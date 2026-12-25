// Procedural geometry & checkered purse shader builders for Grin Theatre's star of the evening.
import {T, PI, TAU, turned, tube, ball, ring, block} from '../../../../style/pbr/kit.mjs'

/** Helper: evaluate a point on the pear-shaped doll head surface for normalized height v in [0..1] and angle th. */
export function headSurfacePt(v, th, {height = 1.26, maxR = 0.60, outset = 0} = {}) {
  const s = Math.sin(v * PI)
  const bulb = 0.56 + 0.62 * Math.pow(v, 0.70) // wider at top, slender chin
  const rBase = maxR * Math.pow(Math.max(0.0001, s), 0.72) * bulb
  const c = Math.cos(th)
  const sn = Math.sin(th)
  let py = (v - 0.5) * height
  if (v > 0.86 && sn > 0.2) {
    py -= (v - 0.86) * 0.26 * Math.max(0, sn) * Math.exp(-(c * c) * 6)
  }
  const rx = rBase * 1.04 + outset
  const rz = rBase * 0.92 + outset
  return [c * rx, py, sn * rz]
}

/**
 * Build the longer, wider-at-top turned pear porcelain head with a sculpted vertical mouth recess.
 */
export function buildDollHead({height = 1.26, maxR = 0.60, segs = 30, rings = 22} = {}) {
  const pos = []
  const idx = []

  for (let i = 0; i <= rings; i++) {
    const v = i / rings
    for (let j = 0; j < segs; j++) {
      const th = (j / segs) * TAU
      const sn = Math.sin(th)
      let [px, py, pz] = headSurfacePt(v, th, {height, maxR})

      // Vertical mouth recess along front center (cleanly above chin so no dark ring at neck)
      if (sn > 0.5 && v > 0.16 && v < 0.90) {
        const mv = (v - 0.53) / 0.37
        const mouthOpen = Math.max(0, 1 - mv * mv)
        const halfW = 0.125 * Math.pow(mouthOpen, 0.75)
        const distX = Math.abs(px)
        if (distX < halfW * 1.45) {
          const t = Math.max(0, 1 - distX / (halfW * 1.45))
          pz -= t * t * 0.18 * mouthOpen
        }
      }
      pos.push(px, py, pz)
    }
  }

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
 * Build a dozen fine branching brown porcelain cracks (4–6 mm thick) hugging the pear head surface.
 */
export function buildHeadCracks({height = 1.26, maxR = 0.60} = {}) {
  const geoms = []
  const pt = (v, th) => headSurfacePt(v, th, {height, maxR, outset: 0.002})

  // 12 branching hairline porcelain crack paths across forehead, temples, cheeks, and chin
  const paths = [
    // Left forehead & temple cracks
    [[0.86, 1.80], [0.76, 1.92], [0.68, 2.08], [0.58, 2.22]],
    [[0.76, 1.92], [0.72, 1.76], [0.64, 1.70]],
    [[0.80, 2.20], [0.70, 2.34], [0.56, 2.46]],
    // Left cheek & jaw cracks
    [[0.46, 2.02], [0.36, 2.14], [0.24, 2.20]],
    [[0.36, 2.14], [0.30, 1.92], [0.22, 1.82]],
    [[0.52, 2.38], [0.40, 2.44], [0.28, 2.36]],
    // Right forehead & temple cracks
    [[0.86, 1.34], [0.75, 1.20], [0.66, 1.04], [0.56, 0.90]],
    [[0.75, 1.20], [0.70, 1.36], [0.62, 1.42]],
    [[0.78, 0.94], [0.68, 0.80], [0.54, 0.68]],
    // Right cheek & jaw cracks
    [[0.44, 1.12], [0.34, 0.98], [0.22, 0.92]],
    [[0.34, 0.98], [0.28, 1.20], [0.20, 1.32]],
    [[0.50, 0.76], [0.38, 0.70], [0.26, 0.80]],
  ]

  for (const pList of paths) {
    const pts = pList.map(([v, th]) => pt(v, th))
    geoms.push(tube(pts, 0.005, {n: 4, steps: 6}))
  }
  return geoms
}

/**
 * Build the vertical head mouth: dark cavity, wet dark-red gum rim (~3 cm thick),
 * and two neat rows of large, pointed, bright ivory teeth (2x bigger so they read clearly from the seats).
 */
export function buildHeadMouth({height = 1.26, maxR = 0.60} = {}) {
  const cavity = new T.SphereGeometry(1, 14, 14)
  cavity.scale(0.115, 0.43, 0.10)
  cavity.translate(0, 0.04, 0.42)

  // Wet dark-red gum rim ~3 cm thick (r = 0.028) cleanly framing the vertical mouth (above the chin)
  const lipPts = []
  const steps = 26
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * TAU
    const c = Math.cos(th)
    const s = Math.sin(th)
    const pinch = 1 - 0.18 * s * s
    const lx = c * 0.130 * pinch
    const ly = 0.04 + s * 0.44
    const v = Math.max(0.16, Math.min(0.90, ly / height + 0.5))
    const [, , zCenter] = headSurfacePt(v, PI / 2, {height, maxR})
    const [xSide] = headSurfacePt(v, 0, {height, maxR})
    const lz = zCenter * Math.sqrt(Math.max(0.25, 1 - (lx / Math.max(0.15, xSide)) ** 2))
    lipPts.push([lx, ly, lz])
  }
  const gumRim = tube(lipPts, 0.028, {n: 8, steps: 28, closed: true})

  // Two neat rows of 9 big, pointed, bright ivory teeth (2x bigger than Round 1!)
  const teeth = []
  const count = 9
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count
    const mv = u * 2 - 1
    const open = Math.max(0.22, 1 - mv * mv)
    const ly = 0.04 + mv * 0.37
    const v = Math.max(0.18, Math.min(0.88, ly / height + 0.5))
    const [, , zCenter] = headSurfacePt(v, PI / 2, {height, maxR})
    const lx = 0.125 * Math.pow(open, 0.72)

    for (const sgn of [-1, 1]) {
      const len = 0.082 + 0.055 * open
      const rad = 0.028 + 0.014 * open
      const tGeo = new T.ConeGeometry(rad, len, 7)
      tGeo.rotateZ(sgn * (PI / 2))
      tGeo.translate(sgn * (lx - len * 0.28), ly, zCenter * 0.97)
      teeth.push(tGeo)
    }
  }

  return {cavity, gumRim, teeth}
}

/**
 * Helper: build a wide, thin wavy cloth ribbon tail (6–9 cm wide) with a frayed/notched tip.
 */
function buildWavyRibbonTail(pts, w0, w1, thick = 0.012, flip = false) {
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
    pos.push(
      x + nx * w, y + ny * w, z + thick * 0.5,
      x - nx * w, y - ny * w, z + thick * 0.5,
      x - nx * w, y - ny * w, z - thick * 0.5,
      x + nx * w, y + ny * w, z - thick * 0.5,
    )
  }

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

  // Frayed swallowtail / notched ribbon tip (two small pointed forks at the end!)
  const last = pts[n - 1]
  const prev = pts[n - 2]
  const tx = last[0] - prev[0]
  const ty = last[1] - prev[1]
  const len = Math.hypot(tx, ty) || 1
  const ux = tx / len
  const uy = ty / len
  const nx = -uy
  const ny = ux
  const hw = w1 * 0.5
  const forkLen = 0.075
  const base = (n - 1) * 4

  const tipA = pos.length / 3
  pos.push(last[0] + ux * forkLen + nx * hw * 0.7, last[1] + uy * forkLen + ny * hw * 0.7, last[2])
  const tipB = pos.length / 3
  pos.push(last[0] + ux * forkLen - nx * hw * 0.7, last[1] + uy * forkLen - ny * hw * 0.7, last[2])
  const midNotch = pos.length / 3
  pos.push(last[0] - ux * 0.02, last[1] - uy * 0.02, last[2])

  idx.push(base + 0, tipA, midNotch, base + 1, midNotch, tipB)
  idx.push(base + 3, midNotch, tipA, base + 2, tipB, midNotch)

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/**
 * Build one hair bow with two full ribbon loops, a knot, and three wide waving frayed cloth tails (6–9 cm wide).
 */
export function buildPigtailBunch(side = -1) {
  const geoms = []

  // Central bow knot
  const knot = ball(0.062, 1)
  knot.scale(1.15, 0.92, 0.75)
  geoms.push(knot)

  // Two sculpted wide cloth bow loops
  for (const lSgn of [-1, 1]) {
    const loop = ball(0.115, 1)
    loop.scale(1.42, 0.72, 0.42)
    loop.rotateZ(lSgn * -0.32)
    loop.translate(lSgn * 0.125, 0.085, 0.01)
    geoms.push(loop)
  }

  // Three wide, thin waving cloth tails (7–9 cm wide) with frayed swallowtail tips
  const tails = [
    {
      pts: [
        [0, 0, 0.02],
        [side * 0.18, 0.04, 0.04],
        [side * 0.36, -0.04, 0.01],
        [side * 0.52, -0.16, 0.03],
        [side * 0.64, -0.26, 0.01],
      ],
      w0: 0.075,
      w1: 0.090,
    },
    {
      pts: [
        [0, -0.02, 0.00],
        [side * 0.16, -0.08, -0.02],
        [side * 0.32, -0.18, 0.02],
        [side * 0.44, -0.32, -0.01],
        [side * 0.54, -0.44, 0.02],
      ],
      w0: 0.080,
      w1: 0.095,
    },
    {
      pts: [
        [0, -0.03, -0.02],
        [side * 0.12, -0.14, -0.03],
        [side * 0.24, -0.28, -0.01],
        [side * 0.34, -0.44, -0.03],
        [side * 0.40, -0.56, -0.01],
      ],
      w0: 0.070,
      w1: 0.085,
    },
  ]

  for (const t of tails) {
    geoms.push(buildWavyRibbonTail(t.pts, t.w0, t.w1, 0.012, side < 0))
  }
  return geoms
}

/**
 * Build the 25% narrower, 15% shorter vintage gold-silk skirt in 12 deep soft folds,
 * with a gold embroidered band above the hem and a scalloped cream-lace hem edge (no white petticoat).
 */
export function buildFoldedSkirt({
  folds = 12,
  rTop = 0.16,
  rBot = 0.55,
  height = 0.57,
  foldAmp = 0.105,
  scallopAmp = 0.038,
} = {}) {
  const segs = folds * 6 // 72 smooth radial steps
  const rows = 7

  const evalSkirtPt = (v, th, rOff = 0, yOff = 0) => {
    const bell = Math.pow(v, 0.78)
    const wave = Math.cos(th * folds)
    const r = (rTop + (rBot - rTop) * bell) + wave * foldAmp * bell + rOff
    const xFlare = Math.cos(th) < 0 ? 1.12 : 1.0
    const px = Math.cos(th) * r * xFlare
    const pz = Math.sin(th) * r * 0.88
    const sc = v > 0.72 ? Math.abs(wave) * scallopAmp * ((v - 0.72) / 0.28) : 0
    const py = -v * height + sc + yOff
    return [px, py, pz]
  }

  // Main 12-fold silk skirt
  const pos = []
  const idx = []
  for (let i = 0; i <= rows; i++) {
    const v = i / rows
    for (let j = 0; j < segs; j++) {
      const th = (j / segs) * TAU
      pos.push(...evalSkirtPt(v, th))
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
  pos.push(0, -height * 0.75, 0)
  const botBase = rows * segs
  for (let j = 0; j < segs; j++) {
    const jn = (j + 1) % segs
    idx.push(botCenter, botBase + j, botBase + jn)
  }

  const silkSkirt = new T.BufferGeometry()
  silkSkirt.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  silkSkirt.setIndex(idx)
  silkSkirt.computeVertexNormals()

  // Gold embroidered band running along the 12 folds ~6 cm above the hem (v = 0.88)
  const bandPts = []
  for (let j = 0; j <= segs; j++) {
    const th = (j / segs) * TAU
    bandPts.push(evalSkirtPt(0.88, th, 0.012, 0))
  }
  const goldBand = tube(bandPts, 0.015, {n: 6, steps: segs, closed: true})

  // Thin scalloped lace edge strip ONLY along the lower hem (v = 0.94..1.08), no full white petticoat!
  const lPos = []
  const lIdx = []
  for (let i = 0; i <= 2; i++) {
    const v = 0.95 + i * 0.065
    for (let j = 0; j < segs; j++) {
      const th = (j / segs) * TAU
      const scExtra = i === 2 ? -Math.abs(Math.sin(th * folds * 2)) * 0.025 : 0
      lPos.push(...evalSkirtPt(Math.min(1.0, v), th, -0.008 + i * 0.004, -(i * 0.036) + scExtra))
    }
  }
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < segs; j++) {
      const jn = (j + 1) % segs
      const a = i * segs + j
      const b = (i + 1) * segs + j
      const c = (i + 1) * segs + jn
      const d = i * segs + jn
      lIdx.push(a, c, b, a, d, c)
    }
  }
  const laceEdge = new T.BufferGeometry()
  laceEdge.setAttribute('position', new T.Float32BufferAttribute(lPos, 3))
  laceEdge.setIndex(lIdx)
  laceEdge.computeVertexNormals()

  return {silkSkirt, goldBand, laceEdge}
}

/**
 * Build the side waist bow with two wide sculpted loops and two wide hanging ribbon tails.
 */
export function buildWaistBow() {
  const geoms = []
  const knot = ball(0.068, 1)
  geoms.push(knot)

  // Two plump bow loops at her hip
  for (const [dy, rz] of [[0.09, 0.35], [-0.05, -0.25]]) {
    const loop = ball(0.13, 1)
    loop.scale(1.45, 0.68, 0.45)
    loop.rotateZ(rz)
    loop.translate(-0.14, dy, 0.01)
    geoms.push(loop)
  }

  // Two wide hanging ribbon tails flowing down her side
  geoms.push(buildWavyRibbonTail([
    [0, -0.02, 0.01],
    [-0.14, -0.16, 0.02],
    [-0.30, -0.36, -0.01],
    [-0.44, -0.56, 0.01],
  ], 0.085, 0.115, 0.014, true))
  geoms.push(buildWavyRibbonTail([
    [0, -0.04, 0.03],
    [-0.10, -0.20, 0.05],
    [-0.20, -0.42, 0.04],
    [-0.28, -0.64, 0.03],
  ], 0.075, 0.105, 0.014, true))

  return geoms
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

  const palm = ball(0.056, 1)
  palm.scale(1.0, 1.1, 0.65)
  palm.translate(...wrist)
  geoms.push(palm)

  if (pointUp) {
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
 * Build a 30% larger scuffed red Mary-Jane shoe with flat sole resting solidly at y = 0,
 * an ankle strap, and a small cast-gold buckle.
 */
export function buildShoe(turnY = 0) {
  const red = []
  const gold = []

  // Flat leather sole sitting flush on y = 0
  const sole = block(0.24, 0.036, 0.36, 0.012)
  sole.translate(0, 0.018, 0.04)
  red.push(sole)

  // Plump rounded red Mary-Jane toe box & upper
  const toe = ball(0.145, 1)
  toe.scale(0.88, 0.68, 1.38)
  toe.translate(0, 0.095, 0.05)
  red.push(toe)

  // Low heel counter
  const heel = block(0.17, 0.09, 0.15, 0.02)
  heel.translate(0, 0.055, -0.08)
  red.push(heel)

  // Mary-Jane ankle strap across the instep
  const strap = ring(0.115, 0.020, {n: 12, m: 5})
  strap.rotateX(PI / 2 - 0.22)
  strap.translate(0, 0.145, 0.00)
  red.push(strap)

  // Tiny cast-gold buckle on the outer side of the strap
  const buckle = block(0.038, 0.046, 0.046, 0.006)
  buckle.translate(0.115, 0.145, 0.02)
  gold.push(buckle)

  if (turnY) {
    for (const p of red) p.rotateY(turnY)
    for (const p of gold) p.rotateY(turnY)
  }
  return {red, gold}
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
 * Build the theatrical gold lantern cane.
 */
export function buildLanternCane({
  foot = [1.32, 1.05, -10.3],
  lampCenter = [1.37, 2.59, -10.3],
} = {}) {
  const gold = []
  const [fx, fy, fz] = foot
  const [lx, ly, lz] = lampCenter

  const ballY = ly - 0.34
  gold.push(tube([[fx, fy, fz], [lx, ballY, lz]], 0.032, {n: 8, steps: 8}))

  for (const frac of [0.02, 0.35, 0.72, 0.94]) {
    const ry = fy + (ballY - fy) * frac
    const rx = fx + (lx - fx) * frac
    const r = ring(0.042, 0.014, {n: 10, m: 5})
    r.rotateX(PI / 2)
    r.translate(rx, ry, lz)
    gold.push(r)
  }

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

  const ribRx = 0.245
  const ribRy = 0.285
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

  const eq = ring(ribRx, 0.018, {n: 16, m: 6})
  eq.rotateX(PI / 2)
  eq.translate(lx, ly, lz)
  gold.push(eq)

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

  const lampCore = ball(1, 2)
  lampCore.scale(ribRx * 0.86, ribRy * 0.88, ribRx * 0.86)
  lampCore.translate(lx, ly, lz)

  return {gold, lampCore}
}

/**
 * Build the round wooden podium (x from -1.08 to 1.79 -> center x = 0.355, R = 1.435, top y = 1.05, h = 0.35).
 */
export function buildPodium({center = [0.355, 0.70, -10.4], radius = 1.435, height = 0.35} = {}) {
  const [cx, cy, cz] = center
  const wood = []
  const gold = []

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

  const topHoop = ring(radius * 1.01, 0.024, {n: 28, m: 6})
  topHoop.rotateX(PI / 2)
  topHoop.translate(cx, cy + height - 0.03, cz)
  gold.push(topHoop)

  const botHoop = ring(radius * 1.02, 0.020, {n: 28, m: 6})
  botHoop.rotateX(PI / 2)
  botHoop.translate(cx, cy + 0.03, cz)
  gold.push(botHoop)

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
