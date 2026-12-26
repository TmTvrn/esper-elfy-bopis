// Studio Print Counter, freestanding Print Drying Rack, brass counter lamps, and the sculpted Paper Imp host.
import {Set3, block, turned, slab, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {M} from './looks.mjs'

export const ready = true

const {sin, cos} = Math

export function build() {
  const s = new Set3('counter')

  // ======================================================================== 1. STUDIO PRINT COUNTER
  // Positioned at [4.3, 0, -4.5], facing south (+z) toward arriving guests
  const [cx, cz] = [4.3, -4.5]
  // Brass kickplate & recessed plinth
  s.add('brass', block(3.45, 0.1, 1.06, 0.015), {at: [cx, 0.05, cz], smooth: 0, ...M.brass})
  // Deep teal painted-wood counter body with open front cubby bays
  s.add('paintedWood', block(3.32, 0.82, 0.56, 0.02), {at: [cx, 0.5, cz - 0.2], smooth: 0, ...M.tealWood})
  for (const dx of [-1.58, -0.54, 0.54, 1.58]) {
    s.add('enamel', block(0.11, 0.84, 0.96, 0.015), {at: [cx + dx, 0.5, cz], smooth: 0, ...M.lacquer})
  }
  // Cubby shelf & brass foot-rail
  s.add('brass', block(3.26, 0.045, 0.5, 0.008), {at: [cx, 0.22, cz + 0.22], smooth: 0, ...M.brass})
  s.add('brass', tube([[cx - 1.66, 0.18, cz + 0.56], [cx + 1.66, 0.18, cz + 0.56]], 0.024, {n: 10, straight: true}), {smooth: 40, ...M.brassBright})

  // Vermilion lacquered countertop with brass molding lip
  s.add('enamel', block(3.66, 0.12, 1.18, 0.03), {at: [cx, 0.97, cz], smooth: 0, ...M.vermilion})
  s.add('brass', block(3.7, 0.045, 1.22, 0.01), {at: [cx, 0.9, cz], smooth: 0, ...M.brass})

  // Stocked print-kit boxes neatly arranged in the 3 front cubby bays
  const kitStyles = [
    ['enamel', M.indigoEnamel, M.brassBright],
    ['paper', M.washi, M.tealCeramic],
    ['enamel', {a: '#5e3088', b: '#241040', c: '#8c54b8', rough: 0.26}, M.vermilion],
  ]
  for (let bay = 0; bay < 3; bay++) {
    const [matName, boxMat, badgeMat] = kitStyles[bay]
    for (let col = 0; col < 3; col++) {
      for (let row = 0; row < 2; row++) {
        const bx = cx - 1.06 + bay * 1.06 + (col - 1) * 0.29,
          by = 0.37 + row * 0.27,
          bz = cz + 0.26 + row * 0.015
        s.add(matName, block(0.24, 0.24, 0.28, 0.01), {at: [bx, by, bz], smooth: 0, ...boxMat})
        s.add(bay === 0 ? 'brass' : bay === 1 ? 'ceramic' : 'enamel', star(0.075, 0.035, 0.014, 5), {
          at: [bx, by, bz + 0.145],
          smooth: 0,
          ...badgeMat,
        })
      }
    }
  }

  // Tabletop displays: 3 angled specimen boards (left side of counter)
  const boards = [
    [-1.25, 'enamel', M.indigoEnamel],
    [-0.82, 'paper', M.washi],
    [-0.38, 'paper', M.washiWarm],
  ]
  for (const [dx, mName, mOpts] of boards) {
    s.add(mName, block(0.35, 0.48, 0.045, 0.01), {at: [cx + dx, 1.25, cz + 0.18], turn: [-0.22, 0, 0], smooth: 0, ...mOpts})
    s.add('brass', block(0.37, 0.035, 0.06, 0.006), {at: [cx + dx, 1.04, cz + 0.24], smooth: 0, ...M.brass})
  }
  // Relief motifs on the 3 boards
  for (let i = 0; i < 3; i++) {
    s.add('brass', block(0.04, 0.26, 0.02, 0.004), {at: [cx - 1.35 + i * 0.1, 1.25, cz + 0.22], turn: [-0.22, 0, 0], smooth: 0, ...M.brassBright})
  }
  s.add('ceramic', ring(0.08, 0.02, {n: 16, m: 6}), {at: [cx - 0.82, 1.32, cz + 0.21], turn: [-0.22, 0, 0], smooth: 40, ...M.tealCeramic})
  s.add('enamel', star(0.13, 0.06, 0.025, 5), {at: [cx - 0.38, 1.26, cz + 0.22], turn: [-0.22, 0, 0], smooth: 0, ...M.vermilion})

  // Accordion-folded Origami Proof Map with 3 turned pawns (center of counter)
  for (let i = 0; i < 4; i++) {
    const px = cx + 0.06 + i * 0.22,
      tilt = i % 2 ? 0.22 : -0.22
    s.add('paper', block(0.23, 0.015, 0.46, 0.003), {
      at: [px, 1.06, cz + 0.12],
      turn: [0, 0, tilt],
      smooth: 0,
      ...(i % 2 ? M.washiWarm : M.washi),
    })
  }
  const pawns = [
    [0.14, 0.16, 'enamel', M.vermilion],
    [0.44, 0.24, 'brass', M.brassBright],
    [0.68, 0.06, 'ceramic', M.tealCeramic],
  ]
  for (const [dx, dz, mName, mOpts] of pawns) {
    s.add(mName, turned([[0, 0], [0.055, 0], [0.032, 0.06], [0.025, 0.12], [0.048, 0.155], [0, 0.19]], 12), {
      at: [cx + dx, 1.06, cz + dz],
      smooth: 45,
      ...mOpts,
    })
  }

  // Vermilion Ink-Sprite Tin (right side of counter)
  s.add('enamel', turned([[0, 0], [0.22, 0], [0.22, 0.22], [0, 0.22]], 18), {at: [cx + 1.28, 1.03, cz + 0.12], smooth: 45, ...M.vermilion})
  s.add('brass', ring(0.225, 0.018, {n: 20, m: 8}), {at: [cx + 1.28, 1.24, cz + 0.12], turn: [PI / 2, 0, 0], smooth: 40, ...M.brassBright})
  // Playful little sculpted ink-drop sprite peeking out of the tin
  s.add('silk', turned([[0, 0], [0.16, 0.04], [0.17, 0.14], [0.09, 0.28], [0.03, 0.4], [0, 0.46]], 14), {
    at: [cx + 1.28, 1.22, cz + 0.12],
    smooth: 80,
    ...M.inkSilk,
  })
  for (const side of [-1, 1]) {
    s.add('lamp', ball(0.028, 1), {at: [cx + 1.28 + side * 0.055, 1.38, cz + 0.26], smooth: 60, ...M.lampGold})
  }

  // Twin Curved Brass Counter Lamps (matching lamp positions in light.mjs: [3.2, 1.55, -4.4] & [5.4, 1.55, -4.4])
  for (const lx of [3.12, 5.48]) {
    const dir = lx < cx ? 1 : -1
    s.add('brass', turned([[0, 0], [0.13, 0], [0.1, 0.06], [0, 0.06]], 14), {at: [lx, 1.03, cz - 0.18], smooth: 40, ...M.brass})
    s.add(
      'brass',
      tube(
        [
          [lx, 1.08, cz - 0.18],
          [lx - dir * 0.04, 1.52, cz - 0.14],
          [lx + dir * 0.08, 1.72, cz + 0.05],
          [lx + dir * 0.1, 1.62, cz + 0.1],
        ],
        0.018,
        {n: 8},
      ),
      {smooth: 40, ...M.brass},
    )
    // Pleated origami-dome brass & warm shade
    s.add('enamel', turned([[0.04, 0.14], [0.19, 0], [0.16, -0.02], [0.03, 0.1]], 10), {
      at: [lx + dir * 0.1, 1.52, cz + 0.1],
      smooth: 0,
      ...M.vermilion,
    })
    s.add('lamp', ball(0.065, 1), {at: [lx + dir * 0.1, 1.5, cz + 0.1], smooth: 60, ...M.lampWarm})
  }

  // ======================================================================== 2. FREESTANDING PRINT DRYING RACK
  // Located west-northwest of the counter at [2.2, 0, -5.6], angled gracefully
  const [rx, rz] = [2.15, -5.65]
  // Twin A-frame lacquered timber uprights
  for (const dx of [-0.62, 0.62]) {
    s.add('enamel', block(0.08, 2.05, 0.08, 0.012), {at: [rx + dx, 1.02, rz], turn: [0.12, 0.35, 0], smooth: 0, ...M.lacquer})
    s.add('enamel', block(0.08, 2.05, 0.08, 0.012), {at: [rx + dx, 1.02, rz - 0.35], turn: [-0.12, 0.35, 0], smooth: 0, ...M.lacquer})
    s.add('brass', block(0.12, 0.08, 0.65, 0.012), {at: [rx + dx, 0.04, rz - 0.17], turn: [0, 0.35, 0], smooth: 0, ...M.brass})
  }
  // 3 horizontal brass drying rods with draped fresh cream washi prints
  for (let row = 0; row < 3; row++) {
    const ry = 0.72 + row * 0.56,
      dz = -0.17 + (row - 1) * 0.04
    s.add('brass', tube([[rx - 0.68, ry, rz + dz + 0.24], [rx + 0.68, ry, rz + dz - 0.24]], 0.018, {n: 8, straight: true}), {
      smooth: 40,
      ...M.brassBright,
    })
    // Hanging fresh prints
    for (let k = -1; k <= 1; k++) {
      const px = rx + k * 0.38,
        pz = rz + dz - k * 0.13
      s.add('paper', block(0.32, 0.42, 0.018, 0.003), {
        at: [px, ry - 0.2, pz],
        turn: [0.06, 0.35, 0],
        smooth: 0,
        ...(k === 0 ? M.washiWarm : M.washi),
      })
      s.add(k === 0 ? 'ceramic' : 'enamel', star(0.08, 0.036, 0.014, 5), {
        at: [px, ry - 0.2, pz + 0.016],
        turn: [0.06, 0.35, 0],
        smooth: 0,
        ...(k === 0 ? M.tealCeramic : M.vermilion),
      })
    }
  }

  // ======================================================================== 3. THE PAPER IMP (Host Behind Counter)
  const imp = s.part('paperImp', [4.55, 0.0, -5.38])
  // Pleated origami robe body
  s.add('paper', turned([[0, 0], [0.38, 0.04], [0.32, 0.38], [0.22, 0.72], [0.12, 0.88], [0, 0.92]], 8), {
    into: 'paperImp',
    at: [0, 0.06, 0],
    smooth: 0,
    ...M.washiWarm,
  })
  // Vermilion waist obi sash
  s.add('enamel', ring(0.25, 0.042, {n: 16, m: 8}), {into: 'paperImp', at: [0, 0.56, 0], turn: [PI / 2, 0, 0], smooth: 40, ...M.vermilion})
  // Crisp faceted origami kite-head (smooth: 0 for crisp paper fold planes!)
  const kite = [[0, -0.34], [0.36, 0.04], [0.04, 0.44], [-0.36, 0.06]]
  s.add('paper', slab(kite, 0.15, 0.02), {into: 'paperImp', at: [0, 1.24, -0.075], smooth: 0, ...M.washi})
  // Calligraphic ink curl tuft atop the kite head
  s.add('silk', tube([[0.04, 1.66, 0], [0.0, 1.8, 0.02], [0.15, 1.92, 0.04], [0.34, 1.88, 0.06]], 0.026, {n: 6}), {
    into: 'paperImp',
    smooth: 60,
    ...M.inkSilk,
  })
  // Glossy ink-blot left eye with radial brush-stroke lashes + small right eye
  s.add('silk', ball(0.095, 2), {into: 'paperImp', at: [-0.14, 1.28, 0.09], size: [1, 1, 0.3], smooth: 80, ...M.inkSilk})
  s.add('lamp', ball(0.026, 1), {into: 'paperImp', at: [-0.16, 1.31, 0.12], smooth: 60, ...M.lampGold})
  s.add('silk', ball(0.045, 1), {into: 'paperImp', at: [0.14, 1.3, 0.09], size: [1, 1, 0.35], smooth: 80, ...M.inkSilk})
  // Curved ink smile
  s.add('silk', tube([[-0.06, 1.1, 0.09], [0.04, 1.07, 0.1], [0.15, 1.14, 0.09]], 0.015, {n: 6}), {into: 'paperImp', smooth: 60, ...M.inkSilk})
  // Paper sleeves/arms reaching forward toward the counter
  s.add('paper', tube([[-0.22, 0.82, 0.02], [-0.46, 1.0, 0.26], [-0.56, 1.12, 0.44]], 0.055, {n: 6}), {into: 'paperImp', smooth: 30, ...M.washi})
  s.add('paper', tube([[0.22, 0.8, 0.02], [0.44, 0.72, 0.28], [0.4, 0.68, 0.46]], 0.055, {n: 6}), {into: 'paperImp', smooth: 30, ...M.washi})
  // Dripping ink droplet from the raised left hand
  s.add('lamp', ball(0.034, 1), {into: 'paperImp', at: [-0.56, 1.0, 0.46], size: [1, 1.5, 1], smooth: 60, ...M.lampVermilion})
  // Brass quiver of calligraphy brushes strapped to its back
  s.add('brass', turned([[0, 0], [0.085, 0], [0.095, 0.4], [0, 0.4]], 10), {
    into: 'paperImp',
    at: [0.22, 0.78, -0.22],
    turn: [0.15, 0, -0.38],
    smooth: 40,
    ...M.brass,
  })
  for (let i = 0; i < 3; i++) {
    s.add('wood', tube([[0.24 + i * 0.03, 1.08, -0.22], [0.38 + i * 0.05, 1.44, -0.24 + i * 0.03]], 0.018, {n: 6, straight: true}), {
      into: 'paperImp',
      smooth: 30,
      ...M.bamboo,
    })
  }

  return {
    group: s.finish(),
    tick(t) {
      imp.rotation.z = 0.045 * sin(t * 1.8)
      imp.position.y = 0.03 * sin(t * 2.4)
    },
  }
}
