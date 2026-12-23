// Front walk: the split-seed arch, its rock tunnel, glass petals, geodes and hanging gardens.
import {cos, sin, ctx} from '../core/scene-context.mjs'
import {addScaled} from '../core/points.mjs'
import {pi, gold, honey, light, bronze, ink, deep, teal, mint, pearl, diff, mid, seams} from './front-walk/palette.mjs'

export function buildSeedArch({tuft, quad, jewel, cutBox, cut, lathe, pipe, rocketToy, oval, blade, tri, tone, crystal, shade, garland}) {
  // Recessed tunnel ribs. Several arcs recede through the last pair of rock piers.
  function arch(z, rx, ry, depth) {
    const point = (a, w, v) => [(rx + w) * cos(a), 0.45 + (ry + w) * sin(a), z + v]
    let prev
    const profile = [
      [-0.2, depth, '#4b294b'],
      [-0.2, 0.06, '#97604c'],
      [-0.14, -0.09, gold],
      [0, -0.18, light],
      [0.13, -0.05, gold],
      [0.17, 0.02, bronze],
      [0.46, 0.02, teal],
      [0.58, -0.12, honey],
      [0.69, 0.07, bronze],
      [0.72, depth, deep],
      [-0.2, depth, deep],
    ]
    for (let i = 0; i <= 30; i++) {
      const a = (pi * i) / 30,
        ring = profile.map(([w, v]) => point(a, w, v))
      if (i)
        for (let j = 1; j < ring.length; j++) {
          const c = profile[j - 1][2],
            d = profile[j][2]
          quad(prev[j - 1], ring[j - 1], ring[j], prev[j], c, c, d, d)
        }
      if (i % 2 === 1) jewel(point(a, 0.32, -0.04), 0.086, i % 4 === 1 ? pearl : honey)
      prev = ring
    }
    for (const s of seams) {
      cutBox([s * (rx + 0.2), 0.3, z + depth / 2], 0.98, 0.62, depth + 0.22, bronze)
      cutBox([s * (rx + 0.2), 0.63, z + depth / 2], 1.06, 0.11, depth + 0.28, honey)
    }
  }
  for (const [i, z] of [-12.85, -10.05, cut ? -0.2 : -1.48].entries()) {
    if (cut && i === 1) continue
    arch(z, [6.48, 6.06, 4.45][i], [3.22, 3.32, 3.98][i], i ? 1.16 : cut ? 0.35 : 2.8)
    if (cut) continue // the geode hangs its own lamp; the third arch frames the name on the hull
    const y = 3.39 + i * 0.18
    // Glowing faceted amber ceiling diamond-lozenge chandelier along the receding arch sightline.
    lathe(
      [0, y, z + 0.3],
      [
        [-0.56, 0, 0, pearl],
        [-0.22, 0.88, 0.72, '#fff55e'],
        [-0.13, 0.98, 0.78, gold],
        [-0.04, 1.02, 0.8, light],
        [0.16, 0.48, 0.38, bronze],
        [0.36, 0, 0, gold],
      ],
      8,
    )
    for (let j = 0; j < 8; j++)
      pipe([[0, y - 0.56, z + 0.3], [0.88 * cos((j * pi) / 4), y - 0.22, z + 0.3 + 0.72 * sin((j * pi) / 4)]], 0.025, gold)
  }
  // Illuminated toy-shop display bays lining the inner arch walls (strictly outside |x|<4.4 so the walk stays wide open).
  if (!cut)
    for (const s of seams) {
      for (let k = 0; k < 3; k++) {
        const z = -10.6 + k * 2.75,
          x = s * (4.95 - k * 0.16)
        cutBox([x, 1.65, z], 0.18, 2.65, 2.28, '#e58644')
        cutBox([x - s * 0.07, 2.92, z], 0.26, 0.16, 2.38, honey)
        cutBox([x - s * 0.07, 0.34, z], 0.26, 0.22, 2.38, bronze)
        for (const sy of [1.02, 1.82]) {
          cutBox([x - s * 0.2, sy, z], 0.44, 0.07, 2.16, gold)
          for (let m = -1; m <= 1; m++) {
            const tz = z + m * 0.62,
              tx = x - s * 0.24
            if ((k + m + 3) % 3 === 0) rocketToy([tx, sy + 0.04, tz], 0.62, m % 2 ? '#ff5278' : teal, honey)
            else if ((k + m + 3) % 3 === 1) cutBox([tx, sy + 0.22, tz], 0.26, 0.34, 0.36, m < 0 ? '#bc4fe0' : '#1eb8b5')
            else oval([tx, sy + 0.22, tz], 0.16, 0.2, 0.16, m > 0 ? '#ff8d44' : '#57e7b8', light, 6)
          }
        }
      }
    }
  // Cut pink glass seed petals with golden sepal brackets, sunburst scroll volutes and suspended miniature sky-skiff.
  function petal(x, y, z, dx, dy, w, empty = false) {
    const L = Math.hypot(dx, dy)
    const point = (t, d, h = 0) => [x + t * dx + (dy / L) * d * w, y + t * dy - (dx / L) * d * w, z + h]
    const ring = [
      [0, 0],
      [0.22, 0.85],
      [0.51, 1],
      [0.79, 0.66],
      [1, 0],
      [0.79, -0.66],
      [0.51, -1],
      [0.22, -0.85],
      [0, 0],
    ].map(([a, b]) => point(a, b))
    pipe(ring, 0.095, gold, 7)
    // Twin sculpted golden sepal cuffs cradling each petal root.
    for (const s of seams) blade(point(0.02, 0, -0.06), point(0.38, 0.96 * s, -0.08), [0, 0.11, 0], gold, light, [0, 0, -0.06])
    if (empty) return
    for (let i = 0; i < 8; i++) {
      const a = ring[i],
        b = ring[i + 1],
        peak = point(0.49, 0, -0.28)
      const cOuter = i % 2 ? '#d6226b' : '#f23882',
        cMid = i % 3 ? '#ff6bb0' : '#ffcaf0'
      tri(a, b, peak, cOuter, cMid, '#ffeaac')
      tri(a, b, point(0.49, 0, 0.2), '#981c58', '#ff5f96', light)
      if (i % 2 === 0) pipe([a, peak], 0.018, '#ffe0bd', 3)
    }
    jewel(point(0.49, 0, -0.29), 0.11, pearl)
  }
  for (const s of seams) {
    petal(0.83 * s, 3.86, -13.35, 1.95 * s, 1.24, 0.54)
    petal(2.53 * s, 3.6, -13.24, 2.08 * s, 1.08, 0.53)
    // Curled burnished gold sunburst scroll ribs sweeping down along the outer arch brow into the geodes.
    const scroll = Array.from({length: 9}, (_, i) => {
      const a = pi * 0.12 + i * 0.115
      return [s * (4.1 + 2.5 * cos(a)), 2.1 + 2.25 * sin(a), -13.18 - 0.18 * sin(i * 0.5)]
    })
    pipe(scroll, 0.11, gold, 6)
    pipe(
      scroll.map(p => addScaled(p, [0, 0.14, -0.08])),
      0.055,
      light,
      5,
    )
    jewel(scroll[8], 0.14, honey)
  }
  petal(0, 3.87, -12.9, 0, 1.68, 0.95)
  petal(0, 3.64, -13.78, 0, 1.62, 0.84, true)
  // Twin suspension rods & detailed miniature sky-skiff inside the hollow center brass petal.
  for (const s of seams)
    pipe([[s * 0.16, 5.16, -13.8], [s * 0.16, 4.34, -13.82]], 0.016, honey, 3)
  lathe(
    [0, 4.22, -13.82],
    [[-0.17, 0, 0, gold], [-0.05, 0.46, 0.2, '#fc677b'], [0.04, 0.56, 0.21, light], [0.08, 0.44, 0.16, teal], [0.13, 0, 0, mint]],
    8,
  )
  for (const s of seams) {
    blade([s * 0.18, 4.26, -13.82], [s * 0.72, 4.48, -13.88], [0, 0.09, 0], teal, mint, [0, 0.04, -0.03])
    jewel([0.32 * s, 4.33, -14], 0.075, light)
  }
  pipe([[0, 4.34, -13.82], [0, 4.72, -13.82]], 0.018, gold, 4)
  jewel([0, 4.75, -13.84], 0.072, mint)
  jewel([0, 4.34, -14.04], 0.09, mint)

  // Broken geode interiors recessed behind chipped, bevelled stone with 3D amethyst crystal clusters.
  function fin(s, x, z, w, h, lean) {
    const point = (a, b, v = 0) => [s * (x + a * w + lean * b), b * h, z + v]
    const outline = [
      [-0.85, 0],
      [-1, 0.26],
      [-0.64, 0.42],
      [-0.97, 0.68],
      [-0.72, 0.93],
      [-0.28, 1],
      [0.5, 0.91],
      [1, 0.64],
      [0.85, 0.33],
      [1, 0],
    ]
    const center = point(-0.24, 0.59, 0.32)
    const ring = outline.map(([a, b], i) => point(a, b, 0.16 * cos(i * 48)))
    const lip = ring.map((q, i) => addScaled(mid(q, center, 0.19), [0, 0, -0.26 - 0.15 * cos(17 * i)]))
    const mouth = lip.map(q => mid(q, center, 0.34)),
      pit = mouth.map(q => addScaled(mid(q, center, 0.31), [0, 0, 0.55]))
    const rear = ring.map(q => addScaled(q, [0, -0.14, 2.25]))
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length
      const a = ['#77547c', '#483954', '#835d96', '#9683bd', '#b698c2', '#ffb184', '#8d71ab', '#504265', '#69568b', '#503654'][i]
      quad(ring[i], ring[k], rear[k], rear[i], a, tone(a, 0.86), '#443759', '#362947')
      tri(ring[i], lip[i], lip[k], a, tone(a, 1.28), tone(a, 0.69))
      tri(ring[i], lip[k], ring[k], a, tone(a, 0.79), tone(a, 0.9))
      quad(lip[i], lip[k], mouth[k], mouth[i], a, tone(a, 0.62), '#ffd1e2', '#c799cf')
      quad(mouth[i], mouth[k], pit[k], pit[i], '#b677df', '#6c4399', '#351359', '#682178')
      tri(pit[i], pit[k], center, '#441c6b', '#8627b2', '#241145')
      tri(rear[i], rear[k], addScaled(center, [0, 0, 2]), '#433957')
      if (i < 5 || i > 6) {
        const root = mid(pit[i], mouth[i], 0.45)
        const aim = addScaled(diff(center, root), [0, 0.24, -1.05])
        crystal(
          root,
          aim,
          0.16 * w,
          0.68 + 0.28 * (i % 3),
          i % 2 ? '#4f1a7c' : '#62259a',
          i % 3 ? '#c762ff' : '#8a45e8',
          i % 2 ? '#fff2ff' : '#d4f8ff',
        )
        if (i % 2 === 0) {
          const subRoot = mid(mouth[i], mouth[k], 0.5)
          crystal(subRoot, addScaled(aim, [s * 0.22, 0.35, -0.3]), 0.11 * w, 0.46, '#5b1e8a', '#e078ff', '#fff6ff')
        }
      }
    }
    // Central hero amethyst cluster gleaming deep inside the split geode cavity.
    for (let m = 0; m < 3; m++) {
      const cRoot = addScaled(center, [s * (m - 1) * 0.22 * w, (m - 1) * 0.28, -0.05])
      crystal(cRoot, [-s * 0.32, 0.18 + 0.16 * m, -1], 0.18 * w, 0.88 + 0.18 * m, '#42146c', '#c054ff', '#ffefff')
    }
  }
  function lamp(x, z, h) {
    shade(x, z, h * 0.56, h * 0.54)
    // Chamfered plum stone plinth, brass lantern cage, lotus cap roof and double amber glow pool.
    lathe(
      [x, 0, z],
      [
        [0, 0.34, 0.34, ink],
        [0.14, 0.3, 0.3, '#4d305c'],
        [0.2, 0.25, 0.25, bronze],
        [h * 0.52, 0.17, 0.17, deep],
        [h * 0.58, 0.24, 0.24, honey],
        [h * 0.62, 0.18, 0.18, '#ffe372'],
        [h * 0.86, 0.27, 0.27, pearl],
        [h * 0.9, 0.38, 0.38, honey],
        [h + 0.02, 0.1, 0.1, gold],
        [h + 0.14, 0, 0, light],
      ],
      6,
    )
    for (let j = 0; j < 6; j++)
      pipe(
        [
          [x + 0.18 * cos((j * pi) / 3), h * 0.6, z + 0.18 * sin((j * pi) / 3)],
          [x + 0.28 * cos((j * pi) / 3), h * 0.9, z + 0.28 * sin((j * pi) / 3)],
        ],
        0.028,
        bronze,
        4,
      )
    shade(x, z, 1.52, 1.04, 0.015, 0.42, honey)
    shade(x, z, 0.76, 0.56, 0.016, 0.32, light)
  }
  for (let s of seams) {
    fin(s, 8.65, -15.69, 2.04, 5.63, -1.67)
    fin(s, 7.37, -16.86, 1.16, 3.09, -0.4)
    fin(s, 8.16, -11.86, 1.78, 6.47, 1.4)
    for (let [x, z, h] of [[6.22, -17.34, 1.31], [5.54, -15.64, 1.03], [6.65, -11.71, 1.44], ...(ctx.P.streets ? [] : [[4.87, -2, 1.25]])])
      lamp(s * x, z, h)
    // Warm lantern garlands draping between each striped kiosk awning and the geode entry shoulders.
    garland([s * 7.05, 3.34, -18.8], [s * 5.95, 3.72, -13.45], 0.52, 4, 0.27)
  }
  // Delicate glowing lantern festoon beneath the front arch brow (well above walkway clearance, y >= 3.55).
  garland([-3.8, 4.02, -13.1], [3.8, 4.02, -13.1], 0.34, 5, 0.22)

  // Viaduct dressing: hanging gardens and swallowtail banners along the beam's avenue face. Planters sit inside the beam
  // height band and pennants stay above y 3.7, so the walk and the arch lintel (open under the beam at |x|<6) stay clear.
  {
    const rail = ctx.D.track.filter(([x, z]) => z === -22 && x > -36 && x < 49).sort((a, b) => a[0] - b[0])
    const railY = x => {
      const k = rail.findIndex(q => q[0] >= x)
      if (k <= 0) return rail[0][2]
      if (k >= rail.length) return rail[rail.length - 1][2]
      const [xa, , ya] = rail[k - 1],
        [xb, , yb] = rail[k]
      return ya + ((yb - ya) * (x - xa)) / (xb - xa)
    }
    const bloom = ['#ff4f87', '#ffb23a', '#8be8ff', '#c77cff', '#ff7a4a']
    const leaf = ['#3fbf4a', '#9be22d', '#1c9a6b']
    const wheel = [['#e8325c', '#ffb29a'], ['#12b8b0', '#9bfff0'], ['#f3a321', '#fff0a0'], ['#8a45e8', '#e1c2ff']]
    for (let i = -13; i <= 17; i++) {
      const x = i * 2.5 + (i % 2 ? 0 : 0)
      if (Math.abs(x) < 6.3 || Math.abs(Math.abs(x) - 10) < 2.6) continue
      const y = railY(x),
        z = -22.72
      if (i % 2 === 0) {
        // Hanging planter box: plum body, gold rim, bloom heads and long trailing leaf vines.
        const rimCol = i % 4 ? honey : gold
        cutBox([x, y - 0.63, z], 1.5, 0.5, 0.42, '#6a3b72')
        cutBox([x, y - 0.36, z - 0.01], 1.58, 0.08, 0.46, rimCol)
        for (let k = 0; k < 4; k++) {
          const u = x - 0.55 + k * 0.37
          jewel([u, y - 0.2, z - 0.08], 0.1 + 0.03 * (k % 2), bloom[(i + k + 30) % 5])
          pipe([[u, y - 0.38, z], [u, y - 0.15, z - 0.05]], 0.02, leaf[k % 3], 3)
        }
        tuft(x, y - 0.52, z - 0.08, 0.42, i % 3 === 0 ? 1 : 0) // the leaf tips stay under the rail: the coaches pass right above
        for (let k = 0; k < 4; k++) {
          const u = x - 0.6 + k * 0.4,
            len = 0.9 + 0.55 * ((i + k * 3 + 30) % 4)
          const vine = Array.from({length: 6}, (_, m) => [
            u + 0.07 * sin(m * 1.7 + k + i),
            y - 0.88 - (len * m) / 5,
            z - 0.1 + ((0.03 * m) % 1),
          ])
          pipe(vine, 0.022, leaf[(k + i + 30) % 3], 3)
          for (let m = 1; m < 6; m++) {
            const q = vine[m],
              sd = (m + k) % 2 ? 1 : -1
            tri(
              q,
              addScaled(q, [0.2 * sd, 0.05, -0.02]),
              addScaled(q, [0.07 * sd, -0.26, -0.02]),
              leaf[(m + k) % 3],
              '#d8ff5a',
              leaf[(m + 1) % 3],
            )
          }
          jewel(vine[5], 0.06 + 0.02 * (k % 2), bloom[(k + i + 31) % 5])
        }
      } else {
        // Swallowtail banner on a gold pole, one fabric colour per bay, with a glowing medallion.
        const [c1, c2] = wheel[(i + 40) % 4],
          h = Math.min(2.5, y - 0.95 - 3.75)
        if (h < 1.2) continue
        const top = y - 0.9,
          bot = top - h
        cutBox([x, top + 0.04, z], 1.1, 0.09, 0.12, gold)
        quad([x - 0.5, top, z - 0.02], [x + 0.5, top, z - 0.02], [x + 0.5, bot, z - 0.02], [x - 0.5, bot, z - 0.02], c2, c2, c1, c1)
        tri([x - 0.5, bot, z - 0.02], [x + 0.5, bot, z - 0.02], [x, bot + 0.5, z - 0.02], c1, c1, tone(c1, 0.6))
        quad(
          [x - 0.5, top - 0.18, z - 0.04],
          [x + 0.5, top - 0.18, z - 0.04],
          [x + 0.5, top - 0.3, z - 0.04],
          [x - 0.5, top - 0.3, z - 0.04],
          honey,
          honey,
          gold,
          gold,
        )
        oval([x, top - h * 0.45, z - 0.08], 0.22, 0.27, 0.06, honey, light, 6)
        jewel([x, top - h * 0.45, z - 0.14], 0.08, mint)
        for (const s of seams) jewel([x + s * 0.5, top, z - 0.04], 0.06, light)
      }
    }
  }
}
