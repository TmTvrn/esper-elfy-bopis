import {limb, wheel} from 'parts'

const BODY = '#f5983b'
const BODY_SH = '#d4761e'
const STEEL = '#3a4554'
const STEEL_HI = '#bfc8d4'
const GRIP = '#222630'
const YELLOW = '#f5c72c'
const ROLLER = '#2a2e38'

function quad(b, p0, p1, p2, p3, c) {
  b.tri(p0, p1, p2, {c})
  b.tri(p0, p2, p3, {c})
}

function palletFork(b, x) {
  // Main structural orange fork channel (z = 0.44 to -0.72)
  b.box(0.16, 0.068, 1.16, x, 0.122, -0.14, {c: BODY})
  // Tapered pallet-entry nose wedge (z = -0.72 to -0.92)
  const hw = 0.08
  const z0 = -0.72, z1 = -0.92
  const yBot0 = 0.088, yBot1 = 0.082
  const yTop0 = 0.156, yTop1 = 0.106
  const L0t = [x - hw, yTop0, z0], R0t = [x + hw, yTop0, z0]
  const L1t = [x - hw, yTop1, z1], R1t = [x + hw, yTop1, z1]
  const L0b = [x - hw, yBot0, z0], R0b = [x + hw, yBot0, z0]
  const L1b = [x - hw, yBot1, z1], R1b = [x + hw, yBot1, z1]
  quad(b, L1t, R1t, R0t, L0t, BODY)
  quad(b, L0b, R0b, R1b, L1b, BODY_SH)
  quad(b, L0t, L0b, L1b, L1t, BODY_SH)
  quad(b, R1t, R1b, R0b, R0t, BODY_SH)
  quad(b, L1t, L1b, R1b, R1t, BODY_SH)

  // Tandem front load roller under fork tip (radius 0.044 centered at y = 0.044 -> sits on y = 0.00!)
  b.cyl(0.044, 0.095, x, 0.044, -0.66, {n: 7, c: ROLLER, rz: Math.PI / 2})
  // Entry tip guide roller
  b.cyl(0.028, 0.075, x, 0.065, -0.82, {n: 6, c: STEEL_HI, rz: Math.PI / 2})
}

export default b => {
  // === TWIN REAR STEER WHEELS (floor at y = 0.00) ===
  for (const s of [-1, 1]) {
    wheel(b, s * 0.085, 0.0, 0.56, 0.095, 0.055, {tire: ROLLER, hub: STEEL_HI, n: 6})
  }

  // === HYDRAULIC PUMP BODY, YOKE & HAZARD MARK ===
  // Heavy fork shoulder cross-beam + black bumper cap
  b.box(0.58, 0.15, 0.14, 0, 0.21, 0.44, {c: [BODY_SH, BODY]})
  b.box(0.60, 0.055, 0.16, 0, 0.30, 0.44, {c: GRIP})
  // Yellow & black hazard warning mark on front face of shoulder beam!
  b.box(0.46, 0.052, 0.014, 0, 0.23, 0.365, {c: YELLOW})
  for (const hx of [-0.15, 0, 0.15]) {
    b.box(0.055, 0.054, 0.018, hx, 0.23, 0.363, {c: GRIP, rz: 0.45})
  }

  // Cast hydraulic pump cylinder & chrome piston ram
  b.cyl(0.078, 0.28, 0, 0.34, 0.56, {r2: 0.068, n: 8, c: BODY})
  b.cyl(0.042, 0.14, 0, 0.53, 0.56, {n: 6, c: STEEL_HI})
  // Pump base clevis connecting steer wheels to pump
  b.box(0.13, 0.14, 0.12, 0, 0.16, 0.56, {c: STEEL})

  // === CAST TILLER HANDLE WITH ERGONOMIC D-LOOP & RELEASE TRIGGER ===
  // Thick cast base bracket tapering smoothly into slanted 6-sided tiller shaft
  limb(b, [
    [0, 0.54, 0.57],
    [0, 0.84, 0.64],
    [0, 1.15, 0.72],
  ], [0.046, 0.032, 0.026], {n: 6, c: STEEL})
  // Cast D-loop handle frame (8-sided top grip bar!)
  b.box(0.28, 0.036, 0.036, 0, 1.16, 0.72, {c: GRIP, rx: 0.22})
  for (const s of [-1, 1]) {
    b.box(0.036, 0.17, 0.038, s * 0.135, 1.24, 0.74, {c: GRIP, rx: 0.22})
  }
  b.cyl(0.024, 0.31, 0, 1.325, 0.76, {n: 8, c: GRIP, rz: Math.PI / 2})
  // Bright yellow hydraulic release trigger anchored cleanly into D-loop side posts!
  b.box(0.29, 0.028, 0.024, 0, 1.245, 0.74, {c: YELLOW, rx: 0.22})

  // === TWO TAPERED FORKS WITH LOAD ROLLERS ===
  for (const s of [-1, 1]) {
    palletFork(b, s * 0.21)
  }
}
