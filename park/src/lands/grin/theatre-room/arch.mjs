// Grin Theatre — the laughing mouth arch: wet crimson gums (front + darker back roll),
// 14 chunky faceted ivory teeth (5 with stories), and fist-sized bulbs in brass sockets.
import {Set3, T} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, IRON, GUM, TOOTH, BULB} from './looks.mjs'
import {buildGumRoll, buildGumCuff, buildTooth, buildRootStain, buildSocket, buildBulb, buildToothStory} from './arch/shapes.mjs'

export const ready = true

const BACK_GUM = {...GUM, a: '#520812', b: '#240308', c: '#781420', wear: 0.15}
const TOOTH_ROOT = {...TOOTH, a: '#b07a3e', b: '#5c3012', c: '#d8b074', k: [0.7, 0.9]}

// Mouth focal point that the 14 teeth point toward (z = -9.9 plane)
const MOUTH_CENTER = [0.42, 1.48]

// The 14 teeth from lower-left over the top to lower-right (middles measured at z = -9.9)
const TEETH = [
  {mid: [-3.90, 1.32], width: 0.60, length: 1.04, sides: 7, bendX: 0.03, lean: 0.14, seed: 11},
  {mid: [-3.68, 2.22], width: 0.66, length: 1.22, sides: 8, bendX: -0.02, lean: 0.12, seed: 12, story: 'scroll'},
  {mid: [-3.34, 3.16], width: 0.68, length: 1.26, sides: 7, bendX: 0.03, lean: -0.03, seed: 13},
  {mid: [-2.78, 3.80], width: 0.68, length: 1.34, sides: 8, bendX: -0.03, lean: 0.02, seed: 14, story: 'band'},
  {mid: [-2.10, 4.38], width: 0.68, length: 1.38, sides: 9, bendX: 0.02, lean: -0.02, seed: 15, story: 'filling'},
  {mid: [-1.28, 4.86], width: 0.66, length: 1.34, sides: 8, bendX: -0.02, lean: -0.06, seed: 16},
  {mid: [-0.45, 5.08], width: 0.62, length: 1.18, sides: 7, bendX: 0.02, lean: -0.02, seed: 17},
  // Top gap at x ≈ 0.45 for the crown mask & collar
  {mid: [1.22, 4.98], width: 0.62, length: 1.20, sides: 8, bendX: -0.02, lean: 0.02, seed: 18, story: 'chipped'},
  {mid: [2.09, 4.80], width: 0.68, length: 1.36, sides: 8, bendX: 0.03, lean: 0.04, seed: 19, story: 'staple'},
  {mid: [2.83, 4.39], width: 0.68, length: 1.36, sides: 9, bendX: -0.02, lean: 0.00, seed: 20},
  {mid: [3.48, 3.80], width: 0.68, length: 1.30, sides: 7, bendX: 0.02, lean: -0.02, seed: 21},
  {mid: [3.92, 3.16], width: 0.68, length: 1.26, sides: 8, bendX: -0.03, lean: -0.04, seed: 22},
  {mid: [4.42, 2.28], width: 0.66, length: 1.20, sides: 7, bendX: 0.02, lean: -0.09, seed: 23},
  {mid: [4.86, 1.32], width: 0.60, length: 1.02, sides: 8, bendX: -0.03, lean: -0.10, seed: 24},
]

// Compute each tooth's inward direction, root point, and transform so its exposed center lands on spec.mid
function toothFrame(spec) {
  const [mx, my] = spec.mid
  const dx = MOUTH_CENTER[0] - mx
  const dy = MOUTH_CENTER[1] - my
  const baseAngle = Math.atan2(dy, dx) + (spec.lean || 0)
  const dirX = Math.cos(baseAngle)
  const dirY = Math.sin(baseAngle)
  // Exposed midpoint is ~52% along the tooth from the buried root
  const rootOffset = spec.length * 0.50
  const rx = mx - dirX * rootOffset
  const ry = Math.max(1.04, my - dirY * rootOffset)
  const rotZ = Math.atan2(-dirX, dirY)
  return {rx, ry, dirX, dirY, rotZ}
}

export function build() {
  const s = new Set3('arch')

  const frames = TEETH.map(toothFrame)

  // Arch gum centerline: hugs the outer edge of the tooth roots and passes through the measured oval
  const gumAnchors = [
    new T.Vector3(-4.44, 1.12, -10.0),
    new T.Vector3(-4.24, 2.26, -10.0),
    new T.Vector3(-3.88, 3.34, -10.0),
    new T.Vector3(-3.32, 4.24, -10.0),
    new T.Vector3(-2.54, 4.94, -10.0),
    new T.Vector3(-1.56, 5.42, -10.0),
    new T.Vector3(-0.54, 5.56, -10.0),
    new T.Vector3(0.45, 5.50, -10.0),
    new T.Vector3(1.38, 5.48, -10.0),
    new T.Vector3(2.42, 5.34, -10.0),
    new T.Vector3(3.32, 4.90, -10.0),
    new T.Vector3(4.06, 4.22, -10.0),
    new T.Vector3(4.66, 3.24, -10.0),
    new T.Vector3(5.02, 2.24, -10.0),
    new T.Vector3(5.26, 1.14, -10.0),
  ]
  const frontCurve = new T.CatmullRomCurve3(gumAnchors, false, 'centripetal', 0.5)

  const samples = 220
  const curvePts = []
  for (let i = 0; i <= samples; i++) curvePts.push(frontCurve.getPoint(i / samples))

  const rootUs = frames.map(f => {
    let bestU = 0
    let bestD = Infinity
    for (let i = 0; i <= samples; i++) {
      const p = curvePts[i]
      const d = (p.x - f.rx) ** 2 + (p.y - f.ry) ** 2
      if (d < bestD) {
        bestD = d
        bestU = i / samples
      }
    }
    return bestU
  })

  // 1. Main thick wet crimson gum roll (z = -9.96, ~0.48 m thick at swells)
  const mainGum = buildGumRoll(frontCurve, {
    steps: 112,
    ringSegs: 10,
    radiusXY: 0.25,
    radiusZ: 0.28,
    rootUs,
    swell: 0.38,
    inwardFlare: 0.36,
    dip: 0.16,
    minY: 0.97,
    zBias: 0.04,
  })
  s.add('enamel', mainGum, GUM)

  // 2. Second thinner, darker gum roll behind it toward the curtain (z = -10.28)
  const backAnchors = gumAnchors.map(p => {
    const dx = MOUTH_CENTER[0] - p.x
    const dy = MOUTH_CENTER[1] - p.y
    const len = Math.hypot(dx, dy) || 1
    return new T.Vector3(p.x + (dx / len) * 0.16, Math.max(1.06, p.y + (dy / len) * 0.12), -10.28)
  })
  const backCurve = new T.CatmullRomCurve3(backAnchors, false, 'centripetal', 0.5)
  const backGum = buildGumRoll(backCurve, {
    steps: 72,
    ringSegs: 8,
    radiusXY: 0.17,
    radiusZ: 0.19,
    rootUs,
    swell: 0.22,
    inwardFlare: 0.20,
    dip: 0.10,
    minY: 0.98,
    zBias: 0,
  })
  s.add('enamel', backGum, BACK_GUM)

  // 3. The 14 chunky faceted ivory teeth + sculpted gum cuffs + tea-stained roots + 5 story mends
  for (let i = 0; i < TEETH.length; i++) {
    const spec = TEETH[i]
    const f = frames[i]
    const rootPos = [
      f.rx,
      Math.max(1.04, f.ry),
      -9.90 + (i % 2 === 0 ? 0.02 : -0.02),
    ]
    const turn = [0, 0, f.rotZ]
    const twist = (i % 2 ? 1 : -1) * 0.07

    const cuff = buildGumCuff({width: spec.width, depthRatio: 0.82})
    s.add('enamel', cuff, {at: rootPos, turn, ...GUM})

    const toothOpts = {
      width: spec.width,
      length: spec.length,
      depthRatio: 0.82,
      sides: spec.sides,
      bendX: spec.bendX,
      bendZ: 0.045,
      twist,
      seed: spec.seed,
      chipped: spec.story === 'chipped',
    }
    s.add('ivory', buildTooth(toothOpts), {at: rootPos, turn, ...TOOTH})
    s.add('ivory', buildRootStain(toothOpts), {at: rootPos, turn, ...TOOTH_ROOT})

    if (spec.story && spec.story !== 'chipped') {
      const {gold, dark, iron} = buildToothStory(spec)
      for (const g of gold) s.add('brass', g, {at: rootPos, turn, ...GOLD})
      for (const g of dark) s.add('brass', g, {at: rootPos, turn, ...DARK_GOLD})
      for (const g of iron) s.add('steel', g, {at: rootPos, turn, ...IRON})
    }
  }

  // 4. Fist-sized bulbs in small gold sockets along the outer edge of the gum,
  //    one between every two teeth (skipping the top mask gap between teeth 6 and 7)
  const zAxis = new T.Vector3(0, 0, 1)
  const bulbUs = []
  for (let i = 0; i < TEETH.length - 1; i++) {
    if (i === 6) continue // top gap belongs to the crown mask
    bulbUs.push((rootUs[i] + rootUs[i + 1]) * 0.5)
  }

  for (let i = 0; i < bulbUs.length; i++) {
    const u = bulbUs[i]
    const p = frontCurve.getPoint(u)
    const tan = frontCurve.getTangent(u).normalize()
    const out = new T.Vector3().crossVectors(tan, zAxis).normalize()

    const at = [
      p.x + out.x * 0.18,
      Math.max(1.06, p.y + out.y * 0.18),
      p.z + 0.25,
    ]
    const aim = new T.Vector3(out.x * 0.44, out.y * 0.44, 0.90).normalize()
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), aim)
    const e = new T.Euler().setFromQuaternion(q)
    const turn = [e.x, e.y, e.z]

    s.add('brass', buildSocket(1.05), {at, turn, ...GOLD})
    s.add('lamp', buildBulb(0.098), {at, turn, ...BULB})
  }

  return {group: s.finish()}
}
