// The free-meals serving line: fascia and boards, hood, food and back bar, and the seed-pod chandelier.
import {cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildServingLine({
  box,
  teal,
  gold,
  navy,
  brass,
  emblem,
  silk,
  rod,
  gem,
  sides,
  tri,
  ember,
  coral,
  bark,
  line,
  cream,
  blade,
  jade,
  lime,
  sea,
  disc,
  plum,
  turn,
  paintInto,
  shade,
  quad,
  aqua,
  room,
  steam,
}) {
  // ======================================================================================
  // 7. RIGHT SERVING LINE: FREE MEALS FASCIA, SOUP/HOT/GREENS BOARDS, HOOD, FOOD & BACK BAR
  // ======================================================================================
  // Counter pass deck & sunlit gold nosing.
  box(-45.39, 1.57, 7.059, 9.96, 0.069, 0.175, teal, true)
  box(-45.39, 1.605, 6.969, 9.96, 0.024, 0.028, gold, true)
  // Unified ink-blue enamel fascia flanking the unobstructed FREE MEALS kit sign (-47.1..-43.7).
  box(-48.75, 1.28, 7.055, 3.3, 0.54, 0.024, navy, true)
  box(-42.05, 1.28, 7.055, 3.3, 0.54, 0.024, navy, true)
  // Brass top & bottom fascia moldings spanning the entire serving counter.
  box(-45.39, 1.525, 7.035, 9.96, 0.026, 0.024, brass, true)
  box(-45.39, 1.035, 7.035, 9.96, 0.026, 0.024, brass, true)
  // Radiant golden sprouting-bowl-with-sunburst emblem beside FREE MEALS (in the empty right margin).
  emblem(-44.04, 1.25, 7.042, 0.125, true)
  // Copper & teal overhead hood with recessed warm apricot under-hood glow strip.
  box(-45.39, 2.89, 7.71, 10.07, 0.135, 1.35, teal, true)
  box(-45.39, 2.831, 7.018, 10.07, 0.044, 0.062, brass, true)
  box(-45.39, 2.796, 7.048, 10.07, 0.026, 0.038, silk, true)
  // Double brass tray slide rails on teal-and-brass brackets along the queue side.
  for (const z of [6.64, 6.795]) {
    rod([-50.43, 1.061, z], [-40.37, 1.061, z], 0.025, brass, silk, 0.025, 7)
    for (let k = 0; k < 9; k++) {
      const x = -50.39 + 1.24 * k
      rod([x, 0.984, z], [x, 1.084, z], 0.033, teal, brass)
      gem(x, 1.09, z, 0.034, 0.022, 0.034, brass, gold, silk, 6)
    }
  }
  // Four suspended station menu boards (SOUP, HOT, GREENS, BAKES) with 3D color-coded icons,
  // fluted brass heat lamps, angled glass sneeze guards & tidy back-bar kitchen shelves.
  for (let i = 0; i < 4; i++) {
    const x = -49.2 + i * 2.5
    // Wider beveled brass & dark-teal surround leaves the centered 1.5m kit text 100% clear
    // while giving crisp side margins for 3D color-coded food icons!
    box(x, 2.406, 7.488, 1.98, 0.54, 0.048, brass, true)
    box(x, 2.41, 7.46, 1.91, 0.48, 0.012, navy, true)
    // 3D sculpted color-coded food icons on the board side margins (z = 7.445).
    const iz = 7.445
    if (i === 0) {
      // SOUP: golden steaming bowl on the left margin.
      emblem(x - 0.78, 2.4, iz, 0.085, false)
    } else if (i === 1) {
      // HOT: vermilion steaming pot with three golden steam curls on left margin.
      for (const s of sides) {
        tri([x - 0.78 + s * 0.09, 2.37, iz], [x - 0.78, 2.37, iz], [x - 0.78 + s * 0.055, 2.3, iz], ember, coral, brass)
        tri([x - 0.78, 2.37, iz], [x - 0.78, 2.29, iz], [x - 0.78 + s * 0.055, 2.3, iz], coral, ember, bark)
      }
      for (let k = -1; k <= 1; k++)
        line(
          [[x - 0.78 + k * 0.036, 2.4, iz], [x - 0.78 + k * 0.036 + 0.015, 2.46, iz], [x - 0.78 + k * 0.036 - 0.012, 2.52, iz]],
          0.011,
          gold,
          cream,
          4,
        )
    } else if (i === 2) {
      // GREENS: bright lime & emerald twin folded leaves flanking BOTH margins!
      for (const s of sides) {
        const gx = x + s * 0.8
        blade([gx, 2.32, iz], [gx - 0.055, 2.52, iz], [0.032, 0.015, 0], [0, 0, -0.012], teal, jade, lime)
        blade([gx, 2.32, iz], [gx + 0.065, 2.48, iz], [0.028, -0.014, 0], [0, 0, -0.012], sea, '#74cf40', lime)
      }
    } else {
      // BAKES: golden swirl roll icon on left margin.
      disc(x - 0.78, 2.4, iz, 0.085, 0.085, gold, 10)
      disc(x - 0.78, 2.4, iz - 0.005, 0.052, 0.052, plum, 8)
    }
    // Copper suspension rods & fluted brass pendant heat lamps.
    for (const s of sides) {
      const u = x + s * 0.82
      rod([u, 2.67, 7.484], [u, 2.897, 7.484], 0.017, bark, brass)
      const a = x + s * 0.94
      rod([a, 2.85, 7.198], [a, 2.36, 7.198], 0.019, brass, gold)
      turn(
        a,
        2.275,
        7.198,
        [[-0.068, 0, cream], [-0.04, 0.2, silk], [-0.004, 0.225, gold], [0.082, 0.092, '#ffbe3b'], [0.148, 0.055, '#9c381c']],
        10,
      )
    }
    // Clear angled glass sneeze guard with subtle aqua tint & specular diagonal glints.
    const v = 6.937
    paintInto(shade)
    quad([x - 1.2, 1.628, v], [x + 1.17, 1.628, v], [x + 1.17, 1.948, v], [x - 1.2, 1.948, v], aqua, aqua, cream, cream, 0.08)
    for (const dx of [-1.14, -0.92, 0.38]) {
      const u = x + dx
      quad([u, 1.63, v], [u + 0.062, 1.63, v], [u + 0.212, 1.945, v], [u + 0.16, 1.945, v], cream, cream, cream, cream, 0.29)
    }
    paintInto(room)
    rod([x - 1.22, 1.61, v], [x - 1.22, 1.96, v], 0.014, brass, gold)
    gem(x - 1.22, 1.965, v, 0.024, 0.024, 0.024, brass, gold, cream, 5)
    rod([x - 1.22, 1.955, v], [x + 1.23, 1.955, v], 0.01, silk)
    // Back-bar kitchen shelves, cubbies, stacked cream crockery, herb jars & hanging copper pans.
    for (let j = 0; j < 3; j++) {
      const h = 1.888 + 0.287 * j
      box(x, h, 8.51, 2.462, 0.042, 0.545, bark)
      box(x, h, 8.22, 2.462, 0.018, 0.026, brass, true)
      if (j === 2) box(x, h - 0.03, 8.32, 2.2, 0.016, 0.024, silk, true)
      box(x - 1.184, h + 0.138, 8.48, 0.082, 0.279, 0.545, '#5a3544')
      for (let k = 0; k < 4; k++) {
        const u = x - 0.827 + k * 0.56
        if ((k + j) % 3 === 0) {
          box(u, h + 0.126, 8.44, 0.32, 0.198, 0.345, [sea, bark, '#df6743'][j])
          box(u, h + 0.14, 8.26, 0.12, 0.06, 0.02, gold, true)
        } else {
          turn(
            u,
            h + 0.021,
            8.497,
            [[0, 0.132, teal], [0.085, 0.18, cream], [0.092, 0.135, bark], [0.154, 0.175, silk], [0.158, 0, cream]],
            8,
          )
        }
      }
    }
    // Hanging copper saucepans on a back brass pot rail.
    rod([x - 1.1, 2.72, 8.14], [x + 1.1, 2.72, 8.14], 0.014, brass, gold)
    for (const dx of [-0.52, 0.44]) {
      rod([x + dx, 2.72, 8.14], [x + dx, 2.58, 8.14], 0.009, gold)
      turn(x + dx, 2.46, 8.14, [[0, 0.12, bark], [0.04, 0.135, ember], [0.11, 0.13, brass], [0.12, 0, gold]], 8, 0.38)
    }
  }
  // Three gleaming golden-yellow pumpkin soup kettles with fitted lids, brass side handles, ladles & steam.
  for (let i = 0; i < 3; i++) {
    const x = -50.08 + i * 0.553,
      z = 7.16
    turn(
      x,
      1.613,
      z,
      [
        [0, 0.148, bark],
        [0.03, 0.188, brass],
        [0.248, 0.205, gold],
        [0.262, 0.218, silk],
        [0.272, 0.222, '#cf5d17'],
        [0.328, 0.125, gold],
        [0.344, 0, cream],
      ],
      10,
    )
    // Domed lid knob + paired brass side loop handles.
    gem(x, 1.98, z, 0.058, 0.052, 0.06, bark, gold, cream, 6)
    for (const s of sides)
      line([[x + s * 0.19, 1.82, z], [x + s * 0.255, 1.8, z], [x + s * 0.245, 1.72, z], [x + s * 0.19, 1.72, z]], 0.013, bark, gold, 4)
    // Protruding soup ladle handle with curved hook.
    line([[x + 0.14, 1.87, z], [x + 0.27, 2.04, z], [x + 0.31, 2.03, z]], 0.018, brass, cream, 5)
    steam(x - 0.11, 1.955, z, 1.4)
  }
  // Plant-grown food wells:
  //   0..1 HOT (vermilion pans: golden saffron curls + crisp purple dumplings)
  //   2..4 GREENS (emerald bins visible right beside cloche server: ruffled greens, fuchsia starfruit, orange blossoms)
  //   5..7 Continuation bins down the counter.
  const wells = [
    [-47.24, 0.56, 'saffron', ember],
    [-46.6, 0.56, 'dumpling', ember],
    [-45.22, 0.46, 'greens', sea],
    [-44.72, 0.46, 'starfruit', sea],
    [-44.22, 0.46, 'blossoms', sea],
    [-43.18, 0.54, 'greens', sea],
    [-42.31, 0.54, 'blossoms', sea],
    [-41.52, 0.54, 'dumpling', ember],
  ]
  for (const [x, w, kind, panCol] of wells) {
    box(x, 1.647, 7.204, w, 0.088, 0.412, panCol, true)
    box(x, 1.687, 7.199, w + 0.018, 0.019, 0.426, silk, true)
    for (let i = 0; i < 12; i++) {
      const u = x - w * 0.36 + (i % 4) * (w * 0.24) + 0.012 * cos(i),
        v = 7.062 + 0.118 * Math.floor(i / 4)
      const h = 1.734 + 0.046 * (i % 3 === 0) + 0.024 * sin(i * 1.47)
      if (kind === 'greens') {
        for (const s of sides)
          blade([u, 1.694, v], [u + 0.094 * s, h + 0.145, v + 0.068], [0.022, -0.042, 0.088], [0.014, 0.068, 0], teal, '#66cc28', lime)
      } else if (kind === 'starfruit') {
        // Vivid fuchsia 5-pointed starfruit slices with creamy-lemon star cores.
        const ring = (k, r) => [u + r * cos((k * tau) / 10), h + r * sin((k * tau) / 10), v + 0.34 * r * sin((k * tau) / 10)]
        for (let k = 0; k < 10; k++)
          quad(
            ring(k, 0.025),
            ring(k, k % 2 ? 0.046 : 0.094),
            ring(k + 1, k % 2 ? 0.094 : 0.046),
            ring(k + 1, 0.025),
            '#d11867',
            '#ff5ea2',
            cream,
            '#d11867',
          )
      } else if (kind === 'saffron') {
        // Coiled golden saffron curls!
        const ring = (k, r) => [u + r * cos((k * tau) / 12), h + r * sin((k * tau) / 12), v + 0.34 * r * sin((k * tau) / 12)]
        for (let k = 0; k < 12; k++)
          quad(
            ring(k, 0.024),
            ring(k, k % 2 ? 0.055 : 0.088),
            ring(k + 1, k % 2 ? 0.088 : 0.055),
            ring(k + 1, 0.024),
            ember,
            gold,
            silk,
            ember,
          )
      } else if (kind === 'dumpling') {
        // Plump pleated amethyst-to-lavender dumplings with cream highlight crests!
        gem(u, h, v, 0.076, 0.068, 0.082, plum, '#ab49de', '#ff94d6', 6)
        line([[u - 0.052, h + 0.04, v], [u, h + 0.065, v - 0.01], [u + 0.052, h + 0.04, v]], 0.011, cream, silk, 4)
      } else {
        // Orange blossom & tangerine petal clusters!
        gem(u, h, v, 0.068, 0.062, 0.072, ember, '#ff8c32', '#ffdd78', 5)
        for (const s of sides)
          blade([u, h, v], [u + 0.075 * s, h + 0.085, v - 0.035], [0.02, -0.02, 0.04], [0, 0.03, 0], ember, coral, gold)
      }
    }
    if (kind === 'saffron' || kind === 'dumpling') steam(x, 1.84, 7.12, 1.25)
  }
  // Clean cream tray stacks: far end (-50.13) AND near-right counter edge (-43.78, visible right margin).
  for (let j = 0; j < 7; j++) {
    box(-50.129, 1.615 + 0.031 * j, 7.639, 0.49, 0.023, 0.37, j % 2 ? cream : silk, true)
  }
  for (let j = 0; j < 11; j++) {
    const h = 1.615 + 0.029 * j
    box(-43.78, h, 7.11, 0.41, 0.02, 0.34, j % 2 ? cream : '#f5e2ba', true)
    box(-43.78, h - 0.011, 7.11, 0.39, 0.005, 0.32, bark, true)
  }
}

export function buildSeedChandelier({line, brass, gold, rod, gem, bark, silk, lantern, blade, teal, jade, lime, berry, shadow}) {
  // ======================================================================================
  // 9. SERVERY SEED-POD CHANDELIER: faceted pod, orbiting fruit lanterns, brass ring, four cables
  // ======================================================================================
  {
    const cx = -46.4,
      cz = 5.55,
      cy = 3.72
    // Four taut cables to ceiling hooks, joined by a brass hoop that carries the satellites.
    const hoop = Array.from({length: 13}, (_, i) => [cx + 0.98 * cos((tau * i) / 12), cy + 0.5, cz + 0.98 * sin((tau * i) / 12)])
    line(hoop, 0.02, brass, gold, 4)
    for (let i = 0; i < 4; i++) {
      const a = (tau * (i + 0.5)) / 4,
        p = [cx + 0.98 * cos(a), cy + 0.5, cz + 0.98 * sin(a)]
      rod(p, [cx + 0.3 * cos(a), 5.08, cz + 0.3 * sin(a)], 0.014, brass, gold)
      gem(cx + 0.3 * cos(a), 5.04, cz + 0.3 * sin(a), 0.05, 0.035, 0.05, bark, brass, silk, 5)
    }
    // Central cut-crystal pod with a crown and finial, hung on a short stem.
    rod([cx, cy + 0.62, cz], [cx, 5.08, cz], 0.02, brass, gold)
    lantern(cx, cy, cz, 0.46, 0.62)
    // Six satellite fruit lanterns on curved arms, alternating peach and hot-pink, with leaf tassels.
    for (let i = 0; i < 6; i++) {
      const a = (tau * i) / 6,
        x = cx + 0.98 * cos(a),
        z = cz + 0.98 * sin(a),
        h = cy - 0.22 - 0.1 * (i % 2)
      line(
        [[cx, cy + 0.26, cz], [cx + 0.5 * cos(a), cy + 0.5, cz + 0.5 * sin(a)], [x, cy + 0.5, z], [x, h + 0.3, z]],
        0.014,
        brass,
        silk,
        4,
      )
      lantern(x, h, z, 0.17, 0.25, i % 2 === 0)
      blade(
        [x, h + 0.4, z],
        [x + 0.3 * cos(a), h + 0.02, z + 0.3 * sin(a)],
        [0.02, 0.05, 0.02],
        [0, -0.04, 0],
        teal,
        i % 2 ? '#66cc28' : jade,
        lime,
      )
    }
    // Hanging jewelled drops under the pod.
    for (let i = 0; i < 5; i++) {
      const a = (tau * i) / 5,
        x = cx + 0.22 * cos(a),
        z = cz + 0.22 * sin(a)
      rod([x, cy - 0.62, z], [x, cy - 0.9 - 0.12 * (i % 2), z], 0.008, brass, gold)
      gem(x, cy - 1.0 - 0.12 * (i % 2), z, 0.06, 0.08, 0.06, berry, '#ff8c32', silk, 5)
    }
    shadow(cx, 0.02, cz, 0.8, 0.8, 0.14)
  }
}
