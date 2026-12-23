// The two service bays of the Spine Street junction: a parked tugger train with its driver on the left, the floor scrubber,
// its technician, a small helper bot and the charge dock on the right.
import {STEEL, COOL, CREAM} from '../sectors-and-lanes.mjs'
import {cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle} from '../../../core/lists.mjs'

export function buildServiceBays(kit) {
  const {dark, iron, blue, cobalt, gold, hot, aqua, milk, shade, tau, local, head} = kit
  // 4) LEFT TUGGER TRAIN, COLORFUL FREIGHT CARTS & CHEERFUL ALIEN DRIVER
  //    Tucked cleanly inside dedicated charging bay x in [-47.4, -45.6], z in [30.6, 36.2] (100% clear of tugger lane!)
  {
    const x = -46.12,
      z = 33.1
    const {box, panel, oct, rod, disc, cyl, front, pool, rect, gem} = local(x, z)
    pool(0, 0.13, 0, 0.74, 1.12, '#0d0d25', '#36394c')
    const wheels = (h, v, r) => {
      for (const s of [-1, 1]) {
        rod([s * 0.34, h, v], [s * 0.545, h, v], r, dark, 10)
        rod([s * 0.545, h, v], [s * 0.56, h, v], r * 0.66, STEEL, 8)
        rod([s * 0.56, h, v], [s * 0.572, h, v], r * 0.38, cobalt, 8)
      }
    }
    for (const v of [-0.57, 0.52]) wheels(0.34, v, 0.22)
    box(0, 0.44, 0, 0.96, 0.24, 1.62, iron)
    // Sculpted beveled vermilion nose cowl & apron
    panel(oct(0, 0.74, 1.06, 0.56, 0.11), 0.89, 0.66, '#ff4a26', 0.1)
    rect(0, 0.76, 0.895, 0.36, 0.16, cobalt)
    rect(0, 0.76, 0.9, 0.22, 0.1, gold)
    // Chunky hazard-striped front bumper
    panel(oct(0, 0.445, 1.16, 0.235, 0.042), 0.97, 0.22, iron, 0.06)
    for (let i = 0; i < 4; i++) {
      const u = -0.51 + i * 0.255
      front([[u, 0.36], [u + 0.14, 0.36], [u + 0.25, 0.53], [u + 0.11, 0.53]], 0.976, gold)
    }
    // Bright inset warm rectangular headlamps + side fenders + canopy posts
    for (const s of [-1, 1]) {
      panel(oct(0.32 * s, 0.765, 0.33, 0.24, 0.048), 0.925, 0.06, dark)
      front(oct(0.32 * s, 0.765, 0.265, 0.18, 0.04), 0.93, milk)
      front(oct(0.32 * s, 0.765, 0.16, 0.11, 0.025), 0.934, '#fff49e')
      box(0.485 * s, 0.7, -0.43, 0.11, 0.35, 0.74, '#ff522d')
      box(0.495 * s, 0.52, 0, 0.06, 0.06, 1.45, gold)
      for (const v of [-0.71, 0.43]) {
        rod([s * 0.43, 0.54, v], [s * 0.43, 1.97, v], 0.03, STEEL, 6)
        rod([s * 0.43, 1.8, v], [s * 0.31, 1.94, v], 0.02, gold, 5)
      }
    }
    // Driver seat, glowing cyan dash screen & faceted 10-segment steering wheel
    box(0, 0.79, -0.34, 0.72, 0.16, 0.62, iron)
    box(0, 1.07, -0.67, 0.66, 0.64, 0.11, iron)
    rect(0, 1.06, 0.24, 0.28, 0.16, aqua)
    rod([0, 0.86, 0.38], [0, 1.24, 0.15], 0.034, dark, 6)
    const sw = aroundCircle(10, t => [0.19 * cos(t), 1.24 + 0.16 * sin(t), 0.15 - 0.06 * sin(t)])
    for (let i = 0; i < 10; i++) rod(sw[i], sw[(i + 1) % 10], 0.024, dark, 5)
    rod([-0.18, 1.24, 0.15], [0.18, 1.24, 0.15], 0.02, STEEL, 5)
    // Butter-yellow beveled roof canopy + glowing amber beacon
    panel([[-0.62, 1.91], [0.62, 1.91], [0.62, 1.99], [0.42, 2.17], [-0.42, 2.17], [-0.62, 1.99]], 0.64, 1.56, gold, 0.08)
    cyl(0, 2.18, -0.14, 0.14, 0.08, dark, 10)
    cyl(0, 2.28, -0.14, 0.12, 0.15, '#ff841d', 8, 0.072)
    gem(0, 2.3, -0.04, 0.065, milk, 1.1)
    // Two articulated freight wagons with colorful lidded totes, steel grab bars, mustard straps & toy/square decals
    for (let i = 0; i < 2; i++) {
      const v = -1.45 - i * 1.15
      pool(0, 0.13, v, 0.6, 0.58, dark, '#37384b')
      for (const q of [-0.33, 0.33]) wheels(0.265, v + q, 0.142)
      box(0, 0.425, v, 0.98, 0.15, 1.02, '#6b458a')
      box(0, 0.41, v + 0.58, 0.1, 0.09, 0.31, STEEL)
      for (let j = 0; j <= i; j++) {
        const h = 0.705 + 0.435 * j,
          c = [['#19cbb9'], ['#eb357c', '#ff774b']][i][j]
        box(0, h, v, 0.84, 0.38, 0.94, c)
        box(0, h + 0.19, v, 0.87, 0.075, 0.98, shade(c, 0.24))
        for (const s of [-1, 1]) {
          box(s * 0.45, h + 0.06, v, 0.055, 0.045, 0.42, STEEL)
          box(s * 0.455, h, v + 0.28, 0.05, 0.415, 0.075, gold)
          // Destination crate sticker: SPINE blue square + charming smiling green/pink toy icon
          box(s * 0.43, h - 0.04, v - 0.26, 0.03, 0.21, 0.22, CREAM)
          box(s * 0.45, h - 0.04, v - 0.26, 0.016, 0.145, 0.15, j === 0 && i === 0 ? '#4fe08c' : blue)
          box(s * 0.458, h - 0.02, v - 0.26, 0.01, 0.05, 0.09, j === 0 && i === 0 ? dark : COOL)
        }
      }
    }
    // Charging cable tucked cleanly from rear wagon to west charging post
    rod([-0.46, 0.62, -2.87], [-1.05, 0.74, -2.96], 0.034, aqua, 6)
    // Cheerful Lavender Alien Driver (peopleB) in cobalt jacket, gold patch & saffron lap belt
    const f = local(x, z, 0, 'peopleB')
    f.oval(0.065, 1.17, -0.33, 0.295, 0.42, 0.22, blue, 9)
    f.disc(0.2, 1.24, -0.11, 0.068, gold, 8)
    f.rod([-0.15, 1.37, -0.21], [0.26, 0.98, -0.13], 0.048, gold, 6)
    for (const s of [-1, 1]) {
      f.rod([s * 0.19 + 0.06, 1.27, -0.3], [s * 0.2, 1.22, 0.08], 0.095, cobalt, 6, 0.07)
      f.oval(s * 0.19, 1.24, 0.145, 0.085, 0.075, 0.086, '#cf9bff', 6)
    }
    head(f, 0.1, 1.6, -0.29, 0.27, '#c486ff', 1, 0)
  }

  // 5) RIGHT SERVICE BAY: SWEEPVOLT SV-42 FLOOR-SCRUBBER + MINT CREW TECHNICIAN
  //    + CUTE COMPACT YELLOW/NAVY COMPANION SERVICE BOT + WALL CHARGE DOCK
  {
    const x = -36.95,
      z = 24.03,
      a = -1.27
    const {panel, rod, disc, rect, front, pool, tube, cyl, floor, box, gem} = local(x, z, a, 'shellB', 0.083)
    floor([[-1.32, -0.72], [1.04, -0.72], [1.04, 0.7], [-1.32, 0.7]], 0.008, '#474663')
    for (const s of [-1, 1])
      floor([[-1.32, s * 0.73], [1.06, s * 0.73], [1.06, s * 0.65], [-1.32, s * 0.65]], 0.011, gold)
    // Clean-swept gleaming arc on the floor right in front of the yellow brush deck
    pool(0.62, 0.012, 0, 0.76, 0.56, '#7a87a8', '#474663', 14)
    pool(-0.14, 0.014, 0, 1.18, 0.67, '#100d22', '#474663')
    // Chunky rear wheels with alloy rims
    for (const s of [-1, 1]) {
      rod([-0.214, 0.226, s * 0.229], [-0.214, 0.226, s * 0.408], 0.215, dark, 10)
      rod([-0.214, 0.226, s * 0.408], [-0.214, 0.226, s * 0.424], 0.148, '#8c92a4', 10)
      rod([-0.214, 0.226, s * 0.424], [-0.214, 0.226, s * 0.448], 0.096, gold, 8)
    }
    // Revolving lemon-yellow bristle deck with 14 angled bristle tufts & steel splash hood
    cyl(0.54, 0.082, 0, 0.47, 0.132, gold, 16, 0.41)
    for (let i = 0; i < 14; i++) {
      const ang = (tau * i) / 14
      rod(
        [0.54 + 0.41 * cos(ang), 0.14, 0.41 * sin(ang)],
        [0.54 + 0.48 * cos(ang + 0.08), 0.02, 0.48 * sin(ang + 0.08)],
        0.036,
        i % 2 ? '#ffe44d' : '#e6a818',
        5,
      )
    }
    cyl(0.54, 0.215, 0, 0.425, 0.142, '#262c44', 14, 0.395)
    cyl(0.54, 0.295, 0, 0.34, 0.04, STEEL, 12)
    // Deep navy-graphite beveled humpback shell with bold yellow wraparound trim
    panel(
      [[-0.425, 0.39], [0.15, 0.294], [0.755, 0.411], [0.765, 0.625], [0.625, 0.95], [0.415, 1.1], [-0.235, 1.175], [-0.36, 1.085]],
      0.345,
      0.69,
      '#3a4160',
      0.105,
    )
    tube([[-0.25, 1.09, 0.355], [-0.13, 0.66, 0.355], [0.7, 0.51, 0.355]], 0.032, gold, 6)
    // Dual push handles, yellow grip sleeves & cyan battery charge bar
    for (const s of [-1, 1])
      tube([[-0.25, 1.06, s * 0.22], [-0.47, 1.24, s * 0.22], [-0.65, 1.24, s * 0.22]], 0.046, dark, 6)
    rod([-0.64, 1.24, -0.25], [-0.64, 1.24, 0.25], 0.046, iron, 8)
    rod([-0.64, 1.24, -0.21], [-0.64, 1.24, -0.06], 0.052, gold, 6)
    rod([-0.64, 1.24, 0.06], [-0.64, 1.24, 0.21], 0.052, gold, 6)
    rect(-0.45, 1.21, 0.22, 0.16, 0.055, aqua)
    // Ribbed black vacuum hose with collar rings
    tube([[-0.33, 1.0, 0.31], [-0.53, 0.82, 0.31], [-0.63, 0.56, 0.31], [-0.61, 0.35, 0.31], [-0.43, 0.31, 0.31]], 0.054, dark, 7)
    for (let j = 0; j < 5; j++) disc(-0.52 - 0.022 * j, 0.8 - 0.064 * j, 0.368, 0.04, '#636c82', 6, 0.016)
    // Nested silver & golden enamel SV badge
    const sv = [
      [0.253, 0.989],
      [0.026, 0.989],
      [-0.026, 0.951],
      [-0.034, 0.857],
      [0.128, 0.826],
      [0.105, 0.796],
      [-0.05, 0.796],
      [-0.078, 0.739],
      [0.17, 0.739],
      [0.214, 0.781],
      [0.22, 0.864],
      [0.05, 0.899],
      [0.067, 0.93],
      [0.225, 0.93],
    ]
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]])
      front([sv[i], sv[j], sv[13 - j], sv[13 - i]], 0.362, COOL)
    front([[0.244, 0.94], [0.313, 0.94], [0.348, 0.811], [0.289, 0.74]], 0.365, gold)
    front([[0.289, 0.74], [0.377, 0.74], [0.558, 0.94], [0.471, 0.94]], 0.365, gold)
    // Glowing amber nose headlight & wheel chock
    rect(0.68, 0.58, 0.358, 0.15, 0.07, '#fff37b')
    box(-0.505, 0.091, 0, 0.135, 0.155, 0.8, gold)
    // Grounded yellow/navy charging pedestal with lightning badge & coiled aqua lead beside SweepVolt
    box(-0.55, 0.06, -0.92, 0.4, 0.12, 0.34, '#242942')
    box(-0.55, 0.64, -0.92, 0.16, 1.18, 0.16, iron)
    box(-0.55, 1.22, -0.92, 0.36, 0.46, 0.18, '#2b3352')
    rect(-0.55, 1.22, -0.82, 0.22, 0.28, gold)
    front([[-0.52, 1.32], [-0.61, 1.21], [-0.54, 1.21], [-0.58, 1.11], [-0.48, 1.23], [-0.55, 1.23]], -0.81, dark)
    tube([[-0.55, 0.99, -0.88], [-0.68, 0.78, -0.82], [-0.5, 0.66, -0.76], [-0.64, 0.52, -0.7], [-0.48, 0.48, -0.45]], 0.026, aqua, 6)
    // Mint-Green Crew Technician with coral-tipped head fins, plum overalls & orange safety yoke (peopleB)
    const f = local(x, z, a, 'peopleB', 0.083)
    for (const s of [-1, 1]) {
      const u = -0.965 + s * 0.155
      f.oval(u, 0.14, s * 0.172, 0.225, 0.142, 0.125, dark, 8)
      f.box(u, 0.04, s * 0.172, 0.38, 0.045, 0.2, gold)
      f.rod([u - 0.046, 0.215, s * 0.172], [-0.992, 0.936, s * 0.145], 0.13, '#9a4477', 7, 0.156)
      f.cyl(u - 0.034, 0.37, s * 0.172, 0.148, 0.098, '#ee7aa4', 8)
    }
    f.rod([-0.999, 0.8, 0], [-0.762, 1.405, 0], 0.252, '#96376f', 9, 0.228)
    f.rod([-0.822, 1.255, 0], [-0.772, 1.396, 0], 0.248, hot, 8)
    f.disc(-0.77, 1.28, 0.24, 0.062, gold, 7)
    for (const s of [-1, 1]) {
      f.rod([-0.82, 1.33, s * 0.172], [-0.659, 1.225, s * 0.23], 0.104, cobalt, 6, 0.08)
      f.oval(-0.624, 1.26, s * 0.23, 0.09, 0.074, 0.076, '#80ffd6', 6)
    }
    head(f, -0.653, 1.615, 0.017, 0.284, '#66e7c7', 1, 1)
  }
  // Cute compact yellow/navy companion floor-care/tool-caddy service bot parked cleanly in the right bay apron
  {
    const {panel, oct, cyl, rod, disc, rect, pool, gem} = local(-34.15, 23.25, -0.58, 'shellB', 0.083)
    pool(0, 0.01, 0, 0.58, 0.48, '#100d22', '#474663', 10)
    // Stubby wheel pods & navy lower chassis skirt
    for (const s of [-1, 1]) {
      rod([s * 0.28, 0.12, -0.04], [s * 0.38, 0.12, -0.04], 0.115, dark, 8)
      rod([s * 0.38, 0.12, -0.04], [s * 0.395, 0.12, -0.04], 0.065, gold, 6)
    }
    cyl(0, 0.1, 0.14, 0.28, 0.09, gold, 12, 0.25)
    panel(oct(0, 0.28, 0.66, 0.26, 0.08), 0.28, 0.56, '#24325e', 0.08)
    // Cheerful rounded yellow dome body + dark visor screen with two glowing cyan LED eyes & smile
    panel(oct(0, 0.56, 0.62, 0.36, 0.12), 0.26, 0.5, gold, 0.1)
    panel(oct(0, 0.57, 0.44, 0.22, 0.06), 0.28, 0.05, dark, 0.05)
    for (const s of [-1, 1]) disc(s * 0.11, 0.6, 0.286, 0.048, aqua, 8)
    rect(0, 0.51, 0.286, 0.14, 0.024, '#7effdf')
    // Top blinking beacon antenna + tidy rear tool pocket with a mini cyan spray bottle
    rod([0, 0.74, -0.04], [0, 0.92, -0.04], 0.018, STEEL, 5)
    gem(0, 0.95, -0.04, 0.045, '#ff7f38')
    cyl(-0.12, 0.79, -0.16, 0.05, 0.14, '#39c6cb', 6)
    cyl(0.11, 0.8, -0.16, 0.04, 0.16, hot, 6)
  }
}
