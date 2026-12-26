import {loft, limb} from 'parts'

const BARK_DARK = '#593324'
const BARK_MID = '#875238'
const BARK_LIGHT = '#a86c4a'

const LEAF_UNDER_DEEP = '#1f5e4b'
const LEAF_UNDER_MID = '#2c7a5c'
const LEAF_TOP_BRIGHT = '#bce86e'
const LEAF_TOP_MID = '#86d96c'
const LEAF_TOP_JADE = '#5ec472'

export default b => {
  // 1. Bending trunk thickened cleanly at a horizontal y = 0 foot, forking twice
  loft(b, [
    [0.00, 0.40, 0.36,  0.00,  0.00], // flat grounded flared foot on y = 0
    [0.60, 0.24, 0.22,  0.03, -0.05],
    [1.75, 0.19, 0.18, -0.05,  0.08],
    [2.85, 0.16, 0.16, -0.04,  0.16],
  ], {n: 5, c: [BARK_DARK, BARK_MID]})

  // Fork 1A: lower-left branch sweeping out to cushion 1
  limb(b, [
    [ 0.14, 2.78, -0.03],
    [-0.56, 3.35,  0.18],
    [-1.18, 3.85,  0.34],
  ], [0.14, 0.10, 0.06], {n: 4, c: [BARK_MID, BARK_LIGHT]})

  // Fork 1B: main upper trunk curving up to second fork at y = 4.30
  limb(b, [
    [ 0.16, 2.82, -0.04],
    [ 0.32, 3.60, -0.14],
    [ 0.24, 4.30, -0.08],
  ], [0.15, 0.13, 0.11], {n: 4, c: [BARK_MID, BARK_LIGHT]})

  // Short forward twig for cushion 2
  limb(b, [
    [ 0.26, 3.42, -0.14],
    [ 0.18, 3.72, -0.72],
  ], [0.085, 0.05], {n: 4, c: BARK_MID})

  // Fork 2A: right-side branch sweeping out to cushion 3
  limb(b, [
    [ 0.24, 4.24, -0.08],
    [ 0.80, 4.44, -0.18],
    [ 1.28, 4.66, -0.22],
  ], [0.10, 0.08, 0.05], {n: 4, c: [BARK_MID, BARK_LIGHT]})

  // Fork 2B: crown leader rising to high cushion 5 + short rear offshoot to cushion 4
  limb(b, [
    [ 0.24, 4.26, -0.08],
    [ 0.04, 5.02,  0.04],
    [-0.08, 5.70, -0.04],
  ], [0.10, 0.08, 0.05], {n: 4, c: [BARK_MID, BARK_LIGHT]})
  limb(b, [
    [ 0.06, 4.78,  0.06],
    [-0.32, 5.05,  0.56],
  ], [0.07, 0.045], {n: 4, c: BARK_MID})

  // Helper: flat-bottomed cloud cushion with dark flat underside & bright sunlit top
  const cloud = (x, y, z, rx, rz, h, underCol, topCol, turn, sides = 6) => {
    b.at(x, y, z, turn, () => {
      loft(b, [
        [0.00, rx * 0.86, rz * 0.86],
        [h * 0.24, rx, rz],
        [h * 0.78, rx * 0.68, rz * 0.68],
        [h, rx * 0.16, rz * 0.16],
      ], {n: sides, c: [underCol, topCol]})
    })
  }

  // 2. Five flat-bottomed leaf cushions spaced asymmetrically with clear air gaps to see through!
  cloud(-1.16, 3.70,  0.34, 0.98, 0.84, 0.84, LEAF_UNDER_DEEP, LEAF_TOP_MID, 0.3, 6)
  cloud( 0.16, 3.58, -0.76, 0.82, 0.70, 0.72, LEAF_UNDER_DEEP, LEAF_TOP_BRIGHT, -0.4, 6)
  cloud( 1.24, 4.50, -0.22, 0.96, 0.82, 0.84, LEAF_UNDER_MID,  LEAF_TOP_BRIGHT, 0.6, 6)
  cloud(-0.34, 4.92,  0.56, 0.90, 0.76, 0.80, LEAF_UNDER_DEEP, LEAF_TOP_MID, -0.2, 6)
  cloud(-0.06, 5.56, -0.06, 1.12, 0.94, 0.98, LEAF_UNDER_MID,  LEAF_TOP_BRIGHT, 0.15, 7)
}
