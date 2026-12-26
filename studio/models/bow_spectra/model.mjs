import {limb} from 'parts'
import {PI, sin, cos} from 'kit'

const STONE = '#6e6c69'
const STONE_HI = '#8d8a85'
const STONE_SH = '#4f4d4a'
const STONE_DK = '#363533'
const WRAP = '#e2dac8'
const WRAP_SH = '#bfb6a2'
const STRAP = '#734b2e'
const STRAP_DK = '#4d301c'
const QUIVER = '#cfe3f0'
const RAINBOW = ['#ff2424', '#ff8514', '#ffe01a', '#26d940', '#1aa8ff', '#3848ff', '#9828f0']

export default b => {
  // Right (-x) braced stone leg standing firmly on y = 0
  limb(b, [
    [-0.18, 0.78, 0.02],
    [-0.26, 0.46, -0.06],
    [-0.38, 0.12, -0.02],
  ], [0.21, 0.17, 0.13], {n: 6, c: [STONE_SH, STONE]})
  // Planted right stone foot + 3 chunky toes touching y = 0
  b.chamfer(0.24, 0.11, 0.30, -0.39, 0.055, -0.06, {r: 0.022, c: [STONE_DK, STONE]})
  for (const tx of [-0.075, 0, 0.075]) {
    b.ball(0.048, -0.39 + tx, 0.045, -0.20, {c: STONE_HI, detail: 0, s: [0.85, 0.8, 1.1]})
  }

  // Left (+x) lunging knee-up stone leg
  limb(b, [
    [0.18, 0.78, 0.02],
    [0.34, 0.88, -0.14],
    [0.42, 0.42, -0.04],
  ], [0.21, 0.18, 0.135], {n: 6, c: [STONE_SH, STONE_HI]})
  // Knee boulder cap
  b.ball(0.16, 0.34, 0.88, -0.16, {c: STONE_HI, detail: 0})
  // Left stone foot (slightly lifted/lunge pose matching ref & before)
  b.chamfer(0.23, 0.11, 0.28, 0.43, 0.34, -0.08, {r: 0.022, c: [STONE_DK, STONE]})
  for (const tx of [-0.07, 0, 0.07]) {
    b.ball(0.045, 0.43 + tx, 0.33, -0.21, {c: STONE_HI, detail: 0, s: [0.85, 0.8, 1.1]})
  }

  // Pelvis & draped cloth loincloth (front & back panels + waistband)
  b.chamfer(0.54, 0.22, 0.38, 0, 0.82, 0.02, {r: 0.04, c: [WRAP_SH, WRAP]})
  // Front & back hanging loincloth folds
  for (const sz of [-1, 1]) {
    b.slab([
      [-0.17, 0.86], [0.17, 0.86], [0.20, 0.56], [0.06, 0.52], [-0.06, 0.56], [-0.20, 0.54],
    ], 0.045, 0, 0, sz * 0.185, {c: sz < 0 ? WRAP : WRAP_SH})
    // Vertical cloth fold creases
    for (const fx of [-0.09, 0.0, 0.09]) {
      limb(b, [[fx, 0.84, sz * 0.21], [fx * 1.15, 0.56, sz * 0.21]], [0.020, 0.016], {n: 4, c: WRAP_SH})
    }
  }

  // Massive faceted stone torso (broad V-tapered chest, back muscles, boulder traps)
  b.chamfer(0.56, 0.32, 0.38, 0, 1.06, 0.02, {r: 0.055, top: [1.22, 1.12], c: [STONE_SH, STONE]})
  b.chamfer(0.76, 0.36, 0.44, 0, 1.36, 0.01, {r: 0.065, top: [0.92, 0.88], c: [STONE, STONE_HI]})
  // Sculpted chest pectorals (front) & shoulder-blade muscle planes (back)
  for (const s of [-1, 1]) {
    b.chamfer(0.30, 0.22, 0.14, s * 0.17, 1.36, -0.18, {r: 0.04, c: STONE_HI, ry: -s * 0.18})
    b.chamfer(0.28, 0.28, 0.14, s * 0.17, 1.34, 0.20, {r: 0.045, c: STONE_SH, ry: s * 0.18})
  }
  // Trapezius ridge rising to the flat cut neck
  b.chamfer(0.52, 0.14, 0.32, 0, 1.56, 0.01, {r: 0.04, top: [0.72, 0.72], c: [STONE, STONE_HI]})

  // NO HEAD, ON PURPOSE: flat cut stone neck plateau with a thin bright glowing rainbow ring!
  b.cyl(0.155, 0.075, 0, 1.65, 0.0, {n: 12, r2: 0.165, c: [STONE_SH, STONE_DK]})
  // Thin glowing rainbow ring wrapping the cut neck rim (7 crisp segments)
  const neckY = 1.675
  for (let i = 0; i < 7; i++) {
    const a0 = -PI * 0.55 + (i * PI * 1.1) / 7
    const a1 = -PI * 0.55 + ((i + 1) * PI * 1.1) / 7
    const r = 0.168
    limb(b, [
      [sin(a0) * r, neckY, -cos(a0) * r],
      [sin(a1) * r, neckY, -cos(a1) * r],
    ], [0.016, 0.016], {n: 4, c: RAINBOW[i], glow: true})
  }
  // Back half of neck rim glow so it's a full ring
  b.ring(0.162, 0.012, 0, neckY, 0, {n: 14, m: 4, rx: PI / 2, c: RAINBOW[4], glow: true})

  // Diagonal leather quiver strap across chest & back + glass prism cylinder on back shoulder
  limb(b, [
    [-0.24, 1.56, -0.12],
    [-0.08, 1.30, -0.25],
    [0.14, 1.04, -0.22],
    [0.24, 0.90, -0.02],
    [0.14, 1.06, 0.24],
    [-0.10, 1.32, 0.26],
    [-0.24, 1.56, 0.12],
  ], [0.042, 0.042, 0.042, 0.042, 0.042, 0.042, 0.042], {n: 4, c: [STRAP_DK, STRAP], flat: 0.45})
  // Buckle on front strap
  b.box(0.085, 0.075, 0.04, -0.06, 1.28, -0.265, {c: STONE_HI, rz: -0.65})
  // Glass prism quiver tube sticking out behind -x shoulder
  b.cyl(0.048, 0.42, -0.28, 1.62, 0.16, {n: 8, rz: 0.45, rx: -0.15, c: QUIVER, glass: true})
  b.ring(0.048, 0.012, -0.37, 1.80, 0.19, {n: 8, m: 4, rx: PI / 2 - 0.15, ry: 0.45, c: STONE_HI})

  // Massive boulder shoulders + arms + cloth-wrapped forearms + big stone fists gripping the rainbow bow!
  // Right arm (-x, reaches down-left to grip lower end of rainbow bow)
  b.ball(0.21, -0.44, 1.40, 0.0, {c: [STONE_SH, STONE_HI], detail: 0})
  limb(b, [[-0.44, 1.38, 0.0], [-0.56, 1.12, -0.04]], [0.16, 0.14], {n: 6, c: [STONE_SH, STONE]})
  // Wrapped forearm (-x)
  limb(b, [[-0.56, 1.12, -0.04], [-0.46, 0.88, -0.22]], [0.145, 0.125], {n: 6, c: [WRAP_SH, WRAP]})
  // Cloth wrap bands on -x forearm
  for (const t of [0.25, 0.55, 0.82]) {
    const wx = -0.56 + 0.10 * t, wy = 1.12 - 0.24 * t, wz = -0.04 - 0.18 * t
    b.ring(0.138 - 0.015 * t, 0.018, wx, wy, wz, {n: 8, m: 4, rx: 0.7, ry: 0.4, c: WRAP_SH})
  }
  // Big stone fist (-x)
  b.chamfer(0.20, 0.20, 0.20, -0.42, 0.80, -0.28, {r: 0.045, c: [STONE_SH, STONE_HI]})

  // Left arm (+x, reaches across-up to grip upper-right end of rainbow bow)
  b.ball(0.21, 0.44, 1.42, 0.0, {c: [STONE_SH, STONE_HI], detail: 0})
  limb(b, [[0.44, 1.40, 0.0], [0.64, 1.36, -0.06]], [0.16, 0.14], {n: 6, c: [STONE_SH, STONE]})
  // Wrapped forearm (+x)
  limb(b, [[0.64, 1.36, -0.06], [0.58, 1.14, -0.24]], [0.145, 0.125], {n: 6, c: [WRAP_SH, WRAP]})
  for (const t of [0.25, 0.55, 0.82]) {
    const wx = 0.64 - 0.06 * t, wy = 1.36 - 0.22 * t, wz = -0.06 - 0.18 * t
    b.ring(0.138 - 0.015 * t, 0.018, wx, wy, wz, {n: 8, m: 4, rx: 0.7, ry: -0.3, c: WRAP_SH})
  }
  // Big stone fist (+x)
  b.chamfer(0.20, 0.20, 0.20, 0.54, 1.08, -0.28, {r: 0.045, c: [STONE_SH, STONE_HI]})

  // SEVEN CLEAN RAINBOW BANDS bent like a bow smoothly between BOTH fists (extending past lower fist just like ref!)
  // Parametric smooth arch in XY plane at z = -0.31
  const steps = 10
  for (let band = 0; band < 7; band++) {
    const off = (3 - band) * 0.026 // outer (red) to inner (violet)
    const pts = []
    for (let i = 0; i <= steps; i++) {
      const u = i / steps // 0 = lower-left tip past -x fist, 1 = upper-right +x fist
      // Smooth curved bow arch
      const baseX = -0.58 + u * 1.14
      const baseY = 0.56 + u * 0.52 + sin(u * PI) * 0.44
      // Approximate normal outward from arch
      const nx = -0.36 + u * 0.55
      const ny = 0.92
      const nl = Math.hypot(nx, ny)
      pts.push([baseX + (nx / nl) * off, baseY + (ny / nl) * off, -0.30 - sin(u * PI) * 0.04])
    }
    limb(b, pts, Array(pts.length).fill(0.016), {n: 4, c: RAINBOW[band], glow: true})
  }
}
