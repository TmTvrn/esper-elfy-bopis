const CUSHION_TOP = '#c94c72'
const CUSHION_SIDE = '#872848'
const STEM_LIGHT = '#ebdbb9'
const STEM_DARK = '#8f724d'
const RING_BRASS = '#d9a446'
const BASE_IRON = '#363340'

export default b => {
  // 1. Sculpted pedestal with weighted base on y = 0, pinched waist, and flared seat cup
  b.lathe([
    [0.00, 0.00],
    [0.19, 0.00],
    [0.18, 0.055],
    [0.095, 0.14],
    [0.052, 0.27], // pinched waist
    [0.155, 0.442], // flared cup under cushion
    [0.00, 0.442],
  ], 0, 0, 0, {n: 8, c: [STEM_DARK, STEM_LIGHT]})

  // 2. Plump upholstered berry-crimson cushioned top (exact seat height y = 0.557 m)
  b.lathe([
    [0.155, 0.442],
    [0.22, 0.482],
    [0.215, 0.535],
    [0.16, 0.557],
    [0.00, 0.557],
  ], 0, 0, 0, {n: 8, c: [CUSHION_SIDE, CUSHION_TOP]})

  // 3. Sturdy brass foot ring (y = 0.20 m) on 4-way crossed iron spokes
  b.ring(0.20, 0.017, 0, 0.20, 0, {n: 8, m: 3, rx: Math.PI / 2, c: RING_BRASS})
  b.box(0.020, 0.018, 0.38, 0, 0.20, 0, {c: BASE_IRON})
  b.box(0.38, 0.018, 0.020, 0, 0.20, 0, {c: BASE_IRON})
}
