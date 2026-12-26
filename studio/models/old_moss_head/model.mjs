import {loft, limb, leaf, tuft} from 'parts'
import {PI, tau, sin, cos, sunlit, shaded} from 'kit'

const SKIN_TOP = '#72c7a1'
const SKIN_MID = '#56a686'
const SKIN_DEEP = '#397864'
const SKIN_DARK = '#255246'
const MUZZLE = '#91dbb8'
const CHIN = '#d4ab87'
const EAR_IN = '#f2bda9'
const CHEEK = '#ed919c'
const CREASE = '#1c2b29'
const MOSS_D = '#2d6138'
const MOSS_M = '#4f9644'
const MOSS_L = '#82c957'
const MOSS_TIP = '#ace374'
const STONE_A = '#8c949e'
const STONE_B = '#67707a'
const STONE_C = '#aba394'
const PEBBLE = '#e4f0ea'
const ANTENNA_TIP = '#ffadc7'

export default b => {
  b.at(0, -0.03, 0, 0, () => {
    // 1. Ancient sleeping cranium — flat grounded base at y = 0 (-0.03 world), broad boulder-like mass
    loft(
      b,
      [
        [0.0, 1.66, 1.56, 0.25],
        [0.36, 1.98, 1.88, 0.2],
        [0.95, 2.08, 1.95, 0.18],
        [1.55, 1.86, 1.74, 0.2],
        [1.98, 1.38, 1.32, 0.24],
        [2.16, 0.78, 0.76, 0.28],
      ],
      {n: 14, c: [SKIN_DEEP, SKIN_MID, SKIN_MID, SKIN_TOP, SKIN_TOP]},
    )

    // 2. Broad flat muzzle extending forward along -z
    loft(
      b,
      [
        [0.04, 1.12, 0.72, -1.52],
        [0.24, 1.38, 0.88, -1.66],
        [0.64, 1.48, 0.94, -1.72],
        [1.02, 1.34, 0.82, -1.64],
        [1.16, 0.94, 0.56, -1.54],
      ],
      {n: 12, square: 0.35, c: [CHIN, SKIN_MID, MUZZLE, MUZZLE]},
    )

    // Slimmer warm sand-peach lower chin cushion (stays above y = 0)
    limb(
      b,
      [
        [-1.02, 0.24, -1.84],
        [-0.52, 0.16, -2.35],
        [0, 0.15, -2.46],
        [0.52, 0.16, -2.35],
        [1.02, 0.24, -1.84],
      ],
      [0.11, 0.14, 0.145, 0.14, 0.11],
      {n: 6, c: CHIN, flat: 0.55},
    )

    // Peaceful sleeping smile line across the broad muzzle
    limb(
      b,
      [
        [-1.14, 0.42, -1.9],
        [-0.6, 0.28, -2.46],
        [0, 0.25, -2.59],
        [0.6, 0.28, -2.46],
        [1.14, 0.42, -1.9],
      ],
      [0.048, 0.06, 0.064, 0.06, 0.048],
      {n: 5, c: CREASE},
    )

    // Wide gentle nostrils + rosy cheek blushes
    for (const s of [-1, 1]) {
      b.ball(0.14, s * 0.44, 0.76, -2.46, {s: [1.3, 0.75, 0.8], detail: 0, c: SKIN_DARK})
      b.ball(0.16, s * 0.46, 0.84, -2.36, {s: [1.35, 0.8, 0.9], detail: 0, c: sunlit(MUZZLE, 0.12)})
      b.ball(0.15, s * 1.24, 0.56, -1.92, {s: [0.85, 0.72, 0.55], detail: 0, c: CHEEK})
    }

    // 3. Closed eyes with deep heavy sculpted lids
    for (const s of [-1, 1]) {
      const ex = s * 0.82
      const ey = 1.38
      const ez = -1.26
      b.ball(0.56, ex, ey + 0.04, ez + 0.12, {s: [1.18, 0.92, 0.85], detail: 1, c: SKIN_MID})
      b.ball(0.46, ex, ey + 0.02, ez - 0.1, {s: [1.12, 0.82, 0.78], detail: 1, c: sunlit(SKIN_TOP, 0.1)})
      // Deep overhanging brow fold above lid
      limb(
        b,
        [
          [ex - s * 0.44, ey + 0.22, ez - 0.18],
          [ex - s * 0.1, ey + 0.43, ez - 0.34],
          [ex + s * 0.34, ey + 0.33, ez - 0.24],
          [ex + s * 0.52, ey + 0.12, ez - 0.02],
        ],
        [0.11, 0.165, 0.15, 0.1],
        {n: 6, c: SKIN_DEEP},
      )
      // Lower eyelid pouch
      limb(
        b,
        [
          [ex - s * 0.38, ey - 0.18, ez - 0.22],
          [ex, ey - 0.28, ez - 0.38],
          [ex + s * 0.42, ey - 0.16, ez - 0.18],
        ],
        [0.09, 0.12, 0.09],
        {n: 5, c: SKIN_MID},
      )
      // Dark closed-eye lash crease curving peacefully downward with subtle outer lash flick
      limb(
        b,
        [
          [ex - s * 0.44, ey - 0.02, ez - 0.28],
          [ex - s * 0.12, ey - 0.16, ez - 0.46],
          [ex + s * 0.24, ey - 0.12, ez - 0.42],
          [ex + s * 0.52, ey + 0.06, ez - 0.18],
        ],
        [0.046, 0.064, 0.062, 0.04],
        {n: 5, c: CREASE},
      )
    }

    // 4. Drooping ears with ragged, notched ancient edges (reaching ±3.18 m)
    for (const s of [-1, 1]) {
      b.ball(0.46, s * 1.72, 1.38, 0.05, {s: [0.85, 1.0, 1.15], detail: 0, c: SKIN_DEEP})
      limb(
        b,
        [
          [s * 1.65, 1.44, 0.05],
          [s * 2.25, 1.38, 0.08],
          [s * 2.78, 1.18, 0.16],
          [s * 3.16, 0.92, 0.24],
        ],
        [0.34, 0.3, 0.22, 0.12],
        {n: 6, c: [SKIN_MID, SKIN_TOP, SKIN_TOP], flat: 0.45},
      )
      limb(
        b,
        [
          [s * 1.85, 1.36, -0.08],
          [s * 2.42, 1.26, -0.02],
          [s * 2.88, 1.06, 0.08],
        ],
        [0.22, 0.2, 0.13],
        {n: 5, c: EAR_IN, flat: 0.35},
      )
      // Ragged, notched ancient ear fringes along trailing & lower edge
      const rags = [
        [s * 1.98, 1.32, 0.26, s * 2.18, 1.02, 0.56, 0.2, SKIN_DEEP],
        [s * 2.34, 1.22, 0.28, s * 2.58, 0.88, 0.58, 0.21, SKIN_MID],
        [s * 2.68, 1.08, 0.3, s * 2.98, 0.74, 0.56, 0.19, SKIN_TOP],
        [s * 2.95, 0.96, 0.26, s * 3.24, 0.68, 0.42, 0.15, SKIN_DEEP],
        [s * 2.15, 1.48, 0.1, s * 2.48, 1.56, 0.22, 0.17, MOSS_M],
      ]
      for (const [rx, ry, rz, tx, ty, tz, w, col] of rags) {
        leaf(b, [rx, ry, rz], [tx, ty, tz], w, {c: col, back: SKIN_DARK, sag: 0.35})
      }
    }

    // 5. Twin curving feeler-antennae with glowing pink blossom tips
    for (const s of [-1, 1]) {
      const aPts = [
        [s * 0.44, 1.95, -0.22],
        [s * 0.52, 2.52, -0.35],
        [s * 0.58, 2.86, -0.68],
        [s * 0.62, 2.84, -1.02],
      ]
      limb(b, aPts, [0.095, 0.068, 0.054, 0.046], {n: 6, c: [SKIN_MID, MUZZLE, MUZZLE]})
      const tip = aPts.at(-1)
      b.ball(0.19, tip[0], tip[1], tip[2] - 0.05, {detail: 1, c: ANTENNA_TIP, glow: true})
    }

    // 6. Layered moss with thick edges draping over the skull and cascading down the back!
    // Layer 1 (broad lower back mantle — thick overhanging stepped edge)
    loft(
      b,
      [
        [0.98, 1.68, 1.3, 0.84],
        [1.24, 1.74, 1.36, 0.86],
        [1.62, 1.56, 1.24, 0.74],
        [1.92, 1.14, 0.96, 0.54],
      ],
      {n: 12, c: [MOSS_D, MOSS_D, MOSS_M]},
    )
    // Layer 2 (crown moss cap with thick stepped rim)
    loft(
      b,
      [
        [1.76, 1.44, 1.28, 0.22],
        [1.98, 1.5, 1.34, 0.22],
        [2.18, 1.24, 1.14, 0.24],
        [2.3, 0.78, 0.72, 0.26],
      ],
      {n: 12, c: [MOSS_D, MOSS_M, MOSS_L]},
    )
    // Layer 3 (sculpted overlapping moss pads with thick drooping edges across flanks, brow & lower back)
    const mossPads = [
      [-1.08, 1.68, 0.62, 0.68, 0.28, 0.72, MOSS_M],
      [1.12, 1.64, 0.56, 0.66, 0.28, 0.7, MOSS_M],
      [-0.55, 2.02, -0.35, 0.64, 0.25, 0.55, MOSS_L],
      [0.58, 2.0, -0.32, 0.62, 0.25, 0.53, MOSS_L],
      [0.0, 1.48, 1.6, 0.98, 0.36, 0.7, MOSS_D],
      [-0.88, 1.08, 1.48, 0.68, 0.32, 0.6, MOSS_M],
      [0.9, 1.1, 1.45, 0.66, 0.32, 0.6, MOSS_M],
      // Lower cascading mossy bank ledges on the back
      [-0.45, 0.68, 1.72, 0.76, 0.28, 0.48, MOSS_D],
      [0.48, 0.72, 1.7, 0.74, 0.28, 0.48, MOSS_M],
    ]
    for (const [mx, my, mz, mw, mh, md, col] of mossPads) {
      loft(
        b,
        [
          [my - mh * 0.5, mw * 0.88, md * 0.88, mz, mx],
          [my, mw, md, mz, mx],
          [my + mh * 0.55, mw * 0.68, md * 0.68, mz, mx],
        ],
        {n: 8, c: [shaded(col, 0.2), col]},
      )
    }

    // 7. Small lakeside ferns sprouting from the layered moss crevices (crown + back)
    tuft(b, -0.78, 2.06, 0.42, {count: 6, long: 0.58, wide: 0.13, lean: 0.55, c: [MOSS_M, MOSS_L, MOSS_TIP], seed: 1})
    tuft(b, 0.82, 2.02, 0.48, {count: 6, long: 0.55, wide: 0.12, lean: 0.58, c: [MOSS_D, MOSS_L, MOSS_TIP], seed: 2})
    tuft(b, 0.04, 2.24, 0.38, {count: 5, long: 0.5, wide: 0.11, lean: 0.48, c: [MOSS_L, MOSS_TIP], seed: 3})
    tuft(b, -1.16, 1.36, 1.38, {count: 5, long: 0.5, wide: 0.12, lean: 0.65, c: [MOSS_M, MOSS_L, MOSS_TIP], seed: 4})
    tuft(b, 1.18, 1.34, 1.34, {count: 5, long: 0.48, wide: 0.12, lean: 0.65, c: [MOSS_D, MOSS_L, MOSS_TIP], seed: 5})
    tuft(b, -0.68, 0.82, 1.88, {count: 5, long: 0.46, wide: 0.11, lean: 0.72, c: [MOSS_L, MOSS_TIP], seed: 6})
    tuft(b, 0.72, 0.84, 1.85, {count: 5, long: 0.46, wide: 0.11, lean: 0.72, c: [MOSS_M, MOSS_TIP], seed: 7})

    // 8. One charming nest of stones nestled in the mossy back (+z)
    const nx = 0.05
    const ny = 1.58
    const nz = 1.54
    b.ring(0.58, 0.14, nx, ny, nz, {rx: PI / 2 - 0.55, n: 10, m: 5, c: MOSS_D})
    const stoneCols = [STONE_A, STONE_B, STONE_C]
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      const r = 0.5 + (i % 2) * 0.06
      const sx = nx + cos(a) * r
      const sy = ny + sin(a) * r * 0.52 + 0.06
      const sz = nz + sin(a) * r * 0.84
      b.ball(0.2 + (i % 3) * 0.03, sx, sy, sz, {
        s: [1.18, 0.78, 1.05],
        ry: a,
        detail: 0,
        c: stoneCols[i % stoneCols.length],
      })
    }
    // 3 smooth pale-celadon keepsake pebbles cradled inside the stone nest
    b.ball(0.18, nx - 0.15, ny + 0.06, nz + 0.05, {s: [1.15, 0.82, 0.95], detail: 0, c: PEBBLE})
    b.ball(0.16, nx + 0.16, ny + 0.04, nz + 0.08, {s: [1.0, 0.8, 1.12], detail: 0, c: sunlit(PEBBLE, 0.15)})
    b.ball(0.15, nx + 0.02, ny + 0.12, nz - 0.1, {s: [1.05, 0.85, 0.92], detail: 0, c: STONE_C})
  })
}
