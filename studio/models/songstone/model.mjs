// Set 26 · Song stone — tall glowing crystal with one twisted edge, blooming collar of violet petals, warm gold ring & prongs, and a violet pedestal base carved with silver sound waves.
import {limb} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const VIOLET_DEEP = '#3e295a'
const VIOLET_MID = '#5d4282'
const PETAL_LIGHT = '#b88ae6'
const PETAL_BASE = '#7e54b2'
const GOLD = '#eab840'
const SILVER = '#cfd6dc'
const GREEN_ACCENT = '#1b645c'
const CRYSTAL_BOT = '#56c2c8'
const CRYSTAL_TOP = '#d8faf8'

// Tall 6-sided crystal spire with ONE gracefully twisted edge (CCW outward winding!)
function twistedCrystal(b) {
  const N = 6
  const levels = [
    {y: 0.48, r: 0.145, twist: 0.0, col: CRYSTAL_BOT},
    {y: 0.72, r: 0.165, twist: 0.24, col: sunlit(CRYSTAL_BOT, 0.14)},
    {y: 0.96, r: 0.155, twist: 0.48, col: sunlit(CRYSTAL_BOT, 0.28)},
    {y: 1.14, r: 0.095, twist: 0.68, col: CRYSTAL_TOP},
  ]
  const tip = [0, 1.3, 0]
  const pt = (li, i) => {
    const lv = levels[li]
    // Edge 0 twists gracefully up the crystal face; other edges stay crisp & architectural!
    const a = (i / N) * PI * 2 + (i === 0 ? lv.twist : i === 1 ? lv.twist * 0.25 : 0)
    const rad = i === 0 ? lv.r * 1.12 : lv.r
    return [sin(a) * rad, lv.y, cos(a) * rad]
  }
  const quad = (p0, p1, p2, p3, c) => {
    b.tri(p0, p1, p2, {c, glow: true})
    b.tri(p0, p2, p3, {c, glow: true})
  }
  for (let li = 0; li < levels.length - 1; li++) {
    for (let i = 0; i < N; i++) {
      const ni = (i + 1) % N
      const p00 = pt(li, i), p01 = pt(li, ni)
      const p10 = pt(li + 1, i), p11 = pt(li + 1, ni)
      const col = i === 0 ? sunlit(levels[li + 1].col, 0.12) : levels[li].col
      quad(p00, p10, p11, p01, col)
    }
  }
  // Faceted glowing tip
  const topLi = levels.length - 1
  for (let i = 0; i < N; i++) {
    const ni = (i + 1) % N
    b.tri(pt(topLi, i), tip, pt(topLi, ni), {c: CRYSTAL_TOP, glow: true})
  }
}

export default b => {
  // 1. Sculpted violet pedestal base with dark-green foot accent (y = 0..0.52)
  b.lathe([
    [0.24, 0.0],
    [0.26, 0.07],
    [0.2, 0.15],
    [0.18, 0.44],
    [0.23, 0.5],
    [0, 0.52],
  ], 0, 0, 0, {n: 10, c: [VIOLET_DEEP, VIOLET_MID]})
  b.ring(0.245, 0.018, 0, 0.06, 0, {n: 10, m: 3, rx: PI / 2, c: GREEN_ACCENT})

  // Carved silver sound-wave ribbon undulating all the way around the base waist!
  const wavePts = []
  const wN = 14
  for (let i = 0; i <= wN; i++) {
    const a = (i / wN) * PI * 2
    const wy = 0.29 + sin(a * 3) * 0.055
    wavePts.push([sin(a) * 0.195, wy, cos(a) * 0.195])
  }
  limb(b, wavePts, wavePts.map(() => 0.018), {n: 4, c: SILVER})

  // 2. Chunky warm-gold ring around the calyx + 4 curved gold prongs cradling the crystal
  b.ring(0.235, 0.032, 0, 0.5, 0, {n: 10, m: 4, rx: PI / 2, c: [shaded(GOLD, 0.1), sunlit(GOLD, 0.14)]})
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI * 2 + PI / 4
    const ca = cos(a), sa = sin(a)
    limb(b, [
      [sa * 0.22, 0.5, ca * 0.22],
      [sa * 0.25, 0.66, ca * 0.25],
      [sa * 0.18, 0.8, ca * 0.18],
    ], [0.022, 0.02, 0.014], {n: 4, c: GOLD})
  }

  // 3. Blooming collar of 6 sculpted violet petals surrounding the crystal base
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    b.at(sin(a) * 0.16, 0.58, cos(a) * 0.16, a, () => {
      b.lathe([[0.055, -0.08], [0.072, 0.06], [0.045, 0.18], [0, 0.24]], 0, 0, 0, {
        n: 5,
        rx: 0.24,
        s: [1.0, 1.0, 0.55],
        c: [PETAL_BASE, PETAL_LIGHT],
      })
    })
  }

  // 4. Tall glowing singing crystal with one twisted edge (reaches y = 1.30m!)
  twistedCrystal(b)
}
