// Finished low-poly alien creatures — Batch 1 (cycle, ink, canyon, vault, opal, nook, skyway)
// and re-exported registry for all 21 try-it creatures.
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
  mouth,
  hand,
  alienFoot,
  star,
  arm,
} from './try-it-parts.mjs'
import {CREATURES_B} from './try-it-creatures-b.mjs'
import {CREATURES_C} from './try-it-creatures-c.mjs'

const BATCH_1 = {
  // 1. CYCLE — Pedal bell: one-wheeled alien cyclist sitting inside the frame and pedaling,
  // face framed cleanly at the front hub (below 1.2 m), brass bell perched on its crested head-stalk.
  cycle: {
    body: (b, L) => {
      const dark = shaded(L.wall[0], 0.15)
      const shell = L.wall[1]
      const teal = '#2f8574'
      const tealLt = sunlit(teal, 0.22)
      const tealDk = shaded(teal, 0.28)

      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.34, 0, -0.04, {c: L.metal[1], sole: INK, trim: L.metal[0], kind: 'shoe', side: s})
        b.bar([[s * 0.34, 0.08, -0.04], [s * 0.25, 0.56, 0.06], [s * 0.12, 1.04, 0.09]], 0.042, {
          c: shell,
          n: 5,
          smooth: false,
        })
        b.bar([[s * 0.32, 0.09, 0.02], [s * 0.16, 0.54, 0.16]], 0.025, {c: L.metal[1], n: 5, smooth: false})
      }
      b.chamfer(0.56, 0.14, 0.11, 0, 0.42, -0.09, {c: dark, r: 0.03})
      b.chamfer(0.28, 0.07, 0.22, 0, 0.55, 0.13, {c: L.seat[1], r: 0.02})
      b.bar([[0, 0.44, 0.06], [0, 0.55, 0.13]], 0.03, {c: L.metal[1], n: 5, smooth: false})

      // Seated alien cyclist torso with broader shoulders & tailored waist
      loft(
        b,
        [
          {y: 0.56, z: 0.14, rx: 0.16, rz: 0.11, c: tealDk},
          {y: 0.74, z: 0.15, rx: 0.19, rz: 0.125, c: teal},
          {y: 0.92, z: 0.14, rx: 0.2, rz: 0.12, c: teal},
          {y: 1.06, z: 0.11, rx: 0.13, rz: 0.095, c: tealLt},
          {y: 1.18, z: 0.11, rx: 0.09, rz: 0.08, c: tealLt},
        ],
        {n: 7},
      )
      // Back cycling pack & twin tailpipe vents (designed back!)
      b.chamfer(0.24, 0.28, 0.1, 0, 0.82, 0.24, {c: L.seat[0], r: 0.028, top: [0.85, 0.85]})
      for (const s of [-1, 1]) {
        disc(b, 0.038, 0.06, s * 0.065, 0.74, 0.29, L.metal[0], {rx: PI / 2, n: 7})
        disc(b, 0.022, 0.02, s * 0.065, 0.74, 0.32, INK, {rx: PI / 2, n: 6})
      }

      // Bent pedaling legs reaching forward-down to crank pedals
      for (const s of [-1, 1]) {
        const kneeY = s > 0 ? 0.64 : 0.52
        const pedalY = s > 0 ? 0.44 : 0.34
        arm(b, [[s * 0.14, 0.62, 0.12], [s * 0.23, kneeY, 0.0], [s * 0.2, pedalY, -0.02]], 0.036, teal, {
          cuff: L.pop,
          rEnd: 0.03,
        })
        b.box(0.08, 0.055, 0.12, s * 0.2, pedalY - 0.02, -0.04, {c: L.seat[0]})
        b.bar([[s * 0.12, pedalY - 0.02, -0.02], [s * 0.25, pedalY - 0.02, -0.02]], 0.014, {c: L.metal[0], n: 4, smooth: false})
      }

      // Stationary axle-neck & front sculpted helmeted alien face at y=1.06 (below 1.2 m!)
      b.bar([[0, 1.06, 0.11], [0, 1.06, -0.08]], 0.052, {c: tealDk, n: 6, smooth: false})
      loft(
        b,
        [
          {y: 0.94, z: -0.1, rx: 0.115, rz: 0.085, c: tealDk},
          {y: 1.04, z: -0.11, rx: 0.155, rz: 0.105, c: tealLt},
          {y: 1.15, z: -0.1, rx: 0.14, rz: 0.095, c: L.seat[0]},
          {y: 1.21, z: -0.09, rx: 0.08, rz: 0.06, c: L.seat[0]},
        ],
        {n: 7},
      )
      b.box(0.24, 0.032, 0.09, 0, 1.14, -0.17, {c: L.seat[1]})
      for (const s of [-1, 1]) {
        b.slab([[0, -0.03], [s * 0.09, 0.05], [s * 0.07, -0.05]], 0.024, s * 0.125, 1.07, -0.08, {c: L.pop})
      }
      eyePair(b, 0.065, 1.07, -0.175, 0.048, {
        socket: INK,
        lid: teal,
        brow: L.seat[1],
        mood: 'happy',
        glasses: L.metal[0],
      })
      mouth(b, 0, 0.98, -0.19, 0.11, 0.028, {kind: 'grin', lip: tealDk, teeth: 3})

      // Bell-tower crest rising behind wheel up to bell pivot (y=1.49, z=0.08)
      b.bar([[0, 1.16, 0.11], [0, 1.44, 0.08]], 0.034, {c: L.metal[0], n: 6, smooth: false})
      b.ring(0.055, 0.016, 0, 1.38, 0.09, {c: L.seat[0], rx: PI / 2, n: 8, m: 3})

      // Naturally curved arms reaching to crank (0.4, 0.93, -0.1) & rope (-0.36, 0.72, -0.1)
      arm(b, [[0.17, 0.9, 0.12], [0.32, 0.85, 0.03], [0.4, 0.93, -0.06]], 0.036, teal, {cuff: L.seat[0], rEnd: 0.028})
      hand(b, 0.4, 0.93, -0.07, {c: tealLt, side: 1, s: 0.85})
      arm(b, [[-0.17, 0.84, 0.12], [-0.32, 0.77, 0.02], [-0.36, 0.72, -0.06]], 0.036, teal, {cuff: L.seat[0], rEnd: 0.028})
      hand(b, -0.36, 0.72, -0.07, {c: tealLt, side: -1, s: 0.85})
    },
    moveParts: [
      (b, L) => {
        b.ring(0.32, 0.042, 0, 0, 0.01, {c: INK, n: 12, m: 4})
        b.ring(0.275, 0.016, 0, 0, 0.01, {c: L.pop, n: 12, m: 3})
        b.ring(0.155, 0.018, 0, 0, 0.01, {c: L.metal[0], n: 10, m: 3})
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4
          b.bar([[0.15 * cos(a), 0.15 * sin(a), 0.01], [0.275 * cos(a), 0.275 * sin(a), 0.01]], 0.011, {
            c: CREAM,
            n: 4,
            smooth: false,
          })
          b.ball(0.026, 0.32 * cos(a), 0.32 * sin(a), -0.028, {c: L.glow, gem: true, glow: true})
        }
      },
      (b, L) => {
        lathe(b, [[0.12, -0.07], [0.095, -0.02], [0.075, 0.05], [0.001, 0.09]], '#ffd166', 0, 0, 0, {n: 9})
        b.ball(0.032, 0, -0.085, 0, {c: INK, detail: 0})
      },
    ],
  },

  // 2. INK — Little press: squat paper-lane press beast on four iron claw feet, wide lip-like platen,
  // crisp high-contrast hooded eyes flanking the stamping platen, roller arms with ink-dipped fingers.
  ink: {
    body: (b, L) => {
      const indigo = L.wall[1]
      const dark = L.wall[0]
      const paper = L.wall[2]
      const verm = L.metal[0]

      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          alienFoot(b, sx * 0.24, 0, sz * 0.15, {
            c: dark,
            sole: INK,
            trim: verm,
            kind: 'claw',
            side: sx,
            ry: sz > 0 ? PI : 0,
            s: 0.9,
          })
          b.bar([[sx * 0.23, 0.06, sz * 0.14], [sx * 0.21, 0.2, sz * 0.1]], 0.042, {c: dark, n: 5, smooth: false})
        }
      }

      // Squat pleated press belly
      b.chamfer(0.54, 0.52, 0.34, 0, 0.44, 0.02, {c: dark, r: 0.035})
      for (let i = 0; i < 7; i++) {
        const x = -0.21 + i * 0.07
        b.box(0.05, 0.48, 0.38 - (i % 2) * 0.05, x, 0.44, 0.02, {c: i % 2 ? paper : indigo})
      }
      // Back inkwell reservoir & paper-scroll spool
      disc(b, 0.14, 0.46, 0, 0.46, 0.22, L.seat[1], {rz: PI / 2, n: 8})
      disc(b, 0.105, 0.5, 0, 0.46, 0.22, paper, {rz: PI / 2, n: 8})
      b.box(0.24, 0.22, 0.12, 0, 0.24, 0.22, {c: INK})
      b.ring(0.065, 0.016, 0, 0.27, 0.28, {c: verm, n: 8, m: 3})

      // Wide projecting lip-like lower platen bed (y=0.74) with printed star
      b.chamfer(0.68, 0.1, 0.42, 0, 0.74, -0.03, {c: verm, r: 0.028})
      b.box(0.62, 0.035, 0.36, 0, 0.695, -0.05, {c: shaded(verm, 0.35)})
      b.box(0.36, 0.014, 0.25, 0, 0.795, -0.06, {c: WHITE})
      star(b, 5, 0.072, 0, 0.806, -0.06, L.pop, {rx: PI / 2, ry: 0.18})

      // Sturdy arched press-cheek pillars framing the moving stamp platen
      for (const s of [-1, 1]) {
        loft(
          b,
          [
            {x: s * 0.3, y: 0.76, z: 0.06, rx: 0.07, rz: 0.08, c: dark},
            {x: s * 0.32, y: 1.06, z: 0.04, rx: 0.082, rz: 0.09, c: indigo},
            {x: s * 0.29, y: 1.32, z: 0.08, rx: 0.065, rz: 0.075, c: indigo},
          ],
          {n: 6},
        )
        b.ring(0.065, 0.024, s * 0.33, 1.38, 0.08, {c: verm, n: 8, m: 3, arc: PI * 1.5})
      }
      b.bar([[-0.29, 1.32, 0.09], [0, 1.4, 0.15], [0.29, 1.32, 0.09]], 0.052, {c: dark, n: 5, smooth: false})
      b.box(0.54, 0.24, 0.09, 0, 1.05, 0.17, {c: indigo})

      // High-contrast dark-hooded eyes at x=±0.32, y=1.10 (clear of moving platen |x|<=0.19!)
      for (const s of [-1, 1]) {
        socketEye(b, s * 0.32, 1.1, -0.055, 0.062, {
          side: s,
          socket: INK,
          lid: dark,
          brow: verm,
          mood: 'curious',
          ry: s * 0.16,
        })
      }

      // Two sturdy roller-arms with ink-rollers and INK-DIPPED FINGERS holding both levers
      for (const [s, gy] of [[1, 0.93], [-1, 0.68]]) {
        arm(
          b,
          [[s * 0.28, gy + 0.04, 0.02], [s * 0.38, gy + 0.03, -0.08], [s * 0.34, gy, -0.14]],
          0.042,
          indigo,
          {cuff: L.seat[0], rEnd: 0.032},
        )
        disc(b, 0.038, 0.075, s * 0.37, gy + 0.02, -0.07, INK, {rz: PI / 2, n: 7})
        hand(b, s * 0.34, gy, -0.15, {c: paper, side: s, kind: 'inky', s: 0.95})
      }
    },
    moveParts: [
      // Narrower crisp upper-lip stamp platen (width 0.38 -> |x|<=0.19) leaving clean gap beside eyes!
      (b, L) => {
        b.chamfer(0.38, 0.2, 0.25, 0, 0.03, 0, {c: L.seat[0], r: 0.045})
        b.box(0.4, 0.055, 0.27, 0, -0.05, -0.01, {c: L.metal[0]})
        b.box(0.34, 0.06, 0.22, 0, -0.105, 0, {c: INK})
        for (let i = 0; i < 5; i++) {
          b.box(0.064, 0.16, 0.024, -0.14 + i * 0.07, 0.21, 0.01, {
            c: i % 2 ? WHITE : L.pop,
            rz: (i - 2) * -0.16,
          })
        }
        star(b, 5, 0.052, 0, 0.05, -0.135, L.pop)
      },
    ],
  },

  // 3. CANYON — Crawler ramp: long faceted alien rock-lizard whose armored back IS the ramp,
  // lively splayed quadruped knees, bold forward-jutting shovel-head grin (below 1.2 m!), coiled tail at foot.
  canyon: {
    body: (b, L) => {
      const rockDk = L.wall[0]
      const rock = L.wall[1]
      const rockLt = L.wall[2]
      const belly = L.seat[1]

      const legs = [
        [-0.36, 0.94, -0.1, -1],
        [-0.34, 0.94, 0.14, -1],
        [0.32, 0.62, -0.1, 1],
        [0.32, 0.62, 0.14, 1],
      ]
      for (const [lx, lh, lz, sx] of legs) {
        alienFoot(b, lx, 0, lz, {c: rockDk, sole: INK, trim: rockLt, kind: 'claw', side: sx, ry: lz > 0 ? PI : 0, s: 0.92})
        // Slightly bent alien quadruped knee for lively stance
        loft(
          b,
          [
            {x: lx, y: 0.06, z: lz, rx: 0.075, rz: 0.07, c: rockDk},
            {x: lx + sx * 0.045, y: lh * 0.5, z: lz * 1.05, rx: 0.095, rz: 0.085, c: rock},
            {x: lx * 0.92, y: lh, z: lz * 0.65, rx: 0.085, rz: 0.075, c: rockLt},
          ],
          {n: 6},
        )
      }

      // Continuous sloped rock-lizard torso whose back IS the ramp
      b.slab([[-0.4, 0.99], [0.38, 0.63], [0.38, 0.46], [-0.4, 0.72]], 0.28, 0, 0, 0.02, {c: rock})
      b.slab([[-0.36, 0.74], [0.36, 0.48], [0.34, 0.41], [-0.36, 0.62]], 0.22, 0, 0, 0.02, {c: belly})
      b.slab([[-0.38, 1.02], [0.38, 0.65], [0.38, 0.59], [-0.38, 0.95]], 0.25, 0, 0, -0.04, {c: WOOD})
      for (let i = 0; i < 6; i++) {
        const bx = -0.27 + i * 0.108, by = 0.995 - i * 0.054
        b.box(0.052, 0.034, 0.16, bx, by, -0.04, {c: L.seat[0], rz: -0.46})
        b.box(0.076, 0.08, 0.068, bx, by + 0.01, 0.16, {c: i % 2 ? rockLt : rockDk, rz: -0.46})
      }

      // Bold forward-jutting faceted alien shovel-head at top-left (y=1.02..1.25, below 1.2 m!)
      loft(
        b,
        [
          {x: -0.41, y: 0.96, z: -0.06, rx: 0.13, rz: 0.15, c: rockDk},
          {x: -0.43, y: 1.08, z: -0.11, rx: 0.16, rz: 0.175, c: rock},
          {x: -0.42, y: 1.21, z: -0.07, rx: 0.145, rz: 0.145, c: rockLt},
          {x: -0.39, y: 1.28, z: -0.04, rx: 0.085, rz: 0.085, c: rockLt},
        ],
        {n: 7},
      )
      b.box(0.27, 0.048, 0.12, -0.43, 1.22, -0.18, {c: rockDk})
      for (const dx of [-0.08, 0.06])
        b.cyl(0.032, 0.11, -0.41 + dx, 1.31, 0.02, {c: L.metal[0], r2: 0.008, n: 5, rx: -0.3})
      for (const s of [-1, 1]) {
        socketEye(b, -0.43 + s * 0.072, 1.15, -0.255, 0.054, {
          side: s,
          socket: INK,
          lid: rockLt,
          brow: rockDk,
          iris: L.pop,
          mood: 'happy',
        })
      }
      mouth(b, -0.43, 1.03, -0.265, 0.17, 0.044, {kind: 'grin', lip: rockDk, teeth: 4})

      // Racing pennant spire
      b.bar([[-0.36, 1.25, 0.04], [-0.36, 1.52, 0.04]], 0.015, {c: L.metal[0], n: 4, smooth: false})
      b.slab([[0, 0.08], [0.22, 0], [0, -0.08]], 0.014, -0.35, 1.44, 0.04, {c: L.pop})

      // Coiled segmented rock-tail at the right foot
      rod(
        b,
        [[0.35, 0.56, 0.02], [0.49, 0.52, 0.08], [0.55, 0.62, 0.04], [0.5, 0.74, -0.04]],
        t => 0.085 - 0.045 * t,
        rock,
        5,
        {seg: 6},
      )
      b.ball(0.06, 0.5, 0.76, -0.05, {c: L.pop, gem: true})

      // Articulated rock-arms holding both grips
      arm(b, [[0.34, 0.64, -0.04], [0.42, 0.82, -0.1], [0.34, 0.93, -0.13]], 0.038, rockLt, {cuff: L.metal[1], rEnd: 0.028})
      hand(b, 0.34, 0.93, -0.14, {c: rock, side: 1, kind: 'claw', s: 0.85})
      arm(b, [[-0.36, 0.72, -0.08], [-0.4, 0.7, -0.14], [-0.34, 0.68, -0.14]], 0.038, rockLt, {cuff: L.metal[1], rEnd: 0.028})
      hand(b, -0.34, 0.68, -0.14, {c: rock, side: -1, kind: 'claw', s: 0.85})

      b.box(0.5, 0.14, 0.08, 0, 0.45, -0.19, {c: rockDk})
    },
    moveParts: [
      (b, L) => {
        b.chamfer(0.24, 0.095, 0.17, 0, 0, 0, {c: L.pop, r: 0.028})
        b.chamfer(0.14, 0.085, 0.13, -0.02, 0.08, 0, {c: CREAM, r: 0.024, top: [0.8, 0.85]})
        socketEye(b, 0.04, 0.09, -0.065, 0.034, {socket: INK, lid: L.seat[0], brow: INK, mood: 'happy'})
        for (const x of [-0.085, 0.085]) {
          for (const z of [-0.1, 0.1]) {
            disc(b, 0.055, 0.042, x, -0.055, z, INK, {rx: PI / 2, n: 7})
            disc(b, 0.026, 0.048, x, -0.055, z, L.metal[0], {rx: PI / 2, n: 5})
          }
        }
      },
    ],
  },

  // 4. VAULT — Show turntable: proud alien collector beetle holding showcase turntable & vitrine arch,
  // dark-hooded emerald brow framing its golden monocle eye (high contrast in gray & color!).
  vault: {
    body: (b, L) => {
      const dark = L.wall[0]
      const green = L.wall[1]
      const lime = L.wall[2]
      const brass = L.metal[0]
      const plum = L.seat[0]

      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          alienFoot(b, sx * 0.34, 0, sz * 0.21, {
            c: dark,
            sole: INK,
            trim: brass,
            kind: 'claw',
            side: sx,
            ry: sz > 0 ? PI : 0,
            s: 0.85,
          })
          b.bar(
            [[sx * 0.24, 0.34, sz * 0.14], [sx * 0.38, 0.24, sz * 0.22], [sx * 0.34, 0.06, sz * 0.21]],
            t => 0.042 - 0.01 * t,
            {c: green, n: 5, smooth: false},
          )
          b.ball(0.044, sx * 0.38, 0.24, sz * 0.22, {c: brass, gem: true})
        }
      }

      // Faceted hexagonal collector-beetle thorax pedestal
      loft(
        b,
        [
          {y: 0.18, z: 0.02, rx: 0.22, rz: 0.2, c: dark},
          {y: 0.42, z: 0.02, rx: 0.31, rz: 0.27, c: green},
          {y: 0.68, z: 0.01, rx: 0.33, rz: 0.28, c: green},
          {y: 0.84, z: 0.0, rx: 0.37, rz: 0.32, c: lime},
          {y: 0.9, z: 0.0, rx: 0.38, rz: 0.33, c: brass},
        ],
        {n: 8},
      )
      b.ring(0.36, 0.02, 0, 0.86, 0, {c: brass, rx: PI / 2, n: 10, m: 3})
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        b.ball(0.03, 0.35 * cos(a), 0.78, 0.3 * sin(a), {c: brass, gem: true})
      }

      // Split sculpted wing-cases (elytra) folded cleanly down the BACK
      for (const s of [-1, 1]) {
        b.box(0.21, 0.5, 0.1, s * 0.13, 0.54, 0.29, {c: dark, rz: -s * 0.08})
        b.box(0.13, 0.38, 0.04, s * 0.13, 0.54, 0.35, {c: lime, rz: -s * 0.08})
      }
      b.box(0.032, 0.52, 0.04, 0, 0.54, 0.35, {c: brass})

      // Proud beetle head with dark-emerald brow visor so white eyes & gold monocle pop in grayscale!
      loft(
        b,
        [
          {y: 0.62, z: -0.26, rx: 0.14, rz: 0.1, c: dark},
          {y: 0.74, z: -0.32, rx: 0.175, rz: 0.125, c: green},
          {y: 0.85, z: -0.3, rx: 0.15, rz: 0.11, c: dark},
        ],
        {n: 7},
      )
      b.box(0.3, 0.038, 0.1, 0, 0.84, -0.38, {c: dark})
      b.cyl(0.032, 0.09, 0, 0.89, -0.37, {c: brass, r2: 0.008, rx: 0.65, n: 5})
      for (const s of [-1, 1]) {
        b.bar([[s * 0.11, 0.66, -0.34], [s * 0.15, 0.64, -0.43], [s * 0.07, 0.65, -0.46]], 0.02, {
          c: brass,
          n: 4,
          smooth: false,
        })
      }
      socketEye(b, -0.078, 0.77, -0.415, 0.05, {side: -1, socket: INK, lid: dark, brow: dark, mood: 'proud'})
      socketEye(b, 0.078, 0.77, -0.415, 0.05, {
        side: 1,
        socket: INK,
        lid: dark,
        brow: dark,
        mood: 'proud',
        glasses: '#ffd166',
      })
      mouth(b, 0, 0.67, -0.425, 0.11, 0.022, {kind: 'smile', lip: dark})

      // Vitrine showcase arch rising behind turntable
      for (const s of [-1, 1]) {
        b.box(0.11, 0.44, 0.08, s * 0.39, 1.12, 0.12, {c: plum})
        b.bar([[s * 0.32, 0.85, 0.12], [s * 0.44, 1.28, 0.12], [s * 0.22, 1.48, 0.12], [0, 1.51, 0.12]], 0.028, {
          c: brass,
          n: 5,
          smooth: false,
        })
      }
      b.ball(0.05, 0, 1.52, 0.12, {c: L.glow, detail: 0, glow: true})

      // Proud collector fore-arms holding crank & lever
      arm(b, [[0.26, 0.78, -0.1], [0.4, 0.88, -0.15], [0.37, 0.93, -0.18]], 0.034, green, {rEnd: 0.026})
      hand(b, 0.37, 0.93, -0.18, {c: lime, side: 1, kind: 'claw', s: 0.82})
      arm(b, [[-0.26, 0.62, -0.1], [-0.38, 0.66, -0.15], [-0.35, 0.68, -0.18]], 0.034, green, {rEnd: 0.026})
      hand(b, -0.35, 0.68, -0.18, {c: lime, side: -1, kind: 'claw', s: 0.82})
    },
    moveParts: [
      // Turntable + crisp mini alien collectible figurine (maxY <= 1.50 at rest)
      (b, L) => {
        disc(b, 0.27, 0.045, 0, 0.005, 0, L.seat[0], {n: 10})
        b.ring(0.265, 0.015, 0, 0.028, 0, {c: L.metal[0], rx: PI / 2, n: 8, m: 3})
        loft(
          b,
          [
            {y: 0.03, rx: 0.13, rz: 0.11, c: '#7a5cc4'},
            {y: 0.2, rx: 0.15, rz: 0.12, c: '#9b7ede'},
            {y: 0.32, rx: 0.09, rz: 0.08, c: '#b9a4ff'},
            {y: 0.44, rx: 0.11, rz: 0.1, c: '#b9a4ff'},
            {y: 0.51, rx: 0.06, rz: 0.06, c: '#d8cbff'},
          ],
          {n: 6},
        )
        for (const s of [-1, 1]) {
          b.ball(0.034, s * 0.048, 0.41, -0.095, {c: WHITE, detail: 0})
          b.ball(0.018, s * 0.048, 0.41, -0.122, {c: INK, gem: true})
          b.ball(0.008, s * 0.052, 0.42, -0.135, {c: WHITE, gem: true, glow: true})
          b.box(0.065, 0.014, 0.02, s * 0.048, 0.442, -0.105, {c: '#543b94'})
          b.bar([[s * 0.06, 0.47, 0], [s * 0.14, 0.56, 0]], 0.018, {c: '#ffd166', n: 4, smooth: false})
          b.ball(0.03, s * 0.15, 0.56, 0, {c: '#ffd166', gem: true})
          b.box(0.06, 0.068, 0.058, s * 0.15, 0.2, -0.04, {c: '#b9a4ff'})
        }
        b.box(0.07, 0.016, 0.02, 0, 0.34, -0.105, {c: INK})
        b.box(0.11, 0.12, 0.04, 0, 0.18, -0.12, {c: CREAM})
        b.slab([[-0.08, 0.12], [0.08, 0.12], [0.13, -0.14], [-0.13, -0.14]], 0.024, 0, 0.19, 0.13, {c: L.pop, rx: 0.2})
        b.ring(0.045, 0.012, 0, 0.22, 0.18, {c: '#ffd166', n: 6, m: 3})
      },
    ],
  },

  // 5. OPAL — Light prism: six-armed crystal polisher holding up the prism with its upper hands,
  // roomier cream jeweler's face & copper loupe eye (y=0.83), polishing tools in lower hands.
  opal: {
    body: (b, L) => {
      const dark = L.wall[0]
      const indigo = L.wall[1]
      const cream = L.wall[2]
      const copper = L.metal[0]
      const sand = L.seat[0]

      for (let i = 0; i < 3; i++) {
        const a = PI / 6 + (i * PI * 2) / 3
        alienFoot(b, 0.22 * cos(a), 0, 0.22 * sin(a), {
          c: dark,
          sole: INK,
          trim: copper,
          kind: 'pad',
          ry: -a + PI / 2,
          s: 0.9,
        })
      }

      loft(
        b,
        [
          {y: 0.06, rx: 0.2, rz: 0.18, c: dark},
          {y: 0.28, rx: 0.13, rz: 0.12, c: indigo},
          {y: 0.52, rx: 0.22, rz: 0.18, c: indigo},
          {y: 0.67, rx: 0.25, rz: 0.2, c: copper}, // bright copper collar border
          {y: 0.74, rx: 0.2, rz: 0.17, c: indigo},
        ],
        {n: 7},
      )
      b.ring(0.15, 0.024, 0, 0.34, 0, {c: copper, rx: PI / 2, n: 8, m: 3})
      b.chamfer(0.24, 0.3, 0.1, 0, 0.58, 0.19, {c: sand, r: 0.025, top: [1.15, 0.8]})
      for (const s of [-1, 1]) b.box(0.048, 0.26, 0.03, s * 0.07, 0.58, 0.24, {c: copper, rz: s * 0.14})

      // Roomier octagonal cream jeweler's head (y=0.72..0.94) so eyes & copper loupe pop cleanly!
      loft(
        b,
        [
          {y: 0.72, z: -0.04, rx: 0.145, rz: 0.13, c: cream},
          {y: 0.84, z: -0.05, rx: 0.17, rz: 0.145, c: cream},
          {y: 0.92, z: -0.04, rx: 0.14, rz: 0.125, c: cream},
          {y: 0.96, z: -0.03, rx: 0.1, rz: 0.09, c: dark},
        ],
        {n: 7},
      )
      socketEye(b, -0.07, 0.83, -0.18, 0.044, {side: -1, socket: INK, lid: indigo, brow: dark, mood: 'curious'})
      socketEye(b, 0.07, 0.83, -0.18, 0.046, {
        side: 1,
        socket: INK,
        lid: indigo,
        brow: dark,
        mood: 'wide',
        glasses: copper,
      })
      mouth(b, 0, 0.75, -0.18, 0.085, 0.024, {kind: 'smile', lip: copper})

      // SIX ARMS: upper cradling prism, middle working grips, lower holding polishing cloth & buffing wheel
      for (const s of [-1, 1]) {
        arm(
          b,
          [[s * 0.21, 0.72, -0.02], [s * 0.34, 0.94, -0.06], [s * 0.22, 1.04, -0.06]],
          0.03,
          indigo,
          {cuff: copper, rEnd: 0.022},
        )
        hand(b, s * 0.21, 1.04, -0.06, {c: cream, side: -s, s: 0.82})
      }
      arm(b, [[0.23, 0.68, -0.01], [0.36, 0.82, -0.08], [0.38, 0.93, -0.12]], 0.03, indigo, {cuff: sand, rEnd: 0.024})
      hand(b, 0.38, 0.93, -0.12, {c: cream, side: 1, s: 0.82})
      arm(b, [[-0.23, 0.62, -0.01], [-0.35, 0.66, -0.08], [-0.36, 0.68, -0.12]], 0.03, indigo, {cuff: sand, rEnd: 0.024})
      hand(b, -0.36, 0.68, -0.12, {c: cream, side: -1, s: 0.82})
      for (const s of [-1, 1]) {
        arm(
          b,
          [[s * 0.18, 0.54, 0.04], [s * 0.33, 0.44, 0.02], [s * 0.28, 0.42, -0.08]],
          0.026,
          dark,
          {cuff: copper, rEnd: 0.02},
        )
        hand(b, s * 0.27, 0.42, -0.09, {c: cream, side: s, s: 0.7})
      }
      b.slab([[0, 0], [0.09, -0.03], [0.06, -0.11], [-0.03, -0.08]], 0.018, 0.29, 0.41, -0.11, {c: L.pop})
      disc(b, 0.055, 0.022, -0.29, 0.42, -0.12, '#cfeaff', {rx: PI / 2, n: 6})
      b.bar([[0, 0.66, 0.16], [0, 0.86, 0.18]], 0.036, {c: copper, n: 5, smooth: false})
    },
    moveParts: [
      (b, L) => {
        for (let i = 0; i < 7; i++) {
          const a = PI * (0.08 + i * 0.14)
          const c = i % 2 ? L.wall[2] : L.seat[0]
          b.slab(
            [[0, 0], [0.46 * cos(a - 0.15), 0.54 * sin(a - 0.15)], [0.46 * cos(a + 0.15), 0.54 * sin(a + 0.15)]],
            0.022,
            0,
            0,
            -0.06,
            {c},
          )
          b.bar([[0, 0, -0.05], [0.46 * cos(a), 0.55 * sin(a), -0.08]], 0.012, {c: L.metal[0], n: 4, smooth: false})
        }
        b.ball(0.044, 0, 0.56, -0.09, {c: L.glow, detail: 0, glow: true})
      },
      (b, L) => {
        lathe(b, [[0.001, -0.18], [0.15, -0.03], [0.15, 0.05], [0.001, 0.22]], '#cfeaff', 0, 0, 0, {n: 6})
        b.ring(0.155, 0.012, 0, 0.01, 0, {c: L.metal[0], rx: PI / 2, n: 6, m: 3})
        for (let i = 0; i < 3; i++) {
          const a = (i * PI * 2) / 3
          b.ball(0.036, 0.24 * cos(a), -0.04 + i * 0.03, 0.18 * sin(a), {
            c: ['#ff8fb0', '#8effe6', '#ffe39a'][i],
            gem: true,
            glow: true,
          })
        }
      },
    ],
  },

  // 6. NOOK — Flip book: cozy reader with clearly folded legs on a cushion, tilted book tray,
  // real ringed turtleneck neck (no floating head!), brass spectacles, floppy leaf ears & glowing lamp.
  nook: {
    body: (b, L) => {
      const dark = L.wall[0]
      const green = L.wall[1]
      const lime = L.wall[2]
      const plum = L.seat[0]
      const brass = L.metal[0]

      loft(
        b,
        [
          {y: 0.02, z: 0.04, rx: 0.34, rz: 0.26, c: L.seat[1]},
          {y: 0.12, z: 0.04, rx: 0.36, rz: 0.27, c: plum},
          {y: 0.19, z: 0.05, rx: 0.3, rz: 0.22, c: plum},
        ],
        {n: 8},
      )
      // Sculpted crossed/folded knees with knee-caps & cozy clogs poking forward
      for (const s of [-1, 1]) {
        arm(b, [[s * 0.14, 0.22, 0.08], [s * 0.35, 0.25, -0.03], [s * 0.25, 0.1, -0.16]], 0.062, lime, {
          cuff: dark,
          rEnd: 0.052,
        })
        alienFoot(b, s * 0.26, 0.02, -0.18, {c: plum, sole: dark, trim: CREAM, kind: 'clog', side: s, ry: -s * 0.38, s: 0.84})
      }

      // Continuous hunched reader torso + real ringed neck curving gently forward
      loft(
        b,
        [
          {y: 0.18, z: 0.08, rx: 0.24, rz: 0.18, c: dark},
          {y: 0.44, z: 0.1, rx: 0.27, rz: 0.2, c: green},
          {y: 0.72, z: 0.12, rx: 0.24, rz: 0.18, c: green},
          {y: 0.88, z: 0.13, rx: 0.16, rz: 0.13, c: plum},
          {y: 1.02, z: 0.12, rx: 0.095, rz: 0.095, c: green},
          {y: 1.14, z: 0.08, rx: 0.09, rz: 0.09, c: lime},
        ],
        {n: 7},
      )
      b.ring(0.11, 0.02, 0, 0.94, 0.125, {c: CREAM, rx: PI / 2, n: 8, m: 3})
      b.chamfer(0.28, 0.32, 0.11, 0, 0.56, 0.28, {c: L.seat[1], r: 0.025})
      b.box(0.24, 0.06, 0.12, 0, 0.67, 0.28, {c: brass})

      // Reader head tilted slightly forward over its book (chin/smile at y=1.18!)
      loft(
        b,
        [
          {y: 1.13, z: 0.05, rx: 0.12, rz: 0.12, c: green},
          {y: 1.24, z: 0.02, rx: 0.175, rz: 0.16, c: lime},
          {y: 1.36, z: 0.04, rx: 0.155, rz: 0.145, c: lime},
          {y: 1.43, z: 0.06, rx: 0.09, rz: 0.09, c: green},
        ],
        {n: 7},
      )
      for (const s of [-1, 1]) {
        b.slab([[0, 0.03], [s * 0.14, 0.06], [s * 0.18, -0.06], [s * 0.06, -0.08]], 0.026, s * 0.15, 1.28, 0.03, {
          c: green,
          ry: -s * 0.2,
        })
      }
      eyePair(b, 0.074, 1.28, -0.125, 0.052, {
        socket: INK,
        lid: green,
        brow: dark,
        mood: 'happy',
        glasses: brass,
      })
      b.box(0.055, 0.014, 0.014, 0, 1.28, -0.155, {c: brass})
      mouth(b, 0, 1.18, -0.125, 0.11, 0.024, {kind: 'smile', lip: dark})
      b.bar([[0, 1.42, 0.06], [0, 1.54, 0.02], [0, 1.53, -0.08]], 0.016, {c: brass, n: 4, smooth: false})
      ball(b, 0.04, 0, 1.52, -0.1, L.glow, {glow: true})

      // Tilted reading desk tray & open flip book
      b.chamfer(0.8, 0.06, 0.4, 0, 0.9, -0.04, {c: plum, r: 0.02, rx: -0.3})
      for (const s of [-1, 1]) {
        b.box(0.36, 0.038, 0.34, s * 0.195, 0.95, -0.05, {c: WHITE, rx: -0.3})
      }
      for (let i = 0; i < 3; i++) b.ball(0.032, 0.19, 0.99 + i * 0.032, -0.1 + i * 0.065, {c: '#9b7ede', detail: 0, s: [1, 0.5, 1]})

      arm(b, [[0.22, 0.78, 0.1], [0.42, 0.86, 0.0], [0.38, 0.93, -0.13]], 0.036, green, {cuff: CREAM, rEnd: 0.028})
      hand(b, 0.38, 0.93, -0.14, {c: lime, side: 1, s: 0.85})
      arm(b, [[-0.22, 0.66, 0.1], [-0.4, 0.67, -0.02], [-0.36, 0.68, -0.13]], 0.036, green, {cuff: CREAM, rEnd: 0.028})
      hand(b, -0.36, 0.68, -0.14, {c: lime, side: -1, s: 0.85})
    },
  },

  // 7. SKYWAY — Hand propeller: brisk stub-winged aviator standing smartly at attention,
  // one big goggled cyclops eye under a rounded leather flying cap (below 1.2 m!), propeller cleanly ahead!
  skyway: {
    body: (b, L) => {
      const rust = L.wall[0]
      const terra = L.wall[1]
      const peach = L.wall[2]
      const leather = '#5c3424'
      const brass = L.metal[0]
      const slate = L.metal[1]

      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.135, 0, -0.01, {
          c: leather,
          sole: INK,
          trim: brass,
          kind: 'boot',
          side: s,
          ry: -s * 0.12,
          s: 0.95,
        })
        loft(
          b,
          [
            {x: s * 0.13, y: 0.14, z: 0.02, rx: 0.065, rz: 0.065, c: slate},
            {x: s * 0.11, y: 0.36, z: 0.03, rx: 0.08, rz: 0.08, c: slate},
          ],
          {n: 6},
        )
      }

      loft(
        b,
        [
          {y: 0.34, z: 0.04, rx: 0.19, rz: 0.14, c: rust},
          {y: 0.56, z: 0.04, rx: 0.18, rz: 0.13, c: terra},
          {y: 0.82, z: 0.04, rx: 0.21, rz: 0.15, c: terra},
          {y: 0.96, z: 0.04, rx: 0.14, rz: 0.11, c: CREAM},
        ],
        {n: 7},
      )
      b.ring(0.185, 0.024, 0, 0.54, 0.04, {c: leather, rx: PI / 2, n: 8, m: 3})
      b.box(0.08, 0.062, 0.035, 0, 0.54, -0.1, {c: brass})
      // Scarf tail + twin brass boosters + tail fin on BACK
      b.slab([[0, 0], [0.16, -0.05], [0.22, -0.18], [0.06, -0.15]], 0.026, 0.02, 0.94, 0.16, {c: CREAM, rx: 0.25})
      for (const s of [-1, 1]) {
        disc(b, 0.05, 0.26, s * 0.08, 0.72, 0.2, brass, {n: 7})
        disc(b, 0.055, 0.04, s * 0.08, 0.59, 0.2, INK, {n: 7})
      }
      b.slab([[0, 0], [0, 0.24], [0.18, 0.18], [0.14, 0.02]], 0.03, 0, 0.36, 0.16, {c: L.pop, ry: PI / 2})

      // Crisp swept STUB WINGS
      for (const s of [-1, 1]) {
        b.slab(
          [[0, 0.04], [s * 0.28, 0.14], [s * 0.34, 0.05], [s * 0.24, -0.07], [0, -0.08]],
          0.045,
          s * 0.14,
          0.78,
          0.08,
          {c: L.seat[0], ry: s * 0.16},
        )
        b.box(0.072, 0.13, 0.052, s * 0.41, 0.85, 0.12, {c: L.pop, rz: s * 0.2})
      }

      // Rounded aviator head + sculpted leather flying cap (z=0.05 -> front eye cleanly behind spinning prop!)
      loft(
        b,
        [
          {y: 0.96, z: 0.05, rx: 0.13, rz: 0.12, c: peach},
          {y: 1.07, z: 0.05, rx: 0.165, rz: 0.14, c: peach},
          {y: 1.18, z: 0.05, rx: 0.155, rz: 0.14, c: leather},
          {y: 1.27, z: 0.05, rx: 0.12, rz: 0.115, c: leather},
          {y: 1.32, z: 0.05, rx: 0.065, rz: 0.065, c: leather},
        ],
        {n: 8},
      )
      for (const s of [-1, 1]) {
        b.box(0.042, 0.17, 0.1, s * 0.165, 1.11, 0.05, {c: leather, rz: -s * 0.12})
        disc(b, 0.04, 0.028, s * 0.18, 1.11, 0.04, brass, {rz: PI / 2, n: 6})
      }
      b.box(0.22, 0.032, 0.09, 0, 1.2, -0.06, {c: leather})

      socketEye(b, 0, 1.1, -0.07, 0.074, {
        side: 0,
        socket: INK,
        lid: leather,
        brow: leather,
        iris: '#4fb8d8',
        mood: 'happy',
        glasses: brass,
      })
      mouth(b, 0, 0.99, -0.078, 0.11, 0.026, {kind: 'grin', lip: rust, teeth: 3})

      b.bar([[0, 1.28, 0.05], [0, 1.29, -0.12]], 0.035, {c: brass, n: 6, smooth: false})
      b.ring(0.048, 0.015, 0, 1.29, -0.04, {c: slate, n: 7, m: 3})

      arm(b, [[0.18, 0.86, 0.03], [0.3, 0.91, -0.05], [0.3, 0.93, -0.12]], 0.035, terra, {cuff: CREAM, rEnd: 0.026})
      hand(b, 0.3, 0.93, -0.13, {c: leather, side: 1, s: 0.82})
      arm(b, [[-0.18, 0.78, 0.03], [-0.3, 0.71, -0.05], [-0.3, 0.68, -0.13]], 0.035, terra, {cuff: CREAM, rEnd: 0.026})
      hand(b, -0.3, 0.68, -0.14, {c: leather, side: -1, s: 0.82})
    },
    moveParts: [
      (b, L) => {
        for (let i = 0; i < 3; i++) {
          const a = PI / 2 + (i * PI * 2) / 3
          const p = 0.24
          b.slab(
            [
              [0, 0],
              [p * cos(a - 0.25), p * sin(a - 0.25)],
              [p * 1.15 * cos(a), p * 1.15 * sin(a)],
              [p * cos(a + 0.25), p * sin(a + 0.25)],
            ],
            0.026,
            0,
            0,
            0,
            {c: i ? CREAM : L.pop},
          )
        }
        lathe(b, [[0.068, 0], [0.058, 0.04], [0.001, 0.09]], '#ffd166', 0, 0, -0.01, {rx: -PI / 2, n: 7})
      },
    ],
  },
}

export const CREATURES = {
  ...BATCH_1,
  ...CREATURES_B,
  ...CREATURES_C,
}
