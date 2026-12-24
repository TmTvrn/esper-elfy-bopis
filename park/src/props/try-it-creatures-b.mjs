// Finished low-poly alien creatures — Batch 2 (skiff, post, collect, listen, canteen, dining, game).
import {shaded, sunlit, PI, sin, cos} from '../core/prop-kit.mjs'
import {
  INK,
  CREAM,
  WHITE,
  WOOD,
  ball,
  disc,
  rod,
  lathe,
  loft,
  socketEye,
  eyePair,
  stalkEye,
  mouth,
  hand,
  alienFoot,
  star,
  arm,
} from './try-it-parts.mjs'

export const CREATURES_B = {
  // 8. SKIFF — Test tank: buoyant spiky puffer creature whose open crown IS the water tank,
  // sculpted scalloped fins holding the brass rim, webbed paddling feet, puckered O-mouth (y=0.60, eyes y=0.75!).
  skiff: {
    body: (b, L) => {
      const dark = L.wall[0]
      const body = L.wall[1]
      const belly = L.wall[2]
      const fin = L.seat[0]
      const brass = L.metal[0]

      // Two webbed alien paddling feet (replacing the old random black wheels!)
      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.25, 0, -0.04, {c: fin, sole: dark, trim: CREAM, kind: 'pad', side: s, ry: -s * 0.22, s: 1.05})
        b.bar([[s * 0.23, 0.06, -0.02], [s * 0.2, 0.28, 0.0]], 0.055, {c: dark, n: 6, smooth: false})
      }

      // Plump faceted puffer body whose open crown forms the rectangular-oval test tank (y=0.22..0.90)
      loft(
        b,
        [
          {y: 0.22, rx: 0.26, rz: 0.18, c: belly},
          {y: 0.42, rx: 0.42, rz: 0.27, c: belly},
          {y: 0.66, rx: 0.46, rz: 0.29, c: body},
          {y: 0.86, rx: 0.43, rz: 0.24, c: body},
        ],
        {n: 10},
      )
      // Playful puffer spines around flanks & sculpted tail fin on the BACK (designed back!)
      for (const [x, y, z, rz] of [
        [-0.44, 0.54, 0.06, 1.3],
        [0.44, 0.54, 0.06, -1.3],
        [-0.36, 0.44, 0.21, 0.9],
        [0.36, 0.44, 0.21, -0.9],
        [0, 0.64, 0.29, 0],
      ]) {
        b.cyl(0.036, 0.09, x, y, z, {c: dark, r2: 0.006, n: 5, rz, rx: z > 0.15 ? 0.9 : 0})
      }
      // Sculpted upright puffer tail-fin on back
      b.slab([[0, 0], [0.16, 0.16], [0.22, 0.0], [0.16, -0.14]], 0.04, 0, 0.48, 0.26, {c: fin, ry: PI / 2})

      // Open-head brass water tank rim & turquoise water (exact match for skiff moving at [-0.22, 1.0, 0])
      b.chamfer(0.86, 0.1, 0.44, 0, 0.9, 0, {c: brass, r: 0.03})
      b.box(0.76, 0.03, 0.34, 0, 0.955, 0, {c: '#4fb8d8'})
      for (const z of [-0.2, 0.2]) b.box(0.86, 0.09, 0.04, 0, 0.98, z, {c: brass})
      for (const x of [-0.42, 0.42]) b.box(0.04, 0.09, 0.44, x, 0.98, 0, {c: brass})

      // Two expressive scalloped SIDE FINS curving UP to clasp the rim of the water tank!
      for (const s of [-1, 1]) {
        b.slab(
          [[0, -0.06], [s * 0.16, 0.06], [s * 0.14, 0.28], [s * 0.02, 0.32], [-s * 0.03, 0.18]],
          0.048,
          s * 0.41,
          0.74,
          0.02,
          {c: fin, ry: -s * 0.15},
        )
        // Little fin-digits gripping the outer edge of the tank rim
        b.box(0.06, 0.055, 0.12, s * 0.44, 1.01, 0.02, {c: sunlit(fin, 0.18)})
      }

      // Expressive puffer face at y=0.60..0.78 (well below 1.2 m!)
      eyePair(b, 0.15, 0.76, -0.26, 0.062, {
        socket: INK,
        lid: body,
        brow: dark,
        iris: '#4fb8d8',
        mood: 'wide',
        ry: 0.15,
      })
      mouth(b, 0, 0.63, -0.285, 0.11, 0.085, {kind: 'o', lip: dark, tongue: '#ff8fb0'})

      // Lower fin-arms holding both grips ([0.38, 0.93, -0.21] & [-0.33, 0.68, -0.22])
      arm(b, [[0.34, 0.76, -0.14], [0.42, 0.86, -0.18], [0.38, 0.93, -0.19]], 0.034, fin, {cuff: brass, rEnd: 0.026})
      hand(b, 0.38, 0.93, -0.2, {c: belly, side: 1, s: 0.82})
      arm(b, [[-0.34, 0.64, -0.16], [-0.37, 0.66, -0.19], [-0.33, 0.68, -0.2]], 0.034, fin, {cuff: brass, rEnd: 0.026})
      hand(b, -0.33, 0.68, -0.21, {c: belly, side: -1, s: 0.82})
    },
    moveParts: [
      // Crisp low-poly skiff sailboat gliding across the test tank
      (b, L) => {
        b.chamfer(0.3, 0.08, 0.14, 0, 0.02, 0, {c: L.pop, r: 0.03})
        b.box(0.24, 0.024, 0.1, 0, 0.062, 0, {c: WOOD})
        b.bar([[0, 0.05, 0], [0, 0.46, 0]], 0.012, {c: INK, n: 4, smooth: false})
        b.slab([[0.014, 0.45], [0.19, 0.12], [0.014, 0.1]], 0.012, 0, 0, 0, {c: CREAM})
        b.slab([[-0.014, 0.39], [-0.14, 0.14], [-0.014, 0.1]], 0.012, 0, 0, 0, {c: WHITE})
        b.slab([[0, 0.46], [-0.07, 0.44], [0, 0.41]], 0.01, 0, 0, 0, {c: L.seat[0]})
      },
    ],
  },

  // 9. POST — Parcel scale: Star Post courier creature on four springy bent articulated legs
  // (NO generic round pad!), scale dial built right into its belly, courier head & star antennae (eyes y=1.04!).
  post: {
    body: (b, L) => {
      const dark = L.wall[0]
      const teal = L.wall[1]
      const aqua = L.wall[2]
      const silver = L.metal[0]
      const slate = L.metal[1]

      // Four spring-bent courier legs with knee caps & star-pad feet grounded on the mat!
      for (const sx of [-1, 1]) {
        for (const [sz, kneeY] of [[-0.17, 0.36], [0.15, 0.42]]) {
          alienFoot(b, sx * 0.33, 0, sz, {
            c: dark,
            sole: INK,
            trim: L.pop,
            kind: 'pad',
            side: sx,
            ry: sz > 0 ? PI : 0,
            s: 0.85,
          })
          b.bar(
            [[sx * 0.18, 0.56, sz * 0.55], [sx * 0.36, kneeY, sz * 0.96], [sx * 0.33, 0.06, sz]],
            t => 0.036 - 0.008 * t,
            {c: teal, n: 5, smooth: false},
          )
          b.ball(0.04, sx * 0.36, kneeY, sz * 0.96, {c: silver, gem: true})
        }
      }

      // Faceted courier belly-chest whose front IS the scale dial (y=0.52..0.92)
      loft(
        b,
        [
          {y: 0.48, z: 0.0, rx: 0.22, rz: 0.18, c: dark},
          {y: 0.68, z: -0.01, rx: 0.29, rz: 0.23, c: teal},
          {y: 0.86, z: 0.0, rx: 0.25, rz: 0.21, c: teal},
          {y: 0.94, z: -0.02, rx: 0.17, rz: 0.16, c: aqua},
        ],
        {n: 8},
      )
      // Flush cream belly-dial with brass bezel & tick-marks (needle moves at [0, 0.7, -0.28]!)
      disc(b, 0.12, 0.032, 0, 0.7, -0.245, CREAM, {rx: PI / 2, n: 9})
      b.ring(0.12, 0.015, 0, 0.7, -0.26, {c: silver, n: 9, m: 3})
      for (let i = 0; i < 5; i++) {
        const a = -0.9 + i * 0.45
        b.box(0.012, 0.028, 0.01, 0.088 * sin(a), 0.7 + 0.088 * cos(a), -0.265, {c: INK, rz: -a})
      }

      // Sculpted back parcel-saddle & coiled weight spring under moving parcel pan ([0, 1.12, 0.12])!
      b.box(0.25, 0.21, 0.15, 0, 0.84, 0.16, {c: slate})
      for (const y of [0.95, 1.03]) b.ring(0.075, 0.014, 0, y, 0.12, {c: silver, rx: PI / 2, n: 7, m: 3})
      star(b, 8, 0.08, 0, 0.72, 0.25, L.pop) // Star Post emblem on back!

      // Sculpted courier head jutting forward (y=0.92..1.16, eyes at 1.05 — well below 1.2 m!)
      loft(
        b,
        [
          {y: 0.92, z: -0.1, rx: 0.15, rz: 0.13, c: teal},
          {y: 1.04, z: -0.13, rx: 0.185, rz: 0.155, c: aqua},
          {y: 1.15, z: -0.12, rx: 0.145, rz: 0.13, c: aqua},
          {y: 1.2, z: -0.1, rx: 0.09, rz: 0.085, c: dark}, // courier cap crown
        ],
        {n: 7},
      )
      b.box(0.2, 0.028, 0.08, 0, 1.16, -0.21, {c: dark}) // crisp courier visor
      eyePair(b, 0.08, 1.05, -0.265, 0.056, {socket: INK, lid: teal, brow: dark, mood: 'happy'})
      mouth(b, 0, 0.95, -0.26, 0.12, 0.026, {kind: 'grin', lip: dark, teeth: 3})

      // Twin swept star-tipped courier antennae
      for (const s of [-1, 1]) {
        b.bar([[s * 0.07, 1.18, -0.1], [s * 0.17, 1.38, -0.15], [s * 0.26, 1.4, -0.16]], 0.013, {
          c: silver,
          n: 4,
          smooth: false,
        })
        star(b, 8, 0.052, s * 0.28, 1.41, -0.16, L.pop)
      }

      // Nimble courier arms holding both grips ([0.3, 0.93, -0.2] & [-0.33, 0.7, -0.19])
      arm(b, [[0.23, 0.84, -0.05], [0.32, 0.9, -0.13], [0.3, 0.93, -0.18]], 0.032, aqua, {rEnd: 0.025})
      hand(b, 0.3, 0.93, -0.18, {c: CREAM, side: 1, s: 0.8})
      arm(b, [[-0.24, 0.72, -0.05], [-0.35, 0.71, -0.12], [-0.33, 0.7, -0.17]], 0.032, aqua, {rEnd: 0.025})
      hand(b, -0.33, 0.7, -0.17, {c: CREAM, side: -1, s: 0.8})
    },
  },

  // 10. COLLECT — Ticket drum: continuous ribbed drum creature on three flanged claw feet,
  // organic ringed eye stalks curving around the spinning drum, sculpted mouth-slot
  // so the moving ticket comes straight out as a playful tongue!
  collect: {
    body: (b, L) => {
      const dark = L.wall[0]
      const green = L.wall[1]
      const lime = L.wall[2]
      const brass = L.metal[0]
      const plum = L.seat[0]

      // Three flanged gallery-claw feet grounded on the mat
      for (let i = 0; i < 3; i++) {
        const a = PI / 6 + (i * PI * 2) / 3
        alienFoot(b, 0.22 * cos(a), 0, 0.22 * sin(a), {
          c: dark,
          sole: INK,
          trim: brass,
          kind: 'claw',
          ry: -a + PI / 2,
          s: 0.9,
        })
      }

      // One continuous ribbed drum body (y=0.06..0.86)
      loft(
        b,
        [
          {y: 0.06, rx: 0.18, rz: 0.16, c: dark},
          {y: 0.26, rx: 0.25, rz: 0.21, c: green},
          {y: 0.5, rx: 0.26, rz: 0.22, c: green},
          {y: 0.72, rx: 0.21, rz: 0.18, c: lime},
          {y: 0.85, rx: 0.14, rz: 0.13, c: dark},
        ],
        {n: 8},
      )
      // Six raised brass drum ribs wrapping from base to collar
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3 + PI / 6
        b.bar(
          [[0.18 * cos(a), 0.1, 0.16 * sin(a)], [0.265 * cos(a), 0.44, 0.225 * sin(a)], [0.16 * cos(a), 0.82, 0.14 * sin(a)]],
          0.016,
          {c: brass, n: 4, smooth: false},
        )
      }
      // Back brass ticket-winding key & collector plate (designed back!)
      b.box(0.18, 0.24, 0.06, 0, 0.5, 0.22, {c: plum})
      b.ring(0.065, 0.016, 0, 0.5, 0.28, {c: brass, n: 8, m: 3})

      // Sculpted wide lipped mouth right around ticket tongue slot ([0, 0.64, -0.2]!)
      mouth(b, 0, 0.64, -0.21, 0.22, 0.072, {kind: 'open', lip: lime, teeth: 2})

      // Twin organic ringed EYE STALKS growing straight out of the ribbed body shoulders,
      // arching outside the spinning drum and peering forward over its rim!
      for (const s of [-1, 1]) {
        b.bar([[s * 0.12, 0.8, 0], [s * 0.35, 0.88, 0], [s * 0.36, 1.12, 0]], 0.036, {c: brass, n: 5, smooth: false})
        stalkEye(
          b,
          [[s * 0.16, 0.78, 0.02], [s * 0.42, 0.94, 0.0], [s * 0.42, 1.2, -0.04], [s * 0.35, 1.28, -0.09]],
          0.064,
          {c: green, collar: lime, lid: lime, brow: dark, mood: 'happy', side: s},
        )
      }

      // Lower drum-handler arms holding crank ([0.36, 0.93, -0.12]) & rope ([-0.3, 0.7, -0.16])
      arm(b, [[0.24, 0.74, -0.05], [0.36, 0.85, -0.08], [0.36, 0.93, -0.1]], 0.032, green, {cuff: brass, rEnd: 0.025})
      hand(b, 0.36, 0.93, -0.11, {c: lime, side: 1, s: 0.8})
      arm(b, [[-0.24, 0.64, -0.06], [-0.32, 0.68, -0.12], [-0.3, 0.7, -0.14]], 0.032, green, {cuff: brass, rEnd: 0.025})
      hand(b, -0.3, 0.7, -0.15, {c: lime, side: -1, s: 0.8})
    },
    moveParts: [
      // Spinning ticket drum with crisp ticket paddles
      (b, L) => {
        disc(b, 0.24, 0.56, 0, 0, 0, L.seat[0], {rz: PI / 2, n: 10})
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4
          b.box(0.48, 0.055, 0.055, 0, 0.24 * cos(a), 0.24 * sin(a), {c: i % 2 ? L.pop : CREAM, rx: a})
        }
        for (const s of [-1, 1]) b.ring(0.24, 0.022, s * 0.28, 0, 0, {c: L.metal[0], ry: PI / 2, n: 10, m: 3})
      },
      // Ticket sticking out as a playful tongue
      (b, L) => {
        b.box(0.13, 0.014, 0.24, 0, 0, 0.08, {c: CREAM})
        b.box(0.08, 0.016, 0.035, 0, 0, -0.01, {c: L.pop})
      },
    ],
  },

  // 11. LISTEN — Chime bars: graceful ring-necked alien lyre creature!
  // Sculpted serene musical head sits right at y=0.67 (child eye height, clearing the hanging chime bars!),
  // and two magnificent long curved ribbed horns sweep overhead to hang the five colorful chime bars inside!
  listen: {
    body: (b, L) => {
      const dark = L.wall[0]
      const green = L.wall[1]
      const lime = L.wall[2]
      const brass = L.metal[0]
      const plum = L.seat[0]

      // Three splayed brass-hoofed gallery legs grounded on the mat
      for (let i = 0; i < 3; i++) {
        const a = PI / 2 + (i * PI * 2) / 3
        alienFoot(b, 0.23 * cos(a), 0, 0.21 * sin(a), {
          c: dark,
          sole: INK,
          trim: brass,
          kind: 'pad',
          ry: -a + PI / 2,
          s: 0.85,
        })
        b.bar([[0.2 * cos(a), 0.05, 0.19 * sin(a)], [0.1 * cos(a), 0.24, 0.09 * sin(a)]], 0.042, {
          c: green,
          n: 5,
          smooth: false,
        })
      }

      // Resonator belly + STACKED RINGED NECK rising up to the musical head (y=0.22..0.60)
      loft(
        b,
        [
          {y: 0.2, rx: 0.19, rz: 0.16, c: dark},
          {y: 0.36, rx: 0.21, rz: 0.18, c: green},
          {y: 0.48, rx: 0.13, rz: 0.12, c: green},
          {y: 0.6, rx: 0.1, rz: 0.1, c: lime},
        ],
        {n: 7},
      )
      // Prominent musical brass & lime NECK RINGS
      for (const [ry, rr, rc] of [
        [0.44, 0.15, brass],
        [0.5, 0.135, plum],
        [0.56, 0.125, brass],
      ]) {
        b.ring(rr, 0.018, 0, ry, 0, {c: rc, rx: PI / 2, n: 9, m: 3})
      }
      // Sculpted resonator soundboard plate on BACK (designed back!)
      b.chamfer(0.24, 0.28, 0.08, 0, 0.36, 0.17, {c: plum, r: 0.025})
      for (const y of [0.3, 0.36, 0.42]) b.box(0.16, 0.018, 0.02, 0, y, 0.215, {c: brass})

      // Sculpted serene alien head right at y=0.60..0.76 (well below 1.2 m, clearing chime bars above!)
      loft(
        b,
        [
          {y: 0.59, z: -0.01, rx: 0.115, rz: 0.11, c: green},
          {y: 0.68, z: -0.02, rx: 0.145, rz: 0.13, c: lime},
          {y: 0.76, z: 0.0, rx: 0.11, rz: 0.105, c: green},
        ],
        {n: 7},
      )
      // Flared musical ear-frills flanking the temples
      for (const s of [-1, 1]) {
        b.slab([[0, 0], [s * 0.12, 0.08], [s * 0.15, -0.02], [s * 0.06, -0.07]], 0.022, s * 0.12, 0.68, -0.01, {c: plum})
      }
      eyePair(b, 0.06, 0.69, -0.13, 0.042, {socket: INK, lid: green, brow: dark, mood: 'happy'})
      mouth(b, 0, 0.61, -0.13, 0.08, 0.02, {kind: 'o', lip: dark})

      // LONG CURVED LYRE HORNS sweeping wide from the temples around the 5 hanging chime bars!
      for (const s of [-1, 1]) {
        rod(
          b,
          [
            [s * 0.09, 0.73, 0.02],
            [s * 0.35, 0.86, 0.03],
            [s * 0.43, 1.14, 0.03],
            [s * 0.32, 1.4, 0.03],
            [s * 0.18, 1.54, 0.03],
          ],
          t => 0.048 - 0.022 * t,
          brass,
          6,
          {seg: 8},
        )
        // Decorative horn ridges & glowing musical tip bead
        for (const [hx, hy] of [[0.38, 0.96], [0.41, 1.2], [0.3, 1.42]]) {
          b.ring(0.042, 0.014, s * hx, hy, 0.03, {c: dark, rx: PI / 2, n: 7, m: 3})
        }
        b.ball(0.034, s * 0.17, 1.55, 0.03, {c: L.glow, gem: true, glow: true})
      }
      // Crossbar bridged cleanly between the horns holding the 5 hanging chime bars (y=1.32, z=0.02)
      b.bar([[-0.35, 1.32, 0.02], [0.35, 1.32, 0.02]], 0.02, {c: L.metal[1], n: 5, smooth: false})

      // Graceful arms holding rope ([0.36, 0.95, -0.12]) & lever ([-0.36, 0.68, -0.12])
      arm(b, [[0.18, 0.56, 0.0], [0.38, 0.78, -0.04], [0.36, 0.95, -0.1]], 0.028, green, {cuff: brass, rEnd: 0.022})
      hand(b, 0.36, 0.95, -0.11, {c: lime, side: 1, s: 0.78})
      arm(b, [[-0.18, 0.52, 0.0], [-0.36, 0.62, -0.06], [-0.36, 0.68, -0.1]], 0.028, green, {cuff: brass, rEnd: 0.022})
      hand(b, -0.36, 0.68, -0.11, {c: lime, side: -1, s: 0.78})

      b.box(0.5, 0.13, 0.08, 0, 0.45, -0.19, {c: dark})
    },
  },

  // 12. CANTEEN — Pie spinner: jolly aproned alien pastry-baker on wooden clogs with a glass cloche
  // dome for a hat (pies turn inside!), full brass hat-band & goggle eyes (y=1.12, below 1.2 m!),
  // apron bow & wooden spoon tucked on its back!
  canteen: {
    body: (b, L) => {
      const dark = L.wall[0]
      const terra = L.wall[1]
      const warm = L.wall[2]
      const teal = L.seat[0]
      const brass = L.metal[0]

      // Two sturdy baker clogs grounded cleanly on the mat
      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.16, 0, -0.02, {c: WOOD, sole: dark, kind: 'clog', side: s, ry: -s * 0.18, s: 0.98})
        b.bar([[s * 0.15, 0.08, 0.0], [s * 0.13, 0.26, 0.01]], 0.055, {c: terra, n: 6, smooth: false})
      }

      // Jolly rotund aproned baker body rising continuously into the wide scalloped platter-collar (y=0.22..0.91)
      loft(
        b,
        [
          {y: 0.22, rx: 0.22, rz: 0.18, c: terra},
          {y: 0.46, rx: 0.26, rz: 0.22, c: CREAM}, // crisp baker's apron!
          {y: 0.7, rx: 0.22, rz: 0.19, c: CREAM},
          {y: 0.84, rx: 0.34, rz: 0.29, c: terra}, // broad shoulders / pie-platter collar
          {y: 0.91, rx: 0.36, rz: 0.31, c: warm},
        ],
        {n: 9},
      )
      // Teal apron waist-sash + neat tied apron bow & tucked wooden spoon on the BACK (designed back!)
      b.ring(0.255, 0.022, 0, 0.56, 0, {c: teal, rx: PI / 2, n: 9, m: 3})
      for (const s of [-1, 1]) {
        b.slab([[0, 0], [s * 0.12, 0.07], [s * 0.14, -0.05], [s * 0.03, -0.04]], 0.028, 0, 0.56, 0.24, {c: teal})
      }
      b.bar([[0.08, 0.46, 0.23], [0.16, 0.74, 0.24]], 0.016, {c: WOOD, n: 4, smooth: false})
      b.ball(0.042, 0.17, 0.76, 0.24, {c: WOOD, detail: 0, s: [1.1, 1.3, 0.5]})

      // Scalloped pastry-ruffle collar pearls around the platter rim
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        b.ball(0.05, 0.34 * cos(a), 0.86, 0.28 * sin(a), {c: i % 2 ? CREAM : teal, detail: 0, s: [1, 0.75, 1]})
      }
      // Rosy mouth recess right at [0, 0.89, -0.26] where the pink licking tongue pops out!
      b.box(0.22, 0.065, 0.06, 0, 0.88, -0.27, {c: INK})

      // Transparent glass cloche hat/head where the pies spin inside (y=0.92..1.52)
      b.cyl(0.31, 0.34, 0, 1.09, 0.02, {c: '#dff4ff', glass: true, n: 12})
      b.lathe([[0.31, 0], [0.26, 0.13], [0.15, 0.21], [0.001, 0.24]], 0, 1.26, 0.02, {c: '#dff4ff', glass: true, n: 12})
      b.ring(0.31, 0.018, 0, 0.92, 0.02, {c: brass, rx: PI / 2, n: 12, m: 3})
      // Full sculpted brass hat-band wrapping all around the cloche holding the baker's goggle-eyes at y=1.12!
      b.ring(0.318, 0.016, 0, 1.12, 0.02, {c: brass, rx: PI / 2, n: 12, m: 3})
      eyePair(b, 0.125, 1.12, -0.295, 0.058, {
        socket: dark,
        lid: warm,
        brow: dark,
        mood: 'happy',
        glasses: brass,
      })
      // Sculpted baker's brass cloche finial knob on top
      b.ball(0.072, 0, 1.51, 0.02, {c: brass, detail: 0})

      // Baker arms in rolled sleeves with oven-mitt hands holding crank & lever
      arm(b, [[0.24, 0.78, -0.02], [0.37, 0.86, -0.06], [0.34, 0.93, -0.09]], 0.036, terra, {cuff: CREAM, rEnd: 0.028})
      hand(b, 0.34, 0.93, -0.1, {c: teal, side: 1, s: 0.9})
      arm(b, [[-0.24, 0.68, -0.02], [-0.36, 0.68, -0.08], [-0.34, 0.68, -0.1]], 0.036, terra, {cuff: CREAM, rEnd: 0.028})
      hand(b, -0.34, 0.68, -0.11, {c: teal, side: -1, s: 0.9})
    },
    moveParts: [
      // Spinning assortment of 5 colorful pies inside the baker's glass hat
      (b, L) => {
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 2 + 0.4
          const x = 0.155 * cos(a), z = 0.155 * sin(a)
          lathe(b, [[0.08, 0], [0.115, 0.068], [0.001, 0.11]], '#d9a066', x, 0, z, {n: 8})
          b.ball(0.034, x, 0.12, z, {c: ['#c22a5c', '#6fd6c4', '#9b7ede', '#8ccf5c'][i], detail: 0})
        }
        lathe(b, [[0.075, 0], [0.09, 0.07], [0.001, 0.13]], '#d9a066', 0, 0.11, 0, {n: 8})
      },
      // Playful pink baker tongue popping out at y=0.90
      (b, L) => {
        b.chamfer(0.18, 0.04, 0.19, 0, 0, -0.04, {c: '#ff6f91', r: 0.015})
        b.chamfer(0.18, 0.13, 0.04, 0, -0.065, -0.135, {c: '#ff6f91', r: 0.015})
        b.box(0.016, 0.02, 0.17, 0, 0.022, -0.04, {c: '#c22a5c'})
      },
    ],
  },

  // 13. DINING — Spice mill: wood-turned pepper-mill creature on tripod claw feet with a real
  // helical twisting neck, lush moustache of market leaves, and a curved back waist-shelf of spice jars!
  dining: {
    body: (b, L) => {
      const woodDk = shaded(WOOD, 0.28)
      const woodLt = sunlit(WOOD, 0.16)
      const brass = L.metal[0]
      const leafDk = L.leaf[0]
      const leafLt = L.leaf[1]

      // Three sturdy turned-wood tripod claw feet
      for (let i = 0; i < 3; i++) {
        const a = PI / 6 + (i * PI * 2) / 3
        alienFoot(b, 0.23 * cos(a), 0, 0.23 * sin(a), {
          c: woodDk,
          sole: INK,
          trim: brass,
          kind: 'claw',
          ry: -a + PI / 2,
          s: 0.88,
        })
      }

      // Faceted wood-turned spice-mill body WITH HELICAL TWISTING NECK (twist increases ring-by-ring!)
      loft(
        b,
        [
          {y: 0.06, rx: 0.23, rz: 0.21, c: woodDk, twist: 0},
          {y: 0.28, rx: 0.29, rz: 0.26, c: WOOD, twist: 0.12},
          {y: 0.52, rx: 0.26, rz: 0.24, c: WOOD, twist: 0.24},
          {y: 0.68, rx: 0.145, rz: 0.14, c: woodDk, twist: 0.55}, // twisting neck start!
          {y: 0.78, rx: 0.135, rz: 0.13, c: woodLt, twist: 0.92}, // mid twist!
          {y: 0.88, rx: 0.17, rz: 0.16, c: WOOD, twist: 1.25}, // neck meets head!
          {y: 1.04, rx: 0.24, rz: 0.22, c: WOOD, twist: 1.25},
          {y: 1.18, rx: 0.21, rz: 0.19, c: woodLt, twist: 1.25},
          {y: 1.23, rx: 0.11, rz: 0.11, c: brass, twist: 1.25},
        ],
        {n: 8},
      )
      // Brass mill bands around base, twisting neck, and crown
      for (const [rr, yy] of [[0.29, 0.28], [0.148, 0.68], [0.148, 0.84], [0.245, 1.05]]) {
        b.ring(rr, 0.02, 0, yy, 0, {c: brass, rx: PI / 2, n: 10, m: 3})
      }

      // Curved wooden WAIST SHELF wrapping symmetrically around the BACK (+z!) holding 5 corked spice jars!
      const shelfPts = []
      for (let i = 0; i <= 6; i++) {
        const a = PI * (0.04 + (i * 0.92) / 6)
        shelfPts.push([0.32 * cos(a), 0.54, 0.3 * sin(a)])
      }
      b.bar(shelfPts, 0.036, {c: woodDk, n: 5, smooth: false})
      const jarCols = ['#ff8f6b', '#8ccf5c', '#ffd166', '#c22a5c', '#56d6b4']
      for (let i = 0; i < 5; i++) {
        const a = PI * (0.14 + i * 0.18)
        const jx = 0.32 * cos(a), jz = 0.3 * sin(a)
        disc(b, 0.036, 0.1, jx, 0.61, jz, jarCols[i], {n: 6})
        disc(b, 0.022, 0.03, jx, 0.675, jz, CREAM, {n: 6}) // jar cork
      }

      // Expressive face (y=0.90..1.10, below 1.2 m!) with berry nose & LUSH MOUSTACHE OF LEAVES!
      eyePair(b, 0.09, 1.08, -0.215, 0.056, {socket: INK, lid: woodLt, brow: woodDk, mood: 'proud'})
      b.ball(0.055, 0, 0.98, -0.22, {c: L.seat[0], detail: 0})
      // Sculpted twin-leaf herbal moustache sweeping boldly across cheeks!
      for (const s of [-1, 1]) {
        b.slab(
          [[0, 0.02], [s * 0.12, 0.05], [s * 0.22, -0.02], [s * 0.14, -0.06], [0, -0.02]],
          0.032,
          s * 0.02,
          0.91,
          -0.21,
          {c: leafLt, ry: -s * 0.25},
        )
        b.slab(
          [[0, 0], [s * 0.1, -0.03], [s * 0.18, -0.09], [s * 0.08, -0.08]],
          0.024,
          s * 0.02,
          0.89,
          -0.2,
          {c: leafDk, ry: -s * 0.25},
        )
      }
      mouth(b, 0, 0.85, -0.18, 0.09, 0.022, {kind: 'smile', lip: woodDk})

      // Turned-wood arms reaching to crank ([0.34, 0.93, -0.16]) & lever ([-0.33, 0.68, -0.17])
      arm(b, [[0.18, 0.82, -0.02], [0.34, 0.88, -0.09], [0.34, 0.93, -0.14]], 0.034, WOOD, {cuff: brass, rEnd: 0.026})
      hand(b, 0.34, 0.93, -0.15, {c: woodLt, side: 1, s: 0.82})
      arm(b, [[-0.22, 0.64, -0.04], [-0.34, 0.66, -0.1], [-0.33, 0.68, -0.15]], 0.034, WOOD, {cuff: brass, rEnd: 0.026})
      hand(b, -0.33, 0.68, -0.16, {c: woodLt, side: -1, s: 0.82})
    },
  },

  // 14. GAME — Dice tumbler: cup-headed Midway joker on curly-toed jester shoes,
  // bulging dice-rattling cheeks, REAL open mouth with blocky white teeth & tongue (y=0.92!),
  // folded jester-flap ears with brass bells!
  game: {
    body: (b, L) => {
      const dark = L.wall[0]
      const plum = L.wall[1]
      const mag = L.wall[2]
      const brass = L.metal[0]
      const pop = L.pop

      // Curly-toed jester-boot feet & springy legs
      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.17, 0, -0.03, {c: plum, sole: dark, trim: '#ffd166', kind: 'curl', side: s, ry: -s * 0.24, s: 0.96})
        b.bar([[s * 0.16, 0.09, 0.0], [s * 0.12, 0.36, 0.02], [s * 0.1, 0.56, 0.0]], 0.046, {
          c: s > 0 ? mag : plum,
          n: 6,
          smooth: false,
        })
      }

      // Ruffled jester waist collar (y=0.52..0.68)
      loft(
        b,
        [
          {y: 0.48, rx: 0.17, rz: 0.14, c: dark},
          {y: 0.6, rx: 0.23, rz: 0.19, c: pop}, // bright ruffled collar
          {y: 0.67, rx: 0.19, rz: 0.16, c: dark},
        ],
        {n: 8},
      )

      // Flared carnival cup-head (y=0.67..1.30) with bold vertical stripes
      loft(
        b,
        [
          {y: 0.67, rx: 0.21, rz: 0.19, c: plum},
          {y: 0.96, rx: 0.29, rz: 0.26, c: mag},
          {y: 1.28, rx: 0.33, rz: 0.29, c: mag},
        ],
        {n: 10},
      )
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        b.bar(
          [[0.22 * cos(a), 0.7, 0.2 * sin(a)], [0.335 * cos(a), 1.28, 0.295 * sin(a)]],
          0.02,
          {c: i % 2 ? CREAM : pop, n: 4, smooth: false},
        )
      }
      b.ring(0.32, 0.028, 0, 1.29, 0, {c: brass, rx: PI / 2, n: 12, m: 3})

      // Bulging square-ish DICE-RATTLING CHEEKS on both sides!
      for (const s of [-1, 1]) {
        b.chamfer(0.14, 0.15, 0.15, s * 0.27, 0.94, -0.1, {c: sunlit(mag, 0.12), r: 0.028, rz: s * 0.18})
      }

      // REAL OPEN LAUGHING MOUTH with chunky top & bottom teeth + pink tongue (y=0.92, below 1.2 m!)
      mouth(b, 0, 0.92, -0.265, 0.24, 0.135, {kind: 'open', lip: CREAM, teeth: 4, tongue: '#ff6f91'})

      // Mischievous slanted joker eyes (y=1.14, below 1.2 m!)
      eyePair(b, 0.115, 1.14, -0.29, 0.062, {socket: INK, lid: plum, brow: dark, iris: pop, mood: 'curious'})

      // Two expressive FOLDED JESTER-FLAP EARS on the sides with brass bells (clear of top die!)
      for (const s of [-1, 1]) {
        b.slab(
          [[0, 0.04], [s * 0.16, 0.14], [s * 0.22, -0.02], [s * 0.14, -0.16], [s * 0.04, -0.06]],
          0.04,
          s * 0.31,
          1.18,
          0.02,
          {c: s > 0 ? pop : CREAM, ry: -s * 0.22},
        )
        b.ball(0.036, s * 0.46, 1.03, 0.06, {c: '#ffd166', detail: 0})
      }

      // Back jester tail & diamond back-patch (designed back!)
      b.slab([[0, 0.12], [0.12, 0], [0, -0.12], [-0.12, 0]], 0.03, 0, 0.96, 0.27, {c: CREAM})
      b.slab([[0, 0.07], [0.07, 0], [0, -0.07], [-0.07, 0]], 0.034, 0, 0.96, 0.275, {c: pop})
      b.bar([[0, 0.56, 0.16], [0, 0.42, 0.3], [0.1, 0.32, 0.28]], 0.022, {c: plum, n: 4, smooth: false})
      b.ball(0.032, 0.11, 0.31, 0.28, {c: '#ffd166', gem: true})

      // Ruffled arms reaching to lever ([0.36, 0.93, -0.14]) & waving paw ([-0.33, 0.68, -0.14])
      arm(b, [[0.24, 0.84, -0.02], [0.38, 0.88, -0.08], [0.36, 0.93, -0.12]], 0.032, plum, {cuff: CREAM, rEnd: 0.025})
      hand(b, 0.36, 0.93, -0.13, {c: pop, side: 1, s: 0.82})
      arm(b, [[-0.22, 0.64, -0.02], [-0.35, 0.66, -0.08], [-0.33, 0.68, -0.12]], 0.032, plum, {cuff: CREAM, rEnd: 0.025})
      hand(b, -0.33, 0.68, -0.13, {c: pop, side: -1, s: 0.82})
    },
    moveParts: [
      // Giant tumbling carnival die (slightly crisp low-poly pips)
      (b, L) => {
        b.chamfer(0.24, 0.24, 0.24, 0, 0, 0, {c: CREAM, r: 0.045})
        for (const [x, y] of [[-0.06, 0.06], [0.06, -0.06], [0, 0]]) b.ball(0.026, x, y, -0.124, {c: INK, gem: true})
        for (const x of [-0.06, 0.06]) b.ball(0.026, x, 0.124, 0, {c: L.pop, gem: true})
        b.ball(0.034, 0.124, 0, 0, {c: L.pop, gem: true})
      },
    ],
  },
}
