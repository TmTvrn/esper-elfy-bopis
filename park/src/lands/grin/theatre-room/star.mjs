// Grin Theatre — the star of the evening: crackled pale-rose porcelain doll with vertical head mouth,
// old-gold silk 12-fold dress, checkered purse, floating rotating ring of 10 ivory teeth,
// 8-ribbed gold lantern cane, and round wooden podium.
import {Set3, T, PI, TAU, turned, tube, ball, ring, block} from '../../../style/pbr/kit.mjs'
import {GOLD, WOOD, GUM, TOOTH, BULB} from './looks.mjs'
import {
  buildDollHead,
  buildHeadCracks,
  buildHeadMouth,
  buildPigtailBunch,
  buildFoldedSkirt,
  buildWaistBow,
  buildArticulatedArm,
  buildShoe,
  makeCheckeredPurseMaterial,
  buildLanternCane,
  buildPodium,
} from './star/shapes.mjs'

export const ready = true

// Material palettes (22 meshes total — well under 24-mesh limit)
const PODIUM_WOOD = {...WOOD, a: '#966236', b: '#3c2010', c: '#c49256', wear: 0.62}
const LANTERN_GLOW = {...BULB, a: '#ffd888', c: '#fff8e2', k: [1.5]}
const PORCELAIN = {a: '#f4dcd2', b: '#9e6c68', c: '#fff4ee', k: [1], wear: 0.25}
const CRACK_BROWN = {a: '#5c382c', b: '#2c1812', c: '#7c5244', wear: 0.3}
const MOUTH_DARK = {a: '#240508', b: '#0c0204', c: '#4c1018', wear: 0.1}
const BRIGHT_TOOTH = {...TOOTH, a: '#faf0d8', c: '#ffffff'}
const ROSY_BRUISE = {a: '#d87a84', b: '#963e4a', c: '#f2c0c4'}
const GREEN_EYE = {a: '#b6da9e', b: '#688e5c', c: '#eefae0'}
const PUPIL_DARK = {a: '#141014', b: '#050406', c: '#ffffff'}
const STRAW_RIBBON = {a: '#e6b44c', b: '#8e6018', c: '#ffe48e'}
const DOLL_PINK = {a: '#e89ea2', b: '#b4666e', c: '#f8c6c8'}
const GOLD_SILK = {a: '#d4a038', b: '#6e4610', c: '#f8d87c'}
const DARK_BODICE = {a: '#8c6020', b: '#422808', c: '#b8863c'}
const LACE_CREAM = {a: '#f4e8d2', b: '#b49c7e', c: '#ffffff'}
const STRIPE_TAN = {a: '#c2aa8c', b: '#846c54', c: '#dfd0ba'}
const RED_SHOE = {a: '#aa2224', b: '#4a0c0e', c: '#dc4a46', wear: 0.48}

// Doll pivot right on the podium top surface [0.32, 1.05, -10.4] so soles rest solidly on the wood
const PIVOT = [0.32, 1.05, -10.4]
const RING_BASE = [-0.72, 3.47, -10.36]

export function build() {
  const s = new Set3('star')

  // 1. Static Podium (x from -1.08 to 1.79 -> center 0.355, R = 1.435, top y = 1.05, h = 0.35)
  const podium = buildPodium({center: [0.355, 0.70, -10.4], radius: 1.435, height: 0.35})
  for (const g of podium.wood) s.add('wood', g, {smooth: 40, ...PODIUM_WOOD})
  for (const g of podium.gold) s.add('brass', g, {smooth: 40, ...GOLD})

  // 2. Static Lantern Cane (z = -10.3, foot resting on podium [1.32, 1.05] to lamp [1.37, 2.59])
  const cane = buildLanternCane({foot: [1.32, 1.05, -10.3], lampCenter: [1.37, 2.59, -10.3]})
  for (const g of cane.gold) s.add('brass', g, {smooth: 40, ...GOLD})
  s.add('lamp', cane.lampCore, {smooth: 80, ...LANTERN_GLOW})

  // 3. Moving Doll Body (`star_body` sways 2–3° gently in tick())
  const bodyName = 'star_body'
  const bodyPart = s.part(bodyName, PIVOT)
  const loc = (x, y, z = -10.4) => [x - PIVOT[0], y - PIVOT[1], z - PIVOT[2]]

  // 3a. Head: longer & wider at the top (1.26 m tall, maxR 0.60), tilted ~8° to her right
  const headAt = loc(0.49, 3.78, -10.4)
  const headTurn = [0, 0, -0.14]
  s.add('ceramic', buildDollHead({height: 1.26, maxR: 0.60}), {into: bodyName, at: headAt, turn: headTurn, smooth: 70, ...PORCELAIN})

  // 12 fine branching brown porcelain cracks visible from the seats
  for (const c of buildHeadCracks({height: 1.26, maxR: 0.60})) {
    s.add('wood', c, {into: bodyName, at: headAt, turn: headTurn, smooth: 30, ...CRACK_BROWN})
  }

  // Vertical mouth: dark cavity, wet 3 cm dark-red gum rim, and 2x larger bright pointed ivory teeth
  const mouth = buildHeadMouth({height: 1.26, maxR: 0.60})
  s.add('enamel', mouth.cavity, {into: bodyName, at: headAt, turn: headTurn, smooth: 60, ...MOUTH_DARK})
  s.add('enamel', mouth.gumRim, {into: bodyName, at: headAt, turn: headTurn, smooth: 60, ...GUM})
  for (const t of mouth.teeth) s.add('ivory', t, {into: bodyName, at: headAt, turn: headTurn, smooth: 30, ...BRIGHT_TOOTH})

  // Two large round pale-green eyes with soft rosy bruises around each socket (tilted with head)
  const headEyes = [
    {at: loc(0.24, 3.86, -9.90), r: 0.142, rotY: -0.22},
    {at: loc(0.75, 3.77, -9.90), r: 0.142, rotY: 0.22},
  ]
  for (const he of headEyes) {
    s.add('eye', ball(he.r, 2), {into: bodyName, at: he.at, smooth: 80, ...GREEN_EYE})
    const pAt = [he.at[0] + Math.sin(he.rotY) * he.r * 0.88, he.at[1], he.at[2] + Math.cos(he.rotY) * he.r * 0.88]
    s.add('eye', ball(0.033, 1), {into: bodyName, at: pAt, smooth: 80, ...PUPIL_DARK})
    // Soft rosy bruise socket fading around each eye
    const bruise = ring(he.r * 1.06, 0.044, {n: 18, m: 8})
    bruise.scale(1.0, 1.0, 0.42)
    bruise.rotateY(he.rotY)
    s.add('skin', bruise, {into: bodyName, at: [he.at[0], he.at[1], he.at[2] - 0.018], smooth: 80, ...ROSY_BRUISE})
  }

  // Two bows (2 loops + knot + 3 wide waving frayed cloth tails each)
  for (const g of buildPigtailBunch(-1)) {
    s.add('cloth', g, {into: bodyName, at: loc(0.08, 4.34, -10.42), smooth: 40, ...STRAW_RIBBON})
  }
  for (const g of buildPigtailBunch(1)) {
    s.add('cloth', g, {into: bodyName, at: loc(0.98, 4.22, -10.42), smooth: 40, ...STRAW_RIBBON})
  }

  // 3b. Clean slender pink neck (no dark stitches) & articulated arms with real elbows and 4 fingers
  s.add('skin', tube([loc(0.45, 3.24), loc(0.42, 2.94)], 0.068, {n: 10, steps: 6}), {into: bodyName, smooth: 60, ...DOLL_PINK})

  const rightArm = buildArticulatedArm(
    loc(0.20, 2.94, -10.40),
    loc(-0.28, 2.48, -10.38),
    loc(-0.72, 3.00, -10.36),
    {pointUp: true},
  )
  for (const g of rightArm) s.add('skin', g, {into: bodyName, smooth: 60, ...DOLL_PINK})

  const leftArm = buildArticulatedArm(
    loc(0.64, 2.94, -10.40),
    loc(1.02, 2.50, -10.44),
    loc(1.60, 2.38, -10.46),
    {openHand: true},
  )
  for (const g of leftArm) s.add('skin', g, {into: bodyName, smooth: 60, ...DOLL_PINK})

  // 3c. Tailored old-gold silk dress: fitted bodice with darker front V-panel, puffed shoulders,
  //     narrower/shorter 12-fold skirt (smooth: 50), gold embroidered hem band, scalloped lace edge,
  //     waist sash & side bow with two hanging tails
  const bodice = turned([
    [0.16, 0],
    [0.145, 0.16],
    [0.195, 0.36],
    [0.215, 0.48],
    [0.14, 0.54],
    [0.07, 0.54],
  ], 14)
  bodice.scale(1.04, 1.0, 0.76)
  s.add('cloth', bodice, {into: bodyName, at: loc(0.42, 2.52), smooth: 50, ...GOLD_SILK})

  // Darker front bodice panel (fitted triangular stomacher panel)
  const frontPanel = new T.ConeGeometry(0.16, 0.34, 4)
  frontPanel.rotateX(PI)
  frontPanel.rotateY(PI / 4)
  frontPanel.scale(1.15, 1.0, 0.25)
  s.add('cloth', frontPanel, {into: bodyName, at: loc(0.42, 2.84, -10.22), smooth: 30, ...DARK_BODICE})

  // Puffed shoulder caps + V-neck gold trim
  for (const sx of [0.20, 0.64]) {
    const puff = ball(0.084, 1)
    puff.scale(1.05, 0.92, 0.95)
    s.add('cloth', puff, {into: bodyName, at: loc(sx, 2.96), smooth: 50, ...GOLD_SILK})
  }
  s.add('brass', tube([loc(0.24, 3.00, -10.20), loc(0.42, 2.69, -10.18), loc(0.60, 3.00, -10.20)], 0.016, {n: 5, steps: 8}), {into: bodyName, smooth: 40, ...GOLD})

  // 12-fold soft skirt (25% narrower, 15% shorter, smooth: 50) + gold embroidered band + scalloped lace edge
  const {silkSkirt, goldBand, laceEdge} = buildFoldedSkirt({folds: 12, rTop: 0.16, rBot: 0.55, height: 0.57})
  s.add('cloth', silkSkirt, {into: bodyName, at: loc(0.42, 2.54), smooth: 50, ...GOLD_SILK})
  s.add('brass', goldBand, {into: bodyName, at: loc(0.42, 2.54), smooth: 40, ...GOLD})
  s.add('cloth', laceEdge, {into: bodyName, at: loc(0.42, 2.54), smooth: 40, ...LACE_CREAM})

  // Waist sash & side bow with two wide hanging ribbon tails
  const sash = ring(0.18, 0.040, {n: 16, m: 6})
  sash.rotateX(PI / 2)
  s.add('cloth', sash, {into: bodyName, at: loc(0.42, 2.53), smooth: 50, ...GOLD_SILK})
  for (const g of buildWaistBow()) {
    s.add('cloth', g, {into: bodyName, at: loc(0.16, 2.50, -10.34), smooth: 50, ...GOLD_SILK})
  }

  // Black-and-white checkered purse hanging cleanly in front of the skirt folds
  const purseGeo = ball(1, 2)
  purseGeo.scale(0.23, 0.17, 0.12)
  const purseMesh = new T.Mesh(purseGeo, makeCheckeredPurseMaterial())
  purseMesh.name = 'checkered_purse'
  purseMesh.position.set(...loc(0.45, 2.28, -9.96))
  bodyPart.add(purseMesh)
  const clasp = ring(0.14, 0.018, {n: 12, m: 5, arc: PI})
  s.add('brass', clasp, {into: bodyName, at: loc(0.45, 2.38, -9.96), smooth: 40, ...GOLD})

  // 3d. Legs: viewer's left leg bends clearly at the knee with 8 fine stripes all around; right leg plain pink
  const rLegPts = [loc(0.32, 2.10, -10.40), loc(0.34, 1.66, -10.32), loc(0.12, 1.20, -10.38)]
  s.add('cloth', tube(rLegPts, 0.072, {n: 12, steps: 10}), {into: bodyName, smooth: 50, ...LACE_CREAM})
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU
    const ox = Math.cos(a) * 0.070
    const oz = Math.sin(a) * 0.070
    const stPts = rLegPts.map(p => [p[0] + ox, p[1], p[2] + oz])
    s.add('cloth', tube(stPts, 0.011, {n: 4, steps: 8}), {into: bodyName, smooth: 30, ...STRIPE_TAN})
  }

  const lLegPts = [loc(0.54, 2.10, -10.40), loc(0.56, 1.64, -10.40), loc(0.56, 1.20, -10.40)]
  s.add('skin', tube(lLegPts, 0.070, {n: 10, steps: 8}), {into: bodyName, smooth: 60, ...DOLL_PINK})

  // Frilly cream lace ankle socks on both legs
  for (const sockAt of [loc(0.12, 1.22, -10.38), loc(0.56, 1.22, -10.40)]) {
    const cuff = turned([
      [0.084, 0],
      [0.098, 0.06],
      [0.122, 0.13],
      [0.088, 0.15],
    ], 12)
    s.add('cloth', cuff, {into: bodyName, at: sockAt, smooth: 40, ...LACE_CREAM})
  }

  // 30% larger scuffed red Mary-Jane shoes resting solidly on the wood podium (y = 1.05), with straps & gold buckles
  const rShoe = buildShoe(-0.22)
  for (const g of rShoe.red) s.add('enamel', g, {into: bodyName, at: loc(0.12, 1.05, -10.38), smooth: 50, ...RED_SHOE})
  for (const g of rShoe.gold) s.add('brass', g, {into: bodyName, at: loc(0.12, 1.05, -10.38), smooth: 40, ...GOLD})

  const lShoe = buildShoe(0.14)
  for (const g of lShoe.red) s.add('enamel', g, {into: bodyName, at: loc(0.56, 1.05, -10.38), smooth: 50, ...RED_SHOE})
  for (const g of lShoe.gold) s.add('brass', g, {into: bodyName, at: loc(0.56, 1.05, -10.38), smooth: 40, ...GOLD})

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
    toothGeo.rotateZ(th + PI / 2)
    s.add('ivory', toothGeo, {into: ringName, at: [tx, ty, 0], smooth: 30, ...TOOTH})
  }

  const group = s.finish()

  const ringRelX = RING_BASE[0] - PIVOT[0]
  const ringRelY = RING_BASE[1] - PIVOT[1]

  const tick = t => {
    const sway = Math.sin(t * 1.15) * 0.042
    bodyPart.rotation.z = sway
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
