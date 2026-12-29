// Glass Movement: monumental arched crystal & brass watchwork showcase on the North wall
// showing exposed interlocking 3D gear trains, stained-glass fanlight, and swinging crystal pendulum.
import {Set3, PI, TAU, block, turned, slab, tube, ring, ball} from '../../../style/pbr/kit.mjs'
import {
  BRASS,
  POLISHED_BRASS,
  AGED_BRASS,
  COPPER,
  STEEL,
  TIMBER,
  PLUM_ENAMEL,
  TEAL_ENAMEL,
  VELVET_TEAL,
  CRYSTAL_GLASS,
  AMBER_CRYSTAL,
  EMERALD_CRYSTAL,
  SAPPHIRE_CRYSTAL,
  RUBY_CRYSTAL,
  MAGENTA_CRYSTAL,
  LAMP_WARM,
  LAMP_AMBER,
  LAMP_MINT,
  LAMP_CORAL,
  LAMP_BLUE,
} from './looks.mjs'
import {addGear, addEscapement} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('movement')

  // Centered on the North wall (x = -3.4, z = -7.58), facing +Z toward the gallery
  const mx = -3.4,
    mz = -7.58
  const p = (x, y, z) => [mx + x, y, mz + z]

  const W = 1.52,
    SP = 2.52 // arch springline height

  // ---- 1. Stepped plum & brass plinth + dark velvet arched backing ----
  s.add('enamel', block(3.55, 0.42, 0.56, 0.024), {at: p(0, 0.21, 0.2), ...PLUM_ENAMEL})
  s.add('brass', block(3.65, 0.075, 0.62, 0.015), {at: p(0, 0.44, 0.2), ...POLISHED_BRASS})

  // Arched dark teal velvet interior backdrop
  const archPts = Array.from({length: 19}, (_, i) => [W * Math.cos((PI * i) / 18), SP + W * Math.sin((PI * i) / 18)])
  const backSlab = slab([[W, 0.44], ...archPts, [-W, 0.44]], 0.08, 0.01)
  s.add('velvet', backSlab, {at: p(0, 0, -0.02), ...VELVET_TEAL})

  // Twin fluted walnut & brass pilasters with inlaid glowing diamond jewels
  const gemLamps = [LAMP_CORAL, LAMP_WARM, LAMP_MINT, LAMP_BLUE]
  for (const side of [-1, 1]) {
    const px = side * (W + 0.12)
    s.add('wood', block(0.24, 2.2, 0.36, 0.02), {at: p(px, 1.54, 0.16), along: 'y', ...TIMBER})
    for (const cy of [0.52, 2.58]) {
      s.add('brass', block(0.32, 0.11, 0.42, 0.015), {at: p(px, cy, 0.18), ...POLISHED_BRASS})
    }
    for (let i = 0; i < 4; i++) {
      const dia = slab([[0, 0.11], [0.05, 0], [0, -0.11], [-0.05, 0]], 0.035, 0.005)
      s.add('lamp', dia, {at: p(px, 0.88 + i * 0.44, 0.35), ...gemLamps[i]})
    }
  }

  // Double brass arch moldings & top sunburst keystone
  s.add('brass', ring(W + 0.12, 0.088, {n: 24, m: 6, arc: PI}), {at: p(0, SP, 0.2), smooth: 45, ...POLISHED_BRASS})
  s.add('brass', ring(W - 0.08, 0.034, {n: 22, m: 6, arc: PI}), {at: p(0, SP, 0.16), smooth: 40, ...BRASS})
  // Keystone sun emblem
  s.add('brass', turned([[0, 0], [0.2, 0.02], [0.22, 0.08], [0.1, 0.12], [0, 0.12]], 10), {
    at: p(0, SP + W + 0.14, 0.24),
    turn: [PI / 2, 0, 0],
    smooth: 40,
    ...POLISHED_BRASS,
  })
  for (let i = 0; i < 7; i++) {
    const a = (PI * (i + 0.5)) / 7
    const ray = slab([[-0.028, 0], [0, 0.2], [0.028, 0]], 0.025, 0.004)
    ray.translate(0, 0.2, 0)
    ray.rotateZ(a - PI / 2)
    s.add('brass', ray, {at: p(0, SP + W + 0.12, 0.24), ...POLISHED_BRASS})
  }

  // ---- 2. Stained-glass backlit fanlight in the arch crown ----
  const fanLooks = [LAMP_CORAL, LAMP_WARM, LAMP_MINT, LAMP_BLUE, LAMP_AMBER]
  for (let i = 0; i < 9; i++) {
    const a0 = (PI * (i + 0.08)) / 9,
      a1 = (PI * (i + 0.92)) / 9
    const pt = (r, a) => [r * Math.cos(a), SP + r * Math.sin(a)]
    const pane = slab([pt(1.02, a0), pt(1.36, a0), pt(1.4, (a0 + a1) / 2), pt(1.36, a1), pt(1.02, a1)], 0.035, 0.004)
    s.add('lamp', pane, {at: p(0, 0, 0.06), ...fanLooks[i % fanLooks.length]})
  }

  // Soft glowing milk-glass moon disc behind the great main wheel
  const moon = turned([[0, 0], [0.88, 0], [0.88, 0.03], [0, 0.03]], 20)
  moon.rotateX(PI / 2)
  s.add('lamp', moon, {at: p(0, 2.32, 0.07), smooth: 40, ...LAMP_MINT})

  // Horizontal sculpted brass bridge plate carrying the gear axles
  s.add('brass', tube([p(-1.42, 1.38, 0.22), p(-0.55, 1.54, 0.26), p(0, 1.48, 0.28), p(0.55, 1.54, 0.26), p(1.42, 1.38, 0.22)], 0.048, {n: 6, steps: 12}), {
    smooth: 40,
    ...POLISHED_BRASS,
  })
  // Jeweled ruby bearings on the bridge plate
  for (const bx of [-0.72, 0, 0.72]) {
    s.add('crystal', ball(0.068, 1), {at: p(bx, 1.5, 0.31), smooth: 0, ...RUBY_CRYSTAL})
  }

  // ---- 3. Exposed 3D Interlocking Watchwork Gear Train (Animated!) ----
  const greatWheel = s.part('movGreatWheel', p(0, 2.32, 0.16))
  addGear(s, 'brass', POLISHED_BRASS, {R: 0.84, teeth: 20, depth: 0.055, spokes: 6, hubR: 0.16, into: 'movGreatWheel'})
  s.add('lamp', ball(0.11, 1), {at: [0, 0, 0.06], into: 'movGreatWheel', smooth: 50, ...LAMP_WARM})

  const pinionL = s.part('movPinionL', p(-0.84, 1.58, 0.18))
  addGear(s, 'brass', COPPER, {R: 0.42, teeth: 12, depth: 0.048, spokes: 5, into: 'movPinionL'})
  s.add('crystal', ball(0.065, 1), {at: [0, 0, 0.055], into: 'movPinionL', smooth: 0, ...SAPPHIRE_CRYSTAL})

  const pinionR = s.part('movPinionR', p(0.84, 1.58, 0.18))
  addGear(s, 'brass', BRASS, {R: 0.42, teeth: 12, depth: 0.048, spokes: 5, into: 'movPinionR'})
  s.add('crystal', ball(0.065, 1), {at: [0, 0, 0.055], into: 'movPinionR', smooth: 0, ...EMERALD_CRYSTAL})

  const escTop = s.part('movEscTop', p(0, 3.22, 0.18))
  addEscapement(s, 'steel', STEEL, {R: 0.32, teeth: 12, depth: 0.035, into: 'movEscTop'})

  // Swinging crystal-lens pendulum below the bridge
  const glassPend = s.part('movGlassPend', p(0, 1.48, 0.16))
  s.add('brass', tube([[0, 0, 0], [0, -0.74, 0]], 0.02, {n: 6, straight: true}), {into: 'movGlassPend', smooth: 40, ...POLISHED_BRASS})
  s.add('brass', ring(0.2, 0.024, {n: 16, m: 6}), {at: [0, -0.78, 0], into: 'movGlassPend', smooth: 40, ...POLISHED_BRASS})
  s.add('crystal', ball(0.17, 1), {at: [0, -0.78, 0], size: [1, 1, 0.45], into: 'movGlassPend', smooth: 0, ...AMBER_CRYSTAL})

  // Subtle curved brass-and-crystal vitrine mullions in front of the showcase
  for (const gx of [-1.44, 1.44]) {
    s.add('brass', tube([p(gx, 0.46, 0.36), p(gx, SP, 0.36)], 0.024, {n: 6, straight: true}), {smooth: 40, ...AGED_BRASS})
  }
  s.add('glass', block(2.85, 2.05, 0.02, 0.004), {at: p(0, 1.5, 0.37), ...CRYSTAL_GLASS})

  const group = s.finish()

  const tick = t => {
    greatWheel.rotation.z = t * 0.24
    pinionL.rotation.z = -t * 0.48 + 0.15
    pinionR.rotation.z = -t * 0.48 - 0.15
    escTop.rotation.z = t * 0.65
    glassPend.rotation.z = 0.2 * Math.sin(t * 1.4)
  }

  return {group, tick}
}
