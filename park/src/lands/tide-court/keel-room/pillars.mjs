// Carved tide-stone entrance pillars with glowing alien welcome totems, festive overhead
// lantern garlands, lush bioluminescent tide-fern planters, and welcoming alien park guests.
import {Set3, T, V, block, turned, tube, rope, ball, ring, leaf, PI} from '../../../style/pbr/kit.mjs'
import {
  BLOSSOM_PINK, BRASS, COAT_CORAL, COAT_TEAL, CREAM, DEEP_NAVY, FERN_LEAF,
  FERN_TEAL, GOLD_TRIM, HULL_COPPER, HULL_PATINA, LANTERN_WARM, SEA_SLATE,
  SKIN_LILAC, SKIN_MINT, TIDE_STONE, TIDE_STONE_DARK, TOTEM_CYAN,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('pillars')
  buildEntrancePillarsAndTotems(s)
  buildLanternGarlands(s)
  buildTideFernPlanters(s)
  buildWelcomeGuests(s)
  return {group: s.finish()}
}

function buildEntrancePillarsAndTotems(s) {
  const pillarZs = [-4.2, -0.4, 3.4, 7.2]
  for (const pz of pillarZs) {
    for (const side of [-1, 1]) {
      const px = side * 4.15
      // Carved stepped tide-stone entrance pillar supporting the Sixth Boat cradle knees
      s.add('stone', block(0.96, 0.34, 0.96, 0.035), {at: [px, 0.17, pz], ...TIDE_STONE_DARK})
      s.add('stone', block(0.76, 2.1, 0.76, 0.035), {at: [px, 1.35, pz], ...TIDE_STONE})
      // Recessed sea-slate decorative flute panels on the inward-facing side of each pillar
      s.add('stone', block(0.06, 1.48, 0.44, 0.014), {at: [px - side * 0.37, 1.35, pz], ...SEA_SLATE})
      s.add('brass', block(0.86, 0.14, 0.86, 0.02), {at: [px, 2.42, pz], ...BRASS})
      // Glowing alien welcome totem spire perched on an inward brass corbel bracket!
      const tx = px - side * 0.56, ty = 1.65
      s.add('brass', block(0.38, 0.1, 0.24, 0.015), {at: [px - side * 0.46, ty - 0.06, pz], ...BRASS})
      s.add('stone', turned([[0.13, 0], [0.11, 0.18], [0.09, 0.48], [0.12, 0.56], [0, 0.56]], 8), {
        at: [tx, ty, pz], smooth: 25, ...DEEP_NAVY,
      })
      // Stacked luminous cyan sea-glass totem rings & glowing amber crown orb
      s.add('lamp', turned([[0.095, 0], [0.11, 0.16], [0.085, 0.32], [0, 0.36]], 8), {
        at: [tx, ty + 0.54, pz], smooth: 30, ...TOTEM_CYAN,
      })
      s.add('brass', ring(0.14, 0.016, {n: 14, m: 6}), {at: [tx, ty + 0.7, pz], turn: [PI / 2, 0, 0], smooth: 45, ...GOLD_TRIM})
      s.add('lamp', ball(0.09, 2), {at: [tx, ty + 0.98, pz], smooth: 50, ...LANTERN_WARM})

      // Warm hanging cradle lantern suspended inward from the upper pillar capital (y = 2.95)
      const lx = side * 3.32, ly = 2.95
      s.add('brass', tube([[px - side * 0.35, 3.25, pz], [lx, 3.25, pz], [lx, ly + 0.22, pz]], 0.024, {n: 8}), {smooth: 45, ...BRASS})
      s.add('brass', turned([[0.22, 0], [0.14, 0.14], [0, 0.2]], 10), {at: [lx, ly + 0.08, pz], smooth: 40, ...GOLD_TRIM})
      s.add('lamp', ball(0.16, 2).scale(0.92, 1.25, 0.92), {at: [lx, ly - 0.08, pz], smooth: 50, ...LANTERN_WARM})
    }
  }
  // Low carved tide-stone boardwalk parapet walls & brass top rails connecting all entrance pillars (x = ±4.15)
  for (const side of [-1, 1]) {
    const px = side * 4.15
    s.add('stone', block(0.32, 0.62, 19.6, 0.025), {at: [px, 0.31, 2.0], ...TIDE_STONE_DARK})
    s.add('stone', block(0.42, 0.1, 19.8, 0.018), {at: [px, 0.66, 2.0], ...TIDE_STONE})
    s.add('brass', tube([[px, 0.96, -7.6], [px, 0.96, 11.6]], 0.032, {n: 8}), {smooth: 45, ...BRASS})
    for (let z = -6.2; z <= 10.6; z += 1.9) {
      s.add('brass', tube([[px, 0.68, z], [px, 0.96, z]], 0.02, {n: 6}), {smooth: 40, ...GOLD_TRIM})
    }
  }
}

function buildLanternGarlands(s) {
  // Festive overhead lantern garlands draping gracefully between the entrance pillars along both sides & across the span!
  const pillarZs = [-4.2, -0.4, 3.4, 7.2]
  // Longitudinal garlands connecting pillar-to-pillar along x = ±3.32
  for (const side of [-1, 1]) {
    for (let i = 0; i < pillarZs.length - 1; i++) {
      const zA = pillarZs[i], zB = pillarZs[i + 1]
      s.add('brass', rope([side * 3.32, 3.22, zA], [side * 3.32, 3.22, zB], 0.36, 0.016, {n: 6}), {smooth: 40, ...BRASS})
      for (let k = 1; k <= 3; k++) {
        const t = k / 4
        const lz = zA + t * (zB - zA)
        const ly = 3.22 - 0.36 * 4 * t * (1 - t) - 0.09
        const mat = k === 2 ? TOTEM_CYAN : LANTERN_WARM
        s.add('lamp', ball(0.085, 2).scale(0.9, 1.2, 0.9), {at: [side * 3.32, ly, lz], smooth: 45, ...mat})
      }
    }
  }
  // Cross-entrance festive garlands anchored solidly to the left & right pillar lantern brackets (z = -0.4, 3.4, 7.2)
  for (const gz of [-0.4, 3.4, 7.2]) {
    const sag = gz > 6 ? 0.2 : 0.36
    s.add('brass', rope([-3.32, 3.22, gz], [3.32, 3.22, gz], sag, 0.015, {n: 6}), {smooth: 40, ...GOLD_TRIM})
    for (let k = 1; k <= 5; k++) {
      if (gz > 6 && k === 3) continue // keep center vista cleanly clear for TIDE COURT plaque
      const t = k / 6
      const lx = -3.32 + t * 6.64
      const ly = 3.22 - sag * 4 * t * (1 - t) - 0.08
      const mat = k === 3 ? BLOSSOM_PINK : k % 2 === 0 ? TOTEM_CYAN : LANTERN_WARM
      s.add('lamp', ball(0.075, 1).scale(0.9, 1.25, 0.9), {at: [lx, ly, gz], smooth: 45, ...mat})
    }
  }
}

function addTideFernPlanter(s, [x, y, z], seed = 0) {
  // Carved copper-banded tide-stone basin
  s.add('stone', turned([[0.34, 0], [0.46, 0.42], [0.5, 0.5], [0.42, 0.54], [0, 0.54]], 12), {
    at: [x, y, z], smooth: 35, ...TIDE_STONE_DARK,
  })
  s.add('brass', ring(0.47, 0.022, {n: 18, m: 6}), {at: [x, y + 0.44, z], turn: [PI / 2, 0, 0], smooth: 45, ...HULL_COPPER})
  // Lush double-tiered arching bioluminescent tide-fern fronds fanning gracefully outward!
  for (let i = 0; i < 8; i++) {
    const a = seed + (i / 8) * PI * 2
    // Outer sweeping fronds arcing outward over the stone rim
    s.add('leaf', leaf(0.76 + (i % 2) * 0.12, 0.28, 0.52, 5).rotateX(0.62 + (i % 3) * 0.14).rotateY(a), {
      at: [x + Math.sin(a) * 0.14, y + 0.52, z + Math.cos(a) * 0.14],
      side: 'both', smooth: 45, ...(i % 2 ? FERN_LEAF : FERN_TEAL),
    })
  }
  for (let i = 0; i < 6; i++) {
    const a = seed + 0.35 + (i / 6) * PI * 2
    // Inner upright crown fronds
    s.add('leaf', leaf(0.56, 0.22, 0.36, 4).rotateX(0.24).rotateY(a), {
      at: [x + Math.sin(a) * 0.06, y + 0.54, z + Math.cos(a) * 0.06],
      side: 'both', smooth: 45, ...FERN_LEAF,
    })
  }
  // Glowing bioluminescent blossom bulbs rising on slender stalks
  for (let k = 0; k < 3; k++) {
    const a = seed + k * 2.1 + 0.4
    const r = 0.22 + k * 0.05
    const bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, bh = y + 0.88 + k * 0.14
    s.add('leaf', tube([[x, y + 0.5, z], [bx, bh, bz]], 0.015, {n: 5}), {smooth: 40, ...FERN_TEAL})
    s.add('lamp', ball(0.072, 2), {at: [bx, bh + 0.04, bz], smooth: 50, ...(k % 2 ? TOTEM_CYAN : BLOSSOM_PINK)})
  }
}

function buildTideFernPlanters(s) {
  const spots = [
    [-3.35, 0, -3.1], [3.35, 0, -3.1],
    [-3.35, 0, 0.7], [3.35, 0, 0.7],
    [-3.35, 0, 4.5], [3.35, 0, 4.5],
    [-3.35, 0, 8.2], [3.35, 0, 8.2],
  ]
  spots.forEach((pt, idx) => addTideFernPlanter(s, pt, idx * 0.7))
}

function addAlienGuest(s, [x, y, z], yaw, skin, coat, wave = false) {
  const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(1, 1, 1))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)
  for (const side of [-1, 1]) {
    put('stone', block(0.14, 0.1, 0.22, 0.03).translate(side * 0.12, 0.05, 0.03), {smooth: 35, ...DEEP_NAVY})
    put('cloth', turned([[0.068, 0.09], [0.078, 0.44]], 10).translate(side * 0.12, 0, 0), {smooth: 45, ...DEEP_NAVY})
  }
  put('cloth', turned([[0.25, 0.34], [0.22, 0.68], [0.2, 0.96], [0.13, 1.08], [0, 1.08]], 14), {smooth: 50, ...coat})
  put('brass', turned([[0.23, 0.64], [0.23, 0.7]], 14), {smooth: 45, ...GOLD_TRIM})
  put('skin', ball(0.21, 3).scale(1.06, 0.94, 0.98).translate(0, 1.26, 0.02), {smooth: 60, ...skin})
  for (const side of [-1, 1]) {
    put('skin', tube([[side * 0.08, 1.42, 0.02], [side * 0.15, 1.56, 0.06]], 0.015, {n: 6}), {smooth: 45, ...skin})
    put('lamp', ball(0.034, 1).translate(side * 0.16, 1.58, 0.06), {smooth: 45, ...TOTEM_CYAN})
    put('enamel', ball(0.042, 2).scale(1, 1, 0.55).translate(side * 0.08, 1.29, 0.19), {smooth: 50, ...CREAM})
    put('enamel', ball(0.025, 2).scale(1, 1, 0.55).translate(side * 0.08, 1.29, 0.21), {smooth: 50, ...DEEP_NAVY})
  }
  // Warm friendly smile
  put('enamel', tube([[-0.065, 1.18, 0.19], [0, 1.15, 0.21], [0.065, 1.18, 0.19]], 0.012, {n: 5}), {smooth: 45, ...DEEP_NAVY})
  if (wave) {
    // Jaunty navy & gold Tide Court greeter cap
    put('cloth', turned([[0.17, 0], [0.19, 0.07], [0.14, 0.13], [0, 0.14]], 12).translate(0, 1.42, 0.01), {smooth: 45, ...DEEP_NAVY})
    put('brass', ring(0.18, 0.018, {n: 16, m: 6}).rotateX(PI / 2).translate(0, 1.44, 0.01), {smooth: 45, ...GOLD_TRIM})
    put('cloth', tube([[0.19, 0.9, 0.02], [0.34, 1.12, 0.12], [0.42, 1.38, 0.16]], 0.044, {n: 8}), {smooth: 45, ...coat})
    put('skin', ball(0.055, 2).translate(0.43, 1.41, 0.17), {smooth: 50, ...skin})
    put('cloth', tube([[-0.19, 0.9, 0.02], [-0.26, 0.68, 0.08]], 0.044, {n: 8}), {smooth: 45, ...coat})
  } else {
    put('cloth', tube([[-0.19, 0.9, 0.02], [-0.32, 1.1, 0.14], [-0.36, 1.32, 0.24]], 0.044, {n: 8}), {smooth: 45, ...coat})
    put('skin', ball(0.055, 2).translate(-0.37, 1.35, 0.26), {smooth: 50, ...skin})
    put('cloth', tube([[0.19, 0.9, 0.02], [0.26, 0.68, 0.08]], 0.044, {n: 8}), {smooth: 45, ...coat})
  }
}

function buildWelcomeGuests(s) {
  // Friendly alien park greeter on the right walkway welcoming guests under the keel,
  // and an excited alien guest on the left walkway pointing up at the Sixth Boat!
  addAlienGuest(s, [2.35, 0, -1.2], -2.65, SKIN_MINT, COAT_TEAL, true)
  addAlienGuest(s, [-2.25, 0, 2.8], 0.45, SKIN_LILAC, COAT_CORAL, false)
}
