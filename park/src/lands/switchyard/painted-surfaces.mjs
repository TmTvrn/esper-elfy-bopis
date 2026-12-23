// Three paintings fitted to real things of the Switchyard: the canyon awning, the planked Skiff Works stage and the ring field
// under the Skyway loop. Each function is called where the thing itself is built. Hems, rails and frames are in the land's metal.
import {skin} from '../../style/painted-surfaces.mjs'
import {hero} from '../../core/lean-builder-flat.mjs'
import {PI, sin, cos} from '../../core/prop-kit.mjs'
import {LANDS} from '../../core/lands.mjs'
const {abs} = Math,
  lerp = (a, b, t) => a + (b - a) * t
const YARD = LANDS.yard.metal,
  CREAM = ['#c9a47a', '#fff0cf']

/** Crawler Canyon: a woven awning over the arched bay between Turbo Puff and Radbug. x0..x1 between the pilasters, z of their face, y of the rail. */
export function canyonAwning(x0, x1, z, y) {
  const w = x1 - x0,
    OUT = 0.86,
    DROP = 0.44,
    HEM = 0.2,
    BAYS = 3,
    SC = 8,
    SIZE = w / 2 // two paintings across: eight zigzags, one to a scallop
  const bay = u => abs(sin(PI * u * BAYS)) // 0 on a rib, 1 in the middle of a bay
  // the cloth is drawn tight at the wall and hangs between the ribs further out
  const top = (u, t) => [x0 + u * w, y - DROP * t - 0.085 * bay(u) * sin(PI * Math.min(1, t * 0.72)), z - OUT * t - 0.02 * bay(u) * t]
  const hem = u => HEM + 0.1 * abs(sin(PI * u * SC)) ** 0.7
  const fall = (u, s) => {
    const p = top(u, 1)
    return [p[0], p[1] - hem(u) * s, p[2] - 0.012 - 0.022 * sin(PI * s) * sin(PI * u * SC) ** 2]
  }
  const L = Math.hypot(OUT, DROP) / SIZE,
    H = 0.28 / SIZE
  skin('02-03', {name: 'Crawler Canyon, awning', both: true}, s => {
    s.sheet((u, v) => top(u, 1 - v), {
      nu: 48,
      nv: 8,
      U: 2,
      V: L,
      v0: 0.115 + H,
      shade: (u, v) => (1.5 - 0.55 * v) * (1 - 0.2 * bay(u) * (1 - v * 0.6)),
    })
    s.sheet((u, v) => fall(u, 1 - v), {
      nu: 96,
      nv: 4,
      U: 2,
      V: H,
      v0: 0.115,
      shade: (u, v) => 1.34 - 0.3 * abs(sin(PI * u * SC * 2)) * (1 - v) * 0.6,
    })
  })
  hero('Crawler Canyon · awning frame', 'props0', b => {
    b.box(w + 0.12, 0.09, 0.07, (x0 + x1) / 2, y + 0.02, z - 0.02, {c: YARD, bevel: 0.015}) // wall rail
    b.bar(
      [[x0 - 0.04, y - DROP - 0.1, z - OUT + 0.03], [x1 + 0.04, y - DROP - 0.1, z - OUT + 0.03]],
      0.02,
      {c: YARD, n: 6},
    ) // front rod under the cloth
    for (const s of [x0 - 0.05, x1 + 0.05]) b.ball(0.045, s, y - DROP - 0.1, z - OUT + 0.03, {c: [YARD[1], YARD[0]]})
    for (let i = 0; i <= BAYS; i++) {
      const x = lerp(x0 + 0.02, x1 - 0.02, i / BAYS)
      b.bar([[x, y - 0.03, z - 0.02], [x, y - DROP - 0.09, z - OUT + 0.03]], 0.014, {c: YARD[1], n: 4})
    }
    for (const x of [x0 + 0.02, x1 - 0.02])
      b.bar(
        [[x, y - 0.95, z - 0.03], [x, y - 0.62, z - OUT * 0.42], [x, y - DROP - 0.09, z - OUT * 0.95]],
        0.018,
        {c: YARD, n: 5, seg: 6},
      ) // stays from the pilasters
    const edge = Array.from({length: SC * 8 + 1}, (_, i) => fall(i / (SC * 8), 1))
    b.bar(edge, 0.013, {c: CREAM, n: 4, seg: SC * 8}) // rolled hem along the scallops
  })
}

/** Skiff Works: twelve-centimetre planks over the sunken middle of the round stage; the raised ring round it is the trim. */
export function skiffDeck(cx, cz, r, y) {
  skin('04-05', {name: 'Skiff Works, stage planks', x: cx, z: cz}, s =>
    s.disc(r, 0, y, 0, {up: true, size: 1.2, n: 40, u0: 0.55, v0: 0.31, shade: q => (q > 0.9 ? 0.95 : 1.12)}),
  )
  hero('Skiff Works · plank rim', 'props0', b =>
    b.bar(
      Array.from({length: 41}, (_, i) => [cx + (r + 0.004) * cos((i * PI) / 20), y + 0.004, cz + (r + 0.004) * sin((i * PI) / 20)]),
      0.018,
      {c: YARD, n: 4, seg: 40},
    ),
  )
}

/** Skyway: one painting lies over the whole table top that carries the loop, its great rings centred under the loop's four feet. */
export function loopField(x0, x1, z0, z1, y) {
  const w = x1 - x0,
    d = z1 - z0,
    x = (x0 + x1) / 2,
    z = (z0 + z1) / 2,
    F = 0.055
  skin('07-09', {name: 'Skyway, ring field', x, z}, s =>
    s.floor(w - F, d - F, 0, y + 0.009, 0, {
      size: d,
      u0: 0.5 - (w - F) / d / 2,
      v0: 0.5 - (d - F) / d / 2,
      nu: 6,
      nv: 8,
      shade: (u, v) => 2 * (0.72 + 0.28 * Math.min(1, 6 * Math.min(u, 1 - u, v, 1 - v))),
    }),
  )
  hero('Skyway · ring field frame', 'props0', b => {
    for (const s of [-1, 1]) {
      b.box(F, 0.024, d, x + (s * (w - F)) / 2, y + 0.01, z, {c: YARD, bevel: 0.006})
      b.box(w - 2 * F, 0.024, F, x, y + 0.01, z + (s * (d - F)) / 2, {c: YARD, bevel: 0.006})
    }
  })
}
