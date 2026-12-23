// The all-lands board: one lever for every land, laid out under a painted mountain. The opening shift starts here and
// wakes the park from the ground up. Built from the same parts as the switch each land has on its own wall.
import {fit} from '../../style/walls.mjs'
import {board} from '../../style/signage.mjs'
import {mix, PI} from '../../core/prop-kit.mjs'
import {LANDS} from '../../core/lands.mjs'
import {crest} from '../../style/crests.mjs'
const NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  STEEL = '#b7bfc7',
  WARM = '#fff0c8'
const ROWS = [
  ['under', 'crew', 'star', 'tide', 'pipe'],
  ['dig', 'yard', 'orchard', 'market', 'clock'],
  ['collect', 'midway', 'paper', 'cloud'],
]
const NAMES = {
  under: 'Tunnels',
  crew: 'Crew',
  star: 'Star Post',
  tide: 'Lagoon',
  pipe: 'Sluice',
  dig: 'Dig',
  yard: 'Yard',
  orchard: 'Orchard',
  market: 'Market',
  clock: 'Clocks',
  collect: 'Vault',
  midway: 'Midway',
  paper: 'Paper',
  cloud: 'Cloud',
}
const at = (r, i) => [(i - (ROWS[r].length - 1) / 2) * 0.72, 0.98 + r * 0.66]

export function buildAllLandsPowerBoard({level = '0', x, z, y = 0, ang = 0}) {
  fit(
    'power|all',
    b => {
      // a stepped mountain of steel plate on a fat plinth
      b.box(4.3, 0.34, 0.5, 0, 0.17, -0.22, {c: INK, bevel: 0.05})
      b.box(4.36, 0.1, 0.56, 0, 0.38, -0.22, {c: ORANGE, bevel: 0.03})
      for (let r = 0; r < 3; r++) {
        const w = [4.1, 3.75, 3.1][r]
        b.box(w, 0.62, 0.24 - 0.03 * r, 0, 0.98 + r * 0.66, -0.13, {c: [mix(NAVY, INK, 0.2 * r), BLUE], bevel: 0.05})
        b.box(w + 0.1, 0.05, 0.3 - 0.03 * r, 0, 0.98 + r * 0.66 + 0.33, -0.14, {c: r === 1 ? POP : ORANGE, bevel: 0.015})
      }
      b.slab(
        [[-1.62, 2.64], [1.62, 2.64], [0.72, 3.28], [0.36, 3.12], [0, 3.5], [-0.42, 3.06], [-0.8, 3.2]],
        0.16,
        0,
        0,
        -0.1,
        {c: [NAVY, '#6f94a8']},
      )
      b.slab([[-0.24, 3.27], [0.2, 3.33], [0, 3.5]], 0.05, 0, 0, -0.2, {c: '#ffffff'})
      b.ball(0.1, 1.15, 3.32, -0.14, {c: WARM, glow: true, detail: 0})
      for (const s of [-1, 1]) {
        b.cyl(0.05, 2.5, s * 2.2, 1.55, -0.1, {c: STEEL, n: 6})
        b.cyl(0.05, 2.6, s * 1.9, 4.2, -0.1, {c: STEEL, n: 6})
        for (const h of [0.8, 2.2]) b.box(0.16, 0.08, 0.14, s * 2.2, h, -0.1, {c: INK})
      }
      ROWS.forEach((row, r) =>
        row.forEach((k, i) => {
          const L = LANDS[k],
            [u, h] = at(r, i)
          b.box(0.62, 0.52, 0.06, u, h, -0.27 + (0.03 * r) / 2, {c: [mix(L.wall[0], INK, 0.2), L.wall[1]], bevel: 0.02})
          b.box(0.62, 0.04, 0.05, u, h + 0.24, -0.29, {c: L.metal[0]})
          b.box(0.13, 0.34, 0.03, u - 0.16, h + 0.02, -0.305, {c: INK})
          b.box(0.05, 0.28, 0.02, u - 0.16, h + 0.02, -0.322, {c: L.glow, glow: true})
          b.cyl(0.05, 0.06, u - 0.16, h - 0.04, -0.33, {c: L.metal[0], rx: PI / 2, n: 8})
          b.bar([[u - 0.16, h - 0.04, -0.34], [u - 0.16, h + 0.13, -0.42]], 0.018, {c: STEEL, n: 5})
          b.ball(0.052, u - 0.16, h + 0.15, -0.43, {c: L.pop, detail: 0})
          b.ball(0.022, u + 0.26, h + 0.16, -0.31, {c: L.glow, glow: true, gem: 1})
          crest(b, k, u + 0.12, h - 0.02, -0.3, 0.5)
        }),
      )
      // the master lever, in reach at the right end
      b.box(0.3, 0.9, 0.2, 2.0, 1.3, -0.2, {c: [INK, NAVY], bevel: 0.04})
      b.bar([[2.0, 1.2, -0.32], [2.0, 1.62, -0.5]], 0.035, {c: STEEL, n: 6})
      b.box(0.26, 0.09, 0.09, 2.0, 1.65, -0.51, {c: '#e2483a', bevel: 0.03})
    },
    'crew',
    level,
    x,
    y,
    z,
    ang,
  )
  ROWS.forEach((row, r) =>
    row.forEach((k, i) => {
      const [u, h] = at(r, i)
      board({
        key: 'power|' + k,
        level,
        x,
        y,
        z,
        ang,
        p: {x: u + 0.1, y: h - 0.18, z: -0.302, w: 0.38, h: 0.1},
        bg: '#16182a',
        px: 420,
        draw: (g, W, H, L) => L(g, NAMES[k], W / 2, H / 2, H * 0.56, W * 0.92, '#fff4da', '#16182a', '#16182a'),
      })
    }),
  )
}
