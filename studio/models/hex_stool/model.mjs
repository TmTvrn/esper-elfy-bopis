import {limb} from 'parts'

const SEAT_TOP = '#ff63a8'
const SEAT_SIDE = '#c9367b'
const STEM_LIGHT = '#d6458c'
const STEM_DARK = '#6e1d57'
const FOOT_DARK = '#471540'
const GLOW_CYAN = '#5ef7ed'

export default b => {
  // 1. Six-sided pinched-waist pedestal (same family as stool, floating hub supported by 3 feet)
  b.lathe([
    [0.00, 0.08],
    [0.10, 0.10],
    [0.055, 0.24], // pinched hourglass waist
    [0.18, 0.445], // flared hex cup under lit ring
    [0.00, 0.445],
  ], 0, 0, 0, {n: 6, c: [STEM_DARK, STEM_LIGHT]})

  // 2. Glowing hexagonal cyan lit ring directly under the seat
  b.cyl(0.245, 0.034, 0, 0.462, 0, {n: 6, c: GLOW_CYAN, glow: true})

  // 3. Six-sided plush cushioned top (exact seat height y = 0.54 m)
  b.lathe([
    [0.21, 0.476],
    [0.255, 0.514],
    [0.20, 0.540],
    [0.00, 0.540],
  ], 0, 0, 0, {n: 6, c: [SEAT_SIDE, SEAT_TOP]})

  // 4. Three splayed architectural tripod feet resting cleanly on y = 0
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2
    const sx = Math.sin(a), sz = Math.cos(a)
    limb(b, [
      [sx * 0.04, 0.15, sz * 0.04],
      [sx * 0.16, 0.095, sz * 0.16],
      [sx * 0.21, 0.018, sz * 0.21],
    ], [0.055, 0.046, 0.034], {n: 4, c: [FOOT_DARK, STEM_DARK]})
  }
}
