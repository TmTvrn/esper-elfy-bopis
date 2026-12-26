import {limb} from 'parts'
import {PI, sin, cos} from 'kit'

const WOOD = '#6e1629'
const WOOD_HI = '#8f2239'
const WOOD_DK = '#4a0c19'
const GOLD = '#cfa030'
const GOLD_HI = '#ebbf4d'
const GOLD_DK = '#8f6916'
const PURPLE = '#6e14b8'
const PURPLE_HI = '#922ee6'
const PURPLE_DK = '#3e076e'
const EYE_CORE = '#ffe873'
const EYE_MID = '#ff951a'
const EYE_RIM = '#c9268a'

export default b => {
  // Four bent wooden feet with gold cuff caps standing firmly on y = 0
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx = sx * 0.45, fz = sz * 0.31
      limb(b, [
        [sx * 0.36, 0.32, sz * 0.24],
        [fx * 0.98, 0.16, fz * 0.98],
        [fx * 1.04, 0.06, fz * 1.04],
      ], [0.095, 0.082, 0.075], {n: 6, c: [WOOD_DK, WOOD_HI]})
      b.chamfer(0.16, 0.08, 0.16, fx * 1.05, 0.04, fz * 1.05, {r: 0.015, c: [GOLD_DK, GOLD_HI]})
    }
  }

  // Lower chest box (y: 0.20..0.56) with REAL hollow purple interior!
  b.chamfer(0.96, 0.10, 0.68, 0, 0.25, 0, {r: 0.018, c: [WOOD_DK, WOOD]})
  b.box(0.84, 0.04, 0.56, 0, 0.315, 0, {c: PURPLE_HI})
  // Four thick wooden walls
  b.box(0.96, 0.30, 0.09, 0, 0.41, -0.295, {c: [WOOD_DK, WOOD]})
  b.box(0.96, 0.30, 0.09, 0, 0.41, 0.295, {c: [WOOD_DK, WOOD]})
  for (const s of [-1, 1]) {
    b.box(0.09, 0.30, 0.62, s * 0.435, 0.41, 0, {c: [WOOD_DK, WOOD]})
  }
  // Inner purple lining panels on all 4 inside walls
  b.box(0.82, 0.24, 0.02, 0, 0.43, -0.245, {c: PURPLE})
  b.box(0.82, 0.24, 0.02, 0, 0.43, 0.245, {c: PURPLE_DK})
  for (const s of [-1, 1]) {
    b.box(0.02, 0.24, 0.50, s * 0.385, 0.43, 0, {c: PURPLE})
  }

  // Broad vertical wood stave planks on front & back of lower chest (5 staves)
  for (let i = -2; i <= 2; i++) {
    const sx = i * 0.175
    b.box(0.145, 0.27, 0.024, sx, 0.405, -0.345, {c: i % 2 === 0 ? WOOD_HI : WOOD})
    b.box(0.145, 0.27, 0.024, sx, 0.405, 0.345, {c: i % 2 === 0 ? WOOD_HI : WOOD})
  }

  // Beveled gold lower chest trim: top rim frame, corner & center straps
  b.chamfer(1.04, 0.068, 0.09, 0, 0.56, -0.325, {r: 0.014, c: [GOLD_DK, GOLD_HI]})
  b.chamfer(1.04, 0.068, 0.09, 0, 0.56, 0.325, {r: 0.014, c: [GOLD_DK, GOLD_HI]})
  for (const s of [-1, 1]) {
    b.chamfer(0.09, 0.068, 0.74, s * 0.475, 0.56, 0, {r: 0.014, c: [GOLD_DK, GOLD_HI]})
    for (const sz of [-1, 1]) {
      b.box(0.095, 0.34, 0.095, s * 0.455, 0.39, sz * 0.315, {c: [GOLD_DK, GOLD]})
    }
    b.box(0.06, 0.05, 0.68, s * 0.475, 0.24, 0, {c: GOLD})
  }
  for (const sz of [-1, 1]) {
    b.box(0.085, 0.34, 0.042, 0, 0.39, sz * 0.352, {c: [GOLD_DK, GOLD_HI]})
  }

  // Lower rim gold teeth (5 along front lip + 2 per side lip) + rivets
  for (let i = -2; i <= 2; i++) {
    const tx = i * 0.185
    limb(b, [[tx, 0.57, -0.345], [tx, 0.69, -0.345]], [0.036, 0.005], {n: 4, c: [GOLD, GOLD_HI]})
    b.ball(0.016, tx, 0.56, -0.375, {c: GOLD_HI, gem: true})
  }
  for (const s of [-1, 1]) {
    for (const tz of [-0.14, 0.08]) {
      limb(b, [[s * 0.495, 0.57, tz], [s * 0.495, 0.67, tz]], [0.032, 0.005], {n: 4, c: [GOLD, GOLD_HI]})
    }
  }

  // Back gold hinges
  for (const s of [-1, 1]) {
    b.chamfer(0.12, 0.14, 0.075, s * 0.28, 0.59, 0.365, {r: 0.014, c: [GOLD_DK, GOLD_HI]})
  }

  // Hinged arched upper lid tilted open ~28° around the back hinge (0, 0.59, 0.34)
  // Using exact hinge rotation: in lid-local space, zL in [-0.68, 0], yL >= 0
  const ang = 0.48
  const ca = cos(ang), sa = sin(ang)
  const lidPt = (x, yL, zL) => [x, 0.59 + yL * ca - zL * sa, 0.34 + yL * sa + zL * ca]

  // Barrel-vaulted arched lid built from 6 clean lofted ribs (exact curved vault + real purple ceiling!)
  const archN = 6
  const outerPts = []
  const innerPts = []
  for (let i = 0; i <= archN; i++) {
    const a = (i * PI) / archN // 0 = front (zL = -0.68), PI = back (zL = 0)
    const zL = -0.34 - cos(a) * 0.34
    const yL = sin(a) * 0.36
    outerPts.push([yL, zL])
    innerPts.push([Math.max(0, yL - 0.075), -0.34 - cos(a) * 0.275])
  }

  // Draw the arched barrel vault as clean wood staves (5 broad staves across the arch) + purple inside
  const halfW = 0.48
  const halfWIn = 0.42
  const quad = (p0, p1, p2, p3, c) => b.tri(p0, p1, p2, {c}).tri(p0, p2, p3, {c})
  for (let i = 0; i < archN; i++) {
    const [y0, z0] = outerPts[i], [y1, z1] = outerPts[i + 1]
    const [iy0, iz0] = innerPts[i], [iy1, iz1] = innerPts[i + 1]
    const col = i % 2 === 0 ? WOOD_HI : WOOD
    // Outer curved wood stave
    quad(lidPt(-halfW, y0, z0), lidPt(halfW, y0, z0), lidPt(halfW, y1, z1), lidPt(-halfW, y1, z1), col)
    // Inner purple arched ceiling (facing downward into mouth)
    quad(lidPt(-halfWIn, iy0, iz0), lidPt(-halfWIn, iy1, iz1), lidPt(halfWIn, iy1, iz1), lidPt(halfWIn, iy0, iz0), i % 2 === 0 ? PURPLE : PURPLE_DK)
    // End-cap triangles on left & right sides
    const cL = lidPt(-halfW, 0, -0.34), cR = lidPt(halfW, 0, -0.34)
    b.tri(cL, lidPt(-halfW, y1, z1), lidPt(-halfW, y0, z0), {c: WOOD_DK})
    b.tri(cR, lidPt(halfW, y0, z0), lidPt(halfW, y1, z1), {c: WOOD_DK})
  }
  // Underside rim thickness (front lip of lid)
  quad(lidPt(-halfW, 0, -0.68), lidPt(-halfWIn, 0, -0.615), lidPt(halfWIn, 0, -0.615), lidPt(halfW, 0, -0.68), GOLD_DK)

  // Three raised beveled gold bands arching smoothly over the barrel lid + rivets
  for (const bx of [-0.46, 0, 0.46]) {
    const bandPts = outerPts.map(([yL, zL]) => lidPt(bx, yL + 0.025, zL))
    limb(b, bandPts, Array(bandPts.length).fill(0.044), {n: 4, c: [GOLD_DK, GOLD_HI], flat: 0.6})
    for (const idx of [1, 3, 5]) {
      const rp = lidPt(bx, outerPts[idx][0] + 0.055, outerPts[idx][1])
      b.ball(0.016, rp[0], rp[1], rp[2], {c: GOLD_HI, gem: true})
    }
  }

  // Front & side gold rim strips on lid + hanging upper gold teeth
  const rimF0 = lidPt(-0.50, 0.01, -0.68), rimF1 = lidPt(0.50, 0.01, -0.68)
  limb(b, [rimF0, rimF1], [0.046, 0.046], {n: 4, c: [GOLD_DK, GOLD_HI]})
  for (const sx of [-1, 1]) {
    limb(b, [lidPt(sx * 0.48, 0.01, -0.68), lidPt(sx * 0.48, 0.01, 0)], [0.042, 0.042], {n: 4, c: [GOLD_DK, GOLD]})
  }
  for (let i = -2; i <= 2; i++) {
    const tx = i * 0.19
    limb(b, [lidPt(tx, 0.0, -0.685), lidPt(tx, -0.115, -0.685)], [0.036, 0.005], {n: 4, c: [GOLD, GOLD_HI]})
  }

  // Two big round glowing lamp eyes in riveted gold frames on the front slope of the lid!
  for (const sx of [-1, 1]) {
    const ep = lidPt(sx * 0.23, 0.22, -0.62)
    b.at(ep[0], ep[1], ep[2], 0, () => {
      b.lathe([[0.125, 0], [0.132, 0.032], [0.110, 0.056], [0, 0.056]], 0, 0, 0, {n: 8, rx: PI / 2 + ang - 0.35, c: [GOLD_DK, GOLD_HI]})
      b.lathe([[0.098, 0], [0.095, 0.025], [0, 0.032]], 0, 0.008, -0.042, {n: 8, rx: PI / 2 + ang - 0.35, c: EYE_RIM, glow: true})
      b.lathe([[0.078, 0], [0.066, 0.028], [0.035, 0.044], [0, 0.048]], 0, 0.012, -0.056, {n: 8, rx: PI / 2 + ang - 0.35, c: [EYE_MID, EYE_CORE], glow: true})
    })
  }
}
