// The crew tools and stock-flow props: hover cart, totes, roll cages, pallets, cleaning and office gear.
import {
  rod,
  STEEL2,
  run,
  STEEL,
  tub,
  quad,
  DARK,
  rimRect,
  chamferBox,
  wheel,
  caster,
  box,
  WHITE,
  face,
  carton,
  CARD2,
  CARD,
  WOOD2,
  TAPE,
  disc,
  RED,
  WOOD,
  BASE,
  rear,
  fan,
} from '../core/solid-shapes.mjs'
import {BLUE, TEAL, TEAL2, PALE, ORANGE, SLATE, ORANGE2, AMBER, PINK, VIOLET, NAVY, YELLOW, SLATE2} from './crew-colours.mjs'
import {mix, PI, cos, sin} from '../core/prop-kit.mjs'

// ---------- part 2: crew tools and stock flow
// guest hover cart: nose south, handle north. lite leaves off the small parts for the nested row.
function hoverCart(b, lite) {
  // skirted hover pods under a Y-shaped spine, no wheels
  for (const [x, z] of [[-0.23, -0.3], [0.23, -0.3], [-0.25, 0.34], [0.25, 0.34]]) {
    b.lathe(
      lite
        ? [[0.07, 0.075], [0.11, 0.095], [0.03, 0.165]]
        : [[0.07, 0.075], [0.11, 0.095], [0.085, 0.14], [0.03, 0.165]],
      x,
      0,
      z,
      {c: BLUE, n: lite ? 6 : 10},
    )
    b.cyl(0.068, 0.012, x, 0.07, z, {c: '#7ef3ff', glow: true, n: lite ? 6 : 10, open: lite})
    rod(b, [x, 0.15, z], [x * 0.79, 0.26, z * 0.77], 0.025, STEEL2, 4)
  }
  for (const s of [-1, 1]) {
    run(b, [[s * 0.17, 0.25, -0.26], [s * 0.2, 0.25, 0.27], [s * 0.29, 0.98, 0.47]], 0.024, STEEL, lite ? 4 : 6)
    if (!lite) rod(b, [s * 0.17, 0.25, -0.26], [s * 0.2, 0.52, -0.3], 0.018, STEEL, 4)
  }
  if (!lite) {
    rod(b, [-0.17, 0.25, -0.26], [0.17, 0.25, -0.26], 0.02, STEEL2, 4)
    rod(b, [-0.2, 0.25, 0.27], [0.2, 0.25, 0.27], 0.02, STEEL2, 4)
  }
  // basket
  tub(b, 0, 0.5, 0.0, 0.44, 0.56, 0.62, 0.82, 0.36, TEAL, TEAL2, PALE, 0.028)
  if (!lite) {
    for (const x of [-0.15, 0, 0.15])
      quad(b, [x - 0.035, 0.57, -0.308], [x + 0.035, 0.57, -0.308], [x + 0.045, 0.78, -0.382], [x - 0.045, 0.78, -0.382], DARK)
    for (const s of [-1, 1])
      for (const z of [-0.18, 0.03, 0.24])
        quad(
          b,
          [s * 0.234, 0.57, z - s * 0.06],
          [s * 0.234, 0.57, z + s * 0.06],
          [s * 0.3, 0.79, z + s * 0.07],
          [s * 0.3, 0.79, z - s * 0.07],
          DARK,
        )
    rimRect(b, 0.63, 0.83, 0, 0.865, 0, 0.022, PALE, 5)
    chamferBox(b, 0.5, 0.035, 0.18, 0, 0.9, 0.31, ORANGE, {rx: -0.25, r: 0.012})
    chamferBox(b, 0.46, 0.03, 0.5, 0, 0.29, 0, SLATE, {r: 0.01})
  }
  rod(b, [-0.31, 0.99, 0.48], [0.31, 0.99, 0.48], 0.022, STEEL, lite ? 4 : 6)
  rod(b, [-0.19, 0.99, 0.48], [0.19, 0.99, 0.48], 0.034, ORANGE, lite ? 4 : 7)
  if (!lite) for (const s of [-1, 1]) chamferBox(b, 0.06, 0.075, 0.075, s * 0.3, 0.99, 0.48, ORANGE, {r: 0.018})
}
export const TOOLS = {
  cart: b => hoverCart(b),
  cartrow: b => {
    for (let i = 0; i < 6; i++) b.at(0, 0, -0.75 + i * 0.3, 0, () => hoverCart(b, true))
  },
  basketstack: b => {
    chamferBox(b, 0.56, 0.06, 0.42, 0, 0.1, 0, SLATE, {r: 0.02})
    for (const x of [-0.23, 0.23]) for (const z of [-0.16, 0.16]) wheel(b, x, z, 0.035, 0.03)
    for (let i = 0; i < 6; i++) {
      const y = 0.14 + i * 0.085
      tub(b, 0, y, 0, 0.34, 0.24, 0.48, 0.34, 0.19, i % 2 ? TEAL : ORANGE, i % 2 ? TEAL2 : ORANGE2, PALE, 0.016)
    }
    for (const s of [-1, 1])
      run(b, [[-0.17, 0.74, s * 0.168], [-0.12, 0.9, s * 0.03], [0.12, 0.9, s * 0.03], [0.17, 0.74, s * 0.168]], 0.015, DARK, 5)
  },
  pickcart: b => {
    for (const x of [-0.3, 0.3]) for (const z of [-0.42, 0.42]) caster(b, x, z, 0.065, 0.17)
    for (const y of [0.2, 0.68]) {
      chamferBox(b, 0.68, 0.04, 0.98, 0, y, 0, SLATE, {r: 0.012})
    }
    for (const x of [-0.33, 0.33]) for (const z of [-0.47, 0.47]) box(b, 0.04, 0.99, 0.04, x, 0.66, z, ORANGE)
    for (const x of [-0.33, 0.33]) {
      rod(b, [x, 1.14, -0.47], [x, 1.14, 0.47], 0.022, ORANGE, 5)
      rod(b, [x, 0.45, -0.47], [x, 0.95, 0.47], 0.012, STEEL2, 4)
    }
    const cols = [TEAL, AMBER, PINK, VIOLET]
    let i = 0
    for (const y of [0.225, 0.705])
      for (const z of [-0.23, 0.23]) {
        const c = cols[i++]
        tub(b, 0, y, z, 0.5, 0.37, 0.6, 0.43, 0.28, c, mix(c, DARK, 0.45), mix(c, WHITE, 0.35), 0.022)
        // order light on a tab at the open side
        chamferBox(b, 0.035, 0.07, 0.09, 0.335, y + 0.3, z, DARK, {r: 0.01})
        b.ball(0.028, 0.358, y + 0.3, z, {c: i % 2 ? '#7dff9a' : '#ffd24a', glow: true, gem: true})
        face(b, 0.2, 0.09, 0, y + 0.13, z - 0.212, WHITE)
        if (i === 1 || i === 4) carton(b, 0.2, 0.12, 0.16, -0.1, y + 0.03, z, {label: false})
      }
    run(b, [[-0.33, 1.14, 0.47], [-0.31, 1.18, 0.55], [0.31, 1.18, 0.55], [0.33, 1.14, 0.47]], 0.022, STEEL, 6)
    rod(b, [-0.2, 1.18, 0.55], [0.2, 1.18, 0.55], 0.032, DARK, 6)
    rod(b, [0.14, 1.18, 0.55], [0.14, 1.3, 0.53], 0.016, STEEL2, 5)
    chamferBox(b, 0.13, 0.2, 0.045, 0.14, 1.38, 0.52, NAVY, {rx: -0.3, r: 0.014})
    chamferBox(b, 0.1, 0.13, 0.01, 0.14, 1.392, 0.551, '#8fe9ff', {rx: -0.3, r: 0.002})
    chamferBox(b, 0.1, 0.13, 0.008, 0.14, 1.372, 0.49, DARK, {rx: -0.3, r: 0.002})
  },
  tote: b => {
    tub(b, 0, 0, 0, 0.48, 0.34, 0.6, 0.42, 0.3, ORANGE, ORANGE2, PALE, 0.025)
    rimRect(b, 0.615, 0.435, 0, 0.3, 0, 0.018, mix(ORANGE, WHITE, 0.3), 4)
    for (const x of [-0.17, 0.17])
      quad(b, [x - 0.022, 0.03, -0.177], [x + 0.022, 0.03, -0.177], [x + 0.022, 0.26, -0.212], [x - 0.022, 0.26, -0.212], ORANGE2)
    chamferBox(b, 0.2, 0.11, 0.02, 0, 0.15, -0.2, WHITE, {rx: -0.13, r: 0.006})
    for (let i = 0; i < 5; i++) face(b, 0.012, 0.04, -0.05 + i * 0.025, 0.14, -0.214, DARK)
    for (const s of [-1, 1]) chamferBox(b, 0.02, 0.06, 0.16, s * 0.295, 0.23, 0, DARK, {r: 0.008})
  },
  totestack: b => {
    ;[TEAL, TEAL, ORANGE, TEAL, AMBER].forEach((c, i) =>
      b.at((i % 2) * 0.02 - 0.01, i * 0.245, 0, [0, 0.03, -0.04, 0.02, 0.09][i], () => {
        tub(b, 0, 0, 0, 0.5, 0.34, 0.58, 0.41, 0.23, c, mix(c, DARK, 0.4), mix(c, WHITE, 0.3), 0.022)
        chamferBox(b, 0.61, 0.035, 0.44, 0, 0.235, 0, i === 4 ? SLATE : mix(c, DARK, 0.25), {r: 0.012})
        face(b, 0.16, 0.08, 0, 0.12, -0.2, WHITE)
        for (const s of [-1, 1]) face(b, 0.09, 0.03, s * 0.17, 0.17, -0.205, DARK)
      }),
    )
  },
  restock: b => {
    for (const x of [-0.64, 0.64]) for (const z of [-0.22, 0.22]) caster(b, x, z, 0.08, 0.21)
    chamferBox(b, 1.6, 0.08, 0.62, 0, 0.25, 0, BLUE, {r: 0.025})
    chamferBox(b, 1.52, 0.012, 0.54, 0, 0.295, 0, SLATE, {r: 0.004})
    for (const z of [-0.31, 0.31]) chamferBox(b, 1.62, 0.05, 0.05, 0, 0.25, z, DARK, {r: 0.016})
    run(b, [[-0.78, 0.27, -0.27], [-0.83, 1.05, -0.27], [-0.83, 1.05, 0.27], [-0.78, 0.27, 0.27]], 0.028, ORANGE, 6)
    rod(b, [-0.815, 0.68, -0.27], [-0.815, 0.68, 0.27], 0.018, ORANGE, 5)
    rod(b, [-0.83, 1.05, -0.17], [-0.83, 1.05, 0.17], 0.042, DARK, 6)
    rod(b, [0.76, 0.27, -0.27], [0.78, 0.55, -0.27], 0.022, ORANGE, 5)
    rod(b, [0.76, 0.27, 0.27], [0.78, 0.55, 0.27], 0.022, ORANGE, 5)
    rod(b, [0.78, 0.55, -0.27], [0.78, 0.55, 0.27], 0.022, ORANGE, 5)
    carton(b, 0.56, 0.38, 0.5, -0.4, 0.3, 0)
    carton(b, 0.42, 0.3, 0.46, 0.12, 0.3, 0.02, {ry: 0.05, c: CARD2})
    carton(b, 0.36, 0.24, 0.4, 0.54, 0.3, -0.04, {ry: -0.1})
    carton(b, 0.4, 0.28, 0.38, -0.44, 0.68, 0.03, {ry: 0.12, c: CARD2})
    carton(b, 0.34, 0.2, 0.34, 0.1, 0.6, 0, {ry: -0.15})
  },
  rollcage: b => {
    for (const x of [-0.35, 0.35]) for (const z of [-0.29, 0.29]) caster(b, x, z, 0.06, 0.16)
    chamferBox(b, 0.82, 0.06, 0.7, 0, 0.19, 0, SLATE, {r: 0.018})
    for (const x of [-0.385, 0.385]) {
      for (const z of [-0.32, 0.32]) rod(b, [x, 0.2, z], [x, 1.7, z], 0.022, STEEL, 6)
      for (const y of [0.62, 1.14, 1.69]) rod(b, [x, y, -0.32], [x, y, 0.32], 0.016, STEEL, 4)
      for (const z of [-0.11, 0.11]) rod(b, [x, 0.2, z], [x, 1.69, z], 0.009, STEEL2, 4)
    }
    for (const y of [0.62, 1.14, 1.69]) rod(b, [-0.385, y, 0.32], [0.385, y, 0.32], 0.016, STEEL, 4)
    for (const x of [-0.2, 0, 0.2]) rod(b, [x, 0.2, 0.32], [x, 1.69, 0.32], 0.009, STEEL2, 4)
    rod(b, [-0.385, 1.14, -0.32], [0.385, 0.62, -0.32], 0.012, ORANGE, 4)
    carton(b, 0.38, 0.34, 0.5, -0.18, 0.22, 0)
    carton(b, 0.34, 0.42, 0.48, 0.19, 0.22, 0.02, {c: CARD2})
    carton(b, 0.44, 0.3, 0.46, -0.12, 0.56, 0.02, {ry: 0.06, c: CARD2})
    carton(b, 0.3, 0.26, 0.4, 0.2, 0.64, 0.03, {ry: -0.12})
    carton(b, 0.4, 0.3, 0.42, 0.05, 0.9, 0.04, {ry: 0.09})
    chamferBox(b, 0.22, 0.14, 0.02, 0.2, 1.5, -0.34, YELLOW, {r: 0.01})
  },
  palletempty: b => pallet(b),
  pallet_a: b => {
    pallet(b)
    // tall neat cube, fully wrapped
    for (let j = 0; j < 3; j++)
      for (const x of [-0.285, 0.285])
        carton(b, 0.55, 0.4, 0.9, x, 0.15 + j * 0.403, 0, {c: (j + (x > 0)) % 2 ? CARD2 : CARD, label: j < 2})
    wrap(b, 1.17, 0.96, 0.16, 1.33)
    for (const x of [-0.3, 0.3]) {
      box(b, 0.05, 1.22, 0.01, x, 0.76, -0.482, BLUE)
      box(b, 0.05, 0.01, 0.97, x, 1.366, 0, BLUE)
      box(b, 0.05, 1.22, 0.01, x, 0.76, 0.482, BLUE)
    }
    chamferBox(b, 0.22, 0.16, 0.012, 0.32, 1.05, -0.49, YELLOW, {r: 0.004})
  },
  pallet_b: b => {
    pallet(b)
    // two tiers of round drums with a board between
    for (let j = 0; j < 2; j++) {
      const y = 0.15 + j * 0.47
      for (const x of [-0.37, 0, 0.37])
        for (const z of [-0.23, 0.23]) {
          if (j && x === 0.37) continue
          b.lathe([[0.155, 0], [0.175, 0.05], [0.175, 0.37], [0.15, 0.42], [0.001, 0.42]], x, y, z, {c: j ? TEAL : BLUE, n: 8})
          b.cyl(0.182, 0.035, x, y + 0.21, z, {c: PALE, n: 8, open: true})
        }
      chamferBox(b, 1.16, 0.03, 0.94, 0, y + 0.443, 0, CARD2, {r: 0.008})
    }
    for (const x of [-0.555, 0.555]) for (const z of [-0.425, 0.425]) chamferBox(b, 0.05, 0.95, 0.05, x, 0.625, z, PALE, {r: 0.01})
    for (const y of [0.4, 0.9])
      run(b, [[-0.575, y, -0.45], [0.575, y, -0.45], [0.575, y, 0.45], [-0.575, y, 0.45], [-0.575, y, -0.45]], 0.016, YELLOW, 4)
  },
  pallet_c: b => {
    pallet(b)
    // stepped mixed load: cartons low at one side, sacks on top
    carton(b, 0.6, 0.42, 0.92, -0.27, 0.15, 0)
    carton(b, 0.52, 0.3, 0.45, 0.31, 0.15, -0.23, {c: CARD2})
    carton(b, 0.52, 0.3, 0.45, 0.31, 0.15, 0.23)
    carton(b, 0.5, 0.34, 0.44, 0.3, 0.45, 0.2, {ry: 0.04, c: CARD2})
    carton(b, 0.54, 0.32, 0.5, -0.28, 0.57, 0.06, {ry: -0.05, c: CARD2})
    for (const [x, y, z, r] of [[-0.3, 0.99, 0.02, 0.15], [0.0, 0.52, -0.22, 1.5]]) {
      b.at(x, y, z, r, () => {
        chamferBox(b, 0.46, 0.17, 0.32, 0, 0, 0, PALE, {r: 0.07})
        face(b, 0.14, 0.08, 0, 0, -0.162, TEAL)
      })
    }
    // two ratchet straps over the top of the load
    for (const x of [-0.34, 0.34]) {
      const h = x < 0 ? 1.085 : 0.8
      run(b, [[x, 0.14, -0.49], [x, 0.58, -0.475], [x, h, -0.24], [x, h, 0.27], [x, 0.58, 0.475], [x, 0.14, 0.49]], 0.018, BLUE, 4)
      chamferBox(b, 0.08, 0.1, 0.035, x, 0.36, -0.49, YELLOW, {r: 0.01})
    }
  },
  pallettruck: b => {
    // forks run south from the pump head
    for (const x of [-0.22, 0.22]) {
      chamferBox(b, 0.17, 0.065, 1.15, x, 0.11, -0.2, ORANGE, {r: 0.022})
      chamferBox(b, 0.15, 0.035, 0.12, x, 0.09, -0.81, ORANGE2, {r: 0.012})
      b.cyl(0.04, 0.12, x, 0.04, -0.66, {c: DARK, rz: PI / 2, n: 8})
    }
    chamferBox(b, 0.62, 0.22, 0.12, 0, 0.2, 0.42, ORANGE, {r: 0.035})
    chamferBox(b, 0.62, 0.05, 0.14, 0, 0.33, 0.42, DARK, {r: 0.015})
    b.cyl(0.085, 0.32, 0, 0.42, 0.53, {c: ORANGE, n: 10})
    b.cyl(0.045, 0.14, 0, 0.64, 0.53, {c: STEEL, n: 8})
    for (const x of [-0.075, 0.075]) b.cyl(0.095, 0.05, x, 0.095, 0.56, {c: DARK, rz: PI / 2, n: 10})
    b.cyl(0.045, 0.22, 0, 0.095, 0.56, {c: STEEL2, rz: PI / 2, n: 8})
    chamferBox(b, 0.1, 0.14, 0.08, 0, 0.2, 0.54, STEEL2, {r: 0.02})
    rod(b, [0, 0.68, 0.53], [0, 1.16, 0.73], 0.028, SLATE, 8)
    run(
      b,
      [[0, 1.14, 0.72], [-0.19, 1.17, 0.73], [-0.19, 1.33, 0.8], [0.19, 1.33, 0.8], [0.19, 1.17, 0.73], [0, 1.14, 0.72]],
      0.024,
      DARK,
      6,
    )
    rod(b, [-0.07, 1.22, 0.755], [0.07, 1.22, 0.755], 0.014, YELLOW, 5)
  },
  cartonstack: b => {
    carton(b, 0.6, 0.4, 0.46, -0.2, 0, 0, {ry: 0.04})
    carton(b, 0.48, 0.34, 0.44, 0.36, 0, 0.03, {ry: -0.08, c: CARD2})
    carton(b, 0.5, 0.34, 0.42, -0.18, 0.4, 0.01, {ry: -0.1, c: CARD2})
    carton(b, 0.36, 0.28, 0.36, 0.33, 0.34, 0, {ry: 0.16})
    carton(b, 0.32, 0.24, 0.3, -0.14, 0.74, 0.02, {ry: 0.22})
    carton(b, 0.28, 0.18, 0.26, 0.5, 0, -0.36, {ry: -0.4})
  },
  bale: b => {
    for (const x of [-0.34, 0.34]) chamferBox(b, 0.14, 0.08, 0.72, x, 0.04, 0, WOOD2, {r: 0.012})
    // squashed layers, each a little out of line
    for (let i = 0; i < 6; i++)
      chamferBox(
        b,
        1.02 + [0.0, 0.04, -0.02, 0.03, -0.01, 0.01][i],
        0.118,
        0.74 + [0.02, -0.01, 0.03, 0, 0.02, -0.02][i],
        [0, 0.015, -0.012, 0.01, -0.008, 0.005][i],
        0.14 + i * 0.117,
        0,
        i % 2 ? CARD2 : CARD,
        {r: 0.03},
      )
    for (const x of [-0.28, 0, 0.28])
      run(b, [[x, 0.09, -0.385], [x, 0.79, -0.385], [x, 0.79, 0.385], [x, 0.09, 0.385]], 0.011, DARK, 4)
    for (const [x, y] of [[-0.4, 0.3], [0.16, 0.55], [0.38, 0.24]])
      face(b, 0.14, 0.022, x, y, -0.392, TAPE)
  },
  baler: b => {
    chamferBox(b, 1.36, 0.12, 0.9, 0, 0.06, 0, SLATE2, {r: 0.03})
    for (const x of [-0.6, 0.6]) {
      chamferBox(b, 0.16, 2.0, 0.8, x, 1.1, 0.02, BLUE, {r: 0.035})
      for (const y of [0.35, 0.9, 1.55]) face(b, 0.11, 0.035, x, y, -0.384, PALE)
    }
    chamferBox(b, 1.06, 0.86, 0.06, 0, 1.14 - 0.57, 0.38, BLUE, {r: 0.015})
    chamferBox(b, 1.06, 0.72, 0.06, 0, 1.36, 0.38, SLATE2, {r: 0.015})
    // lower door with slots over the bale, open mouth above
    chamferBox(b, 1.04, 0.82, 0.09, 0, 0.55, -0.34, ORANGE, {r: 0.03})
    for (const x of [-0.3, 0, 0.3]) face(b, 0.09, 0.52, x, 0.55, -0.387, DARK)
    for (const x of [-0.3, 0, 0.3]) face(b, 0.07, 0.14, x, 0.55, -0.39, CARD2)
    chamferBox(b, 1.08, 0.09, 0.14, 0, 1.01, -0.33, YELLOW, {r: 0.025})
    for (let i = 0; i < 5; i++)
      quad(
        b,
        [-0.45 + i * 0.2, 0.97, -0.402],
        [-0.37 + i * 0.2, 0.97, -0.402],
        [-0.31 + i * 0.2, 1.05, -0.402],
        [-0.39 + i * 0.2, 1.05, -0.402],
        DARK,
      )
    chamferBox(b, 0.7, 0.05, 0.5, 0, 1.18, 0.0, STEEL2, {r: 0.012})
    carton(b, 0.34, 0.16, 0.3, -0.12, 1.2, -0.04, {ry: 0.3})
    chamferBox(b, 0.5, 0.02, 0.34, 0.16, 1.23, 0.08, CARD2, {rz: 0.14, r: 0.006})
    chamferBox(b, 1.0, 0.1, 0.62, 0, 1.64, 0.04, STEEL, {r: 0.025})
    b.cyl(0.075, 0.34, 0, 1.86, 0.04, {c: STEEL2, n: 10})
    chamferBox(b, 1.42, 0.2, 0.88, 0, 2.14, 0.02, BLUE, {r: 0.05})
    b.cyl(0.14, 0.2, 0, 2.33, 0.04, {c: ORANGE, n: 10})
    b.cyl(0.09, 0.05, 0, 2.45, 0.04, {c: DARK, n: 8})
    run(b, [[0.14, 2.34, 0.04], [0.44, 2.4, 0.04], [0.5, 2.22, 0.1]], 0.022, DARK, 5)
    chamferBox(b, 0.22, 0.38, 0.14, 0.6, 1.35, -0.42, YELLOW, {r: 0.03})
    disc(b, 0.045, 0.04, 0.6, 1.43, -0.5, RED, {n: 8})
    b.ball(0.025, 0.56, 1.28, -0.49, {c: '#7dff9a', glow: true, gem: true})
    b.ball(0.025, 0.64, 1.28, -0.49, {c: '#ffd24a', glow: true, gem: true})
    run(b, [[-0.52, 1.05, -0.4], [-0.52, 1.55, -0.4], [0.42, 1.55, -0.4], [0.45, 1.3, -0.4]], 0.02, STEEL, 5)
  },
  mopset: b => {
    for (const x of [-0.2, 0.2]) for (const z of [-0.14, 0.14]) wheel(b, x, z, 0.035, 0.03)
    tub(b, 0, 0.075, 0, 0.4, 0.3, 0.5, 0.36, 0.28, YELLOW, SLATE, mix(YELLOW, WHITE, 0.3), 0.025)
    b.tri([-0.21, 0.29, -0.14], [0.21, 0.29, -0.14], [0.21, 0.29, 0.14], [-0.21, 0.29, -0.14], [0.21, 0.29, 0.14], [-0.21, 0.29, 0.14], {
      c: '#6fc6d8',
    })
    // wringer on one end
    chamferBox(b, 0.22, 0.17, 0.3, 0.14, 0.42, 0, SLATE, {r: 0.03})
    for (let i = 0; i < 3; i++) face(b, 0.14, 0.018, 0.14, 0.38 + i * 0.045, -0.152, DARK)
    run(b, [[0.22, 0.48, 0.1], [0.34, 0.74, 0.1]], 0.016, STEEL, 5)
    rod(b, [0.34, 0.74, 0.05], [0.34, 0.74, 0.15], 0.024, DARK, 6)
    const mop = (x0, x1, z, c) => {
      rod(b, [x0, 0.2, z], [x1, 1.45, z + 0.06], 0.017, WOOD, 6)
      rod(b, [x1 * 0.99, 1.38, z + 0.057], [x1, 1.47, z + 0.062], 0.024, c, 6)
      for (let i = 0; i < 5; i++) rod(b, [x0, 0.36, z], [x0 - 0.07 + i * 0.035, 0.2, z + (i % 2 ? 0.05 : -0.05)], 0.022, PALE, 4)
      b.cyl(0.04, 0.07, x0 + (x1 - x0) * 0.13, 0.36, z, {c, n: 8})
    }
    mop(-0.1, -0.27, -0.02, TEAL)
    mop(0.0, -0.06, 0.08, PINK)
  },
  wetsign: b => {
    const h = 0.66,
      d = 0.2
    for (const s of [1, -1])
      b.at(0, 0, 0, s > 0 ? 0 : PI, () => {
        // one leaf: two legs and a panel, leaning in to the hinge
        const P = (x, t, o = 0) => [x, h * t, -d * (1 - t) - o]
        const lf = (a, c2, d2, e, col, o = 0) => quad(b, P(a[0], a[1], o), P(c2[0], c2[1], o), P(d2[0], d2[1], o), P(e[0], e[1], o), col)
        lf([-0.17, 0.2], [0.17, 0.2], [0.13, 0.93], [-0.13, 0.93], YELLOW)
        lf([-0.13, 0.93], [0.13, 0.93], [0.17, 0.2], [-0.17, 0.2], mix(YELLOW, DARK, 0.35), -0.012)
        for (const x of [-1, 1]) {
          rod(b, P(x * 0.2, 0), P(x * 0.13, 0.97), 0.024, YELLOW, 5)
          chamferBox(b, 0.07, 0.025, 0.07, x * 0.198, 0.013, -d + 0.008, DARK, {r: 0.008})
        }
        // warning triangle with a slipping wave
        b.tri(P(-0.11, 0.45, 0.004), P(0.11, 0.45, 0.004), P(0, 0.82, 0.004), {c: DARK})
        for (let i = 0; i < 3; i++) {
          const x = -0.055 + i * 0.037,
            u = i % 2 ? 0.035 : 0
          lf([x, 0.51 + u], [x + 0.037, 0.545 - u], [x + 0.037, 0.575 - u], [x, 0.54 + u], YELLOW, 0.008)
        }
        lf([-0.11, 0.29], [0.11, 0.29], [0.11, 0.35], [-0.11, 0.35], DARK, 0.004)
      })
    rod(b, [-0.13, h * 0.965, 0], [0.13, h * 0.965, 0], 0.022, DARK, 6)
  },
  cleancart: b => {
    for (const x of [-0.34, 0.34]) for (const z of [-0.22, 0.22]) caster(b, x, z, 0.06, 0.15)
    for (const y of [0.17, 0.55, 0.93]) chamferBox(b, 0.6, 0.045, 0.54, -0.1, y, 0, SLATE, {r: 0.014})
    for (const x of [-0.38, 0.18]) for (const z of [-0.25, 0.25]) box(b, 0.035, 0.82, 0.035, x, 0.56, z, STEEL)
    chamferBox(b, 0.22, 0.06, 0.56, 0.36, 0.17, 0, SLATE, {r: 0.014})
    // refuse sack in a hoop on one side
    b.lathe([[0.001, 0.2], [0.12, 0.22], [0.17, 0.45], [0.15, 0.75], [0.19, 0.9]], 0.39, 0, 0, {c: [NAVY, BLUE], n: 8})
    b.ring(0.19, 0.018, 0.39, 0.9, 0, {c: ORANGE, rx: PI / 2, m: 4, n: 12})
    rod(b, [0.18, 0.9, 0], [0.21, 0.9, 0], 0.018, STEEL, 4)
    for (const [x, c, h] of [[-0.3, TEAL, 0.22], [-0.17, PINK, 0.18], [-0.05, AMBER, 0.25]]) {
      b.lathe([[0.045, 0], [0.05, h * 0.7], [0.018, h * 0.88], [0.018, h]], x, 0.955, -0.1, {c, n: 7})
      chamferBox(b, 0.075, 0.035, 0.035, x + 0.02, 0.955 + h + 0.01, -0.1, DARK, {r: 0.008})
    }
    tub(b, -0.1, 0.955, 0.12, 0.42, 0.18, 0.46, 0.22, 0.1, ORANGE, ORANGE2, PALE, 0.015)
    for (const [x, y, c] of [[-0.22, 0.575, TAPE], [0.02, 0.575, PALE]]) {
      chamferBox(b, 0.2, 0.1, 0.36, x, y + 0.05, 0, c, {r: 0.03})
      chamferBox(b, 0.18, 0.07, 0.34, x, y + 0.135, 0, c, {r: 0.028})
    }
    chamferBox(b, 0.26, 0.26, 0.36, -0.2, 0.32, 0, YELLOW, {r: 0.04})
    chamferBox(b, 0.2, 0.2, 0.3, 0.07, 0.29, 0, TEAL, {r: 0.04})
    run(b, [[-0.38, 0.93, -0.25], [-0.48, 1.02, -0.25], [-0.48, 1.02, 0.25], [-0.38, 0.93, 0.25]], 0.022, ORANGE, 6)
    rod(b, [0.16, 0.2, 0.29], [0.1, 1.5, 0.3], 0.015, WOOD, 5)
    chamferBox(b, 0.2, 0.1, 0.05, 0.165, 0.2, 0.3, PALE, {r: 0.025})
    chamferBox(b, 0.05, 0.05, 0.07, 0.12, 0.93, 0.28, DARK)
  },
  stepladder: b => {
    const top = 1.0,
      zf = -0.34,
      zb = 0.34
    for (const s of [-1, 1]) {
      rod(b, [s * 0.27, 0.02, zf], [s * 0.19, top, -0.06], 0.028, ORANGE, 6)
      rod(b, [s * 0.27, 0.02, zb], [s * 0.19, top, 0.06], 0.022, STEEL, 6)
      chamferBox(b, 0.085, 0.045, 0.1, s * 0.27, 0.022, zf, DARK, {r: 0.012})
      chamferBox(b, 0.075, 0.04, 0.09, s * 0.27, 0.02, zb, DARK, {r: 0.012})
      run(b, [[s * 0.19, top, -0.06], [s * 0.17, 1.42, 0.02], [s * 0.17, 1.42, 0.07]], 0.022, ORANGE, 6)
      rod(b, [s * 0.232, 0.5, -0.205], [s * 0.232, 0.5, 0.205], 0.011, STEEL2, 4)
    }
    for (let i = 1; i < 4; i++) {
      const t = i * 0.25,
        y = 0.02 + (top - 0.02) * t,
        w = 0.54 - 0.16 * t,
        z = zf + (-0.06 - zf) * t
      chamferBox(b, w - 0.01, 0.038, 0.15, 0, y, z, STEEL, {r: 0.01})
      face(b, w - 0.09, 0.018, 0, y, z - 0.077, DARK)
    }
    chamferBox(b, 0.46, 0.055, 0.24, 0, top + 0.02, 0, SLATE, {r: 0.018})
    rod(b, [-0.17, 1.42, 0.07], [0.17, 1.42, 0.07], 0.03, DARK, 6)
    for (const y of [0.35, 0.7]) {
      const k = y / top
      rod(b, [-0.27 + 0.08 * k, y, zb - 0.28 * k], [0.27 - 0.08 * k, y, zb - 0.28 * k], 0.015, STEEL, 4)
    }
  },
  scanner: b => {
    chamferBox(b, 0.46, 0.05, 0.36, 0, 0.025, 0, BASE, {r: 0.015})
    b.lathe([[0.07, 0.04], [0.045, 0.12], [0.04, 0.9], [0.08, 0.98]], 0, 0, 0, {c: SLATE, n: 8})
    chamferBox(b, 0.62, 0.05, 0.3, 0, 1.0, 0, SLATE2, {r: 0.016})
    // two cradles, a handheld seated in each
    for (const x of [-0.15, 0.15]) {
      chamferBox(b, 0.17, 0.09, 0.18, x, 1.065, 0.01, DARK, {r: 0.03})
      b.ball(0.017, x, 1.065, -0.087, {c: x < 0 ? '#7dff9a' : '#ffd24a', glow: true, gem: true})
      b.at(x, 0, 0, 0, () => {
        chamferBox(b, 0.065, 0.15, 0.045, 0, 1.16, 0.03, NAVY, {rx: -0.22, r: 0.014})
        chamferBox(b, 0.135, 0.19, 0.06, 0, 1.31, 0, ORANGE, {rx: -0.22, r: 0.028})
        chamferBox(b, 0.1, 0.11, 0.012, 0, 1.318, -0.034, '#8fe9ff', {rx: -0.22, r: 0.003})
        chamferBox(b, 0.11, 0.055, 0.075, 0, 1.425, 0.026, DARK, {rx: -0.22, r: 0.018})
        face(b, 0.07, 0.018, 0, 1.235, -0.022, DARK)
      })
    }
    run(b, [[0.2, 1.0, 0.14], [0.24, 0.7, 0.14], [0.05, 0.3, 0.05]], 0.01, DARK, 4)
  },
  radiorack: b => {
    chamferBox(b, 0.8, 0.06, 0.38, 0, 0.03, 0, BASE, {r: 0.018})
    for (const x of [-0.36, 0.36]) chamferBox(b, 0.06, 1.5, 0.08, x, 0.8, 0.08, BLUE, {r: 0.018})
    chamferBox(b, 0.78, 0.95, 0.04, 0, 1.04, 0.1, SLATE, {r: 0.012})
    chamferBox(b, 0.84, 0.09, 0.2, 0, 1.58, 0.06, ORANGE, {r: 0.03})
    for (let j = 0; j < 3; j++) {
      const y = 0.66 + j * 0.29
      chamferBox(b, 0.72, 0.07, 0.15, 0, y, 0, SLATE2, {r: 0.018})
      for (let i = 0; i < 4; i++) {
        const x = -0.255 + i * 0.17,
          gone = (j === 1 && i === 2) || (j === 0 && i === 3)
        b.ball(0.014, x, y, -0.078, {c: gone ? '#ff6a5c' : '#7dff9a', glow: true, gem: true})
        if (gone) {
          face(b, 0.09, 0.02, x, y + 0.036, -0.02, DARK)
          continue
        }
        chamferBox(b, 0.09, 0.15, 0.06, x, y + 0.11, -0.01, DARK, {r: 0.014})
        rod(b, [x - 0.025, y + 0.18, -0.01], [x - 0.025, y + 0.25, -0.01], 0.01, DARK, 4)
        face(b, 0.055, 0.035, x, y + 0.14, -0.042, j === 2 ? TEAL : PALE)
      }
    }
    rear(b, 0.64, 0.8, 0, 1.04, 0.123, SLATE2)
    for (const x of [-0.18, 0.18]) box(b, 0.05, 0.86, 0.02, x, 1.04, 0.128, DARK)
    chamferBox(b, 0.6, 0.3, 0.2, 0, 0.3, 0.06, BLUE, {r: 0.03})
    for (let i = 0; i < 3; i++) face(b, 0.34, 0.022, 0, 0.24 + i * 0.06, -0.042, DARK)
  },
  noticeboard: b => {
    for (const x of [-0.62, 0.62]) {
      chamferBox(b, 0.1, 0.06, 0.5, x, 0.03, 0, BASE, {r: 0.018})
      chamferBox(b, 0.07, 1.75, 0.07, x, 0.92, 0, BLUE, {r: 0.018})
    }
    chamferBox(b, 1.34, 1.0, 0.07, 0, 1.27, 0, ORANGE, {r: 0.022})
    face(b, 1.24, 0.9, 0, 1.27, -0.037, '#3d4f63')
    rear(b, 1.22, 0.88, 0, 1.27, 0.037, SLATE)
    for (const y of [0.98, 1.56]) box(b, 1.2, 0.05, 0.025, 0, y, 0.045, BLUE)
    chamferBox(b, 1.4, 0.09, 0.16, 0, 1.82, -0.02, BLUE, {r: 0.028})
    const sheet = (x, y, w, h, c, a, pin) => {
      const P = (u, v) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a), -0.042]
      quad(b, P(-w / 2, -h / 2), P(w / 2, -h / 2), P(w / 2, h / 2), P(-w / 2, h / 2), c)
      for (let i = 0; i < 3; i++) {
        const v = h * 0.18 - i * h * 0.2,
          u = w * 0.34
        const Q = (u2, v2) => {
          const p = P(u2, v2)
          p[2] = -0.044
          return p
        }
        quad(b, Q(-u, v), Q(u - (i % 2) * w * 0.2, v), Q(u - (i % 2) * w * 0.2, v + 0.014), Q(-u, v + 0.014), '#6c6a78')
      }
      b.ball(0.022, ...[P(0, h / 2 - 0.03)[0], P(0, h / 2 - 0.03)[1], -0.05], {c: pin, gem: true})
    }
    sheet(-0.4, 1.47, 0.32, 0.4, WHITE, 0.04, RED)
    sheet(-0.02, 1.5, 0.3, 0.3, TAPE, -0.06, TEAL2)
    sheet(0.38, 1.4, 0.34, 0.44, WHITE, 0.03, RED)
    sheet(-0.3, 1.04, 0.36, 0.28, '#bfe6dc', -0.03, AMBER)
    sheet(0.08, 1.1, 0.24, 0.32, '#ffc7cd', 0.08, TEAL2)
    // rota grid
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) face(b, 0.06, 0.05, 0.28 + i * 0.078, 0.9 + j * 0.068, -0.042, [TEAL, AMBER, PALE, PINK][(i + j * 3) % 4])
    rod(b, [-0.62, 0.35, 0], [0.62, 0.35, 0], 0.022, STEEL2, 5)
  },
  packbench: b => {
    for (const x of [-1.14, 0, 1.14]) for (const z of [-0.34, 0.34]) box(b, 0.07, 0.86, 0.07, x, 0.43, z, BLUE)
    for (const x of [-1.14, 1.14]) {
      chamferBox(b, 0.12, 0.03, 0.82, x, 0.015, 0, DARK, {r: 0.008})
      rod(b, [x, 0.2, -0.34], [x, 0.2, 0.34], 0.02, BLUE, 5)
    }
    chamferBox(b, 2.4, 0.07, 0.84, 0, 0.89, 0, WOOD, {r: 0.02})
    chamferBox(b, 2.3, 0.08, 0.04, 0, 0.82, -0.37, ORANGE, {r: 0.012})
    chamferBox(b, 2.3, 0.03, 0.66, 0, 0.32, 0.02, SLATE, {r: 0.01})
    for (const [x, c] of [[-0.8, CARD], [-0.35, CARD2], [0.12, CARD]]) {
      chamferBox(b, 0.4, 0.22, 0.56, x, 0.45, 0, c, {r: 0.012})
      face(b, 0.18, 0.06, x, 0.45, -0.285, WHITE)
    }
    // back uprights, shelf and cushioning roll
    for (const x of [-1.16, 1.16]) chamferBox(b, 0.06, 0.8, 0.06, x, 1.3, 0.37, BLUE, {r: 0.015})
    chamferBox(b, 2.38, 0.04, 0.24, 0, 1.62, 0.3, SLATE, {r: 0.012})
    for (const [x, w] of [[-0.85, 0.36], [-0.45, 0.28], [0.9, 0.34]])
      chamferBox(b, w, 0.07, 0.2, x, 1.675, 0.3, CARD2, {r: 0.008})
    rod(b, [-1.16, 1.38, 0.34], [-0.34, 1.38, 0.34], 0.016, STEEL, 5)
    b.cyl(0.14, 0.66, -0.75, 1.38, 0.34, {c: '#d8eef2', rz: PI / 2, n: 12})
    b.cyl(0.045, 0.7, -0.75, 1.38, 0.34, {c: CARD2, rz: PI / 2, n: 8})
    quad(b, [-1.06, 1.3, 0.23], [-0.44, 1.3, 0.23], [-0.44, 0.935, 0.02], [-1.06, 0.935, 0.02], '#eaf8fb')
    quad(b, [-1.06, 0.935, 0.02], [-0.44, 0.935, 0.02], [-0.44, 1.3, 0.23], [-1.06, 1.3, 0.23], '#eaf8fb')
    // carton being packed
    tub(b, -0.28, 0.925, -0.08, 0.42, 0.34, 0.42, 0.34, 0.22, CARD, CARD2, TAPE, 0.012)
    quad(b, [-0.49, 1.145, -0.25], [-0.07, 1.145, -0.25], [-0.07, 1.1, -0.37], [-0.49, 1.1, -0.37], CARD2)
    quad(b, [-0.49, 1.1, -0.37], [-0.07, 1.1, -0.37], [-0.07, 1.145, -0.25], [-0.49, 1.145, -0.25], CARD)
    // tape dispenser
    chamferBox(b, 0.24, 0.05, 0.1, 0.16, 0.95, -0.2, DARK, {r: 0.014})
    b.cyl(0.075, 0.055, 0.14, 1.05, -0.2, {c: TAPE, rx: PI / 2, n: 12})
    b.cyl(0.03, 0.065, 0.14, 1.05, -0.2, {c: ORANGE, rx: PI / 2, n: 8})
    chamferBox(b, 0.04, 0.1, 0.07, 0.27, 1.0, -0.2, ORANGE, {r: 0.012})
    // label printer with a label coming out
    chamferBox(b, 0.28, 0.2, 0.3, 0.54, 1.025, 0.08, SLATE, {r: 0.045})
    face(b, 0.2, 0.025, 0.54, 1.04, -0.072, DARK)
    quad(b, [0.47, 1.035, -0.073], [0.61, 1.035, -0.073], [0.61, 0.94, -0.13], [0.47, 0.94, -0.13], WHITE)
    b.ball(0.016, 0.63, 1.1, -0.07, {c: '#7dff9a', glow: true, gem: true})
    // screen on an arm
    chamferBox(b, 0.18, 0.025, 0.16, 0.95, 0.937, 0.14, DARK, {r: 0.008})
    rod(b, [0.95, 0.94, 0.18], [0.95, 1.2, 0.2], 0.024, STEEL2, 6)
    chamferBox(b, 0.46, 0.32, 0.05, 0.95, 1.32, 0.16, DARK, {r: 0.015})
    face(b, 0.41, 0.27, 0.95, 1.32, 0.132, '#24566a')
    for (let i = 0; i < 3; i++) {
      face(b, 0.22, 0.028, 0.9, 1.39 - i * 0.07, 0.129, '#8fe9ff', {glow: true})
      face(b, 0.035, 0.028, 1.08, 1.39 - i * 0.07, 0.129, i < 2 ? '#7dff9a' : '#ffd24a', {glow: true})
    }
    chamferBox(b, 0.3, 0.02, 0.12, 0.9, 0.935, -0.22, SLATE2, {r: 0.006})
  },
  stagerack: b => {
    for (const x of [-0.98, 0, 0.98])
      for (const z of [-0.27, 0.27]) {
        box(b, 0.05, 1.84, 0.05, x, 0.96, z, BLUE)
        chamferBox(b, 0.09, 0.04, 0.09, x, 0.02, z, DARK, {r: 0.01})
      }
    for (const x of [-0.98, 0.98]) for (const y of [0.6, 1.3]) rod(b, [x, y, -0.27], [x, y, 0.27], 0.016, BLUE, 4)
    // room (amber), chilled (teal), frozen (pale violet): bottom to top, band on each shelf lip
    const Z = [[0.2, AMBER], [0.78, TEAL], [1.36, '#cdd6ff']]
    Z.forEach(([y, c], j) => {
      chamferBox(b, 2.02, 0.04, 0.6, 0, y, 0, SLATE, {r: 0.012})
      chamferBox(b, 2.02, 0.085, 0.035, 0, y - 0.005, -0.315, c, {r: 0.01})
      // one, two or three notches, so the band reads without colour
      for (let i = 0; i <= j; i++) face(b, 0.03, 0.05, -0.9 + i * 0.06, y - 0.005, -0.335, DARK)
      const xs = [-0.74, -0.4, 0.24, 0.6]
      xs.forEach((x, i) => {
        if ((i + j) % 5 === 3) return
        const h = [0.3, 0.26, 0.34, 0.28][(i + j) % 4],
          w = 0.26,
          p = j === 0 ? CARD : j === 1 ? PALE : '#dfe4f2'
        chamferBox(b, w, h, 0.22, x, y + 0.02 + h / 2, 0, p, {top: [0.86, 0.45], r: 0.025})
        face(b, 0.09, 0.07, x, y + 0.02 + h * 0.42, -0.114, c)
        run(
          b,
          [[x - 0.06, y + h, 0], [x - 0.035, y + h + 0.07, 0], [x + 0.035, y + h + 0.07, 0], [x + 0.06, y + h, 0]],
          0.009,
          j === 0 ? CARD2 : STEEL2,
          3,
        )
      })
    })
    chamferBox(b, 2.08, 0.05, 0.62, 0, 1.88, 0, ORANGE, {r: 0.016})
  },
  ticket: b => {
    b.lathe([[0.22, 0], [0.23, 0.05], [0.09, 0.1], [0.06, 0.18]], 0, 0, 0, {c: BASE, n: 10})
    b.lathe([[0.048, 0.16], [0.042, 0.98]], 0, 0, 0, {c: STEEL, n: 8})
    b.cyl(0.065, 0.05, 0, 0.6, 0, {c: ORANGE, n: 8})
    chamferBox(b, 0.3, 0.36, 0.22, 0, 1.14, 0, ORANGE, {r: 0.07, top: [0.9, 0.85]})
    chamferBox(b, 0.22, 0.2, 0.02, 0, 1.19, -0.108, SLATE2, {r: 0.006})
    disc(b, 0.05, 0.03, 0, 1.215, -0.125, PALE, {n: 10})
    disc(b, 0.035, 0.04, 0, 1.215, -0.13, '#ffd24a', {n: 10, glow: true})
    face(b, 0.14, 0.022, 0, 1.06, -0.115, DARK)
    quad(b, [-0.05, 1.058, -0.116], [0.05, 1.058, -0.116], [0.05, 0.955, -0.15], [-0.05, 0.955, -0.15], WHITE)
    quad(b, [-0.05, 0.955, -0.15], [0.05, 0.955, -0.15], [0.05, 1.058, -0.116], [-0.05, 1.058, -0.116], WHITE)
    rod(b, [0, 1.3, 0.02], [0, 1.46, 0.02], 0.018, STEEL2, 6)
    chamferBox(b, 0.32, 0.18, 0.07, 0, 1.54, 0.02, NAVY, {r: 0.025})
    face(b, 0.26, 0.12, 0, 1.54, -0.017, DARK)
    for (const x of [-0.06, 0.06]) {
      fan(b, [[-0.035, -0.04], [0.035, -0.04], [0.035, 0.04], [-0.035, 0.04]], x, 1.54, -0.02, '#3a3050')
      for (const y of [-0.035, 0, 0.035]) face(b, 0.05, 0.012, x, 1.54 + y, -0.022, '#ffd24a', {glow: true})
    }
  },
}

// wrapped film shell and its top edge
function wrap(b, w, d, y0, h) {
  b.box(w, h, d, 0, y0 + h / 2, 0, {c: '#cfeaff', glass: true})
  rimRect(b, w, d, 0, y0 + h, 0, 0.009, '#dff3ff', 3)
  for (const s of [-1, 1])
    b.tri(
      [s * w * 0.42, y0 + h * 0.1, -d / 2 - 0.003],
      [s * w * 0.34, y0 + h * 0.1, -d / 2 - 0.003],
      [s * w * 0.2, y0 + h * 0.92, -d / 2 - 0.003],
      {c: WHITE, glass: true},
    )
}

function pallet(b) {
  for (const x of [-0.53, 0, 0.53]) for (const z of [-0.43, 0, 0.43]) chamferBox(b, 0.13, 0.075, 0.12, x, 0.062, z, WOOD2, {r: 0.01})
  for (const z of [-0.43, 0, 0.43]) chamferBox(b, 1.2, 0.025, 0.12, 0, 0.0125, z, WOOD, {r: 0.006})
  for (const x of [-0.53, 0, 0.53]) box(b, 0.13, 0.022, 1.0, x, 0.11, 0, WOOD2)
  for (const z of [-0.44, -0.22, 0, 0.22, 0.44]) chamferBox(b, 1.2, 0.028, 0.13, 0, 0.135, z, WOOD, {r: 0.007})
}
