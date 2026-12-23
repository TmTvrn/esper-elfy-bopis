// The things people rely on. Part 1 keeps one ivory body in every land so guests know it at once; the crest on top and
// the trim change with the land. Part 2 is the crew's tools and the stock flow, one design each in crew and under colours.
import {define, mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {mapBack} from '../style/map-board-evenings.mjs'
import {
  BODY,
  BODY2,
  BASE,
  DARK,
  STEEL,
  STEEL2,
  WATER,
  RED,
  RED2,
  GREEN,
  WHITE,
  CARD,
  chamferBox,
  box,
  rod,
  run,
  disc,
  face,
  quad,
  fan,
  rear,
  ngon,
  star,
  tub,
} from '../core/solid-shapes.mjs'
import {YELLOW, PALE} from './crew-colours.mjs'
import {TOOLS} from './crew-tools.mjs'
import {CREST, crest, MAP_PANEL, shade} from '../style/crests.mjs'
import {LANDS} from '../core/lands.mjs'

// ---------- part 1
function water(k) {
  const L = LANDS[k]
  define('water_' + k, b => {
    chamferBox(b, 1.16, 0.1, 0.46, 0, 0.05, 0, BASE)
    // spine with the bottle filler, standing between the two bowls
    chamferBox(b, 0.34, 1.26, 0.3, 0, 0.73, 0.08, BODY, {r: 0.05, top: [0.9, 0.92]})
    chamferBox(b, 0.4, 0.07, 0.36, 0, 1.39, 0.08, L.metal[0])
    face(b, 0.22, 0.34, 0, 1.14, -0.076, DARK)
    b.lathe([[0.001, 1.005], [0.055, 1.02], [0.055, 1.15], [0.022, 1.215]], 0, 0, -0.14, {c: '#bfeeff', n: 6, glass: true})
    b.cyl(0.052, 0.06, 0, 1.045, -0.14, {c: WATER, n: 6, open: true})
    chamferBox(b, 0.16, 0.05, 0.12, 0, 1.3, -0.11, STEEL, {r: 0.012})
    b.cyl(0.018, 0.05, 0, 1.255, -0.14, {c: STEEL2, n: 6})
    chamferBox(b, 0.24, 0.035, 0.12, 0, 0.98, -0.11, STEEL2, {r: 0.008})
    disc(b, 0.032, 0.02, 0, 0.9, -0.08, WATER, {n: 8, glow: true})
    face(b, 0.3, 0.06, 0, 0.78, -0.085, L.seat[0])
    face(b, 0.3, 0.018, 0, 0.73, -0.087, L.metal[0])
    for (const [s, h] of [[-1, 0.74], [1, 0.98]]) {
      const x = s * 0.37
      b.cyl(0.11, h - 0.21, x - s * 0.02, (h - 0.21) / 2 + 0.08, 0.07, {c: BODY2, n: 6, r2: 0.085, open: true})
      b.lathe(
        [[0.07, h - 0.16], [0.19, h - 0.08], [0.215, h], [0.19, h + 0.005], [0.14, h - 0.045], [0.02, h - 0.055]],
        x,
        0,
        -0.02,
        {c: BODY, n: 8},
      )
      b.ring(0.202, 0.014, x, h + 0.004, -0.02, {c: L.metal[0], rx: PI / 2, m: 3, n: 8})
      b.cyl(0.135, 0.008, x, h - 0.042, -0.02, {c: WATER, n: 8})
      run(b, [[x, h - 0.02, 0.15], [x, h + 0.09, 0.14], [x, h + 0.09, 0.05]], 0.017, STEEL, 5)
      b.ball(0.03, x + s * 0.1, h + 0.02, 0.12, {c: L.seat[0], gem: true})
      box(b, 0.1, 0.08, 0.08, s * 0.19, h - 0.11, 0.02, L.metal[1])
    }
    crest(b, k, 0, 1.42, 0.08, 1)
  })
}

function wash(k) {
  const L = LANDS[k]
  define('wash_' + k, b => {
    chamferBox(b, 1.56, 0.1, 0.4, 0, 0.05, 0.06, BASE)
    chamferBox(b, 1.6, 0.82, 0.1, 0, 1.02, 0.22, BODY, {r: 0.03}) // splashback
    face(b, 1.5, 0.1, 0, 1.33, 0.167, L.seat[0])
    face(b, 1.5, 0.022, 0, 1.26, 0.166, L.metal[0])
    chamferBox(b, 1.6, 0.05, 0.16, 0, 1.455, 0.2, L.metal[0])
    for (const x of [-0.78, 0, 0.78]) chamferBox(b, 0.07, 1.0, 0.14, x, 0.58, 0.2, x ? L.metal[1] : BODY2)
    for (const [s, h] of [[-1, 0.68], [1, 0.9]]) {
      const x = s * 0.4
      tub(b, x, h - 0.17, -0.03, 0.52, 0.3, 0.7, 0.46, 0.17, BODY, mix(BODY2, WATER, 0.25), WHITE, 0.035)
      chamferBox(b, 0.1, h - 0.26, 0.1, x, (h - 0.26) / 2 + 0.09, 0.1, BODY2, {r: 0.03})
      run(b, [[x, h - 0.02, 0.17], [x, h + 0.19, 0.15], [x, h + 0.19, 0.02], [x, h + 0.14, 0]], 0.019, STEEL, 5)
      disc(b, 0.02, 0.02, x + s * 0.14, h + 0.1, 0.16, L.seat[0], {n: 6})
      b.cyl(0.03, 0.008, x, h - 0.132, -0.03, {c: DARK, n: 8})
    }
    // one soap pod between the basins, one drying hole above each
    chamferBox(b, 0.14, 0.2, 0.1, 0, 1.1, 0.12, L.seat[0], {r: 0.035})
    chamferBox(b, 0.06, 0.04, 0.08, 0, 0.98, 0.11, STEEL, {r: 0.01})
    face(b, 0.05, 0.07, 0, 1.12, 0.067, L.pop)
    for (const s of [-1, 1]) {
      chamferBox(b, 0.24, 0.13, 0.14, s * 0.55, 1.16, 0.11, STEEL, {r: 0.04, top: [0.9, 0.75]})
      face(b, 0.17, 0.025, s * 0.55, 1.115, 0.033, DARK)
      b.ball(0.012, s * 0.55, 1.185, 0.038, {c: WATER, glow: true, gem: true})
    }
    crest(b, k, 0, 1.48, 0.2, 0.9)
  })
}

function tray(k) {
  const L = LANDS[k]
  define('tray_' + k, b => {
    chamferBox(b, 1.6, 0.1, 0.65, 0, 0.05, 0, BASE)
    // left: open rack of returned trays; right: closed waste cabinet with a slot
    for (const x of [-0.76, 0.04]) for (const z of [-0.28, 0.28]) box(b, 0.07, 1.2, 0.07, x, 0.7, z, BODY)
    face(b, 0.74, 1.18, -0.36, 0.7, 0.31, DARK)
    box(b, 0.74, 1.18, 0.02, -0.36, 0.7, 0.32, BODY2)
    for (let i = 0; i < 5; i++) {
      const y = 0.27 + i * 0.215
      for (const x of [-0.72, 0]) box(b, 0.045, 0.022, 0.56, x, y, 0, STEEL2)
      if (i < 4) {
        const c = i % 2 ? L.seat[0] : L.pop,
          dz = [-0.03, 0.01, -0.06, 0.02][i]
        chamferBox(b, 0.66, 0.028, 0.5, -0.36, y + 0.028, dz, c, {r: 0.008})
        chamferBox(b, 0.66, 0.03, 0.024, -0.36, y + 0.045, dz - 0.25, mix(c, WHITE, 0.3), {r: 0.007})
        if (i === 1) {
          b.cyl(0.045, 0.1, -0.5, y + 0.09, dz - 0.1, {c: WHITE, n: 7, r2: 0.055})
          chamferBox(b, 0.2, 0.045, 0.16, -0.22, y + 0.065, dz - 0.08, CARD, {r: 0.015})
        }
      }
    }
    chamferBox(b, 0.72, 1.2, 0.62, 0.43, 0.7, 0, BODY, {r: 0.045})
    chamferBox(b, 0.5, 0.2, 0.04, 0.43, 1.02, -0.31, L.metal[0], {r: 0.012})
    face(b, 0.42, 0.12, 0.43, 1.02, -0.332, DARK)
    chamferBox(b, 0.46, 0.05, 0.07, 0.43, 1.13, -0.32, L.metal[1], {r: 0.012, rx: 0.35})
    face(b, 0.5, 0.52, 0.43, 0.5, -0.312, BODY2)
    chamferBox(b, 0.03, 0.16, 0.025, 0.62, 0.52, -0.32, STEEL, {r: 0.008})
    face(b, 0.5, 0.05, 0.43, 0.82, -0.313, L.seat[0])
    // shared top with a lip, then the land's header
    chamferBox(b, 1.64, 0.08, 0.69, 0, 1.34, 0, L.metal[0])
    chamferBox(b, 1.56, 0.05, 0.6, 0, 1.405, 0, BODY)
    chamferBox(b, 0.7, 0.17, 0.1, 0, 1.51, 0.18, L.seat[0], {r: 0.04})
    face(b, 0.52, 0.03, 0, 1.51, 0.127, L.metal[0])
    crest(b, k, 0, 1.595, 0.18, 0.78)
  })
}

function clock(k) {
  const L = LANDS[k]
  define('clock_' + k, b => {
    b.lathe([[0.27, 0], [0.28, 0.08], [0.17, 0.14], [0.12, 0.34], [0.085, 0.42]], 0, 0, 0, {c: BASE, n: 8})
    b.lathe([[0.072, 0.4], [0.055, 1.9], [0.072, 2.04]], 0, 0, 0, {c: BODY, n: 8})
    b.cyl(0.09, 0.06, 0, 0.95, 0, {c: L.metal[0], n: 8})
    b.lathe([[0.07, 1.98], [0.12, 2.04], [0.06, 2.1]], 0, 0, 0, {c: L.metal[0], n: 8})
    const Y = 2.52,
      R = 0.4
    rod(b, [0, 2.06, 0], [0, 2.14, 0], 0.045, L.metal[1], 6)
    for (const s of [-1, 1])
      run(b, [[0, 2.08, 0], [s * 0.24, 2.13, 0], [s * 0.33, 2.24, 0]], 0.022, L.metal[1], 4)
    disc(b, R + 0.015, 0.17, 0, Y, 0, L.seat[0], {n: 20, open: true})
    for (const a of [0, PI])
      b.at(0, Y, 0, a, () => {
        b.lathe([[R + 0.015, 0.085], [R - 0.01, 0.125], [R - 0.055, 0.105]], 0, 0, 0, {c: L.metal[0], n: 20, rx: PI / 2})
        fan(b, ngon(20, R - 0.05), 0, 0, -0.1, WHITE)
        for (let i = 0; i < 12; i++) {
          const t = (i * tau) / 12,
            big = i % 3 === 0,
            w = big ? 0.017 : 0.008,
            r0 = big ? 0.245 : 0.275,
            r1 = 0.318,
            u = [sin(t), cos(t)],
            n = [cos(t), -sin(t)]
          const P = (r, s) => [u[0] * r + n[0] * w * s, u[1] * r + n[1] * w * s, -0.103]
          quad(b, P(r0, -1), P(r0, 1), P(r1, 1), P(r1, -1), DARK)
        }
        const hand = (t, len, w, z, c) => {
          const u = [sin(t), cos(t)],
            n = [cos(t), -sin(t)],
            P = (r, s) => [u[0] * r + n[0] * s, u[1] * r + n[1] * s, z]
          quad(b, P(-0.05, -w), P(-0.05, w), P(len, w * 0.45), P(len, -w * 0.45), c)
        }
        hand(((10 + 8 / 60) * tau) / 12, 0.18, 0.027, -0.107, DARK)
        hand((8 * tau) / 60, 0.285, 0.018, -0.111, DARK)
        disc(b, 0.03, 0.02, 0, 0, 0.115, L.seat[0], {n: 8})
      })
    b.cyl(0.09, 0.06, 0, Y + R + 0.035, 0, {c: L.metal[0], n: 8, r2: 0.06})
    crest(b, k, 0, 2.98, 0, 0.9)
  })
}

function map(k) {
  const L = LANDS[k],
    FRAME = shade(L.wall[1]),
    BACK = shade(L.wall[0])
  define('map_' + k, b => {
    for (const s of [-1, 1]) {
      const x = s * 0.8
      chamferBox(b, 0.16, 0.09, 0.62, x, 0.045, 0, BASE, {r: 0.025})
      chamferBox(b, 0.1, 2.18, 0.11, x, 1.17, 0.01, FRAME, {r: 0.025})
      chamferBox(b, 0.12, 0.06, 0.13, x, 2.29, 0.01, L.metal[0])
    }
    chamferBox(b, 1.56, 1.34, 0.07, 0, 1.56, 0, FRAME, {r: 0.02})
    // frame around the empty picture area
    const {w, h, y} = MAP_PANEL
    face(b, w, h, 0, y, -0.037, '#2b2740')
    rear(b, 1.34, 1.12, 0, 1.56, 0.037, BACK)
    // the back is seen too: an evening in this land (map-backs.mjs), or its crest in a ring of its metal
    if (!mapBack(b, k, 1.56, 0.037)) {
      b.ring(0.3, 0.018, 0, 1.46, 0.055, {c: L.metal[0], m: 4, n: 24})
      crest(b, k, 0, 1.31, 0.07, 1.15, PI)
    }
    for (const s of [-1, 1]) {
      chamferBox(b, w + 0.07, 0.035, 0.04, 0, y + s * (h / 2 + 0.018), -0.045, L.metal[0], {r: 0.008})
      chamferBox(b, 0.035, h, 0.04, s * (w / 2 + 0.018), y, -0.045, L.metal[0], {r: 0.008})
    }
    chamferBox(b, 1.6, 0.15, 0.1, 0, 2.31, 0, L.seat[0], {r: 0.035})
    face(b, 1.3, 0.025, 0, 2.31, -0.052, L.metal[0])
    // tactile rail: sloped desk with a raised plan on it and a braille strip
    const tilt = 0.55,
      at = (u, v, lift) => [u, 0.8 + v * sin(tilt) + lift * cos(tilt), -0.22 + v * cos(tilt) - lift * sin(tilt)]
    chamferBox(b, 1.5, 0.055, 0.36, 0, 0.8, -0.22, FRAME, {rx: tilt, r: 0.018})
    const pad = (u, v, w2, d2, c, t = 0.022) => {
      const p = at(u, v, 0.032)
      chamferBox(b, w2, t, d2, ...p, c, {rx: tilt, r: 0.006})
    }
    pad(0, -0.155, 1.46, 0.03, L.metal[0], 0.035)
    pad(-0.42, 0.03, 0.34, 0.2, L.seat[0])
    pad(0.02, 0.06, 0.3, 0.13, L.seat[1])
    pad(0.42, 0.02, 0.36, 0.22, L.seat[0])
    pad(0, -0.07, 1.1, 0.028, DARK, 0.018)
    pad(0.02, -0.11, 0.07, 0.05, RED, 0.03)
    for (const s of [-1, 1])
      run(b, [[s * 0.74, 0.66, 0.0], [s * 0.74, 0.76, -0.2]], 0.02, STEEL2, 5)
    crest(b, k, 0, 2.185, 0, 0.9)
  })
}

function post(k) {
  const L = LANDS[k]
  define('post_' + k, b => {
    b.lathe([[0.22, 0], [0.23, 0.07], [0.13, 0.13], [0.1, 0.3], [0.07, 0.38]], 0, 0, 0, {c: BASE, n: 8})
    b.lathe([[0.058, 0.36], [0.048, 2.98], [0.06, 3.02]], 0, 0, 0, {c: BODY, n: 8})
    b.cyl(0.075, 0.07, 0, 1.1, 0, {c: L.seat[0], n: 8})
    b.cyl(0.064, 0.03, 0, 1.19, 0, {c: L.metal[0], n: 8})
    b.lathe([[0.06, 2.98], [0.095, 3.03], [0.095, 3.07], [0.04, 3.1]], 0, 0, 0, {c: L.metal[0], n: 8})
    crest(b, k, 0, 3.09, 0, 0.82)
  })
  define(
    'arm_' + k,
    b => {
      // clamp collar, then a pointed blade with a trim edge
      b.cyl(0.078, 0.27, 0, 0, 0, {c: L.metal[0], n: 6, open: true})
      const out = [[0.06, -0.13], [1.13, -0.13], [1.31, 0], [1.13, 0.13], [0.06, 0.13]]
      b.slab(out, 0.055, 0, 0, 0, {c: BODY})
      face(b, 0.86, 0.17, 0.66, 0, -0.029, '#2b2740')
      rear(b, 0.86, 0.17, 0.66, 0, 0.029, '#2b2740')
      b.tri([1.12, -0.11, -0.03], [1.285, 0, -0.03], [1.12, 0.11, -0.03], {c: L.seat[0]})
      b.tri([1.12, -0.11, 0.03], [1.12, 0.11, 0.03], [1.285, 0, 0.03], {c: L.seat[0]})
      box(b, 1.07, 0.018, 0.07, 0.6, 0.13, 0, L.seat[0])
    },
    {ground: false},
  )
}

function safety(k, aed) {
  const L = LANDS[k]
  define((aed ? 'aed_' : 'safety_') + k, b => {
    chamferBox(b, 0.95, 0.1, 0.32, 0, 0.05, 0, BASE)
    chamferBox(b, 0.91, 1.64, 0.22, 0, 0.92, 0.045, BODY, {r: 0.03})
    for (const x of [-0.455, 0.455, 0.02]) chamferBox(b, 0.045, 1.62, 0.1, x, 0.92, -0.1, BODY, {r: 0.012})
    chamferBox(b, 0.95, 0.08, 0.32, 0, 1.78, 0, L.metal[0])
    chamferBox(b, 0.91, 0.11, 0.27, 0, 1.875, 0.01, BODY2, {r: 0.035})
    face(b, 0.8, 0.045, 0, 1.875, -0.127, L.seat[0])
    // The back says what the front holds: a panel in the land's colour, a red extinguisher badge over a green aid badge.
    b.at(0, 0, 0, PI, () => {
      const z = -0.162
      face(b, 0.8, 1.46, 0, 0.92, z + 0.004, L.metal[0])
      face(b, 0.75, 1.41, 0, 0.92, z, L.wall[0])
      face(b, 0.75, 0.3, 0, 0.36, z - 0.002, L.seat[0])
      for (let i = 0; i < 4; i++) face(b, 0.5, 0.018, 0, 0.29 + i * 0.05, z - 0.004, DARK)
      disc(b, 0.235, 0.03, 0, 1.3, z - 0.012, WHITE, {n: 20})
      disc(b, 0.21, 0.034, 0, 1.3, z - 0.014, RED, {n: 20})
      fan(b, [[-0.055, -0.13], [0.055, -0.13], [0.055, 0.04], [0.035, 0.075], [-0.035, 0.075], [-0.055, 0.04]], 0, 1.3, z - 0.034, WHITE)
      face(b, 0.04, 0.035, 0, 1.39, z - 0.034, WHITE)
      fan(b, [[-0.03, 0.1], [0.09, 0.115], [0.09, 0.135], [-0.03, 0.125]], 0, 1.3, z - 0.034, WHITE)
      face(b, 0.022, 0.12, 0.088, 1.335, z - 0.034, WHITE)
      face(b, 0.115, 0.028, 0, 1.25, z - 0.036, RED)
      disc(b, 0.165, 0.03, 0, 0.76, z - 0.012, WHITE, {n: 18})
      disc(b, 0.145, 0.034, 0, 0.76, z - 0.014, GREEN, {n: 18})
      if (aed) {
        fan(
          b,
          [[0, -0.085], [-0.085, 0.0], [-0.08, 0.05], [-0.045, 0.07], [0, 0.035], [0.045, 0.07], [0.08, 0.05], [0.085, 0.0]],
          0,
          0.76,
          z - 0.034,
          WHITE,
        )
        fan(
          b,
          [[0.014, 0.045], [-0.03, -0.012], [0.002, -0.012], [-0.012, -0.06], [0.034, 0.006], [0.002, 0.006]],
          0,
          0.76,
          z - 0.036,
          GREEN,
        )
      } else
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]])
          fan(
            b,
            [
              [dx * 0.016, dy * 0.016],
              [dx * 0.046 + dy * 0.027, dy * 0.046 + dx * 0.027],
              [dx * 0.084, dy * 0.084],
              [dx * 0.046 - dy * 0.027, dy * 0.046 - dx * 0.027],
            ],
            0,
            0.76,
            z - 0.034,
            WHITE,
          )
    })
    // left bay: extinguisher behind glass
    face(b, 0.4, 1.2, -0.215, 0.89, -0.067, RED2)
    chamferBox(b, 0.44, 0.06, 0.1, -0.215, 1.52, -0.1, RED, {r: 0.015})
    chamferBox(b, 0.44, 0.12, 0.1, -0.215, 0.24, -0.1, RED, {r: 0.02})
    b.lathe(
      [[0.001, 0.32], [0.1, 0.33], [0.105, 0.4], [0.105, 0.98], [0.085, 1.07], [0.035, 1.11], [0.032, 1.17]],
      -0.215,
      0,
      -0.09,
      {c: RED, n: 10},
    )
    b.cyl(0.108, 0.14, -0.215, 0.72, -0.09, {c: WHITE, n: 10, open: true})
    chamferBox(b, 0.07, 0.07, 0.07, -0.215, 1.2, -0.09, DARK)
    chamferBox(b, 0.14, 0.025, 0.035, -0.17, 1.255, -0.09, STEEL, {r: 0.006})
    run(b, [[-0.245, 1.19, -0.11], [-0.34, 1.08, -0.14], [-0.345, 0.82, -0.15], [-0.3, 0.66, -0.18]], 0.016, DARK, 4)
    b.box(0.39, 1.19, 0.012, -0.215, 0.89, -0.145, {c: '#bfe8ff', glass: true})
    b.tri([-0.38, 1.1, -0.153], [-0.37, 1.24, -0.153], [-0.27, 1.43, -0.153], {c: WHITE, glass: true})
    chamferBox(b, 0.028, 0.2, 0.035, -0.05, 0.9, -0.165, STEEL, {r: 0.008})
    // right bay: green aid box (or heart-restarter) over a call point
    if (aed) {
      chamferBox(b, 0.34, 0.36, 0.12, 0.235, 1.3, -0.11, GREEN, {r: 0.05})
      chamferBox(b, 0.2, 0.055, 0.06, 0.235, 1.5, -0.11, DARK, {r: 0.015})
      fan(b, ngon(4, 0.11), 0.235, 1.3, -0.173, WHITE)
      const P = [[-0.085, 0], [-0.035, 0], [-0.012, 0.06], [0.018, -0.055], [0.038, 0], [0.085, 0]]
      for (let i = 1; i < P.length; i++) {
        const [a, c] = P[i - 1],
          [d, e] = P[i]
        quad(
          b,
          [0.235 + a, 1.29 + c, -0.176],
          [0.235 + d, 1.29 + e, -0.176],
          [0.235 + d, 1.312 + e, -0.176],
          [0.235 + a, 1.312 + c, -0.176],
          RED,
        )
      }
      disc(b, 0.018, 0.02, 0.36, 1.44, -0.17, '#8dffb0', {n: 6, glow: true})
    } else {
      chamferBox(b, 0.34, 0.34, 0.11, 0.235, 1.3, -0.105, GREEN, {r: 0.035})
      chamferBox(b, 0.18, 0.05, 0.06, 0.235, 1.49, -0.11, DARK, {r: 0.015})
      // four-petal aid mark, our own
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]])
        fan(
          b,
          [
            [dx * 0.02, dy * 0.02],
            [dx * 0.06 + dy * 0.035, dy * 0.06 + dx * 0.035],
            [dx * 0.11, dy * 0.11],
            [dx * 0.06 - dy * 0.035, dy * 0.06 - dx * 0.035],
          ],
          0.235,
          1.3,
          -0.163,
          WHITE,
        )
    }
    chamferBox(b, 0.3, 0.42, 0.06, 0.235, 0.74, -0.085, YELLOW, {r: 0.025})
    disc(b, 0.085, 0.04, 0.235, 0.8, -0.13, DARK, {n: 10})
    disc(b, 0.062, 0.05, 0.235, 0.8, -0.145, RED, {n: 10})
    for (let i = 0; i < 3; i++) face(b, 0.19, 0.016, 0.235, 0.66 - i * 0.033, -0.118, DARK)
    face(b, 0.34, 0.04, 0.235, 0.3, -0.067, GREEN)
    b.ball(0.032, 0.235, 0.99, -0.085, {c: '#ff8a5c', glow: true, gem: true})
    crest(b, k, 0, 1.93, 0.02, 0.75)
  })
}

// Indoors a bay is as deep as the plan says, 1.8 m. The long one is for the car park (star).
function cartbay(k) {
  const L = LANDS[k],
    D = k === 'star' ? 2.2 : 0.85,
    ends = k === 'star' ? [-D, 0, D - 0.02] : [-D, D - 0.02]
  define('cartbay_' + k, b => {
    for (const s of [-1, 1]) {
      const x = s * 1.14
      for (const z of ends) {
        chamferBox(b, 0.14, 0.05, 0.18, x, 0.025, z, BASE, {r: 0.015})
        chamferBox(b, 0.075, 0.93, 0.075, x, 0.5, z, BODY, {r: 0.018})
        chamferBox(b, 0.095, 0.05, 0.095, x, 0.985, z, L.metal[0], {r: 0.012})
      }
      rod(b, [x, 0.9, -D], [x, 0.9, D - 0.02], 0.034, L.metal[0], 6)
      rod(b, [x, 0.45, -D], [x, 0.45, D - 0.02], 0.028, STEEL, 5)
      chamferBox(b, 0.09, 0.07, 2 * D + 0.05, s * 1.04, 0.035, -0.01, YELLOW, {r: 0.02})
      // tall rear posts carry the header
      chamferBox(b, 0.11, 2.3, 0.11, x, 1.15, D + 0.04, BODY, {r: 0.028})
    }
    chamferBox(b, 2.45, 0.3, 0.1, 0, 2.17, D + 0.04, L.seat[0], {r: 0.045})
    chamferBox(b, 2.5, 0.06, 0.15, 0, 2.35, D + 0.04, L.metal[0])
    face(b, 1.9, 0.028, 0, 2.07, D - 0.013, L.metal[0])
    // cart pictogram: no words
    fan(b, [[-0.14, 0.06], [-0.09, -0.05], [0.1, -0.05], [0.14, 0.06]], -0.02, 2.19, D - 0.014, WHITE)
    for (const x of [-0.09, 0.06]) fan(b, ngon(6, 0.025), x, 2.11, D - 0.015, WHITE)
    rod(b, [-1.14, 0.55, D], [1.14, 0.55, D], 0.05, DARK, 6)
    crest(b, k, 0, 2.38, D + 0.04, 1.1)
  })
}

function bell(k) {
  const L = LANDS[k]
  define('bell_' + k, b => {
    b.lathe([[0.19, 0], [0.2, 0.05], [0.08, 0.1], [0.055, 0.2]], 0, 0, 0, {c: BASE, n: 8})
    b.lathe([[0.045, 0.18], [0.036, 0.96], [0.05, 1.0]], 0, 0, 0, {c: BODY, n: 8})
    b.cyl(0.055, 0.05, 0, 0.62, 0, {c: L.seat[0], n: 8})
    b.lathe([[0.06, 0.98], [0.17, 1.02], [0.175, 1.055], [0.001, 1.055]], 0, 0, 0, {c: L.metal[1], n: 10})
    b.lathe(
      [[0.145, 1.055], [0.14, 1.1], [0.11, 1.165], [0.05, 1.205], [0.001, 1.21]],
      0,
      0,
      0,
      {c: [L.metal[0], mix(L.metal[0], WHITE, 0.35)], n: 12},
    )
    b.ring(0.142, 0.01, 0, 1.062, 0, {c: L.seat[0], rx: PI / 2, m: 3, n: 12})
    b.cyl(0.018, 0.04, 0, 1.225, 0, {c: STEEL, n: 6})
    b.ball(0.032, 0, 1.255, 0, {c: L.seat[0], detail: 0})
    // little hanging tag with the land's crest
    chamferBox(b, 0.2, 0.2, 0.035, 0, 0.8, -0.055, BODY, {r: 0.02})
    b.at(0, 0.725, -0.085, 0, () => CREST[k](b, L), 0.42)
  })
}

// The land's light switch, on the wall by a staff door: one big lever, a row of lamps that say what is awake.
function lightSwitch(k) {
  const L = LANDS[k]
  define('switch_' + k, b => {
    for (const x of [-0.17, 0.17]) {
      rod(b, [x, 0, -0.045], [x, 2.55, -0.045], 0.022, STEEL2, 6)
      for (const y of [0.35, 2.2]) chamferBox(b, 0.09, 0.04, 0.07, x, y, -0.035, DARK, {r: 0.01})
    }
    chamferBox(b, 0.66, 1.02, 0.05, 0, 1.34, -0.03, BASE, {r: 0.02})
    chamferBox(b, 0.58, 0.94, 0.15, 0, 1.34, -0.115, BODY, {r: 0.045})
    chamferBox(b, 0.62, 0.07, 0.2, 0, 1.85, -0.11, L.metal[0], {r: 0.02})
    chamferBox(b, 0.5, 0.07, 0.03, 0, 1.745, -0.195, L.seat[0], {r: 0.01})
    for (let i = 0; i < 5; i++) disc(b, 0.026, 0.03, -0.18 + i * 0.09, 1.745, -0.215, L.glow, {n: 8, glow: true})
    // the quadrant the lever runs in, with a sun at the top and a moon at the bottom
    chamferBox(b, 0.4, 0.6, 0.03, 0, 1.35, -0.195, L.wall[0], {r: 0.012})
    for (let i = 0; i < 9; i++) {
      const a = -1.05 + i * 0.2625
      quad(
        b,
        [0.07 + 0.15 * cos(a) - 0.02, 1.35 + 0.2 * sin(a) - 0.008, -0.212],
        [0.07 + 0.15 * cos(a) + 0.02, 1.35 + 0.2 * sin(a) - 0.008, -0.212],
        [0.07 + 0.15 * cos(a) + 0.02, 1.35 + 0.2 * sin(a) + 0.008, -0.212],
        [0.07 + 0.15 * cos(a) - 0.02, 1.35 + 0.2 * sin(a) + 0.008, -0.212],
        i > 5 ? L.glow : STEEL,
        {glow: i > 5},
      )
    }
    fan(b, star(8, 0.055, 0.032), -0.1, 1.57, -0.212, L.glow, {glow: true})
    fan(b, ngon(10, 0.045), -0.1, 1.14, -0.212, PALE)
    fan(b, ngon(10, 0.038), -0.082, 1.152, -0.2125, L.wall[0])
    disc(b, 0.07, 0.06, -0.02, 1.35, -0.22, L.metal[1], {n: 10})
    disc(b, 0.035, 0.08, -0.02, 1.35, -0.235, L.metal[0], {n: 8})
    rod(b, [-0.02, 1.35, -0.25], [0.13, 1.56, -0.31], 0.02, STEEL, 6)
    b.ball(0.05, 0.15, 1.585, -0.318, {c: L.pop})
    for (let i = 0; i < 5; i++)
      quad(
        b,
        [-0.27 + i * 0.115, 0.905, -0.193],
        [-0.22 + i * 0.115, 0.905, -0.193],
        [-0.19 + i * 0.115, 0.955, -0.193],
        [-0.24 + i * 0.115, 0.955, -0.193],
        YELLOW,
      )
    crest(b, k, 0, 1.885, -0.09, 0.62)
  })
}

for (const k of Object.keys(LANDS)) {
  water(k)
  wash(k)
  tray(k)
  clock(k)
  map(k)
  post(k)
  safety(k)
  safety(k, true)
  cartbay(k)
  bell(k)
  lightSwitch(k)
}

for (const [n, f] of Object.entries(TOOLS)) define(n, f)
