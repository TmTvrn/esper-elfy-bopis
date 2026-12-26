import {loft, limb, wheel} from 'parts'

const BODY = '#f5993d'
const BODY_SH = '#d47822'
const CHASSIS = '#36485c'
const CHASSIS_DARK = '#243140'
const MAST_OUT = '#2d3745'
const MAST_IN = '#7c8999'
const FORK = '#ccd4df'
const FORK_SH = '#8c96a3'
const TIRE = '#21252e'
const HUB = '#bfc8d4'
const SEAT = '#3bc2b0'
const SEAT_SH = '#238a7d'
const BEACON = '#ffd038'
const YELLOW = '#f2c12e'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

function taperedFork(b, x) {
  b.box(0.13, 0.44, 0.052, x, 0.36, -0.585, {c: FORK_SH})
  b.box(0.13, 0.13, 0.095, x, 0.175, -0.605, {c: FORK_SH})
  const hw = 0.065
  const z0 = -0.605, z1 = -1.555
  const yBot = 0.11
  const yTop0 = 0.24, yTop1 = 0.17
  const L0t = [x - hw, yTop0, z0], R0t = [x + hw, yTop0, z0]
  const L1t = [x - hw, yTop1, z1], R1t = [x + hw, yTop1, z1]
  const L0b = [x - hw, yBot, z0], R0b = [x + hw, yBot, z0]
  const L1b = [x - hw, yBot, z1], R1b = [x + hw, yBot, z1]
  quad(b, L1t, R1t, R0t, L0t, FORK)
  quad(b, L0b, R0b, R1b, L1b, FORK_SH)
  quad(b, L0t, L0b, L1b, L1t, FORK_SH)
  quad(b, R1t, R1b, R0b, R0t, FORK_SH)
  quad(b, L1t, L1b, R1b, R1t, FORK)
}

export default b => {
  // === FOUR HEAVY-DUTY FORKLIFT WHEELS (bottom at y = 0.05 matching before) ===
  for (const s of [-1, 1]) {
    wheel(b, s * 0.44, 0.05, -0.14, 0.18, 0.12, {tire: TIRE, hub: HUB, n: 7})
    wheel(b, s * 0.39, 0.05, 0.72, 0.145, 0.10, {tire: TIRE, hub: HUB, n: 6})
  }

  // === CHASSIS & ROUNDED SHELL COUNTERWEIGHT ===
  b.box(0.96, 0.16, 1.32, 0, 0.25, 0.27, {c: CHASSIS_DARK})
  b.box(1.04, 0.08, 1.24, 0, 0.21, 0.36, {c: TIRE})
  for (const s of [-1, 1]) {
    b.box(0.18, 0.32, 0.76, s * 0.42, 0.48, 0.16, {c: [BODY_SH, BODY]})
  }
  loft(b, [
    [0.26, 0.48, 0.30, 0.74],
    [0.44, 0.51, 0.33, 0.76],
    [0.68, 0.49, 0.31, 0.74],
    [0.82, 0.42, 0.25, 0.70],
  ], {n: 10, c: [BODY_SH, BODY]})
  b.box(0.56, 0.14, 0.04, 0, 0.48, 1.07, {c: CHASSIS_DARK})
  for (const s of [-1, 1]) {
    b.box(0.10, 0.045, 0.03, s * 0.34, 0.72, 1.01, {c: '#e84d45'})
  }

  // === DRIVER COCKPIT: SEAT, STEERING WHEEL & HYDRAULIC LEVERS ===
  b.box(0.58, 0.20, 0.48, 0, 0.62, 0.56, {c: CHASSIS})
  b.box(0.46, 0.10, 0.40, 0, 0.77, 0.50, {c: [SEAT_SH, SEAT]})
  b.box(0.44, 0.40, 0.09, 0, 1.02, 0.66, {c: SEAT, rx: -0.10})
  limb(b, [[-0.08, 0.56, -0.12], [-0.08, 0.96, 0.08]], [0.032, 0.026], {n: 6, c: CHASSIS_DARK})
  b.ring(0.15, 0.020, -0.08, 0.99, 0.10, {n: 8, m: 4, c: TIRE, rx: 1.02})
  for (let i = 0; i < 2; i++) {
    const lx = 0.20 + i * 0.09
    limb(b, [[lx, 0.62, -0.04], [lx, 0.88, 0.04 + i * 0.03]], [0.012, 0.010], {n: 5, c: HUB})
    b.box(0.036, 0.036, 0.036, lx, 0.90, 0.045 + i * 0.03, {c: i === 0 ? YELLOW : '#e84d45'})
  }

  // === OVERHEAD SAFETY CAGE ROOF & BEACON ===
  for (const s of [-1, 1]) {
    limb(b, [[s * 0.44, 0.62, -0.14], [s * 0.41, 1.88, 0.02]], [0.028, 0.026], {n: 6, c: CHASSIS})
    limb(b, [[s * 0.44, 0.74, 0.90], [s * 0.41, 1.88, 0.82]], [0.028, 0.026], {n: 6, c: CHASSIS})
    b.box(0.048, 0.048, 0.86, s * 0.41, 1.89, 0.42, {c: CHASSIS_DARK})
  }
  for (const rz of [0.02, 0.28, 0.55, 0.82]) {
    b.box(0.86, 0.042, 0.048, 0, 1.89, rz, {c: CHASSIS})
  }
  b.cyl(0.048, 0.035, 0, 1.93, 0.74, {n: 6, c: TIRE})
  b.cyl(0.040, 0.080, 0, 1.98, 0.74, {r2: 0.030, n: 6, c: BEACON, glow: true})

  // === MAST OF TWO NESTED RAILS AT OLD PLACE (authoring z = -0.425, span -0.36..-0.49) ===
  for (const s of [-1, 1]) {
    b.box(0.085, 1.92, 0.13, s * 0.34, 1.15, -0.425, {c: MAST_OUT})
    b.box(0.062, 1.96, 0.095, s * 0.265, 1.20, -0.445, {c: MAST_IN})
    b.box(0.024, 1.72, 0.024, s * 0.19, 1.22, -0.445, {c: TIRE})
    // Top lift-chain pulley sheave
    b.cyl(0.048, 0.032, s * 0.19, 2.04, -0.445, {n: 6, c: HUB, rz: Math.PI / 2})
    b.box(0.055, 0.065, 0.055, s * 0.34, 2.18, -0.425, {c: '#ffd999'})
    // Hydraulic tilt cylinder linking mast solidly back into side body
    b.box(0.06, 0.06, 0.28, s * 0.34, 0.48, -0.28, {c: CHASSIS_DARK})
  }
  b.box(0.76, 0.075, 0.11, 0, 2.13, -0.425, {c: BODY})
  b.box(0.66, 0.065, 0.085, 0, 1.24, -0.425, {c: MAST_OUT})
  b.cyl(0.052, 1.28, 0, 0.84, -0.425, {n: 6, c: MAST_OUT})
  b.cyl(0.034, 0.76, 0, 1.78, -0.425, {n: 6, c: HUB})

  // === FORK CARRIAGE, LOAD BACKREST & TWO TAPERED FORKS AT OLD PLACE ===
  // Carriage brackets bridging mast (-0.49) cleanly to carriage plate (-0.56)
  for (const s of [-1, 1]) {
    b.box(0.08, 0.36, 0.12, s * 0.32, 0.38, -0.52, {c: MAST_OUT})
  }
  b.box(0.84, 0.42, 0.07, 0, 0.38, -0.56, {c: MAST_OUT})
  // Load backrest frame supporting the yellow warning plate
  for (const s of [-1, 1]) {
    b.box(0.042, 0.36, 0.042, s * 0.36, 0.74, -0.56, {c: MAST_OUT})
  }
  b.box(0.76, 0.042, 0.042, 0, 0.90, -0.56, {c: MAST_OUT})
  b.box(0.76, 0.042, 0.042, 0, 0.70, -0.56, {c: MAST_OUT})
  b.box(0.32, 0.16, 0.03, 0, 0.79, -0.57, {c: YELLOW})
  for (const s of [-1, 1]) {
    b.box(0.07, 0.16, 0.025, s * 0.34, 0.40, -0.595, {c: YELLOW})
    taperedFork(b, s * 0.25)
  }
}
