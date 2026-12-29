// Hero props & inhabitants of Paper Lane:
// 1. Monumental Brass Paper-Cutting Roller & Press Archway spanning the lane with unfurling folded-paper ribbon
// 2. Archways-roller inspired plinth with miniature orange-shell & brass-monocular roller bot
// 3. Origami pinwheel stands, gliding & perched folded paper airplanes, print-shop street benches
// 4. Four stylized alien print-shop keepers & browsers (soft organic forms, smooth: 80, origami paper hats/scrolls)
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {
  BRASS,
  BRASS_POLISHED,
  DARK_IRON,
  WALNUT,
  HONEY_WOOD,
  PLINTH_STONE,
  MOSS_TOP,
  FLOOR_CURB,
  ROLLER_ORANGE,
  ROLLER_PLUM,
  LANTERN_WARM,
  PAPER_CREAM,
  PAPER_CORAL,
  PAPER_SAFFRON,
  PAPER_INDIGO,
  PAPER_TEAL,
  PAPER_PATTERN,
  ALIEN_MINT,
  ALIEN_LILAC,
  ALIEN_PEACH,
  ALIEN_SKY,
  EYE_WHITE,
  EYE_PUPIL,
  triGeo,
  quadTris,
  paperPlaneGeo,
} from './looks.mjs'

export const ready = true

/** Adds a toothed brass gear wheel centered at [x, y, z] in the xy plane (facing z). */
function addGear(s, [x, y, z], R = 0.34, thick = 0.08, teeth = 12, turn = [0, 0, 0]) {
  s.add('brass', ring(R * 0.78, thick * 0.55, {n: 18, m: 8}), {at: [x, y, z], turn, ...BRASS, smooth: 40})
  s.add('brass', turned([[0, -thick / 2], [R * 0.32, -thick / 2], [R * 0.32, thick / 2], [0, thick / 2]], 12), {
    at: [x, y, z],
    turn: [turn[0] + PI / 2, turn[1], turn[2]],
    ...BRASS_POLISHED,
    smooth: 40,
  })
  for (let i = 0; i < teeth; i++) {
    const a = (i * 2 * PI) / teeth
    const tx = x + Math.cos(a) * R * 0.92
    const ty = y + Math.sin(a) * R * 0.92
    s.add('brass', block(R * 0.24, R * 0.14, thick * 0.85, 0.008), {at: [tx, ty, z], turn: [0, 0, a], ...BRASS, smooth: 30})
  }
}

/** Hero Brass Paper-Cutting Roller & Press Archway spanning the lane at x = 9.0, z = 1.8. */
function addRollerPressArchway(s) {
  const cx = 9.0
  const zN = -0.35
  const zS = 3.95
  const zMid = 1.8

  // Cast-iron & brass press side towers flanking the walkway
  for (const zp of [zN, zS]) {
    // Heavy chamfered plinth feet
    s.add('steel', block(0.92, 0.28, 0.62, 0.022), {at: [cx, 0.14, zp], ...DARK_IRON, smooth: 30})
    s.add('brass', block(0.84, 0.1, 0.54, 0.012), {at: [cx, 0.33, zp], ...BRASS, smooth: 35})
    // Twin vertical press columns per side
    for (const dx of [-0.26, 0.26]) {
      s.add('steel', turned([[0.09, 0], [0.082, 1.6], [0.105, 1.7], [0.075, 3.25], [0.095, 3.35]], 12), {at: [cx + dx, 0.34, zp], ...DARK_IRON, smooth: 45})
    }
    // Cross-braces & brass bearing housings
    s.add('brass', block(0.76, 0.24, 0.34, 0.02), {at: [cx, 2.05, zp], ...BRASS, smooth: 35})
    s.add('brass', block(0.86, 0.26, 0.42, 0.02), {at: [cx, 3.58, zp], ...BRASS, smooth: 35})
    // Meshing brass gears mounted on the outside of the press tower
    addGear(s, [cx - 0.36, 3.45, zp], 0.3, 0.07, 10)
    addGear(s, [cx + 0.26, 3.72, zp], 0.22, 0.07, 8)
  }

  // Twin overhead polished brass paper-cutting roller drums spanning zN..zS!
  for (const [dx, dy, r] of [
    [-0.18, 3.62, 0.16],
    [0.2, 3.48, 0.14],
  ]) {
    s.add('brass', tube([[cx + dx, dy, zN - 0.28], [cx + dx, dy, zS + 0.28]], r, {n: 16, straight: true}), {...BRASS_POLISHED, smooth: 50})
    // Raised brass cutting rings along the roller drum
    for (let i = 0; i < 6; i++) {
      const zr = zN + 0.45 + i * 0.68
      s.add('brass', ring(r + 0.015, 0.018, {n: 16, m: 6}), {at: [cx + dx, dy, zr], ...BRASS, smooth: 40})
    }
  }

  // Curved brass arch bridge crowning the roller press
  const archPts = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    const z = zN + (zS - zN) * t
    const y = 3.72 + Math.sin(t * PI) * 0.92
    archPts.push([cx, y, z])
  }
  s.add('brass', tube(archPts, 0.075, {n: 10, steps: 20}), {...BRASS, smooth: 45})
  // Origami paper crest perched at the top of the press arch
  s.add('paper', block(0.24, 0.42, 0.42, 0.01), {at: [cx, 4.78, zMid], turn: [PI / 4, 0, 0], ...PAPER_CORAL, smooth: 0})
  s.add('lamp', ball(0.13, 2), {at: [cx, 4.78, zMid], ...LANTERN_WARM, smooth: 40})

  // Unfurling folded-paper ribbon streaming out of the brass rollers and sweeping gracefully over the lane!
  const ribTris = []
  const segs = 14
  const zRibA = zN + 0.65,
    zRibB = zS - 0.65
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs
    const t1 = (i + 1) / segs
    const pt = t => [
      cx + 0.28 + t * 1.9,
      3.48 - t * 0.55 + Math.sin(t * PI * 2.5) * 0.22,
    ]
    const [x0, y0] = pt(t0)
    const [x1, y1] = pt(t1)
    ribTris.push(...quadTris([x0, y0, zRibA], [x1, y1, zRibA], [x1, y1, zRibB], [x0, y0, zRibB]))
  }
  s.add('paper', triGeo(ribTris, true), {...PAPER_PATTERN, smooth: 0})
}

/** Archways-roller inspired plinth & miniature egg-shell Roller Bot at [px, 0, pz]. */
function addRollerBotPlinth(s, px, pz) {
  // Stone plinth + cap + mossy top deck
  s.add('stone', block(0.96, 0.62, 0.68, 0.02), {at: [px, 0.31, pz], ...PLINTH_STONE, smooth: 20})
  s.add('stone', block(1.04, 0.07, 0.76, 0.015), {at: [px, 0.655, pz], ...DARK_IRON, smooth: 20})
  s.add('moss', block(0.92, 0.04, 0.64, 0.01), {at: [px, 0.71, pz], ...MOSS_TOP, smooth: 25})
  // Stepping stones on the moss deck
  for (let i = 0; i < 4; i++) {
    s.add('stone', block(0.15, 0.02, 0.12, 0.004), {at: [px - 0.3 + i * 0.2, 0.735, pz + Math.sin(i * 1.4) * 0.08], ...FLOOR_CURB, smooth: 0})
  }
  // Miniature orange egg-shell Roller Bot with brass monocular, antenna, & 3 plum wheels!
  const bx = px + 0.04,
    by = 0.74,
    bz = pz
  s.add('enamel', ball(0.21, 2), {at: [bx, by + 0.28, bz], size: [1.0, 1.25, 1.0], ...ROLLER_ORANGE, smooth: 60})
  s.add('lamp', ring(0.21, 0.014, {n: 18, m: 6}), {at: [bx, by + 0.22, bz], turn: [PI / 2, 0, 0], ...LANTERN_WARM, smooth: 40})
  // Brass monocular lens pointing toward the camera (-x, -z)
  s.add('brass', tube([[bx - 0.12, by + 0.34, bz - 0.08], [bx - 0.26, by + 0.37, bz - 0.16]], 0.045, {n: 10, straight: true}), {...BRASS_POLISHED, smooth: 45})
  s.add('lamp', ball(0.032, 1), {at: [bx - 0.27, by + 0.375, bz - 0.165], ...LANTERN_WARM, smooth: 40})
  // Springy antenna with warm bulb
  s.add('brass', tube([[bx + 0.04, by + 0.52, bz], [bx + 0.08, by + 0.66, bz - 0.04]], 0.01, {n: 6, straight: true}), {...BRASS, smooth: 30})
  s.add('lamp', ball(0.026, 1), {at: [bx + 0.085, by + 0.68, bz - 0.045], ...LANTERN_WARM, smooth: 40})
  // Three ribbed plum wheels + brass axles
  for (const [wx, wz] of [
    [-0.18, -0.14],
    [0.18, -0.14],
    [0.0, 0.2],
  ]) {
    s.add('vinyl', turned([[0.075, -0.04], [0.082, 0], [0.075, 0.04]], 12), {at: [bx + wx, by + 0.08, bz + wz], turn: [0, 0, PI / 2], ...ROLLER_PLUM, smooth: 45})
    s.add('brass', turned([[0.03, -0.055], [0.03, 0.055]], 8), {at: [bx + wx, by + 0.08, bz + wz], turn: [0, 0, PI / 2], ...BRASS, smooth: 35})
  }
}

/** Origami 4-blade pinwheel on a brass stand (placed in a rotating sub-group). */
function addPinwheelStand(s, x, z, h, lookA, lookB, idx) {
  s.add('stone', turned([[0.16, 0], [0.13, 0.12], [0, 0.14]], 8), {at: [x, 0.05, z], ...PLINTH_STONE, smooth: 20})
  s.add('brass', tube([[x, 0.14, z], [x, h, z]], 0.022, {n: 8, straight: true}), {...BRASS, smooth: 35})
  const partName = `pinwheel_${idx}`
  const g = s.part(partName, [x, h, z])
  const r = 0.28
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    const c = Math.cos(a),
      sn = Math.sin(a)
    const rot = (u, v, w) => [u * c - v * sn, u * sn + v * c, w]
    const blade = triGeo(
      [
        [rot(0, 0, 0.02), rot(r, 0.04, 0.04), rot(r * 0.52, r * 0.55, -0.04)],
        [rot(0, 0, 0.02), rot(r * 0.52, r * 0.55, -0.04), rot(0.04, r * 0.35, 0.06)],
      ],
      true,
    )
    s.add('paper', blade, {...(i % 2 === 0 ? lookA : lookB), smooth: 0, into: partName})
  }
  s.add('brass', ball(0.038, 1), {at: [0, 0, 0.04], ...BRASS_POLISHED, smooth: 40, into: partName})
  return g
}

/** Walnut & brass Paper Lane street bench. */
function addBench(s, x, z, facing = 0) {
  const seat = block(1.35, 0.07, 0.44, 0.012)
  const back = block(1.35, 0.32, 0.06, 0.01)
  s.add('wood', seat, {at: [x, 0.48, z], turn: [0, facing, 0], ...HONEY_WOOD, along: 'x', smooth: 25})
  s.add('wood', back, {at: [x, 0.78, z + Math.cos(facing) * -0.19], turn: [0.12, facing, 0], ...WALNUT, along: 'x', smooth: 25})
  for (const sx of [-0.52, 0.52]) {
    s.add('brass', block(0.07, 0.48, 0.38, 0.01), {at: [x + sx, 0.24, z], turn: [0, facing, 0], ...BRASS, smooth: 30})
  }
}

/**
 * Charming stylized alien print-shop keeper or browser (zero Earth humans/animals!).
 * Soft organic body (`smooth: 80`), twin curly antennae, expressive wide eyes,
 * folded-paper origami shop hat or cape, and holding a rolled paper scroll.
 */
function addAlienVisitor(s, {x, z, facing, skinLook, hatLook, apronLook, scale = 1.0, holdingScroll = true}) {
  const c = Math.cos(facing),
    sn = Math.sin(facing)
  const loc = (lx, ly, lz) => [x + (lx * c + lz * sn) * scale, ly * scale, z + (-lx * sn + lz * c) * scale]

  // Soft pear-shaped organic torso & tunic (smooth: 80)
  s.add('skin', turned([[0, 0.14], [0.22, 0.18], [0.28, 0.55], [0.22, 0.98], [0.13, 1.12], [0, 1.16]], 14), {
    at: loc(0, 0, 0),
    size: scale,
    ...skinLook,
    smooth: 80,
  })
  // Folded-paper pleated apron/tunic sitting cleanly outside the torso (smooth: 0 for crisp origami facets!)
  s.add('paper', turned([[0.305, 0.24], [0.335, 0.56], [0.27, 0.9]], 8), {
    at: loc(0, 0, 0),
    size: scale,
    ...apronLook,
    smooth: 0,
  })
  // Crisp brass-and-paper waist belt
  s.add('brass', ring(0.315 * scale, 0.024 * scale, {n: 14, m: 6}), {
    at: loc(0, 0.62, 0),
    turn: [PI / 2, 0, 0],
    ...BRASS,
    smooth: 35,
  })
  // Stubby soft feet
  for (const sx of [-0.11, 0.11]) {
    s.add('skin', ball(0.085, 2), {at: loc(sx, 0.085, 0.04), size: [scale * 1.0, scale * 0.72, scale * 1.3], ...skinLook, smooth: 80})
  }
  // Round alien head with gentle brow (smooth: 80)
  s.add('skin', ball(0.21, 2), {at: loc(0, 1.3, 0.02), size: [scale * 1.05, scale * 0.96, scale * 0.98], ...skinLook, smooth: 80})
  // Expressive alien eyes (set wide, bright white + dark pupil)
  for (const sx of [-0.085, 0.085]) {
    s.add('eye', ball(0.048, 2), {at: loc(sx, 1.32, 0.18), size: scale, ...EYE_WHITE, smooth: 60})
    s.add('eye', ball(0.025, 1), {at: loc(sx, 1.32, 0.218), size: scale, ...EYE_PUPIL, smooth: 60})
  }
  // Twin curved alien antennae with glowing/brass tips
  for (const sx of [-1, 1]) {
    s.add(
      'skin',
      tube([loc(sx * 0.09, 1.47, 0.02), loc(sx * 0.16, 1.62, 0.06), loc(sx * 0.21, 1.68, 0.12)], 0.018 * scale, {n: 8}),
      {...skinLook, smooth: 80},
    )
    s.add('lamp', ball(0.03 * scale, 1), {at: loc(sx * 0.21, 1.69, 0.12), ...LANTERN_WARM, smooth: 40})
  }
  // Crisp folded-paper origami boat hat perched on head
  const hatGeo = triGeo(
    [
      [[-0.26, 0, 0], [0.26, 0, 0], [0, 0.24, 0.08]],
      [[-0.26, 0, 0], [0, 0.24, -0.08], [0.26, 0, 0]],
      [[-0.26, 0, 0], [-0.14, 0.14, 0.12], [0.14, 0.14, 0.12]],
      [[-0.26, 0, 0], [0.14, 0.14, 0.12], [0.26, 0, 0]],
    ],
    true,
  )
  s.add('paper', hatGeo, {at: loc(0, 1.46, 0), turn: [0, facing, 0.08], size: scale, ...hatLook, smooth: 0})

  // Soft curved arms
  s.add('skin', tube([loc(-0.26, 0.94, 0), loc(-0.34, 0.76, 0.14), loc(-0.2, 0.72, 0.28)], 0.055 * scale, {n: 8}), {...skinLook, smooth: 80})
  s.add('skin', tube([loc(0.26, 0.94, 0), loc(0.34, 0.78, 0.14), loc(0.2, 0.74, 0.28)], 0.055 * scale, {n: 8}), {...skinLook, smooth: 80})

  // Rolled paper scroll held in front
  if (holdingScroll) {
    s.add('paper', tube([loc(-0.28, 0.74, 0.3), loc(0.28, 0.76, 0.3)], 0.048 * scale, {n: 10, straight: true}), {...PAPER_CREAM, smooth: 35})
    s.add('paper', ring(0.052 * scale, 0.012 * scale, {n: 12, m: 6}), {at: loc(0, 0.75, 0.3), turn: [0, facing + PI / 2, 0], ...PAPER_CORAL, smooth: 0})
  }
}

/** Walnut & brass barrel brimming with upright rolled paper stocks for sidewalk charm. */
function addPaperRollBarrel(s, x, z) {
  s.add('wood', turned([[0.22, 0], [0.27, 0.28], [0.24, 0.56], [0.21, 0.56], [0.21, 0.12]], 12), {at: [x, 0.09, z], ...WALNUT, smooth: 30})
  for (const yh of [0.22, 0.48]) {
    s.add('brass', ring(0.265, 0.018, {n: 16, m: 6}), {at: [x, yh, z], turn: [PI / 2, 0, 0], ...BRASS, smooth: 35})
  }
  const rolls = [
    [-0.08, -0.06, 0.92, PAPER_CORAL],
    [0.09, -0.05, 0.86, PAPER_SAFFRON],
    [0.0, 0.09, 0.98, PAPER_TEAL],
    [-0.09, 0.08, 0.82, PAPER_CREAM],
    [0.08, 0.07, 0.89, PAPER_INDIGO],
  ]
  for (const [dx, dz, h, look] of rolls) {
    s.add('paper', tube([[x + dx * 0.7, 0.25, z + dz * 0.7], [x + dx * 1.35, h, z + dz * 1.35]], 0.048, {n: 10, straight: true}), {...look, smooth: 35})
  }
}

export function build() {
  const s = new Set3('props')

  // 1. Hero Brass Paper-Cutting Roller & Press Archway
  addRollerPressArchway(s)

  // 2. Archways-roller plinth & Roller Bot prominently framed along the south curb
  addRollerBotPlinth(s, 4.9, 3.65)

  // 3. Street benches & upright paper-roll display barrels along both boardwalks
  addBench(s, 1.2, 4.15, 0)
  addBench(s, 12.2, 4.15, 0)
  addBench(s, 6.2, -0.55, PI)
  addPaperRollBarrel(s, 2.35, -0.95)
  addPaperRollBarrel(s, 4.15, -1.0)
  addPaperRollBarrel(s, 10.6, -0.95)
  addPaperRollBarrel(s, 7.65, 4.25)

  // 4. Origami pinwheel stands along Paper Lane
  const pinwheels = [
    addPinwheelStand(s, 3.95, 4.12, 1.38, PAPER_CORAL, PAPER_CREAM, 0),
    addPinwheelStand(s, 7.6, -0.42, 1.48, PAPER_SAFFRON, PAPER_INDIGO, 1),
    addPinwheelStand(s, 11.4, 3.95, 1.32, PAPER_TEAL, PAPER_SAFFRON, 2),
    addPinwheelStand(s, 13.8, -0.42, 1.42, PAPER_CORAL, PAPER_CREAM, 3),
  ]

  // 5. Folded paper airplanes resting flush on the lane cobbles & gliding gracefully overhead
  s.add('paper', paperPlaneGeo(0.42, 0.28, 0.08), {at: [2.45, 0.078, 2.35], turn: [0.06, -0.45, 0.05], ...PAPER_CREAM, smooth: 0})
  s.add('paper', paperPlaneGeo(0.36, 0.24, 0.07), {at: [7.1, 0.072, 1.05], turn: [0.05, 0.65, -0.04], ...PAPER_CORAL, smooth: 0})
  s.add('paper', paperPlaneGeo(0.4, 0.26, 0.075), {at: [11.8, 0.076, 2.35], turn: [0.04, -0.8, 0.04], ...PAPER_SAFFRON, smooth: 0})

  const gliders = s.part('gliders', [0, 0, 0])
  s.add('paper', paperPlaneGeo(0.56, 0.38, 0.1), {at: [4.2, 3.35, 1.6], turn: [0.12, 0.25, -0.18], ...PAPER_CREAM, smooth: 0, into: 'gliders'})
  s.add('paper', paperPlaneGeo(0.5, 0.34, 0.09), {at: [6.8, 3.65, 2.5], turn: [-0.08, -0.35, 0.15], ...PAPER_SAFFRON, smooth: 0, into: 'gliders'})
  s.add('paper', paperPlaneGeo(0.54, 0.36, 0.095), {at: [12.4, 3.45, 1.3], turn: [0.1, 0.4, -0.14], ...PAPER_CORAL, smooth: 0, into: 'gliders'})

  // 6. Four charming alien print-shop keepers & browsers
  // Keeper welcoming guests near the foreground Paper Lane shop (positioned cleanly beside, not blocking, the Roller Bot plinth!)
  addAlienVisitor(s, {x: 3.15, z: 3.35, facing: -2.45, skinLook: ALIEN_MINT, hatLook: PAPER_CORAL, apronLook: PAPER_INDIGO, scale: 0.94, holdingScroll: true})
  // Browser admiring the Print Shop display window
  addAlienVisitor(s, {x: 6.45, z: 3.75, facing: 0.25, skinLook: ALIEN_LILAC, hatLook: PAPER_SAFFRON, apronLook: PAPER_TEAL, scale: 0.88, holdingScroll: false})
  // Keeper standing proudly near the Brass Roller Press Archway
  addAlienVisitor(s, {x: 8.15, z: 0.95, facing: 0.55, skinLook: ALIEN_PEACH, hatLook: PAPER_CREAM, apronLook: PAPER_CORAL, scale: 1.0, holdingScroll: true})
  // Browser strolling down the far lane toward the cut-paper skyline
  addAlienVisitor(s, {x: 13.2, z: 2.1, facing: -1.45, skinLook: ALIEN_SKY, hatLook: PAPER_TEAL, apronLook: PAPER_SAFFRON, scale: 0.92, holdingScroll: true})

  const group = s.finish()
  return {
    group,
    tick(t) {
      pinwheels.forEach((p, i) => {
        p.rotation.z = t * (0.9 + i * 0.22)
      })
      gliders.position.y = Math.sin(t * 0.85) * 0.08
    },
  }
}
