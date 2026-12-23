// The fire pump room and its pair of pumps.
import {fit} from '../style/walls.mjs'
import {E_, RED2, RED, POP, INK, NAVY, STEEL, ORANGE, CREAM, WOOD, W_} from './street-kit.mjs'
import {cos, PI, sin, mix} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'

// ---- Fire pump room: the west side had no wall. Riser, a red reel, spare hose and the zone plan of the building.
export function buildPumpRoom({level = '0', y = 0}) {
  fit(
    'fire|west',
    b =>
      b.at(-49.36, 0, 5.5, E_, () => {
        b.box(10.9, 5.3, 0.1, 0, 2.65, 0.06, {c: ['#34414f', '#5f7484']})
        b.box(10.9, 1.1, 0.13, 0, 0.55, 0.04, {c: [RED2, RED]})
        b.box(10.9, 0.09, 0.16, 0, 1.14, 0.02, {c: POP})
        for (const u of [-5.35, -3.1, -0.85, 2.35, 5.35]) b.box(0.2, 5.3, 0.24, u, 2.65, -0.02, {c: [INK, NAVY], bevel: 0.03})
        // sprinkler riser with branches, check valve and gauges
        b.bar([[-4.2, 0, -0.28], [-4.2, 4.9, -0.28]], 0.17, {c: [RED2, RED], n: 10})
        for (const h of [0.9, 2.2, 3.5, 4.7]) b.cyl(0.25, 0.1, -4.2, h, -0.28, {c: RED2, n: 10})
        b.bar([[-4.2, 4.4, -0.28], [0, 4.4, -0.28], [5.2, 4.4, -0.28]], 0.11, {c: RED, n: 8, smooth: false})
        for (let i = 0; i < 5; i++) {
          b.bar([[-2.8 + i * 1.8, 4.4, -0.28], [-2.8 + i * 1.8, 4.0, -0.34]], 0.05, {c: RED, n: 6})
          b.slab(
            Array.from({length: 12}, (_, k) => {
              const r = k % 2 ? 0.05 : 0.11
              return [r * cos((k * PI) / 6), r * sin((k * PI) / 6)]
            }),
            0.02,
            -2.8 + i * 1.8,
            3.97,
            -0.34,
            {c: '#e2b45c', rx: PI / 2},
          )
        }
        const wheel = (u, h, r, c) => {
          b.ring(r, r * 0.16, u, h, -0.62, {c, n: 14})
          for (let k = 0; k < 3; k++) b.box(r * 0.13, r * 1.9, 0.04, u, h, -0.62, {c, rz: (k * PI) / 3})
          b.cyl(0.045, 0.3, u, h, -0.45, {c: STEEL, rx: PI / 2, n: 7})
        }
        wheel(-4.2, 1.5, 0.3, POP)
        wheel(-4.2, 2.8, 0.22, ORANGE)
        for (const [u, h, q] of [[-3.55, 1.75, 0.5], [-3.55, 2.3, -0.6]]) {
          b.cyl(0.2, 0.09, u, h, -0.12, {c: '#e2b45c', rx: PI / 2, n: 14})
          b.cyl(0.165, 0.1, u, h, -0.13, {c: CREAM, rx: PI / 2, n: 14})
          b.box(0.022, 0.15, 0.02, u + 0.03 * sin(q), h + 0.03, -0.2, {c: RED, rz: -q})
        }
        // hose reel
        b.box(1.35, 1.5, 0.22, -2.05, 1.95, -0.05, {c: [RED2, RED], bevel: 0.05})
        b.cyl(0.55, 0.1, -2.05, 1.95, -0.2, {c: INK, rx: PI / 2, n: 18})
        for (let k = 0; k < 4; k++) b.ring(0.5 - k * 0.09, 0.045, -2.05, 1.95, -0.28, {c: k % 2 ? '#e8d9b8' : '#d9c49a', n: 18, m: 4})
        b.cyl(0.13, 0.14, -2.05, 1.95, -0.28, {c: '#e2b45c', rx: PI / 2, n: 10})
        b.bar([[-1.55, 1.8, -0.3], [-1.5, 1.3, -0.34], [-1.62, 1.05, -0.36]], 0.04, {c: '#d9c49a', n: 5})
        b.lathe([[0.03, 0], [0.07, 0.22]], -1.62, 0.84, -0.36, {c: '#e2b45c', n: 7})
        // zone plan
        b.box(2.9, 2.1, 0.09, 0.75, 2.3, -0.02, {c: [INK, NAVY], bevel: 0.03})
        b.box(3.0, 0.09, 0.14, 0.75, 3.4, -0.06, {c: POP})
        // helmets and coats for the volunteer crew, whose heads are not all the same size
        b.box(2.5, 0.08, 0.34, 3.85, 2.62, -0.16, {c: WOOD})
        ;[[0.2, RED], [0.27, POP], [0.17, '#4cb6b0'], [0.24, RED]].forEach(([r, c], i) => {
          b.lathe(
            [[r * 1.35, 0], [r * 1.25, 0.04], [r, 0.06], [r * 0.85, r * 0.75], [0.001, r]],
            2.98 + i * 0.6,
            2.67,
            -0.17,
            {c: [mix(c, INK, 0.3), c], n: 10},
          )
          b.box(0.05, r * 0.9, r * 1.6, 2.98 + i * 0.6, 2.67 + r * 0.7, -0.17, {c: CREAM})
          b.cyl(0.025, 0.12, 2.98 + i * 0.6, 2.3, -0.1, {c: STEEL, rx: PI / 2, n: 5})
          b.slab(
            [[-0.2, 0], [0.2, 0], [0.27, -1.0], [-0.27, -1.0]],
            0.16,
            2.98 + i * 0.6,
            2.3,
            -0.17,
            {c: [['#8a6a1e', '#e8b93a'], ['#1f4a5a', '#4c86a0']][i % 2]},
          )
          for (const h of [-0.5, -0.82]) b.box(0.5, 0.07, 0.18, 2.98 + i * 0.6, 2.3 + h, -0.17, {c: '#d9ff9a'})
        })
        for (const u of [2.7, 3.4, 4.1, 4.8]) {
          b.lathe([[0.17, 0], [0.19, 0.26]], u, 0.02, -0.34, {c: [RED2, RED], n: 9})
          b.cyl(0.18, 0.02, u, 0.28, -0.34, {c: '#c9a26a', n: 9})
          b.ring(0.15, 0.014, u, 0.36, -0.34, {c: STEEL, n: 9, m: 4})
        }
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
    key: 'zones',
    level,
    x: -49.36,
    y,
    z: 5.5,
    ang: E_,
    p: {x: 0.75, y: 2.3, w: 2.7, h: 1.9, z: -0.08},
    bg: '#0f2436',
    px: 170,
    draw: (g, W, H, L) => {
      const C = ['#ff7583', '#ffd54a', '#4cb6b0', '#8b6fd6', '#ff9a52', '#86c95d'],
        cw = W * 0.2,
        ch = H * 0.2,
        X = i => W * 0.1 + i * cw,
        Z = j => H * 0.6 - j * ch
      L(g, 'Sprinkler zones', W / 2, H * 0.1, H * 0.11, W * 0.9, '#fff4da', '#0f2436', '#0f2436')
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          g.fillStyle = C[(i + j * 2) % 6]
          g.fillRect(X(i) + W * 0.006, Z(j) + H * 0.008, cw - W * 0.012, ch - H * 0.016)
          L(
            g,
            String(i * 3 + j + 1),
            X(i) + cw * 0.5,
            Z(j) + ch * 0.52,
            H * 0.12,
            cw * 0.6,
            '#0f2436',
            C[(i + j * 2) % 6],
            C[(i + j * 2) % 6],
          )
        }
      g.fillStyle = '#ff2a3a'
      g.beginPath()
      g.arc(X(0) + cw * 0.82, Z(0) + ch * 0.3, H * 0.03, 0, 7)
      g.fill()
      L(g, 'you are here · keep valve 4 OPEN', W / 2, H * 0.94, H * 0.075, W * 0.9, '#ffd54a', '#0f2436', '#0f2436')
    },
  })
}

// Two proper pumps in the open middle of the pump room, where a visitor on the walk can see them working.
export function buildPumpPair({level = '0', y = 0}) {
  fit(
    'fire|pair',
    b => {
      for (const [i, z] of [2.6, 6.2].entries())
        b.at(-45.9, 0, z, W_, () => {
          b.chamfer(2.3, 0.22, 1.15, 0, 0.11, 0, {c: [INK, NAVY], r: 0.04})
          for (const u of [-0.9, 0.9]) b.box(0.16, 0.3, 0.9, u, 0.32, 0, {c: INK})
          // motor with fins
          b.cyl(0.4, 1.0, -0.5, 0.75, 0, {c: [RED2, RED], rz: PI / 2, n: 14})
          for (let k = 0; k < 6; k++) b.cyl(0.45, 0.05, -0.92 + k * 0.17, 0.75, 0, {c: RED2, rz: PI / 2, n: 14})
          b.cyl(0.3, 0.14, -1.08, 0.75, 0, {c: INK, rz: PI / 2, n: 12})
          b.box(0.4, 0.2, 0.3, -0.5, 1.2, 0, {c: '#e0a040', bevel: 0.03})
          b.cyl(0.14, 0.4, 0.16, 0.75, 0, {c: STEEL, rz: PI / 2, n: 8})
          for (let k = 0; k < 3; k++) b.cyl(0.2, 0.03, 0.05 + k * 0.1, 0.75, 0, {c: POP, rz: PI / 2, n: 10})
          // snail-shell pump
          b.ring(0.36, 0.2, 0.68, 0.8, 0, {c: [RED2, RED], n: 16, m: 7})
          b.cyl(0.34, 0.3, 0.68, 0.8, 0, {c: RED, rx: PI / 2, n: 14})
          b.cyl(0.16, 0.12, 0.68, 0.8, -0.24, {c: '#e0a040', rx: PI / 2, n: 10})
          b.bar([[1.0, 0.86, 0], [1.04, 1.4, 0], [1.04, 2.0, 0]], 0.15, {c: RED, n: 9})
          b.cyl(0.23, 0.08, 1.04, 1.95, 0, {c: STEEL, n: 10})
          b.bar([[1.04, 2, 0], [1.04, 4.3, 0]], 0.13, {c: RED, n: 9})
          b.ring(0.26, 0.04, 1.04, 1.5, -0.32, {c: POP, n: 14})
          for (let k = 0; k < 3; k++) b.box(0.03, 0.5, 0.03, 1.04, 1.5, -0.32, {c: POP, rz: (k * PI) / 3})
          b.cyl(0.03, 0.3, 1.04, 1.5, -0.18, {c: STEEL, rx: PI / 2, n: 6})
          b.cyl(0.19, 0.08, 0.4, 1.62, 0, {c: '#e0a040', rx: PI / 2, n: 14})
          b.cyl(0.155, 0.1, 0.4, 1.62, 0, {c: CREAM, rx: PI / 2, n: 14})
          b.box(0.02, 0.14, 0.02, 0.43, 1.65, -0.06, {c: RED, rz: -0.6})
          b.cyl(0.025, 0.55, 0.4, 1.3, 0, {c: STEEL, n: 6})
          b.cyl(0.2, 0.04, -0.5, 1.72, 0, {c: INK, rx: PI / 2, n: 14})
          b.cyl(0.17, 0.06, -0.5, 1.72, 0, {c: i ? '#7dff9a' : POP, glow: true, rx: PI / 2, n: 14})
          b.cyl(0.02, 0.4, -0.5, 1.45, 0, {c: STEEL, n: 5})
          for (let k = 0; k < 10; k++)
            for (const q of [-1, 1]) b.box(0.2, 0.01, 0.09, -1.15 + k * 0.255, 0.05, q * 0.78, {c: k % 2 ? POP : INK})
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
