// The knit rail on the south face of the court: twenty hanging blister pin cards, each with its own planet.
import {cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle} from '../../../core/lists.mjs'

const PI = Math.PI

export function buildPinWall(kit) {
  const {
    tau,
    cream,
    shine,
    gold,
    bronze,
    plum,
    berry,
    deepPlum,
    rose,
    cyan,
    opal,
    paints,
    tri,
    quad,
    box,
    bead,
    rod,
    fan,
    strip,
    drop,
    star,
    front,
    planet,
    left,
    right,
    m,
    L,
  } = kit
  // Knit rail, south face. The shallow lip at 1.3 m retains the original
  // hanging tab positions. Hooks, cards and pins fit behind the fascia.
  box(m, 0.79, 28.835, L, 1.3, 0.19, berry)
  quad([left, 0.21, 28.736], [right, 0.21, 28.736], [right, 1.4, 28.736], [left, 1.4, 28.736], plum, '#5b1033', '#b3375b', '#78143f')
  box(m, 0.115, 28.767, L, 0.23, 0.42, plum)
  box(m, 1.451, 28.69, L, 0.302, 0.272, berry)
  box(m, 1.392, 28.555, L - 0.08, 0.127, 0.005, '#54132e')
  box(m, 1.605, 28.997, L, 0.014, 0.88, '#bc437c')
  // beveled champagne-gold countertop front edge highlight
  quad([left, 1.612, 28.555], [right, 1.612, 28.555], [right, 1.612, 28.64], [left, 1.612, 28.64], gold, cream, '#e07fa8', '#c44e85')
  for (const y of [0.2, 1.322, 1.574]) {
    box(m, y, 28.659, L, 0.064, 0.21, bronze)
    quad(
      [left, y - 0.019, 28.552],
      [right, y - 0.019, 28.552],
      [right, y + 0.026, 28.552],
      [left, y + 0.026, 28.552],
      bronze,
      gold,
      cream,
      gold,
    )
    box(m, y + 0.028, 28.557, L, 0.009, 0.012, cream)
    box(right - 0.017, y, 29, 0.04, 0.064, 0.9, gold)
  }
  // inner gold keyline framing the pin card recess
  for (const y of [0.268, 1.258])
    quad(
      [left + 0.1, y - 0.008, 28.732],
      [right - 0.1, y - 0.008, 28.732],
      [right - 0.1, y + 0.008, 28.732],
      [left + 0.1, y + 0.008, 28.732],
      bronze,
      gold,
      cream,
      gold,
    )
  for (const x of [left + 0.038, right - 0.038]) {
    box(x, 0.89, 28.647, 0.072, 1.38, 0.19, gold)
    box(x, 0.06, 28.586, 0.102, 0.12, 0.082, bronze)
    box(x, 0.085, 28.582, 0.084, 0.11, 0.072, gold)
    for (const y of [0.2, 1.55]) {
      drop(x, y, 28.544, 0.062, 0.124, [gold, bronze, gold, bronze, cream, gold], 0.01)
      drop(x, y, 28.534, 0.048, 0.094, opal, 0.012)
      star(front(x, y, 28.522), 0.036, 4, shine)
    }
  }
  // Gem set east return panel (strictly <= x 37.52, preserving 1.35 m east aisle).
  quad([37.503, 0.24, 28.59], [37.503, 0.24, 29.41], [37.503, 1.53, 29.41], [37.503, 1.53, 28.59], plum, berry, '#b84b77', '#701039')
  quad(
    [37.506, 0.31, 28.66],
    [37.506, 0.31, 29.34],
    [37.506, 1.46, 29.34],
    [37.506, 1.46, 28.66],
    deepPlum,
    '#61183c',
    '#9a295d',
    '#461130',
  )
  for (const z of [28.62, 29.38]) box(37.505, 0.88, z, 0.014, 1.32, 0.024, gold)
  for (const y of [0.28, 1.49]) box(37.505, y, 29, 0.014, 0.024, 0.78, gold)
  for (const z of [28.69, 29.31])
    for (const y of [0.35, 1.42]) drop(37.509, y, z, 0.008, 0.044, [gold, cream, bronze, gold, cream, gold], 0.034)
  drop(37.507, 0.88, 29, 0.01, 0.29, [gold, bronze, cream, gold, bronze, cream], 0.17)
  drop(37.511, 0.88, 29, 0.014, 0.23, opal, 0.13)
  star((a, b, v = 0) => [37.516 + v, 0.88 + b, 29 + a], 0.105, 4, shine)
  box(37.506, 0.065, 28.64, 0.024, 0.12, 0.14, gold)

  // 20 hanging jewel-toned blister pin cards (10 x 2).
  const mascots = ['#ff5e8c', '#2cc7ba', '#ffca28', '#b876ff', '#ff7bb8']
  for (let i = 0; i < 10; i++) {
    const x = m + (i - 4.5) * 0.489
    star(front(x, 1.446, 28.549), 0.06)
    for (let row = 0; row < 2; row++) {
      const y = 1.041 - row * 0.54,
        c = paints[(i + row * 3) % 10]
      const corners = [
        [-0.18, 0.228],
        [0.18, 0.228],
        [0.215, 0.19],
        [0.215, -0.19],
        [0.18, -0.228],
        [-0.18, -0.228],
        [-0.215, -0.19],
        [-0.215, 0.19],
      ]
      const plate = (z, s = 1, dx = 0, dy = 0) => corners.map(([a, b]) => [x + dx + a * s, y + dy + b * s, z])
      const face = plate(28.651),
        inner = plate(28.644, 0.95),
        trim = plate(28.641, 0.89)
      fan([x, y, 28.732], plate(28.732, 1.02, 0.02, -0.036), '#48112b')
      strip(plate(28.674), face, plum, c)
      strip(face, inner, c, cream)
      fan([x, y + 0.08, 28.644], inner, c, c)
      strip(inner, trim, cream, c)
      const Y = y + 0.167
      box(x, Y, 28.641, 0.117, 0.032, 0.006, plum)
      rod([x, Y, 28.76], [x, Y, 28.591], 0.016, gold)
      rod([x, Y, 28.591], [x - 0.026, Y + 0.057, 28.571], 0.017, gold)
      for (const a of [-1, 1]) star(front(x + 0.152 * a, y + 0.118 * a, 28.637), 0.034, 4, cream)
      const pin = paints[(i + 2) % 10],
        h = y - 0.04
      fan(
        [x, h - 0.03, 28.639],
        aroundCircle(8, a => [x + 0.132 * cos(a), h - 0.03 + 0.122 * sin(a), 28.639]),
        plum,
        '#772554',
      )
      if (!row) planet(x, h, 28.618, 0.125, pin, i)
      else if (i < 5) {
        // Cute 3-eyed axolotl/alien mascot enamel pins with layered frill gills, rosy cheeks, eye catchlights & gold crown spark
        const mc = mascots[i]
        for (const side of [-1, 1])
          for (let k = 0; k < 3; k++) {
            tri(
              [x, h, 28.628],
              [x + 0.192 * side, h + 0.088 - k * 0.068, 28.617],
              [x + 0.074 * side, h - 0.062 - k * 0.03, 28.61],
              mc,
              cream,
              shine,
            )
            tri(
              [x + 0.03 * side, h + 0.005, 28.624],
              [x + 0.15 * side, h + 0.062 - k * 0.062, 28.613],
              [x + 0.07 * side, h - 0.042 - k * 0.028, 28.609],
              rose,
              mc,
              cream,
            )
          }
        bead(x, h, 28.603, 0.142, 0.118, 0.034, mc)
        // each critter has its own eye count and head gear (3 eyes, 2 big, cyclops, 4 eyes, 3 + spots)
        const eyes = [[-1, 0, 1], [-0.8, 0.8], [0], [-1.5, -0.5, 0.5, 1.5], [-1, 0, 1]][i],
          eb = [0.033, 0.044, 0.062, 0.026, 0.033][i]
        for (const j of eyes) {
          const ex = x + (i === 3 ? 0.04 : 0.064) * j * (i === 1 ? 1.2 : 1),
            ey = h + 0.04 - 0.029 * Math.abs(j) * (i === 3 ? 0.4 : 1)
          bead(ex, ey, 28.57, eb, eb * 1.27, 0.01, cream)
          bead(ex + 0.004, ey, 28.563, eb * 0.6, eb * 0.82, 0.008, plum)
          bead(ex - 0.008, ey + 0.012, 28.556, 0.008, 0.009, 0.005, shine)
        }
        if (i === 1)
          for (const sd of [-1, 1]) {
            rod([x + sd * 0.05, h + 0.1, 28.6], [x + sd * 0.1, h + 0.2, 28.59], 0.008, gold)
            bead(x + sd * 0.1, h + 0.205, 28.588, 0.017, 0.017, 0.012, i % 2 ? cyan : rose)
          }
        if (i === 2)
          for (const sd of [-1, 1])
            tri([x + sd * 0.03, h + 0.1, 28.6], [x + sd * 0.09, h + 0.1, 28.6], [x + sd * 0.08, h + 0.21, 28.585], cream, gold, shine)
        if (i === 3) {
          for (const sd of [-1, 1])
            for (const t of [0, 1])
              tri(
                [x + sd * (0.08 + t * 0.05), h + 0.08 - t * 0.01, 28.6],
                [x + sd * (0.12 + t * 0.05), h + 0.08 - t * 0.01, 28.6],
                [x + sd * (0.12 + t * 0.05), h + 0.17 - t * 0.02, 28.588],
                cyan,
                shine,
                cream,
              )
        }
        if (i === 4) {
          for (const [a, b] of [[-0.07, 0.06], [0.08, -0.01], [0.02, 0.095], [-0.09, -0.04]])
            bead(x + a, h + b - 0.02, 28.585, 0.011, 0.011, 0.008, cream)
        }
        for (const s of [-1, 1]) bead(x + s * 0.092, h - 0.032, 28.568, 0.024, 0.014, 0.007, '#ff94bd')
        star(front(x, h + 0.118, 28.562), 0.034, 4, gold)
        tri([x - 0.029, h - 0.037, 28.564], [x + 0.025, h - 0.037, 28.564], [x, h - 0.072, 28.559], plum, plum, cream)
      } else if (i < 8) {
        // Faceted crystal crown pins with sculpted curved gold band, gem studs & rainbow opal spires
        // three different crowns: 5-spire, tall 3-spire with jewels, and a 7-point tiara
        const nS = i === 5 ? 2 : i === 6 ? 1 : 3,
          sw = i === 6 ? 0.1 : i === 7 ? 0.044 : 0.064
        for (let k = -nS; k <= nS; k++)
          drop(
            x + k * sw,
            h - 0.008,
            28.597,
            i === 7 ? 0.03 : 0.042,
            (i === 6 ? 0.2 - 0.05 * Math.abs(k) : 0.168) - (i === 5 ? 0.035 : i === 7 ? 0.02 : 0.0) * Math.abs(k),
            i === 6 ? opal.slice().reverse() : opal,
            0.025,
          )
        if (i === 6)
          for (const k of [-1, 0, 1]) bead(x + k * 0.1, h + 0.19 - 0.05 * Math.abs(k), 28.575, 0.017, 0.017, 0.012, paints[(k + 4) % 10])
        star(front(x, h + 0.145, 28.572), 0.034, 4, shine)
        const band = aroundCircle(9, a => {
          const t = a / tau - 0.5
          return [x + t * 0.31, h - 0.092 + 0.024 * cos(t * PI), 28.576]
        })
        for (let k = 0; k < 8; k++) {
          const a = band[k],
            b = band[k + 1]
          quad(a, b, [b[0], b[1] + 0.042, b[2] - 0.008], [a[0], a[1] + 0.042, a[2] - 0.008], bronze, gold, cream, gold)
        }
        for (const k of [-1, 0, 1]) bead(x + k * 0.088, h - 0.072, 28.562, 0.015, 0.015, 0.012, k ? cyan : rose)
      } else {
        // Twin shooting-star drop pins with iridescent comet ribbons & gold clasp ring
        bead(x + 0.042, h + 0.132, 28.606, 0.024, 0.024, 0.016, gold)
        for (const s of [-1, 1]) {
          const tx = x + s * 0.088,
            ty = h - 0.048
          quad(
            [x + 0.03, h + 0.124, 28.622],
            [x + 0.062, h + 0.116, 28.622],
            [tx + 0.025, ty + 0.02, 28.606],
            [tx - 0.025, ty + 0.02, 28.606],
            opal[s > 0 ? 0 : 3],
            shine,
            opal[s > 0 ? 2 : 4],
            cream,
          )
          rod([x + 0.045, h + 0.124, 28.614], [tx, ty + 0.01, 28.596], 0.011, gold)
          star(front(tx, ty - 0.008, 28.588), 0.096, 5, gold)
          star(front(tx, ty - 0.008, 28.578), 0.042, 4, shine)
        }
      }
    }
  }
}
