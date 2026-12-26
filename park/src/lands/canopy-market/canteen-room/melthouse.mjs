// Melt House gelato & folded-sugar showcase (z = -2.4..-0.35), Jelly Milk parfait bar
// (z = -4.2..-2.5), and the cheerful alien Scoop Artist behind the curved glass.
import {Set3, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {
  BRASS, BUN_GOLD, CHROME, CREAM, DEEP_PLUM, GLASS_CLEAR, GOLD_TRIM, HOT_PINK,
  INK_PLUM, JELLY_PINK, LETTUCE, LILAC, PATTY, RUBY_RED, SKIN_CORAL, SKIN_MINT,
  SKIN_YELLOW, SOUR_LIME, VIOLET, WAFFLE, WARM_GLOW,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('melthouse')
  buildMeltHouse(s)
  buildJellyMilk(s)
  buildScoopArtist(s)
  return {group: s.finish()}
}

export function addSwirlCone(s, [x, y, z], sc = 1, scoopMat = JELLY_PINK) {
  // Crisp waffle cone
  s.add('wood', turned([[0.008 * sc, 0], [0.072 * sc, 0.22 * sc], [0.078 * sc, 0.24 * sc]], 12), {
    at: [x, y, z], smooth: 35, ...WAFFLE,
  })
  // Double swirled gelato scoops + ruby cherry topper
  s.add('enamel', ball(0.088 * sc, 2).scale(1.05, 0.9, 1.05), {at: [x, y + 0.27 * sc, z], smooth: 55, ...scoopMat})
  s.add('enamel', ball(0.068 * sc, 2).scale(1.0, 0.95, 1.0), {at: [x, y + 0.37 * sc, z], smooth: 55, ...CREAM})
  s.add('enamel', ball(0.028 * sc, 2), {at: [x, y + 0.44 * sc, z], smooth: 50, ...RUBY_RED})
}

function buildMeltHouse(s) {
  // Deep ruby-red & cream curved-trim gelato showcase (z = -2.38..-0.36, facing +x)
  s.add('enamel', block(0.84, 0.12, 2.0, 0.015), {at: [0.0, 0.06, -1.37], ...DEEP_PLUM})
  s.add('enamel', block(0.96, 0.78, 2.02, 0.025), {at: [0.0, 0.51, -1.37], ...RUBY_RED})
  // Decorative vertical cream & brass ribs on the front apron
  for (let i = 0; i < 6; i++) {
    const z = -2.22 + i * 0.34
    s.add('enamel', block(0.04, 0.62, 0.14, 0.012), {at: [0.49, 0.51, z], ...CREAM})
    s.add('brass', block(0.045, 0.66, 0.03, 0.006), {at: [0.495, 0.51, z + 0.17], ...GOLD_TRIM})
  }
  // Cream marble counter deck + brass bullnose
  s.add('stone', block(1.06, 0.1, 2.1, 0.022), {at: [0.05, 0.95, -1.37], ...CREAM})
  s.add('brass', block(1.08, 0.03, 2.12, 0.008), {at: [0.05, 0.95, -1.37], ...GOLD_TRIM})

  // 8 sculpted gelato flavor tubs inside the chilled display deck (2 rows x 4 columns)
  const flavors = [
    JELLY_PINK, SOUR_LIME, BUN_GOLD, LILAC,
    CREAM, PATTY, SKIN_MINT, SKIN_CORAL,
  ]
  for (let i = 0; i < 8; i++) {
    const row = Math.floor(i / 4), col = i % 4
    const gx = 0.22 - row * 0.34
    const gz = -2.06 + col * 0.46
    s.add('brass', block(0.28, 0.06, 0.38, 0.01), {at: [gx, 1.03, gz], ...CHROME})
    // Billowing gelato mound inside each tub
    s.add('enamel', ball(0.11, 2).scale(1.0, 0.62, 1.35), {at: [gx, 1.08, gz], smooth: 55, ...flavors[i]})
    s.add('enamel', ball(0.075, 2).scale(0.95, 0.55, 1.1), {at: [gx + 0.03, 1.12, gz + 0.04], smooth: 55, ...flavors[i]})
  }

  // Arched brass sneeze-guard frame & curved translucent crystal glass canopy
  for (const z of [-2.36, -0.38]) {
    s.add('brass', tube([[0.48, 0.98, z], [0.46, 1.32, z], [0.22, 1.54, z], [-0.42, 1.54, z], [-0.42, 0.98, z]], 0.022, {n: 8}), {smooth: 45, ...GOLD_TRIM})
  }
  s.add('brass', tube([[0.22, 1.54, -2.36], [0.22, 1.54, -0.38]], 0.02, {n: 8}), {smooth: 45, ...GOLD_TRIM})
  s.add('brass', tube([[-0.42, 1.54, -2.36], [-0.42, 1.54, -0.38]], 0.02, {n: 8}), {smooth: 45, ...GOLD_TRIM})
  // Warm under-canopy showcase LED bar
  s.add('lamp', block(0.06, 0.025, 1.88, 0.005), {at: [0.16, 1.52, -1.37], ...WARM_GLOW})
  // Translucent glass panels (front sloped + top flat)
  s.add('glass', block(0.02, 0.48, 1.94, 0.004), {at: [0.42, 1.24, -1.37], turn: [0, 0, 0.34], ...GLASS_CLEAR})
  s.add('glass', block(0.62, 0.02, 1.94, 0.004), {at: [-0.08, 1.535, -1.37], ...GLASS_CLEAR})

  // Brass display stand with giant sculptural folded-sugar waffle cones on top of the case!
  for (const [z, mat] of [[-2.12, JELLY_PINK], [-1.84, SKIN_MINT], [-0.66, BUN_GOLD]]) {
    s.add('brass', turned([[0.08, 0], [0.03, 0.04], [0.03, 0.14], [0.07, 0.18]], 10), {at: [-0.08, 1.55, z], smooth: 45, ...BRASS})
    addSwirlCone(s, [-0.08, 1.66, z], 1.15, mat)
  }
}

function buildJellyMilk(s) {
  // Pastel lilac & glossy pink Jelly Milk parfait counter (z = -4.25..-2.48, facing +x)
  s.add('enamel', block(0.84, 0.12, 1.72, 0.015), {at: [0.0, 0.06, -3.36], ...DEEP_PLUM})
  s.add('enamel', block(0.94, 0.78, 1.76, 0.025), {at: [0.0, 0.51, -3.36], ...LILAC})
  // Glossy scalloped pink accent band across the counter front
  s.add('enamel', block(0.05, 0.24, 1.68, 0.012), {at: [0.48, 0.68, -3.36], ...JELLY_PINK})
  for (let i = 0; i < 7; i++) {
    s.add('enamel', ball(0.075, 2).scale(0.55, 1, 1), {at: [0.49, 0.56, -4.08 + i * 0.24], smooth: 45, ...JELLY_PINK})
  }
  // Cream & pink countertop + glass parfait display tier
  s.add('stone', block(1.04, 0.1, 1.84, 0.022), {at: [0.05, 0.95, -3.36], ...CREAM})
  s.add('brass', block(1.06, 0.028, 1.86, 0.008), {at: [0.05, 0.95, -3.36], ...CHROME})
  // Glass parfait vitrine
  for (const z of [-4.18, -2.56]) {
    s.add('brass', tube([[0.42, 0.98, z], [0.42, 1.48, z], [-0.36, 1.48, z], [-0.36, 0.98, z]], 0.018, {n: 8}), {smooth: 45, ...CHROME})
  }
  s.add('glass', block(0.02, 0.46, 1.58, 0.004), {at: [0.42, 1.23, -3.37], ...GLASS_CLEAR})
  s.add('glass', block(0.76, 0.02, 1.58, 0.004), {at: [0.03, 1.475, -3.37], ...GLASS_CLEAR})

  // Sculpted Jelly Milk Parfait Cups & Jiggly Pudding Domes inside the vitrine!
  for (let i = 0; i < 4; i++) {
    const z = -3.92 + i * 0.37
    // Clear parfait tumbler
    s.add('enamel', turned([[0.055, 0], [0.082, 0.18], [0.088, 0.2]], 12), {
      at: [0.1, 1.0, z], smooth: 45, ...(i % 2 ? JELLY_PINK : LILAC),
    })
    // Whipped cream swirl & ruby jelly cube topper
    s.add('enamel', ball(0.068, 2).scale(1, 0.72, 1), {at: [0.1, 1.21, z], smooth: 50, ...CREAM})
    s.add('enamel', block(0.05, 0.05, 0.05, 0.01), {at: [0.1, 1.27, z], turn: [0.4, 0.5, 0.2], ...RUBY_RED})
    // Back row jiggly flan/pudding domes on saucers
    s.add('enamel', turned([[0.1, 0], [0.1, 0.018]], 12), {at: [-0.18, 1.0, z], smooth: 40, ...CREAM})
    s.add('enamel', turned([[0.075, 0], [0.068, 0.07], [0.045, 0.11], [0, 0.12]], 12), {
      at: [-0.18, 1.015, z], smooth: 50, ...(i % 2 ? BUN_GOLD : HOT_PINK),
    })
  }
}

function buildScoopArtist(s) {
  // Friendly mint-green alien Scoop Artist standing on a duckboard behind Melt House counter (x = -0.95, z = -1.35)
  const sx = -0.95, sy = 0.16, sz = -1.35
  s.add('wood', block(0.55, 0.16, 0.9, 0.015), {at: [sx, 0.08, sz], ...WAFFLE})
  // Boots & flared coral-trimmed chef uniform coat
  for (const side of [-1, 1]) {
    s.add('enamel', block(0.16, 0.12, 0.14, 0.03), {at: [sx, sy + 0.06, sz + side * 0.12], ...DEEP_PLUM})
    s.add('cloth', turned([[0.07, 0.1], [0.08, 0.45]], 10), {at: [sx, sy, sz + side * 0.12], smooth: 45, ...INK_PLUM})
  }
  s.add('cloth', turned([[0.28, 0.35], [0.24, 0.65], [0.22, 0.96], [0.14, 1.08]], 14), {at: [sx, sy, sz], smooth: 50, ...RUBY_RED})
  // Crisp cream apron & brass name badge
  s.add('cloth', block(0.08, 0.48, 0.28, 0.018), {at: [sx + 0.2, sy + 0.72, sz], smooth: 40, ...CREAM})
  // Mint alien head with ear frills & twin curling antennae
  s.add('skin', ball(0.21, 3).scale(0.95, 0.96, 1.08), {at: [sx, sy + 1.28, sz], smooth: 60, ...SKIN_MINT})
  for (const side of [-1, 1]) {
    // Ear frills
    s.add('skin', ball(0.06, 1).scale(0.45, 0.65, 1.7), {at: [sx, sy + 1.28, sz + side * 0.24], turn: [side * 0.2, 0, 0], smooth: 45, ...SKIN_MINT})
    // Antennae with yellow tips
    s.add('skin', tube([[sx, sy + 1.44, sz + side * 0.07], [sx + 0.04, sy + 1.58, sz + side * 0.15]], 0.016, {n: 6}), {smooth: 45, ...SKIN_MINT})
    s.add('enamel', ball(0.036, 2), {at: [sx + 0.05, sy + 1.6, sz + side * 0.16], smooth: 50, ...SKIN_YELLOW})
    // Expressive eyes
    s.add('enamel', ball(0.045, 2).scale(0.6, 1, 1), {at: [sx + 0.18, sy + 1.31, sz + side * 0.08], smooth: 50, ...CREAM})
    s.add('enamel', ball(0.028, 2).scale(0.55, 1, 1), {at: [sx + 0.205, sy + 1.31, sz + side * 0.08], smooth: 50, ...DEEP_PLUM})
  }
  // Happy smile
  s.add('enamel', tube([[sx + 0.19, sy + 1.2, sz - 0.06], [sx + 0.21, sy + 1.17, sz], [sx + 0.19, sy + 1.2, sz + 0.06]], 0.012, {n: 5}), {smooth: 45, ...DEEP_PLUM})
  // Striped ice-cream parlor cap!
  s.add('cloth', turned([[0.15, 0], [0.16, 0.08], [0.12, 0.13], [0, 0.14]], 12), {at: [sx, sy + 1.45, sz], smooth: 45, ...CREAM})
  s.add('enamel', ring(0.155, 0.02, {n: 16, m: 6}), {at: [sx, sy + 1.47, sz], turn: [PI / 2, 0, 0], smooth: 45, ...RUBY_RED})

  // Arms: right arm holding up a freshly scooped swirl cone, left arm holding a brass scoop!
  s.add('skin', tube([[sx + 0.05, sy + 0.94, sz - 0.2], [sx + 0.26, sy + 1.04, sz - 0.3], [sx + 0.42, sy + 1.22, sz - 0.26]], 0.045, {n: 8}), {smooth: 45, ...SKIN_MINT})
  addSwirlCone(s, [sx + 0.45, sy + 1.16, sz - 0.25], 0.85, JELLY_PINK)
  s.add('skin', tube([[sx + 0.05, sy + 0.94, sz + 0.2], [sx + 0.24, sy + 0.92, sz + 0.28], [sx + 0.36, sy + 1.05, sz + 0.24]], 0.045, {n: 8}), {smooth: 45, ...SKIN_MINT})
  s.add('brass', tube([[sx + 0.36, sy + 1.05, sz + 0.24], [sx + 0.48, sy + 1.12, sz + 0.18]], 0.014, {n: 6}), {smooth: 40, ...GOLD_TRIM})
  s.add('brass', ball(0.045, 2), {at: [sx + 0.5, sy + 1.14, sz + 0.16], smooth: 50, ...CHROME})
}
