// Overhead suspended Menu Gantry spanning Jelly Milk, Melt House, and Dripburger:
// procedural 3D lettering boards, lime/violet checkerboard frieze, 3D winking alien medallion,
// giant sculpted hanging burger, and glowing under-soffit cove lighting (zero image textures).
import {Set3, block, turned, tube, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {addHeroBurger} from './dripburger.mjs'
import {addSwirlCone} from './melthouse.mjs'
import {
  BRASS, BUN_GOLD, CHERRY, CHROME, CREAM, CYAN_GLOW, DEEP_PLUM, GOLD_TRIM,
  HOT_PINK, INK_PLUM, JELLY_PINK, LILAC, LIME_GLOW, PINK_GLOW, RUBY_RED,
  SKIN_LILAC, SOUR_LIME, VIOLET, WARM_GLOW,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('gantry')
  buildDripburgerGantry(s)
  buildMeltHouseAndJellyMarquees(s)
  return {group: s.finish()}
}

function putSignText(s, word, [x, y, z], h, maxW, mat, {depth = 0.032} = {}) {
  const {geo, wide} = lettering(word, h, depth, {thick: 0.24, thin: 0.13, gap: 0.13})
  const k = Math.min(1, maxW / Math.max(0.01, wide))
  // lettering() builds in XY facing +z; rotateY(PI/2) makes it face +x (east, toward guests!)
  s.add(mat.k ? 'lamp' : 'enamel', geo.scale(k, 1, 1).rotateY(PI / 2), {
    at: [x, y - h * 0.45, z], ...mat,
  })
}

function buildDripburgerGantry(s) {
  // Ceiling suspension rods with brass collars (z = 0.0, 2.1, 4.1)
  for (const z of [0.0, 2.1, 4.1]) {
    s.add('enamel', tube([[-0.1, 2.7, z], [-0.1, 4.82, z]], 0.04, {n: 10}), {smooth: 45, ...DEEP_PLUM})
    s.add('brass', turned([[0.075, 0], [0.075, 0.05]], 12), {at: [-0.1, 4.38, z], smooth: 45, ...BRASS})
  }
  // Stepped plum gantry cabinet (z = -0.25..4.35, y = 2.68..4.38)
  s.add('enamel', block(0.28, 1.72, 4.66, 0.022), {at: [-0.08, 3.54, 2.05], ...INK_PLUM})
  s.add('enamel', block(0.32, 0.08, 4.72, 0.015), {at: [-0.06, 2.66, 2.05], ...DEEP_PLUM})
  s.add('brass', block(0.05, 0.035, 4.72, 0.008), {at: [0.1, 2.66, 2.05], ...GOLD_TRIM})
  // Warm glowing under-menu cove strip
  s.add('lamp', block(0.1, 0.025, 4.44, 0.005), {at: [-0.02, 2.61, 2.05], ...WARM_GLOW})

  // Lime & violet checkerboard frieze band above the menu panels (y = 3.78..4.02)
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 2; j++) {
      s.add('enamel', block(0.03, 0.11, 0.18, 0.004), {
        at: [0.075, 3.82 + j * 0.115, -0.08 + i * 0.185],
        ...((i + j) % 2 ? SOUR_LIME : VIOLET),
      })
    }
  }

  // Bold 3D DRIPBURGER wordmark header on upper right (z = 1.0..4.15, y = 4.18)
  s.add('enamel', block(0.06, 0.44, 2.95, 0.015), {at: [0.08, 4.18, 2.62], ...CHERRY})
  s.add('brass', block(0.07, 0.03, 3.0, 0.006), {at: [0.085, 4.4, 2.62], ...GOLD_TRIM})
  putSignText(s, 'DRIPBURGER', [0.125, 4.18, 2.62], 0.3, 2.7, CREAM, {depth: 0.04})

  // 3D Sculpted Winking Alien Chef Medallion on upper left (z = 0.42, y = 4.16)
  s.add('brass', turned([[0.46, 0], [0.46, 0.06]], 20), {at: [0.08, 4.16, 0.42], turn: [0, 0, -PI / 2], smooth: 50, ...GOLD_TRIM})
  s.add('enamel', turned([[0.41, 0], [0.41, 0.05]], 20), {at: [0.1, 4.16, 0.42], turn: [0, 0, -PI / 2], smooth: 50, ...DEEP_PLUM})
  // Alien head relief inside medallion
  s.add('skin', ball(0.24, 2).scale(0.38, 0.95, 1.05), {at: [0.15, 4.14, 0.42], smooth: 55, ...SKIN_LILAC})
  for (const side of [-1, 1]) {
    s.add('skin', tube([[0.15, 4.32, 0.42 + side * 0.08], [0.17, 4.46, 0.42 + side * 0.16]], 0.018, {n: 6}), {smooth: 45, ...SKIN_LILAC})
    s.add('lamp', ball(0.04, 1), {at: [0.18, 4.48, 0.42 + side * 0.17], smooth: 45, ...(side > 0 ? PINK_GLOW : CYAN_GLOW)})
  }
  // Open eye + playful wink arc
  s.add('enamel', ball(0.055, 2).scale(0.4, 1, 1), {at: [0.22, 4.19, 0.33], smooth: 50, ...CREAM})
  s.add('enamel', ball(0.032, 2).scale(0.4, 1, 1), {at: [0.24, 4.19, 0.33], smooth: 50, ...DEEP_PLUM})
  s.add('enamel', tube([[0.23, 4.18, 0.46], [0.24, 4.22, 0.51], [0.23, 4.18, 0.56]], 0.015, {n: 5}), {smooth: 45, ...DEEP_PLUM})
  s.add('enamel', tube([[0.23, 4.06, 0.34], [0.24, 4.02, 0.42], [0.23, 4.06, 0.5]], 0.015, {n: 5}), {smooth: 45, ...HOT_PINK})

  // Three framed menu board bays: SIDES | BURGERS | DROPS
  const boards = [
    {z: 0.45, w: 1.24, head: 'SIDES', items: ['TWIST FRIES', 'LOADED'], tab: SOUR_LIME, ink: DEEP_PLUM},
    {z: 2.08, w: 1.82, head: 'BURGERS', items: ['HOUSE STACK', 'CRUNCH DBL'], tab: HOT_PINK, ink: CREAM},
    {z: 3.65, w: 1.14, head: 'DROPS', items: ['CLOUD FIZZ', 'BLUE POP'], tab: CYAN_GLOW, ink: DEEP_PLUM},
  ]
  for (const b of boards) {
    // Dark plum recessed backing & brass bottom lip
    s.add('enamel', block(0.06, 0.96, b.w, 0.012), {at: [0.08, 3.22, b.z], ...DEEP_PLUM})
    s.add('brass', block(0.08, 0.025, b.w + 0.02, 0.005), {at: [0.09, 2.74, b.z], ...GOLD_TRIM})
    // Colored category header tab
    s.add(b.tab.k ? 'lamp' : 'enamel', block(0.04, 0.24, b.w - 0.06, 0.008), {at: [0.11, 3.56, b.z], ...b.tab})
    putSignText(s, b.head, [0.135, 3.56, b.z], 0.145, b.w - 0.18, b.ink, {depth: 0.02})
    // Two crisp menu line items + divider bar
    b.items.forEach((txt, idx) => {
      putSignText(s, txt, [0.12, 3.24 - idx * 0.25, b.z], 0.11, b.w - 0.18, CREAM, {depth: 0.018})
    })
    s.add('enamel', block(0.02, 0.016, b.w - 0.22, 0.003), {at: [0.115, 3.12, b.z], ...VIOLET})
    s.add('enamel', block(0.03, 0.035, b.w - 0.06, 0.005), {at: [0.11, 2.78, b.z], ...SOUR_LIME})
  }

  // Giant Sculpted 3D Hero Hanging Burger framing the north end of the Dripburger gantry (zero overlap with menu copy)
  s.add('brass', tube([[0.36, 4.78, 4.76], [0.36, 3.62, 4.76]], 0.02, {n: 6}), {smooth: 40, ...GOLD_TRIM})
  addHeroBurger(s, [0.36, 2.95, 4.76], 1.65)
}

function buildMeltHouseAndJellyMarquees(s) {
  // ---- Melt House Ruby & Gold Arched Marquee (z = -2.35..-0.42, y = 2.85..3.85) ----
  for (const z of [-2.22, -0.56]) {
    s.add('brass', tube([[-0.08, 3.65, z], [-0.08, 4.82, z]], 0.032, {n: 8}), {smooth: 45, ...BRASS})
  }
  s.add('enamel', block(0.24, 0.92, 1.88, 0.022), {at: [-0.08, 3.35, -1.39], ...RUBY_RED})
  s.add('brass', block(0.28, 0.055, 1.94, 0.012), {at: [-0.06, 2.89, -1.39], ...GOLD_TRIM})
  s.add('brass', block(0.28, 0.055, 1.94, 0.012), {at: [-0.06, 3.81, -1.39], ...GOLD_TRIM})
  // Cloud-scallop brass crest along top of Melt House sign
  for (let i = 0; i < 5; i++) {
    s.add('enamel', ball(0.14, 2).scale(0.55, 0.85, 1.15), {at: [0.02, 3.85, -2.05 + i * 0.33], smooth: 50, ...CREAM})
  }
  putSignText(s, 'MELT HOUSE', [0.065, 3.48, -1.39], 0.24, 1.68, CREAM, {depth: 0.032})
  putSignText(s, 'GELATO  CONES', [0.065, 3.12, -1.39], 0.125, 1.62, GOLD_TRIM, {depth: 0.02})
  // Hanging 3D sculptural cone icon beside Melt House marquee
  addSwirlCone(s, [0.36, 2.68, -0.68], 1.25, SOUR_LIME)

  // ---- Jelly Milk Pastel Lilac & Pink Marquee (z = -4.22..-2.5, y = 2.85..3.72) ----
  for (const z of [-4.05, -2.68]) {
    s.add('brass', tube([[-0.08, 3.6, z], [-0.08, 4.82, z]], 0.03, {n: 8}), {smooth: 45, ...CHROME})
  }
  s.add('enamel', block(0.22, 0.84, 1.68, 0.022), {at: [-0.08, 3.3, -3.36], ...LILAC})
  s.add('enamel', block(0.26, 0.06, 1.74, 0.012), {at: [-0.06, 2.88, -3.36], ...JELLY_PINK})
  s.add('enamel', block(0.26, 0.06, 1.74, 0.012), {at: [-0.06, 3.72, -3.36], ...JELLY_PINK})
  putSignText(s, 'JELLY MILK', [0.055, 3.42, -3.36], 0.22, 1.5, DEEP_PLUM, {depth: 0.03})
  putSignText(s, 'PARFAIT  BAR', [0.055, 3.1, -3.36], 0.12, 1.46, CREAM, {depth: 0.02})
}
