// Queue stanchions with glowing pink ropes, self-order kiosk, A-frame sandwich boards,
// pickup table with blade sign, and cozy bistro tables with alien diners on the east edge.
import {Set3, block, turned, tube, rope, ball, ring, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {addHeroBurger} from './dripburger.mjs'
import {addSwirlCone} from './melthouse.mjs'
import {
  BRASS, BUN_GOLD, CHERRY, CHROME, CREAM, CYAN_GLOW, DEEP_PLUM, GOLD_TRIM,
  HOT_PINK, INK_PLUM, JELLY_PINK, LILAC, LIME_GLOW, PINK_GLOW, RUBY_RED,
  SKIN_CORAL, SKIN_LILAC, SKIN_MINT, SKIN_YELLOW, SOUR_LIME, TIMBER, VIOLET,
  WARM_GLOW,
} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('queue')
  buildStanchions(s)
  buildOrderKiosk(s)
  buildSandwichBoards(s)
  buildPickupStation(s)
  buildDiningEdge(s)
  return {group: s.finish()}
}

function putText(s, word, [x, y, z], ry, h, maxW, mat) {
  const {geo, wide} = lettering(word, h, 0.022, {thick: 0.24, thin: 0.13, gap: 0.13})
  const k = Math.min(1, maxW / Math.max(0.01, wide))
  s.add(mat.k ? 'lamp' : 'enamel', geo.scale(k, 1, 1).rotateY(ry), {at: [x, y - h * 0.45, z], ...mat})
}

function buildStanchions(s) {
  const zs = [-3.4, -1.8, -0.2, 1.4]
  for (const z of zs) {
    s.add('enamel', turned([[0.14, 0], [0.13, 0.035], [0.06, 0.06]], 14), {at: [1.95, 0, z], smooth: 45, ...DEEP_PLUM})
    s.add('brass', turned([[0.032, 0.05], [0.032, 0.92]], 10), {at: [1.95, 0, z], smooth: 45, ...DEEP_PLUM})
    s.add('brass', turned([[0.048, 0.85], [0.048, 0.9]], 12), {at: [1.95, 0, z], smooth: 45, ...GOLD_TRIM})
    s.add('enamel', ball(0.065, 2), {at: [1.95, 0.97, z], smooth: 50, ...HOT_PINK})
  }
  for (let i = 1; i < zs.length; i++) {
    s.add('lamp', rope([1.95, 0.87, zs[i - 1]], [1.95, 0.87, zs[i]], 0.12, 0.022, {n: 8}), {smooth: 45, ...PINK_GLOW})
  }
}

function buildOrderKiosk(s) {
  const kx = 3.0, kz = -4.0
  // Pedestal base & plum kiosk column
  s.add('enamel', block(0.68, 0.1, 1.08, 0.02), {at: [kx, 0.05, kz], ...DEEP_PLUM})
  s.add('enamel', block(0.56, 1.72, 0.96, 0.025), {at: [kx, 0.92, kz], ...INK_PLUM})
  // Glowing cyan touchscreen on both east & west faces
  for (const side of [-1, 1]) {
    s.add('enamel', block(0.04, 0.44, 0.78, 0.01), {at: [kx + side * 0.28, 1.32, kz], ...DEEP_PLUM})
    s.add('lamp', block(0.03, 0.36, 0.7, 0.008), {at: [kx + side * 0.3, 1.32, kz], ...CYAN_GLOW})
    // Lime accent badge below screen
    s.add('enamel', block(0.03, 0.24, 0.74, 0.008), {at: [kx + side * 0.29, 0.88, kz], ...SOUR_LIME})
  }
  // Top marquee header: ORDER HERE
  s.add('enamel', block(0.64, 0.34, 1.06, 0.02), {at: [kx, 1.94, kz], ...HOT_PINK})
  s.add('brass', block(0.66, 0.035, 1.08, 0.008), {at: [kx, 1.78, kz], ...GOLD_TRIM})
  putText(s, 'ORDER HERE', [kx + 0.33, 1.94, kz], PI / 2, 0.15, 0.92, CREAM)
  putText(s, 'ORDER HERE', [kx - 0.33, 1.94, kz], -PI / 2, 0.15, 0.92, CREAM)
}

function buildSandwichBoards(s) {
  function aframe(x, z, yaw, bodyMat, title, kind) {
    const cos = Math.cos(yaw), sin = Math.sin(yaw)
    const P = (lx, ly, lz) => [x + lx * cos + lz * sin, ly, z - lx * sin + lz * cos]
    s.add('enamel', block(0.64, 0.055, 0.24, 0.015), {at: P(0, 1.04, 0), turn: [0, yaw, 0], ...HOT_PINK})
    s.add('enamel', block(0.54, 0.04, 0.24, 0.008), {at: P(0, 0.18, 0), turn: [0, yaw, 0], ...DEEP_PLUM})
    for (const side of [-1, 1]) {
      s.add('enamel', block(0.6, 0.98, 0.04, 0.01), {at: P(0, 0.52, side * 0.11), turn: [side * 0.08, yaw, 0], ...DEEP_PLUM})
      s.add('enamel', block(0.54, 0.86, 0.03, 0.008), {at: P(0, 0.54, side * 0.145), turn: [0, yaw, 0], ...bodyMat})
      putText(s, title, P(0, 0.84, side * 0.175), yaw + (side > 0 ? 0 : PI), 0.105, 0.46, CREAM)
    }
    if (kind === 'melt') addSwirlCone(s, [x, 1.06, z], 0.65, JELLY_PINK)
    if (kind === 'stack') addHeroBurger(s, [x, 1.06, z], 0.72)
    if (kind === 'jelly') {
      s.add('enamel', turned([[0.045, 0], [0.068, 0.15], [0, 0.15]], 10), {at: [x, 1.06, z], smooth: 45, ...JELLY_PINK})
      s.add('enamel', ball(0.055, 2).scale(1, 0.72, 1), {at: [x, 1.22, z], smooth: 50, ...CREAM})
    }
  }
  aframe(2.68, -2.85, 0.62, RUBY_RED, 'MELT HOUSE', 'melt')
  aframe(2.68, -0.75, 0.55, LILAC, 'JELLY MILK', 'jelly')
  aframe(1.15, 4.95, 0.18, INK_PLUM, 'DRIPBURGER', 'stack')

  // Cheerful standing alien guest in the queue lane admiring the Dripburger & Melt House counters!
  const gx = 1.22, gz = 1.35, gyaw = -1.78
  const gc = Math.cos(gyaw), gs = Math.sin(gyaw)
  const GP = (lx, ly, lz) => [gx + lx * gc + lz * gs, ly, gz - lx * gs + lz * gc]
  for (const side of [-1, 1]) {
    s.add('enamel', block(0.13, 0.1, 0.2, 0.03), {at: GP(side * 0.11, 0.05, 0.02), turn: [0, gyaw, 0], ...DEEP_PLUM})
    s.add('cloth', turned([[0.065, 0.08], [0.075, 0.42]], 10), {at: GP(side * 0.11, 0, 0), smooth: 45, ...INK_PLUM})
  }
  s.add('cloth', turned([[0.24, 0.34], [0.21, 0.68], [0.19, 0.94], [0.12, 1.04], [0, 1.04]], 14), {at: [gx, 0, gz], smooth: 50, ...SOUR_LIME})
  s.add('skin', ball(0.2, 3).scale(1.06, 0.94, 0.98), {at: GP(0, 1.22, 0.02), smooth: 60, ...SKIN_CORAL})
  for (const side of [-1, 1]) {
    s.add('skin', tube([GP(side * 0.08, 1.38, 0.02), GP(side * 0.15, 1.52, 0.05)], 0.015, {n: 6}), {smooth: 45, ...SKIN_CORAL})
    s.add('enamel', ball(0.036, 1), {at: GP(side * 0.16, 1.54, 0.05), smooth: 45, ...SKIN_YELLOW})
    s.add('enamel', ball(0.04, 2).scale(1, 1, 0.6), {at: GP(side * 0.075, 1.25, 0.19), smooth: 50, ...CREAM})
    s.add('enamel', ball(0.024, 2).scale(1, 1, 0.6), {at: GP(side * 0.075, 1.25, 0.21), smooth: 50, ...DEEP_PLUM})
  }
  // Left arm pointing excitedly up toward the Dripburger menu!
  s.add('cloth', tube([GP(-0.18, 0.88, 0.02), GP(-0.34, 1.08, 0.16), GP(-0.38, 1.28, 0.26)], 0.044, {n: 8}), {smooth: 45, ...SOUR_LIME})
  s.add('skin', ball(0.055, 2), {at: GP(-0.39, 1.31, 0.28), smooth: 50, ...SKIN_CORAL})
  s.add('cloth', tube([GP(0.18, 0.88, 0.02), GP(0.24, 0.66, 0.08)], 0.042, {n: 8}), {smooth: 45, ...SOUR_LIME})
}

function buildPickupStation(s) {
  const px = 3.0, pz = 4.35
  // Pickup counter cabinet
  s.add('enamel', block(0.86, 0.88, 1.68, 0.025), {at: [px, 0.44, pz], ...INK_PLUM})
  s.add('enamel', block(0.96, 0.1, 1.78, 0.02), {at: [px, 0.93, pz], ...CREAM})
  s.add('brass', block(0.98, 0.028, 1.8, 0.008), {at: [px, 0.93, pz], ...GOLD_TRIM})
  // Single-post overhead PICKUP blade sign
  s.add('enamel', tube([[px, 0.95, pz - 0.68], [px, 2.25, pz - 0.68]], 0.038, {n: 10}), {smooth: 45, ...DEEP_PLUM})
  s.add('enamel', block(1.06, 0.46, 0.08, 0.015), {at: [px, 2.48, pz - 0.68], ...DEEP_PLUM})
  s.add('lamp', block(0.98, 0.36, 0.095, 0.01), {at: [px, 2.48, pz - 0.68], ...LIME_GLOW})
  putText(s, 'PICKUP', [px, 2.48, pz - 0.62], 0, 0.2, 0.85, DEEP_PLUM)
  putText(s, 'PICKUP', [px, 2.48, pz - 0.74], PI, 0.2, 0.85, DEEP_PLUM)
  // Kraft takeaway bags & order trays waiting on the pickup deck
  for (let i = 0; i < 3; i++) {
    const bz = pz - 0.32 + i * 0.46
    s.add('wood', block(0.24, 0.3, 0.18, 0.012), {at: [px + 0.04, 1.12, bz], turn: [0, (i - 1) * 0.18, 0], ...BUN_GOLD})
    s.add('enamel', block(0.25, 0.05, 0.04, 0.008), {at: [px + 0.04, 1.28, bz], turn: [0, (i - 1) * 0.18, 0], ...HOT_PINK})
  }
}

function addAlienDiner(s, [x, y, z], yaw, skin, outfit, hasCone = false) {
  // Seated alien diner with antennae, expressive eyes, and cheerful posture
  const cos = Math.cos(yaw), sin = Math.sin(yaw)
  const P = (lx, ly, lz) => [x + lx * cos + lz * sin, y + ly, z - lx * sin + lz * cos]
  s.add('cloth', turned([[0.18, 0], [0.22, 0.18], [0.19, 0.42], [0.12, 0.52], [0, 0.52]], 12), {at: P(0, 0.48, 0), smooth: 50, ...outfit})
  s.add('skin', ball(0.2, 3).scale(1.06, 0.94, 0.96), {at: P(0, 1.16, 0.02), smooth: 60, ...skin})
  for (const side of [-1, 1]) {
    s.add('skin', tube([P(side * 0.08, 1.32, 0.02), P(side * 0.15, 1.46, 0.05)], 0.015, {n: 6}), {smooth: 45, ...skin})
    s.add('enamel', ball(0.034, 1), {at: P(side * 0.16, 1.48, 0.05), smooth: 45, ...HOT_PINK})
    s.add('enamel', ball(0.04, 2).scale(1, 1, 0.6), {at: P(side * 0.075, 1.19, 0.19), smooth: 50, ...CREAM})
    s.add('enamel', ball(0.024, 2).scale(1, 1, 0.6), {at: P(side * 0.075, 1.19, 0.21), smooth: 50, ...DEEP_PLUM})
    // Arms resting toward table
    s.add('cloth', tube([P(side * 0.18, 0.86, 0.02), P(side * 0.22, 0.78, 0.22)], 0.042, {n: 8}), {smooth: 45, ...outfit})
  }
  if (hasCone) addSwirlCone(s, P(0.24, 0.78, 0.28), 0.78, SOUR_LIME)
}

function buildDiningEdge(s) {
  // Two stylish Canopy Market bistro tables on the east edge (x = 5.15, z = -1.6 and z = 2.0)
  const tables = [
    {x: 5.15, z: -1.6, top: CREAM, accent: RUBY_RED, guest: [SKIN_YELLOW, VIOLET, true]},
    {x: 5.15, z: 2.0, top: CREAM, accent: CHERRY, guest: [SKIN_LILAC, SKIN_CORAL, false]},
  ]
  for (const t of tables) {
    // Brass tulip pedestal table with solid capped cream marble top
    s.add('brass', turned([[0.32, 0], [0.28, 0.04], [0.065, 0.12], [0.055, 0.72], [0.22, 0.74], [0, 0.74]], 16), {
      at: [t.x, 0, t.z], smooth: 50, ...BRASS,
    })
    s.add('stone', turned([[0, 0], [0.58, 0], [0.58, 0.055], [0.56, 0.065], [0, 0.065]], 20), {at: [t.x, 0.74, t.z], smooth: 50, ...t.top})
    s.add('brass', ring(0.585, 0.016, {n: 24, m: 8}), {at: [t.x, 0.768, t.z], turn: [PI / 2, 0, 0], smooth: 50, ...GOLD_TRIM})
    // Meal tray with mini House Stack Burger & drink cup on table
    s.add('enamel', block(0.42, 0.025, 0.32, 0.008), {at: [t.x - 0.12, 0.82, t.z + 0.06], turn: [0, 0.2, 0], ...t.accent})
    addHeroBurger(s, [t.x - 0.15, 0.835, t.z + 0.05], 0.56)
    s.add('enamel', turned([[0.04, 0], [0.055, 0.14], [0, 0.14]], 10), {at: [t.x + 0.18, 0.81, t.z - 0.14], smooth: 45, ...SOUR_LIME})
    // Two bistro chairs with solid capped upholstered seats flanking each table
    for (const side of [-1, 1]) {
      const cx = t.x + side * 0.76, cz = t.z
      s.add('brass', turned([[0.22, 0], [0.04, 0.08], [0.04, 0.44]], 12), {at: [cx, 0, cz], smooth: 45, ...DEEP_PLUM})
      s.add('enamel', turned([[0, 0], [0.24, 0], [0.24, 0.06], [0, 0.06]], 14), {at: [cx, 0.44, cz], smooth: 45, ...t.accent})
      s.add('enamel', block(0.06, 0.36, 0.42, 0.018), {at: [cx + side * 0.21, 0.68, cz], ...t.accent})
    }
    // Seated alien diner on the east chair facing west toward the counters
    addAlienDiner(s, [t.x + 0.76, 0, t.z], -PI / 2, t.guest[0], t.guest[1], t.guest[2])
  }
}
