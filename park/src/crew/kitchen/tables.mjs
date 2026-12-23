// Chairs, tables, sprout lamps and the tray feast of the crew kitchen.
import {sin, cos} from '../../core/scene-context.mjs'
import {addScaled} from '../../core/points.mjs'
import {seats} from '../../building/fittings/shared.mjs'
import {tau} from '../../core/math.mjs'

export function buildKitchenTables({
  shadow,
  box,
  brass,
  gold,
  teal,
  rod,
  sides,
  gem,
  ember,
  quad,
  bark,
  painting,
  paintInto,
  shade,
  cream,
  turn,
  plum,
  silk,
  berry,
  line,
  sea,
  lime,
  jade,
  aqua,
  tri,
  periwinkle,
  ink,
  blade,
  lantern,
  disc,
}) {
  // ======================================================================================
  // 6. CHAIRS, TABLES, SPROUT LAMPS, TABLE PROPS & FOREGROUND LEFT TRAY FEAST
  // ======================================================================================
  // Stamped seed recesses, curved orange grab rails, dark teal padded seat caps & copper foot ferrules.
  for (const q of seats) {
    if (q.area !== 'CAFE') continue
    const {x, z, s} = q,
      back = z + s * 0.22
    shadow(x, 0.033, z, 0.49, 0.41, 0.59)
    for (const dx of [-0.18, 0.18])
      for (const dz of [-0.17, 0.17]) {
        box(x + dx, 0.055, z + dz, 0.052, 0.09, 0.052, brass, true)
        box(x + dx, 0.098, z + dz, 0.056, 0.016, 0.056, gold, true)
        shadow(x + dx, 0.035, z + dz, 0.09, 0.074, 0.88)
      }
    // Subtle dark forest-teal beveled padded seat cap.
    box(x, 0.472, z, 0.48, 0.024, 0.45, teal, true)
    // Curved pumpkin-orange grab rail with warm rounded end-caps.
    rod([x - 0.252, 0.966, back], [x + 0.252, 0.966, back], 0.049, '#f25e14', '#ffbe46', 0.049, 7)
    for (const sx of sides) gem(x + sx * 0.254, 0.966, back, 0.049, 0.049, 0.049, ember, brass, gold, 5)
    // Three recessed leaf/seed cutouts on both faces of the pistachio chair back.
    for (const a of sides) {
      const v = back + a * 0.043
      for (let k = -1; k <= 1; k++) {
        const b = 0.76 - 0.046 * Math.abs(k)
        quad(
          [x + k * 0.046, b, v],
          [x + k * 0.062 - 0.024, b + 0.041, v],
          [x + k * 0.084, b + 0.096, v],
          [x + k * 0.062 + 0.024, b + 0.041, v],
          brass,
          bark,
          '#521e28',
          bark,
        )
      }
    }
  }
  function steam(x, h, z, s = 1) {
    const path = Array.from({length: 10}, (_, i) => [x + s * 0.028 * sin(i * 1.18), h + s * 0.036 * i, z + s * 0.013 * sin(i * 1.9)])
    const keep = painting()
    paintInto(shade)
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i],
        w = s * (0.014 + 0.003 * sin(i))
      quad(a, b, addScaled(b, [w, 0, 0.007]), addScaled(a, [w, 0, 0.007]), cream, cream, cream, cream, 0.68 - 0.068 * i)
    }
    paintInto(keep)
  }
  function soup(x, h, z, r, tallShoots = true) {
    // Faceted ivory ceramic bowl filled with bright pumpkin-orange broth.
    turn(
      x,
      h,
      z,
      [
        [0, r * 0.54, plum],
        [r * 0.11, r * 0.61, brass],
        [r * 0.46, r * 0.92, '#f7c58c'],
        [r * 0.84, r, cream],
        [r * 0.86, r * 0.89, silk],
        [r * 0.77, r * 0.85, '#eb7d12'],
        [r * 0.77, 0, '#ffd224'],
      ],
      12,
    )
    // Ring of glossy ruby seed pearls floating on the golden broth.
    for (let k = 0; k < 9; k++) {
      const t = (tau * k) / 9
      gem(x + r * 0.47 * cos(t), h + r * 0.8, z + r * 0.43 * sin(t), r * 0.115, r * 0.105, r * 0.11, '#960d36', berry, cream, 4)
    }
    // Two exuberant curling spiral jade-lime shoots rising out of the broth.
    if (tallShoots)
      for (const s of sides) {
        const pts = Array.from({length: 12}, (_, i) => [
          x + r * 0.13 * cos(i * 0.58 + s * 0.4),
          h + r * (0.83 + i * 0.056 + 0.155 * sin(i * 0.62)),
          z + s * r * (0.1 + i * 0.036 + 0.125 * cos(i * 0.62)),
        ])
        line(pts, r * 0.045, sea, lime, 4)
        gem(...pts[pts.length - 1], r * 0.055, r * 0.055, r * 0.055, jade, lime, cream, 4)
      }
    steam(x, h + 0.13, z, 0.85)
  }
  // Tall faceted cold turquoise glass tumbler with creamy foam/frost rim.
  function tumbler(x, h, z, r) {
    shadow(x, h + 0.001, z, r * 1.65, r * 1.55)
    turn(
      x,
      h,
      z,
      [
        [0, r * 0.7, teal],
        [0.018, r * 0.75, aqua],
        [1.98 * r, r * 0.98, '#0fa3c4'],
        [2.16 * r, r, cream],
        [2.24 * r, r * 0.99, silk],
        [2.24 * r, 0.86 * r, cream],
        [2.06 * r, 0.85 * r, '#66e3d8'],
        [2.06 * r, 0, aqua],
      ],
      9,
    )
    // Geometric faceted crystal diamond panes around the glass exterior.
    for (let i = 0; i < 9; i++) {
      const p = (a, b) => [x + r * (0.76 + 0.13 * b) * cos((a * tau) / 9), h + r * b, z + r * (0.76 + 0.13 * b) * sin((a * tau) / 9)]
      tri(p(i, 0.28), p(i + 1, 0.28), p(i + 0.5, 1.46), aqua, '#24c4e0', '#067f96')
      tri(p(i, 1.46), p(i + 1, 1.46), p(i + 0.5, 0.28), '#88f7ec', '#13a0bd', '#0a5d72')
    }
  }
  // Steaming ceramic mug (periwinkle/cobalt or teal) with side loop handle.
  function ceramicMug(x, h, z, r, c1 = '#4f56a8', c2 = periwinkle) {
    shadow(x, h + 0.001, z, r * 1.5, r * 1.4)
    turn(
      x,
      h,
      z,
      [
        [0, r * 0.82, ink],
        [0.02, r * 0.88, c1],
        [1.65 * r, r, c2],
        [1.75 * r, r * 0.98, cream],
        [1.75 * r, r * 0.84, silk],
        [1.5 * r, r * 0.82, bark],
        [1.5 * r, 0, '#c96f32'],
      ],
      9,
    )
    line(
      [[x + r * 0.92, h + r * 1.35, z], [x + r * 1.38, h + r * 1.2, z], [x + r * 1.36, h + r * 0.52, z], [x + r * 0.88, h + r * 0.42, z]],
      r * 0.14,
      c1,
      c2,
      4,
    )
    steam(x, h + r * 1.75, z, 0.55)
  }
  const table = 0.764
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      const x = -51.2 + i * 2.85,
        z = 1.3 + j * 3.4
      shadow(x, 0.033, z, 1.16, 0.84, 0.64)
      // Beveled honey timber tabletop planks with subtle plank grain variation.
      for (let k = 0; k < 5; k++) {
        const v = z - 0.397 + k * 0.159
        quad(
          [x - 0.697, table, v],
          [x + 0.697, table, v],
          [x + 0.697, table, v + 0.157],
          [x - 0.697, table, v + 0.157],
          '#de7633',
          '#ffa448',
          '#ffd578',
          k % 2 ? '#ffbe5c' : '#f49438',
        )
      }
      box(x, 0.714, z, 1.412, 0.03, 0.812, '#ba5222', true)
      // Tabletop sprout lamp in a faceted terracotta pot.
      shadow(x, 0.768, z, 0.29, 0.235)
      turn(x, 0.765, z, [[0, 0.09, bark], [0.14, 0.128, ember], [0.158, 0.13, brass], [0.164, 0.112, gold], [0.16, 0, '#4f2724']], 8)
      for (let k = 0; k < 5; k++) {
        const a = (k * tau) / 5 + i * 0.8
        blade(
          [x, 0.95, z],
          [x + 0.165 * cos(a), 1.19 + 0.04 * sin(a), z + 0.162 * sin(a)],
          [0.052 * sin(a), 0, -0.052 * cos(a)],
          [0, 0.07, 0],
          sea,
          '#98dc46',
          lime,
        )
      }
      lantern(x, 1.165, z, 0.056, 0.082, true)
      // Individual table stories: steaming mugs, lunch bowls, folded visor, lidded lunch tin.
      if (i === 2 && j === 0) {
        // Waving violet alien's table: steaming periwinkle mug + bowl.
        ceramicMug(x - 0.32, 0.766, z + 0.08, 0.066)
        soup(x + 0.34, 0.766, z - 0.1, 0.118)
      } else if (i === 1 && j === 0) {
        // Distant saffron & sea-glass companions sharing lunch!
        soup(x - 0.35, 0.766, z - 0.1, 0.124)
        soup(x + 0.3, 0.766, z + 0.12, 0.114)
        ceramicMug(x + 0.38, 0.766, z - 0.22, 0.062, teal, sea)
      } else if ((i + j) % 2 === 0 && !(i === 3 && j === 1)) {
        ceramicMug(x - 0.3, 0.766, z + 0.1, 0.064, teal, aqua)
      }
      if (i === 2 && j === 1) {
        // Colleague's folded teal-and-orange staff work visor on the near-right table.
        shadow(x + 0.36, 0.769, z, 0.31, 0.23)
        gem(x + 0.34, 0.803, z + 0.085, 0.162, 0.028, 0.185, teal, sea, aqua)
        turn(
          x + 0.34,
          0.787,
          z,
          [[0, 0.162, teal], [0.067, 0.172, ember], [0.095, 0.17, brass], [0.128, 0.135, sea], [0.168, 0, teal]],
          9,
          0.89,
        )
        gem(x + 0.458, 0.892, z + 0.095, 0.038, 0.034, 0.02, brass, gold, cream, 5)
      }
      if (i === 0 && j === 1) {
        // Lidded teal-and-coral lunch tin with brass clasp.
        box(x - 0.38, 0.839, z, 0.386, 0.136, 0.27, teal)
        box(x - 0.38, 0.919, z, 0.4, 0.04, 0.289, '#fa8760')
        box(x - 0.38, 0.9, z + 0.15, 0.064, 0.066, 0.02, gold, true)
      }
    }
  // HERO FOREGROUND LEFT TRAY FEAST (nearest left table, facing the open seat by the aisle).
  {
    const tx = -43.067,
      tz = 1.45,
      base = 0.801
    shadow(tx, 0.767, tz, 0.34, 0.3, 0.52)
    box(tx, 0.783, tz, 0.566, 0.032, 0.494, teal, true)
    for (const s of sides) {
      box(tx + s * 0.274, 0.805, tz, 0.02, 0.032, 0.494, sea, true)
      box(tx, 0.805, tz + s * 0.238, 0.548, 0.032, 0.02, sea, true)
    }
    // 1. Ivory pumpkin broth bowl with tall curling jade shoots & ruby seed pearls on a dark saucer.
    disc(tx - 0.094, base, tz - 0.026, 0.132, 0.132, ink, 12)
    soup(tx - 0.094, base + 0.003, tz - 0.026, 0.121, true)
    // 2. Tall cold faceted turquoise glass tumbler with creamy foam rim.
    tumbler(tx - 0.192, base, tz + 0.145, 0.065)
    // 3. Two-layer folded coral napkin with gleaming brass short spoon resting diagonally across it.
    box(tx + 0.182, 0.809, tz + 0.107, 0.158, 0.014, 0.206, '#e34234', true)
    box(tx + 0.178, 0.819, tz + 0.101, 0.146, 0.012, 0.188, '#ff5e42', true)
    rod([tx + 0.146, 0.834, tz + 0.184], [tx + 0.196, 0.836, tz + 0.062], 0.009, brass, silk, 0.007, 6)
    gem(tx + 0.199, 0.836, tz + 0.045, 0.026, 0.012, 0.037, bark, gold, cream, 7)
    // 4. Scalloped fluted pink-and-apricot dish filled with glossy faceted rose-pink fruit spheres.
    turn(tx + 0.188, base, tz - 0.108, [[0, 0.042, bark], [0.054, 0.07, brass], [0.063, 0.074, silk], [0.06, 0, '#e03e5c']], 10)
    for (let k = 0; k < 8; k++) {
      const a = (tau * k) / 8
      tri(
        [tx + 0.188 + 0.062 * cos(a), base + 0.056, tz - 0.108 + 0.062 * sin(a)],
        [tx + 0.188 + 0.076 * cos(a + 0.32), base + 0.072, tz - 0.108 + 0.076 * sin(a + 0.32)],
        [tx + 0.188 + 0.062 * cos(a + 0.64), base + 0.056, tz - 0.108 + 0.062 * sin(a + 0.64)],
        '#f27457',
        '#ffb37c',
        cream,
      )
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 5,
        rad = i < 5 ? 0.034 : 0,
        dy = i < 5 ? 0.863 : 0.878
      gem(tx + 0.188 + rad * cos(a), dy, tz - 0.108 + rad * sin(a), 0.027, 0.027, 0.028, berry, '#ff6ea8', cream, 5)
    }
    // 5. Toasted golden pinwheel roll with vivid purple spiral layers on a gold-rimmed dark saucer.
    const roll = [tx + 0.053, 0.88, tz + 0.145]
    disc(roll[0], base, roll[2], 0.098, 0.094, ink, 12)
    disc(roll[0], base + 0.002, roll[2], 0.091, 0.087, gold, 12)
    disc(roll[0], base + 0.004, roll[2], 0.084, 0.08, ink, 12)
    gem(...roll, 0.086, 0.078, 0.073, '#943742', '#f06e28', gold, 10)
    // Sliced front face of the pinwheel roll facing the entering worker.
    const cut = (a, r) => addScaled(roll, [0.058 - 0.37 * r * sin(a), r * cos(a), r * sin(a)])
    for (let i = 0; i < 14; i++) tri(cut(0, 0), cut((i * tau) / 14, 0.073), cut(((i + 1) * tau) / 14, 0.073), brass, silk, brass)
    line(
      Array.from({length: 28}, (_, i) => addScaled(cut(i * 0.56, i * 0.00255), [0.007, 0, 0])),
      0.0074,
      '#6e2178',
      '#c9469a',
      4,
    )
  }

  return {steam, soup}
}
