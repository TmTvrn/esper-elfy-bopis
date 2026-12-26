import {PI, tau, sin, cos} from 'kit'

const LIME = '#a6e028',
  LIME_LT = '#c0f241',
  LIME_DK = '#80b818',
  ORANGE = '#f58216',
  ORANGE_DK = '#cf6208',
  PURPLE = '#852da8',
  PURPLE_DK = '#561873',
  MOUTH_DK = '#360c4a',
  PINK = '#f56ca4',
  PINK_LT = '#ff8ec0',
  PINK_DK = '#cc487e',
  WHITE = '#f6f3f8',
  WHITE_SH = '#dfd9e6'

// Clean square-grid pixel spiral built from 7 connected grid bars (84 tris each, crisp pixel steps!)
function pixelSpiral(b, cx, cy, cz, u, flipX = 1, ry = 0, rx = 0) {
  // Segments on a clean integer pixel grid: [x0, y0, x1, y1] (inclusive grid cells)
  const segs = [
    [-3, 3, 3, 3],   // top outer
    [3, -3, 3, 3],   // right outer
    [-3, -3, 3, -3], // bottom outer
    [-3, -3, -3, 1], // left outer
    [-3, 1, 1, 1],   // inner top
    [1, -1, 1, 1],   // inner right
    [-1, -1, 1, -1], // inner bottom
    [-1, -1, -1, 0], // center hook
  ]
  const depth = u * 0.9
  b.at(cx, cy, cz, ry, () => {
    for (const [x0, y0, x1, y1] of segs) {
      const gx0 = Math.min(x0 * flipX, x1 * flipX)
      const gx1 = Math.max(x0 * flipX, x1 * flipX)
      const gy0 = Math.min(y0, y1)
      const gy1 = Math.max(y0, y1)
      const w = (gx1 - gx0 + 1) * u
      const h = (gy1 - gy0 + 1) * u
      const mx = ((gx0 + gx1) / 2) * u
      const my = ((gy0 + gy1) / 2) * u
      b.box(w, h, depth, mx, my, 0, {rx, c: PURPLE_DK})
    }
  })
}

// Lime conical body with razor-clean orange zigzag hem all around
function zigzagBody(b) {
  const n = 16 // 8 crisp zigzag points around the hem
  const rows = [
    {y: 0.28, r: 0.36, zig: 0.0, c: ORANGE_DK},
    {y: 0.34, r: 0.56, zig: 0.0, c: ORANGE},
    {y: 0.43, r: 0.53, zig: 0.055, c: ORANGE}, // zigzag orange/lime seam!
    {y: 0.56, r: 0.46, zig: 0.02, c: LIME},
    {y: 0.70, r: 0.36, zig: 0.0, c: LIME_LT},
    {y: 0.82, r: 0.22, zig: 0.0, c: LIME_LT},
  ]

  const rings = rows.map(row =>
    Array.from({length: n}, (_, j) => {
      const a = (j * tau) / n
      const zOff = j % 2 === 0 ? row.zig : -row.zig
      return [row.r * sin(a), row.y + zOff, -row.r * cos(a)]
    }),
  )

  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      let col = rows[i + 1].c
      if (i === 2) col = j % 2 === 0 ? LIME : LIME_DK
      const p = rings[i][j], q = rings[i][k], r = rings[i + 1][k], s = rings[i + 1][j]
      b.tri(p, q, r, {c: col}).tri(p, r, s, {c: col})
    }
  }

  // Close bottom and top
  const bot = [0, 0.27, 0], top = [0, 0.84, 0]
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n
    b.tri(bot, rings[0][k], rings[0][j], {c: ORANGE_DK})
    b.tri(top, rings.at(-1)[j], rings.at(-1)[k], {c: LIME_LT})
  }
}

export default b => {
  // 1. Lime Conical Body with Crisp Orange Zigzag Hem (y = 0.28 .. 0.84)
  zigzagBody(b)

  // 2. Four Chunky Stepped Purple Legs with Blocky Orange Feet (standing solidly on y = 0)
  const legs = [
    [-0.29, -0.25, 0.22],
    [0.29, -0.25, -0.22],
    [-0.29, 0.27, -0.22],
    [0.29, 0.27, 0.22],
  ]
  for (const [lx, lz, turn] of legs) {
    b.at(lx, 0, lz, turn, () => {
      // Blocky orange foot resting flat on y = 0
      b.box(0.16, 0.10, 0.18, 0, 0.05, -0.01, {c: [ORANGE_DK, ORANGE]})
      // Stepped pixel transition cuff
      b.box(0.145, 0.05, 0.155, 0, 0.115, 0, {c: PURPLE_DK})
      // Upper purple leg entering solidly into body underside
      b.box(0.155, 0.24, 0.165, 0, 0.25, 0.01, {c: [PURPLE_DK, PURPLE]})
    })
  }

  // 3. Wide Deep Violet Mouth + Chunky Stepped Pink Tongue flush on Front (-z)
  b.box(0.56, 0.17, 0.14, 0, 0.56, -0.38, {rx: 0.40, c: PURPLE_DK})
  b.box(0.46, 0.11, 0.12, 0, 0.56, -0.405, {rx: 0.40, c: MOUTH_DK})
  // Chunky stepped pixel pink tongue lolling playfully out & down
  b.box(0.24, 0.085, 0.18, 0, 0.51, -0.48, {rx: 0.38, c: [PINK, PINK_LT]})
  b.box(0.22, 0.08, 0.16, 0, 0.44, -0.55, {rx: 0.72, c: [PINK, PINK_LT]})
  b.box(0.18, 0.07, 0.12, 0, 0.35, -0.58, {rx: 1.05, c: PINK})
  // Center tongue groove step
  b.box(0.036, 0.03, 0.16, 0, 0.525, -0.50, {rx: 0.45, c: PINK_DK})
  b.box(0.036, 0.03, 0.13, 0, 0.45, -0.565, {rx: 0.85, c: PINK_DK})

  // 4. Two Huge Faceted Spiral Eyes (y = 0.76 .. 1.20)
  for (const s of [-1, 1]) {
    const ex = s * 0.25,
      ey = 0.96,
      ez = -0.05
    b.at(ex, ey, ez, -s * 0.18, () => {
      b.cyl(0.22, 0.24, 0, -0.06, 0.02, {n: 10, rx: PI / 2, c: PURPLE})
      b.cyl(0.235, 0.26, 0, 0.04, 0.02, {n: 10, rx: PI / 2, c: [ORANGE_DK, ORANGE]})
      b.cyl(0.235, 0.10, 0, 0.0, -0.10, {n: 10, rx: PI / 2, c: [WHITE_SH, WHITE]})
      pixelSpiral(b, 0, 0.0, -0.155, 0.040, -s)
    })
  }

  // 5. Side Pixel Spirals (tilted flush with cone slope) & Back Zigzag Stripes
  for (const s of [-1, 1]) {
    pixelSpiral(b, s * 0.47, 0.56, 0.02, 0.026, s, s * (PI / 2), -0.40)
  }
  // Back retro purple pixel zigzag stripes
  for (let row = 0; row < 2; row++) {
    const by = 0.53 + row * 0.12
    const bz = 0.46 - row * 0.06
    for (let i = -3; i <= 3; i++) {
      b.box(0.065, 0.055, 0.04, i * 0.075, by + (i % 2 === 0 ? 0.025 : -0.025), bz - Math.abs(i) * 0.018, {c: PURPLE})
    }
  }
}
