// Seed Spur in the Underway and its parts rack.
import {fit} from '../../style/walls.mjs'
import {INK, rnd, WARM, NAVY, WOOD2, WOOD, CREAM, ORANGE, STEEL, POP, E_, RED, STEEL2} from '../street-kit.mjs'
import {PI, mix} from '../../core/prop-kit.mjs'
import {board} from '../../style/signage.mjs'

export function buildSpurEnd({level = 'B', y = 0}) {
  fit(
    'spur|end',
    b => {
      b.at(11, 0, 86.86, 0, () => {
        b.box(5.8, 2.4, 0.1, 0, 1.2, 0.04, {c: ['#141a3a', '#4a3f9a']})
        for (const s of [-1, 1]) b.box(0.26, 2.4, 0.4, s * 2.86, 1.2, -0.08, {c: [INK, '#6b43a5'], bevel: 0.04})
        b.box(6, 0.12, 0.3, 0, 2.28, -0.12, {c: ['#6b43a5', '#b078e6'], bevel: 0.05})
        for (let i = 0; i < 24; i++)
          b.ball(0.03 + 0.02 * (i % 3), -2.5 + 5 * rnd(i), 1.5 + 0.6 * rnd(i * 3 + 2), -0.03, {c: WARM, glow: true, detail: 0})
        b.at(0, -0.62, 0, 0, () => {
          // the platform above, painted: track on trestles, a coach arriving with every window lit, and an arrow for the lift
          b.box(5.4, 0.12, 0.05, 0, 1.5, -0.05, {c: '#e2b45c'})
          for (let i = 0; i < 8; i++) b.box(0.09, 1.4, 0.05, -2.45 + i * 0.7, 0.78, -0.04, {c: '#6d4426', rz: i % 2 ? 0.12 : -0.12})
          b.chamfer(2.9, 0.72, 0.12, 0.5, 1.98, -0.08, {c: ['#c4433f', '#ff8a5a'], r: 0.05})
          b.slab([[0, -0.36], [0.5, -0.36], [0.34, 0.2], [0, 0.36]], 0.12, 1.94, 1.98, -0.08, {c: '#ff8a5a'})
          b.box(3.0, 0.09, 0.14, 0.5, 2.38, -0.08, {c: '#e2b45c'})
          for (let i = 0; i < 5; i++) {
            b.box(0.38, 0.32, 0.03, -0.6 + i * 0.5, 2.04, -0.15, {c: '#ffe9a8', glow: true})
            if (i !== 2) {
              b.ball(0.1, -0.6 + i * 0.5, 1.98, -0.18, {c: ['#8b6fd6', '#4cb6b0', '', '#ff7f9f', '#86c95d'][i], detail: 0, s: [1, 1, 0.3]})
            }
          }
          for (let i = 0; i < 4; i++) b.cyl(0.13, 0.1, -0.55 + i * 0.7, 1.6, -0.1, {c: INK, rx: PI / 2, n: 12})
        })
        // parcel rack for the guard's van, and a hand truck
        b.at(-1.75, 0, -0.42, 0, () => {
          for (const s of [-1, 1]) b.box(0.07, 1.35, 0.5, s * 0.85, 0.68, 0, {c: NAVY})
          for (const h of [0.2, 0.75, 1.3]) b.box(1.8, 0.06, 0.52, 0, h, 0, {c: [WOOD2, WOOD]})
          ;[
            [-0.55, 0.23, 0.5, 0.36, '#c98f55'],
            [0.1, 0.23, 0.6, 0.28, '#4cb6b0'],
            [0.62, 0.23, 0.3, 0.42, '#ff7583'],
            [-0.5, 0.78, 0.55, 0.3, '#8b6fd6'],
            [0.25, 0.78, 0.7, 0.4, '#e6c08a'],
            [-0.2, 1.33, 0.6, 0.34, '#ffd54a'],
            [0.5, 1.33, 0.4, 0.26, '#c98f55'],
          ].forEach(([u, h, w, t, c]) => {
            b.box(w, t, 0.4, u, h + t / 2, 0, {c: [mix(c, INK, 0.3), c], bevel: 0.02})
            b.box(0.04, t + 0.01, 0.41, u, h + t / 2, 0, {c: CREAM})
            b.box(w + 0.01, 0.04, 0.41, u, h + t / 2, 0, {c: CREAM})
          })
        })
        b.at(1.9, 0, -0.5, -0.3, () => {
          for (const s of [-1, 1]) {
            b.bar([[s * 0.2, 0.12, 0], [s * 0.2, 1.0, 0.12], [s * 0.16, 1.3, 0.3]], 0.028, {c: ORANGE, n: 5})
            b.cyl(0.12, 0.06, s * 0.26, 0.12, 0.06, {c: INK, rz: PI / 2, n: 10})
          }
          b.box(0.44, 0.03, 0.3, 0, 0.05, -0.16, {c: STEEL})
          b.box(0.42, 0.42, 0.3, 0, 0.29, -0.16, {c: '#e6c08a', bevel: 0.02})
        })
      })
      b.at(11, 0, 82.93, 0, () => {
        b.box(5.1, 0.66, 0.08, 0, 2.7, 0, {c: ['#6b43a5', '#b078e6'], bevel: 0.02})
        for (let i = 0; i < 17; i++)
          for (const q of [-1, 1]) b.ball(0.032, -2.4 + i * 0.3, 2.7 + q * 0.28, -0.06, {c: WARM, glow: true, gem: 1})
        for (const q of [-2.2, 0, 2.2]) b.box(0.07, 0.95, 0.07, q, 3.45, 0, {c: INK})
        b.box(4.6, 0.035, 0.12, 0, 2.3, 0.6, {c: WARM, glow: true})
        b.box(4.6, 0.035, 0.12, 0, 2.3, 2.4, {c: WARM, glow: true})
      })
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  board({
    key: 'spurplat',
    level,
    x: 11,
    y,
    z: 82.93,
    ang: 0,
    p: {x: 0, y: 2.7, w: 4.7, h: 0.44, z: -0.08},
    bg: '#1a1440',
    px: 170,
    draw: (g, W, H, L) =>
      L(g, 'Night Circuit platform · take the lift behind you', W / 2, H / 2, H * 0.5, W * 0.96, '#ffe9a8', '#1a1440', '#1a1440'),
  })
}

// ---- The parts rack of the workshop: every bin says what is in it by its shape. Seen from both sides.
export function buildPartsRack({level = 'B', y = 0}) {
  fit(
    'mt|parts',
    b => {
      for (let s = 0; s < 3; s++)
        for (let i = 0; i < 5; i++) {
          const z = 36.5 + i * 0.92,
            h = 0.45 + s * 0.7,
            k = (i * 2 + s * 3) % 5,
            c = [ORANGE, POP, '#4cb6b0', '#8b6fd6', '#86c95d'][(i + s) % 5]
          b.at(-59.1, h, z, E_, () => {
            if (k === 0) {
              b.chamfer(0.74, 0.4, 0.5, 0, 0.2, 0, {c: [mix(c, INK, 0.4), c], r: 0.04})
              b.box(0.8, 0.06, 0.56, 0, 0.4, 0, {c: mix(c, CREAM, 0.3), bevel: 0.02})
              for (const q of [-1, 1]) {
                b.box(0.3, 0.16, 0.02, 0, 0.22, q * 0.26, {c: CREAM})
                b.box(0.18, 0.03, 0.03, 0, 0.24, q * 0.265, {c: INK})
              }
            } else if (k === 1) {
              b.cyl(0.23, 0.5, 0, 0.24, 0, {c: '#c79a66', rx: PI / 2, n: 12})
              for (const q of [-1, 1]) b.cyl(0.27, 0.05, 0, 0.27, q * 0.24, {c, rx: PI / 2, n: 14})
              for (let m = 0; m < 4; m++) b.ring(0.235, 0.03, 0, 0.25, -0.15 + m * 0.1, {c: RED, n: 12, m: 4})
            } else if (k === 2) {
              b.box(0.7, 0.42, 0.5, 0, 0.21, 0, {c: ['#a87c4e', '#d6a970'], bevel: 0.02})
              b.box(0.1, 0.43, 0.51, 0, 0.21, 0, {c: CREAM})
              for (const q of [-1, 1]) b.box(0.2, 0.14, 0.02, 0.22, 0.26, q * 0.255, {c})
            } else if (k === 3) {
              for (const u of [-0.2, 0.2]) {
                b.ring(0.17, 0.06, u, 0.24, -0.08, {c: INK, n: 14})
                b.cyl(0.09, 0.08, u, 0.24, -0.08, {c, rx: PI / 2, n: 8})
                b.ring(0.17, 0.06, u, 0.24, 0.12, {c: INK, n: 14})
                b.cyl(0.09, 0.08, u, 0.24, 0.12, {c: STEEL, rx: PI / 2, n: 8})
              }
            } else
              for (let m = 0; m < 3; m++) {
                b.lathe([[0.1, 0], [0.11, 0.24], [0.12, 0.25]], -0.25 + m * 0.25, 0, 0.08 * (m % 2), {c: STEEL, n: 9})
                b.lathe([[0.09, 0.25], [0.001, 0.34]], -0.25 + m * 0.25, 0, 0.08 * (m % 2), {c, n: 9})
                b.bar([[-0.25 + m * 0.25, 0.3, 0.08 * (m % 2)], [-0.2 + m * 0.25, 0.46, 0.08 * (m % 2)]], 0.02, {c: STEEL2, n: 5})
              }
          })
        }
    },
    'under',
    level,
    0,
    y,
    0,
    0,
    false,
  )
}
