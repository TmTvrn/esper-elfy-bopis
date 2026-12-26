// Giant overhead toy robot suspended under the ceiling: red/slate chest with giant gold gear, blue + hand & pink controller hand snapping with sparks, sleeping builder in right elbow.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {cog} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, ENAMEL_NAVY, LAMP_WARM, NEON_CYAN, NEON_LIME, NEON_PINK, ROBOT_BLUE, ROBOT_ORANGE, ROBOT_PINK, ROBOT_PURPLE, ROBOT_RED, ROBOT_WHITE, ROBOT_YELLOW, SLATE_DARK, SPARK_HOT, STEEL_WORN} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('robot')
  chassisAndGear(s)
  leftArmAndBlueHand(s)
  rightArmAndPinkHand(s)
  sleepingBuilderInElbow(s)
  snapSparks(s)
  return {group: s.finish()}
}

function chassisAndGear(s) {
  // Massive angled red & dark-slate robot torso suspended high overhead (d=4.35, r=-0.1, y=4.45)
  const m = frameAt(4.35, -0.1, 4.45, 0.08, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('enamel', block(2.6, 1.35, 1.35, 0.1).rotateZ(0.24), {smooth: 35, ...ROBOT_RED})
  put('steel', block(2.15, 0.85, 1.48, 0.08).rotateZ(0.24).translate(0, -0.35, 0.06), {smooth: 35, ...ROBOT_WHITE})
  // Glowing hot-pink chest vent bar beneath the gear
  put('lamp', block(1.38, 0.16, 0.14, 0.03).rotateZ(0.24).translate(0.02, -0.45, 0.78), {...NEON_PINK})
  // Huge golden gear emblem bolted to the front chest!
  put('brass', cog(0.62, {teeth: 12, deep: 0.16, rim: 0.65, hub: 0.28, spokes: 6}).rotateZ(0.24).translate(0.1, 0.22, 0.72), {smooth: 40, ...BRIGHT_GOLD})
  // Hanging steel chain & yellow crane hook on the left side
  const hookP = spot(4.0, -1.62, 3.85)
  s.add('steel', tube([[hookP[0], 5.35, hookP[2]], [hookP[0], 3.95, hookP[2]]], 0.055, {n: 6, straight: true}), {...STEEL_WORN})
  s.add('enamel', block(0.22, 0.34, 0.22, 0.04), {at: hookP, ...ROBOT_YELLOW})
  s.add('brass', ring(0.14, 0.04, {n: 14, m: 6, arc: PI * 1.4}).rotateZ(2.2), {at: [hookP[0], hookP[1] - 0.26, hookP[2]], ...BRIGHT_GOLD})
}

function leftArmAndBlueHand(s) {
  // Left shoulder hub, yellow elbow & chunky blue controller hand with lime + D-pad (d=4.4, r=-1.4.. -0.15)
  const sm = frameAt(4.4, -1.52, 3.65, 0.15, 1)
  s.add('steel', turned([[0.48, -0.25], [0.48, 0.25]], 14).rotateX(PI / 2).applyMatrix4(sm), {smooth: 45, ...STEEL_WORN})
  s.add('brass', ring(0.36, 0.065, {n: 18, m: 6}).translate(0, 0, 0.24).applyMatrix4(sm), {...BRIGHT_GOLD})
  // Yellow upper arm elbow strut sweeping down to the blue hand
  s.add('enamel', tube([spot(4.4, -1.52, 3.45), spot(4.45, -1.05, 2.95), spot(4.5, -0.62, 2.95)], 0.24, {n: 8}), {smooth: 35, ...ROBOT_YELLOW})

  // Chunky blue hand/controller module with bright lime "+" D-pad & wheeled wrist!
  const hm = frameAt(4.45, -0.52, 2.95, 0.06, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(hm), opt)
  put('enamel', block(0.95, 0.56, 0.54, 0.08), {smooth: 35, ...ROBOT_BLUE})
  // Bright lime-green "+" D-pad on the front face!
  put('lamp', block(0.28, 0.1, 0.08, 0.015).translate(0.12, 0.04, 0.28), {...NEON_LIME})
  put('lamp', block(0.1, 0.28, 0.08, 0.015).translate(0.12, 0.04, 0.28), {...NEON_LIME})
  // Yellow wheel hub on lower-left of blue hand
  put('steel', turned([[0.22, -0.14], [0.22, 0.14]], 14).rotateX(PI / 2).translate(-0.22, -0.22, 0.18), {smooth: 45, ...SLATE_DARK})
  put('brass', turned([[0.12, -0.16], [0.12, 0.16]], 12).rotateX(PI / 2).translate(-0.22, -0.22, 0.18), {smooth: 45, ...BRIGHT_GOLD})
}

function rightArmAndPinkHand(s) {
  // Right massive yellow elbow & hot-pink controller hand reaching left to snap onto the blue hand!
  const em = frameAt(4.3, 1.55, 4.15, -0.1, 1)
  s.add('enamel', tube([spot(4.3, 2.15, 4.55), spot(4.3, 1.55, 3.72), spot(4.35, 0.88, 3.22)], 0.28, {n: 8}), {smooth: 35, ...ROBOT_YELLOW})
  s.add('steel', ring(0.68, 0.12, {n: 18, m: 6}).applyMatrix4(em), {smooth: 45, ...ROBOT_YELLOW})

  // Chunky hot-pink controller hand module with colored buttons & wheeled wrist!
  const hm = frameAt(4.42, 0.44, 3.04, -0.08, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(hm), opt)
  put('enamel', block(1.02, 0.56, 0.54, 0.08).rotateZ(0.16), {smooth: 35, ...ROBOT_PINK})
  // 4 glowing arcade buttons on left side of pink hand
  for (const [bx, by, look] of [[-0.28, 0.08, NEON_CYAN], [-0.16, 0.14, ROBOT_YELLOW], [-0.26, -0.06, ROBOT_BLUE], [-0.14, -0.02, ROBOT_RED]]) {
    put('lamp', ball(0.048, 1).translate(bx, by, 0.29), {...look})
  }
  put('steel', turned([[0.22, -0.14], [0.22, 0.14]], 14).rotateX(PI / 2).translate(0.1, -0.24, 0.18), {smooth: 45, ...SLATE_DARK})
  put('brass', turned([[0.12, -0.16], [0.12, 0.16]], 12).rotateX(PI / 2).translate(0.1, -0.24, 0.18), {smooth: 45, ...BRIGHT_GOLD})
}

function sleepingBuilderInElbow(s) {
  // Cute little orange/brown builder robot fast asleep inside the right yellow elbow joint with purple star blanket & tiny mug!
  const m = frameAt(4.15, 1.52, 4.18, -0.05, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Cozy shelf/cradle + draped purple blanket
  put('cloth', block(0.75, 0.14, 0.55, 0.04).translate(0, -0.14, 0), {...ROBOT_WHITE})
  put('cloth', block(0.32, 0.45, 0.14, 0.03).translate(0.24, -0.26, 0.22), {...ROBOT_PURPLE})
  // Sleeping round builder in orange jacket with goggles & happy closed-eye screen
  put('cloth', ball(0.22, 2).scale(1.25, 0.9, 0.95).translate(-0.08, 0.05, 0.04), {smooth: 50, ...ROBOT_ORANGE})
  put('enamel', ball(0.17, 2).translate(-0.06, 0.22, 0.08), {smooth: 50, ...ENAMEL_NAVY})
  put('lamp', block(0.14, 0.03, 0.02, 0.005).translate(-0.06, 0.2, 0.24), {...NEON_CYAN})
  // Tiny coffee mug beside the sleeping builder
  put('ceramic', turned([[0.055, 0], [0.055, 0.11], [0, 0.115]], 10).translate(0.34, -0.04, 0.12), {...ROBOT_WHITE})
}

function snapSparks(s) {
  // Bright radial electrical spark bursts right where the blue and pink robot hands snap together!
  const sp = spot(4.35, -0.03, 3.0)
  s.add('lamp', ball(0.16, 2), {at: sp, ...SPARK_HOT})
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.25
    const dir = [cos(a) * 0.45, sin(a) * 0.45, 0]
    const m = frameAt(4.32, -0.03, 3.0, 0, 1)
    s.add('lamp', tube([[0, 0, 0], [dir[0] * 0.55, dir[1] * 0.55, 0.04], [dir[0], dir[1], 0.06]], t => 0.03 * (1 - 0.7 * t), {n: 5, straight: true}).applyMatrix4(m), {...SPARK_HOT})
  }
}
