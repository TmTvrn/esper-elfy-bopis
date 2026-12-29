// Ink-block booths for Ink Arcade:
// 1. The Great Printing Press (east wall) with animated twin drums & interlocking brass gears.
// 2. East Ink-Block Booth with glowing indigo/vermilion/gold ink vats, brass taps, wet brayer rollers, flat-file drawers & glowing Doodlevolt case.
// 3. West Drawing & Stencil Booth with carved woodblock desk, stencil-kit rack, brayer & brass task lamp.
import {Set3, T, block, turned, slab, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {cog, star} from '../../../style/pbr/parts.mjs'
import {M, PAL} from './looks.mjs'

export const ready = true

const {sin, cos} = Math

function buildDrum(s, partName, dir) {
  // Drum axis lies along Z, length 3.3m, radius 0.58m
  s.add('paper', turned([[0, -1.55], [0.58, -1.55], [0.58, 1.55], [0, 1.55]], 20), {
    into: partName,
    turn: [PI / 2, 0, 0],
    smooth: 45,
    ...M.washi,
  })
  // Vermilion lacquered end caps & brass rims
  for (const side of [-1, 1]) {
    s.add('enamel', turned([[0, -0.16], [0.605, -0.16], [0.605, 0.16], [0, 0.16]], 20), {
      into: partName,
      at: [0, 0, side * 1.65],
      turn: [PI / 2, 0, 0],
      smooth: 45,
      ...M.vermilion,
    })
    s.add('brass', ring(0.615, 0.032, {n: 24, m: 8}), {
      into: partName,
      at: [0, 0, side * 1.49],
      smooth: 40,
      ...M.brass,
    })
    s.add('brass', turned([[0, -0.12], [0.16, -0.12], [0.16, 0.12], [0, 0.12]], 12), {
      into: partName,
      at: [0, 0, side * 1.85],
      turn: [PI / 2, 0, 0],
      smooth: 35,
      ...M.brassBright,
    })
  }
  // Embossed relief stamps around the cylinder (vermilion stars & teal calligraphic wave bars)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + (dir > 0 ? 0 : 0.52),
      zc = i % 2 ? 0.68 : -0.68
    if (i % 2 === 0) {
      s.add('enamel', star(0.32, 0.14, 0.05, 5), {
        into: partName,
        at: [0.59 * cos(a), 0.59 * sin(a), zc],
        turn: [0, PI / 2, a],
        smooth: 0,
        ...M.vermilion,
      })
    } else {
      for (let k = -1; k <= 1; k++) {
        const pts = Array.from({length: 6}, (_, j) => {
          const da = -0.35 + j * 0.14
          return [0.6 * cos(a + da), 0.6 * sin(a + da), zc + k * 0.22 + 0.08 * sin(j * 1.2)]
        })
        s.add('ceramic', tube(pts, 0.022, {n: 5}), {into: partName, smooth: 30, ...M.tealCeramic})
      }
    }
    // Brass diamond registration mark
    s.add('brass', block(0.04, 0.14, 0.14, 0.008), {
      into: partName,
      at: [0.59 * cos(a + 0.5), 0.59 * sin(a + 0.5), -zc * 0.65],
      turn: [PI / 4, 0, a + 0.5],
      smooth: 0,
      ...M.brassBright,
    })
  }
}

export function build() {
  const s = new Set3('booths')

  // ======================================================================== 1. THE GREAT PRINTING PRESS (East Wall)
  const PX = 7.55,
    Z0 = -0.35,
    Z1 = -4.25
  // Twin carved dark-lacquer woodblock press towers
  const towerProfile = [
    [-0.56, 0], [0.62, 0], [0.62, 6.4], [0.22, 6.85], [-0.26, 6.45],
    [-0.52, 5.2], [-0.42, 2.7], [-0.62, 1.25],
  ]
  for (const z of [Z0, Z1]) {
    s.add('enamel', slab(towerProfile, 0.3, 0.03), {at: [PX + 0.1, 0.04, z - 0.15], smooth: 0, ...M.lacquer})
    // Brass foot plinth & crown cap
    s.add('brass', block(1.36, 0.32, 0.52, 0.03), {at: [PX + 0.12, 0.16, z], smooth: 0, ...M.brass})
    s.add('brass', block(0.96, 0.22, 0.44, 0.025), {at: [PX + 0.1, 6.92, z], smooth: 0, ...M.brass})
    // Axle bearings for upper & lower drums
    for (const y of [3.08, 4.55]) {
      s.add('brass', turned([[0, -0.22], [0.3, -0.22], [0.3, 0.22], [0, 0.22]], 16), {
        at: [PX - 0.08, y, z],
        turn: [PI / 2, 0, 0],
        smooth: 40,
        ...M.brass,
      })
      s.add('enamel', turned([[0, -0.28], [0.15, -0.28], [0.15, 0.28], [0, 0.28]], 12), {
        at: [PX - 0.08, y, z],
        turn: [PI / 2, 0, 0],
        smooth: 40,
        ...M.vermilion,
      })
    }
  }
  // Horizontal brass tie bars between the two towers
  for (const y of [1.85, 6.15]) {
    s.add('brass', tube([[PX + 0.35, y, Z0], [PX + 0.35, y, Z1]], 0.075, {n: 10, straight: true}), {smooth: 40, ...M.brass})
  }
  // Press ink-bed trough under the lower drum
  s.add('enamel', block(1.15, 0.55, 3.6, 0.03), {at: [PX + 0.05, 0.32, -2.3], smooth: 0, ...M.indigoEnamel})
  s.add('brass', block(1.22, 0.08, 3.68, 0.012), {at: [PX + 0.05, 0.62, -2.3], smooth: 0, ...M.brass})

  // Animated twin drums & interlocking brass gears
  const upperDrum = s.part('upperDrum', [PX - 0.08, 4.55, -2.3])
  const lowerDrum = s.part('lowerDrum', [PX - 0.08, 3.08, -2.3])
  buildDrum(s, 'upperDrum', 1)
  buildDrum(s, 'lowerDrum', -1)

  const bigGear = s.part('bigGear', [PX + 0.35, 4.35, -4.65])
  s.add('brass', cog(0.86, {teeth: 16, deep: 0.12, spokes: 6, bevel: 0.01}), {
    into: 'bigGear',
    turn: [0, PI / 2, 0],
    smooth: 0,
    ...M.brass,
  })
  s.add('brass', turned([[0, -0.14], [0.18, -0.14], [0.18, 0.14], [0, 0.14]], 12), {
    into: 'bigGear',
    turn: [0, 0, PI / 2],
    smooth: 40,
    ...M.brassBright,
  })

  const smallGear = s.part('smallGear', [PX + 0.35, 3.0, -5.08])
  s.add('brass', cog(0.52, {teeth: 10, deep: 0.12, spokes: 5, bevel: 0.01}), {
    into: 'smallGear',
    turn: [0, PI / 2, 0],
    smooth: 0,
    ...M.brassBright,
  })

  // Continuous curved freshly printed paper sheet feeding smoothly off the lower drum into the brass ink-bed trough
  const lowCurve = [
    [6.95, 2.75],
    [6.72, 2.15],
    [6.58, 1.55],
    [6.62, 1.05],
    [6.95, 0.72],
  ]
  for (let i = 0; i < lowCurve.length - 1; i++) {
    const [x0, y0] = lowCurve[i],
      [x1, y1] = lowCurve[i + 1],
      A = [x0, y0, -3.4],
      B = [x0, y0, -1.2],
      C = [x1, y1, -1.2],
      D = [x1, y1, -3.4],
      pos = [...A, ...B, ...C, ...A, ...C, ...D, ...A, ...C, ...B, ...A, ...D, ...C]
    s.add('paper', new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)), {
      smooth: 0,
      ...(i % 2 ? M.washiWarm : M.washi),
    })
  }
  // Freshly printed vermilion star & teal calligraphic bands on the hanging sheet
  s.add('enamel', star(0.34, 0.15, 0.02, 5), {at: [6.62, 1.85, -2.3], turn: [0, -PI / 2, 0], smooth: 0, ...M.vermilion})
  for (const dy of [-0.45, -0.62]) {
    s.add('ceramic', tube([[6.6, 1.85 + dy, -3.05], [6.6, 1.85 + dy + 0.08, -2.3], [6.6, 1.85 + dy, -1.55]], 0.022, {n: 6}), {
      smooth: 30,
      ...M.tealCeramic,
    })
  }

  // ======================================================================== 2. EAST INK-BLOCK BOOTH (Ink Vats, Brayers & Doodlevolt Case)
  // Recessed carved woodblock & brass booth frame along east wall north bay (z = -4.8 .. -7.9)
  s.add('wood', block(0.18, 4.4, 3.2, 0.015), {at: [8.42, 2.25, -6.35], smooth: 0, ...M.timber})
  s.add('brass', block(0.32, 0.1, 3.25, 0.012), {at: [8.25, 4.45, -6.35], smooth: 0, ...M.brass})
  // Flat-file print cabinet underneath (y = 0 .. 0.72)
  s.add('enamel', block(0.95, 0.72, 2.85, 0.025), {at: [7.96, 0.36, -6.35], smooth: 0, ...M.lacquer})
  s.add('brass', block(1.0, 0.055, 2.92, 0.01), {at: [7.96, 0.74, -6.35], smooth: 0, ...M.brass})
  // Flat-file teal drawers (one slightly open with protruding cream washi proof sheet)
  for (let row = 0; row < 3; row++) {
    const pull = row === 2 ? -0.14 : 0
    s.add('paintedWood', block(0.05, 0.16, 1.25, 0.008), {at: [7.46 + pull, 0.18 + row * 0.2, -5.65], smooth: 0, ...M.tealWood})
    for (const dz of [-0.36, 0.36]) {
      s.add('brass', block(0.04, 0.035, 0.18, 0.006), {at: [7.42 + pull, 0.18 + row * 0.2, -5.65 + dz], smooth: 0, ...M.brassBright})
    }
    if (pull) {
      s.add('paper', block(0.24, 0.018, 1.1, 0.003), {at: [7.52, 0.65, -5.65], smooth: 0, ...M.washi})
    }
  }

  // Three glowing Ink Vats (Vermilion, Indigo, Gold) with brass manifold, taps & drip trough
  s.add('brass', tube([[8.2, 3.65, -5.1], [8.2, 3.05, -5.1], [8.1, 3.05, -7.1]], 0.042, {n: 8}), {smooth: 35, ...M.brass})
  const vats = [
    [-5.2, M.vatVermilion, M.lampVermilion, 0.44],
    [-6.1, M.vatIndigo, M.lampCyan, 0.38],
    [-7.0, M.vatGold, M.lampGold, 0.48],
  ]
  for (const [vz, inkMat, dropLamp, fillH] of vats) {
    // Feed pipe & brass cap
    s.add('brass', tube([[8.1, 3.05, vz], [8.05, 2.66, vz]], 0.028, {n: 8, straight: true}), {smooth: 35, ...M.brass})
    s.add('brass', turned([[0, 0], [0.22, 0], [0.22, 0.08], [0, 0.08]], 16), {at: [8.05, 2.6, vz], smooth: 40, ...M.brass})
    s.add('brass', turned([[0, 0], [0.23, 0], [0.23, 0.09], [0, 0.09]], 16), {at: [8.05, 1.98, vz], smooth: 40, ...M.brass})
    // Glowing ink cylinder inside
    s.add('crystal', turned([[0, 0], [0.185, 0], [0.185, fillH], [0, fillH]], 16), {at: [8.05, 2.07, vz], smooth: 50, ...inkMat})
    // Clear glass jar outer shell
    s.add('glass', turned([[0.21, 0], [0.21, 0.56]], 18), {at: [8.05, 2.06, vz], smooth: 50, ...M.glass})
    // Brass spigot & vermilion valve handle
    s.add('brass', tube([[8.05, 1.98, vz], [8.05, 1.76, vz], [7.88, 1.72, vz]], 0.025, {n: 8}), {smooth: 35, ...M.brass})
    s.add('enamel', block(0.04, 0.04, 0.16, 0.008), {at: [7.96, 1.84, vz], smooth: 0, ...M.vermilion})
    // Glowing ink droplet hanging off the tap
    s.add('lamp', ball(0.032, 1), {at: [7.88, 1.62, vz], size: [1, 1.55, 1], smooth: 60, ...dropLamp})
  }
  // Brass drip tray catching the ink beneath all three vats
  s.add('brass', block(0.42, 0.1, 2.25, 0.015), {at: [7.98, 1.38, -6.1], smooth: 0, ...M.brass})
  s.add('silk', block(0.32, 0.03, 2.12, 0.004), {at: [7.98, 1.43, -6.1], smooth: 60, ...M.inkSilk})

  // Hanging wet Brayer Rollers on a brass rack below the vats (z = -5.1 .. -6.1)
  const brayerColors = [M.vermilion, M.tealCeramic, M.vatGold]
  for (let i = 0; i < 3; i++) {
    const ry = 0.92 + i * 0.22
    s.add(i === 2 ? 'brass' : i === 1 ? 'ceramic' : 'enamel', turned([[0, -0.45], [0.075, -0.45], [0.075, 0.45], [0, 0.45]], 14), {
      at: [7.92, ry, -5.5],
      turn: [PI / 2, 0, 0],
      smooth: 45,
      ...(i === 2 ? M.brassBright : brayerColors[i]),
    })
    for (const side of [-1, 1]) {
      s.add('brass', tube([[7.92, ry, -5.5 + side * 0.48], [8.32, ry + 0.04, -5.5 + side * 0.48]], 0.02, {n: 6, straight: true}), {
        smooth: 30,
        ...M.brass,
      })
    }
  }

  // Glowing DOODLEVOLT Display Case perched on the north end of the flat-file cabinet (x = 7.88, y = 0.77, z = -6.95)
  const [dx, dy, dz] = [7.88, 0.77, -6.95]
  // Base tray
  s.add('enamel', block(0.62, 0.1, 1.24, 0.015), {at: [dx, dy + 0.05, dz], smooth: 0, ...M.lacquer})
  s.add('brass', block(0.66, 0.025, 1.28, 0.006), {at: [dx, dy + 0.105, dz], smooth: 0, ...M.brassBright})
  // Angled open lid rising at the back (+x side)
  s.add('enamel', block(0.06, 0.56, 1.24, 0.012), {at: [dx + 0.29, dy + 0.36, dz], turn: [0, 0, -0.14], smooth: 0, ...M.lacquer})
  s.add('brass', block(0.03, 0.44, 1.08, 0.006), {at: [dx + 0.25, dy + 0.36, dz], turn: [0, 0, -0.14], smooth: 0, ...M.brass})
  // Glowing volt lightning motif inside the lid
  s.add(
    'lamp',
    tube(
      [
        [dx + 0.22, dy + 0.52, dz - 0.38],
        [dx + 0.22, dy + 0.36, dz - 0.12],
        [dx + 0.22, dy + 0.44, dz + 0.06],
        [dx + 0.22, dy + 0.22, dz + 0.38],
      ],
      0.028,
      {n: 6, straight: true},
    ),
    {smooth: 0, ...M.lampGold},
  )
  // Three signature drawing tools (crayon, marker, calligraphy brush) + rising luminous strokes
  const tools = [
    [dz - 0.34, M.lampGold, 0.032],
    [dz, M.lampVermilion, 0.03],
    [dz + 0.34, M.lampCyan, 0.026],
  ]
  for (const [tz, strokeMat, r] of tools) {
    s.add('brass', turned([[0, -0.22], [r, -0.22], [r, 0.16], [0, 0.26]], 10), {
      at: [dx - 0.04, dy + 0.14, tz],
      turn: [0, 0, PI / 2],
      smooth: 35,
      ...M.brassBright,
    })
    // Luminous energy stroke leaping up from each tool tip
    s.add(
      'lamp',
      tube(
        [
          [dx - 0.26, dy + 0.16, tz],
          [dx - 0.34, dy + 0.34, tz - 0.06],
          [dx - 0.28, dy + 0.52, tz + 0.08],
          [dx - 0.36, dy + 0.68, tz - 0.04],
        ],
        0.022,
        {n: 6},
      ),
      {smooth: 60, ...strokeMat},
    )
  }

  // ======================================================================== 3. WEST DRAWING & STENCIL BOOTH
  // Angled Woodblock Carving & Drawing Desk at [2.45, 0, -1.75] facing northeast into the room
  const [wx, wz] = [2.45, -1.75]
  // Timber legs & teal-wood desk cabinet
  s.add('paintedWood', block(1.5, 0.78, 0.84, 0.025), {at: [wx, 0.39, wz], turn: [0, 0.42, 0], smooth: 0, ...M.tealWood})
  s.add('brass', block(1.54, 0.06, 0.88, 0.01), {at: [wx, 0.04, wz], turn: [0, 0.42, 0], smooth: 0, ...M.brass})
  // Slanted carved woodblock drafting top
  s.add('wood', block(1.62, 0.07, 0.96, 0.018), {at: [wx, 0.84, wz], turn: [0.14, 0.42, 0], smooth: 0, ...M.bamboo})
  // Pinned cream washi drawing sheet with geometric alien print on top
  s.add('paper', block(1.12, 0.016, 0.66, 0.003), {at: [wx - 0.05, 0.89, wz + 0.02], turn: [0.14, 0.42, 0], smooth: 0, ...M.washi})
  s.add('enamel', star(0.18, 0.08, 0.022, 6), {at: [wx - 0.14, 0.915, wz + 0.02], turn: [-PI / 2 + 0.14, 0.42, 0], smooth: 0, ...M.vermilion})
  // Ink-stick tin & brush cup on desk corner
  s.add('enamel', turned([[0, 0], [0.09, 0], [0.09, 0.18], [0, 0.18]], 12), {at: [wx + 0.56, 0.9, wz - 0.12], smooth: 40, ...M.vermilion})
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU
    s.add('wood', tube([[wx + 0.56 + 0.03 * cos(a), 0.96, wz - 0.12 + 0.03 * sin(a)], [wx + 0.56 + 0.07 * cos(a), 1.24 + (i % 2) * 0.05, wz - 0.12 + 0.07 * sin(a)]], 0.012, {n: 6, straight: true}), {
      smooth: 30,
      ...M.bamboo,
    })
  }
  // Curved Brass Desk Task Lamp
  s.add('brass', turned([[0, 0], [0.13, 0], [0.1, 0.06], [0, 0.06]], 14), {at: [wx + 0.42, 0.86, wz - 0.3], smooth: 40, ...M.brass})
  s.add(
    'brass',
    tube(
      [
        [wx + 0.42, 0.9, wz - 0.3],
        [wx + 0.48, 1.38, wz - 0.32],
        [wx + 0.32, 1.62, wz - 0.16],
        [wx + 0.24, 1.54, wz - 0.06],
      ],
      0.018,
      {n: 8},
    ),
    {smooth: 40, ...M.brass},
  )
  s.add('enamel', turned([[0.04, 0.12], [0.18, 0], [0.15, -0.02], [0.03, 0.08]], 14), {
    at: [wx + 0.24, 1.46, wz - 0.04],
    turn: [0.35, 0.4, 0],
    smooth: 40,
    ...M.tealWood,
  })
  s.add('lamp', ball(0.065, 1), {at: [wx + 0.24, 1.45, wz - 0.02], smooth: 60, ...M.lampWarm})

  // Open-front Stencil-Kit Rack along West Gallery Wainscot (x = 0.72 .. 1.26, z = -2.4 .. -4.5)
  // Thin back panel + twin side cheeks + brass top crown (so all shelves & stencils are 100% open and visible!)
  s.add('enamel', block(0.08, 2.05, 2.1, 0.01), {at: [0.74, 1.02, -3.45], smooth: 0, ...M.lacquer})
  for (const sz of [-2.42, -4.48]) {
    s.add('enamel', block(0.56, 2.05, 0.08, 0.012), {at: [1.0, 1.02, sz], smooth: 0, ...M.lacquer})
  }
  s.add('brass', block(0.62, 0.06, 2.18, 0.01), {at: [1.0, 2.07, -3.45], smooth: 0, ...M.brass})
  // Three open shelves of carved stencil plates & ink pots
  for (let row = 0; row < 3; row++) {
    const sy = 0.42 + row * 0.54
    s.add('wood', block(0.52, 0.045, 1.98, 0.008), {at: [1.02, sy, -3.45], smooth: 0, ...M.bamboo})
    // Leaning geometric stencil plates proudly displayed on each open shelf
    for (let k = 0; k < 4; k++) {
      const sz = -4.15 + k * 0.46
      const matOpts = k % 3 === 0 ? M.vermilion : k % 3 === 1 ? M.indigoEnamel : M.tealCeramic
      s.add(k % 3 === 2 ? 'ceramic' : 'enamel', block(0.038, 0.38, 0.32, 0.006), {
        at: [1.04, sy + 0.22, sz],
        turn: [0, 0, -0.18],
        smooth: 0,
        ...matOpts,
      })
      s.add('brass', star(0.095, 0.044, 0.016, 5), {
        at: [1.09, sy + 0.23, sz],
        turn: [0, PI / 2, 0],
        smooth: 0,
        ...M.brassBright,
      })
    }
  }

  return {
    group: s.finish(),
    tick(t) {
      upperDrum.rotation.z = t * 0.18
      lowerDrum.rotation.z = -t * 0.18
      bigGear.rotation.x = t * 0.22
      smallGear.rotation.x = 0.2 - (t * 0.22 * 16) / 10
    },
  }
}
