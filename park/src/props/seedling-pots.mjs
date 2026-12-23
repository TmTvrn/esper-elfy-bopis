// One plant grows up through the building (guide: the seedling). Every land has it in a different pot: a sprout in the
// Underway, a bush on the Station and the Loop, a young tree in the Attic. Same leaves and same glowing bud everywhere.
import {define, PI, sin, cos} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'

const LEAF = ['#3f9d6c', '#63c08a', '#8fdc9c'],
  STEM = '#6b4a34',
  BUD = '#ffe27a',
  SOIL = '#3a2a22'
// land: [stage 0..3, pot]. A pot is a side profile [radius, height] turned round n sides.
const POTS = {
  under: [0, [[0.001, 0], [0.13, 0], [0.17, 0.16], [0.19, 0.18], [0.15, 0.2]], 6],
  tide: [1, [[0.001, 0], [0.1, 0], [0.2, 0.1], [0.22, 0.22], [0.17, 0.3]], 12],
  star: [1, [[0.001, 0], [0.15, 0], [0.15, 0.05], [0.08, 0.1], [0.2, 0.3]], 8],
  pipe: [1, [[0.001, 0], [0.17, 0], [0.17, 0.26], [0.2, 0.27], [0.2, 0.31], [0.16, 0.31]], 10],
  dig: [1, [[0.001, 0], [0.18, 0], [0.22, 0.12], [0.16, 0.28]], 5],
  yard: [1, [[0.001, 0], [0.14, 0], [0.2, 0.3], [0.21, 0.33], [0.18, 0.33]], 4],
  market: [2, [[0.001, 0], [0.12, 0], [0.22, 0.16], [0.18, 0.3], [0.2, 0.33]], 14],
  clock: [2, [[0.001, 0], [0.16, 0], [0.11, 0.08], [0.2, 0.2], [0.2, 0.32]], 9],
  collect: [2, [[0.001, 0], [0.09, 0], [0.09, 0.06], [0.21, 0.14], [0.19, 0.34]], 12],
  midway: [2, [[0.001, 0], [0.13, 0], [0.23, 0.34], [0.19, 0.34]], 7],
  crew: [1, [[0.001, 0], [0.16, 0], [0.18, 0.28], [0.15, 0.28]], 8],
  paper: [3, [[0.001, 0], [0.19, 0], [0.19, 0.3], [0.21, 0.34], [0.17, 0.34]], 4],
  cloud: [3, [[0.001, 0], [0.1, 0], [0.23, 0.14], [0.23, 0.24], [0.16, 0.36]], 16],
  orchard: [3, [[0.001, 0], [0.17, 0], [0.23, 0.36], [0.2, 0.36]], 11],
  // three rooms with a pot of their own: an ink bottle, a throwing cup, a stacking ring
  ink: [1, [[0.001, 0], [0.19, 0], [0.2, 0.2], [0.1, 0.26], [0.1, 0.33], [0.14, 0.35]], 8, 'paper'],
  games: [1, [[0.001, 0], [0.13, 0], [0.18, 0.28], [0.21, 0.3], [0.17, 0.33]], 6, 'midway'],
  tumble: [1, [[0.001, 0], [0.17, 0], [0.22, 0.07], [0.17, 0.14], [0.2, 0.21], [0.16, 0.29]], 14, 'orchard'],
  // and one in the theatre: a little drum by the side door
  grin: [1, [[0.001, 0], [0.17, 0], [0.17, 0.04], [0.13, 0.1], [0.21, 0.3], [0.17, 0.3]], 6, 'midway'],
}
for (const [k, [stage, profile, n, land = k]] of Object.entries(POTS)) {
  const L = LANDS[land]
  define('seedling_' + k, b => {
    const top = profile.at(-1)[1]
    b.lathe(profile, 0, 0, 0, {c: L.wall[1], n})
    b.ring(profile.at(-1)[0], 0.018, 0, top, 0, {c: L.metal[0], rx: PI / 2, m: 4, n: Math.max(8, n)})
    b.cyl(profile.at(-1)[0] * 0.93, 0.02, 0, top - 0.03, 0, {c: SOIL, n})
    const leaf = (x, y, z, a, s, c) =>
      b.ball(0.07 * s, x + cos(a) * 0.07 * s, y, z + sin(a) * 0.07 * s, {c, detail: 0, s: [1.25, 0.3, 1.25]})
    const bud = (x, y, z, r) => b.ball(r, x, y, z, {c: BUD, glow: true, gem: true})
    const stem = (p, q, r) => b.bar([p, q], r, {c: STEM, n: 5, smooth: false})
    if (stage === 0) {
      stem([0, top - 0.03, 0], [0.01, top + 0.14, 0], 0.012)
      for (const a of [0, PI]) leaf(0.01, top + 0.13, 0, a, 0.8, LEAF[2])
      bud(0.01, top + 0.17, 0, 0.022)
    } else {
      const h = [0, 0.45, 0.7, 1.25][stage],
        w = [0, 0.17, 0.22, 0.3][stage]
      stem([0, top - 0.03, 0], [0, top + h * 0.7, 0], 0.014 + stage * 0.008)
      const clumps =
        stage === 1
          ? [[0, 0.6, 0]]
          : stage === 2
            ? [[0, 0.62, 0], [-0.5, 0.42, 0.2], [0.5, 0.5, -0.2]]
            : [[0, 0.95, 0], [-0.65, 0.7, 0.3], [0.65, 0.76, -0.25], [0, 0.66, -0.6]]
      for (const [i, [cx, cy, cz]] of clumps.entries()) {
        const x = cx * w,
          y = top + h * cy,
          z = cz * w,
          r = w * (i ? 0.7 : 1)
        if (i) stem([0, top + h * (cy - 0.25), 0], [x, y, z], 0.008 + stage * 0.003)
        b.ball(r * 0.72, x, y, z, {c: LEAF[i % 2], detail: 1, s: [1, 0.72, 1]})
        for (let j = 0; j < 7; j++) {
          const a = (j * PI * 2) / 7 + i
          leaf(x + cos(a) * r * 0.55, y + sin(j * 2.3) * r * 0.35, z + sin(a) * r * 0.55, a, 1, LEAF[(i + j) % 3])
        }
        bud(x + (i % 2 ? -0.4 : 0.3) * r, y + r * 0.55, z - r * 0.35, 0.02 + stage * 0.006)
      }
    }
  })
}
