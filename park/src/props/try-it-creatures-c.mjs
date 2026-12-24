// Finished low-poly alien creatures — Batch 3 (cove, orchard, quiet, grin, stage, midway, help).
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

export const CREATURES_C = {
  // 15. COVE — Rain stick: tranquil long-necked Clockwork Garden sleeper on tucked pad-feet,
  // graceful long neck curving behind the spinning rain stick to a sleepy face (y=1.14, below 1.2 m!),
  // and a long articulated coiled tail sweeping up on the left to tip the rain stick!
  cove: {
    body: (b, L) => {
      const dark = L.wall[0]
      const teal = L.wall[1]
      const mint = L.wall[2]
      const bronze = L.metal[0]
      const deep = L.seat[1]

      // Four cozy tucked scalloped pad-feet grounded on the mat
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          alienFoot(b, sx * 0.22, 0, sz * 0.14, {
            c: dark,
            sole: deep,
            trim: mint,
            kind: 'pad',
            side: sx,
            ry: sz > 0 ? PI : 0,
            s: 0.85,
          })
        }
      }

      // Smooth pear-faceted seated body with clockwork-teal shell plates (y=0.08..0.72)
      loft(
        b,
        [
          {y: 0.08, z: 0.06, rx: 0.24, rz: 0.18, c: dark},
          {y: 0.28, z: 0.07, rx: 0.31, rz: 0.23, c: teal},
          {y: 0.52, z: 0.08, rx: 0.28, rz: 0.21, c: teal},
          {y: 0.7, z: 0.1, rx: 0.19, rz: 0.16, c: mint},
        ],
        {n: 8},
      )
      // Clockwork shell plate & crescent emblem on BACK (designed back!)
      b.chamfer(0.28, 0.34, 0.08, 0, 0.4, 0.27, {c: dark, r: 0.025})
      b.ring(0.085, 0.016, 0, 0.42, 0.31, {c: bronze, n: 8, m: 3, arc: PI * 1.4})

      // Central brass axle support rising cleanly to hold the spinning rain stick at [0, 1.14, -0.13]
      b.bar([[0, 0.68, 0.08], [0, 1.14, 0.06], [0, 1.14, -0.1]], 0.032, {c: bronze, n: 6, smooth: false})
      b.ring(0.055, 0.016, 0, 1.14, -0.05, {c: L.metal[1], n: 8, m: 3})

      // LONG GRACEFUL NECK rising behind the rain stick (z >= 0.10!) so the sleepy face peeks
      // cleanly OVER the horizontal rain stick (y=1.14+0.075=1.215) at rest!
      rod(
        b,
        [[0.04, 0.68, 0.12], [0.1, 0.98, 0.17], [0.22, 1.24, 0.15], [0.24, 1.32, 0.08]],
        t => 0.07 - 0.014 * t,
        teal,
        6,
        {seg: 8},
      )
      for (const [nx, ny, nz] of [[0.07, 0.84, 0.16], [0.14, 1.06, 0.17], [0.21, 1.22, 0.14]]) {
        b.ring(0.066, 0.015, nx, ny, nz, {c: bronze, rx: PI / 2, n: 7, m: 3})
      }
      // Peaceful sleeping alien head perched cleanly above the rain stick (mouth at y=1.24, eyes y=1.33)
      loft(
        b,
        [
          {x: 0.24, y: 1.2, z: 0.06, rx: 0.105, rz: 0.1, c: teal},
          {x: 0.24, y: 1.31, z: 0.05, rx: 0.14, rz: 0.125, c: mint},
          {x: 0.24, y: 1.4, z: 0.07, rx: 0.105, rz: 0.1, c: teal},
        ],
        {n: 7},
      )
      for (const s of [-1, 1]) {
        socketEye(b, 0.24 + s * 0.058, 1.33, -0.065, 0.044, {
          side: s,
          socket: dark,
          lid: teal,
          brow: dark,
          mood: 'sleepy',
        })
      }
      mouth(b, 0.24, 1.24, -0.06, 0.085, 0.02, {kind: 'smile', lip: dark})
      // Sleepy crescent nightcap spire on head (maxY = 1.56 <= 1.60)
      b.bar([[0.24, 1.4, 0.08], [0.29, 1.52, 0.08], [0.36, 1.54, 0.06]], 0.015, {c: bronze, n: 4, smooth: false})
      b.ring(0.044, 0.014, 0.38, 1.51, 0.06, {c: L.pop, n: 7, m: 3, arc: PI * 1.4})

      // LONG ARTICULATED TAIL sweeping up from back-left haunch to tip the rain stick!
      rod(
        b,
        [[-0.18, 0.44, 0.18], [-0.36, 0.68, 0.15], [-0.42, 0.98, 0.08], [-0.36, 1.16, 0.0]],
        t => 0.068 - 0.028 * t,
        teal,
        6,
        {seg: 8},
      )
      // Cupped brass tail-tip fin poised behind left end of the rain stick
      b.slab([[0, 0.04], [-0.09, 0.09], [-0.12, -0.02], [-0.04, -0.08]], 0.032, -0.35, 1.16, -0.02, {c: L.pop})
      b.ring(0.045, 0.014, -0.38, 1.06, 0.04, {c: bronze, rx: PI / 2, n: 7, m: 3})

      // Sleepy stubby arms reaching to lever ([0.34, 0.93, -0.14]) & rope ([-0.34, 0.72, -0.14])
      arm(b, [[0.24, 0.64, 0.04], [0.37, 0.84, -0.04], [0.34, 0.93, -0.12]], 0.034, teal, {cuff: bronze, rEnd: 0.026})
      hand(b, 0.34, 0.93, -0.13, {c: mint, side: 1, s: 0.82})
      arm(b, [[-0.24, 0.56, 0.04], [-0.36, 0.66, -0.04], [-0.34, 0.72, -0.12]], 0.034, teal, {cuff: bronze, rEnd: 0.026})
      hand(b, -0.34, 0.72, -0.13, {c: mint, side: -1, s: 0.82})
    },
    moveParts: [
      // Banded wooden rain stick (0.64 m long so full 360° spin clears grips & head cleanly!)
      (b, L) => {
        disc(b, 0.075, 0.64, 0, 0, 0, WOOD, {rz: PI / 2, n: 8})
        for (let i = 0; i < 5; i++)
          b.ring(0.078, 0.015, -0.24 + i * 0.12, 0, 0, {c: i % 2 ? L.pop : CREAM, ry: PI / 2, n: 8, m: 3})
        for (const s of [-1, 1]) b.ball(0.082, s * 0.33, 0, 0, {c: L.metal[0], detail: 0, s: [0.6, 1, 1]})
      },
    ],
  },

  // 16. ORCHARD — Sleepy bud: yawning botanical alien on braided root-feet, overlapping calyx torso,
  // petals as drowsy eyelids, wide yawning O-mouth (y=1.11, below 1.2 m!), AND one leaf-arm politely
  // curving up beside its yawning mouth!
  orchard: {
    body: (b, L) => {
      const dark = L.wall[0]
      const leafDk = L.leaf[0]
      const leafLt = L.leaf[1]
      const petal = L.leaf[2]
      const wood = L.seat[0]

      // Four braided woody-green root-feet gripping the mat (NO round pad!)
      for (let i = 0; i < 4; i++) {
        const a = PI / 4 + (i * PI) / 2
        b.bar(
          [[0.07 * cos(a), 0.34, 0.07 * sin(a)], [0.19 * cos(a), 0.14, 0.19 * sin(a)], [0.3 * cos(a), 0.03, 0.28 * sin(a)]],
          t => 0.056 - 0.024 * t,
          {c: i % 2 ? wood : dark, n: 5, smooth: false},
        )
        b.ball(0.036, 0.31 * cos(a), 0.03, 0.29 * sin(a), {c: leafDk, detail: 0, s: [1.2, 0.6, 1.2]})
      }

      // Continuous leafy calyx-stem torso rising straight into the flower head (y=0.14..1.08)
      loft(
        b,
        [
          {y: 0.14, z: 0.04, rx: 0.14, rz: 0.13, c: wood},
          {y: 0.42, z: 0.05, rx: 0.17, rz: 0.15, c: leafDk},
          {y: 0.76, z: 0.06, rx: 0.15, rz: 0.14, c: leafDk},
          {y: 1.0, z: 0.05, rx: 0.21, rz: 0.16, c: leafLt},
          {y: 1.08, z: 0.04, rx: 0.17, rz: 0.14, c: leafDk},
        ],
        {n: 7},
      )
      for (const s of [-1, 1]) {
        b.slab([[0, 0], [s * 0.18, 0.12], [s * 0.32, 0.05], [s * 0.16, -0.07]], 0.03, s * 0.08, 0.56, 0.06, {
          c: leafLt,
          ry: -s * 0.2,
        })
      }
      for (let i = 0; i < 5; i++) {
        const a = PI * (0.15 + i * 0.175)
        b.slab(
          [[0, 0], [0.16 * cos(a - 0.22), 0.22 * sin(a - 0.22)], [0.26 * cos(a), 0.28 * sin(a)], [0.16 * cos(a + 0.22), 0.22 * sin(a + 0.22)]],
          0.028,
          0,
          1.16,
          0.16,
          {c: i % 2 ? leafDk : leafLt},
        )
      }

      // Golden pollen-core yawning flower face (y=1.06..1.38, mouth at 1.11 below 1.2 m!)
      loft(
        b,
        [
          {y: 1.04, z: 0.02, rx: 0.16, rz: 0.12, c: '#e8a93f'},
          {y: 1.2, z: 0.0, rx: 0.22, rz: 0.14, c: '#ffd166'},
          {y: 1.36, z: 0.02, rx: 0.16, rz: 0.12, c: '#ffd166'},
          {y: 1.42, z: 0.03, rx: 0.09, rz: 0.08, c: '#e8a93f'},
        ],
        {n: 8},
      )
      eyePair(b, 0.088, 1.25, -0.125, 0.056, {socket: '#a06218', lid: petal, brow: '#ff6f91', mood: 'sleepy'})
      mouth(b, 0, 1.11, -0.135, 0.11, 0.105, {kind: 'yawn', lip: '#d96b88', tongue: '#ff6f91'})

      // ONE GRACEFUL LEAF-ARM curving up from left shoulder politely beside its yawning mouth!
      arm(b, [[-0.14, 0.88, 0.03], [-0.26, 1.01, -0.07], [-0.15, 1.07, -0.18]], 0.028, leafLt, {cuff: leafDk, rEnd: 0.022})
      b.slab([[0, -0.03], [0.095, 0.065], [0.13, 0.0], [0.055, -0.065]], 0.022, -0.15, 1.07, -0.19, {c: leafLt, ry: 0.35})

      arm(b, [[0.14, 0.78, 0.04], [0.32, 0.88, -0.03], [0.37, 0.95, -0.1]], 0.03, leafLt, {cuff: leafDk, rEnd: 0.024})
      hand(b, 0.37, 0.95, -0.11, {c: petal, side: 1, s: 0.8})
      arm(b, [[-0.14, 0.62, 0.04], [-0.31, 0.66, -0.04], [-0.34, 0.68, -0.11]], 0.03, leafLt, {cuff: leafDk, rEnd: 0.024})
      hand(b, -0.34, 0.68, -0.12, {c: petal, side: -1, s: 0.8})
    },
    moveParts: [
      (b, L) => {
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4
          b.slab(
            [
              [0.14 * cos(a - 0.42), 0.14 * sin(a - 0.42)],
              [0.3 * cos(a - 0.22), 0.3 * sin(a - 0.22)],
              [0.36 * cos(a), 0.36 * sin(a)],
              [0.3 * cos(a + 0.22), 0.3 * sin(a + 0.22)],
              [0.14 * cos(a + 0.42), 0.14 * sin(a + 0.42)],
            ],
            0.036,
            0,
            0,
            (i % 2) * 0.025,
            {c: i % 2 ? '#ffc2dd' : '#ff9ac8'},
          )
        }
      },
    ],
  },

  // 17. QUIET — Pebble bowl: calm seated Cloud Garden alien built of smooth graded stacked river-stone
  // forms, wide zen pebble bowl in its lap, serene bowed face (y=1.18!), arched brass moon charm overhead.
  quiet: {
    body: (b, L) => {
      const dark = L.wall[0]
      const mid = L.wall[1]
      const lilac = '#c9b3dc'
      const pale = '#ece1f7'
      const peach = L.metal[0]

      loft(
        b,
        [
          {y: 0.02, z: 0.04, rx: 0.36, rz: 0.28, c: dark},
          {y: 0.16, z: 0.04, rx: 0.42, rz: 0.31, c: mid},
          {y: 0.32, z: 0.05, rx: 0.36, rz: 0.27, c: lilac},
          {y: 0.44, z: 0.06, rx: 0.26, rz: 0.22, c: mid},
        ],
        {n: 9},
      )
      for (const s of [-1, 1]) {
        b.ball(0.17, s * 0.3, 0.18, -0.02, {c: lilac, detail: 0, s: [1.15, 0.78, 1.05]})
        b.ball(0.085, s * 0.26, 0.07, -0.18, {c: peach, detail: 0, s: [1.1, 0.65, 1.3]})
      }

      loft(
        b,
        [
          {y: 0.42, z: 0.1, rx: 0.25, rz: 0.19, c: mid},
          {y: 0.64, z: 0.14, rx: 0.27, rz: 0.2, c: lilac},
          {y: 0.86, z: 0.16, rx: 0.23, rz: 0.17, c: pale},
          {y: 1.02, z: 0.14, rx: 0.14, rz: 0.12, c: mid},
          {y: 1.12, z: 0.11, rx: 0.18, rz: 0.15, c: pale},
          {y: 1.24, z: 0.11, rx: 0.19, rz: 0.16, c: pale},
          {y: 1.34, z: 0.12, rx: 0.13, rz: 0.12, c: lilac},
        ],
        {n: 8},
      )
      for (let i = 0; i < 4; i++) {
        b.ball(0.055 - i * 0.005, 0, 0.38 + i * 0.18, 0.31 - i * 0.015, {
          c: i % 2 ? peach : dark,
          detail: 0,
          s: [1.2, 0.8, 0.7],
        })
      }

      eyePair(b, 0.075, 1.2, -0.03, 0.05, {socket: dark, lid: mid, brow: dark, mood: 'calm'})
      mouth(b, 0, 1.11, -0.025, 0.095, 0.02, {kind: 'smile', lip: dark})

      b.bar([[0, 1.33, 0.12], [0.06, 1.48, 0.12], [0.24, 1.53, 0.08], [0.29, 1.46, 0.07]], 0.014, {
        c: peach,
        n: 4,
        smooth: false,
      })
      b.slab(
        [[0, 0.09], [-0.065, 0.045], [-0.075, -0.035], [-0.02, -0.09], [0.055, -0.08], [-0.01, -0.035], [-0.02, 0.03]],
        0.026,
        0.29,
        1.37,
        0.07,
        {c: L.glow, glow: true},
      )

      lathe(
        b,
        [[0.001, 0.72], [0.2, 0.74], [0.36, 0.86], [0.4, 0.97], [0.35, 0.97], [0.24, 0.88], [0.001, 0.87]],
        L.wall[2],
        0,
        0,
        -0.04,
        {n: 11},
      )
      disc(b, 0.27, 0.02, 0, 0.89, -0.04, '#e8ddc4', {n: 10})
      for (const rr of [0.12, 0.2]) b.ring(rr, 0.007, 0, 0.902, -0.04, {c: '#c9b896', rx: PI / 2, n: 10, m: 3})

      arm(b, [[0.19, 0.76, 0.12], [0.42, 0.84, 0.02], [0.38, 0.93, -0.13]], 0.046, lilac, {cuff: peach, rEnd: 0.036})
      hand(b, 0.38, 0.93, -0.14, {c: pale, side: 1, s: 0.88})
      arm(b, [[-0.19, 0.66, 0.12], [-0.42, 0.66, 0.0], [-0.38, 0.68, -0.13]], 0.046, lilac, {cuff: peach, rEnd: 0.036})
      hand(b, -0.38, 0.68, -0.14, {c: pale, side: -1, s: 0.88})
    },
    moveParts: [
      (b, L) => {
        b.ball(0.082, 0, 0, 0, {c: '#5a6280', detail: 0, s: [1.2, 0.7, 1]})
        socketEye(b, 0, 0.012, -0.075, 0.026, {socket: INK, lid: '#5a6280', brow: INK, mood: 'calm'})
      },
      (b, L) => {
        b.ball(0.065, 0, 0, 0, {c: '#b9a4c8', detail: 0, s: [1.2, 0.7, 1]})
      },
    ],
  },

  // 18. GRIN — Thunder sheet: grumpy theatrical storm cloud in chunky Midway stage boots,
  // holding the hanging metal thunder sheet in two clenched fists! Billowy storm silhouette even without sheet.
  grin: {
    body: (b, L) => {
      const dark = L.wall[0]
      const plum = L.seat[0]
      const stormDk = '#564c80'
      const storm = '#7f74ad'
      const stormLt = '#b5acd8'
      const brass = L.metal[0]

      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.17, 0, -0.02, {
          c: dark,
          sole: INK,
          trim: '#ffd166',
          kind: 'boot',
          side: s,
          ry: -s * 0.16,
          s: 1.05,
        })
        b.bar([[s * 0.16, 0.14, 0.01], [s * 0.13, 0.44, 0.04]], 0.058, {c: stormDk, n: 6, smooth: false})
      }
      loft(
        b,
        [
          {y: 0.4, z: 0.05, rx: 0.22, rz: 0.16, c: dark},
          {y: 0.56, z: 0.06, rx: 0.24, rz: 0.17, c: plum},
          {y: 0.76, z: 0.1, rx: 0.26, rz: 0.17, c: stormDk},
          {y: 1.02, z: 0.12, rx: 0.23, rz: 0.16, c: storm},
          {y: 1.24, z: 0.1, rx: 0.28, rz: 0.18, c: storm},
        ],
        {n: 8},
      )
      b.ring(0.245, 0.02, 0, 0.56, 0.06, {c: brass, rx: PI / 2, n: 9, m: 3})

      // Billowing storm-cloud head + side waist puffs + back thunderhead billows!
      for (const [x, y, z, r, c] of [
        [0, 1.32, 0.08, 0.23, storm],
        [-0.25, 1.29, 0.08, 0.17, stormLt],
        [0.25, 1.29, 0.08, 0.17, stormLt],
        [-0.12, 1.46, 0.1, 0.14, stormLt],
        [0.13, 1.45, 0.1, 0.15, storm],
        [0, 1.18, 0.22, 0.18, stormDk],
        [-0.22, 0.78, 0.09, 0.12, storm],
        [0.22, 0.78, 0.09, 0.12, storm],
      ]) {
        b.ball(r, x, y, z, {c, detail: r > 0.19 ? 1 : 0})
      }
      b.slab(
        [[-0.04, 0.11], [0.08, 0.11], [0.01, 0], [0.07, 0], [-0.06, -0.14], [-0.01, -0.03], [-0.06, -0.03]],
        0.024,
        0,
        0.92,
        0.28,
        {c: '#ffd166'},
      )

      eyePair(b, 0.1, 1.32, -0.14, 0.06, {socket: INK, lid: stormDk, brow: INK, iris: '#ffd166', mood: 'cross'})
      mouth(b, 0, 1.2, -0.145, 0.17, 0.038, {kind: 'frown', lip: INK, teeth: 4})

      for (const s of [-1, 1]) {
        arm(
          b,
          [[s * 0.25, 1.22, 0.04], [s * 0.42, 1.2, -0.08], [s * 0.31, 1.16, -0.15]],
          0.044,
          storm,
          {cuff: stormDk, rEnd: 0.036},
        )
        b.chamfer(0.1, 0.085, 0.09, s * 0.29, 1.16, -0.16, {c: stormLt, r: 0.022})
        b.box(0.08, 0.022, 0.03, s * 0.29, 1.15, -0.21, {c: stormDk})
      }

      arm(b, [[0.2, 0.88, 0.06], [0.36, 0.92, -0.04], [0.34, 0.95, -0.1]], 0.028, stormDk, {cuff: brass, rEnd: 0.022})
      hand(b, 0.34, 0.95, -0.11, {c: stormLt, side: 1, s: 0.75})
      arm(b, [[-0.2, 0.68, 0.06], [-0.36, 0.7, -0.04], [-0.34, 0.72, -0.1]], 0.028, stormDk, {cuff: brass, rEnd: 0.022})
      hand(b, -0.34, 0.72, -0.11, {c: stormLt, side: -1, s: 0.75})
    },
  },

  // 19. STAGE — Toy stage: puppet theater on lively buckled stage-legs with cascading velvet
  // curtains for hair, sparkling marquee eyes above the curtain bangs, and bowing star-actor inside!
  stage: {
    body: (b, L) => {
      const dark = L.wall[0]
      const plum = L.wall[1]
      const mag = L.seat[0]
      const velvet = '#a02458'
      const velvetLt = '#c9386b'
      const brass = L.metal[0]

      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.22, 0, -0.04, {
          c: INK,
          sole: dark,
          trim: CREAM,
          kind: 'boot',
          side: s,
          ry: -s * 0.16,
          s: 0.98,
        })
        b.bar([[s * 0.22, 0.12, 0.0], [s * 0.18, 0.36, -0.03], [s * 0.22, 0.62, 0.02]], 0.052, {
          c: plum,
          n: 6,
          smooth: false,
        })
        for (const y of [0.24, 0.42]) b.ring(0.056, 0.015, s * 0.19, y, -0.01, {c: L.pop, rx: PI / 2, n: 6, m: 3})
      }

      // Wooden stage apron floor (plate sits cleanly at [0.69, -0.25])
      b.chamfer(0.84, 0.15, 0.44, 0, 0.69, 0, {c: WOOD, r: 0.028})
      // Crisp proscenium side pillars & top marquee brow
      for (const s of [-1, 1]) {
        b.box(0.11, 0.66, 0.12, s * 0.37, 1.09, -0.09, {c: mag})
      }
      b.box(0.86, 0.15, 0.14, 0, 1.44, -0.09, {c: mag})
      for (let i = 0; i < 5; i++) b.ball(0.036, -0.28 + i * 0.14, 1.44, -0.17, {c: '#ffd9a0', gem: true, glow: true})

      // FLAMBOYANT VELVET CURTAINS-FOR-HAIR cascading over the crown & down both sides!
      for (const s of [-1, 1]) {
        b.slab(
          [[0, 0.04], [s * 0.26, 0.08], [s * 0.48, -0.04], [s * 0.42, -0.18], [s * 0.16, -0.06]],
          0.08,
          0,
          1.49,
          -0.08,
          {c: velvet},
        )
        for (let k = 0; k < 2; k++) {
          disc(b, 0.052, 0.56, s * (0.44 + k * 0.04), 1.16 - k * 0.05, -0.02 + k * 0.07, k ? velvet : velvetLt, {n: 6})
        }
        b.ring(0.062, 0.016, s * 0.45, 1.04, 0.0, {c: '#ffd166', rx: PI / 2, n: 6, m: 3})
      }
      // Sparkling theatre-creature eyes right in front of the curtain bangs (visible even when curtain is closed!)
      eyePair(b, 0.28, 1.51, -0.145, 0.044, {socket: dark, lid: velvetLt, brow: '#ffd166', mood: 'happy'})

      // Backstage wall + DESIGNED BACK (backstage door, painted golden star!)
      b.box(0.68, 0.62, 0.05, 0, 1.07, 0.16, {c: '#241238'})
      b.box(0.24, 0.36, 0.03, -0.16, 0.96, 0.19, {c: WOOD})
      b.ball(0.02, -0.07, 0.95, 0.21, {c: '#ffd166', gem: true})
      star(b, 5, 0.11, 0.16, 1.12, 0.195, '#ffd166')

      // Sculpted MINI ALIEN STAR-ACTOR standing on stage inside (face at y=1.08, well below 1.2 m!)
      loft(
        b,
        [
          {y: 0.77, z: 0.03, rx: 0.1, rz: 0.08, c: '#5aa63c'},
          {y: 0.92, z: 0.03, rx: 0.13, rz: 0.1, c: '#8ccf5c'},
          {y: 1.08, z: 0.03, rx: 0.11, rz: 0.095, c: '#a8e378'},
          {y: 1.17, z: 0.03, rx: 0.07, rz: 0.07, c: '#8ccf5c'},
        ],
        {n: 6},
      )
      b.slab([[-0.09, 0.1], [0.09, 0.1], [0.15, -0.14], [-0.15, -0.14]], 0.022, 0, 0.9, 0.11, {c: L.pop, rx: 0.18})
      for (const s of [-1, 1]) {
        b.bar([[s * 0.1, 0.94, 0.03], [s * 0.21, 1.0, -0.04]], 0.022, {c: '#8ccf5c', n: 4, smooth: false})
        b.ball(0.028, s * 0.22, 1.01, -0.05, {c: CREAM, detail: 0})
        b.ball(0.032, s * 0.044, 1.09, -0.06, {c: WHITE, detail: 0})
        b.ball(0.016, s * 0.044, 1.09, -0.084, {c: INK, gem: true})
        b.ball(0.008, s * 0.048, 1.1, -0.096, {c: WHITE, gem: true, glow: true})
        b.box(0.062, 0.015, 0.02, s * 0.044, 1.125, -0.072, {c: '#3a6e25'})
      }
      b.box(0.075, 0.018, 0.02, 0, 1.02, -0.065, {c: INK})
      star(b, 5, 0.08, 0, 1.24, 0.03, '#ffd166', {glow: true})

      // Side arms reaching out to curtain rope ([0.45, 0.95, -0.1]) & crank ([-0.42, 0.68, -0.1])
      arm(b, [[0.38, 0.88, -0.06], [0.46, 0.92, -0.08], [0.45, 0.95, -0.09]], 0.028, mag, {rEnd: 0.022})
      hand(b, 0.45, 0.95, -0.1, {c: CREAM, side: 1, s: 0.78})
      arm(b, [[-0.36, 0.68, -0.06], [-0.42, 0.68, -0.08], [-0.42, 0.68, -0.09]], 0.028, mag, {rEnd: 0.022})
      hand(b, -0.42, 0.68, -0.1, {c: CREAM, side: -1, s: 0.78})
    },
  },

  // 20. MIDWAY — Marble drop: round-belly marble-run showman elevated with articulated
  // striped legs, curly carnival shoes, 3-fingered gloved hands, tri-eyed smiling ringmaster head,
  // and tailored swallowtail coat with brass buttons on the back!
  midway: {
    body: (b, L) => {
      const dark = L.wall[0]
      const plum = L.wall[1]
      const mag = L.wall[2]
      const seat = L.seat[0]
      const brass = L.metal[0]

      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.21, 0, -0.04, {c: L.pop, sole: dark, trim: '#ffd166', kind: 'curl', side: s, ry: -s * 0.2, s: 0.95})
        arm(b, [[s * 0.19, 0.6, 0.04], [s * 0.15, 0.34, 0.02], [s * 0.2, 0.09, -0.01]], 0.042, CREAM, {rEnd: 0.036})
        for (const y of [0.22, 0.44]) b.ring(0.046, 0.015, s * 0.17, y, 0.02, {c: seat, rx: PI / 2, n: 6, m: 3})
      }

      // Iconic round showman belly containing the marble run
      disc(b, 0.36, 0.14, 0, 0.93, 0.06, mag, {rx: PI / 2, n: 14})
      b.ring(0.36, 0.032, 0, 0.93, -0.02, {c: brass, n: 12, m: 3})
      disc(b, 0.3, 0.02, 0, 0.93, -0.015, dark, {rx: PI / 2, n: 12})
      for (let i = 0; i < 4; i++)
        b.box(0.3, 0.022, 0.06, i % 2 ? 0.07 : -0.07, 1.11 - i * 0.12, -0.045, {c: brass, rz: i % 2 ? 0.22 : -0.22})
      b.box(0.18, 0.068, 0.068, 0, 0.67, -0.05, {c: L.pop})

      // DESIGNED BACK: tailored showman swallowtail coat, rear belt, & brass buttons!
      b.box(0.46, 0.42, 0.08, 0, 0.94, 0.15, {c: plum})
      for (const s of [-1, 1]) {
        b.slab([[0, 0], [s * 0.18, -0.04], [s * 0.14, -0.34], [s * 0.02, -0.26]], 0.032, s * 0.02, 0.76, 0.18, {
          c: dark,
          rx: 0.14,
        })
        b.ball(0.024, s * 0.08, 0.88, 0.2, {c: '#ffd166', gem: true})
        b.ball(0.024, s * 0.08, 0.98, 0.2, {c: '#ffd166', gem: true})
      }
      b.box(0.38, 0.055, 0.03, 0, 0.78, 0.195, {c: brass})

      loft(
        b,
        [
          {y: 1.24, z: 0.05, rx: 0.14, rz: 0.11, c: CREAM},
          {y: 1.35, z: 0.04, rx: 0.17, rz: 0.14, c: seat},
          {y: 1.46, z: 0.05, rx: 0.14, rz: 0.12, c: seat},
        ],
        {n: 7},
      )
      socketEye(b, -0.085, 1.39, -0.085, 0.042, {side: -1, socket: dark, lid: plum, brow: dark, mood: 'happy'})
      socketEye(b, 0.085, 1.39, -0.085, 0.042, {side: 1, socket: dark, lid: plum, brow: dark, mood: 'happy'})
      socketEye(b, 0, 1.44, -0.075, 0.038, {side: 0, socket: dark, lid: plum, brow: dark, mood: 'wide'})
      mouth(b, 0, 1.3, -0.095, 0.13, 0.028, {kind: 'grin', lip: dark, teeth: 3})
      lathe(b, [[0.1, 0], [0.065, 0.11], [0.001, 0.12]], L.pop, 0, 1.46, 0.08, {n: 7, rx: 0.18})

      for (const s of [-1, 1]) {
        arm(b, [[s * 0.28, 1.15, 0.05], [s * 0.46, 1.16, 0.0], [s * 0.45, 1.34, -0.04]], 0.034, seat, {
          cuff: CREAM,
          rEnd: 0.026,
        })
        hand(b, s * 0.45, 1.36, -0.05, {c: CREAM, side: s, s: 0.88})
      }
      arm(b, [[0.32, 0.88, 0.02], [0.4, 0.91, -0.05], [0.38, 0.93, -0.09]], 0.03, plum, {rEnd: 0.024})
      hand(b, 0.38, 0.93, -0.1, {c: CREAM, side: 1, s: 0.8})
      arm(b, [[-0.3, 0.72, 0.02], [-0.38, 0.7, -0.05], [-0.36, 0.68, -0.09]], 0.03, plum, {rEnd: 0.024})
      hand(b, -0.36, 0.68, -0.1, {c: CREAM, side: -1, s: 0.8})
    },
  },

  // 21. HELP (`trytop_help`) — Welcome wheel: continuous adorable Star Post alien sprite standing
  // solidly on the 0.80 m table behind its welcome wheel, holding up the wheel with both arms,
  // 5-point golden star-collar framing its smiling face (maxY <= 1.58 m!).
  help: {
    body: (b, L) => {
      const dark = L.wall[0]
      const teal = L.wall[1]
      const aqua = L.wall[2]
      const silver = L.metal[0]
      const pop = L.pop

      for (const s of [-1, 1]) {
        alienFoot(b, s * 0.13, 0.8, 0.07, {
          c: dark,
          sole: INK,
          trim: pop,
          kind: 'pad',
          side: s,
          ry: -s * 0.18,
          s: 0.78,
        })
      }

      loft(
        b,
        [
          {y: 0.84, z: 0.08, rx: 0.15, rz: 0.11, c: dark},
          {y: 1.04, z: 0.08, rx: 0.18, rz: 0.13, c: teal},
          {y: 1.24, z: 0.08, rx: 0.16, rz: 0.12, c: teal},
          {y: 1.37, z: 0.07, rx: 0.11, rz: 0.09, c: pop},
          {y: 1.46, z: 0.06, rx: 0.145, rz: 0.11, c: aqua},
          {y: 1.54, z: 0.06, rx: 0.095, rz: 0.085, c: aqua},
        ],
        {n: 8},
      )
      b.bar([[0, 1.24, 0.08], [0, 1.24, -0.05]], 0.04, {c: silver, n: 6, smooth: false})

      // 5-point golden STAR CREST behind head (y=1.42, r=0.165 -> maxY = 1.585 <= 1.60 m!) & star-cape on BACK
      star(b, 5, 0.165, 0, 1.42, 0.13, pop)
      b.slab([[-0.11, 0.18], [0.11, 0.18], [0.18, -0.22], [-0.18, -0.22]], 0.028, 0, 1.12, 0.2, {c: dark, rx: 0.16})
      star(b, 8, 0.09, 0, 1.14, 0.225, pop)

      // Wide welcoming eyes framing either side of the golden wheel pointer at [0, 1.54, -0.10]!
      eyePair(b, 0.072, 1.49, -0.035, 0.036, {socket: dark, lid: teal, brow: dark, mood: 'happy'})
      mouth(b, 0, 1.42, -0.035, 0.08, 0.02, {kind: 'smile', lip: dark})

      for (const s of [-1, 1]) {
        arm(
          b,
          [[s * 0.15, 1.28, 0.08], [s * 0.35, 1.28, 0.02], [s * 0.33, 1.22, -0.05]],
          0.032,
          aqua,
          {cuff: pop, rEnd: 0.026},
        )
        hand(b, s * 0.33, 1.22, -0.055, {c: CREAM, side: s, s: 0.8})
      }
    },
  },
}
