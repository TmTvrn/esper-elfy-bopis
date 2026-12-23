// The bins, bottle-fill station and planter of Seed Court.
import {sin, cos} from '../../core/scene-context.mjs'

export function buildSeedWaterStation({
  face,
  surface,
  plate,
  gold,
  sun,
  bronze,
  sides,
  ink,
  disc,
  line,
  cream,
  gem,
  leaf,
  tQuad,
  lathe,
  bevelLeaf,
  wine,
  berry,
  star,
}) {
  // =========================================================================
  // 3. RIGHT BINS & WATER STATION + OVERHANGING BLOOMING PLANTER (PL-N1 East)
  // Preserves existing BINS (u=-.65, y=1.28) and WATER (u=.15, y=1.50) signs
  // at v=.012, and keeps the Fire extinguisher at u=.75 completely free.
  // =========================================================================
  face(3.4, 50.3, Math.PI / 2)
  surface(3.394, 0.002, 5.488, 0.002, ['#063b4c', '#0e5d70', '#0a6476', '#1d7f89', '#0b4b60'], 7, 9)
  for (const y of [0.343, 1.716, 3.083, 4.441]) plate(0, y, 0.064, 3.396, 0.122, 0.064, gold, 0.018, '#fffbc2')
  // Vertical brass corner guard along the front edge facing Seed Court
  plate(-1.67, 2.74, 0.055, 0.075, 5.42, 0.055, gold, 0.016, sun)
  // Beveled bronze & gold brackets framing existing BINS and WATER signs (at v=.008 behind .012)
  for (const [u, y, w, h] of [[-0.65, 1.28, 1.047, 0.224], [0.15, 1.5, 0.851, 0.21]]) {
    plate(u, y, 0.008, w, h + 0.04, 0.004, bronze, 0.032, gold)
    for (const s of sides) plate(u + s * (w / 2 + 0.022), y, 0.048, 0.044, h, 0.046, gold, 0.016, sun)
  }
  // Clean colorful Plum/Amber Waste Bin (u=-.9) & Olive-Emerald/Lime Recycling Bin (u=-.4)
  for (const i of [0, 1]) {
    const u = -0.9 + 0.5 * i,
      c = i ? '#188f62' : '#4e2a70',
      cHi = i ? '#26ad7a' : '#683a8f',
      hood = i ? '#a6ec4b' : '#ff9d22'
    // Dark plinth shadow + faceted bin front panel + recessed lower service door
    plate(u, 0.03, 0.455, 0.49, 0.055, 0.04, ink, 0.01)
    plate(u, 0.435, 0.468, 0.488, 0.855, 0.014, c, 0.026, cHi)
    plate(u, 0.305, 0.482, 0.444, 0.49, 0.016, cHi, 0.022, ink)
    // Chunky chamfered sloped top hood with sunlit ridge
    plate(u, 0.938, 0.496, 0.498, 0.116, 0.132, hood, 0.03, sun)
    plate(u, 0.995, 0.435, 0.465, 0.052, 0.345, hood, 0.02, sun)
    if (i) {
      // Recycling bin diamond bottle aperture with deep dark interior
      disc(u, 0.7, 0.478, 0.152, 0.152, hood, 4, true)
      disc(u, 0.7, 0.562, 0.122, 0.122, '#140a22', 4, true)
    } else {
      // Waste bin clean horizontal slot with amber surround
      plate(u, 0.7, 0.492, 0.392, 0.142, 0.022, hood, 0.016, sun)
      plate(u, 0.7, 0.498, 0.362, 0.112, 0.014, '#140a22', 0.018)
    }
    // Crisp ivory cup & bottle pictograms in relief on doors
    const cup = [[-0.064, 0.435], [0.064, 0.435], [0.043, 0.28], [-0.043, 0.28], [-0.064, 0.435], [-0.058, 0.405], [0.058, 0.405]]
    const bottle = [
      [-0.028, 0.462],
      [0.028, 0.462],
      [0.028, 0.408],
      [0.06, 0.376],
      [0.06, 0.272],
      [-0.06, 0.272],
      [-0.06, 0.376],
      [-0.028, 0.408],
      [-0.028, 0.46],
    ]
    line(
      (i ? bottle : cup).map(([x, y]) => [x + u, y, 0.49]),
      0.01,
      cream,
    )
    // Chunky beveled brass foot pedal & door lock knob
    plate(u, 0.106, 0.532, 0.182, 0.072, 0.062, gold, 0.018, sun)
    gem(u + 0.178 * (i ? -1 : 1), 0.515, 0.488, 0.026, 0.026, 0.014, gold, 6)
  }
  // Glowing cyan illuminated bottle-fill WATER station (u=.15)
  for (const s of sides) plate(0.15 + s * 0.218, 0.69, 0.168, 0.05, 1.37, 0.162, '#a4d4f8', 0.024, '#eaf4ff')
  plate(0.15, 0.592, 0.108, 0.425, 1.16, 0.024, '#0d568c', 0.042, '#46c4ff')
  // Upper cobalt-blue droplet header panel
  plate(0.15, 1.275, 0.174, 0.452, 0.175, 0.138, '#3a7ae0', 0.034, '#e8f3ff')
  leaf([0.15, 1.212, 0.184], [0.15, 1.355, 0.186], 0.052, '#24f0ff', '#d4ffff')
  // Glowing backlit cyan bottle-fill alcove (bright cyan-white core + bottle silhouette)
  plate(0.15, 0.98, 0.118, 0.32, 0.25, 0.012, '#14a8f0', 0.02, '#70f4ff')
  plate(0.15, 0.985, 0.124, 0.22, 0.2, 0.008, '#48e4ff', 0.016, '#c8ffff')
  const fillBottle = [
    [-0.024, 1.03],
    [0.024, 1.03],
    [0.024, 0.992],
    [0.048, 0.968],
    [0.048, 0.882],
    [-0.048, 0.882],
    [-0.048, 0.968],
    [-0.024, 0.992],
    [-0.024, 1.03],
  ]
  line(
    fillBottle.map(([x, y]) => [x + 0.15, y, 0.132]),
    0.009,
    '#e6ffff',
  )
  // Glowing cyan overhead fill nozzle strip & translucent water shimmer
  plate(0.15, 1.072, 0.16, 0.26, 0.026, 0.038, '#98fcff', 0.006, '#ffffff')
  tQuad([0.01, 0.87, 0.145], [0.29, 0.87, 0.145], [0.29, 1.06, 0.145], [0.01, 1.06, 0.145], '#26e4ff', '#26e4ff', '#c4ffff', '#c4ffff')
  tQuad([0.135, 0.87, 0.152], [0.165, 0.87, 0.152], [0.16, 1.06, 0.152], [0.14, 1.06, 0.152], '#ffffff', '#ffffff', '#78f8ff', '#78f8ff')
  // Stainless drip grate with aqua shimmer glints & brushed metallic basin lip
  plate(0.15, 0.85, 0.34, 0.41, 0.01, 0.165, '#2cc4e8', 0.004)
  for (let i = 0; i < 8; i++) plate(-0.02 + 0.049 * i, 0.858, 0.355, 0.018, 0.008, 0.17, '#2d415e', 0.002)
  plate(0.15, 0.808, 0.378, 0.49, 0.078, 0.042, '#cde9ff', 0.018, '#ffffff')
  // Overhanging sculpted wall planter box & overflowing blooming vines (u∈[-1.55,.32], y>=2.25)
  lathe(
    -0.44,
    0.155,
    [[2.42, 0.185, 0.14, ink], [2.67, 0.298, 0.196, '#6a3564'], [2.716, 0.304, 0.204, gold], [2.742, 0.296, 0.192, '#3e2246']],
    10,
  )
  for (let i = 0; i < 5; i++) {
    const u = -1.26 + i * 0.395,
      y = 2.48 + 0.39 * sin(i * 1.47)
    line([[-0.41, 2.695, 0.2], [(u - 0.44) * 0.5, 3.15, 0.235], [u, 3.095, 0.235], [u - 0.092, y, 0.298]], 0.038, '#9ec630', 0.02)
    for (const s of sides) {
      bevelLeaf(
        [u, 3.09, 0.242],
        [u + s * (0.25 + 0.07 * cos(i)), 3.4 + 0.34 * sin(1.75 * i + s), 0.33],
        0.15,
        s === 1 ? wine : '#6c8e18',
        s === 1 ? berry : '#b8de2c',
        s === 1 ? '#ff648c' : '#ecff70',
        gold,
        0.07 * s,
      )
      leaf([u - 0.06, y + 0.168, 0.286], [u + 0.16 * s, y - 0.14, 0.418], 0.112, s === 1 ? '#b4e02a' : '#eb265a', '#ffbe96', -0.06 * s)
    }
    // Luminous glowing chartreuse-lime lantern bell-bud at each vine tip
    gem(u - 0.088, y - 0.045, 0.308, 0.07, 0.122, 0.084, '#e8ff42', 6)
    star(u - 0.088, y - 0.045, 0.394, 0.055, cream)
  }
}
