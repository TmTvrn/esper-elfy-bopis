// The Grin's foyer on the Clockwork Garden walk (ticket desk under the sign, three playbills, a coat rail), and brass telescopes at the rails.
import {mix, sunlit, PI, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, BR, BR2, setLandMetal} from '../../motion/merged-models.mjs'
import {TOP} from '../../core/place-model.mjs'
const PLUM = '#2a0f3d',
  VIO = '#6c1f7d',
  WINE = '#7a1f3a',
  RED = '#e8304a',
  CREAM = '#fff0d0',
  WARM = '#ffd9a0',
  TEAL = '#5ff0e0'
const cup = (x, r, y0) =>
  Array.from({length: 13}, (_, i) => {
    const a = PI + (PI * i) / 12
    return [x + r * cos(a), y0 + r * 0.62 * sin(a)]
  })

function desk(b) {
  b.at(-28.8, TOP, 58.5, 0, () => {
    // bowed velvet front in quilted panels, with the grin across it
    const R = 3.2,
      seg = 9
    for (let i = 0; i < seg; i++) {
      const a = (i - (seg - 1) / 2) * 0.092,
        x = R * sin(a),
        z = R - R * cos(a)
      b.at(x, 0, z, -a, () => {
        b.box(0.3, 0.86, 0.12, 0, 0.55, 0, {c: i % 2 ? [WINE, '#b52c50'] : [PLUM, VIO], bevel: 0.02})
        b.box(0.305, 0.14, 0.17, 0, 0.07, -0.01, {c: BR2})
        b.ball(0.022, 0, 0.8, -0.07, {c: BR, detail: 0})
      })
    }
    b.bar(
      Array.from({length: 11}, (_, i) => {
        const a = (i - 5) * 0.085
        return [R * sin(a), 1.0, R - R * cos(a) - 0.02]
      }),
      0.05,
      {c: BR, n: 6, seg: 20},
    )
    const S = [-1, -0.6, -0.2, 0.2, 0.6, 1].map(u => {
      const a = u * 0.27
      return [R * sin(a), 0.5 + 0.2 * u * u, R - R * cos(a) - 0.09]
    })
    b.bar(S, 0.035, {c: '#ff6f7d', n: 6, seg: 16})
    for (let i = 0; i < 9; i++) {
      const u = (i - 4) / 4.6,
        a = u * 0.27
      b.box(0.12, 0.15 - 0.06 * u * u, 0.03, R * sin(a), 0.59 + 0.2 * u * u, R - R * cos(a) - 0.085, {c: CREAM, ry: -a, bevel: 0.01})
    }
    // top and what stands on it
    b.chamfer(2.66, 0.07, 0.62, 0, 1.05, 0.36, {c: [BR2, '#c98a4a'], r: 0.02})
    b.box(2.3, 0.9, 0.05, 0, 0.55, 0.62, {c: PLUM})
    b.lathe([[0.1, 0], [0.09, 0.02], [0.08, 0.08], [0.0, 0.1]], 0.55, 1.09, 0.12, {n: 12, c: [BR2, BR]})
    b.ball(0.02, 0.55, 1.2, 0.12, {c: RED, detail: 0})
    b.cyl(0.09, 0.07, -0.2, 1.18, 0.2, {c: '#ffd15a', n: 14, rx: PI / 2})
    b.slab([[0, 0], [0.3, 0], [0.33, 0.02], [0.3, 0.04], [0.33, 0.06], [0, 0.06]], 0.004, -0.12, 1.09, 0.12, {c: '#ffd15a', rx: -1.3})
    b.box(0.34, 0.26, 0.08, 0.1, 1.22, 0.3, {c: PLUM, bevel: 0.02, rx: -0.25})
    b.box(0.28, 0.19, 0.02, 0.1, 1.225, 0.255, {c: TEAL, glow: true, rx: -0.25})
    for (let i = 0; i < 4; i++)
      b.box(0.16, 0.012, 0.22, -0.62, 1.095 + i * 0.013, 0.2, {c: [RED, CREAM, '#1f8f86', '#ffd15a'][i], ry: 0.1 * i})
    for (const s of [-1, 1]) {
      b.bar([[s * 1.16, 1.08, 0.3], [s * 1.16, 1.42, 0.3], [s * 1.05, 1.52, 0.24]], 0.018, {c: BR, n: 5, seg: 9})
      b.lathe([[0.15, 0], [0.1, 0.13], [0.03, 0.17]], s * 1.02, 1.42, 0.22, {n: 9, c: [WINE, '#ff8fb0']})
      b.ball(0.075, s * 1.02, 1.42, 0.22, {c: WARM, glow: true})
    }
    // two rope posts lead the way to it
    for (const s of [-1, 1]) {
      b.lathe([[0.17, 0], [0.15, 0.04], [0.03, 0.1], [0.03, 0.9], [0.07, 0.95], [0.0, 1.02]], s * 1.5, 0, -0.75, {n: 9, c: [BR2, BR]})
      b.bar([[s * 1.5, 0.9, -0.75], [s * 1.52, 0.62, -0.3], [s * 1.4, 0.92, 0.12]], 0.028, {c: RED, n: 6, seg: 12})
    }
  })
}

// three playbills in brass frames: the Lantern Opera, Mab's Moon, the Night of Masks
function bills(b) {
  for (const [x, k] of [[-22.95, 0], [-21.75, 1], [-20.55, 2]])
    b.at(x, TOP + 2.05, 59.86, 0, () => {
      b.box(0.98, 1.36, 0.06, 0, 0, 0, {c: [BR2, BR], bevel: 0.02})
      b.box(0.84, 1.22, 0.02, 0, 0, -0.04, {c: [['#1c3f8a', '#58b8d8'], ['#5a1a6a', '#ff7fa8'], ['#c8501e', '#ffd15a']][k]})
      if (k === 0) {
        for (let i = 0; i < 3; i++) {
          const X = -0.24 + i * 0.24,
            Y = 0.28 - 0.12 * (i % 2)
          b.bar([[X, 0.58, -0.055], [X, Y + 0.14, -0.055]], 0.006, {c: CREAM, n: 3})
          b.lathe([[0.03, -0.12], [0.09, -0.03], [0.09, 0.06], [0.03, 0.13]], X, Y, -0.06, {n: 7, c: ['#ff9a3c', CREAM], s: [1, 1, 0.3]})
        }
        b.slab(cup(0, 0.3, -0.12), 0.015, 0, 0, -0.06, {c: PLUM})
        for (const s of [-1, 1]) b.ball(0.035, s * 0.1, -0.17, -0.075, {c: TEAL, detail: 0})
      }
      if (k === 1) {
        b.cyl(0.26, 0.02, 0, 0.2, -0.055, {c: CREAM, n: 20, rx: PI / 2})
        b.cyl(0.21, 0.02, 0.1, 0.26, -0.062, {c: '#a8408a', n: 20, rx: PI / 2})
        b.lathe([[0.18, 0], [0.1, 0.18], [0.05, 0.3], [0.0, 0.31]], 0, -0.38, -0.06, {n: 9, c: [PLUM, '#7a4bd8'], s: [1, 1, 0.3]})
        b.ball(0.075, 0, -0.03, -0.065, {c: '#ffd6e4', s: [1.1, 0.9, 0.4]})
        for (const s of [-1, 1])
          b.bar([[s * 0.04, 0.02, -0.07], [s * 0.13, 0.13, -0.07]], 0.01, {c: '#ffd6e4', n: 3})
      }
      if (k === 2)
        for (const [X, Y, c, r] of [[-0.17, 0.24, CREAM, -0.2], [0.17, 0.0, PLUM, 0.2]]) {
          b.slab([[-0.17, 0.12], [0, 0.17], [0.17, 0.12], [0.14, -0.1], [0, -0.22], [-0.14, -0.1]], 0.02, X, Y, -0.06, {c, rz: r})
          for (const s of [-1, 1])
            b.slab(
              [[-0.05, 0], [0, 0.03], [0.05, 0], [0, -0.025]],
              0.01,
              X + s * 0.075,
              Y + 0.02,
              -0.076,
              {c: c === PLUM ? '#ffd15a' : PLUM},
            )
          b.bar(
            [[X - 0.07, Y - 0.1, -0.075], [X, Y - 0.13 + (c === PLUM ? 0.05 : 0), -0.08], [X + 0.07, Y - 0.1, -0.075]],
            0.011,
            {c: RED, n: 4},
          )
        }
      // lines of lettering kept as plain bars, and a picture lamp
      b.box(0.66, 0.1, 0.012, 0, -0.42, -0.055, {c: CREAM})
      b.box(0.4, 0.045, 0.012, 0, -0.53, -0.055, {c: WARM})
      b.bar([[0, 0.68, 0], [0, 0.84, -0.16]], 0.018, {c: BR, n: 5})
      b.box(0.4, 0.05, 0.1, 0, 0.82, -0.19, {c: [BR2, BR], bevel: 0.015})
      b.box(0.34, 0.012, 0.07, 0, 0.79, -0.19, {c: CREAM, glow: true})
    })
}

function coats(b) {
  b.at(-24.45, TOP, 59.35, 0, () => {
    for (const s of [-1, 1]) {
      b.bar([[s * 0.66, 0.06, 0], [s * 0.66, 1.55, 0]], 0.03, {c: BR, n: 6})
      b.bar([[s * 0.66, 0.05, -0.28], [s * 0.66, 0.09, 0], [s * 0.66, 0.05, 0.28]], 0.028, {c: BR2, n: 5})
      b.ball(0.055, s * 0.66, 1.6, 0, {c: BR})
    }
    b.bar([[-0.66, 1.5, 0], [0.66, 1.5, 0]], 0.024, {c: BR, n: 6})
    b.box(1.3, 0.03, 0.3, 0, 1.68, 0.05, {c: BR2, bevel: 0.01})
    const C = ['#1f6f8a', '#c8641e', '#5a8a3a', '#a83a7a', '#3a3f9a']
    C.forEach((c, i) => {
      const x = -0.5 + i * 0.25,
        l = [0.95, 0.8, 1.02, 0.7, 0.88][i]
      b.bar([[x, 1.5, 0], [x, 1.42, 0]], 0.01, {c: '#d8d2e6', n: 3})
      b.lathe([[0.19, -l], [0.15, -0.4], [0.13, -0.12], [0.05, 0]], x, 1.42, 0, {n: 8, c: [mix(c, '#1a1030', 0.45), c], s: [0.55, 1, 1.25]})
      b.bar([[x - 0.0, 1.34, -0.17], [x - 0.02, 1.42 - l * 0.72, -0.22]], 0.02, {c: sunlit(c, 0.35), n: 4})
    })
    // hats above, forgotten boots below, a ticket on a string
    b.lathe([[0.2, 0], [0.19, 0.02], [0.1, 0.03], [0.09, 0.14], [0.0, 0.17]], -0.4, 1.7, 0.05, {n: 10, c: [WINE, '#ff8fb0']})
    b.lathe([[0.13, 0], [0.14, 0.08], [0.06, 0.2], [0.02, 0.34]], 0.05, 1.7, 0.05, {n: 8, c: ['#1f8f86', TEAL]})
    b.lathe([[0.17, 0], [0.12, 0.03], [0.11, 0.1], [0.0, 0.13]], 0.44, 1.7, 0.05, {n: 10, c: ['#5a4a1a', '#ffd15a']})
    for (const s of [0, 0.14])
      b.at(0.32 + s, 0, -0.05, 0.2, () => {
        b.box(0.09, 0.1, 0.24, 0, 0.05, -0.03, {c: '#ff9a3c', bevel: 0.02})
        b.cyl(0.05, 0.16, 0, 0.15, 0.05, {c: '#ffb35a', n: 7})
      })
  })
}

// a telescope that a grown-up or, from its step, a child can reach. front (-z) is where it looks
function scope(b, x, z, ang, tilt = 0.18) {
  setLandMetal('tide')
  b.at(x, TOP, z, ang, () => {
    b.lathe([[0.24, 0], [0.22, 0.06], [0.08, 0.14], [0.06, 0.7], [0.09, 0.95], [0.05, 1.05]], 0, 0, 0, {n: 9, c: [BR2, BR]})
    b.box(0.4, 0.16, 0.3, 0, 0.08, 0.4, {c: ['#1f5a6a', '#3fb0b8'], bevel: 0.02})
    b.box(0.36, 0.02, 0.26, 0, 0.17, 0.4, {c: '#1a1430'})
    for (const s of [-1, 1])
      b.bar([[s * 0.05, 0.95, 0], [s * 0.15, 1.08, 0], [s * 0.13, 1.24, 0]], 0.024, {c: BR, n: 5})
    b.cyl(0.03, 0.32, 0, 1.24, 0, {c: BR2, rz: PI / 2, n: 7})
    const rx = PI / 2 - tilt,
      T = (r0, r1, l, d, c) => b.cyl(r0, l, 0, 1.24 + sin(tilt) * d * -1, -cos(tilt) * d, {r2: r1, c, rx: -rx, n: 10})
    T(0.075, 0.085, 0.5, 0.1, ['#1f5a6a', '#3fb0b8'])
    T(0.1, 0.12, 0.3, 0.46, [BR2, BR])
    T(0.05, 0.055, 0.26, -0.24, BR2)
    T(0.07, 0.05, 0.06, -0.38, '#1a1430')
    T(0.1, 0.1, 0.02, 0.62, TEAL)
    b.box(0.09, 0.13, 0.03, 0.13, 0.78, -0.07, {c: BR, bevel: 0.01})
    b.box(0.012, 0.06, 0.01, 0.13, 0.79, -0.09, {c: '#1a1430'})
  })
}

export function buildGrinFoyer() {
  setLandMetal('midway')
  gatherStillModel('Loop · foyer and telescopes', 'props1', b => {
    desk(b)
    bills(b)
    coats(b)
    // the ring rail looks down on the spring; the two outer rails look at the canyon
    for (const a of [-0.72, -2.42, 0.62]) scope(b, 14.75 * cos(a), 28 + 14.75 * sin(a), Math.atan2(cos(a), sin(a)), 0.3)
    scope(b, 15.62, 64.1, PI / 2, 0.08)
    scope(b, 39.25, 28.9, PI / 2, 0.05)
  })
}
