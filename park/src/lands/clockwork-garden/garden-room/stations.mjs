// Wind-Up Stations: giant rotating brass wind-up keys, mechanical garden planters with spring-driven alien blooms,
// Tick-Top automaton, and twin cam-flower lifts along the West & North-West gallery.
import {Set3, PI, TAU, block, turned, tube, ring, ball, leaf} from '../../../style/pbr/kit.mjs'
import {
  BRASS,
  POLISHED_BRASS,
  AGED_BRASS,
  COPPER,
  PLUM_WOOD,
  PLUM_ENAMEL,
  TEAL_ENAMEL,
  CORAL_ENAMEL,
  IVORY_ENAMEL,
  INK_ENAMEL,
  MOSS_SOIL,
  LEAF_EMERALD,
  LEAF_CHARTREUSE,
  PETAL_CORAL,
  PETAL_GOLD,
  PETAL_MAGENTA,
  AMBER_CRYSTAL,
  EMERALD_CRYSTAL,
  SAPPHIRE_CRYSTAL,
  RUBY_CRYSTAL,
  MAGENTA_CRYSTAL,
  LAMP_WARM,
  LAMP_MINT,
} from './looks.mjs'
import {addGear, addWindUpKey, addMechanicalBloom} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('stations')

  // ---- 1. Three Stepped Mechanical Garden Planter Beds along the West wall ----
  const planters = [
    {x: -7.22, z: -0.9, w: 0.92, d: 2.05, blooms: [[-0.08, -0.58, PETAL_CORAL, AMBER_CRYSTAL, 0.95], [0.06, 0.05, PETAL_GOLD, EMERALD_CRYSTAL, 1.1], [-0.06, 0.62, PETAL_MAGENTA, SAPPHIRE_CRYSTAL, 0.9]]},
    {x: -7.22, z: -3.65, w: 0.92, d: 2.15, blooms: [[-0.05, -0.65, PETAL_MAGENTA, AMBER_CRYSTAL, 1.05], [0.08, 0.02, PETAL_CORAL, RUBY_CRYSTAL, 1.15], [-0.06, 0.68, PETAL_GOLD, EMERALD_CRYSTAL, 0.92]]},
    {x: -6.65, z: -7.02, w: 1.85, d: 0.9, blooms: [[-0.55, 0.04, PETAL_GOLD, MAGENTA_CRYSTAL, 1.05], [0.02, -0.05, PETAL_CORAL, AMBER_CRYSTAL, 1.15], [0.55, 0.06, PETAL_MAGENTA, EMERALD_CRYSTAL, 0.95]]},
  ]

  for (const pl of planters) {
    // Stepped plum-enamel & brass planter trough
    s.add('enamel', block(pl.w, 0.68, pl.d, 0.028), {at: [pl.x, 0.34, pl.z], ...PLUM_ENAMEL})
    s.add('brass', block(pl.w + 0.06, 0.08, pl.d + 0.06, 0.015), {at: [pl.x, 0.04, pl.z], ...AGED_BRASS})
    s.add('brass', block(pl.w + 0.08, 0.07, pl.d + 0.08, 0.014), {at: [pl.x, 0.69, pl.z], ...POLISHED_BRASS})
    // Rich mossy soil bed
    s.add('moss', block(pl.w - 0.1, 0.12, pl.d - 0.1, 0.03), {at: [pl.x, 0.67, pl.z], ...MOSS_SOIL})

    // Spring-driven alien mechanical blooms & lush peripheral alien leaves
    for (const [dx, dz, petalLook, coreLook, sc] of pl.blooms) {
      addMechanicalBloom(s, {
        scale: sc,
        height: 0.72 + (sc - 0.9) * 0.4,
        petalLook,
        coreLook,
        at: [pl.x + dx, 0.72, pl.z + dz],
        turn: [0, (dx + dz) * 2.5, 0],
      })
    }
    // Additional lush alien botanical fern-blades spilling over the planter rim
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8 + 0.2
      const lx = pl.x + Math.cos(a) * (pl.w * 0.36)
      const lz = pl.z + Math.sin(a) * (pl.d * 0.38)
      s.add('leaf', leaf(0.52, 0.17, 0.55, 5), {
        at: [lx, 0.72, lz],
        turn: [0.65, a, 0.15],
        smooth: 80,
        ...(k % 2 ? LEAF_EMERALD : LEAF_CHARTREUSE),
      })
    }
  }

  // ---- 2. Three Giant Brass Wind-Up Key Pedestals (animated rotating keys!) ----
  const keyStands = [
    {name: 'windKey1', x: -6.15, z: -2.25, h: 1.05, sc: 0.72, dir: 1},
    {name: 'windKey2', x: -6.15, z: -5.1, h: 1.15, sc: 0.78, dir: -1},
    {name: 'windKey3', x: -0.25, z: -6.5, h: 1.0, sc: 0.68, dir: 1},
  ]
  const keyParts = []
  for (const ks of keyStands) {
    // Ornate turned teal-enamel & brass pedestal
    s.add('enamel', turned([[0, 0], [0.34, 0], [0.3, 0.12], [0.2, 0.2], [0.16, ks.h - 0.18], [0.26, ks.h - 0.08], [0.28, ks.h], [0, ks.h]], 12), {
      at: [ks.x, 0, ks.z],
      smooth: 35,
      ...TEAL_ENAMEL,
    })
    s.add('brass', ring(0.28, 0.028, {n: 18, m: 6}), {at: [ks.x, ks.h, ks.z], turn: [PI / 2, 0, 0], smooth: 40, ...POLISHED_BRASS})
    s.add('brass', ring(0.32, 0.028, {n: 18, m: 6}), {at: [ks.x, 0.08, ks.z], turn: [PI / 2, 0, 0], smooth: 40, ...BRASS})
    // Exposed brass gear collar around top of pedestal
    addGear(s, 'brass', COPPER, {R: 0.27, teeth: 12, depth: 0.035, spokes: 4, at: [ks.x, ks.h + 0.04, ks.z], turn: [PI / 2, 0, 0]})

    // Animated giant wind-up key rising from the pedestal
    const kp = s.part(ks.name, [ks.x, ks.h + 0.06, ks.z])
    addWindUpKey(s, {scale: ks.sc, at: [0, 0, 0], into: ks.name, look: POLISHED_BRASS})
    keyParts.push({part: kp, dir: ks.dir})
  }

  // ---- 3. Tick-Top Automaton Station (West bay z = -2.25, x = -7.25) ----
  {
    const tx = -7.2,
      tz = -2.25
    // Brass plinth & coiled spring base
    s.add('enamel', turned([[0, 0], [0.38, 0], [0.34, 0.72], [0.38, 0.78], [0, 0.78]], 12), {at: [tx, 0, tz], smooth: 35, ...PLUM_ENAMEL})
    s.add('brass', ring(0.38, 0.026, {n: 18, m: 6}), {at: [tx, 0.78, tz], turn: [PI / 2, 0, 0], smooth: 40, ...POLISHED_BRASS})
    const springPts = Array.from({length: 25}, (_, i) => {
      const t = i / 24
      return [tx + 0.13 * Math.cos(t * TAU * 3.5), 0.8 + t * 0.44, tz + 0.13 * Math.sin(t * TAU * 3.5)]
    })
    s.add('brass', tube(springPts, 0.024, {n: 6, steps: 28}), {smooth: 45, ...POLISHED_BRASS})

    // Spinning Tick-Top enamel body
    const topPart = s.part('tickTopSpin', [tx, 1.24, tz])
    s.add('enamel', turned([[0, 0], [0.18, 0.12], [0.36, 0.3], [0.34, 0.42], [0.16, 0.56], [0, 0.62]], 14), {
      into: 'tickTopSpin',
      smooth: 40,
      ...TEAL_ENAMEL,
    })
    s.add('enamel', ring(0.36, 0.036, {n: 20, m: 8}), {at: [0, 0.34, 0], turn: [PI / 2, 0, 0], into: 'tickTopSpin', smooth: 40, ...CORAL_ENAMEL})
    s.add('brass', ring(0.32, 0.022, {n: 18, m: 6}), {at: [0, 0.44, 0], turn: [PI / 2, 0, 0], into: 'tickTopSpin', smooth: 40, ...POLISHED_BRASS})
    // Twin whimsical eye-stalks on top
    for (const side of [-1, 1]) {
      s.add('brass', tube([[0.06 * side, 0.54, 0], [0.13 * side, 0.74, 0.08]], 0.018, {n: 6, straight: true}), {into: 'tickTopSpin', smooth: 40, ...POLISHED_BRASS})
      s.add('lamp', ball(0.068, 1), {at: [0.13 * side, 0.76, 0.08], into: 'tickTopSpin', smooth: 50, ...LAMP_WARM})
      s.add('enamel', ball(0.032, 1), {at: [0.15 * side, 0.77, 0.13], into: 'tickTopSpin', smooth: 40, ...INK_ENAMEL})
    }
    keyParts.push({part: topPart, dir: 1.4})

    // Coral chime hammer & brass bell beside Tick-Top
    s.add('brass', turned([[0, 0], [0.16, 0], [0.12, 0.1], [0.04, 0.25], [0, 0.25]], 10), {at: [tx + 0.1, 0.78, tz + 0.55], smooth: 40, ...BRASS})
    s.add('brass', turned([[0, 0], [0.22, 0], [0.18, 0.16], [0.1, 0.24], [0, 0.26]], 14), {at: [tx + 0.1, 1.02, tz + 0.55], smooth: 45, ...POLISHED_BRASS})
    s.add('enamel', tube([[tx + 0.06, 1.38, tz + 0.15], [tx + 0.14, 1.24, tz + 0.48]], 0.025, {n: 6, straight: true}), {smooth: 40, ...CORAL_ENAMEL})
    s.add('enamel', ball(0.065, 1), {at: [tx + 0.14, 1.24, tz + 0.5], smooth: 50, ...CORAL_ENAMEL})
  }

  // ---- 4. Twin Cam-Flower Lifts (West bay z = -5.1 and -6.2) ----
  const camWheels = []
  for (const [idx, cz] of [-5.1, -6.2].entries()) {
    const cx = -7.35,
      cy = 1.95
    // A-frame brass stanchion
    for (const side of [-1, 1]) {
      s.add('brass', tube([[cx + 0.06, 0.7, cz + side * 0.34], [cx + 0.06, cy, cz + side * 0.06]], 0.026, {n: 6, straight: true}), {smooth: 40, ...AGED_BRASS})
    }
    s.add('enamel', block(0.32, 0.72, 0.88, 0.02), {at: [cx, 0.36, cz], ...PLUM_ENAMEL})
    s.add('brass', block(0.36, 0.06, 0.92, 0.012), {at: [cx, 0.72, cz], ...POLISHED_BRASS})

    const cw = s.part(`camLift${idx}`, [cx + 0.12, cy, cz])
    addGear(s, 'brass', POLISHED_BRASS, {R: 0.52, teeth: 14, depth: 0.045, spokes: 5, turn: [0, PI / 2, 0], into: `camLift${idx}`})
    // Two glowing crystal flower-orbs mounted on opposite rim pins
    for (const a of [0.4, 0.4 + PI]) {
      const py = Math.sin(a) * 0.42,
        pz = Math.cos(a) * 0.42
      s.add('brass', tube([[0, py, pz], [0.16, py, pz]], 0.022, {n: 6, straight: true}), {into: `camLift${idx}`, smooth: 40, ...BRASS})
      s.add('brass', turned([[0, 0], [0.14, 0.06], [0.12, 0.12], [0, 0.05]], 10), {at: [0.16, py - 0.05, pz], into: `camLift${idx}`, smooth: 35, ...POLISHED_BRASS})
      s.add('lamp', ball(0.095, 1), {at: [0.16, py + 0.08, pz], into: `camLift${idx}`, smooth: 50, ...(idx ? LAMP_MINT : LAMP_WARM)})
    }
    camWheels.push({part: cw, dir: idx ? -1 : 1})
  }

  const group = s.finish()

  const tick = t => {
    for (const {part, dir} of keyParts) part.rotation.y = t * 0.55 * dir
    for (const {part, dir} of camWheels) part.rotation.x = t * 0.38 * dir
  }

  return {group, tick}
}
