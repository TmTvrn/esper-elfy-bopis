import {limb} from 'parts'

const BASE = '#593670'
const BASE_HI = '#744b8f'
const GOLD = '#ebb63a'
const GOLD_HI = '#ffd966'
const GOLD_DARK = '#b3801b'
const CORD = '#d9526f'
const TAG = '#fcf4e3'
const TAG_INK = '#4a3d52'
const STONE = '#ccf6ff'
const STONE_CORE = '#8cf2ff'

export default b => {
  // === VELVET-PLUM DISPLAY PLINTH (floor at y = 0.00) ===
  b.box(0.088, 0.018, 0.056, 0, 0.009, 0, {c: BASE})
  b.box(0.078, 0.007, 0.048, 0, 0.021, 0, {c: BASE_HI})
  b.cyl(0.015, 0.008, 0, 0.028, 0, {n: 8, c: GOLD_DARK})
  // Miniature brass plaque on front of plinth
  b.box(0.036, 0.009, 0.004, 0, 0.010, -0.029, {c: GOLD_HI})

  // === ANTIQUE GOLD KEY SHAFT & TURNED NECK COLLARS ===
  b.cyl(0.0085, 0.122, 0, 0.088, 0, {n: 8, c: GOLD})
  b.cyl(0.014, 0.007, 0, 0.134, 0, {n: 8, c: GOLD_HI})
  b.cyl(0.012, 0.006, 0, 0.144, 0, {n: 8, c: GOLD_DARK})

  // === KEY TEETH THAT FORM A SMALL SMILE (+x side, y = 0.052 to 0.102) ===
  b.box(0.024, 0.008, 0.009, 0.018, 0.094, 0, {c: GOLD_HI})
  b.box(0.010, 0.008, 0.011, 0.026, 0.094, 0, {c: GOLD_DARK})
  b.box(0.018, 0.008, 0.009, 0.015, 0.078, 0, {c: GOLD})
  // Curved smile tooth arc at bottom of bit
  b.box(0.022, 0.007, 0.009, 0.016, 0.060, 0, {c: GOLD_HI, rz: 0.12})
  b.box(0.018, 0.007, 0.009, 0.032, 0.064, 0, {c: GOLD_HI, rz: 0.48})
  b.box(0.008, 0.012, 0.009, 0.038, 0.072, 0, {c: GOLD_HI, rz: -0.15})

  // === HANDLE SHAPED LIKE A CLOSED ALMOND EYE (y = 0.150 to 0.236) ===
  const upperLid = []
  const lowerLid = []
  const lidR = []
  for (let i = 0; i <= 10; i++) {
    const t = i / 10
    const x = -0.052 + t * 0.104
    const arch = Math.sin(t * Math.PI) * 0.036
    upperLid.push([x, 0.192 + arch, 0])
    lowerLid.push([x, 0.192 - arch, 0])
    lidR.push(0.0065 + Math.sin(t * Math.PI) * 0.002)
  }
  limb(b, upperLid, lidR, {n: 6, c: GOLD})
  limb(b, lowerLid, lidR, {n: 6, c: GOLD})
  // 5 graceful downward-sweeping eyelashes along the closed lower lid
  const lashes = [
    [-0.042, 0.168, 0.72],
    [-0.024, 0.155, 0.36],
    [0.024, 0.155, -0.36],
    [0.042, 0.168, -0.72],
  ]
  for (const [lx, ly, lrz] of lashes) {
    b.box(0.0045, 0.015, 0.005, lx, ly, 0, {c: GOLD_HI, rz: lrz})
  }

  // === CLEAR STONE HANGING FREE INSIDE THE EYE RING ===
  // Fine golden suspension thread from top inner arch
  b.cyl(0.0018, 0.024, 0, 0.214, 0, {n: 4, c: GOLD_HI})
  // Faceted clear glass crystal + luminous inner glint
  b.ball(0.016, 0, 0.190, 0, {c: STONE, glass: true, s: [0.88, 1.18, 0.88], detail: 0})
  b.ball(0.007, 0, 0.190, 0, {c: STONE_CORE, glow: true, s: [0.85, 1.15, 0.85], detail: 0})

  // === PAPER TAG ON A CORAL CORD TIED TO THE NECK (-x side) ===
  limb(b, [
    [0.000, 0.136, -0.010],
    [-0.018, 0.132, -0.008],
    [-0.034, 0.118, -0.004],
    [-0.038, 0.098, 0.000],
  ], [0.0028, 0.0025, 0.0025, 0.0025], {n: 4, c: CORD})
  // Cream parchment tag dangling cleanly on the left
  b.at(-0.040, 0.076, 0, 0.18, () => {
    b.box(0.026, 0.038, 0.005, 0, 0, 0, {c: TAG, rz: -0.14})
    // Tag brass eyelet & ink text lines on both sides
    b.cyl(0.004, 0.006, 0.002, 0.014, 0, {n: 6, c: GOLD_DARK, rx: Math.PI / 2})
    b.box(0.015, 0.003, 0.006, -0.001, 0.002, 0, {c: TAG_INK, rz: -0.14})
    b.box(0.011, 0.003, 0.006, -0.002, -0.006, 0, {c: TAG_INK, rz: -0.14})
  })
}
