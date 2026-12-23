// The Cloud Room's nap nooks, nest rims along the stock runs, the Snugbug pillow fort (product #331) and the Soft
// Apocalypse blocks (#333).
import {
  along,
  GOLD,
  put,
  y0,
  PERI,
  AMBER,
  CREAM,
  THREAD,
  PI,
  INK,
  BLUSH,
  LAV,
  MINT,
  puff,
  WHITE,
  blob,
  BUTTER,
  pool,
  glow,
  PERI2,
  loop,
  JADE,
} from './kit.mjs'
import {mixPoints} from '../../../core/points.mjs'
import {sin, cos, ctx} from '../../../core/scene-context.mjs'
import * as T from 'three'
import {randomAt} from '../../../core/random.mjs'
import {tau} from '../../../core/math.mjs'

// The two lower product envelopes double as drawers. All decoration follows
// the original front edges. Leave the narrow portrait row at 1.30 m clear.
export function islandTrim(fabric) {
  const {pin, sew, cord, hem, panel, bead, orb, star} = fabric
  for (const [x, w, h, c] of [[-36.04, 1.68, 0.56, '#ee9e41'], [-34.34, 1.31, 0.459, '#3d9ea9']]) {
    const y = 0.1 + h / 2,
      z = 26.044
    const front = (u, v, d = 0) => [x + u * w, y + v * h, z - d]
    const rect = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]
    panel(
      rect.map(([u, v]) => front(u, v)),
      c,
      0.56,
      1.13,
    )
    const border = rect.map(([u, v]) => front(0.944 * u, 0.875 * v, 0.014))
    border.push(border[0])
    cord(border, 0.016, '#845146')
    for (let i = 1; i < 5; i++)
      hem(
        along(i % 2 ? 16 : 5, t => mixPoints(border[i - 1], border[i], t)),
        [0.009, 0.012, -0.009],
      )
    for (const [u, v] of [[-0.44, -0.4], [0.44, -0.4], [-0.44, 0.4], [0.44, 0.4]])
      bead(front(u, v, 0.018), 0.026, 0.026, 0.018, GOLD, 5)
    cord(
      [
        front(-0.125, 0.06),
        front(-0.105, -0.064, 0.072),
        front(-0.06, -0.105, 0.084),
        front(0.06, -0.105, 0.084),
        front(0.105, -0.064, 0.072),
        front(0.125, 0.06),
      ],
      0.028,
      GOLD,
      5,
    )
    for (const i of [-1, 1]) bead(front(0.125 * i, 0.06, 0.012), 0.052, 0.053, 0.038, GOLD)
  }
  // Rolled blankets and belted stacks tucked below the picture row.
  for (let j = 0; j < 2; j++) {
    const x = -35.55 + j * 1.045
    for (let k = 0; k < 3; k++) {
      const y = 0.975 + 0.103 * k,
        z = 26.153
      const col = [['#fbc3a6', '#ffcc90', '#fff3cb'], ['#bf84be', '#faabb4', '#c2a3e7']][j][k]
      put('box', x, y0(y), z, 0.84, 0.103, 0.24, col)
      for (const s of [-1, 1]) {
        bead([x + 0.42 * s, y, z], 0.063, 0.053, 0.121, col)
        cord(
          along(8, t => [x + 0.485 * s, y + 0.028 * sin(t * tau), z + 0.06 * cos(t * tau)]),
          0.007,
          '#9f6d74',
          4,
        )
      }
      cord([[x - 0.42, y + 0.026, z - 0.124], [x + 0.42, y + 0.026, z - 0.124]], 0.009, '#ffe0b1')
    }
    put('box', x, y0(1.075), 26.15, 0.106, 0.324, 0.286, '#955346')
    put('box', x, y0(1.075), 25.997, 0.126, 0.096, 0.023, GOLD)
    put('box', x, y0(1.075), 25.979, 0.081, 0.056, 0.018, '#633447')
    put('box', x, y0(1.075), 25.969, 0.018, 0.07, 0.014, GOLD)
  }
  // Illustrated storybooks with distinct spines, gold bands, cream page tops & a leaning cover beside miniature stitched blocks.
  const bookCols = [PERI, '#309c9a', '#e47578', AMBER, '#8e5cb8', '#59b698', '#f08ea8', '#e6a944', '#4c7ec8', '#c45a7a']
  for (let i = 0; i < 10; i++) {
    const x = -33.891 + i * 0.122,
      h = 0.275 + 0.058 * sin(i * 1.45)
    put('box', x, y0(0.925 + h * 0.5), 26.153, 0.112, h, 0.244, bookCols[i % bookCols.length])
    put('box', x, y0(0.925 + h + 0.006), 26.165, 0.092, 0.014, 0.215, CREAM)
    for (const t of [0.09, 0.78]) put('box', x, y0(0.925 + h * t), 26.024, 0.086, 0.014, 0.014, GOLD)
    if (i % 3 === 0) star([x, 0.925 + h * 0.45, 26.018], 0.028, 0.008, GOLD, 0, 5)
  }
  // Leaning picture book + tiny pastel stitched blocks on the shelf right of the book row (stays below 1.26 m).
  put('box', -32.54, y0(1.055), 26.16, 0.11, 0.27, 0.24, '#3e9aa0', 0, 0, -0.28)
  put('box', -32.54, y0(1.055), 26.032, 0.075, 0.18, 0.012, GOLD, 0, 0, -0.28)
  for (const [bx, by, col] of [[-32.28, 0.98, '#ffbe8a'], [-32.14, 0.98, '#a8dbb8'], [-32.21, 1.1, '#d7b8f2']]) {
    put('box', bx, y0(by), 26.15, 0.12, 0.12, 0.12, col)
    hem(
      along(4, t => [bx - 0.05 + t * 0.1, by + 0.05, 26.085]),
      [0, -0.012, 0],
      THREAD,
    )
  }
  // Quilted plum scalloped arch & golden cloud medallion rising above the island back spine (y 1.60..2.75, clear of 1.30 m portraits).
  {
    const ax = -34.6,
      az = 26.76,
      r = 1.18,
      hb = 1.6
    const arcPts = along(16, t => [ax + r * cos(t * PI), hb + r * 0.88 * sin(t * PI), az])
    const backPts = arcPts.map(p => pin(p, '#4a1f42'))
    sew(backPts, Array(backPts.length).fill(pin([ax, hb + 0.42, az + 0.02], '#6f3158')))
    cord(arcPts, 0.11, '#8c3e68', 8)
    cord(
      arcPts.map(([x, y, z]) => [x, y, z - 0.095]),
      0.016,
      '#c26c84',
      4,
    )
    hem(
      along(26, t => [ax + r * cos(t * PI), hb + r * 0.88 * sin(t * PI), az - 0.11]),
      [0, 0.016, 0],
      THREAD,
    )
    const my = hb + 0.62,
      sc = 0.27
    put('post', ax, y0(my), az - 0.05, sc * 1.08, 0.025, sc * 1.08, GOLD, PI / 2, 0, 0)
    put('post', ax, y0(my), az - 0.065, sc * 0.94, 0.025, sc * 0.94, '#351435', PI / 2, 0, 0)
    for (const j of [-1, 0, 1])
      bead([ax + j * sc * 0.34, my + sc * (j ? -0.06 : 0.11), az - 0.09], sc * 0.32, sc * (j ? 0.28 : 0.36), 0.035, GOLD, 7)
    put('box', ax, y0(my - sc * 0.22), az - 0.085, sc * 0.84, sc * 0.2, 0.04, GOLD)
    for (const s of [-1, 1]) bead([ax + s * r, hb + 0.06, az - 0.1], 0.065, 0.065, 0.055, GOLD, 6)
  }
  // Tiny readable shelf stories perched along the island upper crest (y 1.62..1.88, above the 1.30 m portrait row).
  for (const [tx, col, earCol, sleepy] of [
    [-36.25, '#ff9ec2', '#ffd6e6', true],
    [-35.35, '#9be0c0', '#d9f7e8', false],
    [-33.2, '#ffd482', '#fff1c2', true],
  ]) {
    orb([tx, 1.72, 26.52], 0.12, 0.14, 0.11, col, earCol, 8)
    for (const s of [-1, 1]) {
      bead([tx + s * 0.08, 1.84, 26.52], 0.042, 0.052, 0.038, col, 6)
      if (sleepy)
        cord(
          along(4, t => [tx + s * 0.042 + 0.028 * (t - 0.5), 1.74 - 0.012 * sin(PI * t), 26.405]),
          0.007,
          INK,
          4,
        )
      else bead([tx + s * 0.042, 1.75, 26.41], 0.014, 0.018, 0.012, '#2a1830', 5)
      bead([tx + s * 0.075, 1.71, 26.42], 0.014, 0.01, 0.01, '#ff7f98', 5)
    }
  }
  // Far-left tasseled velvet curtain alcove & glowing golden star pillow (west edge z 25.0..27.6, cleanly between Baby section & reading nooks).
  {
    const xw = -39.92,
      zc = 26.3
    // Deep plum recessed velvet backing + warm cubby shelf at y 0.88.
    panel([[xw, 0.05, 25.05], [xw, 0.05, 27.55], [xw, 2.95, 27.55], [xw, 2.95, 25.05]], '#481c40', 0.65, 0.95)
    put('box', xw + 0.16, y0(0.92), zc, 0.34, 0.08, 1.55, '#7c3962')
    put('box', xw + 0.16, y0(1.78), zc, 0.34, 0.06, 1.65, '#7c3962')
    // Tufted butter & lilac floor-shelf cushion holding a glowing 5-point golden star pillow (matching far-left of 05.png).
    orb([xw + 0.19, 1.03, zc], 0.15, 0.085, 0.34, '#b692d8', '#e5d2f8', 10)
    orb([xw + 0.21, 1.12, zc], 0.13, 0.065, 0.26, '#f6c972', '#ffebb0', 10)
    star([xw + 0.2, 1.38, zc], 0.25, 0.085, '#ffd34d', -PI / 2, 5)
    // Scalloped plum velvet theatre drapes & braided gold tiebacks + tassel fringe along top valance.
    for (const s of [-1, 1]) {
      const zd = zc + s * 1.08
      const drape = along(8, t => [xw + 0.16 + 0.11 * sin(t * PI), 2.9 - t * 2.15, zd - s * 0.18 * sin(t * PI)])
      cord(drape, 0.14, '#7a2b52', 7)
      cord(
        along(7, t => [xw + 0.26, 1.58 + 0.06 * cos(t * PI), zd - s * (0.18 - 0.22 * t)]),
        0.022,
        GOLD,
        4,
      )
      bead([xw + 0.29, 1.46, zd - s * 0.08], 0.04, 0.075, 0.04, GOLD, 6)
    }
    const valTop = along(12, t => [xw + 0.22, 2.95, 25.0 + t * 2.6])
    const valBot = along(12, t => [xw + 0.26, 2.52 - 0.12 * Math.abs(sin(t * 3 * PI)), 25.0 + t * 2.6])
    sew(
      valTop.map(p => pin(p, '#5f2247', 0.85)),
      valBot.map(p => pin(p, '#943c65', 1.08)),
      false,
    )
    cord(valBot, 0.022, GOLD, 4)
    for (let i = 1; i < 12; i += 2) bead([valBot[i][0] + 0.01, valBot[i][1] - 0.065, valBot[i][2]], 0.026, 0.058, 0.026, GOLD, 5)
  }
  // The same warm thread and quilted drum fluting run round the lilac Fuzzy Theory plinth.
  const ring = along(12, t => [-37.1 + 0.779 * cos(t * tau), 0.325, 24.1 + 0.779 * sin(t * tau)])
  cord(ring, 0.012, GOLD)
  for (let i = 1; i < ring.length; i++)
    hem(
      along(6, t => mixPoints(ring[i - 1], ring[i], t)),
      [0.005, 0.022, 0],
    )
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    cord(
      [[-37.1 + 0.825 * cos(a), 0.02, 24.1 + 0.825 * sin(a)], [-37.1 + 0.825 * cos(a), 0.32, 24.1 + 0.825 * sin(a)]],
      0.008,
      '#a387cf',
      4,
    )
  }
}

export function nooks(fabric) {
  // Three nooks along the west edge of the room, openings 1.2 m, each with a back felt panel, a cloud roof and a grounded floor cushion.
  const zs = [28.9, 31.2, 33.5],
    bcol = [BLUSH, LAV, MINT]
  const plushCols = [['#9ae0c4', '#d8f8ea'], ['#ff9ec2', '#ffd8e8'], ['#bfa4ee', '#e8dcfb']]
  for (const [i, z] of zs.entries()) {
    const xb = -39.9
    if (fabric) {
      const {oval, cord, hem, bead, orb, star} = fabric
      oval(-39.2, 0.006, z, 0.68, 0.88, '#71406a', '#c589bd', 10)
      // Scalloped quilted arch header trim along the child-height nook opening.
      const archPts = along(10, t => [-38.52, 1.22 + 0.12 * sin(t * PI), z - 0.88 + t * 1.76])
      cord(archPts, 0.024, '#e8a8be', 5)
      hem(archPts, [0.014, 0.012, 0], THREAD)
      // Dream-catcher / crescent-star mobile suspended gently inside the nook opening.
      const mx = -38.76,
        mz = z + 0.42,
        my = 1.04
      cord([[mx, 1.2, mz], [mx, my + 0.09, mz]], 0.006, GOLD, 4)
      cord(
        along(12, t => [mx, my + 0.09 * sin(t * tau), mz + 0.09 * cos(t * tau)]),
        0.01,
        GOLD,
        4,
      )
      star([mx, my, mz], 0.048, 0.014, '#ffe58a', -PI / 2, 5)
      for (const s of [-1, 0, 1]) {
        const dz = s * 0.055,
          dy = 0.14 + (s ? -0.03 : 0)
        cord([[mx, my - 0.08, mz + dz], [mx, my - 0.08 - dy, mz + dz]], 0.005, THREAD, 4)
        bead([mx, my - 0.09 - dy, mz + dz], 0.018, 0.024, 0.018, s ? BLUSH : MINT, 5)
      }
      // Miniature sleepy alien plushie tucked on the floor cushion.
      const [pc, pt] = plushCols[i],
        px = -39.46,
        pz = z - 0.28
      orb([px, 0.24, pz], 0.11, 0.13, 0.11, pc, pt, 8)
      for (const s of [-1, 1]) {
        bead([px, 0.35, pz + s * 0.065], 0.036, 0.046, 0.038, pc, 6)
        cord(
          along(4, t => [px + 0.102, 0.25 - 0.012 * sin(PI * t), pz + s * 0.036 + 0.024 * (t - 0.5)]),
          0.006,
          INK,
          4,
        )
        bead([px + 0.096, 0.215, pz + s * 0.062], 0.012, 0.012, 0.016, '#ff7f98', 5)
      }
      // Tiny folded knitted blanket draped over the cushion corner.
      put('box', -38.94, y0(0.145), z + 0.34, 0.28, 0.055, 0.32, bcol[(i + 2) % 3], 0, 0.12, 0)
      for (const off of [-0.08, 0, 0.08])
        cord([[-39.06, 0.176, z + 0.34 + off], [-38.82, 0.176, z + 0.34 + off]], 0.007, CREAM, 4)
    }
    put('box', xb, y0(1.0), z, 0.1, 2.0, 2.0, bcol[i]) // back panel, 2.0 tall
    for (const dz of [-1.0, 1.0]) put('box', -39.2, y0(0.6), z + dz * 0.95, 1.4, 1.2, 0.12, CREAM) // side walls 1.2 high (a 0.1 gap shared between neighbours)
    put('box', -39.2, y0(1.22), z, 1.35, 0.08, 1.9, bcol[(i + 1) % 3]) // roof board
    puff(-39.2, y0(1.48), z, 0.76, WHITE, 100 + i, 0.32) // roof puff seated cleanly atop roof board (no underside poke-through)
    for (const dz of [-0.52, 0, 0.52]) blob(-38.52, y0(1.25), z + dz, 0.14, 0.11, 0.3, WHITE) // gentle cloud valance edge along child-height opening
    // Grounded plush floor mat, backrest bolster and throw pillow.
    put('post', -39.2, y0(0.06), z, 0.56, 0.12, 0.62, '#fdf1d6')
    blob(-39.2, y0(0.12), z, 0.55, 0.07, 0.61, '#fdf1d6', false, 'round')
    blob(-39.72, y0(0.28), z, 0.14, 0.18, 0.48, bcol[(i + 2) % 3], false, 'round')
    blob(-39.46, y0(0.25), z + 0.3, 0.2, 0.13, 0.2, BUTTER, false, 'round')
    // Stacked illustrated picture books grounded cleanly on the floor beside the cushion.
    put('box', -39.42, y0(0.025), z - 0.72, 0.3, 0.05, 0.22, '#6c9fd4', 0, 0.2, 0)
    put('box', -39.42, y0(0.07), z - 0.72, 0.26, 0.042, 0.2, '#e78aa8', 0, -0.15, 0)
    put('box', -39.42, y0(0.11), z - 0.72, 0.22, 0.038, 0.18, '#f2c566', 0, 0.08, 0)
    put('box', -39.28, y0(0.07), z - 0.72, 0.015, 0.032, 0.18, GOLD, 0, -0.15, 0)
    // Low reading lamp mounted on a cloud wall-sconce backplate (no floating bulb).
    blob(-39.83, y0(0.78), z, 0.05, 0.12, 0.16, WHITE)
    ctx.beam([-39.84, y0(0.78), z], [-39.71, y0(0.78), z], 0.014, '#d8c9ee')
    blob(-39.69, y0(0.78), z, 0.085, 0.085, 0.085, '#ffe08a', true)
    pool(-39.1, y0(0.03), z, 1.2, 1.0, '255,190,120')
    glow(-39.3, y0(0.9), z, 2.6, 3.2)
  }
}

// Nest rims: a row of cream puffs along the top edge of the north run and the island, nest-shaped end caps on the island.
export function nests(fabric) {
  for (let x = -38.7; x <= -27.3; x += 0.62) blob(x, y0(2.2), 34.7, 0.17, 0.1, 0.15, x % 1.2 < 0.6 ? CREAM : BLUSH) // A3/W top, front edge (run z 35.05..35.65)
  for (let x = -36.7; x <= -29.2; x += 0.55)
    for (const z of [26.15, 26.85]) blob(x, y0(1.65), z, 0.15, 0.09, 0.14, x % 1.1 < 0.55 ? CREAM : LAV)
  for (const [idx, [x, z]] of [[-37.55, 26.5], [-28.5, 26.5]].entries()) {
    // end-cap nests: a deep bowl of fluff with a trio of pastel plushies
    put('dome', x, y0(1.05), z, 0.5, 0.38, 0.5, '#ead8bd', PI, 0, 0)
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * tau
      blob(x + cos(a) * 0.46, y0(1.05), z + sin(a) * 0.46, 0.12, 0.09, 0.12, i % 2 ? CREAM : BLUSH)
    }
    if (fabric) {
      const {orb, bead, cord, hem, pin, sew} = fabric
      // Trio of pastel plushie orbs nestled cleanly inside each fluff bowl (matching the pastel bowl beside Pellune in 05.png).
      for (const [dx, dy, dz, r, c1, c2] of [
        [0, 1.26, 0.04, 0.2, '#b59be6', '#e8dafc'],
        [-0.21, 1.14, -0.14, 0.145, '#88d9be', '#d6f7ec'],
        [0.21, 1.14, -0.12, 0.145, '#ffce78', '#fff2c4'],
        [0, 1.12, -0.24, 0.13, '#f698ba', '#ffdce8'],
      ]) {
        orb([x + dx, dy, z + dz], r, r * 0.92, r, c1, c2, 8)
        bead([x + dx - 0.045, dy + 0.02, z + dz - r * 0.92], 0.014, 0.016, 0.012, INK, 5)
        bead([x + dx + 0.045, dy + 0.02, z + dz - r * 0.92], 0.014, 0.016, 0.012, INK, 5)
      }
      // West end-cap cozy quilted plum storybook arch hood (grounded on the nest rim, echoing far-left island cubby in 05.png).
      if (idx === 0) {
        const arch = along(14, t => [x + 0.48 * cos(t * PI), 1.28 + 0.62 * sin(t * PI), z - 0.04])
        const back = arch.map(p => pin(p, '#4e1e44'))
        sew(back, Array(back.length).fill(pin([x, 1.42, z + 0.24], '#72325b')))
        cord(arch, 0.075, '#8d416a', 6)
        hem(
          along(18, t => [x + 0.48 * cos(t * PI), 1.28 + 0.62 * sin(t * PI), z - 0.115]),
          [0, 0.012, 0],
          THREAD,
        )
      }
    } else {
      blob(x, y0(1.06), z, 0.3, 0.2, 0.3, PERI2)
      blob(x, y0(1.24), z, 0.2, 0.19, 0.2, PERI2)
    }
  }
}
// ---- Products 331: Snugbug Home pillow fort ---------------------------------------------------------------------------------
// Reworked cushions: a low fort of stacked quilted nap cushions (walls 1.1 m, a gingham blanket roof at 1.25 m), a doorway on the south
// face, a small blue corduroy sofa with a yellow arch back inside, and a nest of loose nap cushions at the door. Beside it, the long
// sleepy blue moon pillow from the art. x -35.6..-31.4, z 29.4..32.8, in the den north of the island run and next to the reading nooks.
const SAGE = '#a9c49a',
  SKY = '#a9c9ea',
  GING = '#f5d56a',
  CORAL = '#f4a090',
  CORD = '#2f5fb0'

export function pillowFort(fabric) {
  const x0 = -36.2,
    x1 = -32.0,
    z0 = 29.4,
    z1 = 32.8,
    xm = (x0 + x1) / 2,
    cols = [SAGE, SKY, GING, CORAL, CREAM, LAV]
  let k = 0
  const cush = (x, y, z, w, d) => {
    blob(x, y, z, w / 2, 0.19, d / 2, cols[k++ % cols.length], false, 'round')
  }
  // Three tightly-stacked grounded courses of plump quilted cushions (bottom 0.00, top 1.06) so the fort reads as real pillows, not a rigid box.
  for (const row of [0, 1, 2]) {
    const y = y0(0.19 + row * 0.34),
      off = row % 2 ? 0.24 : 0
    for (let x = x0 + 0.32 + off; x <= x1 - 0.26; x += 0.52) {
      // north wall
      cush(x, y, z1 - 0.28, 0.64, 0.58)
    }
    for (let z = z0 + 0.32 + off; z <= z1 - 0.48; z += 0.52) {
      // west and east walls
      cush(x0 + 0.28, y, z, 0.58, 0.64)
      cush(x1 - 0.28, y, z, 0.58, 0.64)
    }
    for (let x = x0 + 0.32 + off; x <= xm - 0.82; x += 0.52) cush(x, y, z0 + 0.28, 0.64, 0.58) // south wall, left of the door
    for (let x = xm + 0.82 + off; x <= x1 - 0.26; x += 0.52) cush(x, y, z0 + 0.28, 0.64, 0.58) // south wall, right of the door (door gap 1.4 m centred on the fort)
  }
  // Slim interior quilted backing core so the fort feels enclosed without burying the cushion silhouettes.
  const core = '#e4d8f8'
  put('box', xm, y0(0.48), z1 - 0.3, x1 - x0 - 0.42, 0.96, 0.2, core)
  put('box', x0 + 0.3, y0(0.48), (z0 + z1) / 2, 0.2, 0.96, z1 - z0 - 0.42, core)
  put('box', x1 - 0.3, y0(0.48), (z0 + z1) / 2, 0.2, 0.96, z1 - z0 - 0.42, core)
  put('box', (x0 + xm - 0.72) / 2, y0(0.48), z0 + 0.3, xm - 0.72 - x0 - 0.18, 0.96, 0.2, core)
  put('box', (x1 + xm + 0.72) / 2, y0(0.48), z0 + 0.3, x1 - xm - 0.72 - 0.18, 0.96, 0.2, core)
  // Gingham blanket roof seated cleanly on top of the cushion walls (y 1.06..1.12) with soft draped blanket eaves and pennant.
  put('box', (x0 + x1) / 2, y0(1.09), (z0 + z1) / 2, x1 - x0 + 0.28, 0.06, z1 - z0 + 0.28, '#f8e08a')
  for (let i = 0; i < 6; i++) put('box', x0 + 0.35 + i * 0.7, y0(1.126), (z0 + z1) / 2, 0.18, 0.018, z1 - z0 + 0.28, '#fff6dc')
  for (let i = 0; i < 4; i++) put('box', (x0 + x1) / 2, y0(1.129), z0 + 0.25 + i * 0.8, x1 - x0 + 0.28, 0.018, 0.14, '#fff6dc')
  for (let x = x0 + 0.1; x <= x1 - 0.1; x += 0.52) {
    blob(x, y0(1.07), z0 - 0.12, 0.28, 0.055, 0.1, '#f8e08a')
    blob(x, y0(1.07), z1 + 0.12, 0.28, 0.055, 0.1, '#f8e08a')
  }
  for (let z = z0 + 0.1; z <= z1 - 0.1; z += 0.52) {
    blob(x0 - 0.12, y0(1.07), z, 0.1, 0.055, 0.28, '#f8e08a')
    blob(x1 + 0.12, y0(1.07), z, 0.1, 0.055, 0.28, '#f8e08a')
  }
  ctx.beam([(x0 + x1) / 2, y0(1.11), (z0 + z1) / 2], [(x0 + x1) / 2, y0(1.86), (z0 + z1) / 2], 0.02, '#bda88a')
  put('box', (x0 + x1) / 2 + 0.2, y0(1.77), (z0 + z1) / 2, 0.4, 0.22, 0.02, CORAL)
  // Inside: grounded blue corduroy sofa (bottom 0.00) with yellow arch back, scatter cushions and hung warm lantern.
  const sx = xm,
    sz = z1 - 0.95
  put('box', sx, y0(0.2), sz, 1.5, 0.4, 0.6, CORD)
  put('box', sx - 0.78, y0(0.3), sz, 0.2, 0.6, 0.6, CORD)
  put('box', sx + 0.78, y0(0.3), sz, 0.2, 0.6, 0.6, CORD)
  put('dome', sx, y0(0.4), sz + 0.25, 0.82, 0.56, 0.12, GING, 0, 0, 0)
  blob(sx - 0.45, y0(0.52), sz - 0.04, 0.2, 0.14, 0.1, SAGE, false, 'round')
  blob(sx, y0(0.52), sz - 0.04, 0.2, 0.13, 0.1, SKY, false, 'round')
  blob(sx + 0.45, y0(0.52), sz - 0.04, 0.2, 0.14, 0.1, GING, false, 'round')
  ctx.beam([x1 - 0.75, y0(1.07), z0 + 0.9], [x1 - 0.75, y0(0.82), z0 + 0.9], 0.008, '#d8c9ee')
  blob(x1 - 0.75, y0(0.81), z0 + 0.9, 0.11, 0.045, 0.11, WHITE)
  blob(x1 - 0.75, y0(0.75), z0 + 0.9, 0.075, 0.075, 0.075, '#ffe08a', true)
  pool(sx, y0(0.04), (z0 + z1) / 2, 1.7, 1.3, '255,195,120')
  glow(sx, y0(0.92), (z0 + z1) / 2, 3, 4)
  // Cozy stitched pennant bunting across the doorway arch + folded knitted throw blanket on sofa arm + pastel toy blocks by entry nest.
  if (fabric) {
    const {cord, pin, sew, hem} = fabric
    const swag = along(12, t => [xm - 0.7 + t * 1.4, 1.04 - 0.09 * sin(t * PI), z0 - 0.06])
    cord(swag, 0.009, GOLD, 4)
    const pCols = [CORAL, MINT, GING, LAV, BLUSH, SKY]
    for (let i = 0; i < 6; i++) {
      const a = swag[i * 2],
        b = swag[i * 2 + 2],
        mid = mixPoints(a, b, 0.5)
      const tip = [mid[0], mid[1] - 0.13, mid[2]]
      sew([pin(a, pCols[i], 0.95), pin(b, pCols[i], 0.95)], [pin(tip, pCols[i], 1.1), pin(tip, pCols[i], 1.1)], false)
    }
    put('box', sx + 0.78, y0(0.62), sz, 0.22, 0.055, 0.46, CORAL)
    for (const dz of [-0.14, 0, 0.14])
      cord([[sx + 0.67, 0.652, sz + dz], [sx + 0.89, 0.652, sz + dz]], 0.007, CREAM, 4)
    for (const [bx, by, bz, col] of [[xm + 1.02, 0.085, 28.88, MINT], [xm + 1.21, 0.085, 28.92, BLUSH], [xm + 1.11, 0.245, 28.9, BUTTER]]) {
      put('box', bx, y0(by), bz, 0.16, 0.16, 0.16, col, 0, 0.18, 0)
      hem(
        along(4, t => [bx - 0.06 + t * 0.12, by + 0.07, bz - 0.085]),
        [0, -0.012, 0],
        THREAD,
      )
    }
  }
  // The nest at the door: nap cushions on a quilted rug, the sleepy moon pillow curled round it.
  blob(xm, y0(0.03), 28.85, 1.5, 0.03, 0.5, '#e6dcfa')
  for (const [dx, dz, c] of [[-0.4, 0.1, CORAL], [0.4, 0.2, SAGE], [0, -0.2, GING], [-0.8, 0.5, SKY]])
    blob(xm + dx, y0(0.15), 28.85 + dz * 0.5, 0.34, 0.14, 0.3, c, false, 'round')
  blob(xm - 1.8, y0(0.2), 28.95, 0.75, 0.2, 0.3, SKY, false, 'round')
  blob(xm - 1.2, y0(0.22), 28.7, 0.45, 0.2, 0.28, SKY, false, 'round')
  for (const [ex, ez] of [[xm - 2.0, 29.0], [xm - 1.25, 28.75]])
    loop([[ex - 0.1, y0(0.33), ez - 0.18], [ex, y0(0.3), ez - 0.21], [ex + 0.1, y0(0.33), ez - 0.18]], 0.01, '#2a3c66', false)
  // Banner tied to the blanket roof edge on two slender dowel posts (no floating sign).
  ctx.beam([sx - 0.64, y0(1.1), z0 - 0.12], [sx - 0.64, y0(1.56), z0 - 0.12], 0.016, '#bda88a')
  ctx.beam([sx + 0.64, y0(1.1), z0 - 0.12], [sx + 0.64, y0(1.56), z0 - 0.12], 0.016, '#bda88a')
  ctx.sign('Pillow Forts', sx, y0(1.66), z0 - 0.12, 1.5, 0.34, CREAM, 0, CORD)
}
// ---- Products 333: Soft Apocalypse soft blocks ------------------------------------------------------------------------------
// N49/N04a: a level row of four SEPARATE rounded charcoal felt cubes, 0.70 m each with 0.10 m air gaps (4 x 0.70 + 3 x 0.10 = 3.1 m,
// the plinth length), seated dead flush on the upholstered plinth. High-relief cushion letters S O F T swept from round strokes:
// orange S with embroidered black star, violet O with lime drip and woven eye tag, bright cobalt F (long top bar, SHORTER middle bar,
// empty lower right so it cannot read as E, surface slashed vents) and red T with stitched round button patch and corduroy ribs.
// Soft felt corner cones varied per cube; clean readable 'Soft Apocalypse' plinth front card (preserving held name until decided).
const FELT = '#4d4d5a',
  LIME = '#b6e633'
const curvePts = (pts, n) => new T.CatmullRomCurve3(pts.map(([u, v]) => new T.Vector3(u, v, 0))).getPoints(n).map(p => [p.x, p.y])

function letterBlock(cx, y, cz, s, ch, k) {
  // True rounded soft-play cube: three orthogonal face slabs plus 12 rounded edge rolls and 8 corner cushions (outer size s, flush bottom at y - s/2).
  const r = 0.055 * s,
    h = s / 2 - r
  put('box', cx, y, cz, s, s - 2 * r, s - 2 * r, FELT)
  put('box', cx, y, cz, s - 2 * r, s, s - 2 * r, FELT)
  put('box', cx, y, cz, s - 2 * r, s - 2 * r, s, FELT)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      ctx.beam([cx - h, y + a * h, cz + b * h], [cx + h, y + a * h, cz + b * h], r, FELT)
      ctx.beam([cx + a * h, y - h, cz + b * h], [cx + a * h, y + h, cz + b * h], r, FELT)
      ctx.beam([cx + a * h, y + b * h, cz - h], [cx + a * h, y + b * h, cz + h], r, FELT)
      for (const c of [-1, 1]) put('seed', cx + a * h, y + b * h, cz + c * h, r, r, r, FELT)
    }
  const fz = cz - s / 2
  const P = (u, v) => [cx + u * s, y + v * s, fz]
  const stroke = (pts, rad, c, zo = 0) => {
    const Q = (a, b) => {
      const p = P(a, b)
      p[2] -= zo * s
      return p
    }
    for (let i = 0; i < pts.length; i++) {
      const [a, b] = pts[i]
      put('seed', ...Q(a, b), rad * s, rad * s, rad * s * 0.9, c)
      if (i) ctx.beam(Q(...pts[i - 1]), Q(a, b), rad * s, c)
    }
  }
  const pd = (u, v, w, ht, c, rz = 0, zo = 0.02) => {
    const [x, yy, z] = P(u, v)
    put('box', x, yy, z - zo * s, w * s, ht * s, 0.04 * s, c, 0, 0, rz)
  }
  const st = (u, v, w, ht, c, rz = 0, zo = 0.006) => {
    const [x, yy, z] = P(u, v)
    put('box', x, yy, z - zo * s, w * s, ht * s, 0.014 * s, c, 0, 0, rz)
  }
  // Tailored soft-play piping welt and crisp thin whipstitch seams just inside the rounded front face, plus subtle side seams.
  const wCol = '#626274'
  ctx.beam(P(-0.42, 0.42), P(0.42, 0.42), 0.008 * s, wCol)
  ctx.beam(P(-0.42, -0.42), P(0.42, -0.42), 0.008 * s, wCol)
  ctx.beam(P(-0.42, -0.42), P(-0.42, 0.42), 0.008 * s, wCol)
  ctx.beam(P(0.42, -0.42), P(0.42, 0.42), 0.008 * s, wCol)
  for (const sg of [-1, 1]) ctx.beam([cx + sg * h, y + s / 2, cz - h], [cx + sg * h, y + s / 2, cz + h], 0.007 * s, wCol)
  for (let i = -5; i <= 5; i++) {
    const u = i * 0.074
    for (const v of [-0.42, 0.42]) st(u, v, 0.036, 0.011, '#c6c6d4')
    for (const sg of [-1, 1]) st(sg * 0.42, u, 0.011, 0.036, '#c6c6d4')
  }
  const R = 0.085
  if (ch === 'S') {
    const C = '#f2761f'
    stroke(
      curvePts(
        [
          [0.2, 0.27],
          [0.04, 0.34],
          [-0.14, 0.29],
          [-0.2, 0.15],
          [-0.1, 0.03],
          [0.1, -0.05],
          [0.2, -0.17],
          [0.13, -0.3],
          [-0.05, -0.35],
          [-0.22, -0.27],
        ],
        26,
      ),
      R,
      C,
    )
    for (const [w, ht, ang] of [[0.155, 0.034, 0], [0.155, 0.034, Math.PI / 2], [0.095, 0.026, Math.PI / 4], [0.095, 0.026, -Math.PI / 4]])
      st(-0.15, 0.19, w, ht, '#12121e', ang, 0.084) // embroidered black four-point star
    stroke([[0.19, 0.33], [0.21, 0.25]], 0.032, LIME, 0.065)
    put('seed', P(0.21, 0.21)[0], P(0.21, 0.21)[1], fz - 0.065 * s, 0.044 * s, 0.052 * s, 0.038 * s, LIME) // subtle lime bead drip
  } else if (ch === 'O') {
    const C = '#8a3fc4'
    stroke(
      curvePts([[0, 0.34], [0.19, 0.26], [0.24, 0], [0.19, -0.26], [0, -0.34], [-0.19, -0.26], [-0.24, 0], [-0.19, 0.26], [0, 0.34]], 30),
      R,
      C,
    )
    put('seed', ...P(0, -0.02), 0.14 * s, 0.17 * s, 0.07 * s, '#b07ae0')
    put('seed', ...P(0.04, 0.03), 0.08 * s, 0.09 * s, 0.09 * s, '#c69cf0')
    put('seed', ...P(-0.05, -0.07), 0.07 * s, 0.07 * s, 0.08 * s, '#9a5cd0') // crumpled lump in the hole
    pd(-0.02, -0.23, 0.13, 0.07, '#e2d8bc', 0, 0.03) // small woven tag at the foot of the hole
    st(-0.02, -0.23, 0.056, 0.026, '#3a2a4a', 0, 0.056)
    st(-0.02, -0.23, 0.026, 0.022, JADE, 0, 0.062) // embroidered jade eye on woven tag
    stroke([[0.15, 0.33], [0.16, 0.24], [0.15, 0.14]], 0.04, LIME, 0.07)
    put('seed', P(0.15, 0.1)[0], P(0.15, 0.1)[1], fz - 0.07 * s, 0.065 * s, 0.075 * s, 0.05 * s, LIME) // lime drip over the rim
  } else if (ch === 'F') {
    const C = '#3a6ff2' // punchy cobalt for clear day/night/grayscale contrast
    stroke([[-0.19, -0.33], [-0.19, 0.33]], R, C)
    stroke([[-0.19, 0.33], [0.24, 0.33]], R, C) // stem and LONG top bar
    stroke([[-0.19, 0.03], [0.1, 0.03]], R, C) // clearly SHORTER middle bar; lower right completely empty (unambiguously F, never E)
    for (const v of [-0.11, -0.19, -0.27]) st(-0.19, v, 0.095, 0.024, '#12121e', 0.68, 0.084) // surface embroidered slashed vents on the stem
  } else {
    const C = '#d62b2b'
    stroke([[-0.25, 0.3], [0.25, 0.3]], R, C)
    stroke([[0, 0.3], [0, -0.34]], R, C)
    for (const v of [0.1, -0.05, -0.2]) st(0, v, 0.012, 0.11, '#961818', 0, 0.082) // surface corduroy ribs
    put('seed', P(0, 0.3)[0], P(0, 0.3)[1], fz - 0.068 * s, 0.082 * s, 0.082 * s, 0.042 * s, '#101018') // round black patch
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10
      st(cos(a) * 0.098, 0.3 + sin(a) * 0.098, 0.028, 0.02, '#ded8c8', a, 0.084)
    } // stitched edge hugging button
  }
  // Soft felt cones sewn into the rounded corners; count, size, lean and tone vary per cube so the row does not look machine-stamped.
  const corners = [[-1, 1], [1, 1], [-1, -1], [1, -1]]
  corners.forEach(([sx, sy], i) => {
    if ((k === 1 && i === 3) || (k === 3 && i === 0)) return
    const ht = (0.15 + 0.09 * randomAt(k * 7 + i + 1)) * s,
      rad = (0.052 + 0.026 * randomAt(k * 3 + i + 9)) * s,
      lean = (randomAt(k * 5 + i + 2) - 0.5) * 0.45,
      up = 0.25 + 0.32 * randomAt(k * 11 + i + 4)
    const q = 0.385,
      shade = ['#8f8f9e', '#9a9aa8', '#85859a', '#a2a2b0'][(k + i) % 4]
    put('spire', cx + sx * q * s, y + sy * q * s, fz - ht / 2 + 0.035, rad, ht, rad, shade, Math.PI / 2 - sy * up, 0, -sx * (0.25 + lean))
  })
}

export function softApocalypse() {
  const cx = -29.2,
    cz = 31.6,
    s = 0.7,
    gap = 0.1
  // Low charcoal felt plinth (unchanged 3.1 x 1.0 m footprint, top 0.56) on a 5 cm recessed shadow toe-kick, with upholstered welt trim and flush-grounded backstop rail.
  put('box', cx, y0(0.025), cz, 3.02, 0.05, 0.92, '#343442')
  put('box', cx, y0(0.305), cz, 3.1, 0.51, 1.0, '#4a4a5a')
  ctx.beam([cx - 1.55, y0(0.558), cz - 0.5], [cx + 1.55, y0(0.558), cz - 0.5], 0.014, '#646476')
  for (const sg of [-1, 1]) ctx.beam([cx + sg * 1.55, y0(0.558), cz - 0.5], [cx + sg * 1.55, y0(0.558), cz + 0.5], 0.014, '#646476')
  put('box', cx, y0(0.62), cz + 0.39, 3.1, 0.12, 0.22, '#3c3c4a') // flush on plinth top (y 0.56..0.68), clear behind blocks
  ctx.beam([cx - 1.55, y0(0.68), cz + 0.28], [cx + 1.55, y0(0.68), cz + 0.28], 0.014, '#58586a')
  // Subtle stitched colour-accent felt tabs along lower plinth hem echoing the four letters.
  for (const [dx, col] of [[-1.12, '#f2761f'], [-0.4, '#8a3fc4'], [0.4, '#3a6ff2'], [1.12, '#d62b2b']])
    put('box', cx + dx, y0(0.085), cz - 0.505, 0.32, 0.034, 0.014, col)
  // Clean readable plinth front card (preserving held name 'Soft Apocalypse' not to be renamed yet).
  put('box', cx, y0(0.31), cz - 0.504, 1.32, 0.31, 0.016, '#dcd3c2')
  ctx.sign('Soft Apocalypse', cx, y0(0.31), cz - 0.514, 1.24, 0.27, '#f5efe2', 0, '#2c253a')
  // Four soft blocks seated DEAD FLUSH on the plinth top (bottom y0(.56), back z 31.83 clear of backstop at 31.88).
  for (let i = 0; i < 4; i++) letterBlock(cx - 1.2 + i * (s + gap), y0(0.56 + s / 2), cz - 0.12, s, 'SOFT'[i], i)
  // Quilted pastel floor mat in front of the plinth (unchanged footprint, four display cubes only).
  blob(-29.6, y0(0.014), 29.0, 1.4, 0.014, 0.85, '#f4efe2')
  blob(-29.6, y0(0.024), 29.0, 1.34, 0.022, 0.79, '#d9ecd2')
  pool(cx, y0(0.03), cz - 0.6, 1.6, 0.9, '255,190,130')
}
