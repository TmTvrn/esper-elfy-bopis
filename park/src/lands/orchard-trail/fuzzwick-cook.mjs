// Sculpted low-poly Fuzzwick camp cook: lit mid-cream layered wool tufts, mint shoulder & feeler tufts,
// kind wide alien muzzle with side whisker-fronds, thick sleeves/apron/belt, rear apron bow & hanging pan, sturdy boots.
import * as T from 'three'
import {builder, PI, tau, sin, cos} from '../../core/prop-kit.mjs'

const WOOL_HI = '#dfc296',
  WOOL_MID = '#c9a472',
  WOOL_LO = '#946d49',
  MUZZLE_HI = '#d8a87e',
  MUZZLE_LO = '#aa744c',
  MINT_HI = '#5ac2a8',
  MINT_MID = '#2e9384',
  MINT_LO = '#195c5a',
  APR_HI = '#dfa24f',
  APR_LO = '#b57432',
  RUSSET = '#8e2d17',
  COPPER = '#a84722',
  GOLD = '#dca23a',
  BOOT_HI = '#783c24',
  BOOT_LO = '#4d2218',
  SOLE = '#2b161a',
  IRON = '#302c3a',
  INK = '#1c1026'

// Fuzzwick local coords are (u right, v up, w front). prop-kit mirrors z, so map (u, v, w) -> (u, v, -w).
const P = (u, v, w) => [u, v, -w]

// Faceted sculpted loft from rings in (u, v, w) space, oriented outward, one flat color per tier.
function loftRings(b, rings, colors, {capBot = true, capTop = true} = {}) {
  const n = rings[0].length
  const mid = [0, 0, 0]
  let cnt = 0
  for (const r of rings)
    for (const p of r) {
      mid[0] += p[0]
      mid[1] += p[1]
      mid[2] += p[2]
      cnt++
    }
  mid[0] /= cnt
  mid[1] /= cnt
  mid[2] /= cnt
  const outTri = (a, c, d, col) => {
    const bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2]
    const cx = d[0] - a[0], cy = d[1] - a[1], cz = d[2] - a[2]
    const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx
    const mx = (a[0] + c[0] + d[0]) / 3 - mid[0]
    const my = (a[1] + c[1] + d[1]) / 3 - mid[1]
    const mz = (a[2] + c[2] + d[2]) / 3 - mid[2]
    if (nx * mx + ny * my + nz * mz >= 0) b.tri(P(...a), P(...c), P(...d), {c: col})
    else b.tri(P(...a), P(...d), P(...c), {c: col})
  }
  for (let k = 0; k < rings.length - 1; k++) {
    const A = rings[k], B = rings[k + 1], col = Array.isArray(colors) ? colors[Math.min(k, colors.length - 1)] : colors
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      outTri(A[i], A[j], B[j], col)
      outTri(A[i], B[j], B[i], col)
    }
  }
  const cap = (ring, col, dy) => {
    const c = [0, 0, 0]
    for (const p of ring) {
      c[0] += p[0]
      c[1] += p[1]
      c[2] += p[2]
    }
    c[0] /= n
    c[1] = c[1] / n + dy
    c[2] /= n
    for (let i = 0; i < n; i++) outTri(ring[i], ring[(i + 1) % n], c, col)
  }
  const cBot = Array.isArray(colors) ? colors[0] : colors
  const cTop = Array.isArray(colors) ? colors.at(-1) : colors
  if (capBot) cap(rings[0], cBot, -0.008)
  if (capTop) cap(rings.at(-1), cTop, 0.008)
}

// Lean sculpted downward-sweeping faceted wool tuft/lock (12 triangles per lock: crisp low-poly fleece wedge!).
function woolTuft(b, root, tip, w, th, cTop, cBot) {
  const a = new T.Vector3(...root),
    e = new T.Vector3(...tip),
    d = e.clone().sub(a)
  const rad = new T.Vector3(root[0] * 0.7 + tip[0] * 0.3, 0, root[2] * 0.7 + tip[2] * 0.3)
  if (rad.lengthSq() < 1e-4) rad.set(0, 0, 1)
  rad.normalize()
  const side = new T.Vector3().crossVectors(d, rad).normalize()
  const out = new T.Vector3().crossVectors(side, d).normalize()
  const pt = (t, su, so) => {
    const q = a.clone().addScaledVector(d, t).addScaledVector(side, su * w).addScaledVector(out, so * th)
    return [q.x, q.y, q.z]
  }
  const top = pt(0, 0, 0.32),
    mL = pt(0.5, -0.52, 0.04),
    mO = pt(0.46, 0, 0.78),
    mR = pt(0.5, 0.52, 0.04),
    mI = pt(0.5, 0, -0.18),
    end = pt(1.0, 0, 0.08)
  const mid = pt(0.48, 0, 0.1)
  const outTri = (p1, p2, p3, col) => {
    const bx = p2[0] - p1[0], by = p2[1] - p1[1], bz = p2[2] - p1[2]
    const cx = p3[0] - p1[0], cy = p3[1] - p1[1], cz = p3[2] - p1[2]
    const nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx
    const mx = (p1[0] + p2[0] + p3[0]) / 3 - mid[0]
    const my = (p1[1] + p2[1] + p3[1]) / 3 - mid[1]
    const mz = (p1[2] + p2[2] + p3[2]) / 3 - mid[2]
    if (nx * mx + ny * my + nz * mz >= 0) b.tri(P(...p1), P(...p2), P(...p3), {c: col})
    else b.tri(P(...p1), P(...p3), P(...p2), {c: col})
  }
  const ringMid = [mL, mO, mR, mI]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    outTri(top, ringMid[i], ringMid[j], i < 2 ? cTop : cBot)
    outTri(ringMid[i], ringMid[j], end, i < 2 ? cBot : WOOL_LO)
  }
}

function ring(u, v, w, ru, rw, n, {flatFront = 0} = {}) {
  return Array.from({length: n}, (_, i) => {
    const a = (tau * i) / n
    const su = sin(a) * ru
    let sw = cos(a) * rw
    if (flatFront && sw > 0) sw *= 1 - flatFront
    return [u + su, v, w + sw]
  })
}

function addSpoonDish(b, u, v, w, s) {
  b.lathe(
    [[0.001, -0.04 * s], [0.1 * s, -0.024 * s], [0.125 * s, 0.008 * s], [0.001, -0.005 * s]],
    u,
    v,
    -w,
    {n: 7, c: ['#6e2b14', '#9c4320'], s: [1, 1, 0.74]},
  )
  b.ring(0.118 * s, 0.009 * s, u, v + 0.015 * s, -w, {c: GOLD, rx: PI / 2, m: 3, n: 8, s: [1, 0.74, 1]})
  for (let i = -1; i <= 1; i++)
    b.ball(0.036 * s, u + 0.052 * s * i, v + (0.046 - 0.008 * i * i) * s, -(w + 0.014 * i * s), {
      c: i ? '#ff9810' : '#ffea42',
      gem: true,
      glow: true,
      s: [0.9, 1.15, 0.9],
    })
}

export function buildFuzzwickCookGeometry() {
  const b = builder()

  // Ground contact shadow disc
  b.cyl(0.42, 0.01, 0, 0.005, 0, {c: '#301d32', n: 10, s: [1, 1, 0.84]})

  // 1. Two sturdy explorer camp boots planted solidly on the floor (y = 0..0.19)
  for (const s of [-1, 1]) {
    const bx = s * 0.2
    b.box(0.22, 0.048, 0.34, bx, 0.024, -0.09, {c: SOLE})
    b.chamfer(0.2, 0.11, 0.3, bx, 0.095, -0.08, {c: [BOOT_LO, BOOT_HI], r: 0.032, top: [0.85, 0.76]})
    b.cyl(0.105, 0.07, bx, 0.165, -0.02, {c: [BOOT_LO, RUSSET], n: 7, r2: 0.112})
    b.box(0.14, 0.022, 0.04, bx, 0.11, -0.225, {c: GOLD})
  }

  // 2. Sculpted pear-shaped wool body core (cinched waist, broad lower fleece tunic, narrow warm neck)
  const coreRings = [
    ring(0, 0.14, 0, 0.41, 0.34, 8),
    ring(0, 0.25, 0, 0.43, 0.35, 8),
    ring(0, 0.48, 0, 0.38, 0.32, 8),
    ring(0, 0.69, 0, 0.32, 0.29, 8),
    ring(0, 0.92, 0, 0.33, 0.3, 8),
    ring(0, 1.13, 0, 0.22, 0.21, 8),
  ]
  loftRings(b, coreRings, [WOOL_LO, WOOL_MID, WOOL_MID, WOOL_LO, WOOL_MID])
  b.ring(0.43, 0.015, 0, 0.16, 0, {c: MINT_MID, rx: PI / 2, m: 3, n: 10, s: [1, 0.82, 1]})

  // 3. Large layered sculptural wool tufts following the body (replaces stacked marshmallow cylinders!)
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9 + 0.2
    const sa = sin(a), ca = cos(a)
    if (ca > 0.72) continue
    woolTuft(
      b,
      [sa * 0.32, 0.67, ca * 0.29],
      [sa * 0.48, 0.17, ca * 0.4],
      0.26,
      0.11,
      i % 2 ? WOOL_HI : WOOL_MID,
      WOOL_LO,
    )
  }
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8 + 0.39
    const sa = sin(a), ca = cos(a)
    woolTuft(
      b,
      [sa * 0.21, 1.14, ca * 0.2],
      [sa * 0.39, 0.74, ca * 0.35],
      0.24,
      0.1,
      ca > 0 ? WOOL_HI : WOOL_MID,
      WOOL_LO,
    )
  }
  // Mint-jade layered shoulder tufts (ONLY on the shoulders — framing front, side, and back!)
  for (const s of [-1, 1]) {
    woolTuft(b, [s * 0.24, 1.16, 0.04], [s * 0.51, 0.93, 0.13], 0.24, 0.1, MINT_HI, MINT_LO)
    woolTuft(b, [s * 0.24, 1.15, -0.06], [s * 0.5, 0.91, -0.15], 0.24, 0.1, MINT_MID, MINT_LO)
    woolTuft(b, [s * 0.22, 1.22, 0.0], [s * 0.45, 1.06, -0.02], 0.2, 0.09, MINT_HI, MINT_MID)
  }

  // 4. Sculpted arms with thick turned-back teal-piped cuffs & wool mittens
  for (const s of [-1, 1]) {
    b.bar(
      [P(s * 0.24, 0.96, 0.02), P(s * 0.42, 0.81, 0.19), P(s * 0.35, 0.93, 0.34)],
      t => 0.125 - 0.022 * t,
      {c: [WOOL_LO, WOOL_HI], n: 6, seg: 4},
    )
    b.cyl(0.118, 0.07, s * 0.36, 0.915, -0.325, {c: [WOOL_LO, WOOL_MID], n: 7, rx: 0.75, rz: -s * 0.35})
    b.ring(0.116, 0.013, s * 0.352, 0.925, -0.342, {c: MINT_MID, m: 3, n: 8, rx: 0.2})
    b.chamfer(0.16, 0.16, 0.15, s * 0.335, 0.97, -0.388, {c: [WOOL_MID, WOOL_HI], r: 0.04})
    b.box(0.08, 0.085, 0.08, s * 0.265, 0.99, -0.415, {c: WOOL_MID})
  }

  // 5. Apron with real 3D thickness, beveled border & embroidered 3-leaf botanical motif
  b.chamfer(0.46, 0.42, 0.042, 0, 0.485, -0.382, {c: [RUSSET, COPPER], r: 0.012, rx: -0.14, top: [0.82, 1]})
  b.box(0.38, 0.35, 0.022, 0, 0.49, -0.402, {c: [APR_LO, APR_HI], rx: -0.14})
  b.bar([P(0, 0.39, 0.422), P(0, 0.59, 0.396)], 0.01, {c: MINT_LO, n: 3, seg: 1})
  for (const s of [-1, 1]) {
    b.tri(P(0, 0.44, 0.422), P(s * 0.11, 0.54, 0.408), P(s * 0.038, 0.525, 0.412), {c: '#4c8e35'})
    b.tri(P(0, 0.49, 0.416), P(s * 0.085, 0.585, 0.402), P(s * 0.028, 0.565, 0.406), {c: '#84b83b'})
  }
  b.tri(P(0, 0.535, 0.41), P(-0.038, 0.62, 0.396), P(0.038, 0.62, 0.396), {c: '#99c944'})

  // 6. Thick 3D leather belt, brass clasp, hanging copper ladle + REAR APRON BOW & HANGING CAMP PAN!
  b.cyl(0.365, 0.072, 0, 0.695, 0, {c: [BOOT_LO, RUSSET], n: 10, s: [1, 1, 0.92]})
  b.ring(0.37, 0.011, 0, 0.725, 0, {c: GOLD, rx: PI / 2, m: 3, n: 10, s: [1, 0.92, 1]})
  b.box(0.095, 0.082, 0.036, 0, 0.698, -0.352, {c: GOLD})
  b.bar([P(-0.15, 0.69, 0.375), P(-0.195, 0.47, 0.445)], 0.018, {c: COPPER, n: 4, seg: 1})
  b.lathe([[0.001, -0.025], [0.068, -0.012], [0.074, 0.012], [0.001, 0.004]], -0.197, 0.476, -0.455, {
    n: 7,
    c: [COPPER, '#d46834'],
    rx: PI / 2,
  })
  b.ring(0.068, 0.009, -0.197, 0.476, -0.472, {c: GOLD, m: 3, n: 8})

  // REAR DETAIL 1: Sculpted knotted apron bow + twin fluttering ribbon tails at center back (w = -0.35)
  b.box(0.085, 0.075, 0.075, 0, 0.695, 0.355, {c: [RUSSET, APR_HI]})
  for (const s of [-1, 1]) {
    b.chamfer(0.145, 0.09, 0.055, s * 0.1, 0.71, 0.368, {c: [APR_LO, APR_HI], r: 0.016, rz: s * 0.24, ry: -s * 0.22})
    b.slab(
      [[-0.032, 0], [0.032, 0], [0.048, -0.25], [0, -0.21], [-0.048, -0.25]],
      0.018,
      s * 0.055,
      0.66,
      0.375,
      {c: [APR_LO, APR_HI], rz: s * 0.22, rx: 0.15},
    )
  }
  // REAR DETAIL 2: Strapped camp skillet/pan hanging diagonally across lower-right back
  b.at(0.14, 0.45, 0.375, 0, () => {
    b.bar([[0.02, 0.25, 0.01], [0.05, 0.16, 0.04]], 0.014, {c: BOOT_LO, n: 3, seg: 1})
    b.box(0.038, 0.2, 0.022, 0.03, 0.16, 0.035, {c: IRON, rz: -0.25})
    b.ring(0.022, 0.007, 0.055, 0.25, 0.035, {c: GOLD, m: 3, n: 6})
    b.cyl(0.165, 0.048, 0, -0.02, 0.032, {c: [IRON, '#464154'], n: 10, rx: PI / 2})
    b.cyl(0.132, 0.02, 0, -0.02, 0.052, {c: [COPPER, '#d47438'], n: 10, rx: PI / 2})
    b.ring(0.165, 0.012, 0, -0.02, 0.012, {c: '#6e6a7e', m: 3, n: 10})
    b.ball(0.018, 0.01, 0.06, 0.06, {c: GOLD, gem: true})
  })

  // 7. Sculpted wool head, layered fleece hood locks around back/cheeks, and drawstring cap
  const headRings = [
    ring(0, 1.15, 0.01, 0.27, 0.24, 8),
    ring(0, 1.32, 0.02, 0.39, 0.33, 8, {flatFront: 0.12}),
    ring(0, 1.5, 0.01, 0.36, 0.31, 8, {flatFront: 0.1}),
    ring(0, 1.65, -0.01, 0.24, 0.22, 8),
  ]
  loftRings(b, headRings, [WOOL_LO, WOOL_MID, WOOL_HI])
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8 + 0.39
    const sa = sin(a), ca = cos(a)
    if (ca > 0.45) continue
    woolTuft(b, [sa * 0.28, 1.56, ca * 0.26], [sa * 0.44, 1.18, ca * 0.38], 0.23, 0.095, WOOL_HI, WOOL_LO)
  }
  // Swept side-parted brow fleece tufts framing the upper face cleanly (no nubs)
  for (const s of [-1, 1]) {
    woolTuft(b, [s * 0.04, 1.63, 0.21], [s * 0.26, 1.52, 0.24], 0.14, 0.06, WOOL_HI, WOOL_MID)
  }

  // Curved wool feelers rising to exact clear-of-sign positions, tipped with faceted mint-jade tufts!
  for (const s of [-1, 1]) {
    const tip = s < 0 ? [-0.204, 2.127, 0.158] : [0.461, 2.127, 0.011]
    const pts =
      s < 0
        ? [P(-0.184, 1.53, 0.138), P(-0.234, 1.764, 0.165), P(-0.238, 2.007, 0.16), P(...tip)]
        : [P(0.186, 1.53, -0.031), P(0.282, 1.776, -0.023), P(0.435, 2.009, -0.01), P(...tip)]
    b.bar(pts, t => 0.044 - 0.008 * t, {c: [WOOL_LO, WOOL_HI], n: 5, seg: 5})
    b.lathe(
      [[0.001, -0.08], [0.065, -0.04], [0.088, 0.01], [0.062, 0.062], [0.001, 0.092]],
      tip[0],
      tip[1],
      -tip[2],
      {n: 6, c: [MINT_LO, MINT_HI]},
    )
    b.ball(0.034, tip[0], tip[1] + 0.04, -tip[2] - 0.045, {c: '#98ffe6', gem: true, glow: true})
  }

  // Drawstring explorer cap sack on crown (y = 1.66..1.96)
  b.lathe(
    [[0.001, 1.64], [0.19, 1.66], [0.185, 1.76], [0.065, 1.88], [0.115, 1.96], [0.001, 1.965]],
    0,
    0,
    0,
    {n: 8, c: [WOOL_LO, WOOL_HI], s: [1, 1, 0.84]},
  )
  b.ring(0.082, 0.016, 0, 1.88, 0, {c: RUSSET, rx: PI / 2, m: 3, n: 8, s: [1, 0.88, 1]})
  for (const s of [-1, 1]) {
    const end = [s * 0.082, 1.77 + 0.02 * s, 0.165]
    b.bar([P(0, 1.88, 0.075), P(...end)], 0.011, {c: RUSSET, n: 3, seg: 1})
    b.ball(0.03, end[0], end[1], -end[2], {c: GOLD, gem: true})
  }

  // 8. Kind alien face: soft wide muzzle, gentle mouth, side whisker-fronds & large warm dark eyes (NO owl beak!)
  b.ball(0.28, 0, 1.35, -0.17, {c: [WOOL_MID, WOOL_HI], s: [1.15, 0.84, 0.62], detail: 0})
  // Soft wide muzzle protruding gently below eyes (clean gentle alien muzzle pad, no pig nostrils, no owl beak)
  b.chamfer(0.25, 0.115, 0.13, 0, 1.275, -0.31, {c: [MUZZLE_LO, MUZZLE_HI], r: 0.045, top: [0.84, 0.85]})
  // Gentle curved smiling mouth + soft lower lip beneath the wide muzzle
  b.bar(
    [P(-0.105, 1.25, 0.345), P(-0.042, 1.216, 0.368), P(0.042, 1.216, 0.368), P(0.105, 1.25, 0.345)],
    0.013,
    {c: '#59241e', n: 3, seg: 4},
  )
  b.box(0.11, 0.032, 0.042, 0, 1.196, -0.344, {c: MUZZLE_LO})
  // Small side whisker-fronds fanning gently from both cheeks (3 tapered alien fronds per side)
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const fy = 1.305 - k * 0.034,
        len = 0.12 - k * 0.012,
        spread = (1 - k) * 0.025
      b.bar(
        [P(s * 0.14, fy, 0.335), P(s * (0.14 + len * 0.58), fy + spread * 0.5, 0.335 - 0.018), P(s * (0.14 + len), fy + spread, 0.31 - 0.03 * k)],
        t => 0.014 * (1 - 0.65 * t),
        {c: [MUZZLE_LO, k === 1 ? MINT_HI : WOOL_HI], n: 3, seg: 2},
      )
    }
    // Large kind dark eyes with sculpted lids, dark ink iris, crisp specular glints
    const ex = s * 0.122, ey = 1.4, ez = 0.295
    b.bar(
      [P(ex - s * 0.068, ey + 0.068, ez + 0.038), P(ex, ey + 0.078, ez + 0.052), P(ex + s * 0.072, ey + 0.056, ez + 0.032)],
      0.018,
      {c: WOOL_LO, n: 3, seg: 2},
    )
    b.ball(0.076, ex, ey, -ez, {c: '#a8764c', s: [1.02, 1.06, 0.58], n: 8})
    b.ball(0.066, ex - s * 0.005, ey, -(ez + 0.022), {c: '#efe3c8', s: [0.98, 1.05, 0.55], n: 8})
    b.ball(0.056, ex - s * 0.015, ey - 0.008, -(ez + 0.044), {c: INK, s: [0.98, 1.06, 0.55], n: 8})
    b.ball(0.016, ex - s * 0.024, ey + 0.018, -(ez + 0.074), {c: '#ffffff', gem: true, glow: true})
    b.ball(0.009, ex + s * 0.008, ey - 0.018, -(ez + 0.072), {c: '#9af4ff', gem: true, glow: true})
    b.ball(0.034, s * 0.2, 1.315, -0.295, {c: '#d47c64', s: [1.2, 0.65, 0.45], gem: true})
  }

  // 9. Keep exact tasting spoon, lower tasting dish, carved wooden tray & glowing trail treats in their places!
  b.bar([P(-0.465, 1.171, 0.404), P(0.37, 1.258, 0.388)], t => 0.014 + 0.006 * t, {c: '#6e341c', n: 5, seg: 2})
  addSpoonDish(b, 0.426, 1.267, 0.391, 1.08)
  addSpoonDish(b, 0.397, 1.054, 0.479, 1.03)
  b.lathe(
    [[0.001, 0], [0.165, 0.01], [0.182, 0.032], [0.155, 0.036], [0.001, 0.028]],
    -0.31,
    1.028,
    -0.475,
    {n: 8, c: ['#5c2d17', '#b5743c'], s: [1, 1, 0.76]},
  )
  b.ring(0.176, 0.009, -0.31, 1.062, -0.475, {c: GOLD, rx: PI / 2, m: 3, n: 10, s: [1, 0.76, 1]})
  for (const [tx, tz, tc] of [
    [-0.07, 0.02, '#ff9a14'],
    [0.01, 0.045, '#ffe14a'],
    [0.075, 0.01, '#ff6624'],
    [-0.02, -0.038, '#ffbc2e'],
    [0.04, -0.04, '#ff8238'],
  ]) {
    b.ball(0.038, -0.31 + tx, 1.088, -(0.475 + tz), {c: tc, gem: true, glow: true, s: [0.9, 1.25, 0.9]})
  }

  return b.done(false)
}

export function buildFuzzwickCookMeshes() {
  const geo = buildFuzzwickCookGeometry()
  const out = []
  if (geo.solid) {
    const m = new T.Mesh(
      geo.solid,
      new T.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 0.78,
        metalness: 0.04,
        side: T.DoubleSide,
      }),
    )
    m.name = 'Fuzzwick · camp cook'
    out.push(m)
  }
  if (geo.glow) {
    const m = new T.Mesh(geo.glow, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
    m.name = 'Fuzzwick · cook treats and eye glints'
    out.push(m)
  }
  return out
}
