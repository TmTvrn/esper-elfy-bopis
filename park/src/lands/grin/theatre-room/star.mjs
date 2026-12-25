// Grin Theatre — the star of the evening: crackled pale-rose porcelain doll with vertical head mouth,
// old-gold silk 10-fold dress, checked purse, floating rotating ring of 10 ivory teeth,
// 8-ribbed gold lantern cane, and round wooden podium.
import {Set3, T, PI, TAU, turned, tube, ball, ring} from '../../../style/pbr/kit.mjs'
import {GOLD, WOOD, TOOTH, BULB} from './looks.mjs'
import {
  buildDollHead,
  buildHeadMouth,
  buildPigtailBunch,
  buildFoldedSkirt,
  buildArticulatedArm,
  buildShoe,
  makeCheckeredPurseMaterial,
  buildLanternCane,
  buildPodium,
} from './star/shapes.mjs'

export const ready = true

// Material palettes (staying well under the 24-mesh budget)
const PODIUM_WOOD = {...WOOD, a: '#966236', b: '#3c2010', c: '#c49256', wear: 0.62}
const LANTERN_GLOW = {...BULB, a: '#ffd888', c: '#fff8e2', k: [1.5]}
const PORCELAIN = {a: '#f4dcd2', b: '#9e6c68', c: '#fff4ee', k: [1], wear: 0.25}
const MOUTH_DARK = {a: '#28060a', b: '#0e0204', c: '#5c141c', wear: 0.1}
const ROSY_RIM = {a: '#b43444', b: '#52101a', c: '#e46472', wear: 0.1}
const GREEN_EYE = {a: '#b6da9e', b: '#688e5c', c: '#eefae0'}
const PUPIL_DARK = {a: '#141014', b: '#050406', c: '#ffffff'}
const STRAW_RIBBON = {a: '#e6b44c', b: '#8e6018', c: '#ffe48e'}
const DOLL_PINK = {a: '#e89ea2', b: '#b4666e', c: '#f8c6c8'}
const GOLD_SILK = {a: '#d4a038', b: '#6e4610', c: '#f8d87c'}
const LACE_CREAM = {a: '#f4e8d2', b: '#b49c7e', c: '#ffffff'}
const STRIPE_TAN = {a: '#c4ae92', b: '#867058', c: '#dfd0ba'}
const RED_SHOE = {a: '#aa2224', b: '#4a0c0e', c: '#dc4a46', wear: 0.48}

// Doll pivot at her feet on top of the podium [0.32, 1.06, -10.4]
const PIVOT = [0.32, 1.06, -10.4]
const RING_BASE = [-0.72, 3.47, -10.36]

export function build() {
  const s = new Set3('star')

  // 1. Static Podium (x from -1.08 to 1.79 -> center 0.355, R = 1.435, top y = 1.05, h = 0.35)
  const podium = buildPodium({center: [0.355, 0.70, -10.4], radius: 1.435, height: 0.35})
  for (const g of podium.wood) s.add('wood', g, {smooth: 40, ...PODIUM_WOOD})
  for (const g of podium.gold) s.add('brass', g, {smooth: 40, ...GOLD})

  // 2. Static Lantern Cane (z = -10.3, foot [1.32, 1.06] to lamp [1.37, 2.59])
  const cane = buildLanternCane({foot: [1.32, 1.06, -10.3], lampCenter: [1.37, 2.59, -10.3]})
  for (const g of cane.gold) s.add('brass', g, {smooth: 40, ...GOLD})
  s.add('lamp', cane.lampCore, {smooth: 80, ...LANTERN_GLOW})

  // 3. Moving Doll Body (`star_body` sways 2–3° gently in tick())
  const bodyName = 'star_body'
  const bodyPart = s.part(bodyName, PIVOT)
  const loc = (x, y, z = -10.4) => [x - PIVOT[0], y - PIVOT[1], z - PIVOT[2]]

  // 3a. Head: turned pear 1.18 m tall, sitting cleanly on her slender neck with subtle curious tilt
  const headAt = loc(0.49, 3.74, -10.4)
  const headTurn = [0, 0, -0.04]
  s.add('ceramic', buildDollHead({height: 1.18, maxR: 0.55}), {into: bodyName, at: headAt, turn: headTurn, smooth: 70, ...PORCELAIN})

  // Vertical mouth cavity + warm rosy-crimson lip rim + 22 tiny ivory teeth
  const mouth = buildHeadMouth()
  s.add('enamel', mouth.cavity, {into: bodyName, at: headAt, turn: headTurn, size: 1.08, smooth: 60, ...MOUTH_DARK})
  s.add('enamel', mouth.lipRim, {into: bodyName, at: headAt, turn: headTurn, size: 1.08, smooth: 60, ...ROSY_RIM})
  for (const t of mouth.teeth) s.add('ivory', t, {into: bodyName, at: headAt, turn: headTurn, size: 1.08, smooth: 30, ...TOOTH})

  // Two large round pale-green eyes with warm rosy-red rims (slightly surprised, charming doll eyes)
  const headEyes = [
    {at: loc(0.24, 3.82, -9.93), r: 0.138, rotY: -0.22},
    {at: loc(0.74, 3.75, -9.93), r: 0.138, rotY: 0.22},
  ]
  for (const he of headEyes) {
    s.add('eye', ball(he.r, 2), {into: bodyName, at: he.at, smooth: 80, ...GREEN_EYE})
    const pAt = [he.at[0] + Math.sin(he.rotY) * he.r * 0.88, he.at[1], he.at[2] + Math.cos(he.rotY) * he.r * 0.88]
    s.add('eye', ball(0.032, 1), {into: bodyName, at: pAt, smooth: 80, ...PUPIL_DARK})
    const rim = ring(he.r * 1.04, 0.025, {n: 16, m: 6})
    rim.rotateY(he.rotY)
    s.add('enamel', rim, {into: bodyName, at: [he.at[0], he.at[1], he.at[2] - 0.01], smooth: 60, ...ROSY_RIM})
  }

  // Two bunches of flat tapered straw ribbons tied with bows on top of the head
  for (const g of buildPigtailBunch(-1)) {
    s.add('cloth', g, {into: bodyName, at: loc(0.06, 4.28, -10.42), smooth: 40, ...STRAW_RIBBON})
  }
  for (const g of buildPigtailBunch(1)) {
    s.add('cloth', g, {into: bodyName, at: loc(0.92, 4.22, -10.42), smooth: 40, ...STRAW_RIBBON})
  }

  // 3b. Slender neck & articulated pink arms with real elbows and 4 fingers
  s.add('skin', tube([loc(0.45, 3.24), loc(0.42, 2.96)], 0.068, {n: 10, steps: 6}), {into: bodyName, smooth: 60, ...DOLL_PINK})

  // Viewer's left arm (her right arm) raised to hold the floating ring of teeth at [-0.72, 3.00]
  const rightArm = buildArticulatedArm(
    loc(0.20, 2.94, -10.40),
    loc(-0.28, 2.48, -10.38),
    loc(-0.72, 3.00, -10.36),
    {pointUp: true},
  )
  for (const g of rightArm) s.add('skin', g, {into: bodyName, smooth: 60, ...DOLL_PINK})

  // Viewer's right arm (her left arm) extending gracefully past the lantern cane with 4 open fingers
  const leftArm = buildArticulatedArm(
    loc(0.64, 2.94, -10.40),
    loc(1.02, 2.50, -10.44),
    loc(1.60, 2.38, -10.46),
    {openHand: true},
  )
  for (const g of leftArm) s.add('skin', g, {into: bodyName, smooth: 60, ...DOLL_PINK})

  // 3c. Old-gold silk dress: bodice, puffed shoulders, 10-fold scalloped skirt, waist sash & big bow
  const bodice = turned([
    [0.18, 0],
    [0.16, 0.16],
    [0.21, 0.36],
    [0.23, 0.48],
    [0.15, 0.54],
    [0.07, 0.54],
  ], 14)
  bodice.scale(1.06, 1.0, 0.78)
  s.add('cloth', bodice, {into: bodyName, at: loc(0.42, 2.52), smooth: 50, ...GOLD_SILK})

  // Puffed shoulder caps + V-neck gold trim
  for (const sx of [0.18, 0.66]) {
    const puff = ball(0.088, 1)
    puff.scale(1.05, 0.92, 0.95)
    s.add('cloth', puff, {into: bodyName, at: loc(sx, 2.96), smooth: 50, ...GOLD_SILK})
  }
  s.add('brass', tube([loc(0.24, 3.00, -10.22), loc(0.42, 2.74, -10.20), loc(0.60, 3.00, -10.22)], 0.016, {n: 5, steps: 8}), {into: bodyName, smooth: 40, ...GOLD})

  // Wide 10-fold deep scalloped skirt + finely ruffled cream lace petticoat hem
  const {silkSkirt, laceHem} = buildFoldedSkirt({folds: 10, rTop: 0.18, rBot: 0.74, height: 0.68})
  s.add('cloth', silkSkirt, {into: bodyName, at: loc(0.42, 2.54), smooth: 55, ...GOLD_SILK})
  s.add('cloth', laceHem, {into: bodyName, at: loc(0.42, 2.54), smooth: 40, ...LACE_CREAM})

  // Waist sash & big billowing bow on her right hip (viewer's left)
  const sash = ring(0.20, 0.044, {n: 16, m: 6})
  sash.rotateX(PI / 2)
  s.add('cloth', sash, {into: bodyName, at: loc(0.42, 2.53), smooth: 50, ...GOLD_SILK})

  const bowAt = loc(0.06, 2.50, -10.35)
  for (const loopPts of [
    [[0, 0, 0], [-0.18, 0.12, 0.04], [-0.28, 0.04, 0.02], [-0.18, -0.06, -0.01], [0, 0, 0]],
    [[0, 0, 0], [-0.14, -0.10, 0.02], [-0.44, -0.34, -0.02], [-0.54, -0.58, -0.05]],
    [[0, 0, 0], [-0.10, -0.12, 0.05], [-0.32, -0.44, 0.04], [-0.36, -0.68, 0.02]],
  ]) {
    s.add('cloth', tube(loopPts, 0.054, {n: 6, steps: 8}), {into: bodyName, at: bowAt, smooth: 50, ...GOLD_SILK})
  }

  // Black-and-white checkered purse hanging cleanly in front of the skirt folds
  const purseGeo = ball(1, 2)
  purseGeo.scale(0.24, 0.18, 0.13)
  const purseMesh = new T.Mesh(purseGeo, makeCheckeredPurseMaterial())
  purseMesh.name = 'checkered_purse'
  purseMesh.position.set(...loc(0.46, 2.28, -9.90))
  bodyPart.add(purseMesh)
  // Cast-gold clasp rim around top of purse
  const clasp = ring(0.15, 0.018, {n: 12, m: 5, arc: PI})
  s.add('brass', clasp, {into: bodyName, at: loc(0.46, 2.38, -9.90), smooth: 40, ...GOLD})

  // 3d. Legs: right leg (viewer's left) in striped stocking, left leg (viewer's right) plain pink
  const rLegPts = [loc(0.32, 2.08, -10.40), loc(0.22, 1.62, -10.38), loc(0.12, 1.18, -10.40)]
  s.add('cloth', tube(rLegPts, 0.072, {n: 10, steps: 8}), {into: bodyName, smooth: 50, ...LACE_CREAM})
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU
    const ox = Math.cos(a) * 0.068
    const oz = Math.sin(a) * 0.068
    const stPts = rLegPts.map(p => [p[0] + ox, p[1], p[2] + oz])
    s.add('cloth', tube(stPts, 0.016, {n: 4, steps: 6}), {into: bodyName, smooth: 30, ...STRIPE_TAN})
  }

  const lLegPts = [loc(0.54, 2.08, -10.40), loc(0.56, 1.62, -10.40), loc(0.56, 1.18, -10.40)]
  s.add('skin', tube(lLegPts, 0.070, {n: 10, steps: 8}), {into: bodyName, smooth: 60, ...DOLL_PINK})

  // Frilly cream lace ankle socks on both legs
  for (const sockAt of [loc(0.12, 1.24, -10.40), loc(0.56, 1.24, -10.40)]) {
    const cuff = turned([
      [0.082, 0],
      [0.095, 0.06],
      [0.118, 0.12],
      [0.085, 0.14],
    ], 12)
    s.add('cloth', cuff, {into: bodyName, at: sockAt, smooth: 40, ...LACE_CREAM})
  }

  // Scuffed red Mary-Jane shoes at her feet
  for (const g of buildShoe(-0.22)) s.add('enamel', g, {into: bodyName, at: loc(0.12, 1.06, -10.38), smooth: 50, ...RED_SHOE})
  for (const g of buildShoe(0.14)) s.add('enamel', g, {into: bodyName, at: loc(0.56, 1.06, -10.38), smooth: 50, ...RED_SHOE})

  // 4. Floating Ring of 10 Chunky Ivory Teeth around her raised right finger [-0.72, 3.47, -10.36]
  const ringName = 'tooth_ring'
  const ringPart = s.part(ringName, RING_BASE)
  const wireR = 0.23
  s.add('brass', ring(wireR, 0.014, {n: 20, m: 6}), {into: ringName, smooth: 40, ...GOLD})
  for (let k = 0; k < 10; k++) {
    const th = (k / 10) * TAU
    const tx = Math.cos(th) * wireR
    const ty = Math.sin(th) * wireR
    const toothGeo = new T.ConeGeometry(0.048, 0.115, 7)
    toothGeo.rotateZ(th + PI / 2) // plump crowns outward, tips pointing inward toward ring center
    s.add('ivory', toothGeo, {into: ringName, at: [tx, ty, 0], smooth: 30, ...TOOTH})
  }

  const group = s.finish()

  // Living animation: at t = 0 she stands exactly as in target.webp.
  // tick() slowly rotates the floating ring of teeth and sways her body gently by ~2.5 degrees.
  const ringRelX = RING_BASE[0] - PIVOT[0]
  const ringRelY = RING_BASE[1] - PIVOT[1]

  const tick = t => {
    const sway = Math.sin(t * 1.15) * 0.042 // ~2.4 degrees
    bodyPart.rotation.z = sway

    // Keep the floating tooth ring tracking above her raised finger as she sways, while rotating slowly
    const cs = Math.cos(sway)
    const sn = Math.sin(sway)
    ringPart.position.set(
      PIVOT[0] + ringRelX * cs - ringRelY * sn,
      PIVOT[1] + ringRelX * sn + ringRelY * cs,
      RING_BASE[2],
    )
    ringPart.rotation.z = t * 0.55
  }

  return {group, tick}
}
