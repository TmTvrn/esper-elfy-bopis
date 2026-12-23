// The timber arch and crescent sign of the central alcove, the east screen and the tea-jar shelves.
import {cos, sin} from '../../core/scene-context.mjs'
import {BARK, TAU, Y, WOOD, AMBER} from '../campus-kit.mjs'
import {randomAt} from '../../core/random.mjs'

export function buildAlcoveArchAndShelves({block, quad, sign, o, halo, box, rect, spray, tree, planter, put, stem}) {
  {
    const ax = -59.45,
      az = 6.32
    for (let k = 0; k < 13; k++) {
      const t = k / 12,
        ang = Math.PI * t,
        sx = ax + 2.05 * cos(ang),
        sy = 2.55 + 1.05 * sin(ang)
      block(sx, sy + 0.24, az, 0.13, 0.46, 0.14, ['#b86c41', '#d68a52', '#eb9f62'][k % 3])
    }
    for (let j = 0; j < 16; j++) {
      const a0 = (Math.PI * j) / 16,
        a1 = (Math.PI * (j + 1)) / 16
      const p = (r, a, z) => [ax + r * 2.02 * cos(a), 2.68 + r * 1.16 * sin(a), z]
      quad(
        p(1.03, a0, az + 0.09),
        p(1.03, a1, az + 0.09),
        p(0.97, a1, az + 0.09),
        p(0.97, a0, az + 0.09),
        '#e89852',
        '#ffd484',
        '#ffbf6e',
        '#cf7b44',
      )
    }
    for (const dx of [-0.79, 0.79]) block(ax + dx, 4.51, 6.4, 0.024, 1.03, 0.024, BARK)
    // Sculpted trefoil-crested brass-and-indigo HUSH crescent plaque
    for (const [z, s, c, rim] of [[6.39, 1.03, '#f2aa55', '#ffe492'], [6.46, 0.95, '#211b40', '#2f2558']]) {
      const edge = (k, side) => {
        const th = (k * TAU) / 32,
          crest = side ? 0.56 + 0.18 * Math.pow(Math.max(0, sin(th)), 4) : -0.54
        return [ax + 1.54 * s * cos(th), 3.99 + s * (0.11 + crest * sin(th)), z]
      }
      for (let k = 0; k < 16; k++) quad(edge(k, true), edge(k + 1, true), edge(k + 1, false), edge(k, false), c, rim, c, rim)
    }
    sign('HUSH', ax, Y + 3.95, 6.51, 1.89, 0.5, '#211b40', Math.PI, '#ffe4a3')
    // Glowing sleeping 3-lobed seed curled in a golden leaf above HUSH
    for (let i = -1; i <= 1; i++)
      o(ax + i * 0.195, 4.36 + 0.05 * (1 - Math.abs(i)), 6.53, 0.095, 0.16, 0.045, i ? '#ffb366' : '#ffebb0', 0, 0, -i * 0.88, true)
    for (let k = 0; k < 6; k++) {
      const u0 = -0.38 + k * 0.15,
        u1 = u0 + 0.15
      quad(
        [ax + u0, 4.24 + 0.04 * u0 * u0, 6.52],
        [ax + u1, 4.24 + 0.04 * u1 * u1, 6.52],
        [ax + u1, 4.19 + 0.04 * u1 * u1, 6.52],
        [ax + u0, 4.19 + 0.04 * u0 * u0, 6.52],
        '#f4b054',
        '#ffe28a',
        '#e08f45',
        '#c9733b',
      )
    }
    halo(ax, 4.35, 6.58, 0.58, 0.34, '#ffbd66', 0, 0)
  }
  // acoustic baffle wall between the sleepers and the kitchen: timber fins, planters on both sides
  box(-52.62, Y + 2.5, 5.75, 0.1, 5.0, 11.5, '#3f4875')
  for (let i = 0; i < 22; i++) {
    const z = 0.4 + i * 0.5,
      top = 4.2 + 0.8 * randomAt(i * 3)
    box(-52.72 + (i % 2) * 0.14, Y + top / 2, z, 0.26, top, 0.14, WOOD[i % 3])
    box(-52.92 + (i % 2) * 0.1, Y + 0.9, z, 0.22, 1.8, 0.14, i % 2 ? '#567387' : '#414a75')
  }
  for (let i = 0; i < 6; i++) {
    const z0 = 0.4 + i * 1.85
    rect(-53.55, z0, -52.95, z0 + 1.7, Y, 0.45 + 0.3 * (i % 3), WOOD[2])
    spray(-53.25, 0.45 + 0.3 * (i % 3), z0 + 0.85, 0.52, i, i % 2 === 0)
  }
  for (const z of [1.6, 6.4, 10.6]) tree(-53.9, z, 0.9, 1, 3.2, Y, z)
  // north half of the same boundary: thick planting + cozy tea-jar shelf & stacked blanket cubby,
  // leaving the 1.4 m kitchen arch gap (z 12.8..14.2) completely open and walkable.
  for (let i = 0; i < 5; i++) {
    if (i === 1) continue
    planter(-53.3, 11.8 + i * 1.2, -52.8, 12.8 + i * 1.2, 0.4, WOOD[2])
    spray(-53.05, 0.4, 12.3 + i * 1.2, 0.48, i, i % 2 === 1)
  }
  for (let k = 0; k < 4; k++) box(-53.05, Y + 1.1, 11.9 + k * 0.25, 0.12, 2.2, 0.14, WOOD[k % 3])
  for (let k = 0; k < 10; k++) box(-53.05, Y + 1.1, 14.3 + k * 0.25, 0.12, 2.2, 0.14, WOOD[(k + 1) % 3])
  for (const z of [12.85, 14.15]) box(-53.05, Y + 1.05, z, 0.16, 2.1, 0.16, WOOD[0])
  box(-53.05, Y + 2.12, 13.5, 0.2, 0.1, 1.5, WOOD[0])
  box(-53.05, Y + 2.0, 13.5, 0.14, 0.06, 1.3, AMBER, 0, 0, 0, true)
  // Far-left cozy backlit apothecary tea-jar shelf (z 11.75..12.75) & stacked blanket cubby + teapot counter (z 14.25..15.25)
  {
    // Backlit tea-jar shelf at z 11.8..12.7
    block(-53.18, 1.55, 12.25, 0.42, 1.65, 1.02, '#3c3362')
    for (let s = 0; s < 3; s++) {
      const sy = 1.02 + s * 0.48
      block(-53.2, sy, 12.25, 0.44, 0.055, 1.0, WOOD[1])
      block(-53.26, sy + 0.04, 12.25, 0.05, 0.03, 0.92, '#ffd27e', 0, true)
      for (let j = 0; j < 3; j++) {
        const jz = 11.95 + j * 0.3
        put('post', -53.24, Y + sy + 0.13, jz, 0.075, 0.17, 0.075, ['#68c7b8', '#f7b762', '#e88788'][(s + j) % 3], 0, 0, 0, j === 1)
        put('post', -53.24, Y + sy + 0.23, jz, 0.06, 0.04, 0.06, '#d9944c')
      }
    }
    // Stacked folded blanket cubby + warm tea counter with turquoise teapot at z 14.3..15.15
    block(-53.24, 0.48, 14.68, 0.56, 0.96, 0.92, WOOD[1])
    block(-53.26, 0.98, 14.68, 0.62, 0.06, 0.98, '#e6b87d')
    // Sculpted turquoise teapot + tiny teacup on the counter
    o(-53.32, 1.14, 14.55, 0.15, 0.13, 0.15, '#3eb5a8')
    put('post', -53.32, Y + 1.26, 14.55, 0.06, 0.05, 0.06, '#ffd57a')
    put('post', -53.32, Y + 1.06, 14.84, 0.055, 0.08, 0.055, '#f4d59a')
    // Upper blanket cubby with folded coral/lavender/apricot/plum stacks
    block(-53.18, 1.85, 14.78, 0.42, 1.35, 0.88, '#3a2e5c')
    for (let s = 0; s < 3; s++) {
      const sy = 1.32 + s * 0.42
      block(-53.22, sy, 14.78, 0.44, 0.05, 0.86, WOOD[0])
      block(-53.25, sy + 0.04, 14.78, 0.04, 0.025, 0.78, '#ffc878', 0, true)
      for (let f = 0; f < 2; f++)
        o(-53.26, sy + 0.11 + f * 0.11, 14.78, 0.17, 0.062, 0.32, ['#e88a68', '#b383c7', '#f5b776', '#d4687d'][(s + f) % 4])
    }
    // Trailing emerald ivy vines above the far-left cubbies
    for (let v = 0; v < 5; v++)
      stem(
        [
          [-53.2, 2.85, 11.9 + v * 0.72, 0.025],
          [-53.32, 2.45 - 0.18 * (v % 2), 11.95 + v * 0.72, 0.02],
          [-53.35, 2.05 - 0.22 * (v % 3), 11.9 + v * 0.72, 0.012],
        ],
        ['#286d57', '#66ba6e', '#b6e078'],
        4,
      )
  }
}
