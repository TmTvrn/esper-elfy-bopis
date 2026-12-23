// Four paintings on the Loop and in the Attic: an inlaid panel in the apron of the Midway bandstand, the sundial round the
// chime post of the Clock Garden, the lining of the seven bays in the Figure Vault, and the quilts round the reading pit.
// Each one is called where its thing is built, in the same coordinates, so it moves with it.
import {skin} from './painted-surfaces.mjs'
import {PI, sin, cos} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'
const at01 = q => Math.max(0, Math.min(1, q))

/** Keyboard wheels in wood: one row of them, 29 cm high, in the middle of the apron. (x,y,z) is the front edge of the stage floor, block the builder of art-midway. */
export function bandApron({x, y, z, block}) {
  const w = 2.28,
    h = 0.285,
    mid = -0.203,
    [m, dark] = LANDS.midway.metal // six scallops wide, between the upper moulding and the lower rail
  skin('03-01', {name: 'bandstand, inlaid apron', level: '1', x, y, z, group: 'midway1'}, s =>
    s.panel(w, h, 0, mid, -0.066, {
      size: 0.88,
      u0: 0.496 - w / 0.88 / 2,
      v0: 0.5 - h / 0.88 / 2,
      nu: 12,
      nv: 2,
      shade: (u, v) => 2.1 * (0.72 + 0.28 * at01(12 * Math.min(u, 1 - u))) * (0.82 + 0.18 * v),
    }),
  )
  for (const [k, t] of [[1, 0.022], [-1, 0.026]]) {
    block([0, mid + (k * h) / 2, 3.852], w + 0.09, t, 0.034, dark)
    block([0, mid + (k * h) / 2, 3.872], w + 0.09, t * 0.5, 0.012, m)
  }
  for (const k of [-1, 1]) {
    block([k * (w / 2 + 0.022), mid, 3.856], 0.07, h + 0.05, 0.04, dark)
    block([k * (w / 2 + 0.022), mid, 3.878], 0.04, h + 0.03, 0.012, m)
  }
}

/** One dial round the chime post, which is its hand. r is the foot of the post, ring draws a flat hoop in the floor. */
export function sunDial({x, y, z, foot, ring}) {
  const R = 1.3,
    H = 0.024,
    [m, dark] = LANDS.clock.metal // wide enough to end the fan of the court beside it (plan_loop.py, courts_)
  skin('03-02', {name: 'chime post, sundial', level: '1', x, y, z, group: 'clock1'}, s =>
    s.disc(R - 0.02, 0, H, 0, {
      size: R / 0.224,
      up: true,
      n: 48,
      hole: foot,
      u0: 0.494,
      v0: 0.502,
      shade: q => 1.6 * (0.62 + 0.38 * at01((q - foot / R) * 4)),
    }),
  )
  ring(R, 0.06, dark, H + 0.003)
  ring(R - 0.012, 0.03, m, H + 0.006)
  ring(foot + 0.045, 0.045, m, H + 0.006)
}

/** Night sky with a starburst behind every figure. The painting stays flat: rows of straight pieces whose ends lie under the brass rim. */
export function vaultLining(bays) {
  skin('03-06', {name: 'figure vault, seven bays', level: '1', group: 'details1'}, s =>
    bays.forEach(({x, y, z, w, h, lift = 1}, j) => {
      const n = 22,
        size = h * 1.5
      for (let i = 0; i < n; i++) {
        const v0 = (2 * i) / n - 1,
          v1 = (2 * (i + 1)) / n - 1,
          v = (v0 + v1) / 2,
          W = w * 0.93 * Math.sqrt(1 - v * v),
          b = 0.93 * h
        s.panel(2 * W, (b * 2) / n, x, y + v * b, z, {
          size,
          u0: 0.25 + 0.5 * (j % 2) - W / size,
          v0: 0.75 + (v0 * b - 0.12 * h) / size,
          nu: 6,
          nv: 1,
          shade: (u, q) => {
            const a = ((2 * u - 1) * W) / w,
              c = v0 + (v1 - v0) * q
            return lift * (0.55 + 1.5 * at01(1 - a * a - c * c))
          },
        })
      }
    }),
  )
}

/** Cloud quilts, 25 cm to a puff, over every second roll round the pit. roll(side,i,t,a,r) is a point on roll i: t along it, a round it, r from its middle. */
export function cloudQuilts({y, roll}) {
  skin('02-05', {name: 'reading pit, cloud quilts', level: '2', y, group: 'cloud2'}, s => {
    for (const side of [-1, 1])
      for (const i of [1, 3, 5]) {
        const e = (u, v) => at01(5 * Math.min(u, 1 - u)) * at01(14 * Math.min(v, 1 - v)),
          puff = (u, v) => (1 - Math.abs(cos(4 * PI * u) * cos(12 * PI * v))) ** 0.75
        s.sheet(
          (u, v) =>
            roll(side, i, 0.172 + 0.64 * (side > 0 ? u : 1 - u), PI * (-0.31 + 1.5 * v), 0.97 + e(u, v) * (0.075 + 0.115 * puff(u, v))),
          {
            nu: 8,
            nv: 36,
            U: 0.5,
            V: 1.5,
            u0: 0,
            v0: -0.006,
            shade: (u, v) =>
              1.6 * (0.8 + 0.2 * puff(u, v)) * (0.6 + 0.4 * e(u, v)) * (0.6 + 0.4 * at01(0.35 + sin(PI * (-0.31 + 1.5 * v)))),
          },
        )
      }
  })
}
