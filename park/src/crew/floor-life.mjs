// Signs of daily use: the shift wall, floor wear, cabinet sides and small things round the dock bays.
import {fit} from '../style/walls.mjs'
import {PI, cos, sin, tau, mix} from '../core/prop-kit.mjs'
import {NAVY, BLUE, ORANGE, INK, CREAM, POP, WOOD2, WOOD, RED, rnd, E_, STEEL2, STEEL, W_, eye} from './street-kit.mjs'
import {board} from '../style/signage.mjs'

// ---- North face of the changing block, on the crew's main walk: hooks, notices, a photo wall and a mural by the night shift.
export function buildShiftWall({level = '0', y = 0}) {
  fit(
    'shift|wall',
    b =>
      b.at(-66.75, 0, 41.99, PI, () => {
        b.box(6.3, 3.6, 0.06, 0, 1.8, 0.02, {c: ['#26364e', '#3a4f86']})
        b.box(6.3, 0.95, 0.1, 0, 0.48, 0, {c: [NAVY, BLUE]})
        b.box(6.3, 0.08, 0.14, 0, 0.98, -0.02, {c: ORANGE})
        b.box(6.3, 0.12, 0.18, 0, 3.58, -0.03, {c: ORANGE})
        for (const u of [-3.1, 3.1]) b.box(0.16, 3.6, 0.2, u, 1.8, -0.03, {c: INK, bevel: 0.03})
        // mural: the wheel at dawn with everyone on it, painted with whatever was left in the tins
        b.slab(
          [[-1.5, 0], [1.5, 0], [1.5, 0.35], [0.9, 0.75], [0.3, 0.4], [-0.4, 0.9], [-1.0, 0.45], [-1.5, 0.7]],
          0.03,
          -1.45,
          1.08,
          -0.03,
          {c: ['#4a3f86', '#a8446a']},
        )
        b.cyl(0.5, 0.03, -1.45, 2.5, -0.02, {c: '#ffb845', rx: PI / 2, n: 20})
        b.ring(0.78, 0.05, -1.45, 2.3, -0.08, {c: CREAM, n: 24, m: 4})
        for (let k = 0; k < 8; k++) {
          const a = (k * PI) / 4 + 0.2,
            c = ['#ff7583', '#4cb6b0', POP, '#8b6fd6'][k % 4]
          b.bar([[-1.45, 2.3, -0.08], [-1.45 + 0.78 * cos(a), 2.3 + 0.78 * sin(a), -0.08]], 0.02, {c: CREAM, n: 4})
          b.at(-1.45 + 0.8 * cos(a), 2.3 + 0.8 * sin(a), -0.1, 0, () => {
            b.ball(0.115, 0, 0, 0, {c, detail: 1, s: [1, 1, 0.4]})
            for (const q of [-1, 1]) b.ball(0.025, q * 0.04, 0.03, -0.05, {c: INK, detail: 0})
          })
        }
        for (const q of [-1, 1])
          b.slab([[-0.05, 0], [0.05, 0], [0.02, 1.2], [-0.02, 1.2]], 0.03, -1.45 + q * 0.3, 1.12, -0.07, {c: CREAM, rz: q * -0.24 * -1})
        // photo wall
        for (let i = 0; i < 8; i++) {
          const u = 0.55 + (i % 4) * 0.42,
            h = 2.75 - 0.52 * ((i / 4) | 0),
            c = ['#7ee0d4', '#ffb0c4', '#ffe08a', '#c8b0ff'][i % 4]
          b.at(u, h, -0.05, 0, () => {
            b.box(0.35, 0.43, 0.03, 0, 0, 0, {c: CREAM, rz: 0.05 * (((i * 7) % 3) - 1)})
            b.box(0.29, 0.29, 0.034, 0, 0.04, -0.002, {c})
            b.ball(0.09, 0, 0.0, -0.02, {c: ['#8b6fd6', '#4cb6b0', ORANGE, '#86c95d', '#ff7583'][i % 5], detail: 0, s: [1, 1.15, 0.3]})
            for (const q of [-1, 1]) {
              b.ball(0.022, q * 0.035, 0.02, -0.05, {c: INK, detail: 0})
              if (i % 3)
                b.bar([[q * 0.05, 0.08, -0.02], [q * 0.1, 0.16, -0.02]], 0.012, {c: INK, n: 4})
            }
          })
        }
        b.bar([[0.3, 3.05, -0.06], [1.2, 2.98, -0.06], [2.1, 3.05, -0.06]], 0.01, {c: INK, n: 3})
        // hooks: a coat, a cap, a satchel, an umbrella, one empty
        b.box(2.5, 0.12, 0.06, 1.35, 1.78, -0.04, {c: [WOOD2, WOOD]})
        for (let i = 0; i < 5; i++)
          b.bar([[0.35 + i * 0.5, 1.78, -0.07], [0.35 + i * 0.5, 1.74, -0.17], [0.35 + i * 0.5, 1.82, -0.2]], 0.018, {c: POP, n: 5})
        b.slab([[-0.17, 0], [0.17, 0], [0.24, -0.72], [-0.24, -0.72]], 0.13, 0.35, 1.72, -0.16, {c: ['#1f6a6f', '#4cb6b0']})
        b.box(0.42, 0.05, 0.15, 0.35, 1.1, -0.16, {c: POP})
        b.lathe([[0.2, 0], [0.14, 0.03], [0.12, 0.13], [0.001, 0.16]], 0.85, 1.62, -0.17, {c: RED, n: 10, rx: 0.5})
        b.box(0.36, 0.28, 0.14, 1.35, 1.3, -0.15, {c: ['#8a4a2a', ORANGE], bevel: 0.03})
        b.bar([[1.2, 1.42, -0.15], [1.35, 1.76, -0.18], [1.5, 1.42, -0.15]], 0.016, {c: '#8a4a2a', n: 4})
        b.lathe([[0.001, -0.6], [0.07, -0.1], [0.05, 0]], 1.85, 1.7, -0.16, {c: '#8b6fd6', n: 8})
      }),
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'shiftphotos',
    level,
    x: -66.75,
    y,
    z: 41.99,
    ang: PI,
    p: {x: 1.2, y: 3.25, w: 2.4, h: 0.3, z: -0.05},
    bg: '#26364e',
    px: 200,
    draw: (g, W, H, L) => L(g, 'Faces of the month · all of them', W / 2, H / 2, H * 0.72, W * 0.96, '#ffd54a', '#26364e', '#26364e'),
  })
}

// ---- What eight shifts a day do to a floor: pale patches where people stand, dark arcs where wheels turn.
export function buildFloorWear({level = '0', y = 0, at = []}) {
  fit(
    'wear|' + level,
    b => {
      for (const [k, x, z, h, a = 0, r = 1.2] of at) {
        if (k === 'stand')
          for (let i = 0; i < 3; i++)
            b.slab(
              Array.from({length: 11}, (_, j) => {
                const t = (j * tau) / 11,
                  q = (1 - 0.24 * i) * (0.85 + 0.25 * rnd(j + i * 7 + x))
                return [0.95 * r * 0.6 * q * cos(t), 0.5 * r * 0.6 * q * sin(t)]
              }),
              0.004,
              x,
              h + 0.003 * i,
              z,
              {c: ['#6f7a8e', '#8a94a4', '#a5adb8'][i], rx: -PI / 2, ry: 0},
            )
        else if (k === 'path')
          for (let i = 0; i < 14; i++)
            b.slab(
              Array.from({length: 9}, (_, j) => {
                const t = (j * tau) / 9,
                  q = 0.8 + 0.4 * rnd(j + i * 9)
                return [0.42 * q * cos(t), 1.35 * q * sin(t)]
              }),
              0.004,
              x + 0.18 * sin(i * 1.9),
              h + 0.001 * (i % 3),
              z + i * 2.1,
              {c: i % 2 ? '#565c80' : '#50557a', rx: -PI / 2},
            )
        else
          for (const s of [-0.32, 0.32])
            for (const q of [0, 0.09])
              b.bar(
                Array.from({length: 7}, (_, j) => {
                  const t = a + (j * PI) / 12,
                    R = r + s + q
                  return [x + R * cos(t), h, z + R * sin(t)]
                }),
                0.02,
                {c: '#1a1824', n: 3, s: [1, 0.2, 1]},
              )
      }
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
}

// The crew's game cabinets show their backs and ends to the Wardrobe walk: painted sides, vents, and stickers nobody will own up to.
export function buildCabinetSides({level = '1', y = 0}) {
  fit(
    'cab|sides',
    b => {
      for (let i = 0; i < 6; i++) {
        const z = 38.8 + i,
          c = ['#ffd54a', '#ff7583', '#7ef3ff', '#b4f53a', '#ff9a52', '#c98bff'][i]
        b.at(-54.88, 0, z, E_, () => {
          b.box(0.74, 1.6, 0.03, 0, 0.95, 0, {c: [INK, '#3a2350'], bevel: 0.01})
          for (let k = 0; k < 4; k++) b.box(0.44, 0.03, 0.03, 0, 0.3 + k * 0.08, -0.03, {c: STEEL2})
          b.slab(
            Array.from({length: 10}, (_, k) => {
              const r = k % 2 ? 0.13 : 0.27
              return [r * cos((k * PI) / 5 + i), r * sin((k * PI) / 5 + i)]
            }),
            0.03,
            0,
            1.3,
            -0.03,
            {c},
          )
          b.ball(0.09, 0, 1.3, -0.05, {c: CREAM, detail: 0, s: [1, 1, 0.5]})
          b.ball(0.04, 0.02, 1.3, -0.1, {c: INK, detail: 0})
        })
      }
      b.at(-55.3, 0, 38.35, 0, () => {
        b.box(0.76, 1.7, 0.03, 0, 0.95, 0, {c: [INK, '#4a2f7a'], bevel: 0.01})
        for (let k = 0; k < 3; k++)
          b.slab(
            [[-0.3, 0], [0.0, 0.18], [0.3, 0], [0.3, 0.12], [0, 0.3], [-0.3, 0.12]],
            0.03,
            0,
            0.45 + k * 0.34,
            -0.03,
            {c: [ORANGE, POP, '#7ef3ff'][k]},
          )
        b.box(0.26, 0.2, 0.02, 0.12, 1.6, -0.03, {c: CREAM, rz: 0.1})
      })
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
}

// ---- Small signs of life round the dock and the bays: a tap with a drain, umbrellas for runners, a patient, a count on a board.
export function buildDockOddments({level = '0', y = 0}) {
  fit(
    'corners',
    b => {
      b.at(-83, -0.07, 58.6, 0, () => {
        b.cyl(0.55, 0.05, 0, 0.03, -0.35, {c: INK, n: 12})
        for (let k = 0; k < 5; k++) b.box(0.8, 0.03, 0.05, 0, 0.065, -0.6 + k * 0.12, {c: STEEL2})
        b.box(0.2, 1.15, 0.2, 0, 0.58, 0.1, {c: ['#1f6a6f', '#4cb6b0'], bevel: 0.03})
        b.bar([[0, 1.0, 0], [0, 1.05, -0.2], [0, 0.92, -0.28]], 0.035, {c: STEEL, n: 7})
        b.ring(0.08, 0.02, 0, 1.2, 0.05, {c: RED, rx: PI / 2, n: 9})
        b.lathe([[0.15, 0], [0.19, 0.3]], 0, 0.06, -0.35, {c: [ORANGE, POP], n: 10})
        b.cyl(0.175, 0.02, 0, 0.33, -0.35, {c: '#7ef3ff', n: 10})
        for (let k = 0; k < 3; k++) b.ring(0.2 - 0.03 * k, 0.03, 0.3, 0.85 - 0.02 * k, 0.1, {c: '#86c95d', n: 12, m: 4})
      })
      b.at(-70.45, -0.07, 4.5, W_, () => {
        b.lathe([[0.26, 0], [0.3, 0.08], [0.24, 0.5], [0.28, 0.56]], 0, 0, 0, {c: [INK, NAVY], n: 10})
        b.ring(0.27, 0.03, 0, 0.56, 0, {c: ORANGE, rx: PI / 2, n: 14})
        ;['#ff7583', POP, '#4cb6b0', '#8b6fd6', ORANGE].forEach((c, i) => {
          const a = (i * tau) / 5,
            u = 0.13 * cos(a),
            v = 0.13 * sin(a)
          b.lathe([[0.02, 0], [0.075, 0.55], [0.02, 0.62]], u, 0.35, v, {c: [mix(c, INK, 0.3), c], n: 7})
          b.bar([[u, 0.95, v], [u * 1.3, 1.2, v * 1.3], [u * 1.9, 1.24, v * 1.9], [u * 2.1, 1.14, v * 2.1]], 0.018, {c: WOOD, n: 5})
        })
      })
      // a soft toy on a damaged case, waiting for its stitches
      b.at(-65.5, 0.78, 67.2, 0.4, () => {
        b.ball(0.2, 0, 0.2, 0, {c: ['#5a2f8a', '#a878dc'], detail: 1, s: [1, 1.05, 0.9]})
        b.ball(0.17, 0, 0.48, 0, {c: ['#7a4ab0', '#c49af0'], detail: 1})
        eye(b, -0.07, 0.52, -0.12, 0.055, INK)
        b.box(0.11, 0.025, 0.03, 0.07, 0.52, -0.15, {c: INK, rz: 0.7})
        b.box(0.11, 0.025, 0.03, 0.07, 0.52, -0.15, {c: INK, rz: -0.7})
        b.ring(0.165, 0.03, 0, 0.56, 0, {c: CREAM, rx: 1.3, n: 12, m: 4})
        for (const q of [-1, 1]) {
          b.bar([[q * 0.15, 0.25, 0], [q * 0.3, 0.14, -0.08]], 0.05, {c: '#a878dc', n: 6})
          b.ball(0.075, q * 0.12, 0.04, -0.14, {c: '#7a4ab0', gem: 1})
          b.bar([[q * 0.08, 0.62, 0], [q * 0.14, 0.76, 0]], 0.02, {c: POP, n: 5})
          b.ball(0.04, q * 0.14, 0.78, 0, {c: ORANGE, gem: 1})
        }
      })
      b.at(-69.6, 0, 71.0, E_, () => {
        for (const q of [-1, 1]) b.box(0.9, 1.25, 0.04, 0, 0.62, q * 0.16, {c: [WOOD2, WOOD], rx: q > 0 ? 0.2 : 0})
        b.box(0.76, 0.95, 0.02, 0, 0.68, -0.19, {c: '#1c2a26'})
      })
    },
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'dropcount',
    level,
    x: -69.6,
    y,
    z: 71.0,
    ang: E_,
    p: {x: 0, y: 0.76, w: 0.74, h: 0.6, z: -0.215},
    bg: '#1c2a26',
    px: 300,
    draw: (g, W, H, L) => {
      L(g, 'Boxes dropped today', W / 2, H * 0.3, H * 0.3, W * 0.92, '#fff4da', '#1c2a26', '#1c2a26')
      L(g, '2, both soft', W / 2, H * 0.7, H * 0.34, W * 0.9, '#ffd54a', '#1c2a26', '#1c2a26')
    },
  })
}
