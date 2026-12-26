// Left foreground MOON HOOPS throwing stall: striped counter, worn oak top, lantern, ball tray, tickets,
// two carved wooden monster faces with glowing green mouths, hanging alien plush prizes, and arched MOON HOOPS sign.
import {Set3, block, slab, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  GOLD,
  RICH_GOLD,
  OLD_GOLD,
  OAK,
  DARK_WOOD,
  STRIPE_ROSE,
  STRIPE_CREAM,
  SIGN_NAVY,
  MONSTER_BLUE,
  MONSTER_GOLD,
  MOUTH_GREEN,
  BULB,
  NEON_CYAN,
  NEON_GOLD,
  CAB_MAG,
  CAB_ORA,
  CAB_GOLD,
  CAB_BLUE,
  CAB_VIO,
  TICKET,
  BALL_WHITE,
  RED_ACCENT,
  CREAM_TEXT,
  ROPE_LOOK,
} from './looks.mjs'

export const ready = true

const SX = -3.9
const SZ = 2.42
const W = 5.6
const COUNTER_Z = 1.38

const MOUTH_DEEP = {a: '#1e5214', b: '#0a2006', wear: 0.25, rough: 0.35}

function buildMonsterMouth(s, mx, my, mz, faceLook) {
  // Large carved wooden alien monster face mounted on the stall back wall, facing -z
  s.add('paintedWood', turned([[0.46, 0], [0.46, 0.13], [0.40, 0.17]], 16), {
    at: [mx, my, mz],
    turn: [-PI / 2, 0, 0],
    smooth: 40,
    ...faceLook,
  })
  // Cute chunky ears / horns around the top rim
  for (const [ex, ey, rz] of [
    [-0.38, 0.33, 0.55],
    [0.0, 0.48, 0],
    [0.38, 0.33, -0.55],
  ]) {
    s.add('paintedWood', block(0.12, 0.17, 0.085, 0.025), {
      at: [mx + ex, my + ey, mz - 0.06],
      turn: [0, 0, rz],
      ...faceLook,
    })
  }
  // Recessed eyes with brass rims & bright highlights
  for (const side of [-1, 1]) {
    s.add('brass', ring(0.072, 0.016, {n: 12, m: 5}), {at: [mx + side * 0.17, my + 0.26, mz - 0.15], smooth: 40, ...GOLD})
    s.add('enamel', ball(0.058, 1), {at: [mx + side * 0.17, my + 0.26, mz - 0.155], smooth: 60, ...SIGN_NAVY})
    s.add('lamp', ball(0.02, 1), {at: [mx + side * 0.15, my + 0.28, mz - 0.205], ...CREAM_TEXT})
  }
  // Thick carved lip ring + deep dark-green padded throat + glowing lime-green inner lip ring
  s.add('paintedWood', ring(0.28, 0.072, {n: 18, m: 8}), {
    at: [mx, my - 0.06, mz - 0.16],
    smooth: 55,
    ...STRIPE_CREAM,
  })
  s.add('enamel', turned([[0.25, 0], [0.24, 0.20], [0.16, 0.24], [0, 0.24]], 16), {
    at: [mx, my - 0.06, mz - 0.14],
    turn: [PI / 2, 0, 0],
    smooth: 50,
    ...MOUTH_DEEP,
  })
  s.add('lamp', ring(0.225, 0.032, {n: 18, m: 6}), {
    at: [mx, my - 0.06, mz - 0.18],
    smooth: 55,
    ...MOUTH_GREEN,
  })
}

function buildPlushPrize(s, px, py, pz, bodyLook, oneEye = false) {
  s.add('rope', tube([[px, py + 0.36, pz], [px, py + 0.14, pz]], 0.012, {n: 6, straight: true}), {...ROPE_LOOK})
  s.add('cloth', ball(0.165, 2), {at: [px, py, pz], size: [1.05, 1.0, 0.9], smooth: 80, ...bodyLook})
  for (const side of [-1, 1]) {
    s.add('cloth', ball(0.058, 1), {at: [px + side * 0.165, py - 0.02, pz], size: [1.2, 0.8, 0.8], smooth: 75, ...bodyLook})
    s.add('cloth', ball(0.052, 1), {at: [px + side * 0.08, py - 0.165, pz], size: [0.9, 1.1, 0.9], smooth: 75, ...bodyLook})
    s.add('cloth', tube([[px + side * 0.06, py + 0.12, pz], [px + side * 0.135, py + 0.26, pz]], 0.018, {n: 6}), {smooth: 60, ...bodyLook})
    s.add('cloth', ball(0.036, 1), {at: [px + side * 0.135, py + 0.27, pz], smooth: 75, ...bodyLook})
  }
  if (oneEye) {
    s.add('enamel', ball(0.064, 1), {at: [px, py + 0.02, pz - 0.135], smooth: 70, ...BALL_WHITE})
    s.add('enamel', ball(0.034, 1), {at: [px, py + 0.02, pz - 0.18], smooth: 70, ...SIGN_NAVY})
  } else {
    for (const side of [-1, 1]) {
      s.add('enamel', ball(0.04, 1), {at: [px + side * 0.058, py + 0.03, pz - 0.14], smooth: 70, ...BALL_WHITE})
      s.add('enamel', ball(0.021, 1), {at: [px + side * 0.058, py + 0.03, pz - 0.172], smooth: 70, ...SIGN_NAVY})
    }
  }
}

export function build() {
  const s = new Set3('stall')

  // --- Striped wooden counter ---
  const stripes = 18
  const sw = W / stripes
  for (let i = 0; i < stripes; i++) {
    const x = SX - W / 2 + sw * (i + 0.5)
    s.add('paintedWood', block(sw - 0.008, 0.80, 0.56, 0.012), {
      at: [x, 0.43, COUNTER_Z + 0.28],
      ...(i % 2 === 0 ? STRIPE_ROSE : STRIPE_CREAM),
    })
  }
  s.add('wood', block(W + 0.04, 0.08, 0.60, 0.012), {at: [SX, 0.04, COUNTER_Z + 0.28], ...DARK_WOOD})
  s.add('brass', block(W + 0.06, 0.045, 0.04, 0.008), {at: [SX, 0.82, COUNTER_Z - 0.01], ...GOLD})
  s.add('brass', block(W + 0.06, 0.04, 0.04, 0.008), {at: [SX, 0.10, COUNTER_Z - 0.01], ...OLD_GOLD})

  for (let i = 0; i < 6; i++) {
    const x = SX - W / 2 + 0.55 + i * 0.88
    s.add('brass', star(0.095, 0.042, 0.022, 5), {at: [x, 0.46, COUNTER_Z - 0.02], ...RICH_GOLD})
  }

  // Thick worn oak countertop
  s.add('wood', block(W + 0.16, 0.09, 0.72, 0.022), {at: [SX, 0.88, COUNTER_Z + 0.30], along: 'x', ...OAK})

  // --- Countertop props positioned cleanly inside lower-left foreground (E1-F2!) ---
  // Warm glowing brass lantern
  const lx = -3.08
  const lz = COUNTER_Z + 0.16
  s.add('brass', turned([[0.145, 0], [0.135, 0.04], [0.105, 0.08]], 10), {at: [lx, 0.925, lz], smooth: 40, ...OLD_GOLD})
  s.add('lamp', turned([[0.095, 0], [0.10, 0.23], [0.082, 0.25]], 10), {at: [lx, 1.00, lz], smooth: 50, ...BULB})
  for (let p = 0; p < 4; p++) {
    const a = (p * PI) / 2 + PI / 4
    s.add('brass', tube([[lx + 0.102 * Math.cos(a), 0.99, lz + 0.102 * Math.sin(a)], [lx + 0.102 * Math.cos(a), 1.26, lz + 0.102 * Math.sin(a)]], 0.012, {n: 5}), {...OLD_GOLD})
  }
  s.add('brass', turned([[0.135, 0], [0.095, 0.06], [0.036, 0.10], [0, 0.125]], 10), {at: [lx, 1.25, lz], smooth: 40, ...OLD_GOLD})

  // Wooden tray full of white stitched throwing balls right beside the lantern
  const tx = -3.78
  const tz = COUNTER_Z + 0.24
  s.add('wood', block(0.64, 0.08, 0.38, 0.01), {at: [tx, 0.96, tz], ...DARK_WOOD})
  const ballSpots = [
    [-0.20, 0.06],
    [-0.06, 0.07],
    [0.08, 0.06],
    [0.21, 0.05],
    [-0.13, -0.06],
    [0.01, -0.05],
    [0.15, -0.06],
  ]
  for (const [bx, bz] of ballSpots) {
    s.add('vinyl', ball(0.062, 1), {at: [tx + bx, 1.04, tz + bz], smooth: 70, ...BALL_WHITE})
    s.add('enamel', ring(0.061, 0.006, {n: 12, m: 4}), {at: [tx + bx, 1.04, tz + bz], turn: [0.6, 0.4, 0], ...RED_ACCENT})
  }

  // Brass change dish / bell further down the counter
  s.add('brass', turned([[0.11, 0], [0.10, 0.03], [0.07, 0.08], [0, 0.10]], 12), {
    at: [-4.65, 0.925, COUNTER_Z + 0.18],
    smooth: 45,
    ...RICH_GOLD,
  })

  // Curling golden prize ticket strip draping over the counter edge next to the lantern
  const stripPts = [
    [-3.30, 0.93, COUNTER_Z + 0.26],
    [-3.34, 0.93, COUNTER_Z + 0.04],
    [-3.38, 0.85, COUNTER_Z - 0.04],
    [-3.44, 0.68, COUNTER_Z - 0.08],
    [-3.48, 0.50, COUNTER_Z - 0.04],
  ]
  s.add('paper', tube(stripPts, 0.046, {n: 4, steps: 14}), {size: [1, 1, 0.35], ...TICKET})

  // --- Stall back wall & corner brass posts ---
  s.add('wood', block(W, 2.55, 0.14, 0.02), {at: [SX, 1.28, SZ], ...DARK_WOOD})
  for (const sx of [-1, 1]) {
    const px = SX + sx * (W / 2)
    s.add('brass', turned([[0.075, 0], [0.06, 0.15], [0.055, 2.68], [0.085, 2.75]], 10), {
      at: [px, 0, COUNTER_Z + 0.06],
      smooth: 45,
      ...OLD_GOLD,
    })
  }
  s.add('wood', block(W + 0.24, 0.14, 0.22, 0.02), {at: [SX, 2.58, COUNTER_Z + 0.14], ...DARK_WOOD})

  // --- Carved wooden monster faces with glowing green mouths (blue left, gold right) ---
  buildMonsterMouth(s, -3.15, 1.48, SZ - 0.12, MONSTER_BLUE)
  buildMonsterMouth(s, -4.25, 1.48, SZ - 0.12, MONSTER_GOLD)
  buildMonsterMouth(s, -5.35, 1.48, SZ - 0.12, MONSTER_BLUE)

  // --- Five hanging chunky alien plush prizes right above the mouths ---
  buildPlushPrize(s, -2.85, 2.08, COUNTER_Z + 0.44, CAB_VIO, false)
  buildPlushPrize(s, -3.38, 2.04, COUNTER_Z + 0.44, CAB_MAG, false)
  buildPlushPrize(s, -3.92, 2.00, COUNTER_Z + 0.44, CAB_ORA, true)
  buildPlushPrize(s, -4.44, 1.98, COUNTER_Z + 0.44, CAB_GOLD, false)
  buildPlushPrize(s, -4.92, 1.96, COUNTER_Z + 0.44, CAB_BLUE, false)

  // --- Iconic arched MOON HOOPS marquee sign positioned cleanly in B2-C3! ---
  const signX = -4.55
  const signY = 2.68
  const signZ = COUNTER_Z + 0.02
  const archPts = [
    [-1.42, -0.34],
    [1.42, -0.34],
    [1.42, 0.18],
    [0.98, 0.52],
    [0.0, 0.68],
    [-0.98, 0.52],
    [-1.42, 0.18],
  ]
  s.add('enamel', slab(archPts, 0.12, 0.022), {
    at: [signX, signY, signZ + 0.06],
    turn: [0, PI, 0],
    ...SIGN_NAVY,
  })
  const signRim = archPts.map(([px, py]) => [signX - px, signY + py, signZ - 0.055])
  signRim.push(signRim[0])
  s.add('brass', tube(signRim, 0.042, {n: 8, steps: 28, closed: true}), {smooth: 40, ...RICH_GOLD})

  // Warm glowing marquee bulbs around MOON HOOPS sign
  for (let i = 0; i < 16; i++) {
    const t = i / 16
    const bx = signX - 1.28 + t * 2.56
    s.add('lamp', ball(0.036, 1), {at: [bx, signY - 0.32, signZ - 0.085], smooth: 60, ...BULB})
  }
  for (let i = 0; i <= 10; i++) {
    const a = PI * (i / 10)
    const bx = signX + 1.30 * Math.cos(a)
    const by = signY + 0.16 + 0.46 * Math.sin(a)
    s.add('lamp', ball(0.036, 1), {at: [bx, by, signZ - 0.085], smooth: 60, ...BULB})
  }

  // Crisp 3D glowing cream-gold lettering: MOON HOOPS
  const moonLabel = lettering('MOON HOOPS', 0.32, 0.045, {thick: 0.22, thin: 0.11, gap: 0.08})
  const mfit = Math.min(1, 2.38 / (moonLabel.wide || 1))
  s.add('lamp', moonLabel.geo, {
    at: [signX, signY - 0.20, signZ - 0.075],
    turn: [0, PI, 0],
    size: [mfit, 1, 1],
    ...CREAM_TEXT,
  })

  // Crescent moon & ringed purple planet ornament crowning MOON HOOPS
  s.add('lamp', ring(0.18, 0.052, {n: 14, m: 6, arc: PI * 1.35}), {
    at: [signX + 0.16, signY + 0.38, signZ - 0.09],
    turn: [0, 0, 0.9],
    smooth: 45,
    ...NEON_GOLD,
  })
  s.add('enamel', ball(0.16, 2), {at: [signX - 0.72, signY + 0.48, signZ - 0.06], smooth: 70, ...CAB_VIO})
  s.add('brass', ring(0.27, 0.028, {n: 18, m: 6}), {
    at: [signX - 0.72, signY + 0.48, signZ - 0.06],
    turn: [1.15, 0.2, 0.35],
    smooth: 45,
    ...RICH_GOLD,
  })
  for (const [ox, oy] of [
    [0.58, 0.32],
    [-0.22, 0.38],
  ]) {
    s.add('lamp', star(0.076, 0.034, 0.018, 5), {at: [signX + ox, signY + oy, signZ - 0.09], ...NEON_CYAN})
  }

  return {group: s.finish(), tick: () => {}}
}
