// Hero Pulse Garden fountain: round base with red stomp pads & PULSE GARDEN lettering, turquoise crystal stem with diamond frames, arching bead arms & glowing drops.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {gem} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BEAD_ORANGE, BEAD_PEARL, BEAD_PINK, BRASS, BRIGHT_GOLD, BRONZE_PATINA, CRYSTAL_CORE, CRYSTAL_TEAL, DROP_GLOW, ENAMEL_NAVY, FELT_PURPLE, PAD_RED, STONE_CREAM} from './looks.mjs'

export const ready = true
const {sin, cos} = Math

export const FOUNTAIN_POS = [-0.72, 0, -3.72]

export function build() {
  const s = new Set3('fountain')
  const [fx, fy, fz] = FOUNTAIN_POS
  baseAndPads(s, fx, fz)
  crystalStem(s, fx, fz)
  beadArcs(s, fx, fz)
  soundRings(s, fx, fz)
  return {group: s.finish()}
}

function baseAndPads(s, fx, fz) {
  // Outer cream stone floor ring + deep indigo-purple dance medallion
  s.add('stone', turned([[1.42, 0], [1.42, 0.045], [1.26, 0.055], [0, 0.06]], 28), {at: [fx, 0, fz], smooth: 45, ...STONE_CREAM})
  s.add('velvet', turned([[1.25, 0.052], [1.25, 0.072], [0, 0.076]], 28), {at: [fx, 0, fz], smooth: 50, ...FELT_PURPLE})
  s.add('brass', ring(1.26, 0.025, {n: 32, m: 6}).rotateX(PI / 2), {at: [fx, 0.07, fz], smooth: 45, ...BRIGHT_GOLD})

  // Central stepped navy-enamel drum pedestal with brass trim & cream stone top ledge
  s.add('enamel', turned([
    [0.84, 0.07], [0.8, 0.24], [0.76, 0.44], [0.78, 0.48], [0, 0.49],
  ], 24), {at: [fx, 0, fz], smooth: 45, ...ENAMEL_NAVY})
  s.add('stone', turned([[0.8, 0.46], [0.82, 0.51], [0.74, 0.55], [0, 0.56]], 24), {at: [fx, 0, fz], smooth: 45, ...STONE_CREAM})
  s.add('brass', ring(0.81, 0.028, {n: 28, m: 6}).rotateX(PI / 2), {at: [fx, 0.47, fz], smooth: 45, ...BRIGHT_GOLD})
  s.add('brass', ring(0.84, 0.032, {n: 28, m: 6}).rotateX(PI / 2), {at: [fx, 0.1, fz], smooth: 45, ...BRIGHT_GOLD})

  // "PULSE GARDEN" front brass-framed plaque facing the camera (+z slightly rotated toward camera)
  const pm = new T.Matrix4().compose(V(fx + 0.14, 0.28, fz + 0.8), new T.Quaternion().setFromEuler(new T.Euler(-0.14, 0.18, 0)), V(1, 1, 1))
  s.add('brass', block(1.06, 0.26, 0.05, 0.015).applyMatrix4(pm), {smooth: 30, ...BRIGHT_GOLD})
  s.add('enamel', block(0.98, 0.2, 0.056, 0.01).applyMatrix4(pm), {smooth: 25, ...ENAMEL_NAVY})
  const {geo: word} = lettering('PULSE GARDEN', 0.095, 0.02, {thick: 0.2, thin: 0.09, gap: 0.09})
  s.add('brass', word.translate(0, -0.045, 0.03).applyMatrix4(pm), {...BRIGHT_GOLD})

  // 4 red padded leather stomp pads arranged around the outer purple ring with brass bezels!
  const padAngles = [0.72, 1.32, -0.78, -1.42]
  for (const a of padAngles) {
    const px = fx + 1.06 * sin(a), pz = fz + 1.06 * cos(a)
    s.add('brass', turned([[0.28, 0], [0.28, 0.06], [0.24, 0.08]], 16), {at: [px, 0.07, pz], smooth: 45, ...BRIGHT_GOLD})
    s.add('velvet', turned([[0.24, 0.06], [0.23, 0.11], [0.18, 0.145], [0, 0.155]], 16), {at: [px, 0.07, pz], smooth: 55, ...PAD_RED})
  }
}

function crystalStem(s, fx, fz) {
  // Glowing faceted turquoise crystal central column rising from y = 0.54 to y = 3.35
  s.add('lamp', turned([
    [0.36, 0.52], [0.3, 0.88], [0.24, 1.38], [0.32, 1.72], [0.22, 2.25], [0.3, 2.75], [0.18, 3.25], [0, 3.52],
  ], 8), {at: [fx, 0, fz], ...CRYSTAL_TEAL})
  // Patinated bronze rings & angular alien starburst crystal-frond collar around the lower stem
  for (const [y, r] of [[0.58, 0.4], [1.18, 0.3], [2.15, 0.27], [3.08, 0.28]]) {
    s.add('brass', ring(r, 0.036, {n: 16, m: 6}).rotateX(PI / 2), {at: [fx, y, fz], smooth: 45, ...BRONZE_PATINA})
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.25
    const strutPts = [
      [fx + 0.22 * cos(a), 0.66, fz + 0.22 * sin(a)],
      [fx + 0.56 * cos(a), 1.02, fz + 0.56 * sin(a)],
      [fx + 0.78 * cos(a), 1.32, fz + 0.78 * sin(a)],
    ]
    s.add('brass', tube(strutPts, 0.036, {n: 4, straight: true}), {...BRONZE_PATINA})
    // Sharp faceted bronze starburst crystal-frond tip
    s.add('brass', gem(0.08, 0.22, 0.08, 4), {
      at: [fx + 0.80 * cos(a), 1.36, fz + 0.80 * sin(a)],
      turn: [0.55 * sin(a), -a, -0.55 * cos(a)],
      ...BRIGHT_GOLD,
    })
  }

  // Two signature gilded diamond crystal frames with glowing amber cores facing the camera!
  for (const [dy, sc] of [[1.65, 1.0], [2.62, 1.08]]) {
    const dm = new T.Matrix4().compose(V(fx + 0.06, dy, fz + 0.26), new T.Quaternion().setFromEuler(new T.Euler(0, 0.18, 0)), V(sc, sc, sc))
    // Outer turquoise faceted diamond collar
    s.add('lamp', gem(0.36, 0.46, 0.46, 4).scale(1, 1, 0.42).applyMatrix4(dm), {...CRYSTAL_TEAL})
    // Brass diamond bezel
    s.add('brass', gem(0.28, 0.36, 0.36, 4).scale(1, 1, 0.48).translate(0, 0, 0.04).applyMatrix4(dm), {...BRIGHT_GOLD})
    // Hot glowing amber-orange diamond gem core!
    s.add('lamp', gem(0.21, 0.27, 0.27, 4).scale(1, 1, 0.55).translate(0, 0, 0.08).applyMatrix4(dm), {...CRYSTAL_CORE})
  }
}

function beadArcs(s, fx, fz) {
  // 10 graceful arching bronze arms spraying from the crystal crown, strung with large glossy pink/orange/pearl beads & glowing teardrop drops!
  const arms = 10
  const beadLooks = [BEAD_PINK, BEAD_ORANGE, BEAD_PEARL]
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * TAU + 0.28
    const reach = 1.28 + 0.34 * ((i % 3) === 0 ? 1 : i % 3 === 1 ? 0.5 : 0.0)
    const tipY = 0.85 + 0.28 * (i % 3)
    const c = cos(a), sn = sin(a)
    const pts = [
      [fx + 0.18 * c, 3.12, fz + 0.18 * sn],
      [fx + reach * 0.42 * c, 3.45, fz + reach * 0.42 * sn],
      [fx + reach * 0.85 * c, 2.75, fz + reach * 0.85 * sn],
      [fx + reach * c, tipY + 0.45, fz + reach * sn],
      [fx + reach * c, tipY, fz + reach * sn],
    ]
    const curve = new T.CatmullRomCurve3(pts.map(p => V(p)), false, 'centripetal')
    s.add('brass', tube(pts, 0.022, {n: 6, steps: 20}), {smooth: 45, ...BRONZE_PATINA})

    // 5 glossy glass/ceramic beads threaded along each arm
    for (let b = 0; b < 5; b++) {
      const t = 0.22 + (b / 4) * 0.66
      const p = curve.getPoint(t)
      const r = 0.075 + 0.032 * (b / 4) * (reach > 1.4 ? 1.15 : 0.9)
      const look = beadLooks[(i + b) % 3]
      s.add('ceramic', ball(r, 2), {at: [p.x, p.y, p.z], smooth: 55, ...look})
      s.add('brass', ring(r * 0.62, 0.014, {n: 10, m: 5}).rotateX(PI / 2), {at: [p.x, p.y + r * 0.85, p.z], smooth: 40, ...BRIGHT_GOLD})
    }

    // Glowing teardrop crystal drop hanging at the tip of every arm!
    const tip = curve.getPoint(1)
    s.add('brass', turned([[0.055, 0], [0.075, -0.05], [0.04, -0.09]], 8), {at: [tip.x, tip.y, tip.z], smooth: 40, ...BRIGHT_GOLD})
    s.add('lamp', gem(0.088, 0.08, 0.18, 6), {at: [tip.x, tip.y - 0.16, tip.z], ...DROP_GLOW})
  }
}

function soundRings(s, fx, fz) {
  // Thin glowing concentric sound-wave rings hanging in the dusty golden air around the fountain!
  for (const [y, r, tilt] of [[1.42, 0.95, 0.08], [2.22, 1.25, -0.06], [3.05, 1.48, 0.05]]) {
    s.add('lamp', ring(r, 0.008, {n: 36, m: 4}).rotateX(PI / 2 + tilt), {
      at: [fx, y, fz], a: '#ffe8b8', b: '#c89a52', c: '#ffffff', k: [1.4, 0, 0, 0],
    })
  }
}
