// Crew lounge side of the Spine Street junction: transfer wall and lounge doorway, coral-lit freight shutter, crew desk with
// planters, mascot bench and route mural, and the floor reflections and shadows.
import {mix, PI, STEEL, COOL, CREAM} from '../sectors-and-lanes.mjs'
import {cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle} from '../../../core/lists.mjs'

export function buildCrewLounge(kit) {
  const {dark, iron, cobalt, gold, hot, red, milk, light, local, head, emblem} = kit
  {
    const f = local(-43.5, 39.59)
    const {rect, disc, front, panel, oct, cyl, leaf, gem} = f
    for (let i = 0; i < 6; i++) {
      const u = -3.75 + i * 1.5,
        c = i % 2 ? '#323c84' : '#2b3472'
      rect(u, 1.97, 0.011, 1.49, 3.52, [dark, iron, c, '#202458'])
      if (i % 2)
        front([[u - 0.4, 3.54], [u + 0.4, 3.54], [u + 1.06, 0.96], [u - 1.02, 0.96]], 0.018, ['#b36368', '#874d68', iron, c])
      rect(u, 3.6, 0.054, 0.84, 0.084, '#ffd684')
      rect(u, 0.47, 0.05, 1.5, 0.16, gold)
    }
    // Friendly gear-and-wave mural emblem + 3 bold yellow directional chevrons
    emblem(f, -1.1, 1.9, 0.084, 0.9)
    for (let i = 0; i < 3; i++) {
      const u = 0.32 + i * 0.57
      for (const s of [-1, 1])
        front([[u, 1.74], [u - 0.42, 1.74 + s * 0.58], [u - 0.06, 1.74 + s * 0.58], [u + 0.37, 1.74]], 0.078, gold)
    }
    // Warmed Crew Lounge / Service doorway with glowing amber transom & flanking potted glowing greenery
    rect(3.345, 1.34, 0.025, 1.72, 2.68, '#ffcf7c')
    panel(oct(3.345, 1.3, 1.48, 2.48, 0.12), 0.064, 0.055, cobalt, 0.096)
    rect(3.345, 2.62, 0.072, 1.4, 0.14, '#ffe7a8')
    rect(3.345, 1.58, 0.075, 0.34, 0.36, gold)
    rect(3.85, 1.27, 0.085, 0.11, 0.34, gold)
    for (let i = 0; i < 4; i++) rect(3.32, 2.92 + i * 0.115, 0.066, 1.08, 0.078, dark)
    // Potted glowing alien foliage tucked flush on both sides of doorway (v <= .22, zero lane intrusion!)
    for (const pu of [2.28, 4.34]) {
      cyl(pu, 0.25, 0.16, 0.2, 0.46, '#854b44', 8)
      for (let i = 0; i < 5; i++) {
        const ang = -0.6 + i * 0.32
        leaf(
          [pu, 0.47, 0.16],
          [pu + 0.2 * sin(ang), 0.82 + 0.08 * (i % 2), 0.18 + 0.05 * cos(ang)],
          [pu + 0.34 * sin(ang), 1.1 + 0.1 * (i % 2), 0.2],
          0.11,
          '#1e766e',
          '#49d494',
          '#ffbe7a',
        )
      }
      gem(pu, 0.95, 0.2, 0.052, '#ffe07a')
    }
    // Chunky orange-framed convex safety mirror reflecting the curved tunnel
    for (const [r, v, c] of [[0.85, 0.052, hot], [0.76, 0.062, dark], [0.69, 0.078, '#6c8fd4']])
      disc(-3.46, 2.66, v, r, c, 16)
    front([[-4.03, 2.42], [-3.48, 2.72], [-3.0, 2.31], [-3.42, 2.05]], 0.087, ['#5c51a0', milk, '#d1576c', dark])
    rect(-3.41, 2.76, 0.098, 0.9, 0.064, COOL)
  }

  // 7) RIGHT FAR SERVICE BAY: warm coral-lit freight shutter, latched totes, sink & mop rack
  {
    const {box, rect, front, rod, panel, oct, tube} = local(-28.68, 24.15, -PI / 2)
    for (const s of [-1, 1]) {
      const u = 1.53 * s
      rect(u, 1.73, 0.004, 3.05, 3.34, [iron, dark, '#bd6f55', '#ffa45c'])
      panel(oct(u, 2.95, 2.98, 0.79, 0.037), 0.76, 0.72, '#514666', 0.075)
      for (let i = 0; i < 7; i++) {
        const a0 = u - 1.43 + 0.39 * i
        front([[a0, 2.69], [a0 + 0.23, 2.69], [a0 + 0.49, 3.2], [a0 + 0.26, 3.2]], 0.772, gold)
      }
      rect(u, 2.465, 0.71, 1.52, 0.1, milk)
    }
    for (const u of [-3, 0, 3]) box(u, 1.61, 0.35, 0.13, 3.22, 0.82, iron)
    for (let i = 0; i < 3; i++) {
      const h = 0.312 + i * 0.69
      box(-1.55, h, 0.42, 2.36, 0.092, 0.72, iron)
      for (const u of [-2.09, -0.96]) {
        box(u, h + 0.31, 0.435, 0.9, 0.485, 0.615, i % 2 ? '#ef4a7a' : '#f05d48')
        box(u, h + 0.555, 0.44, 0.95, 0.108, 0.655, gold)
        rect(u, h + 0.365, 0.756, 0.32, 0.084, dark)
        rect(u, h + 0.365, 0.762, 0.2, 0.042, CREAM)
      }
    }
    box(1.21, 0.885, 0.41, 1.66, 0.31, 0.71, STEEL)
    tube(
      [[0.94, 1.04, 0.39], [0.94, 1.65, 0.39], [1.1, 1.81, 0.39], [1.41, 1.81, 0.39], [1.56, 1.65, 0.39], [1.56, 1.39, 0.39]],
      0.036,
      STEEL,
    )
    rod([1.56, 1.49, 0.39], [1.56, 1.38, 0.39], 0.06, gold, 6)
    for (const u of [0.51, 1.92]) box(u, 0.466, 0.61, 0.074, 0.845, 0.086, iron)
    for (const u of [2.28, 2.63]) {
      rod([u, 0.45, 0.42], [u, 2.18, 0.42], 0.034, gold, 6)
      rod([u, 0.2, 0.42], [u, 0.54, 0.42], 0.155, milk, 7, 0.07)
    }
  }

  // 8) CREW DESK, APRICOT DISPATCHER, GLOWING GREENERY PLANTERS, MASCOT BENCH & ROUTE MURAL
  {
    const f = local(-38.4, 35.39)
    const {panel, oct, rect, disc, box, cyl, gem} = f
    panel(oct(0, 0.57, 2.4, 0.96, 0.1), 0.145, 0.176, '#444682', 0.09)
    emblem(f, -0.15, 0.585, 0.158, 0.325)
    rect(0, 1.035, 0.17, 2.4, 0.08, '#ffc47c')
    for (const u of [-1.07, 1.07]) rect(u, 0.56, 0.17, 0.048, 0.7, hot)
    // Glowing cyan crew terminal screen on left of counter
    box(-0.92, 1.27, -0.18, 0.38, 0.3, 0.08, iron)
    rect(-0.92, 1.27, -0.135, 0.32, 0.22, '#5efff6')
    // Shift card racks, lidded crew drink & tiny matching toy tugger on counter
    for (const u of [0.63, 0.86, 1.08]) {
      box(u, 1.265, -0.135, 0.19, 0.29, 0.15, CREAM)
      rect(u, 1.33, -0.048, 0.12, 0.035, hot)
      disc(u, 1.22, -0.045, 0.028, iron, 6)
    }
    cyl(-0.28, 1.22, -0.11, 0.075, 0.21, '#ed557c', 8)
    cyl(-0.28, 1.35, -0.11, 0.088, 0.05, CREAM, 8)
    box(-0.58, 1.2, -0.08, 0.26, 0.12, 0.18, hot)
    box(-0.58, 1.3, -0.08, 0.25, 0.055, 0.17, gold)
    for (const u of [-0.66, -0.5]) disc(u, 1.16, 0.02, 0.045, dark, 7)
    // Exuberant Apricot Alien Dispatcher waving a glowing golden paddle (peopleB)
    const d = local(-38.4, 35.39, 0, 'peopleB')
    d.oval(0.57, 1.34, -0.72, 0.3, 0.42, 0.23, cobalt, 9)
    d.rod([0.72, 1.33, -0.71], [1.07, 1.58, -0.48], 0.092, cobalt, 7, 0.062)
    d.rod([1.07, 1.52, -0.48], [1.15, 1.95, -0.47], 0.026, hot, 6)
    d.oval(1.14, 1.87, -0.48, 0.128, 0.175, 0.074, gold, 8)
    d.disc(1.14, 1.88, -0.392, 0.092, milk, 8, 0.132)
    head(d, 0.54, 1.69, -0.72, 0.256, '#ffb060', -1, 2)
  }
  // Plush coral Crew Lounge bench with discarded smiling yellow mascot head + headphones
  {
    const f = local(-33.68, 32.76, -0.69)
    f.panel(f.oct(0, 0.5, 2.24, 0.22, 0.05), 0.3, 0.64, '#e86f8c', 0.08)
    f.oval(0, 0.95, 0, 0.39, 0.385, 0.35, gold, 10)
    emblem(f, 0, 0.98, 0.32, 0.295)
    for (const s of [-1, 1]) {
      f.oval(s * 0.35, 0.88, 0.06, 0.12, 0.148, 0.148, iron, 7)
      f.disc(s * 0.39, 0.88, 0.14, 0.065, gold, 6)
    }
  }
  // Warm Crew Lounge route & shape mural board tucked cleanly behind the bench & planters
  {
    const {panel, oct, rect, disc, front, rod} = local(-31.6, 34.9, -0.78)
    panel(oct(0, 1.96, 2.45, 1.52, 0.08), 0.12, 0.1, '#5d4b7a', 0.07)
    rect(0, 1.96, 0.128, 2.24, 1.32, '#f7f1e2')
    rect(0, 2.67, 0.14, 1.65, 0.09, '#ffe08e')
    // Connecting grey route lines + 6 colorful sector geometric chips (triangle, square, circle, diamond, star)
    rod([-0.72, 2.22, 0.135], [0.74, 2.22, 0.135], 0.018, '#9ea8be', 4)
    rod([-0.56, 1.68, 0.135], [0.62, 1.68, 0.135], 0.018, '#9ea8be', 4)
    rod([0, 2.22, 0.135], [0, 1.68, 0.135], 0.018, '#9ea8be', 4)
    front([[-0.88, 2.04], [-0.56, 2.04], [-0.72, 2.38]], 0.142, red)
    rect(0, 2.22, 0.142, 0.28, 0.28, cobalt)
    disc(0.74, 2.22, 0.142, 0.15, gold, 10)
    front([[-0.7, 1.68], [-0.56, 1.84], [-0.42, 1.68], [-0.56, 1.52]], 0.142, '#46cf74')
    disc(0, 1.68, 0.142, 0.14, '#a366eb', 8)
    front([[0.46, 1.54], [0.78, 1.54], [0.62, 1.86]], 0.142, '#ff6699')
  }
  // Sculpted glowing alien greenery in both Crew Lounge planters (folded jade leaves + luminous peach tips!)
  for (const z of [30.3, 38.1]) {
    const {rod, box, leaf, gem} = local(-33.4, z)
    box(0, 0.52, 0.905, 4.22, 0.08, 0.075, hot)
    box(0, 0.58, 0.915, 4.1, 0.03, 0.04, '#ffd888')
    for (let i = 0; i < 9; i++) {
      const u = -1.72 + 0.43 * i,
        h = 1.48 + 0.66 * (1 + sin(i * 6.89 + z)),
        v = 0.52 + 0.12 * sin(i)
      const c0 = ['#1d6e68', '#278b6e', '#195b70'][i % 3],
        c1 = ['#46c486', '#62e59a', '#30a8ab'][i % 3]
      // Faceted folded jade crystal-tree crown with luminous warm-peach tips
      rod([u, 0.52, v], [u, h * 0.72, v], 0.05, c0, 5, 0.33)
      rod([u, h * 0.72, v], [u + 0.06, h, v], 0.33, c1, 5, 0.08)
      rod([u + 0.06, h, v], [u + 0.08, h + 0.19, v], 0.08, '#ffbe86', 5, 0.008)
      // Side splayed folded blades & glowing peach/lemon fruit buds
      for (const sd of [-1, 1]) {
        leaf([u, 0.68, v], [u + sd * 0.24, h * 0.62, v + 0.12], [u + sd * 0.42, h * 0.82, v + 0.16], 0.14, c0, c1, '#ffd294')
      }
      if (i % 2 === 0) gem(u + 0.08, h + 0.21, v, 0.06, '#ffe696', 1.2)
    }
  }

  // 9) JUNCTION FLOOR REFLECTIONS, BOLLARDS & CRISPLY GROUNDED SHADOWS
  //    All flush/below the existing +4 mm road paint so lanes & markings stay 100% crisp.
  {
    const {pool, floor, cyl} = local(0, 0)
    const road = '#393950',
      path = '#b8c0e0',
      slate = '#54516d'
    const paving = (x0, x1, z0, z1, y, c) =>
      floor([[x0, -z0], [x1, -z0], [x1, -z1], [x0, -z1]], y, c)
    for (let i = 0; i < 10; i++) {
      const z = 22 + i * 1.48,
        glow = i % 3 ? '#4a435e' : '#705468'
      paving(-44.466, -41.724, z, z + 1.48, 0.128, [road, glow, road, road])
      paving(-41.29, -39.74, z, Math.min(36.2, z + 1.463), 0.129, [path, light(path, 0.2), path, '#8999cb'])
      if (i % 2) for (const u of [-43.852, -42.41]) paving(u, u + 0.046, z + 0.14, z + 1.31, 0.129, '#4a435a')
    }
    for (const [x, z, w, d] of [[-39.592, 22, 1.59, 13.37], [-38, 18.2, 9.14, 9.69], [-38, 28.5, 9.16, 6.84], [-45.56, 28, 1.02, 8.52]]) {
      const y = x === -39.592 || x === -45.56 ? 0.087 : 0.082
      paving(x, x + w, z, z + d, y, '#302e46')
      for (let i = 0; i < w; i += 1.52)
        for (let j = 0; j < d; j += 1.54) {
          const k = sin(i + 2 * j) * 0.5 + 0.5
          paving(x + i, x + Math.min(w, i + 1.501), z + j, z + Math.min(d, j + 1.522), y + 0.001, [
            slate,
            mix(slate, '#826476', 0.52 * k),
            mix(slate, '#686f8e', k),
            slate,
          ])
        }
    }
    // Paired cobalt 3-toe alien bootprints along the pedestrian walkway
    for (const z of [26.7, 30.2, 33.7])
      for (const s of [-1, 1]) {
        const x = -40.5 + s * 0.26,
          v = -z - (s > 0 ? 0.35 : 0)
        floor(
          aroundCircle(9, t => [x + 0.115 * cos(t), v + 0.154 * sin(t)]),
          0.14,
          cobalt,
        )
        for (const j of [-1, 0, 1])
          floor(
            aroundCircle(6, t => [x + 0.084 * j + 0.037 * cos(t), v - 0.203 + 0.041 * sin(t)]),
            0.14,
            cobalt,
          )
      }
    // Radiant cyan hero-pump bounce pool, warm Crew Desk glow pool & right shutter amber bounce
    pool(-38.05, 0.094, -26.68, 1.85, 1.42, '#1df4ec', slate, 14)
    pool(-38.12, 0.096, -26.68, 0.92, 0.72, '#88ffff', '#1df4ec', 12)
    pool(-38.54, 0.096, -35.28, 1.72, 0.96, '#e89262', slate, 12)
    pool(-30.1, 0.091, -24.6, 1.65, 1.55, '#d47f5a', slate, 12)
    // Foreground cobalt bollards with bolted flange collars, white reflective band, chamfered lemon caps & long cast shadows
    for (let i = 0; i < 5; i++) {
      const z = 24.2 + i * 2.4
      cyl(-41.5, 0.306, -z, 0.148, 0.076, '#1f3c96', 8)
      cyl(-41.5, 0.41, -z, 0.095, 0.18, cobalt, 8)
      cyl(-41.5, 1.276, -z, 0.102, 0.1, gold, 8, 0.066)
      floor(
        [[-41.43, -z - 0.075], [-41.43, -z + 0.075], [-40.42, -z + 0.68], [-40.36, -z + 0.56]],
        0.142,
        ['#465688', '#586192', '#9ca9cf', '#a2add4'],
      )
      for (const s of [-1, 1]) cyl(-41.5 + s * 0.1, 0.36, -z - 0.054, 0.02, 0.042, STEEL, 5)
    }
    // Flush drain grate slots along the tugger siding
    for (let i = 0; i < 5; i++) paving(-45.49, -44.816, 31.79 + i * 0.101, 31.838 + i * 0.101, 0.099, dark)
  }
}
