// Clock Counters: curved antique-timber & brass service counter with ticking dials, watchmaker tools,
// miniature potted gear-sprout, secondary winding island, and sculptural CLOCK GARDEN brass nameplate.
import {Set3, PI, TAU, block, turned, slab, tube, ring, ball, leaf} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  BRASS,
  POLISHED_BRASS,
  AGED_BRASS,
  COPPER,
  TIMBER,
  WARM_OAK,
  PLUM_WOOD,
  PLUM_ENAMEL,
  TEAL_ENAMEL,
  JADE_TOP,
  CORAL_ENAMEL,
  IVORY_ENAMEL,
  VELVET_TEAL,
  AMBER_CRYSTAL,
  EMERALD_CRYSTAL,
  SAPPHIRE_CRYSTAL,
  RUBY_CRYSTAL,
  LAMP_WARM,
  LEAF_EMERALD,
  LEAF_CHARTREUSE,
} from './looks.mjs'
import {addGear, addClockFace, addWindUpKey} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('counters')

  // ---- 1. Main Curved Antique-Timber & Brass Service Counter (mid-ground x ≈ -3.2, z ≈ -2.2) ----
  // Built as a graceful 5-segment curved arc counter opening toward Keeper Tock (on -x side)
  const arcCenter = [-4.65, 0, -2.25]
  const arcR = 1.65
  const segs = 5
  const aStart = -0.58,
    aEnd = 0.58

  for (let i = 0; i < segs; i++) {
    const t0 = i / segs,
      t1 = (i + 1) / segs
    const a = aStart + ((t0 + t1) / 2) * (aEnd - aStart)
    const segLen = ((aEnd - aStart) / segs) * arcR + 0.04
    const cx = arcCenter[0] + Math.cos(a) * arcR
    const cz = arcCenter[2] + Math.sin(a) * arcR
    const ry = -a

    // Plum-lacquer lower counter cabinet body
    s.add('paintedWood', block(0.76, 0.88, segLen, 0.02), {at: [cx, 0.44, cz], turn: [0, ry, 0], along: 'y', ...PLUM_WOOD})
    // Warm carved oak front fascia panel
    s.add('wood', block(0.06, 0.64, segLen * 0.86, 0.012), {
      at: [cx + Math.cos(a) * 0.37, 0.48, cz + Math.sin(a) * 0.37],
      turn: [0, ry, 0],
      along: 'z',
      ...WARM_OAK,
    })
    // Brass kickplate & upper molding rail
    s.add('brass', block(0.82, 0.08, segLen + 0.02, 0.012), {at: [cx, 0.04, cz], turn: [0, ry, 0], ...AGED_BRASS})
    s.add('brass', block(0.86, 0.06, segLen + 0.03, 0.012), {at: [cx, 0.9, cz], turn: [0, ry, 0], ...POLISHED_BRASS})
    // Polished jade-teal enamel counter top
    s.add('enamel', block(0.88, 0.065, segLen + 0.03, 0.018), {at: [cx, 0.96, cz], turn: [0, ry, 0], ...JADE_TOP})
    // Brass gallery edge rail on front lip
    s.add('brass', block(0.03, 0.035, segLen + 0.02, 0.006), {
      at: [cx + Math.cos(a) * 0.42, 1.01, cz + Math.sin(a) * 0.42],
      turn: [0, ry, 0],
      ...POLISHED_BRASS,
    })
    // Recessed glowing display cubby niche on front of alternating segments
    if (i % 2 === 1) {
      s.add('lamp', block(0.04, 0.28, segLen * 0.62, 0.008), {
        at: [cx + Math.cos(a) * 0.39, 0.56, cz + Math.sin(a) * 0.39],
        turn: [0, ry, 0],
        ...LAMP_WARM,
      })
      s.add('brass', block(0.05, 0.03, segLen * 0.68, 0.006), {
        at: [cx + Math.cos(a) * 0.41, 0.42, cz + Math.sin(a) * 0.41],
        turn: [0, ry, 0],
        ...POLISHED_BRASS,
      })
      s.add('crystal', ball(0.068, 1), {
        at: [cx + Math.cos(a) * 0.43, 0.52, cz + Math.sin(a) * 0.43],
        smooth: 0,
        ...(i === 1 ? EMERALD_CRYSTAL : AMBER_CRYSTAL),
      })
    }
  }

  // Turned brass stanchion end-posts at both ends of the curved counter
  for (const a of [aStart, aEnd]) {
    const px = arcCenter[0] + Math.cos(a) * (arcR + 0.02)
    const pz = arcCenter[2] + Math.sin(a) * (arcR + 0.02)
    s.add('brass', turned([[0, 0], [0.09, 0], [0.07, 0.14], [0.055, 0.92], [0.095, 1.0], [0, 1.06]], 12), {
      at: [px, 0, pz],
      smooth: 40,
      ...POLISHED_BRASS,
    })
  }

  // ---- 2. Countertop Horologist Props (clocks, Turning Tree, loupe, oiler, curio tray) ----
  // A. Ornate Brass Table Clock with crisp baton dial (center of counter, facing +X toward guest)
  {
    const tx = arcCenter[0] + arcR + 0.04,
      tz = arcCenter[2] - 0.15
    s.add('enamel', block(0.18, 0.38, 0.32, 0.022), {at: [tx, 1.18, tz], ...PLUM_ENAMEL})
    s.add('brass', block(0.22, 0.05, 0.36, 0.01), {at: [tx, 1.01, tz], ...POLISHED_BRASS})
    s.add('brass', ring(0.16, 0.025, {n: 18, m: 6, arc: PI}), {at: [tx, 1.37, tz], turn: [0, PI / 2, 0], smooth: 40, ...POLISHED_BRASS})
    addClockFace(s, {R: 0.13, depth: 0.04, at: [tx + 0.08, 1.24, tz], turn: [0, PI / 2, 0], hourAng: 1.1, minAng: 4.1})
    // Small brass bell finial on top
    s.add('brass', ball(0.038, 1), {at: [tx, 1.56, tz], smooth: 45, ...POLISHED_BRASS})
  }

  // B. Miniature Potted "Turning Tree" Gear-Sprout on south end of counter
  {
    const tx = arcCenter[0] + Math.cos(0.42) * arcR,
      tz = arcCenter[2] + Math.sin(0.42) * arcR
    s.add('brass', turned([[0, 0], [0.1, 0], [0.14, 0.16], [0.15, 0.2], [0, 0.2]], 12), {at: [tx, 0.99, tz], smooth: 40, ...COPPER})
    s.add('brass', tube([[tx, 1.16, tz], [tx + 0.02, 1.52, tz]], 0.016, {n: 6, straight: true}), {smooth: 40, ...POLISHED_BRASS})
    for (const [dy, dz, r] of [[0.24, -0.11, 0.085], [0.36, 0, 0.1], [0.26, 0.11, 0.08]]) {
      s.add('brass', tube([[tx, 1.28, tz], [tx, 1.16 + dy, tz + dz]], 0.011, {n: 5, straight: true}), {smooth: 35, ...BRASS})
      addGear(s, 'brass', POLISHED_BRASS, {R: r, teeth: 10, depth: 0.018, spokes: 4, at: [tx, 1.16 + dy, tz + dz], turn: [0, PI / 2, 0.3]})
    }
    for (let k = 0; k < 3; k++) {
      s.add('leaf', leaf(0.18, 0.075, 0.4, 4), {at: [tx, 1.22, tz], turn: [0.6, k * 2.1, 0.2], smooth: 80, ...(k % 2 ? LEAF_CHARTREUSE : LEAF_EMERALD)})
    }
  }

  // C. Watchmaker Velvet Display Tray + Brass Oiler Can + Magnifying Loupe (north end of counter)
  {
    const tx = arcCenter[0] + Math.cos(-0.4) * arcR,
      tz = arcCenter[2] + Math.sin(-0.4) * arcR
    s.add('brass', block(0.36, 0.035, 0.48, 0.008), {at: [tx, 1.01, tz], turn: [0, 0.38, 0], ...POLISHED_BRASS})
    s.add('velvet', block(0.32, 0.025, 0.44, 0.006), {at: [tx, 1.022, tz], turn: [0, 0.38, 0], ...VELVET_TEAL})
    // Coiled brass mainspring & jewel curios resting in tray
    s.add('brass', ring(0.075, 0.015, {n: 16, m: 6}), {at: [tx - 0.03, 1.045, tz - 0.08], turn: [PI / 2, 0, 0], smooth: 40, ...POLISHED_BRASS})
    s.add('crystal', ball(0.045, 1), {at: [tx + 0.05, 1.06, tz + 0.07], smooth: 0, ...SAPPHIRE_CRYSTAL})
    s.add('crystal', ball(0.038, 1), {at: [tx - 0.06, 1.055, tz + 0.11], smooth: 0, ...RUBY_CRYSTAL})
    // Tall brass oiler can with long slender spout
    s.add('brass', turned([[0, 0], [0.065, 0], [0.058, 0.06], [0.02, 0.12], [0.012, 0.24], [0, 0.25]], 10), {
      at: [tx + 0.14, 0.99, tz - 0.22],
      smooth: 40,
      ...POLISHED_BRASS,
    })
    // Articulated brass magnifying loupe lamp
    s.add('brass', tube([[tx - 0.16, 0.99, tz + 0.2], [tx - 0.18, 1.28, tz + 0.14], [tx - 0.06, 1.34, tz + 0.04]], 0.014, {n: 6, steps: 8}), {
      smooth: 40,
      ...BRASS,
    })
    s.add('brass', ring(0.085, 0.014, {n: 16, m: 6}), {at: [tx - 0.04, 1.34, tz + 0.02], turn: [1.1, 0.4, 0], smooth: 40, ...POLISHED_BRASS})
  }

  // ---- 3. Secondary Winding & Gear-Demo Island (South-East mid x = -2.15, z = +2.55) ----
  {
    const ix = -2.15,
      iz = 2.55
    s.add('enamel', turned([[0, 0], [0.56, 0], [0.52, 0.12], [0.46, 0.16], [0.44, 0.82], [0.5, 0.88], [0, 0.88]], 12), {
      at: [ix, 0, iz],
      smooth: 35,
      ...PLUM_ENAMEL,
    })
    s.add('brass', ring(0.54, 0.026, {n: 20, m: 6}), {at: [ix, 0.08, iz], turn: [PI / 2, 0, 0], smooth: 40, ...AGED_BRASS})
    s.add('enamel', turned([[0, 0], [0.6, 0], [0.6, 0.065], [0, 0.065]], 18), {at: [ix, 0.88, iz], smooth: 35, ...JADE_TOP})
    s.add('brass', ring(0.6, 0.024, {n: 22, m: 6}), {at: [ix, 0.94, iz], turn: [PI / 2, 0, 0], smooth: 45, ...POLISHED_BRASS})

    // Miniature interactive brass gear-train demo stand on the island top
    const demoGearA = s.part('demoGearA', [ix - 0.12, 1.24, iz])
    addGear(s, 'brass', POLISHED_BRASS, {R: 0.21, teeth: 14, depth: 0.032, spokes: 5, turn: [0, 0.6, 0], into: 'demoGearA'})
    const demoGearB = s.part('demoGearB', [ix + 0.16, 1.2, iz + 0.16])
    addGear(s, 'brass', COPPER, {R: 0.15, teeth: 10, depth: 0.03, spokes: 4, turn: [0, 0.6, 0], into: 'demoGearB'})
    // Brass support bridge & decorative wind-up key
    s.add('brass', tube([[ix - 0.28, 0.94, iz - 0.1], [ix - 0.12, 1.24, iz], [ix + 0.16, 1.2, iz + 0.16], [ix + 0.3, 0.94, iz + 0.24]], 0.02, {n: 6, steps: 10}), {
      smooth: 40,
      ...AGED_BRASS,
    })
    addWindUpKey(s, {scale: 0.26, at: [ix - 0.26, 0.95, iz + 0.22], turn: [0.25, 0.8, 0.3]})

    // ---- 4. Sculptural "CLOCK GARDEN" Crest Nameplate (West gallery upper frieze, facing +X toward hero camera) ----
    const sx = -7.8,
      sy = 2.96,
      sz = -1.45
    // Deep plum-enamel recessed plaque framed by brass molding so gold lettering pops crisply
    s.add('enamel', block(0.12, 0.68, 3.68, 0.022), {at: [sx, sy, sz], ...PLUM_ENAMEL})
    s.add('enamel', block(0.06, 0.56, 3.52, 0.012), {at: [sx + 0.04, sy, sz], ...TEAL_ENAMEL})
    s.add('brass', block(0.14, 0.06, 3.78, 0.012), {at: [sx + 0.02, sy + 0.35, sz], ...POLISHED_BRASS})
    s.add('brass', block(0.14, 0.06, 3.78, 0.012), {at: [sx + 0.02, sy - 0.35, sz], ...POLISHED_BRASS})
    for (const endZ of [-1.86, 1.86]) {
      s.add('brass', block(0.14, 0.74, 0.07, 0.012), {at: [sx + 0.02, sy, sz + endZ], ...POLISHED_BRASS})
    }
    // Crisp 3D brass lettering via lettering('CLOCK GARDEN', ...)
    const {geo} = lettering('CLOCK GARDEN', 0.34, 0.06, {thick: 0.2, thin: 0.09, gap: 0.11})
    s.add('brass', geo, {at: [sx + 0.08, sy - 0.17, sz], turn: [0, PI / 2, 0], smooth: 0, ...POLISHED_BRASS})
    // Sunburst escapement crest crowning the sign
    addGear(s, 'brass', POLISHED_BRASS, {R: 0.25, teeth: 14, depth: 0.03, spokes: 5, at: [sx + 0.05, sy + 0.56, sz], turn: [0, PI / 2, 0]})
    s.add('lamp', ball(0.075, 1), {at: [sx + 0.09, sy + 0.56, sz], smooth: 50, ...LAMP_WARM})

    const group = s.finish()
    const tick = t => {
      demoGearA.rotation.z = t * 0.45
      demoGearB.rotation.z = -t * 0.63
    }
    return {group, tick}
  }
}
