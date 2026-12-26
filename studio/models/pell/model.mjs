import {loft, limb, eye, hand, shoe, cuff} from 'parts'

const SKIN = '#f788ad'
const SKIN_DARK = '#d95d88'
const SKIN_HI = '#ffadc8'
const TEAL = '#2c8294'
const TEAL_DARK = '#1c5c6b'
const TEAL_HI = '#47abc0'
const GOLD = '#f0bd35'
const GOLD_DARK = '#c49218'
const CREAM = '#f7f4ec'
const SOCK_PINK = '#e35487'
const STRAP = '#4a3529'
const PURPLE = '#7550b5'
const ORANGE = '#f09826'
const MINT = '#30b57c'
const BERRY = '#f04f7f'
const BROW = '#2a1d3d'

function buildBody(b) {
  // === LONG LEGS WITH BENT KNEES & FOLDED STRIPED SOCKS (floor at y = 0) ===
  for (const s of [-1, 1]) {
    const footX = s * 0.16
    const footZ = -0.02
    const kneeX = s * 0.165
    const kneeY = 0.68
    const kneeZ = -0.095
    const hipX = s * 0.135
    const hipY = 1.24
    const hipZ = 0.02

    shoe(b, footX, 0, footZ, {s: 1.05, c: GOLD, sole: GOLD_DARK, cuff: CREAM, turn: -s * 0.12})

    // Striped lower leg with sculpted slouched sock folds
    const bands = [
      {t0: 0.08, t1: 0.22, c: SOCK_PINK, r0: 0.048, r1: 0.036},
      {t0: 0.22, t1: 0.32, c: CREAM, r0: 0.045, r1: 0.036},
      {t0: 0.32, t1: 0.48, c: SOCK_PINK, r0: 0.040, r1: 0.036},
      {t0: 0.48, t1: 0.58, c: CREAM, r0: 0.044, r1: 0.036},
      {t0: 0.58, t1: 0.67, c: SOCK_PINK, r0: 0.046, r1: 0.048},
    ]
    for (const bd of bands) {
      const f0 = (bd.t0 - 0.08) / (kneeY - 0.08)
      const f1 = (bd.t1 - 0.08) / (kneeY - 0.08)
      const p0 = [footX + (kneeX - footX) * f0, bd.t0, footZ + (kneeZ - footZ) * f0]
      const p1 = [footX + (kneeX - footX) * f1, bd.t1, footZ + (kneeZ - footZ) * f1]
      limb(b, [p0, p1], [bd.r0, bd.r1], {n: 7, c: bd.c})
    }
    // Distinct bunched sock folds at ankle and top of sock
    b.ring(0.046, 0.014, footX, 0.145, footZ - 0.008, {n: 8, m: 4, c: CREAM, rx: Math.PI / 2 + 0.12})
    b.ring(0.046, 0.014, kneeX, 0.615, kneeZ + 0.008, {n: 8, m: 4, c: SOCK_PINK, rx: Math.PI / 2 - 0.12})
    // Folded gold kneepad at bent knee
    b.ball(0.052, kneeX, kneeY, kneeZ, {c: GOLD, s: [1.0, 0.95, 1.05], detail: 1})

    // Upper teal leg angling back to hip (lively bent-knee stance)
    limb(b, [[kneeX, kneeY, kneeZ], [hipX, hipY, hipZ]], [0.044, 0.054], {n: 7, c: [TEAL_DARK, TEAL]})
  }

  // === SLIGHTLY FORWARD-LEANING TORSO ===
  loft(b, [
    [1.20, 0.17, 0.14, 0.02],
    [1.30, 0.21, 0.18, 0.0],
    [1.46, 0.215, 0.185, -0.025],
    [1.58, 0.185, 0.16, -0.045],
    [1.68, 0.11, 0.10, -0.06],
  ], {n: 12, c: [TEAL_DARK, TEAL_HI]})
  loft(b, [
    [1.57, 0.188, 0.162, -0.044],
    [1.64, 0.145, 0.13, -0.054],
    [1.70, 0.095, 0.09, -0.062],
  ], {n: 10, c: SKIN})

  // Gold waist belt + pouch on hip
  loft(b, [
    [1.30, 0.222, 0.192, 0.0],
    [1.335, 0.226, 0.196, -0.004],
    [1.365, 0.220, 0.190, -0.008],
  ], {n: 12, c: [GOLD_DARK, GOLD]})
  b.chamfer(0.075, 0.095, 0.065, 0.225, 1.28, -0.02, {r: 0.015, c: GOLD})
  b.box(0.078, 0.028, 0.068, 0.225, 1.325, -0.02, {c: STRAP})

  // Rainbow delivery barcode badge on front chest
  b.chamfer(0.14, 0.085, 0.024, 0, 1.43, -0.20, {r: 0.008, c: CREAM})
  const bars = ['#e84d5b', '#f2a629', '#3ec47b', '#388ee0', '#8c54c7']
  for (let i = 0; i < bars.length; i++) {
    b.box(0.016, 0.052, 0.010, -0.044 + i * 0.022, 1.43, -0.212, {c: bars[i]})
  }

  // === STRIPED ARMS WITH BENT ELBOWS & HANDS ===
  const rPts = [[0.18, 1.56, -0.04], [0.35, 1.26, -0.01], [0.45, 0.96, -0.10]]
  const lPts = [[-0.18, 1.56, -0.04], [-0.34, 1.28, -0.04], [-0.20, 1.38, -0.22]]

  for (const [side, pts] of [[1, rPts], [-1, lPts]]) {
    const [sh, el, wr] = pts
    for (let i = 0; i < 3; i++) {
      const f0 = i / 3, f1 = (i + 1) / 3
      const p0 = [sh[0] + (el[0] - sh[0]) * f0, sh[1] + (el[1] - sh[1]) * f0, sh[2] + (el[2] - sh[2]) * f0]
      const p1 = [sh[0] + (el[0] - sh[0]) * f1, sh[1] + (el[1] - sh[1]) * f1, sh[2] + (el[2] - sh[2]) * f1]
      limb(b, [p0, p1], [0.036, 0.032], {n: 6, c: i % 2 === 0 ? TEAL_HI : SKIN})
    }
    b.ball(0.034, el[0], el[1], el[2], {c: SKIN_HI, detail: 1})
    for (let i = 0; i < 3; i++) {
      const f0 = i / 3, f1 = (i + 1) / 3
      const p0 = [el[0] + (wr[0] - el[0]) * f0, el[1] + (wr[1] - el[1]) * f0, el[2] + (wr[2] - el[2]) * f0]
      const p1 = [el[0] + (wr[0] - el[0]) * f1, el[1] + (wr[1] - el[1]) * f1, el[2] + (wr[2] - el[2]) * f1]
      limb(b, [p0, p1], [0.030, 0.026], {n: 6, c: i % 2 === 0 ? SKIN : TEAL_HI})
    }
    hand(b, wr[0], wr[1], wr[2], side, {s: 0.90, c: SKIN, tip: SKIN_DARK, curl: side < 0 ? 0.8 : 0.4, rx: side < 0 ? -0.5 : 0.2})
  }

  // === REAL PARCEL CARRYING HARNESS & RACK ===
  b.chamfer(0.42, 0.042, 0.34, 0, 1.32, 0.29, {r: 0.01, c: [GOLD_DARK, GOLD], rx: 0.05})
  for (const s of [-1, 1]) {
    limb(b, [[s * 0.16, 1.32, 0.14], [s * 0.16, 2.30, 0.08]], [0.020, 0.018], {n: 5, c: GOLD})
    limb(b, [
      [s * 0.15, 1.34, 0.14],
      [s * 0.15, 1.63, 0.08],
      [s * 0.14, 1.64, -0.09],
      [s * 0.14, 1.48, -0.195],
      [s * 0.15, 1.33, -0.185],
    ], [0.020, 0.020, 0.020, 0.020, 0.020], {n: 5, c: STRAP, flat: 0.4})
    b.box(0.034, 0.034, 0.018, s * 0.14, 1.48, -0.205, {c: GOLD})
  }
  b.box(0.28, 0.026, 0.016, 0, 1.52, -0.192, {c: STRAP})

  // === FOUR VARIED PARCELS WITH DISTINCT RIBBONS, CORNERS & CINCH STRAPS ===
  // Parcel 1: purple with brass corner protectors & cross gold ribbon
  b.at(0, 1.51, 0.28, 0.02, () => {
    b.chamfer(0.44, 0.34, 0.32, 0, 0, 0, {r: 0.025, c: PURPLE, rx: 0.04})
    b.box(0.068, 0.352, 0.334, 0, 0, 0, {c: GOLD, rx: 0.04})
    b.box(0.452, 0.056, 0.334, 0, 0, 0, {c: GOLD, rx: 0.04})
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        b.box(0.062, 0.062, 0.062, sx * 0.20, sy * 0.145, 0.135, {c: GOLD_DARK, rx: 0.04})
      }
    }
  })
  // Parcel 2: tangerine orange with rounded corners, cream ribbon & shipping label
  b.at(0.01, 1.84, 0.26, -0.07, () => {
    b.chamfer(0.48, 0.32, 0.33, 0, 0, 0, {r: 0.042, c: ORANGE, rx: 0.04})
    b.box(0.062, 0.332, 0.342, 0, 0, 0, {c: CREAM, rx: 0.04})
    b.box(0.11, 0.08, 0.012, 0.13, 0.04, 0.168, {c: CREAM, rx: 0.04})
  })
  // Parcel 3: mint green with sharp corners, berry ribbon & hanging paper tag
  b.at(-0.015, 2.15, 0.25, 0.08, () => {
    b.chamfer(0.40, 0.30, 0.30, 0, 0, 0, {r: 0.012, c: MINT, rx: 0.04})
    b.box(0.058, 0.312, 0.312, 0, 0, 0, {c: BERRY, rx: 0.04})
    b.box(0.412, 0.048, 0.312, 0, 0, 0, {c: BERRY, rx: 0.04})
    b.box(0.08, 0.06, 0.012, -0.10, 0.05, 0.152, {c: GOLD, rx: 0.04})
    // Hanging cream parcel tag on side
    b.box(0.014, 0.085, 0.058, -0.215, -0.02, 0.04, {c: CREAM, rz: 0.22})
  })
  // Parcel 4: berry-pink gift box with gold ribbon & sculpted double-loop bow
  b.at(0.005, 2.42, 0.24, -0.05, () => {
    b.chamfer(0.32, 0.24, 0.26, 0, 0, 0, {r: 0.026, c: BERRY, rx: 0.04})
    b.box(0.054, 0.252, 0.272, 0, 0, 0, {c: GOLD, rx: 0.04})
    b.box(0.332, 0.252, 0.054, 0, 0, 0, {c: GOLD, rx: 0.04})
    b.ball(0.032, 0, 0.14, 0, {c: GOLD_DARK, detail: 1})
    for (const s of [-1, 1]) {
      b.ring(0.058, 0.016, s * 0.062, 0.175, 0, {n: 10, m: 4, c: GOLD, ry: s * 0.35, rz: s * 0.3})
    }
  })

  // Two leather cinch-straps wrapping around the parcel stack
  for (const cy of [1.68, 2.08]) {
    const cz = cy < 1.9 ? 0.27 : 0.25
    const cw = cy < 1.9 ? 0.245 : 0.225
    limb(b, [
      [-0.16, cy, 0.10],
      [-cw, cy, cz],
      [-cw, cy, cz + 0.18],
      [cw, cy, cz + 0.18],
      [cw, cy, cz],
      [0.16, cy, 0.10],
    ], [0.016, 0.016, 0.016, 0.016, 0.016, 0.016], {n: 4, c: STRAP, flat: 0.4})
    b.box(0.055, 0.042, 0.022, 0, cy, cz + 0.185, {c: GOLD})
  }
}

function buildHead(b) {
  limb(b, [[0, 1.66, -0.06], [0, 1.81, -0.075]], [0.054, 0.048], {n: 8, c: [SKIN_DARK, SKIN]})

  // Bright, friendly rounded pink alien head
  loft(b, [
    [1.77, 0.10, 0.095, -0.08],
    [1.85, 0.19, 0.17, -0.085],
    [1.95, 0.21, 0.185, -0.08],
    [2.05, 0.185, 0.17, -0.075],
    [2.12, 0.125, 0.115, -0.07],
    [2.16, 0.045, 0.045, -0.07],
  ], {n: 12, c: [SKIN, SKIN_HI]})

  // Larger expressive eyes, lifted cheerful brows, rosy cheeks, bright smile
  for (const s of [-1, 1]) {
    eye(b, s * 0.072, 1.965, -0.252, 0.055, {iris: '#23a6b3', white: '#fcfaf5', lid: 0.14, turn: s * 0.14})
    limb(b, [
      [s * 0.032, 2.038, -0.246],
      [s * 0.074, 2.056, -0.242],
      [s * 0.115, 2.032, -0.228],
    ], [0.009, 0.012, 0.008], {n: 4, c: BROW})
    b.ball(0.028, s * 0.132, 1.89, -0.228, {c: '#e65580', s: [1.25, 0.72, 0.5], detail: 1})
  }
  b.ball(0.044, 0, 1.858, -0.244, {c: '#26142e', s: [1.18, 0.72, 0.45], detail: 1})
  b.ball(0.024, 0, 1.845, -0.256, {c: '#ff96b0', s: [1.1, 0.55, 0.4], detail: 1})

  // Three playful yellow-tipped antennae
  const ants = [
    [[-0.08, 2.10, -0.07], [-0.17, 2.24, -0.09], [-0.21, 2.31, -0.10]],
    [[0, 2.13, -0.07], [0, 2.28, -0.08], [0, 2.38, -0.09]],
    [[0.08, 2.10, -0.07], [0.17, 2.24, -0.09], [0.21, 2.31, -0.10]],
  ]
  for (const pts of ants) {
    limb(b, pts, [0.020, 0.014, 0.012], {n: 5, c: SKIN_DARK})
    const tip = pts[2]
    b.ball(0.028, tip[0], tip[1], tip[2], {c: GOLD, detail: 1})
  }
}

export const parts = {
  body: {pivot: [0, 0, 0], build: buildBody},
  head: {pivot: [0, 1.72, -0.06], build: buildHead},
}
