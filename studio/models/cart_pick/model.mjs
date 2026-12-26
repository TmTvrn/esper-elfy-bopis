// Set 24 · Your picking cart (cart_pick) — bent silver tube frame with bolted clamps, two navy/orange lipped shelf trays, push handle with soft grips, brass bell & dangling star charm, swivel casters, and corner beacon lamp.
import {limb, caster} from 'parts'
import {sunlit, shaded} from 'kit'

const {PI} = Math

const FRAME = '#cfd6dc'
const FRAME_DARK = '#8b96a0'
const CLAMP = '#384250'
const TRAY_ORANGE = '#e68638'
const TRAY_NAVY = '#2e3c52'
const GRIP_ORANGE = '#e6883c'
const BELL_GOLD = '#f0c442'
const CHARM_STAR = '#ffdc58'
const BEACON_GLOW = '#ffa046'
const POUCH_BLUE = '#74c6e0'
const PAD_KRAFT = '#c8a26e'
const TAPE_CREAM = '#f2e8cc'

// Shelf tray with raised orange rim lips & dark non-slip deck
function shelfTray(b, y, sideGuards = false) {
  b.box(0.56, 0.035, 0.86, 0, y, 0.02, {c: TRAY_NAVY})
  // Raised orange lips around all 4 edges
  for (const s of [-1, 1]) {
    b.box(0.035, 0.055, 0.88, s * 0.285, y + 0.012, 0.02, {c: [shaded(TRAY_ORANGE, 0.12), TRAY_ORANGE]})
    b.box(0.59, 0.055, 0.035, 0, y + 0.012, 0.02 + s * 0.43, {c: [shaded(TRAY_ORANGE, 0.12), TRAY_ORANGE]})
  }
  if (sideGuards) {
    // Raised padded orange side-bumper guards on upper shelf
    for (const s of [-1, 1]) {
      b.chamfer(0.042, 0.12, 0.48, s * 0.285, y + 0.095, 0.04, {r: 0.012, c: [shaded(TRAY_ORANGE, 0.1), sunlit(TRAY_ORANGE, 0.06)]})
    }
  }
}

export default b => {
  // 1. Four swivel casters resting cleanly on y = 0..0.15
  for (const sx of [-0.23, 0.23]) {
    for (const sz of [-0.34, 0.36]) {
      caster(b, sx, 0, sz, 0.15)
    }
  }

  // 2. Bent silver tube frame on both sides (-x, +x) sweeping up into the push handle at front (-z)
  for (const s of [-1, 1]) {
    const x = s * 0.295
    // Front bent upright rising from lower shelf to angled push-handle
    limb(b, [
      [x, 0.15, -0.4],
      [x, 0.58, -0.4],
      [x, 0.86, -0.42],
      [x, 0.96, -0.49],
    ], [0.02, 0.02, 0.02, 0.02], {n: 6, c: FRAME})
    // Rear upright rising to upper guard rail
    limb(b, [
      [x, 0.15, 0.44],
      [x, 0.58, 0.44],
      [x, 0.82, 0.44],
    ], [0.02, 0.02, 0.02], {n: 6, c: FRAME})
    // Side guard rails between front & rear uprights
    b.cyl(0.014, 0.84, x, 0.82, 0.02, {n: 6, rx: PI / 2, c: FRAME})
    b.cyl(0.011, 0.84, x, 0.36, 0.02, {n: 5, rx: PI / 2, c: FRAME_DARK})
    b.cyl(0.011, 0.84, x, 0.46, 0.02, {n: 5, rx: PI / 2, c: FRAME_DARK})

    // Solid bolted dark clamps at every shelf & rail junction!
    for (const [cy, cz] of [[0.16, -0.4], [0.58, -0.4], [0.82, -0.41], [0.16, 0.44], [0.58, 0.44], [0.82, 0.44]]) {
      b.cyl(0.029, 0.045, x, cy, cz, {n: 6, c: CLAMP})
    }
  }
  // Rear cross-rail closing the upper frame
  b.cyl(0.015, 0.59, 0, 0.82, 0.44, {n: 6, rz: PI / 2, c: FRAME})

  // 3. Push handle bar at front (-z = -0.49, y = 0.96) with soft orange grips, scanner dock, brass bell & dangling star charm!
  b.cyl(0.019, 0.59, 0, 0.96, -0.49, {n: 6, rz: PI / 2, c: FRAME})
  for (const s of [-1, 1]) {
    // Soft ribbed orange rubber grips
    b.cyl(0.028, 0.18, s * 0.19, 0.96, -0.49, {n: 8, rz: PI / 2, c: [shaded(GRIP_ORANGE, 0.1), GRIP_ORANGE]})
    b.cyl(0.032, 0.018, s * 0.1, 0.96, -0.49, {n: 8, rz: PI / 2, c: CLAMP})
  }
  // Dark clip/scanner dock + shiny brass dome bell on the handle bar
  b.chamfer(0.085, 0.048, 0.068, -0.055, 0.995, -0.49, {r: 0.012, c: CLAMP})
  b.lathe([[0.04, 0], [0.04, 0.016], [0.034, 0.038], [0, 0.048]], 0.05, 0.975, -0.49, {n: 8, c: [shaded(BELL_GOLD, 0.12), sunlit(BELL_GOLD, 0.15)]})
  b.box(0.018, 0.012, 0.024, 0.088, 0.995, -0.49, {c: CLAMP}) // bell striker thumb lever
  // One small golden star charm hanging from the right handle clamp on a short cord!
  b.cyl(0.006, 0.075, 0.27, 0.91, -0.49, {n: 4, c: CLAMP})
  b.box(0.05, 0.05, 0.018, 0.27, 0.855, -0.49, {rz: PI / 4, c: CHARM_STAR, glow: true})
  b.box(0.05, 0.05, 0.018, 0.27, 0.855, -0.49, {c: CHARM_STAR, glow: true})

  // 4. Two shelf trays at exact heights (lower y=0.16, upper y=0.58)
  shelfTray(b, 0.16, false)
  shelfTray(b, 0.58, true)

  // Neat everyday pick-supplies on the lower tray (pad, sky-blue pouch, orange pouch, tape roll)
  b.box(0.24, 0.04, 0.34, -0.1, 0.2, 0.12, {c: PAD_KRAFT})
  b.chamfer(0.18, 0.085, 0.24, 0.13, 0.22, -0.12, {r: 0.02, c: POUCH_BLUE})
  b.chamfer(0.18, 0.07, 0.2, -0.12, 0.215, -0.18, {r: 0.018, c: TRAY_ORANGE})
  b.ring(0.048, 0.022, 0.14, 0.2, 0.18, {n: 8, m: 4, rx: PI / 2, c: TAPE_CREAM})

  // 5. Tall rear-right beacon post & warm orange hooded beacon lamp (reaches y = 1.21m!)
  b.cyl(0.016, 0.36, 0.295, 0.98, 0.44, {n: 6, c: FRAME})
  b.lathe([[0.052, 0], [0.056, 0.03], [0.042, 0.085], [0, 0.1]], 0.265, 1.11, 0.44, {n: 8, c: BEACON_GLOW, glow: true})
  b.cyl(0.022, 0.04, 0.28, 1.12, 0.44, {n: 6, rz: PI / 2, c: CLAMP})
}
