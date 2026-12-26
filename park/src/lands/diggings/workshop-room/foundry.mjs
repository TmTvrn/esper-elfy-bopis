// Red claw foundry machine with glowing white-blue/pink energy core & tractor beam, red arched display cabinets with robot heads, pictorial map stand, and LINK KIT shelves.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BENCH_WOOD, BOT_LIME, BOT_ORANGE, BOT_TEAL, BRASS, CORE_CYAN, CREAM_LABEL, CRYSTAL_PINK, ENAMEL_NAVY, EYE_DARK, FOUNDRY_RED, HAZARD_YELLOW, KIT_PURPLE, LAMP_WARM, PEGBOARD_BLUE, STEEL_WORN} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('foundry')
  clawFoundry(s)
  tractorBeam(s)
  redCabinets(s)
  mapStand(s)
  linkKitShelves(s)
  return {group: s.finish()}
}

function clawFoundry(s) {
  // Massive red claw furnace machine at the end of the aisle (A7-B9) surrounding a blazing white-blue & pink energy star!
  const m = frameAt(8.8, 0.55, 3.68, -0.08, 1.08)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Heavy red armored foundry housing
  put('enamel', block(2.65, 2.25, 1.4, 0.16).translate(0, -0.42, -0.55), {smooth: 35, ...FOUNDRY_RED})
  // 4 giant articulated red & cream industrial claws clamping around the energy core
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + PI / 4
    const pts = [
      [1.38 * cos(a), 1.38 * sin(a), -0.28],
      [1.06 * cos(a), 1.06 * sin(a), 0.25],
      [0.6 * cos(a), 0.6 * sin(a), 0.36],
    ]
    put('enamel', tube(pts, 0.22, {n: 6}), {smooth: 30, ...FOUNDRY_RED})
    put('ceramic', block(0.28, 0.24, 0.34, 0.04).rotateZ(a).translate(0.56 * cos(a), 0.56 * sin(a), 0.38), {...CREAM_LABEL})
  }
  // Blazing white-blue faceted energy core + hot-pink crystal halo + radiating spikes!
  put('lamp', ball(0.38, 2), {...CORE_CYAN})
  put('lamp', ring(0.56, 0.085, {n: 16, m: 6}), {...CRYSTAL_PINK})
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU
    put('lamp', block(0.32, 0.055, 0.055, 0.01).rotateZ(a).translate(0.52 * cos(a), 0.52 * sin(a), 0.06), {...CRYSTAL_PINK})
  }
}

function tractorBeam(s) {
  // Luminous cyan-white tractor beam shooting straight from the energy core down to the Twin Claws demo vehicle on the bench!
  const from = spot(8.45, 0.55, 3.68)
  const to = spot(4.65, -1.24, 1.42)
  s.add('lamp', tube([from, to], 0.05, {n: 8, straight: true}), {...CORE_CYAN})
  s.add('lamp', ball(0.15, 1), {at: to, ...CORE_CYAN})
}

function redCabinets(s) {
  // Arched red display cabinet below the foundry (d=9.1, r=0.62) showcasing 5 cute mini-robots on recessed warm shelves
  const m1 = frameAt(9.1, 0.62, 0, -0.06, 1)
  const put1 = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m1), opt)
  put1('enamel', block(2.25, 2.25, 0.78, 0.08).translate(0, 1.12, 0), {...FOUNDRY_RED})
  put1('brass', ring(0.88, 0.075, {n: 16, m: 6, arc: PI}).translate(0, 1.28, 0.4), {...BRASS})
  put1('wood', block(1.72, 1.08, 0.08, 0.02).translate(0, 1.4, 0.36), {...BENCH_WOOD})
  put1('brass', block(1.68, 0.045, 0.24, 0.008).translate(0, 1.4, 0.44), {...BRASS})
  put1('brass', block(1.68, 0.045, 0.24, 0.008).translate(0, 0.96, 0.44), {...BRASS})
  put1('lamp', block(1.4, 0.05, 0.06, 0.01).translate(0, 1.9, 0.42), {...LAMP_WARM})
  const heads = [
    [-0.55, 1.56, CRYSTAL_PINK],
    [0, 1.56, BOT_LIME],
    [0.55, 1.56, BOT_TEAL],
    [-0.36, 1.12, PEGBOARD_BLUE],
    [0.36, 1.12, BOT_ORANGE],
  ]
  for (const [hx, hy, look] of heads) {
    put1('enamel', block(0.26, 0.24, 0.22, 0.04).translate(hx, hy, 0.44), {...look})
    for (const ex of [-0.06, 0.06]) put1('lamp', ball(0.026, 1).translate(hx + ex, hy + 0.02, 0.56), {...LAMP_WARM})
  }
  for (let row = 0; row < 2; row++) {
    for (const dx of [-0.45, 0.45]) {
      put1('enamel', block(0.76, 0.24, 0.06, 0.015).translate(dx, 0.24 + row * 0.3, 0.4), {...FOUNDRY_RED})
      put1('brass', block(0.24, 0.035, 0.04, 0.006).translate(dx, 0.24 + row * 0.3, 0.44), {...BRASS})
    }
  }

  // Right upper red industrial bulkhead with recessed warm window & cute cyan alien mascot (C11-D12, clear of map stand!)
  const m2 = frameAt(6.9, 3.18, 0, -0.45, 1)
  const put2 = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m2), opt)
  put2('enamel', block(2.6, 3.7, 0.9, 0.14).translate(0, 1.85, 0), {...FOUNDRY_RED})
  put2('brass', block(1.42, 0.72, 0.14, 0.04).translate(0, 2.86, 0.44), {...BRASS})
  put2('wood', block(1.24, 0.56, 0.16, 0.03).translate(0, 2.86, 0.46), {...BENCH_WOOD})
  put2('lamp', block(1.1, 0.05, 0.06, 0.01).translate(0, 3.1, 0.52), {...LAMP_WARM})
  put2('enamel', ball(0.2, 2).scale(1.1, 0.95, 1).translate(0.05, 2.78, 0.56), {...BOT_TEAL})
  for (const ex of [-0.06, 0.06]) put2('enamel', ball(0.032, 1).translate(0.05 + ex, 2.8, 0.74), {...EYE_DARK})
  // Red industrial arched rib & column framing the far-right wall behind LINK KIT shelves
  put2('brass', ring(0.85, 0.08, {n: 16, m: 6, arc: PI}).translate(0.1, 1.35, 0.48), {...BRASS})
}

function mapStand(s) {
  // Pictorial map stand on the right aisle (C8-G10) with glowing geometric map diagram (ZERO garbled text!) and angled console!
  const m = frameAt(5.45, 1.68, 0, -0.78, 1.02)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Stand base & angled control console with 3 glowing buttons
  put('steel', block(1.12, 0.9, 0.44, 0.04).translate(0, 0.45, 0), {...KIT_PURPLE})
  put('brass', block(1.16, 0.14, 0.54, 0.02).rotateX(0.45).translate(0, 0.94, 0.22), {...BRASS})
  for (const bx of [-0.3, 0, 0.3]) put('lamp', block(0.18, 0.04, 0.22, 0.008).rotateX(0.45).translate(bx, 1.0, 0.26), {...LAMP_WARM})
  // Tall glowing pictorial map frame (pure geometric color zones, circuit grid & glowing ring — zero garbled map labels!)
  put('brass', block(1.24, 1.62, 0.16, 0.03).translate(0, 1.76, 0), {...BRASS})
  put('enamel', block(1.1, 1.46, 0.2, 0.02).translate(0, 1.76, 0.01), {...ENAMEL_NAVY})
  // Crisp cyan circuit grid & central energy ring
  for (const gy of [1.3, 1.76, 2.22]) put('lamp', block(0.96, 0.016, 0.02, 0.004).translate(0, gy, 0.115), {...CORE_CYAN})
  for (const gx of [-0.32, 0, 0.32]) put('lamp', block(0.016, 1.28, 0.02, 0.004).translate(gx, 1.76, 0.115), {...CORE_CYAN})
  put('lamp', ring(0.24, 0.03, {n: 20, m: 6}).translate(0, 1.76, 0.125), {...CORE_CYAN})
  for (const [mx, my, w, h, look] of [
    [-0.32, 2.18, 0.24, 0.2, BOT_LIME],
    [0.3, 2.16, 0.24, 0.22, BOT_TEAL],
    [-0.32, 1.34, 0.24, 0.2, KIT_PURPLE],
    [0.3, 1.36, 0.22, 0.2, HAZARD_YELLOW],
  ]) {
    put('enamel', block(w, h, 0.025, 0.005).translate(mx, my, 0.12), {...look})
  }
}

function linkKitShelves(s) {
  // Right-side shelves stocked with purple-and-cream LINK KIT boxes with clean readable "LINK KIT" lettering & yellow lightning emblem!
  const m = frameAt(4.65, 2.52, 0, -0.25, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('wood', block(2.25, 1.48, 0.65, 0.03).translate(0, 0.74, 0), {...ENAMEL_NAVY})
  const {geo: wLink} = lettering('LINK', 0.08, 0.01, {thick: 0.22, thin: 0.1, gap: 0.07})
  const {geo: wKit} = lettering('KIT', 0.08, 0.01, {thick: 0.22, thin: 0.1, gap: 0.07})
  for (let i = 0; i < 4; i++) {
    const bx = -0.78 + i * 0.52
    put('enamel', block(0.46, 0.52, 0.42, 0.025).translate(bx, 1.48, 0.14), {...KIT_PURPLE})
    put('paper', block(0.38, 0.28, 0.02, 0.005).translate(bx, 1.38, 0.36), {...CREAM_LABEL})
    put('enamel', wLink.clone().translate(bx, 1.42, 0.375), {...ENAMEL_NAVY})
    put('enamel', wKit.clone().translate(bx, 1.31, 0.375), {...ENAMEL_NAVY})
    put('lamp', block(0.055, 0.13, 0.02, 0.004).rotateZ(-0.25).translate(bx, 1.62, 0.36), {...HAZARD_YELLOW})
  }
}
