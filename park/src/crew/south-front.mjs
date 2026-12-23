// The south front of the crew wing, beside the arrival road. A band of steel windows shows guests their orders being packed;
// the fire pumps stand behind a louvred door; the crew have a door and a lamp of their own; the kitchen upstairs has a bay
// window with somebody always at it. Two signs only: Drive Up and Crew.
import {fit} from '../style/walls.mjs'
import {mix, PI, sin, cos} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {randomAt} from '../core/random.mjs'
const NAVY = '#2c4560',
  BLUE = '#5d7f9a',
  TEAL = '#1f6a6f',
  TEAL2 = '#3f9a98',
  INK = '#1c1826',
  ORANGE = '#ff9a52',
  POP = '#ffd54a',
  WARM = '#ffe4a6',
  STEEL = '#aeb8c4',
  STONE = ['#4a3866', '#6f5888', '#5b4677'],
  WOOD = '#c4935c',
  WOOD2 = '#8a5b3a',
  LEAF = ['#2f7565', '#4f9f6a', '#7fc58a', '#3b8a78', '#9ad07a'],
  BLOOM = ['#ff7f9f', '#ffd08a', '#8b6fd6', '#ff9a52', '#7ef3ff']

const shrub = (b, x, z, s, k, y = 0) => {
  b.ball(0.5 * s, x, y + 0.34 * s, z, {c: [LEAF[(k + 3) % 5], LEAF[(k + 1) % 5]], detail: 1, s: [1.15, 0.85, 1]})
  b.ball(0.34 * s, x + 0.42 * s, y + 0.22 * s, z - 0.14 * s, {c: LEAF[k % 5], detail: 0})
  for (let i = 0; i < 5; i++)
    b.ball(0.07 * s, x + 0.36 * s * cos(i * 2.4 + k), y + 0.62 * s + 0.08 * s * sin(i * 3), z - 0.2 * s + 0.24 * s * sin(i * 2.4 + k), {
      c: BLOOM[(k + (i > 3 ? 1 : 0)) % 5],
      gem: 1,
    })
}
const blades = (b, x, z, s, k, y = 0) => {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + k,
      l = s * (0.7 + 0.4 * randomAt(i + k)),
      p = 0.05 * s
    for (const f of [1, -1])
      b.tri(
        [x - f * p * cos(a), y, z + f * p * sin(a)],
        [x + f * p * cos(a), y, z - f * p * sin(a)],
        [x + sin(a) * l * 0.5, y + l, z + cos(a) * l * 0.5],
        {c: LEAF[(i + k + (f > 0 ? 0 : 1)) % 5]},
      )
  }
}
// a goose-neck lamp on the wall
const lamp = (b, x, h) => {
  b.cyl(0.12, 0.05, x, h, -0.02, {c: ORANGE, rx: PI / 2, n: 8})
  b.bar([[x, h, -0.05], [x, h + 0.3, -0.3], [x, h + 0.24, -0.6]], 0.028, {c: INK, n: 5})
  b.lathe([[0.06, 0.22], [0.14, 0.18], [0.3, 0.02], [0.32, 0]], x, h, -0.62, {c: [NAVY, BLUE], n: 10})
  b.cyl(0.23, 0.04, x, h + 0.02, -0.62, {c: WARM, glow: true, n: 10})
}
const pipe = (b, x) => {
  b.box(0.34, 0.26, 0.26, x, 4.62, -0.16, {c: ORANGE, bevel: 0.03})
  b.cyl(0.075, 4.4, x, 2.4, -0.16, {c: TEAL2, n: 8})
  for (const h of [0.9, 2.4, 3.9]) b.box(0.24, 0.07, 0.2, x, h, -0.12, {c: INK})
  b.bar([[x, 0.3, -0.16], [x, 0.14, -0.2], [x, 0.1, -0.42]], 0.075, {c: TEAL2, n: 7})
}

export function buildSouthFront({level = '0', y = 0}) {
  const Z = -0.16
  fit(
    'front|pack',
    b =>
      b.at(-57.5, 0, Z, 0, () => {
        const W = 16
        b.box(W, 0.42, 0.4, 0, 0.21, -0.03, {c: [STONE[0], STONE[1]]})
        for (let i = 0; i < 13; i++)
          b.chamfer(1.1 + 0.2 * randomAt(i), 0.3 + 0.14 * randomAt(i + 4), 0.3, -7.4 + i * 1.23, 0.17, -0.2, {
            c: [STONE[i % 3], mix(STONE[(i + 1) % 3], '#b7a2b8', 0.35)],
            r: 0.07,
          })
        b.box(W, 0.72, 0.22, 0, 0.78, 0, {c: [NAVY, TEAL]})
        for (let i = 0; i < 32; i++) b.box(0.07, 0.6, 0.06, -7.75 + i * 0.5, 0.78, -0.13, {c: i % 4 ? TEAL2 : NAVY})
        b.box(W, 0.09, 0.5, 0, 1.17, -0.08, {c: ORANGE, bevel: 0.03})
        // the band: ten bays of steel sash, some lights tinted, two hoppers open
        b.box(W, 0.16, 0.26, 0, 3.72, 0, {c: NAVY})
        b.box(W - 0.3, 0.04, 0.1, 0, 3.6, -0.04, {c: WARM, glow: true})
        for (let i = 0; i <= 10; i++)
          b.box(i % 5 ? 0.09 : 0.2, 2.5, i % 5 ? 0.16 : 0.28, -8 + i * 1.6 + (i === 0 ? 0.1 : i === 10 ? -0.1 : 0), 2.46, 0, {
            c: i % 5 ? INK : NAVY,
            bevel: 0.02,
          })
        for (const h of [1.95, 2.78]) b.box(W, 0.06, 0.12, 0, h, 0, {c: INK})
        for (let i = 0; i < 10; i++) {
          const x = -7.2 + i * 1.6
          b.box(0.045, 2.45, 0.1, x, 2.46, 0, {c: INK})
          for (const s of [-1, 1])
            for (const [h, t] of [[1.58, 0.68], [2.36, 0.78], [3.2, 0.8]]) {
              const open = h > 3 && (i === 2 || i === 7) && s > 0
              b.box(0.72, t - 0.02, 0.02, x + s * 0.39, h - (open ? 0.04 : 0), open ? -0.2 : 0.02, {
                c: (i * 2 + s + Math.round(h * 3)) % 7 === 0 ? '#ffd9a0' : (i + Math.round(h)) % 5 === 0 ? '#7ee0d4' : '#cfeef2',
                glass: true,
                rx: open ? 0.42 : 0,
              })
            }
        }
        // on the sill inside: a row of the day's odd parcels and one plant that likes tape
        for (const [x, w, h, c] of [
          [-6.6, 0.5, 0.4, '#c98f55'],
          [-5.2, 0.34, 0.52, '#4cb6b0'],
          [-1.9, 0.6, 0.3, '#e6c08a'],
          [1.1, 0.4, 0.44, '#8b6fd6'],
          [4.4, 0.55, 0.36, '#ff7f9f'],
          [6.7, 0.4, 0.3, '#c98f55'],
        ]) {
          b.box(w, h, 0.3, x, 1.22 + h / 2, 0.3, {c: [mix(c, INK, 0.3), c], bevel: 0.02})
          b.box(0.05, h + 0.01, 0.31, x, 1.22 + h / 2, 0.3, {c: '#fff4da'})
          b.box(w + 0.01, 0.05, 0.31, x, 1.22 + h / 2, 0.3, {c: '#fff4da'})
        }
        blades(b, 2.8, 0.3, 0.6, 3, 1.25)
        // cladding above, with louvres, a gutter and its brackets
        b.box(W, 1.0, 0.2, 0, 4.28, 0.02, {c: [TEAL, NAVY]})
        for (let i = 0; i < 32; i++) b.box(0.07, 0.86, 0.06, -7.75 + i * 0.5, 4.26, -0.1, {c: i % 4 ? '#2a8083' : NAVY})
        for (const x of [-5.6, 5.6]) {
          b.box(1.7, 0.66, 0.1, x, 4.27, -0.13, {c: INK})
          for (let k = 0; k < 5; k++) b.box(1.56, 0.06, 0.12, x, 4.05 + k * 0.12, -0.18, {c: STEEL, rx: 0.5})
        }
        for (const x of [-6.4, -3.2, 3.2, 6.4]) lamp(b, x, 3.86)
      }),
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  fit(
    'front|pump',
    b =>
      b.at(-44.9, 0, Z, 0, () => {
        const W = 9.2
        b.box(W, 0.42, 0.4, 0, 0.21, -0.03, {c: [STONE[0], STONE[1]]})
        for (let i = 0; i < 8; i++) {
          const x = -4.2 + i * 1.2
          if (Math.abs(x + 1.7) < 1.6 || Math.abs(x - 2.5) < 0.8) continue
          b.chamfer(1.05, 0.32 + 0.12 * randomAt(i), 0.3, x, 0.17, -0.2, {
            c: [STONE[i % 3], mix(STONE[(i + 1) % 3], '#b7a2b8', 0.35)],
            r: 0.07,
          })
        }
        b.box(W, 4.4, 0.2, 0, 2.6, 0.02, {c: [NAVY, TEAL]})
        for (let i = 0; i < 19; i++) b.box(0.07, 4.0, 0.05, -4.5 + i * 0.5, 2.6, -0.1, {c: i % 4 ? '#2a8083' : NAVY})
        b.box(W, 0.1, 0.16, 0, 3.72, -0.1, {c: ORANGE})
        // the louvred pair the pumps breathe through; a stripe of red says fire water
        b.at(-1.7, 0, -0.12, 0, () => {
          b.box(3.1, 3.2, 0.16, 0, 1.6, 0, {c: INK, bevel: 0.03})
          b.box(3.3, 0.18, 0.26, 0, 3.24, -0.03, {c: '#e8432f', bevel: 0.04})
          for (const s of [-1, 1]) {
            b.box(1.4, 2.95, 0.1, s * 0.73, 1.52, -0.09, {c: ['#a8261c', '#e8432f'], bevel: 0.02})
            b.box(1.12, 1.9, 0.04, s * 0.73, 1.86, -0.15, {c: INK})
            for (let k = 0; k < 11; k++) b.box(1.1, 0.07, 0.13, s * 0.73, 1.0 + k * 0.17, -0.17, {c: ['#c4392b', '#ff6a4f'], rx: 0.55})
            b.box(1.12, 0.36, 0.03, s * 0.73, 0.42, -0.15, {c: STEEL})
            b.box(0.05, 0.5, 0.07, s * 0.12, 1.35, -0.19, {c: POP})
            for (const h of [0.5, 1.5, 2.6]) b.cyl(0.04, 0.16, s * 1.44, h, -0.12, {c: STEEL, n: 6})
          }
          // over it, the pump as a picture: a wheel, a pipe and three drops
          b.cyl(0.36, 0.06, 0, 3.74, -0.06, {c: '#fff4da', rx: PI / 2, n: 20})
          b.ring(0.36, 0.05, 0, 3.74, -0.09, {c: '#e8432f', n: 20})
          b.ring(0.15, 0.05, 0, 3.74, -0.12, {c: '#e8432f', n: 12})
          for (let k = 0; k < 3; k++) b.box(0.05, 0.3, 0.04, 0, 3.74, -0.12, {c: '#e8432f', rz: (k * PI) / 3})
          for (let i = 0; i < 9; i++) b.box(0.3, 0.012, 0.5, -1.4 + i * 0.35, 0.012, -0.45, {c: i % 2 ? POP : INK})
        })
        // the crew's own door
        b.at(2.5, 0, -0.12, 0, () => {
          b.box(1.5, 2.75, 0.16, 0, 1.38, 0, {c: ORANGE, bevel: 0.05})
          b.box(1.16, 2.5, 0.14, 0, 1.27, -0.06, {c: ['#14575a', TEAL2], bevel: 0.03})
          b.cyl(0.27, 0.05, 0, 1.86, -0.14, {c: ORANGE, rx: PI / 2, n: 16})
          b.cyl(0.21, 0.06, 0, 1.86, -0.145, {c: WARM, glow: true, rx: PI / 2, n: 16})
          b.box(0.06, 0.36, 0.08, 0.42, 1.1, -0.17, {c: POP})
          b.box(1.0, 0.24, 0.02, 0, 0.24, -0.14, {c: STEEL})
          b.box(1.8, 0.12, 1.0, 0, 0.06, -0.5, {c: ['#8a94a4', '#c9d2da'], bevel: 0.02})
          b.box(1.3, 0.02, 0.6, 0, 0.13, -0.5, {c: '#4a3f56'})
          b.box(0.24, 0.4, 0.1, 1.0, 1.35, -0.05, {c: INK, bevel: 0.02})
          b.ball(0.045, 1.0, 1.44, -0.11, {c: '#7dff9a', glow: true, gem: 1})
          for (let k = 0; k < 4; k++) b.box(0.05, 0.04, 0.03, 0.95 + (k % 2) * 0.1, 1.32 - 0.08 * (k >> 1), -0.11, {c: STEEL})
          b.box(2.1, 0.1, 1.0, 0, 3.6, -0.4, {c: [NAVY, BLUE], bevel: 0.03, rx: -0.12})
          b.box(2.1, 0.06, 0.08, 0, 3.52, -0.9, {c: ORANGE, glow: false})
          b.box(1.7, 0.03, 0.12, 0, 3.5, -0.5, {c: WARM, glow: true})
          for (const s of [-1, 1])
            b.bar([[s * 0.9, 3.0, 0], [s * 0.9, 3.5, -0.7]], 0.03, {c: INK, n: 5})
        })
        // hose tap, meter box and a place to scrape boots
        b.box(0.5, 0.62, 0.18, 4.0, 1.2, -0.14, {c: [NAVY, BLUE], bevel: 0.03})
        b.cyl(0.13, 0.05, 4.0, 1.28, -0.25, {c: '#fff4da', rx: PI / 2, n: 10})
        b.box(0.02, 0.1, 0.02, 4.0, 1.31, -0.28, {c: '#e8432f', rz: -0.6})
        b.bar([[4.0, 0.9, -0.14], [4.0, 0.5, -0.14]], 0.03, {c: STEEL, n: 5})
        b.box(0.4, 0.18, 0.08, 1.45, 0.1, -0.55, {c: INK})
        b.box(0.42, 0.03, 0.02, 1.45, 0.2, -0.55, {c: STEEL})
        lamp(b, 0.6, 3.86)
        lamp(b, -4.0, 3.86)
      }),
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
  fit(
    'front|foot',
    b => {
      b.box(25.5, 0.2, 0.26, -52.8, 4.82, -0.3, {c: ORANGE, bevel: 0.04})
      for (let i = 0; i < 17; i++) b.box(0.06, 0.2, 0.3, -65.2 + i * 1.56, 4.82, -0.3, {c: INK})
      for (const x of [-65.35, -57.5, -49.55, -40.45]) b.at(0, 0, -0.16, 0, () => pipe(b, x))
      // planting: a low curb, dense at the ends, thin in front of the glass so the view stays open
      const bed = (x0, x1) => {
        const w = x1 - x0,
          m = (x0 + x1) / 2
        b.box(w, 0.24, 0.14, m, 0.12, -1.5, {c: ['#8a94a4', '#c9d2da'], bevel: 0.03})
        for (const x of [x0, x1]) b.box(0.14, 0.24, 1.1, x, 0.12, -0.98, {c: '#c9d2da'})
        b.box(w - 0.1, 0.05, 1.0, m, 0.12, -0.98, {c: '#4b3340'})
        for (let i = 0, x = x0 + 0.45; x < x1 - 0.3; x += 0.62, i++) {
          const k = Math.round(x * 7 + 700)
          ;(i % 4 === 1 ? shrub : blades)(
            b,
            x,
            -0.95 + 0.25 * (randomAt(k) - 0.5),
            i % 4 === 1 ? 0.62 : 0.42 + 0.3 * randomAt(k + 2),
            k % 5,
            0.14,
          )
        }
      }
      bed(-65.1, -57.8)
      bed(-57.2, -49.9)
      bed(-41.4, -40.2)
      // a bench under the glass for whoever is waiting for a crew friend
      b.at(-53.4, 0, -2.2, 0, () => {
        for (const s of [-1, 1]) b.box(0.1, 0.42, 0.5, s * 0.8, 0.21, 0, {c: NAVY, bevel: 0.02})
        b.box(2.0, 0.08, 0.52, 0, 0.46, 0, {c: [WOOD2, WOOD], bevel: 0.03})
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
  const say = (key, t, x, h, w, H0, z, c, bg, ink) => {
    fit(
      'front|s' + key,
      b => {
        b.chamfer(w + 0.24, H0 + 0.2, 0.14, 0, 0, 0, {c: [INK, NAVY], r: 0.05})
        for (const s of [-1, 1]) b.box(w + 0.1, 0.045, 0.18, 0, s * (H0 / 2 + 0.045), 0, {c, glow: true})
        for (const s of [-1, 1]) b.box(0.08, 0.2, 0.3, s * w * 0.36, 0, 0.16, {c: ORANGE})
      },
      'crew',
      level,
      x,
      y + h,
      z,
      0,
      false,
    )
    board({
      key: 'front' + key,
      level,
      x,
      y: y + h,
      z,
      ang: 0,
      p: {x: 0, y: 0, w, h: H0, z: -0.08},
      bg,
      px: 150,
      draw: (g, W, H, L) => L(g, t, W / 2, H / 2, H * 0.64, W * 0.9, ink, bg, bg),
    })
  }
  say('drive', 'Drive Up', -57.5, 4.32, 4.0, 0.74, -0.5, '#2fd6c4', '#10353f', '#fff4da')
  say('crew', 'Crew', -42.4, 4.28, 1.9, 0.56, -0.5, ORANGE, '#251e40', '#ffdf94')
}

/** The kitchen's window on the road: a bay with blinds, a sill garden and three people who are always just about to go back. */
export function buildKitchenBayWindow({level = '1', y = 0}) {
  fit(
    'front|bay',
    b =>
      b.at(-46.5, 0, -0.1, 0, () => {
        const W = 11.2,
          D = 0.75,
          H = 4.5
        b.box(W, 4.3, 0.04, 0, 2.45, 0.0, {c: ['#5a2f3f', '#ffb878']})
        b.box(W, 0.5, 0.03, 0, 0.55, -0.03, {c: '#6d4426'})
        // back of the room: shelves of jars, pans, three lamps
        for (const h of [2.7, 3.3]) {
          b.box(4.6, 0.06, 0.1, -2.6, h, -0.06, {c: WOOD})
          for (let i = 0; i < 11; i++)
            b.lathe(
              [[0.09, 0], [0.11, 0.04], [0.11, 0.24], [0.07, 0.3]],
              -4.7 + i * 0.43,
              h + 0.03,
              -0.09,
              {c: ['#4cb6b0', '#ff7f9f', POP, '#8b6fd6', '#86c95d'][(i * 2 + Math.round(h)) % 5], n: 7, s: [1, 1, 0.5]},
            )
        }
        b.box(3.4, 0.05, 0.05, 2.9, 3.25, -0.06, {c: INK})
        for (let i = 0; i < 6; i++) {
          b.box(0.02, 0.2, 0.02, 1.5 + i * 0.55, 3.14, -0.07, {c: INK})
          b.cyl(0.16 + 0.03 * (i % 3), 0.06, 1.5 + i * 0.55, 2.86, -0.08, {c: ['#c4633f', '#e2b45c'][i % 2], rx: PI / 2, n: 12})
        }
        for (const x of [-3.6, 0, 3.6]) {
          b.cyl(0.012, 1.0, x, 4.1, -0.3, {c: INK, n: 4})
          b.lathe([[0.05, 0.24], [0.13, 0.2], [0.27, 0]], x, 3.42, -0.3, {c: ORANGE, n: 10})
          b.ball(0.12, x, 3.44, -0.3, {c: WARM, glow: true, detail: 1})
        }
        // the three at the glass: one eats, one waves, one is asleep on its hand
        const who = (x, c, k) => {
          const L = mix(c, '#ffffff', 0.25)
          b.lathe(
            [[0.34, 0], [0.4, 0.3], [0.3, 0.72], [0.16, 0.86]],
            x,
            0.75,
            -0.34,
            {c: [mix(c, INK, 0.35), k === 1 ? '#2f8a86' : '#c4633f'], n: 9, s: [1, 1, 0.6]},
          )
          b.ball(0.34, x + (k === 2 ? 0.14 : 0), 1.86 - (k === 2 ? 0.14 : 0), -0.34, {c: [c, L], detail: 1, s: [1.1, 0.92, 0.75]})
          const n = k === 0 ? 3 : 2
          for (let i = 0; i < n; i++) {
            const u = x + (k === 2 ? 0.14 : 0) + (i - (n - 1) / 2) * 0.2
            if (k === 2) b.box(0.13, 0.03, 0.03, u, 1.76, -0.6, {c: INK})
            else {
              b.ball(0.075, u, 1.92, -0.56, {c: '#fff8e8', detail: 1})
              b.ball(0.036, u, 1.92, -0.625, {c: INK, detail: 0})
            }
          }
          for (const s of [-1, 1]) {
            b.bar([[x + s * 0.12, 2.12, -0.34], [x + s * 0.24, 2.42, -0.36]], 0.02, {c: L, n: 4})
            b.ball(0.055, x + s * 0.24, 2.45, -0.36, {c: POP, gem: 1})
          }
          b.bar(
            k === 1
              ? [[x + 0.3, 1.3, -0.4], [x + 0.55, 1.55, -0.45], [x + 0.5, 1.95, -0.48]]
              : k === 2
                ? [[x + 0.3, 1.2, -0.4], [x + 0.4, 1.0, -0.5], [x + 0.2, 1.5, -0.48]]
                : [[x + 0.3, 1.3, -0.4], [x + 0.42, 1.05, -0.5], [x + 0.12, 1.55, -0.6]],
            0.055,
            {c: L, n: 5},
          )
          if (k === 0) {
            b.cyl(0.13, 0.1, x + 0.05, 1.1, -0.52, {c: '#fff4da', n: 10})
            b.ball(0.1, x + 0.05, 1.16, -0.52, {c: '#86c95d', detail: 0})
          }
        }
        who(-3.0, '#8b6fd6', 0)
        who(0.7, '#5fb88c', 1)
        who(3.5, '#ff9a7a', 2)
        b.box(W - 0.4, 0.07, 0.44, 0, 0.94, -0.38, {c: [WOOD2, WOOD]})
        // glass, frame, mullions and blinds
        for (const s of [-1, 1]) b.box(0.18, H, D, s * (W / 2 - 0.04), 2.4, -D / 2, {c: [NAVY, BLUE], bevel: 0.03})
        b.box(W + 0.3, 0.26, D + 0.25, 0, 0.2, -D / 2, {c: [TEAL, TEAL2], bevel: 0.06})
        b.box(W + 0.3, 0.09, D + 0.3, 0, 0.36, -D / 2, {c: ORANGE})
        b.box(W + 0.3, 0.24, D + 0.25, 0, 4.62, -D / 2, {c: [NAVY, BLUE], bevel: 0.05})
        b.box(W + 0.34, 0.08, D + 0.32, 0, 4.48, -D / 2, {c: ORANGE})
        for (let i = 0; i <= 8; i++)
          b.box(i % 4 ? 0.08 : 0.15, 4.1, 0.12, -W / 2 + 0.05 + (i * (W - 0.1)) / 8, 2.42, -D, {c: NAVY, bevel: 0.015})
        for (const h of [1.5, 3.5]) b.box(W, 0.06, 0.1, 0, h, -D, {c: NAVY})
        for (let i = 0; i < 8; i++) {
          const x = -W / 2 + ((i + 0.5) * W) / 8,
            drop = [0.5, 1.5, 0.9, 0.35, 1.2, 0.6, 1.7, 0.8][i],
            c = ['#ffe3b8', '#ffd0a0'][i % 2],
            n = Math.max(2, Math.round(drop / 0.13))
          if (i % 3 === 1)
            b.slab([[-0.3, -0.6], [-0.12, -0.6], [0.34, 0.7], [0.16, 0.7]], 0.006, x, 1.9, -D + 0.03, {c: '#fff4e0'})
          b.box(W / 8 - 0.12, 0.1, 0.09, x, 4.36, -D + 0.08, {c: ORANGE})
          for (let k = 0; k < n; k++) b.box(W / 8 - 0.18, 0.085, 0.03, x, 4.26 - k * 0.13, -D + 0.09, {c, rx: -0.45})
          b.box(W / 8 - 0.18, 0.05, 0.05, x, 4.26 - n * 0.13, -D + 0.09, {c: WOOD})
          b.box(0.012, 0.5, 0.012, x + 0.42, 4.0 - n * 0.13, -D + 0.07, {c: INK})
        }
        // the garden on the sill
        b.box(W - 0.2, 0.34, 0.34, 0, 0.42, -D - 0.32, {c: [WOOD2, WOOD], bevel: 0.03})
        for (let i = 0; i < 19; i++) {
          const x = -W / 2 + 0.35 + i * 0.58
          i % 3 === 1 ? shrub(b, x, -D - 0.32, 0.4, i % 5, 0.55) : blades(b, x, -D - 0.32, 0.42, i % 5, 0.56)
        }
        for (let i = 0; i < 8; i++)
          b.bar(
            [[-5 + i * 1.42, 0.5, -D - 0.46], [-4.95 + i * 1.42, 0.2, -D - 0.56], [-5.02 + i * 1.42, -0.25 - 0.2 * randomAt(i), -D - 0.52]],
            0.03,
            {c: LEAF[i % 5], n: 4},
          )
      }),
    'crew',
    level,
    0,
    y,
    0,
    0,
    false,
  )
}
// ---- Drive Up from above: what the train and the Great Wheel see. Moss roofs, vents, edge lamps and a number for every bay.
const BAY = ['#3fd0c0', '#ffb845', '#ff7f6e', '#6fb6ff']
export const SEG = {0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg'},
  BAR = {
    a: [0, 0.9, 1, 0],
    b: [0.45, 0.45, 0, 1],
    c: [0.45, -0.45, 0, 1],
    d: [0, -0.9, 1, 0],
    e: [-0.45, -0.45, 0, 1],
    f: [-0.45, 0.45, 0, 1],
    g: [0, 0, 1, 0],
  }

export function buildBayNumberTops({level = '0', y = 0}) {
  // digits read from the west and from above: up is east for bays 1 to 8, so a rider on the line reads them the right way
  const digit = (b, t, x, h, z, s, c) =>
    [...t].forEach((q, i) => {
      const o = (i - (t.length - 1) / 2) * 1.5 * s
      for (const k of SEG[q]) {
        const [u, v, wide] = BAR[k]
        b.box(wide ? 0.24 * s : 1.05 * s, 0.1, wide ? 1.05 * s : 0.24 * s, x + v * s, h, z - (o + u * s), {c})
      }
    })
  fit(
    'bt|west',
    b => {
      for (let k = 0; k < 4; k++) {
        const y0 = 3.7 - (k % 2) * 0.35 + 0.13,
          z = k * 8 + 4,
          c = BAY[k]
        b.box(12.2, 0.12, 7.7, -76.65, y0 + 0.78, z, {c: [mix('#3b7a5a', INK, 0.2), k % 2 ? '#5fa06a' : '#4f8f62']})
        for (const s of [-1, 1]) b.box(12.3, 0.5, 0.16, -76.65, y0 + 0.6, z + s * 3.84, {c: [NAVY, BLUE]})
        for (const s of [-1, 1]) b.box(0.18, 0.52, 7.8, -76.65 + s * 6.1, y0 + 0.6, z, {c: s < 0 ? c : NAVY})
        for (let i = 0; i < 9; i++) b.ball(0.09, -82.72, y0 + 0.92, z - 3.5 + i * 0.88, {c: WARM, glow: true, detail: 0})
        // cushions of moss and a few flowers, away from the numbers
        for (let i = 0; i < 16; i++) {
          const x = -82 + 10.8 * randomAt(i * 3 + k * 31),
            v = z - 3.5 + 7 * randomAt(i * 7 + k * 13)
          if ([-1, 1].some(q => Math.hypot(x + 78.9, v - z - q * 2) < 1.55)) continue
          b.ball(0.36 + 0.35 * randomAt(i + k), x, y0 + 0.84, v, {
            c: [LEAF[(i + k) % 5], LEAF[(i + k + 2) % 5]],
            detail: 0,
            s: [1.3, 0.42, 1],
          })
          if (i % 4 === 0) b.ball(0.09, x + 0.2, y0 + 1.03, v, {c: BLOOM[(i + k) % 5], detail: 0})
        }
        for (const j of [0, 1]) {
          const v = z - 2 + j * 4
          b.box(2.9, 0.06, 2.6, -78.9, y0 + 0.86, v, {c: mix(c, INK, 0.72), bevel: 0.02})
          digit(b, String(k * 2 + j + 1), -78.9, y0 + 0.93, v, 0.95, c)
        }
        b.at(-72.6, y0 + 0.84, z, 0, () => {
          b.chamfer(1.3, 0.6, 1.1, 0, 0.3, 0, {c: [NAVY, BLUE], r: 0.06})
          b.cyl(0.38, 0.1, 0, 0.63, 0, {c: INK, n: 12})
          for (let q = 0; q < 3; q++) b.box(0.68, 0.05, 0.1, 0, 0.68, 0, {c: STEEL, ry: (q * PI) / 3})
          b.lathe([[0.16, 0], [0.16, 0.5], [0.28, 0.56], [0.28, 0.72], [0.001, 0.8]], -1.4, 0, 1.5, {c: [TEAL, TEAL2], n: 9})
        })
      }
      const y0 = 3.65
      b.box(5.5, 0.12, 14.7, -92.6, y0 + 0.6, 15.5, {c: ['#3b7a5a', '#5fa06a']})
      for (const s of [-1, 1]) b.box(0.18, 0.5, 14.8, -92.6 + s * 2.75, y0 + 0.44, 15.5, {c: NAVY})
      for (const s of [-1, 1]) b.box(5.6, 0.5, 0.18, -92.6, y0 + 0.44, 15.5 + s * 7.35, {c: NAVY})
      for (let i = 0; i < 14; i++) b.ball(0.09, -89.86, y0 + 0.74, 8.9 + i * 1.02, {c: WARM, glow: true, detail: 0})
      for (let i = 0; i < 4; i++) {
        const v = 10.25 + i * 3.5,
          c = BAY[(i + 1) % 4]
        b.box(2.4, 0.06, 2.9, -92.2, y0 + 0.68, v, {c: mix(c, INK, 0.72)})
        digit(b, String(i + 9), -92.2, y0 + 0.75, v, i ? 0.62 : 0.8, c)
      }
      for (let i = 0; i < 20; i++) {
        const v = 8.6 + 13.8 * randomAt(i * 5),
          x = i % 2 ? -94.5 : -90.35
        b.ball(0.24 + 0.2 * randomAt(i), x, y0 + 0.66, v, {c: LEAF[i % 5], detail: 0, s: [1, 0.5, 1.3]})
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
