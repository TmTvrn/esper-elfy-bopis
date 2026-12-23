// Beside the Grin stair: the ticket press, the paper usher on its drum, and the soffit lanterns and bunting.
import {
  pi,
  brass,
  lemon,
  copper,
  both,
  gold,
  plum,
  ivory,
  mint,
  sea,
  jade,
  hot,
  silk,
  rose,
  berry,
  iris,
  navy,
  offset,
  dark,
  mix,
} from './stair-front-palette.mjs'
import {cos, sin} from '../../core/scene-context.mjs'
import {aroundCircle} from '../../core/lists.mjs'
import {addScaled} from '../../core/points.mjs'
import {tau} from '../../core/math.mjs'

export function buildStairUsherAndLanterns({
  local,
  box,
  jewel,
  wire,
  turned,
  edge,
  tri,
  quad,
  bellEmblem,
  bell,
  star,
  shade,
  flush,
  fit,
  lantern,
}) {
  // Recessed vintage brass ticket press on the east return of GR1.
  // Strictly inside x=-2.20..-2.01 and behind the z=56.0 public line (clear of GR1 lift door & stairs).
  local([-2.17, 1.52, 56.512], pi / 2, 1, () => {
    // Stepped brass counter lip & underside wall corbels.
    box([0, 0.042, 0], 0.976, 0.102, 0.184, brass, lemon)
    box([0, -0.032, 0.018], 0.92, 0.048, 0.13, copper, brass)
    for (const s of both) box([s * 0.38, -0.072, 0.026], 0.07, 0.06, 0.1, copper, gold)
    // Recessed dark plum backplate with double-beveled brass frame.
    box([0, 0.82, 0.034], 0.936, 1.54, 0.069, plum, '#56244a')
    for (const s of both) box([s * 0.448, 0.82, -0.014], 0.04, 1.48, 0.044, copper, gold)
    box([0, 1.56, -0.014], 0.936, 0.044, 0.044, brass, lemon)
    // Cast-brass press side cheeks with top bridge arch & brass rivets.
    for (const s of both) {
      box([s * 0.296, 0.425, -0.054], 0.08, 0.67, 0.122, copper, gold)
      for (const ry of [0.2, 0.42, 0.64]) jewel([s * 0.296, ry, -0.118], 0.02, 0.018, lemon, ivory, 4)
    }
    wire(
      Array.from({length: 9}, (_, i) => {
        const a = (pi * i) / 8
        return [0.296 * cos(a), 0.735 + 0.13 * sin(a), -0.058]
      }),
      0.032,
      gold,
      5,
    )
    // Twin knurled brass ticket rollers + meshing 8-tooth side drive gears.
    for (const h of [0.345, 0.588]) {
      turned(
        [0, h, -0.057],
        [
          [-0.334, 0, copper],
          [-0.308, 0.088, gold],
          [-0.254, 0.08, brass],
          [-0.218, 0.078, lemon],
          [0.218, 0.078, mint],
          [0.252, 0.076, gold],
          [0.31, 0.084, brass],
          [0.334, 0, lemon],
        ],
        10,
        0,
      )
      // Meshing brass gear teeth on both cheeks.
      for (const s of both) {
        for (let g = 0; g < 8; g++) {
          const ga = (g * tau) / 8 + (h > 0.45 ? pi / 8 : 0)
          box([s * 0.315, h + 0.092 * cos(ga), -0.057 + 0.092 * sin(ga)], 0.028, 0.026, 0.026, gold, lemon)
        }
      }
      for (let j = 0; j < 8; j++) {
        const x = (j - 3.5) * 0.046
        wire([[x, h - 0.036, -0.124], [x + 0.025, h + 0.036, -0.124]], 0.007, sea, 3)
      }
    }
    // Shallow elliptical brass ticket catch tray beneath the lower roller, flush within x=-2.20..-2.01.
    const tray = (r, y, zScale) => aroundCircle(10, a => [r * cos(a), y, -0.088 + r * zScale * sin(a)])
    edge(tray(0.2, 0.094, 0.32), tray(0.22, 0.135, 0.33), brass, gold, 0.9)
    edge(tray(0.22, 0.135, 0.33), tray(0.19, 0.135, 0.28), lemon, copper, 0.9)
    const tBot = tray(0.19, 0.104, 0.28)
    tBot.forEach((p, i) => tri(p, tBot[(i + 1) % 10], [0, 0.102, -0.088], copper, brass, gold))
    // Curling emerald-and-cream printed ticket ribbon with perforations, gilt rules & mini bell icon.
    const strip = [[0.535, -0.124], [0.412, -0.144], [0.304, -0.138], [0.175, -0.086], [0.136, -0.11], [0.138, -0.148]]
    for (let i = 1; i < strip.length; i++) {
      const pt = (x, k) => [x, ...strip[k]]
      const cA = i % 2 ? mint : ivory,
        cB = i % 2 ? ivory : mint
      quad(pt(-0.174, i - 1), pt(0.174, i - 1), pt(0.174, i), pt(-0.174, i), cA, cA, cB, jade)
      for (const s of both) wire([pt(s * 0.142, i - 1), pt(s * 0.142, i)], 0.007, brass, 3)
    }
    for (let j = -3; j <= 3; j++) box([j * 0.042, 0.308, -0.144], 0.022, 0.009, 0.006, sea)
    bellEmblem([0, 0.406, -0.147], 0.068, brass, gold)
    // Gleaming spoked golden flywheel with beveled rim & copper axle boss.
    const centre = [-0.166, 1.06, -0.062],
      wheel = (a, r) => addScaled(centre, [r * cos(a), r * sin(a), 0])
    wire(
      Array.from({length: 17}, (_, i) => wheel((i * pi) / 8, 0.23)),
      0.031,
      gold,
      6,
    )
    wire(
      Array.from({length: 17}, (_, i) => wheel((i * pi) / 8, 0.195)),
      0.016,
      lemon,
      4,
    )
    for (let j = 0; j < 6; j++) wire([centre, wheel((j * pi) / 3, 0.222)], 0.021, brass, 5)
    turned(centre, [[-0.08, 0, ivory], [-0.056, 0.064, gold], [0.048, 0.06, copper]], 8, 2)
    // Vintage brass hand-crank lever with glossy coral ball knob.
    wire([[0.248, 0.705, -0.078], [0.272, 0.948, -0.08], [0.358, 1.112, -0.077]], 0.026, gold, 6)
    jewel([0.358, 1.124, -0.076], 0.074, 0.082, hot, silk, 8)
    // Enamel souvenir pins above the press: golden bell & pleated crimson-and-gold fan.
    bell([-0.17, 1.355, -0.069], 0.086, 10)
    for (let j = -4; j <= 4; j++) {
      const q = t => [0.166 + 0.148 * sin(t * 0.19), 1.34 + 0.146 * cos(t * 0.19), -0.069]
      tri([0.166, 1.34, -0.065], q(j - 0.49), q(j + 0.49), gold, j % 2 ? rose : hot, lemon)
    }
  })
  // Cheerful dancing paper-craft usher on a round banded theatre drum pedestal.
  // Strictly featureless faceted prismatic opal star head (zero eyes/mouth/scares!)
  // and strictly inside x=-2.19..-2.01, z=57.17..58.38 (completely clear of press & stairs).
  local([-2.104, 1.561, 57.784], pi / 2, 0.95, () => {
    box([0, 0, 0], 1.291, 0.078, 0.184, brass, lemon)
    // Round banded theatre drum plinth with gold hoops & diamond stars.
    turned([0, 0.042, 0], [[0, 0.085, copper], [0.01, 0.095, gold], [0.09, 0.095, berry], [0.11, 0.098, lemon], [0.13, 0, rose]], 10)
    box([0, 0.082, 0], 0.64, 0.092, 0.168, plum, berry)
    for (const h of [0.044, 0.124])
      wire([[-0.33, h, -0.086], [0.33, h, -0.086]], 0.011, gold, 4)
    for (let j = -2; j <= 2; j++) star([j * 0.124, 0.084, -0.092], 0.025, 0.037, gold, ivory)
    const ribbon = (path, c, t) => {
      for (let i = 1; i < path.length; i++) {
        const p = (j, s) => {
          const [x, y, r] = path[j]
          return [x, y + s * r, s * 0.018]
        }
        quad(p(i - 1, -1), p(i, -1), p(i, 1), p(i - 1, 1), c, shade(c, 0.76), t, shade(t, 0.98))
      }
    }
    // Swirling double-curved satin coattail ribbons selling playful pirouette motion.
    ribbon([[-0.02, 0.885, 0.076], [-0.235, 0.695, 0.07], [-0.48, 0.755, 0.048], [-0.675, 0.668, 0]], sea, jade)
    ribbon([[-0.01, 0.818, 0.102], [-0.225, 0.628, 0.066], [-0.452, 0.562, 0.028], [-0.615, 0.61, 0]], iris, hot)
    // Lively en-pointe dancing legs, curled coral slippers & joyfully raised arms with mitten hands.
    for (const s of both) {
      const ankle = s > 0 ? [0.046, 0.222, 0] : [-0.368, 0.415, 0]
      wire([[0, 0.705, 0], [s * 0.118, 0.49, 0], ankle], 0.054, silk, 6)
      // Curled coral-red theatrical slipper & tiny gold ankle cuff.
      jewel(ankle, 0.044, 0.032, gold, lemon, 5)
      wire(
        [
          ankle,
          addScaled(ankle, [0.022 * s, -0.072, 0]),
          addScaled(ankle, [0.118 * s, -0.084, 0]),
          addScaled(ankle, [0.142 * s, -0.042, 0]),
        ],
        0.038,
        hot,
        5,
      )
      const elbow = [s * 0.285, 0.905, 0],
        hand = [s * 0.485, 1.12, -0.028]
      wire([[0, 0.942, 0], elbow, [s * 0.405, 1.035, -0.01]], 0.05, jade, 6)
      jewel([s * 0.415, 1.045, -0.014], 0.052, 0.034, gold, lemon, 5)
      jewel(hand, 0.062, 0.068, ivory, '#ffffff', 6)
      wire([hand, addScaled(hand, [s * 0.098, 0.072, 0])], 0.026, ivory, 4)
    }
    // Flared pleated peacock-teal paper coat skirt & radiant 12-pleat golden concertina ruff collar.
    for (let j = 0; j < 12; j++) {
      const x = (k, w, y) => [(k - 6) * w, y, k % 2 ? -0.04 : 0.042]
      quad(x(j, 0.035, 0.608), x(j + 1, 0.035, 0.608), x(j + 1, 0.014, 0.804), x(j, 0.014, 0.804), j % 2 ? sea : navy, jade, sea, gold)
      tri(x(j, 0.014, 0.804), x(j + 1, 0.014, 0.804), [(j - 5.5) * 0.026, 1.01, 0], navy, jade, sea)
      // Pleated golden ruff fanning around the neck.
      tri([0, 0.942, -0.068], x(j, 0.041, 1.045), x(j + 1, 0.041, 1.045), copper, lemon, gold)
    }
    wire([[-0.21, 0.612, -0.046], [0.21, 0.612, -0.046]], 0.012, gold, 4)
    star([0, 0.73, -0.048], 0.03, 0.046, gold, ivory)
    // Featureless 3D faceted prismatic opal star-crystal head (front & back peaks, zero facial features).
    const hub = [-0.044, 1.225, -0.022]
    const opal = aroundCircle(10, (a, i) =>
      addScaled(hub, [(i % 2 ? 0.098 : 0.196) * cos(a + 0.19), (i % 2 ? 0.098 : 0.196) * sin(a + 0.19), 0.02]),
    )
    opal.forEach((p, i) => {
      const next = opal[(i + 1) % 10],
        c1 = [mint, hot, iris, silk, ivory][i % 5],
        c2 = i % 2 ? iris : mint
      tri(p, next, offset(hub, -0.068), c1, ivory, c2)
      tri(next, p, offset(hub, 0.058), shade(c1, 0.8), c2, silk)
    })
    // Jaunty tilted plum-velvet pillbox bellhop hat with golden cord & crown stud.
    wire([[-0.315, 1.328, -0.01], [-0.025, 1.454, -0.01]], 0.025, gold, 5)
    quad([-0.282, 1.326, -0.01], [-0.056, 1.428, -0.01], [-0.122, 1.545, -0.01], [-0.338, 1.45, -0.01], plum, berry, rose, plum)
    wire([[-0.295, 1.356, -0.02], [-0.07, 1.456, -0.02]], 0.011, lemon, 4)
    jewel([-0.232, 1.515, -0.012], 0.028, 0.032, gold, ivory, 5)
    // Three scalloped gold foil tickets juggling cleanly in a joyful arc overhead.
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.38,
        y = 1.86 - 0.175 * j * j
      const p = (u, v) => [x + u + 0.52 * j * v, y + v - 0.52 * j * u, -0.036]
      quad(p(-0.112, -0.064), p(0.112, -0.064), p(0.112, 0.064), p(-0.112, 0.064), brass, gold, ivory, lemon)
      wire([p(-0.112, -0.064), p(0.112, -0.064), p(0.112, 0.064), p(-0.112, 0.064), p(-0.112, -0.064)], 0.008, gold, 3)
      star([x, y, -0.04], 0.032, 0.045, berry, rose)
    }
  })
  flush(fit, 'GR1 · ticket press and opal pirouette')

  // Soffit, copper-gold ribs, articulated stage spots, glowing lotus lanterns & bunting garlands.
  // Leave the Grin logo above the slab and both signs completely clear.
  for (let j = 0; j < 6; j++) {
    const x = -3.22 + j * 2.32
    quad([x, 5.627, 52.16], [x + 2.32, 5.627, 52.16], [x + 2.32, 5.627, 59.993], [x, 5.627, 59.993], navy, dark, plum, '#442444')
    box([x, 5.562, 56.03], 0.138, 0.126, 7.78, navy, sea)
    box([x, 5.492, 56.03], 0.064, 0.022, 7.78, copper, gold)
  }
  for (let i = 0; i < 4; i++) {
    const z = 53.81 + i * 1.84
    box([3.7, 5.454, z], 13.87, 0.076, 0.13, navy, sea)
    box([3.7, 5.404, z], 13.87, 0.028, 0.078, brass, gold)
  }
  for (const x of [-0.9, 1.42, 3.74, 6.06, 8.38]) {
    const z = 57.49 + (x > 3 ? 1.84 : 0)
    wire([[x, 5.409, z], [x, 5.23, z], [x + 0.097, 5.19, z]], 0.025, gold, 5)
    turned(
      [x + 0.097, 5.19, z],
      [[-0.154, 0, ivory], [-0.152, 0.088, lemon], [-0.132, 0.106, gold], [-0.07, 0.084, navy], [0.056, 0.078, dark], [0.078, 0, copper]],
      8,
    )
  }
  // Hero foreground warm lotus lantern at upper-left plus graduated corridor star-lanterns on right.
  for (const [x, y, z, r, c] of [
    [-2.48, 4.52, 55.35, 0.42, hot],
    [2.69, 4.68, 56.8, 0.26, hot],
    [4.01, 4.86, 57.39, 0.24, jade],
    [6.66, 4.79, 58.73, 0.19, hot],
    [8.62, 4.84, 58.13, 0.22, jade],
  ]) {
    wire([[x, 5.58, z], [x, y + 0.74 * r, z]], 0.021, gold, 5)
    lantern(x, y, z, r, c)
  }
  const flags = [rose, iris, '#ff7536', sea]
  function garland(start, end, n, sag, width) {
    const at = t => addScaled(mix(start, end, t), [0, -sag * 4 * t * (1 - t), 0])
    wire(
      Array.from({length: n + 1}, (_, j) => at(j / n)),
      0.015,
      gold,
      4,
    )
    for (let i = 0; i < n; i++) {
      const p = at((i + 0.5) / n),
        q = addScaled(at((i + 0.94) / n), p, -1)
      const c = flags[i % 4],
        h = width * (1 + 0.113 * cos(13 * i))
      const pt = (u, v) => addScaled(addScaled(p, q, u), [0.099 * v * sin(3 * i), -h * v, 0.068 * sin(u * 3 + v + i)])
      quad(pt(-1, 0), pt(0, 0), pt(0, 0.73), pt(-1, 1), shade(c, 0.6), c, shade(c, 1.25), c)
      quad(pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 0.73), c, shade(c, 0.6), c, shade(c, 1.36))
      wire([pt(-1, 0), pt(-1, 1), pt(0, 0.73), pt(1, 1), pt(1, 0)], 0.009, gold, 3)
      if (i % 4 === 3) bellEmblem(offset(pt(0, 0.37), -0.075), width * 0.18, gold, ivory)
      else star(offset(pt(0, 0.365), -0.075), width * 0.112, width * 0.18, gold, ivory)
      if (i % 2 === 0) bell(addScaled(pt(-1, 1), [0, -0.074, 0]), 0.059, 5)
    }
  }
  garland([-3.15, 5.527, 56.27], [1.48, 5.496, 55.738], 9, 0.64, 0.48)
  garland([1.42, 5.439, 57.478], [8.532, 5.447, 56.219], 13, 0.45, 0.42)
  garland([5.2, 5.42, 58.9], [9.4, 5.44, 57.9], 9, 0.36, 0.32)
  flush(fit, 'Flying silk · foil bells and lanterns')
}
