// Set 27 · Climbing hill and slide — soft padded 3-ring hill with stitched seams, leaf/shell/hand/star holds, rolled-side tongue slide, yellow landing mat, and dual lamp posts.
import {limb} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const RING1 = '#2c8a62'
const RING2 = '#68c478'
const RING3 = '#e69864'
const TOP_PAD = '#b078dc'
const SEAM = '#f2e8d2'
const STEP_GOLD = '#f0c646'
const SLIDE_DARK = '#7244b0'
const SLIDE_CHUTE = '#c496f0'
const SLIDE_RIM = '#945fd0'
const POST_GOLD = '#e4ae42'
const LAMP_GLOW = '#fff0a8'
const HOLD_LEAF = '#48b858'
const HOLD_SHELL = '#e86888'
const HOLD_HAND = '#f4c842'
const HOLD_STAR = '#4eb8e4'

// Padded ring with soft pillowed profile & horizontal + radial stitched seams
function paddedRing(b, y0, y1, rOut, rIn, color, n = 14) {
  const ym = (y0 + y1) * 0.5
  const bulge = 0.06
  b.lathe([
    [rOut - 0.04, y0],
    [rOut + bulge, ym],
    [rOut - 0.02, y1 - 0.03],
    [rOut - 0.1, y1],
    [rIn, y1],
  ], 0, 0, 0, {n, c: [shaded(color, 0.14), sunlit(color, 0.06)]})
  // Stitched seam ring lying flat around the padded lip (rx: PI / 2!)
  b.ring(rOut - 0.03, 0.02, 0, y1 - 0.02, 0, {n, m: 4, rx: PI / 2, c: SEAM})
  // Radial stitched seam cords on the outer cushion
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2 + 0.25
    const p0 = [(rOut - 0.02) * cos(a), y0 + 0.03, (rOut - 0.02) * sin(a)]
    const p1 = [(rOut + bulge) * cos(a), ym, (rOut + bulge) * sin(a)]
    const p2 = [(rOut - 0.09) * cos(a), y1, (rOut - 0.09) * sin(a)]
    b.bar([p0, p1, p2], 0.017, {n: 4, seg: 4, c: SEAM})
  }
}

// Four distinct playful climbing holds (all fat & rounded, lean tris, clearly readable)
function leafHold(b, x, y, z, a) {
  b.at(x, y, z, a, () => {
    b.ball(0.11, 0, 0.02, 0, {c: HOLD_LEAF, s: [1.35, 0.55, 0.9], detail: 0})
    b.ball(0.072, 0.08, 0.03, 0, {c: sunlit(HOLD_LEAF, 0.16), s: [1.2, 0.5, 0.7], detail: 0})
  })
}

function shellHold(b, x, y, z, a) {
  b.at(x, y, z, a, () => {
    b.ball(0.115, 0, 0.02, 0, {c: HOLD_SHELL, s: [1.25, 0.55, 1.0], detail: 0})
    for (const dx of [-0.06, 0, 0.06]) {
      b.ball(0.048, dx, 0.04, -0.05, {c: sunlit(HOLD_SHELL, 0.2), s: [0.8, 0.55, 1.2], detail: 0})
    }
  })
}

function handHold(b, x, y, z, a) {
  b.at(x, y, z, a, () => {
    b.ball(0.095, 0, 0.02, 0, {c: HOLD_HAND, s: [1.1, 0.55, 1.0], detail: 0})
    for (const dx of [-0.065, -0.022, 0.022, 0.065]) {
      b.ball(0.034, dx, 0.03, -0.078, {c: sunlit(HOLD_HAND, 0.14), s: [0.85, 0.55, 1.2], detail: 0})
    }
  })
}

function starHold(b, x, y, z, a) {
  b.at(x, y, z, a, () => {
    b.ball(0.085, 0, 0.02, 0, {c: HOLD_STAR, s: [1.0, 0.55, 1.0], detail: 0})
    for (let i = 0; i < 5; i++) {
      const sa = (i / 5) * PI * 2
      b.ball(0.045, cos(sa) * 0.088, 0.02, sin(sa) * 0.088, {c: sunlit(HOLD_STAR, 0.16), s: [1.0, 0.55, 1.0], detail: 0})
    }
  })
}

// Smooth continuous curved slide chute + thick underside with tongue-like flared end (CCW outward winding!)
function smoothChute(b, pts) {
  const quad = (p0, p1, p2, p3, c) => {
    b.tri(p0, p1, p2, {c})
    b.tri(p0, p2, p3, {c})
  }
  const rows = pts.map(([x, y, z], i) => {
    const t = i / (pts.length - 1)
    const hw = 0.38 + (t > 0.7 ? (t - 0.7) * 0.52 : 0) // wide tongue flare at end
    const thick = 0.15
    return {
      tl: [x - hw, y + 0.03, z],
      tm: [x, y - 0.02, z],
      tr: [x + hw, y + 0.03, z],
      bl: [x - hw * 0.92, y - thick, z],
      br: [x + hw * 0.92, y - thick, z],
    }
  })
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i], d = rows[i + 1]
    // Top glossy concave chute (CCW from above: +Y normal!)
    quad(a.tl, a.tm, d.tm, d.tl, SLIDE_CHUTE)
    quad(a.tm, a.tr, d.tr, d.tm, sunlit(SLIDE_CHUTE, 0.07))
    // Outer dark purple sides & belly (CCW from outside!)
    quad(a.bl, d.bl, d.tl, a.tl, SLIDE_DARK)
    quad(a.tr, d.tr, d.br, a.br, SLIDE_DARK)
    quad(a.br, d.br, d.bl, a.bl, shaded(SLIDE_DARK, 0.18))
  }
  // Close top & bottom ends
  const f = rows[0], e = rows[rows.length - 1]
  quad(f.bl, f.tl, f.tr, f.br, SLIDE_DARK)
  quad(e.tl, e.bl, e.br, e.tr, SLIDE_DARK)
}

export default b => {
  const cz = -0.95
  b.at(0, 0, cz, 0, () => {
    // 1. Three padded rings (exact tops 0.45 / 0.75 / 1.05) + puffy purple top cushion (1.34)
    paddedRing(b, 0.0, 0.45, 2.02, 1.54, RING1, 16)
    paddedRing(b, 0.43, 0.75, 1.58, 1.1, RING2, 14)
    paddedRing(b, 0.73, 1.05, 1.14, 0.66, RING3, 12)
    b.lathe([
      [0.68, 1.03],
      [0.72, 1.18],
      [0.66, 1.3],
      [0.54, 1.33],
      [0, 1.34],
    ], 0, 0, 0, {n: 12, c: [shaded(TOP_PAD, 0.12), sunlit(TOP_PAD, 0.08)]})
    b.ring(0.67, 0.022, 0, 1.28, 0, {n: 12, m: 4, rx: PI / 2, c: SEAM})

    // 2. Three fat rounded yellow climbing steps on front-left (exact tops 0.31 / 0.61 / 0.91, bottom on y = 0)
    const steps = [
      [-1.78, 0.155, -0.78, 0.64, 0.31, 0.48],
      [-1.34, 0.45, -0.58, 0.6, 0.32, 0.46],
      [-0.92, 0.75, -0.38, 0.54, 0.32, 0.44],
    ]
    for (const [sx, sy, sz, sw, sh, sd] of steps) {
      b.at(sx, sy, sz, -0.42, () => {
        b.chamfer(sw, sh, sd, 0, 0, 0, {r: 0.08, c: [shaded(STEP_GOLD, 0.12), sunlit(STEP_GOLD, 0.08)]})
        b.chamfer(sw - 0.12, 0.04, sd - 0.12, 0, sh * 0.5, 0, {r: 0.02, c: SEAM})
      })
    }

    // 3. Playful climbing holds (leaf, shell, hand, star) distributed across the 3 rings
    const holds = [
      [leafHold, 1.82, 0.46, -2.1],
      [shellHold, 1.82, 0.46, -1.2],
      [starHold, 1.82, 0.46, -0.3],
      [handHold, 1.82, 0.46, 2.3],
      [handHold, 1.38, 0.76, -1.75],
      [leafHold, 1.38, 0.76, -0.75],
      [shellHold, 1.38, 0.76, 0.15],
      [starHold, 1.38, 0.76, 2.6],
      [starHold, 0.92, 1.06, -1.55],
      [handHold, 0.92, 1.06, -0.45],
      [leafHold, 0.92, 1.06, 2.4],
    ]
    for (const [fn, rad, hy, ang] of holds) {
      fn(b, cos(ang) * rad, hy, sin(ang) * rad, -ang)
    }

    // 4. Two brass lamp posts + soft arched handrail on the top cushion (total height ~2.14m)
    for (const sx of [-0.52, 0.52]) {
      b.cyl(0.042, 0.74, sx, 1.66, -0.18, {r2: 0.034, n: 8, c: [shaded(POST_GOLD, 0.15), POST_GOLD]})
      b.ball(0.065, sx, 1.32, -0.18, {c: SEAM, detail: 0})
      b.ball(0.11, sx, 2.03, -0.18, {c: LAMP_GLOW, glow: true, detail: 1})
      b.ring(0.09, 0.022, sx, 1.96, -0.18, {n: 8, m: 4, rx: PI / 2, c: POST_GOLD})
    }
    b.bar([
      [-0.52, 1.9, -0.18],
      [-0.26, 2.0, -0.18],
      [0, 2.03, -0.18],
      [0.26, 2.0, -0.18],
      [0.52, 1.9, -0.18],
    ], 0.032, {n: 6, seg: 8, c: SEAM})

    // 5. Soft purple slide sweeping back (+z) with thick rolled sides, solid glossy chute & tongue-like flare
    const chutePts = [
      [0.0, 1.3, 0.52],
      [0.22, 1.18, 1.12],
      [0.4, 0.9, 1.78],
      [0.36, 0.54, 2.42],
      [0.18, 0.28, 2.96],
      [0.06, 0.19, 3.28],
    ]
    smoothChute(b, chutePts)
    // Soft tongue-like rounded tip at the slide end (meets landing mat top y = 0.22)
    b.lathe([[0.48, 0.04], [0.5, 0.1], [0.44, 0.14], [0, 0.15]], 0.06, 0.05, 3.24, {n: 12, c: SLIDE_CHUTE})
    // Thick rolled bumper rails along both sides of the slide
    for (const side of [-1, 1]) {
      const railPts = chutePts.map(([x, y, z], idx) => [
        x + side * (idx === chutePts.length - 1 ? 0.46 : 0.41),
        y + (idx === chutePts.length - 1 ? 0.04 : 0.13),
        z,
      ])
      limb(b, railPts, [0.135, 0.135, 0.135, 0.125, 0.115, 0.095], {n: 7, c: [SLIDE_RIM, sunlit(SLIDE_RIM, 0.14)]})
    }
    // Plump round yellow foam landing mat at the foot of the slide (top = 0.22m, bottom on y = 0)
    b.lathe([
      [0.64, 0.0],
      [0.68, 0.11],
      [0.62, 0.2],
      [0, 0.22],
    ], 0.06, 0.0, 3.38, {n: 12, c: [shaded(STEP_GOLD, 0.12), sunlit(STEP_GOLD, 0.08)]})
    b.ring(0.63, 0.02, 0.06, 0.19, 3.38, {n: 12, m: 4, rx: PI / 2, c: SEAM})
  })
}
