// The banks of two-tier lockers in the changing hall, with the open ones and the kit inside them.
import {
  TEALD,
  INK,
  BRASS,
  GOLD,
  IVORY,
  WHITE,
  SIG,
  AQUA2,
  AMBER,
  TEAL,
  TEAL2,
  AQUA,
  SUN,
  INDIGOD,
  INDIGO,
  INDIGO2,
  RUST,
  BUTTER,
  PLUMD,
  GREEN,
  CORAL,
  PI,
  STEEL,
  JEWEL,
} from '../room-kit.mjs'
import {cos, sin} from '../../core/scene-context.mjs'

export function buildLockerBanks({panel, facet, box, Y, ID, spin, jewel, line, bronze, bloom, XB, KIND, ZON, bx, beam}) {
  function workKit(x, z, y, t, id) {
    const back = x + 0.39,
      front = x + 0.755,
      halfZ = 0.296
    // Warm honey-lit recessed cavity back, ceiling, floor and beveled side jambs.
    panel(back, y, z, halfZ * 2, 0.99, t ? '#7b3d2b' : '#502736', t ? '#ffd173' : '#e08a42')
    facet(
      [[back, y - 0.49, z - halfZ], [back, y - 0.49, z + halfZ], [front, y - 0.49, z + halfZ], [front, y - 0.49, z - halfZ]],
      '#3f2238',
      '#3f2238',
      '#a86936',
      '#a86936',
    )
    facet(
      [[back, y + 0.49, z - halfZ], [front, y + 0.49, z - halfZ], [front, y + 0.49, z + halfZ], [back, y + 0.49, z + halfZ]],
      '#ffc866',
      '#ffefb0',
      '#ffefb0',
      '#ffc866',
    )
    for (const s of [-1, 1]) {
      facet(
        [
          [back, y - 0.49, z + s * halfZ],
          [back, y + 0.49, z + s * halfZ],
          [front, y + 0.49, z + s * halfZ],
          [front, y - 0.49, z + s * halfZ],
        ],
        '#5c2d31',
        '#ffd67a',
        '#c67c35',
        '#3d2236',
      )
      box(x + 0.758, Y + y, z + s * 0.304, 0.04, 0.99, 0.026, TEALD)
    }
    // Rolled-up ribbed teal shutter slats + brass bottom rail + warm interior strip light.
    const slats = t ? 5 : 2
    for (let j = 0; j < slats; j++) {
      const b = y + 0.472 - 0.034 * j
      panel(x + 0.768, b, z, 0.58, 0.029, '#14505e', '#52dcc0')
      panel(x + 0.762, b - 0.016, z, 0.58, 0.006, INK)
    }
    const barY = y + 0.472 - slats * 0.034
    box(x + 0.765, Y + barY, z, 0.034, 0.024, 0.58, BRASS)
    box(x + 0.776, Y + barY, z, 0.018, 0.012, 0.09, GOLD, true)
    panel(x + 0.72, barY - 0.012, z, 0.54, 0.018, '#ffdf8a', '#fffce0')
    box(x + 0.745, Y + y - 0.474, z, 0.06, 0.032, 0.604, BRASS)
    ID(id, x + 0.779, y + 0.442, z, 0.142, true)
    if (t) {
      // Upper wood-and-brass shelf holding split-crest helmet & crew canteen.
      const shelf = y + 0.09
      facet(
        [[back, shelf, z - halfZ], [front - 0.02, shelf, z - halfZ], [front - 0.02, shelf, z + halfZ], [back, shelf, z + halfZ]],
        '#9c572b',
        '#f2b05c',
        '#f2b05c',
        '#9c572b',
      )
      box(x + 0.73, Y + shelf - 0.008, z, 0.042, 0.024, 0.58, BRASS)
      // 3D sculpted ivory crew helmet with dark glossy visor & twin aqua-gold crest fins.
      const hx = x + 0.58,
        hz = z + 0.055
      spin(
        hx,
        hz,
        [
          [shelf + 0.008, 0.11, 0.13, INK],
          [shelf + 0.04, 0.132, 0.152, '#ffb45a'],
          [shelf + 0.095, 0.134, 0.152, IVORY],
          [shelf + 0.165, 0.104, 0.118, WHITE],
          [shelf + 0.198, 0, 0, WHITE],
        ],
        10,
      )
      facet(
        [
          [hx + 0.122, shelf + 0.045, hz - 0.11],
          [hx + 0.128, shelf + 0.09, hz - 0.095],
          [hx + 0.132, shelf + 0.09, hz + 0.095],
          [hx + 0.122, shelf + 0.045, hz + 0.11],
        ],
        INK,
        '#3b598a',
        '#3b598a',
        INK,
      )
      panel(hx + 0.135, shelf + 0.072, hz + 0.035, 0.055, 0.018, SIG, WHITE)
      for (const s of [-1, 1]) {
        facet(
          [
            [hx - 0.03, shelf + 0.14, hz],
            [hx + 0.08, shelf + 0.15, hz + s * 0.02],
            [hx + 0.04, shelf + 0.235, hz + s * 0.075],
            [hx - 0.04, shelf + 0.21, hz + s * 0.055],
          ],
          TEALD,
          AQUA2,
          AMBER,
          TEAL,
        )
        jewel(hx + 0.02, shelf + 0.07, hz + s * 0.148, 0.022, 0.024, 0.014, BRASS, IVORY, 6)
      }
      // Compact turquoise & coral crew canteen beside helmet.
      spin(
        x + 0.56,
        z - 0.18,
        [
          [shelf + 0.006, 0.056, 0.056, TEALD],
          [shelf + 0.02, 0.064, 0.064, TEAL2],
          [shelf + 0.115, 0.062, 0.062, AQUA],
          [shelf + 0.145, 0.034, 0.034, SUN],
          [shelf + 0.175, 0.028, 0.028, BRASS],
          [shelf + 0.185, 0, 0, GOLD],
        ],
        8,
      )
      // Brass hanging rail & three 3D layered indigo crew jackets with bright orange cuffs & collars.
      line([[x + 0.56, y + 0.02, z - 0.28], [x + 0.56, y + 0.02, z + 0.28]], 0.013, bronze, [0, 1, 0])
      for (const [ji, jz] of [z - 0.17, z, z + 0.17].entries()) {
        const jx = x + 0.57 + 0.015 * (ji === 1 ? 1 : 0)
        // Brass coat hanger
        line(
          [[jx, y + 0.035, jz], [jx, y - 0.012, jz], [jx - 0.075, y - 0.055, jz], [jx + 0.075, y - 0.055, jz], [jx, y - 0.012, jz]],
          0.008,
          bronze,
        )
        // Jacket body + orange collar + chest gold leaf + layered sleeves with orange cuffs
        spin(
          jx,
          jz,
          [
            [y - 0.42, 0.088, 0.062, INDIGOD],
            [y - 0.395, 0.092, 0.065, SUN],
            [y - 0.375, 0.09, 0.064, INDIGO],
            [y - 0.12, 0.082, 0.058, '#35316d'],
            [y - 0.055, 0.068, 0.048, INDIGO2],
            [y - 0.032, 0.042, 0.038, SUN],
            [y - 0.02, 0, 0, INK],
          ],
          8,
        )
        for (const s of [-1, 1]) {
          const sy = y - 0.36 - 0.02 * (ji % 2)
          spin(
            jx + 0.055,
            jz + s * 0.048,
            [
              [sy, 0.032, 0.026, INK],
              [sy + 0.015, 0.036, 0.028, SUN],
              [sy + 0.042, 0.035, 0.027, AMBER],
              [y - 0.11, 0.034, 0.028, '#2e2c64'],
              [y - 0.065, 0.028, 0.024, INDIGO2],
            ],
            6,
          )
        }
        bloom(jx + 0.095, y - 0.19, jz, 0.042, GOLD, SUN)
      }
    } else {
      // Lower tier: mid shelf with tangerine/teal crew lunchbox & folded towel stack,
      // plus ribbed bottom boot drip tray holding 4 chunky 3D apricot work boots toe-out.
      const midY = y + 0.07
      facet(
        [[back, midY, z - halfZ], [front - 0.02, midY, z - halfZ], [front - 0.02, midY, z + halfZ], [back, midY, z + halfZ]],
        '#73402c',
        '#d9914b',
        '#d9914b',
        '#73402c',
      )
      box(x + 0.73, Y + midY - 0.008, z, 0.04, 0.022, 0.58, BRASS)
      // Enameled tangerine & teal lunchbox with brass latch and top handle
      box(x + 0.57, Y + midY + 0.085, z + 0.11, 0.17, 0.145, 0.22, '#ef6e36')
      box(x + 0.57, Y + midY + 0.095, z + 0.11, 0.176, 0.038, 0.226, TEAL2)
      box(x + 0.658, Y + midY + 0.105, z + 0.11, 0.014, 0.045, 0.04, GOLD, true)
      line(
        [
          [x + 0.57, midY + 0.16, z + 0.05],
          [x + 0.57, midY + 0.205, z + 0.065],
          [x + 0.57, midY + 0.205, z + 0.155],
          [x + 0.57, midY + 0.16, z + 0.17],
        ],
        0.01,
        bronze,
      )
      // Folded spare striped towels beside the lunchbox
      for (let j = 0; j < 3; j++) {
        const ty = midY + 0.034 + j * 0.042
        box(x + 0.57, Y + ty, z - 0.13, 0.19, 0.036, 0.22, IVORY)
        box(x + 0.572, Y + ty, z - 0.13, 0.194, 0.038, 0.055, j % 2 ? TEAL : SUN)
      }
      // Ribbed bottom steel drip tray
      for (let j = -5; j <= 5; j++) {
        const rz = z + 0.05 * j
        facet(
          [
            [back + 0.02, y - 0.465, rz - 0.012],
            [front - 0.01, y - 0.465, rz - 0.012],
            [front - 0.01, y - 0.452, rz],
            [back + 0.02, y - 0.452, rz],
          ],
          '#28344c',
          '#7c97ad',
          '#9ab5c9',
          '#384a68',
        )
        facet(
          [
            [back + 0.02, y - 0.452, rz],
            [front - 0.01, y - 0.452, rz],
            [front - 0.01, y - 0.465, rz + 0.012],
            [back + 0.02, y - 0.465, rz + 0.012],
          ],
          '#384a68',
          '#9ab5c9',
          '#28344c',
          '#1b2236',
        )
      }
      // Four chunky 3D apricot work boots lined up toe-out toward the aisle
      for (let j = 0; j < 4; j++) {
        const bz = z - 0.195 + j * 0.13,
          bxp = x + 0.585
        // Dark charcoal lug sole + apricot rounded toe vamp projecting toward +x
        spin(
          bxp + 0.032,
          bz,
          [
            [y - 0.452, 0.118, 0.048, INK],
            [y - 0.422, 0.122, 0.05, '#3c3450'],
            [y - 0.4, 0.114, 0.048, RUST],
            [y - 0.355, 0.102, 0.044, SUN],
            [y - 0.325, 0.058, 0.038, AMBER],
          ],
          8,
        )
        // Tall boot shaft + padded honey collar + dark hollow
        spin(
          bxp - 0.018,
          bz,
          [
            [y - 0.36, 0.056, 0.045, RUST],
            [y - 0.29, 0.058, 0.046, SUN],
            [y - 0.23, 0.058, 0.047, AMBER],
            [y - 0.205, 0.063, 0.05, BUTTER],
            [y - 0.19, 0.042, 0.034, INK],
          ],
          7,
        )
        // Cream lace rungs on the front face
        for (let l = 0; l < 3; l++) panel(bxp + 0.042, y - 0.32 + l * 0.036, bz, 0.036, 0.01, IVORY)
      }
    }
  }
  for (const [k, x] of XB.entries()) {
    const kind = KIND[k],
      [a, b, dk] = ZON[kind],
      fx = x + 0.755
    const bulky = kind === 'bulky',
      small = kind === 'compact',
      n = bulky ? 7 : small ? 22 : 14,
      tiers = bulky ? 1 : small ? 3 : 2
    const pitch = 8.8 / n,
      th = 2 / tiers
    // Shadow reveal closes every sliver between doors; split around hero open locker i=11 for real 3D depth.
    if (k === 3) {
      bx(x + 0.736, x + 0.741, Y + 0.06, Y + 2.105, 21, 27.92, '#192745')
      bx(x + 0.736, x + 0.741, Y + 0.06, Y + 2.105, 28.54, 29.8, '#192745')
    } else bx(x + 0.736, x + 0.741, Y + 0.06, Y + 2.105, 21, 29.8, '#192745')
    for (let i = 0; i < n; i++) {
      const z = 21 + pitch * (i + 0.5),
        hero = k === 3
      for (let t = 0; t < tiers; t++) {
        const y = 0.06 + th * (t + 0.5)
        // Exact bijection of all 202 unique IDs (1..202): hero bank top tier ends at 042 & 043 matching 01.png.
        const id =
          k === 2
            ? i === 0 && t === 0
              ? 15
              : 43 + i * 2 + t
            : k === 3
              ? t
                ? 30 + i
                : 16 + i
              : [1, 8, 15, 43, 71, 137][k] + i * tiers + t
        if (hero && i === 11) {
          workKit(x, z, y, t, id)
          continue
        }
        const shade = (i + t) % 2,
          indigoBay = hero && i === 8,
          skyBay = hero && i === 9
        const low = bulky || indigoBay ? '#292252' : small || skyBay ? '#436f9c' : shade ? '#074352' : '#0e4e59'
        const top = bulky || indigoBay ? '#7479c4' : small || skyBay ? (shade ? '#a5d8f7' : '#cde5ff') : shade ? '#39c598' : '#39aec2'
        const w = pitch - 0.021,
          h = th - 0.019
        panel(fx, y, z, w, h, low, top)
        panel(fx + 0.002, y + h / 2 - 0.007, z, w, 0.013, top, IVORY)
        panel(fx + 0.002, y - h / 2 + 0.006, z, w, 0.011, INK, low)
        if (!small && !skyBay) {
          const grain = indigoBay ? '#2b275c' : shade ? '#085056' : '#104566',
            glow = indigoBay ? '#a3a8ea' : shade ? '#b6f47e' : '#6ee3ec'
          const edge = (v, d) => [fx + 0.004, y + h * v, z + d * w]
          if (!bulky && !indigoBay) {
            // Paired mirrored botanical leaf husk relief: adjacent doors kiss along their shared seam.
            const pair = i % 2 ? 1 : -1
            const mid = [fx + 0.015, y - 0.05, z + pair * w * 0.06]
            for (const s of [-1, 1]) {
              const bias = s === pair ? 0.47 : 0.36
              const outline = [
                edge(-0.485, s * 0.16),
                edge(-0.34, s * bias * 0.86),
                edge(-0.05, s * bias),
                edge(0.26, s * bias * 0.9),
                edge(0.43, s * 0.24),
                edge(0.485, -s * 0.05),
              ]
              const shades = [glow, shade ? '#4cc871' : '#25949f', grain, shade ? '#1c7d6e' : '#186680', top, glow]
              for (let j = 0; j < 5; j++) facet([mid, outline[j], outline[j + 1]], shade ? '#1b7a69' : '#145b74', shades[j], shades[j + 1])
              facet([edge(-0.485, s * 0.16), edge(-0.485, -s * 0.16), mid], low, low, grain)
              facet([edge(0.485, -s * 0.05), edge(0.485, s * 0.05), mid], glow, glow, grain)
              if (hero)
                for (let j = 0; j < 5; j++) {
                  const p = outline[j],
                    q = outline[j + 1]
                  facet(
                    [p, q, [q[0] + 0.002, q[1], q[2] - 0.008 * s], [p[0] + 0.002, p[1], p[2] - 0.008 * s]],
                    '#d8f58a',
                    '#8ce08e',
                    '#8ce08e',
                    '#d8f58a',
                  )
                }
            }
          } else {
            panel(fx + 0.004, y - (bulky ? 0.73 : 0.32), z, bulky ? 0.97 : w * 0.82, bulky ? 0.336 : 0.21, INDIGOD, INDIGO2)
            for (let j = 0; j < 3; j++)
              panel(fx + 0.004, y + (bulky ? 0.46 : 0.28) + j * 0.052, z, bulky ? 0.66 : w * 0.66, 0.038, INK, '#444275')
          }
          // Recessed dark seed-petal vents framed in gleaming brass bevels.
          bloom(fx + 0.01, y + h * 0.282, z, bulky ? 0.25 : 0.155, GOLD, '#a86e22')
          bloom(fx + 0.016, y + h * 0.294, z, bulky ? 0.205 : 0.122, INK, '#4e2e44')
          if (hero) for (const sy of [-1, 1]) panel(fx + 0.012, y + sy * 0.364, z - w * 0.478, 0.024, 0.118, PLUMD, GOLD)
        } else if (skyBay) {
          // Crisp sky-blue beveled inset panel echoing 01.png's compact rhythm accent.
          panel(fx + 0.005, y, z, w * 0.84, h * 0.86, '#5b8ec4', '#b8e2ff')
          panel(fx + 0.007, y, z, w * 0.78, h * 0.8, '#6c9fd3', '#95c9f0')
        }
        // Chunky glove-friendly recessed brass finger-cup latch + cast shadow.
        const pull = z + w * (i % 2 ? -0.245 : 0.245),
          lockY = y - (small ? 0.085 : 0.095),
          width = small ? 0.066 : 0.088
        panel(fx + 0.013, lockY - 0.012, pull - 0.005, width + 0.028, 0.216, INK, low)
        panel(fx + 0.016, lockY, pull, width, 0.184, '#9e5e2e', GOLD)
        panel(fx + 0.018, lockY, pull, width * 0.56, 0.146, '#592e33', INK)
        if (small || hero || bulky) box(fx + 0.029, Y + lockY, pull + width * 0.37, 0.019, 0.138, 0.017, BRASS, true)
        if (id % 5 === 1 || id % 9 === 0) panel(fx + 0.016, y + 0.024, z + w * 0.415, 0.033, 0.118, '#bf2958', '#ff7d73')
        ID(id, fx + 0.018, y + (small ? 0.115 : bulky ? 0.216 : 0.152), z, small ? 0.152 : bulky ? 0.305 : 0.228, hero && !skyBay)
        // Personal foreground locker stories matching 01.png (042 mascot+lotus pins, 043 postcard+woven patch).
        if (hero && t === 1 && i === 12) {
          // Door 042: smiling lime sprout mascot enamel pin & coral-pink lotus pin.
          const u = z + 0.15
          panel(fx + 0.015, y - 0.012, u - 0.006, 0.126, 0.126, '#093b44')
          jewel(fx + 0.022, y - 0.005, u, 0.01, 0.058, 0.056, '#9ee056', IVORY, 8)
          for (const d of [-1, 1]) jewel(fx + 0.033, y + 0.002, u + d * 0.018, 0.004, 0.012, 0.009, INK, WHITE, 5)
          line([[fx + 0.031, y - 0.022, u - 0.018], [fx + 0.031, y - 0.03, u], [fx + 0.031, y - 0.022, u + 0.018]], 0.004, INK)
          bloom(fx + 0.023, y + 0.048, u, 0.042, BRASS, GREEN)
          // Pink blooming lotus enamel pin directly underneath
          bloom(fx + 0.022, y - 0.135, u - 0.035, 0.095, '#ff6c8d', '#ffe196')
          jewel(fx + 0.028, y - 0.105, u - 0.035, 0.008, 0.024, 0.022, GOLD, WHITE, 6)
        }
        if (hero && t === 1 && i === 13) {
          // Door 043: tilted Wonder Wheel sunset postcard with magnet tacks + mended woven badge.
          const u = z - 0.04
          panel(fx + 0.014, y - 0.098, u - 0.012, 0.228, 0.16, '#0a3642')
          facet(
            [
              [fx + 0.017, y - 0.168, u - 0.108],
              [fx + 0.017, y - 0.155, u + 0.106],
              [fx + 0.017, y - 0.018, u + 0.098],
              [fx + 0.017, y - 0.031, u - 0.116],
            ],
            IVORY,
            IVORY,
            '#fff8dc',
            '#fff8dc',
          )
          facet(
            [
              [fx + 0.019, y - 0.156, u - 0.096],
              [fx + 0.019, y - 0.145, u + 0.094],
              [fx + 0.019, y - 0.03, u + 0.087],
              [fx + 0.019, y - 0.041, u - 0.103],
            ],
            '#ff9950',
            '#ffb662',
            '#4c3f8a',
            '#6a50a8',
          )
          jewel(fx + 0.023, y - 0.078, u + 0.032, 0.005, 0.029, 0.029, GOLD, WHITE, 6)
          for (let j = 0; j < 3; j++)
            facet(
              [
                [fx + 0.023, y - 0.148, u - 0.09 + j * 0.055],
                [fx + 0.023, y - 0.075 - j * 0.016, u - 0.048 + j * 0.055],
                [fx + 0.023, y - 0.145, u - 0.005 + j * 0.055],
              ],
              PLUMD,
              INDIGO,
              PLUMD,
            )
          for (const s of [-1, 1])
            jewel(fx + 0.024, y - 0.033 + s * 0.006, u + s * 0.085, 0.007, 0.014, 0.014, s > 0 ? CORAL : GOLD, IVORY, 6)
          // Much-mended woven turquoise & tangerine badge with stitched fringe
          const bu = u - 0.01,
            by = y - 0.275
          panel(fx + 0.014, by - 0.008, bu - 0.008, 0.175, 0.12, '#093640')
          facet(
            [
              [fx + 0.017, by - 0.055, bu - 0.082],
              [fx + 0.017, by - 0.045, bu + 0.08],
              [fx + 0.017, by + 0.058, bu + 0.074],
              [fx + 0.017, by + 0.048, bu - 0.088],
            ],
            '#27798a',
            '#40b8a8',
            '#e87938',
            '#b84836',
          )
          for (let j = 0; j < 7; j++) panel(fx + 0.02, by - 0.058, bu - 0.066 + 0.022 * j, 0.009, 0.026, RUST, GOLD)
          for (let j = 0; j < 5; j++) panel(fx + 0.02, by - 0.038 + 0.02 * j, bu + 0.082, 0.022, 0.008, AMBER, IVORY)
          bloom(fx + 0.023, by - 0.024, bu, 0.052, GOLD, '#ff835c')
        }
        if (hero && t === 1 && [5, 7, 10].includes(i)) {
          const s = i % 2 ? 1 : -1,
            u = z + s * 0.105
          jewel(fx + 0.021, y - 0.01, u, 0.009, 0.05, 0.052, i === 10 ? '#ff8652' : '#b4e058', IVORY, 7)
          for (const d of [-1, 1]) jewel(fx + 0.03, y - 0.006, u + d * 0.016, 0.003, 0.011, 0.008, INK, WHITE, 5)
          bloom(fx + 0.022, y + 0.032, u, 0.038, BRASS, AQUA2)
        }
      }
      // Sculpted brass gooseneck botanical sconces with glowing lotus-cupped amber lanterns.
      if (i % (small ? 3 : bulky ? 1 : 2) === 0) {
        const ly = 2.105
        panel(fx + 0.012, ly - 0.015, z, pitch * 0.72, 0.042, '#d47a2e', '#ffe99e')
        // Wall mount medallion + curved brass gooseneck arm
        jewel(fx + 0.015, ly + 0.01, z, 0.016, 0.042, 0.042, BRASS, GOLD, 6)
        line([[fx + 0.015, ly + 0.01, z], [fx + 0.075, ly + 0.065, z], [fx + 0.115, ly + 0.035, z]], 0.016, bronze, [0, 0, 1])
        // Glowing warm peach-amber faceted lotus orb + 4 cupped coral-gold petals
        jewel(fx + 0.115, ly - 0.028, z, 0.076, 0.082, 0.076, '#ffca78', '#fffbe0', 8)
        for (let p = 0; p < 4; p++) {
          const pa = (p * PI) / 2 + PI / 4,
            px = fx + 0.115 + 0.068 * cos(pa),
            pz = z + 0.068 * sin(pa)
          facet(
            [
              [fx + 0.115, ly - 0.105, z],
              [px, ly - 0.038, pz],
              [fx + 0.115 + 0.042 * cos(pa + 0.5), ly + 0.015, z + 0.042 * sin(pa + 0.5)],
            ],
            '#e06e3a',
            '#ff9f64',
            '#fff0b8',
          )
        }
        // Subtle warm sconce highlight wash directly below on upper lintel edge
        panel(fx + 0.009, ly - 0.07, z, 0.32, 0.055, '#195e66', '#ffd78a')
      }
    }
    // Stepped lintel cornice with brass molding strip & dark shadow reveal.
    bx(x - 0.03, x + 0.775, Y + 2.1, Y + 2.18, 20.97, 29.83, dk)
    panel(x + 0.778, 2.14, 25.4, 8.84, 0.044, '#b0652c', '#ffe38e')
    bx(x - 0.03, x + 0.78, Y, Y + 0.07, 20.97, 29.83, INK)
    panel(x + 0.782, 0.048, 25.4, 8.82, 0.034, '#a85d2e', '#ffda7d')
    const back = k > 0 ? ZON[KIND[k - 1]][0] : INDIGO
    bx(x - 0.05, x - 0.012, Y + 0.05, Y + 2.06, 21, 29.8, back)
    panel(x - 0.051, 0.931, 25.4, 8.8, 1.385, '#1f4d5e', k === 4 ? '#319489' : back)
    if (k === 4) {
      // Hero left wall: crisp beveled pearl-ivory fascia peg rail + dark cast shadow + chunky brass hooks.
      bx(x - 0.112, x - 0.05, Y + 1.585, Y + 1.675, 21.15, 29.65, '#eef7f8')
      panel(x - 0.114, 1.662, 25.4, 8.5, 0.024, '#dceef2', WHITE)
      panel(x - 0.052, 1.545, 25.4, 8.5, 0.075, '#12414c', '#1e5964')
      for (let i = 0; i < 19; i++) {
        const z = 21.32 + i * 0.44
        bx(x - 0.135, x - 0.095, Y + 1.535, Y + 1.655, z - 0.026, z + 0.026, '#e89c30')
        box(x - 0.142, Y + 1.555, z, 0.024, 0.042, 0.046, GOLD, true)
      }
    } else {
      beam([x - 0.07, Y + 1.62, 21.2], [x - 0.07, Y + 1.62, 29.6], 0.025, STEEL)
      for (let i = 0; i < 19; i++) {
        const z = 21.32 + i * 0.44
        bx(x - 0.12, x - 0.06, Y + 1.57, Y + 1.62, z - 0.02, z + 0.02, AMBER)
      }
      for (let i = 0; i < 5; i++) {
        const z = 21.32 + (i * 4 + (k % 3)) * 0.44,
          c = JEWEL[(i + k) % 7]
        line([[x - 0.09, 1.411, z - 0.053], [x - 0.1, 1.615, z], [x - 0.09, 1.411, z + 0.053]], 0.012, INK)
        spin(
          x - 0.14,
          z,
          [[0.99, 0.042, 0.092, INK], [1.042, 0.075, 0.139, c], [1.35, 0.07, 0.124, c], [1.428, 0.04, 0.08, BUTTER], [1.44, 0, 0, c]],
          6,
        )
        panel(x - 0.216, 1.15, z, 0.126, 0.058, PLUMD, AMBER)
      }
    }
    bx(x - 0.22, x - 0.05, Y + 0.08, Y + 0.12, 21.2, 29.6, '#46506e')
  }
}
