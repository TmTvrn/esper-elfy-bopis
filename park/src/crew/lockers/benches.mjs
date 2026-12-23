// The aisle rail with hung kit, the benches, the dry-lane floor and the towel stack of the changing hall.
import {times} from '../../core/lists.mjs'
import {cos, sin, V} from '../../core/scene-context.mjs'
import {
  PI,
  INK,
  PLUMD,
  GOLD,
  IVORY,
  WHITE,
  AQUA,
  AMBER,
  SKY,
  RED,
  AQUAD,
  BLUE,
  SIG,
  INDIGO2,
  SUN,
  PLUM,
  TEAL,
  INDIGO,
  BRASS,
  mixc,
  INDIGOD,
  TEALD,
  RUST,
  AQUA2,
} from '../room-kit.mjs'
import * as T from 'three'
import {requestRedraw} from '../../core/redraw.mjs'
import bathBrigade from '../../../../art-source/shelf-atlas/display-lab/prints/logos/bath-brigade.webp?url&inline'
import {randomAt} from '../../core/random.mjs'

export function buildLockerBenches({bronze, line, facet, spin, jewel, box, Y, group, panel, bloom, ZON, KIND, XB, bx, rect, sign}) {
  // on the bench, so all the gear stays inside the existing shoe-tray profile.
  {
    const x = -56.4,
      hook = i => 21.32 + 0.44 * i
    const loop = (z, w, y, c = bronze) =>
      line(
        [[x - 0.142, y, z + w], [x - 0.125, 1.568, z + 0.032], [x - 0.106, 1.602, z], [x - 0.125, 1.568, z - 0.032], [x - 0.142, y, z - w]],
        0.015,
        c,
      )
    const shadow = (z, w, y, h) =>
      facet(
        times(10, i => [x - 0.053, y + h * cos((i * PI) / 5), z + w * sin((i * PI) / 5)]),
        '#154652',
      )
    const z = hook(18),
      u = hook(17)
    shadow(z, 0.204, 1.19, 0.302)
    shadow(u, 0.232, 1.11, 0.355)
    // Open raspberry Bath Brigade wash capsule. Lid, hinge, brass clasp, soap pearls, bar soap & three combs.
    loop(z, 0.024, 1.43, INK)
    const rose = '#ff3c74',
      wine = '#7d0939'
    spin(
      x - 0.148,
      z,
      [
        [0.932, 0, 0, PLUMD],
        [0.964, 0.068, 0.116, wine],
        [1.076, 0.09, 0.188, '#b50e51'],
        [1.224, 0.082, 0.182, rose],
        [1.26, 0.074, 0.168, '#ff9db0'],
        [1.242, 0.064, 0.156, '#a30e3d'],
        [1.212, 0, 0, wine],
      ],
      12,
    )
    line([[x - 0.102, 1.252, z - 0.146], [x - 0.102, 1.252, z + 0.146]], 0.018, bronze)
    // Open concave lid angled upward + gleaming brass latch tab
    spin(
      x - 0.102,
      z,
      [[1.256, 0.028, 0.15, wine], [1.326, 0.05, 0.182, '#c21756'], [1.41, 0.052, 0.132, rose], [1.462, 0, 0, '#ff9a80']],
      10,
    )
    jewel(x - 0.144, 1.346, z, 0.014, 0.08, 0.142, '#891242', rose)
    jewel(x - 0.148, 1.432, z, 0.014, 0.02, 0.028, GOLD, IVORY)
    // Peach bar soap + glowing iridescent pearl bubble inside open rim
    box(x - 0.168, Y + 1.258, z + 0.015, 0.052, 0.048, 0.092, '#ffc391')
    jewel(x - 0.176, 1.268, z + 0.105, 0.048, 0.048, 0.048, '#9bc2ff', WHITE, 8)
    jewel(x - 0.214, 1.288, z + 0.114, 0.011, 0.013, 0.013, WHITE)
    // Three colorful spiral-tipped grooming combs peeking out
    for (const [i, c] of [AQUA, '#ffab3f', '#ffefa8'].entries()) {
      const a = z - 0.018 - i * 0.046,
        y = 1.378 + 0.026 * sin((i * PI) / 2)
      line(
        [
          [x - 0.182, 1.23, a + 0.022],
          [x - 0.18, y, a],
          [x - 0.18, y + 0.016, a - 0.022],
          [x - 0.18, y + 0.003, a - 0.04],
          [x - 0.18, y - 0.012, a - 0.024],
        ],
        0.009,
        c,
      )
      for (let j = 0; j < 6; j++)
        line(
          [[x - 0.181, y - 0.024 - j * 0.013, a + 0.005 + j * 0.002], [x - 0.181, y - 0.028 - j * 0.013, a - 0.029 + j * 0.002]],
          0.0035,
          c,
        )
    }
    // Use the supplied wordmark only on the physical name patch. Vite embeds
    // the source in the offline build. Downsample on decode for a tiny GPU map.
    const patch = document.createElement('canvas')
    patch.width = 256
    patch.height = 84
    const tex = new T.CanvasTexture(patch)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const patchArt = new Image()
    patchArt.onload = () => {
      patch.getContext('2d').drawImage(patchArt, 0, 0, 256, 84)
      tex.needsUpdate = true
      requestRedraw()
    }
    patchArt.src = bathBrigade
    const badge = new T.Mesh(new T.PlaneGeometry(0.296, 0.097), new T.MeshBasicMaterial({map: tex, alphaTest: 0.2, transparent: true}))
    badge.position.copy(V(x - 0.244, Y + 1.124, z + 0.006))
    badge.rotation.y = -PI / 2
    group('crewfit1').add(badge)
    // Ravine Club trail pack: three strata of sandstone, stitched canyon arch,
    // glowing turquoise river zip, olive side pouches with brass buckles & dangling straps.
    const ochre = '#fc7824',
      olive = '#8a722a',
      ox = '#8c2628'
    loop(u, 0.058, 1.42, olive)
    spin(
      x - 0.144,
      u,
      [
        [0.84, 0.058, 0.118, '#3e2235'],
        [0.878, 0.084, 0.174, olive],
        [0.94, 0.09, 0.196, '#a3402d'],
        [1.232, 0.088, 0.192, '#d64419'],
        [1.348, 0.078, 0.158, ochre],
        [1.408, 0.052, 0.09, '#ffb53b'],
        [1.428, 0, 0, AMBER],
      ],
      10,
    )
    for (const s of [-1, 1]) {
      const h = u + s * 0.17
      line(
        [
          [x - 0.134, 1.342, h - s * 0.054],
          [x - 0.104, 1.324, h],
          [x - 0.094, 1.16, h + 0.028 * s],
          [x - 0.086, 0.935, h],
          [x - 0.145, 0.885, h - s * 0.026],
          [x - 0.152, 0.785, h - s * 0.018],
        ],
        0.024,
        olive,
      )
      jewel(x - 0.156, 1.052, h, 0.064, 0.124, 0.055, olive)
      line([[x - 0.115, 1.195, h + 0.03 * s], [x - 0.184, 1.195, h + 0.036 * s], [x - 0.214, 1.192, h - 0.058 * s]], 0.016, bronze)
      box(x - 0.15, Y + 1.192, h + 0.038 * s, 0.038, 0.066, 0.026, INK)
      box(x - 0.15, Y + 1.192, h + 0.053 * s, 0.024, 0.044, 0.008, GOLD, true)
    }
    const stitch = (a, r, c, dx = 0.232) =>
      line(
        a.map(([v, h]) => [x - dx, h, u + v]),
        r,
        c,
      )
    stitch(
      [[0.148, 1.144], [0.135, 1.262], [0.092, 1.344], [0.044, 1.375], [-0.058, 1.38], [-0.133, 1.302], [-0.148, 1.245]],
      0.015,
      bronze,
      0.212,
    )
    for (const [i, c] of [ox, '#c63d21', ochre].entries()) {
      const h = 1.006 + 0.082 * i
      stitch(
        [[0.136, h - 0.022], [0.088, h + 0.026], [0.035, h + 0.042], [-0.06, h + 0.004], [-0.108, h + 0.022], [-0.142, h - 0.002]],
        0.035,
        c,
        0.218,
      )
      stitch(
        [[0.136, h - 0.008], [0.088, h + 0.047], [0.035, h + 0.062], [-0.06, h + 0.025], [-0.108, h + 0.043], [-0.142, h + 0.019]],
        0.006,
        AMBER,
        0.248,
      )
    }
    jewel(x - 0.222, 1.272, u + 0.058, 0.017, 0.054, 0.052, '#441a2e', ox)
    stitch(
      [[0.122, 1.216], [0.118, 1.282], [0.095, 1.324], [0.056, 1.336], [0.022, 1.321], [0.004, 1.281], [0.003, 1.234]],
      0.017,
      bronze,
      0.234,
    )
    const river = [
      [0.068, 1.26],
      [0.051, 1.24],
      [-0.007, 1.216],
      [-0.017, 1.188],
      [0.034, 1.14],
      [0.012, 1.112],
      [-0.098, 1.076],
      [-0.14, 1.036],
    ]
    stitch(river, 0.023, '#082657', 0.251)
    stitch(river, 0.015, '#00c8f5', 0.26)
    stitch(river, 0.004, SKY, 0.274)
    stitch([[-0.137, 1.04], [-0.142, 1.004], [-0.124, 0.986]], 0.01, bronze, 0.256)
    jewel(x - 0.228, 0.952, u, 0.022, 0.058, 0.136, ox, RED)
    stitch([[0.036, 0.984], [-0.006, 0.971], [0.024, 0.954], [0.042, 0.948], [0.005, 0.93]], 0.014, AMBER, 0.25)
    stitch([[0.036, 0.984], [-0.006, 0.971], [0.024, 0.954], [0.042, 0.948], [0.005, 0.93]], 0.008, AQUAD, 0.258)
    // Trioptic brass-rimmed alien goggles on leather strap with buckle.
    const g = hook(16)
    loop(g, 0.06, 1.356, '#8d5228')
    box(x - 0.136, Y + 1.47, g - 0.048, 0.02, 0.042, 0.034, GOLD, true)
    shadow(g, 0.175, 1.268, 0.154)
    line([[x - 0.145, 1.332, g - 0.088], [x - 0.145, 1.248, g], [x - 0.145, 1.332, g + 0.088]], 0.018, bronze)
    for (const s of [-1, 0, 1]) {
      const h = 1.248 + 0.086 * Math.abs(s),
        p = g + 0.089 * s
      jewel(x - 0.134, h, p, 0.074, 0.09, 0.088, INK, BLUE, 8)
      jewel(x - 0.198, h, p, 0.024, 0.076, 0.078, GOLD, IVORY, 8)
      jewel(x - 0.215, h, p, 0.017, 0.058, 0.058, '#2534b0', SIG, 8)
      jewel(x - 0.233, h + 0.025, p + 0.019, 0.004, 0.015, 0.016, WHITE)
    }
    // Folded striped work towel right beside goggles (hook 15), plus forked rain capes & extra towels along the rail.
    for (const [i, a] of [[15, true], [12, false], [9, true], [6, false], [2, true]]) {
      const p = hook(i),
        h = a ? 0.835 : 0.58
      shadow(p, 0.178, 1.045, a ? 0.312 : 0.512)
      line(
        times(13, j => [x - 0.116, 1.51 + 0.09 * cos((j * PI) / 6), p + 0.086 * sin((j * PI) / 6)]),
        0.014,
        bronze,
      )
      for (let j = 0; j < 6; j++) {
        const edge = (l, r) => {
          const bot = h + (a ? 0.028 * sin(l) : 0.216 * (1 - Math.abs(l - 3) / 3)),
            spread = 0.068 + 0.118 * r
          return [x - 0.144 - (l % 2) * 0.044, 1.474 * (1 - r) + bot * r, p + ((l - 3) * spread) / 3]
        }
        const c = a ? IVORY : INDIGO2
        for (const [v, w, t] of [
          [0, 0.65, c],
          [0.65, 0.75, a ? SUN : PLUM],
          [0.75, 0.83, c],
          [0.83, 0.925, a ? TEAL : INDIGO],
          [0.925, 0.975, c],
          [0.975, 1, BRASS],
        ]) {
          const d = mixc(t, INK, 0.44)
          facet([edge(j, v), edge(j + 1, v), edge(j + 1, w), edge(j, w)], ...(j % 2 ? [t, d, d, t] : [d, t, t, d]))
        }
      }
    }
    // Constellation of punched shift tokens dangling from a brass ring (hook 14).
    const tk = hook(14)
    line(
      times(11, j => [x - 0.116, 1.515 + 0.072 * cos((j * PI) / 5), tk + 0.068 * sin((j * PI) / 5)]),
      0.012,
      bronze,
    )
    for (const [j, c] of [SUN, TEAL, RED].entries()) {
      const p = tk + 0.072 * (j - 1),
        y = 1.355 - 0.086 * j
      line([[x - 0.124, 1.47, tk], [x - 0.124, y, p]], 0.008, bronze)
      jewel(x - 0.128, y, p, 0.022, 0.074, 0.073, c, IVORY, 8)
      for (let i = 0; i < 3; i++) jewel(x - 0.15, y + 0.024 * sin(i * 2.1), p + 0.024 * cos(i * 2.1), 0.003, 0.009, 0.009, INK, INK, 5)
    }
    // Carved botanical dado band + gleaming twin-bar brass shoe rack + neatly paired alien shoes (fixed strap alignment).
    panel(x - 0.054, 0.255, 25.4, 8.7, 0.43, '#1b4554', '#2c7874')
    panel(x - 0.057, 0.478, 25.4, 8.7, 0.028, '#9d6332', GOLD)
    for (let i = 0; i < 25; i++) {
      const lz = 21.43 + i * 0.332
      line(
        [
          [x - 0.058, 0.08, lz - 0.15],
          [x - 0.058, 0.29, lz - 0.12],
          [x - 0.058, 0.44, lz],
          [x - 0.058, 0.29, lz + 0.12],
          [x - 0.058, 0.08, lz + 0.15],
        ],
        0.007,
        bronze,
      )
      bloom(x - 0.061, 0.178, lz, 0.168, '#e59268', IVORY)
    }
    // Twin-bar curved brass shoe rail with wall standoffs
    line([[x - 0.058, 0.176, 21.25], [x - 0.215, 0.176, 21.25], [x - 0.215, 0.176, 29.55], [x - 0.058, 0.176, 29.55]], 0.019, bronze)
    line([[x - 0.058, 0.125, 21.25], [x - 0.19, 0.125, 21.25], [x - 0.19, 0.125, 29.55], [x - 0.058, 0.125, 29.55]], 0.014, bronze)
    for (const sz of [22.2, 24.6, 26.8, 28.8])
      line([[x - 0.058, 0.176, sz], [x - 0.215, 0.176, sz]], 0.014, bronze)
    for (const [j, p] of [27.92, 27.46, 27.22, 26.96, 25.88, 25.64].entries()) {
      const s = j === 0 ? 1 : 0.52,
        xc = x - 0.145
      // Contact shadow under sole
      facet(
        [
          [xc - 0.08 * s, 0.121, p - 0.2 * s],
          [xc + 0.08 * s, 0.121, p - 0.2 * s],
          [xc + 0.08 * s, 0.121, p + 0.2 * s],
          [xc - 0.08 * s, 0.121, p + 0.2 * s],
        ],
        '#122c38',
      )
      spin(
        xc,
        p,
        [
          [0.122, 0.075 * s, 0.195 * s, INK],
          [0.122 + 0.046 * s, 0.08 * s, 0.205 * s, SUN],
          [0.122 + 0.072 * s, 0.074 * s, 0.196 * s, IVORY],
          [0.122 + 0.122 * s, 0.058 * s, 0.18 * s, j > 3 ? INDIGO : TEAL],
          [0.122 + 0.16 * s, 0.038 * s, 0.116 * s, j > 3 ? INDIGOD : TEALD],
          [0.122 + 0.17 * s, 0, 0, INK],
        ],
        10,
      )
      line(
        [
          [xc - 0.052 * s, 0.122 + 0.095 * s, p + 0.136 * s],
          [xc - 0.01 * s, 0.122 + 0.204 * s, p + 0.056 * s],
          [xc + 0.026 * s, 0.122 + 0.198 * s, p - 0.134 * s],
          [xc - 0.042 * s, 0.122 + 0.084 * s, p - 0.134 * s],
        ],
        s * 0.019,
        IVORY,
      )
    }
  }
  // Benches retain their 460 mm footprint, half-metre seat and clear 1.4 m break.
  for (const k of [0, 1, 2, 3, 4]) {
    const [a, b, dk] = ZON[KIND[k]],
      bx0 = XB[k] + 2
    for (const [z0, z1] of [[21.5, 25.0], [26.4, 29.2]]) {
      // Warm persimmon beveled frame + amber top chamfer
      bx(bx0 - 0.23, bx0 + 0.23, Y + 0.416, Y + 0.492, z0, z1, '#ef733d')
      bx(bx0 - 0.2, bx0 + 0.2, Y + 0.12, Y + 0.145, z0 + 0.1, z1 - 0.1, dk)
      // 5 sculpted beveled emerald-mint seat slats with dark shadow grooves between them
      for (let j = 0; j < 5; j++) {
        const sx = bx0 - 0.208 + j * 0.084
        facet(
          [[sx, 0.503, z0 + 0.028], [sx + 0.077, 0.503, z0 + 0.028], [sx + 0.077, 0.503, z1 - 0.028], [sx, 0.503, z1 - 0.028]],
          '#70ceb8',
          '#8fe3c9',
          '#c7fad8',
          '#7cdac7',
        )
        if (j < 4)
          facet(
            [
              [sx + 0.077, 0.496, z0 + 0.028],
              [sx + 0.084, 0.496, z0 + 0.028],
              [sx + 0.084, 0.496, z1 - 0.028],
              [sx + 0.077, 0.496, z1 - 0.028],
            ],
            '#174f4c',
          )
      }
      for (const z of [z0 + 0.2, z1 - 0.2]) {
        bx(bx0 - 0.2, bx0 + 0.2, Y, Y + 0.43, z - 0.042, z + 0.042, dk)
        bx(bx0 - 0.184, bx0 + 0.184, Y + 0.12, Y + 0.31, z - 0.046, z + 0.046, INK)
        box(bx0, Y + 0.356, z, 0.315, 0.022, 0.102, BRASS, true)
        // Brass-capped feet on each bench leg
        for (const sx of [-1, 1]) box(bx0 + sx * 0.16, Y + 0.028, z, 0.075, 0.056, 0.092, GOLD, true)
      }
      // Sculpted lotus emblem medallion on bench ends facing the camera (matching 01.png lower-left!)
      if (k === 3) {
        for (const [ez, dir] of [[z1, 1], [z0, -1]]) {
          const fz = ez + dir * 0.004
          facet(
            [[bx0 - 0.17, 0.42, fz], [bx0 + 0.17, 0.42, fz], [bx0 + 0.14, 0.482, fz], [bx0 - 0.14, 0.482, fz]],
            '#291a3d',
            '#291a3d',
            '#422a5a',
            '#422a5a',
          )
          // Glowing 3-petal apricot-gold lotus relief on bench end
          for (const s of [-1, 0, 1]) {
            const h = s ? 0.055 : 0.075,
              dx = s * 0.078
            facet(
              [
                [bx0, 0.426, fz + dir * 0.003],
                [bx0 + dx * 0.5 - 0.024, 0.426 + h * 0.52, fz + dir * 0.003],
                [bx0 + dx, 0.426 + h, fz + dir * 0.003],
                [bx0 + dx * 0.5 + 0.024, 0.426 + h * 0.52, fz + dir * 0.003],
              ],
              '#ff904d',
              '#ffd77d',
              '#fff7cc',
              '#ff904d',
            )
          }
        }
      }
      for (const s of [-1, 1]) panel(bx0 + s * 0.202, 0.369, (z0 + z1) / 2, z1 - z0 - 0.39, 0.094, '#884430', '#ffda6d')
      if (k === 3) {
        // Neatly tucked striped alien gym duffels inside the recessed under-seat bag cradle
        for (const s of [-1, 1]) {
          const z = s > 0 ? z1 - 0.54 : z0 + 0.54
          spin(
            bx0,
            z,
            [[0.146, 0.145, 0.202, INK], [0.208, 0.178, 0.228, INDIGO], [0.326, 0.144, 0.194, INDIGOD], [0.348, 0.112, 0.18, AMBER]],
            8,
          )
          for (const d of [-1, 1]) panel(bx0 + d * 0.181, 0.246, z, 0.074, 0.178, RUST, SUN)
        }
      }
    }
    rect([bx0 + 0.35, 20.4], [bx0 + 0.65, 30.2], Y, a)
    bx(bx0 + 0.35, bx0 + 0.65, Y + 0.012, Y + 0.02, 20.4, 20.46, dk)
  }
  // The dry lane: pale sea-glass terrazzo with crisp baked plinth/bench shadows,
  // sweeping teal-and-dual-gold inlaid stripes and dappled warm/aqua skylight pools.
  {
    const floor = (x, z) => [x, 0.009, z],
      lo = -58.518,
      hi = -56.67
    const xs = [lo, lo + 0.155, -57.96, -57.64, -57.504, -57.03, hi]
    for (let j = 0; j < 19; j++) {
      const z = 21 + j * 0.46
      const tile = (i, t) => {
        const gap = t >= 9 && t <= 11
        return [
          i === 0
            ? '#9e5b34'
            : i === 1
              ? '#ffdf9e'
              : i < 4
                ? '#b4d8d4'
                : gap
                  ? '#a2c9c2'
                  : i === 4
                    ? '#4d546d'
                    : i === 5
                      ? '#352c4b'
                      : '#6da396',
          '#bddad8',
        ][i === 2 && t % 2 ? 1 : 0]
      }
      for (let i = 0; i < 6; i++)
        facet(
          [floor(xs[i], z), floor(xs[i + 1], z), floor(xs[i + 1], z + 0.46), floor(xs[i], z + 0.46)],
          tile(i, j),
          tile(i + 1, j),
          tile(i + 1, j + 1),
          tile(i, j + 1),
        )
      // Sweeping turquoise inlaid ribbon flanked by crisp golden brass edge seams
      for (const s of [0, 1]) {
        const at = (t, r) => [lo + 0.13 + s * 0.75 + 0.032 * sin(0.98 * t) + r, 0.012, 21 + 0.46 * t]
        for (const [l, h, c] of [[-0.012, 0, BRASS], [0, 0.052, TEALD], [0.052, 0.065, GOLD]])
          facet([at(j, l), at(j, h), at(j + 1, h), at(j + 1, l)], c)
      }
      // Clean terrazzo mineral chips (trimmed count, crisper readable scale)
      for (let i = 0; i < 7; i++) {
        const x = lo + 0.21 + randomAt(j * 33 + i) * 0.59,
          p = z + 0.43 * randomAt(j * 17 + i + 52),
          r = 0.008 + 0.011 * randomAt(j * 64 + i)
        facet([[x, 0.011, p - r], [x + r, 0.011, p], [x, 0.011, p + r]], i % 3 ? '#8eb6b8' : '#fff8cf')
      }
      // Dappled warm apricot & swimming aqua light pools cast from the skylight baffles
      const x = lo + 0.33 + 0.21 * sin(j * 1.63),
        c = j % 2 ? '#ffedb8' : '#9afef0'
      for (let i = 0; i < 8; i++) {
        const p = t => [x + 0.128 * sin((t * PI) / 4), 0.011, z + 0.19 + 0.185 * cos((t * PI) / 4) + 0.05 * sin((t * PI) / 4)]
        facet([[x, 0.011, z + 0.19], p(i), p(i + 1)], c, '#bad9d7', '#bad9d7')
      }
    }
  }
  // Folded striped towel stack on the far bench + framed aqua "← SHOWERS" blade sign with brass hangers & droplet emblem.
  {
    for (let j = 0; j < 3; j++) {
      const y = 0.536 + j * 0.068
      box(-57.3, Y + y, 24.75, 0.34, 0.062, 0.38, IVORY)
      for (let i = 0; i < 3; i++) box(-57.24 - 0.038 * i, Y + y, 24.75, 0.025, 0.065, 0.388, [SUN, TEAL, SUN][i])
    }
    // Physical beveled casing, twin brass suspension rods & sculpted water-droplet emblem for "← SHOWERS"
    const sx = -56.736,
      sy = 1.934,
      sz = 21.15
    bx(sx - 0.86, sx + 0.86, Y + sy - 0.195, Y + sy + 0.195, sz - 0.032, sz - 0.004, '#065d68')
    for (const rx of [sx - 0.62, sx + 0.62])
      line([[rx, sy + 0.195, sz - 0.018], [rx, 3.92, sz - 0.018]], 0.014, bronze)
    // Brass border trim around sign face + sculpted glowing droplet icon at left/right end
    line(
      [
        [sx - 0.86, sy - 0.195, sz],
        [sx + 0.86, sy - 0.195, sz],
        [sx + 0.86, sy + 0.195, sz],
        [sx - 0.86, sy + 0.195, sz],
        [sx - 0.86, sy - 0.195, sz],
      ],
      0.016,
      bronze,
      [0, 0, 1],
    )
    jewel(sx - 0.76, sy - 0.025, sz + 0.018, 0.048, 0.052, 0.016, AQUA2, WHITE, 7)
    facet([[sx - 0.8, sy - 0.01, sz + 0.022], [sx - 0.72, sy - 0.01, sz + 0.022], [sx - 0.76, sy + 0.09, sz + 0.022]], AQUA2, AQUA2, WHITE)
    sign('←  Showers', sx + 0.04, Y + sy, sz + 0.004, 1.52, 0.31, '#087f87', PI, IVORY)
  }
}
