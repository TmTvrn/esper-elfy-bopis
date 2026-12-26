// Giant stacked dice towers, fanned playing card arch with hexagon gems, turquoise neon tube, tiny jumping figure and dart-pinned score sheet.
import {Set3, T, V, block, turned, tube, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {gem, star} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, CARD_CREAM, CARD_PLUM, CARD_VIOLET, DIE_AMBER, DIE_LIME, DIE_MAGENTA, DIE_TEAL, DIE_TEAL_GLAZE, DIE_VIOLET, ENAMEL_NAVY, EYE_DARK, EYE_WHITE, LAMP_WARM, NEON_CYAN, PIP_CREAM, VELVET_PURPLE, VELVET_RED} from './looks.mjs'
import {alienEye, giantDie} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

const ARCH_Z = -3.45

export function build() {
  const s = new Set3('arch')
  leftDiceTower(s)
  rightDiceTower(s)
  cardFanArch(s)
  neonTube(s)
  tinyJumper(s)
  dartScoreSheet(s)
  return {group: s.finish()}
}

function leftDiceTower(s) {
  const x = -2.35
  // Bottom: giant magenta swirled resin die (5 pips front)
  giantDie(s, [x - 0.1, 0.62, ARCH_Z + 0.18], 1.24, 'resin', DIE_MAGENTA, {yaw: 0.24, front: 5, side: 4, top: 3})
  // Middle: glowing amber resin/glass die (4 pips front) with draped purple-and-gold pennant
  giantDie(s, [x - 0.02, 1.72, ARCH_Z + 0.14], 1.0, 'resin', DIE_AMBER, {yaw: 0.14, front: 4, side: 3, top: 2})
  // Draped purple pennant banner hanging down the front of the amber die
  s.add('cloth', block(0.24, 0.72, 0.035, 0.01), {at: [x - 0.06, 1.84, ARCH_Z + 0.66], turn: [0, 0.14, 0], ...VELVET_PURPLE})
  s.add('brass', star(0.075, 0.032, 0.015, 4), {at: [x - 0.06, 1.88, ARCH_Z + 0.685], turn: [0, 0.14, 0], ...BRIGHT_GOLD})
  s.add('brass', turned([[0, -0.1], [0.035, -0.02], [0.015, 0.02]], 6), {at: [x - 0.06, 1.46, ARCH_Z + 0.66], ...BRIGHT_GOLD})
  // Top: weathered teal painted-wood die (3 pips front, gold star on inner side)
  giantDie(s, [x + 0.08, 2.58, ARCH_Z + 0.1], 0.78, 'paintedWood', DIE_TEAL, {yaw: 0.34, front: 4, side: 2, top: 3})
  s.add('brass', star(0.14, 0.06, 0.02, 5), {at: [x + 0.44, 2.58, ARCH_Z + 0.24], turn: [0, 1.25, 0], ...BRIGHT_GOLD})
}

function rightDiceTower(s) {
  const x = 2.38
  // Bottom: royal violet cast-stone/painted-wood die
  giantDie(s, [x + 0.08, 0.62, ARCH_Z + 0.18], 1.24, 'paintedWood', DIE_VIOLET, {yaw: -0.22, front: 4, side: 3, top: 2})
  // Middle: glazed teal bone/ceramic die (holds the dart-pinned score sheet)
  giantDie(s, [x + 0.04, 1.72, ARCH_Z + 0.14], 1.0, 'ceramic', DIE_TEAL_GLAZE, {yaw: -0.18, front: 3, side: 4, top: 2})
  // Top: bright lime-green lacquered wood die
  giantDie(s, [x - 0.04, 2.58, ARCH_Z + 0.1], 0.78, 'paintedWood', DIE_LIME, {yaw: -0.28, front: 3, side: 2, top: 4})
}

function cardFanArch(s) {
  // 9 ornate fanned playing cards curving over the doorway, each with a faceted glowing hexagon gem
  const gemColors = [
    {a: '#ff8a24', b: '#a23804', c: '#ffe498', k: [1.3, 0, 0, 0]}, // orange
    {a: '#9a3cf0', b: '#421088', c: '#e8b8ff', k: [1.3, 0, 0, 0]}, // purple
    {a: '#a8ec28', b: '#447a08', c: '#eeff9c', k: [1.3, 0, 0, 0]}, // lime
    {a: '#ffb224', b: '#a45204', c: '#fff0a4', k: [1.3, 0, 0, 0]}, // amber
    {a: '#28e8ec', b: '#0a7a88', c: '#c8ffff', k: [1.4, 0, 0, 0]}, // cyan (center!)
    {a: '#f43898', b: '#880c4e', c: '#ffc0e0', k: [1.3, 0, 0, 0]}, // magenta
    {a: '#ff8a24', b: '#a23804', c: '#ffe498', k: [1.3, 0, 0, 0]}, // orange
    {a: '#9a3cf0', b: '#421088', c: '#e8b8ff', k: [1.3, 0, 0, 0]}, // purple
    {a: '#a8ec28', b: '#447a08', c: '#eeff9c', k: [1.3, 0, 0, 0]}, // lime
  ]
  const n = 9
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) // 0 (left) -> 1 (right)
    const ang = PI * (0.94 - t * 0.88) // left to right along upper arch
    const cx = 2.08 * cos(ang)
    const cy = 2.66 + 1.48 * sin(ang)
    const cz = ARCH_Z + (i % 2 ? 0.05 : -0.02)
    const rotZ = ang - PI / 2

    const m = new T.Matrix4().compose(V(cx, cy, cz), new T.Quaternion().setFromEuler(new T.Euler(0, 0, rotZ)), V(1, 1, 1))
    const cardLook = i === 4 ? CARD_VIOLET : i % 2 === 0 ? CARD_PLUM : CARD_CREAM

    // Thick beveled linen card stock with gold rim
    s.add('brass', block(0.84, 1.18, 0.048, 0.015).applyMatrix4(m), {smooth: 30, ...BRIGHT_GOLD})
    s.add('paper', block(0.76, 1.1, 0.06, 0.012).applyMatrix4(m), {smooth: 25, ...cardLook})
    // Gold inner frame trim bars
    for (const sy of [-0.46, 0.46]) s.add('brass', block(0.66, 0.03, 0.068, 0.006).translate(0, sy, 0).applyMatrix4(m), {...BRIGHT_GOLD})
    // Faceted glowing hexagon gem in brass bezel on the card face
    s.add('brass', gem(0.22, 0.04, 0.04, 6, 0.04).rotateX(PI / 2).translate(0, 0.08, 0.035).applyMatrix4(m), {smooth: 25, ...BRIGHT_GOLD})
    s.add('lamp', gem(0.175, 0.055, 0.03, 6, 0.03).rotateX(PI / 2).translate(0, 0.08, 0.055).applyMatrix4(m), {...gemColors[i]})
  }
}

function neonTube(s) {
  // Glowing turquoise neon light tube tracing the inside of the card arch with brass mounting brackets
  const pts = Array.from({length: 25}, (_, i) => {
    const a = PI * (0.97 - (i / 24) * 0.94)
    return [1.74 * cos(a), 2.52 + 1.08 * sin(a), ARCH_Z + 0.14]
  })
  s.add('lamp', tube(pts, 0.048, {n: 10}), {smooth: 55, ...NEON_CYAN})
  // Brass mounting brackets along the neon arch
  for (let i = 0; i <= 6; i++) {
    const p = pts[i * 4]
    s.add('brass', turned([[0.068, -0.04], [0.068, 0.04]], 8), {at: p, smooth: 40, ...BRASS})
  }
}

function tinyJumper(s) {
  // Tiny adventurous alien figure perched on top of the top-left teal die planning a jump!
  const pos = [-2.22, 2.98, ARCH_Z + 0.25]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, 0.45, 0)), V(0.68, 0.68, 0.68))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Crouched body & legs
  put('cloth', ball(0.16, 2).scale(1.1, 0.9, 0.9).translate(0, 0.22, 0), {smooth: 50, a: '#d4b898', b: '#7a5c3c', c: '#fff0d8', rough: 0.72})
  for (const side of [-1, 1]) {
    put('cloth', tube([[side * 0.1, 0.04, 0.08], [side * 0.12, 0.16, -0.04]], 0.045, {n: 6}), {smooth: 45, ...VELVET_RED})
  }
  // Head with aviator goggles & big curious eye
  const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0.06, 0.42, 0.06))
  s.add('skin', ball(0.18, 2).applyMatrix4(hm), {smooth: 55, a: '#e6d8c4', b: '#8e7e68', c: '#ffffff', rough: 0.5})
  alienEye(s, [0.08, 0.02, 0.14], 0.075, hm)
  // Aviator leather cap & brass goggles on forehead
  s.add('wood', ball(0.185, 2).scale(1.04, 0.7, 1.04).translate(0, 0.08, -0.02).applyMatrix4(hm), {smooth: 45, a: '#6e3a1e', b: '#32160a', c: '#a4643c'})
  for (const gx of [-0.065, 0.065]) s.add('brass', turned([[0.055, 0], [0.055, 0.035]], 10).rotateX(PI / 2).translate(gx, 0.13, 0.14).applyMatrix4(hm), {smooth: 40, ...BRIGHT_GOLD})
  // Flowing crimson scarf trailing behind in the breeze
  put('cloth', tube([[-0.08, 0.34, -0.06], [-0.32, 0.42, -0.18], [-0.55, 0.48, -0.26]], t => 0.055 * (1 - 0.35 * t), {n: 6}), {smooth: 45, ...VELVET_RED})
}

function dartScoreSheet(s) {
  // Cream score sheet pinned cleanly to the front face of the right-middle teal die with a red-fletched dart!
  const pos = [2.56, 1.66, ARCH_Z + 0.68]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.18, -0.06)), V(1, 1, 1))
  // Cream paper sheet with grid lines
  s.add('paper', block(0.46, 0.56, 0.022, 0.005).applyMatrix4(m), {smooth: 20, ...CARD_CREAM})
  for (let i = -2; i <= 2; i++) {
    s.add('wood', block(0.38, 0.01, 0.026, 0.002).translate(0, i * 0.09, 0.003).applyMatrix4(m), {a: '#6e523a', b: '#3a2618', c: '#9a7858'})
  }
  // Red-fletched brass dart skewering the top-right corner of the score sheet!
  const dm = m.clone().multiply(new T.Matrix4().compose(V(0.12, 0.14, 0.02), new T.Quaternion().setFromEuler(new T.Euler(0.24, 0.35, -0.2)), V(1.15, 1.15, 1.15)))
  s.add('brass', tube([[0, 0, 0], [0, 0, 0.3]], t => 0.012 + 0.014 * sin(t * PI), {n: 8, straight: true}).applyMatrix4(dm), {smooth: 45, ...BRIGHT_GOLD})
  for (const ang of [0, PI / 2]) {
    s.add('enamel', block(0.13, 0.014, 0.13, 0.003).rotateZ(ang).translate(0, 0, 0.27).applyMatrix4(dm), {...VELVET_RED})
  }
}
