// Cherry and teal booth divider with marquetry and a hanging satchel.
import {cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildBoothDivider({
  tri,
  brass,
  gold,
  cream,
  sides,
  blade,
  line,
  box,
  quad,
  plum,
  bark,
  ink,
  teal,
  turn,
  gem,
  paintInto,
  shade,
  room,
  silk,
  coral,
  ember,
}) {
  // ======================================================================================
  // 5. NEAR-RIGHT CHERRY/TEAL BOOTH DIVIDER, RADIANT MARQUETRY & HANGING SATCHEL
  // ======================================================================================
  function emblem(x, h, z, r, rays = false) {
    const p = (a, b) => [x + r * a, h + r * b, z]
    const m = p(0, -0.34)
    if (rays) {
      for (let k = -3; k <= 3; k++) {
        const ang = k * 0.39,
          c = cos(ang),
          sn = sin(ang)
        tri(
          p(sn * 0.95, 0.12 + c * 0.85),
          p(sn * 1.48, 0.18 + c * 1.42),
          p(sn * 1.48 + c * 0.11, 0.18 + c * 1.42 - sn * 0.11),
          brass,
          gold,
          cream,
        )
      }
    }
    // Oversized faceted molten-gold steaming bowl.
    for (const s of sides) {
      tri(p(s * 1.02, -0.02), p(0, -0.02), m, brass, '#fff398', '#ffbe33')
      tri(p(s * 1.02, -0.02), m, p(s * 0.6, -0.65), '#ff941f', gold, '#d4521e')
      tri(p(0, -0.82), m, p(s * 0.6, -0.65), brass, '#ffd87c', '#e5721d')
      // Side steaming golden leaf blades.
      blade(p(0.14 * s, 0.14), p(0.88 * s, 1.02), [r * 0.17, r * -0.15 * s, 0], [0, 0.07 * r, -0.005], brass, gold, cream)
    }
    line([p(-1.02, 0.01), p(1.02, 0.01)], r * 0.04, cream)
    line([p(-0.38, -0.82), p(0.38, -0.82)], r * 0.075, brass, gold)
    // Tall central golden leaf flame.
    blade(p(0, 0.28), p(0, 1.52), [r * 0.23, 0, 0], [0, 0, -0.007], brass, gold, cream)
  }
  for (const [z, s] of [[3.57, -1], [2.03, 1], [1.92, -1], [0.38, 1]]) {
    const face = z + s * 0.041
    // Chamfered glowing amber-gold top rail & deep cherry molding.
    box(-41.25, 1.4, z, 2.115, 0.046, 0.094, '#ffb554', true)
    box(-41.25, 1.36, z, 2.112, 0.034, 0.089, '#9f3e24', true)
    // Warm vertical cherry/mahogany timber planks with recessed shadow seams.
    for (let i = 0; i < 14; i++) {
      const x = -42.3 + 0.15 * i
      quad(
        [x, 0, face],
        [x + 0.146, 0, face],
        [x + 0.146, 1.34, face],
        [x, 1.34, face],
        plum,
        bark,
        i % 2 ? '#c9542b' : '#9c3c27',
        '#7a3028',
      )
      quad([x + 0.146, 0, face], [x + 0.15, 0, face], [x + 0.15, 1.34, face], [x + 0.146, 1.34, face], ink, ink, plum, plum)
    }
    // Brass horizontal wainscot & frieze trim strips.
    for (const y of [0.18, 0.93, 1.325]) box(-41.25, y, face + s * 0.007, 2.078, 0.018, 0.016, gold, true)
    const v = face + s * 0.013
    // Radiant inlaid semicircular teal-and-copper sunburst marquetry panels with golden steaming bowl.
    for (const x of [-41.72, -40.76]) {
      const u = [x, 1.03, v],
        arc = []
      for (let i = 0; i <= 12; i++) {
        const a = (tau * i) / 24
        arc.push([x + 0.455 * cos(a), 0.94 + 0.375 * sin(a), v])
        if (i) {
          const warm = i === 3 || i === 4 || i === 6 || i === 7 || i === 9 || i === 10
          const c1 = warm ? (i === 6 || i === 7 ? '#d95f2a' : '#a83f25') : '#0e565e'
          const c2 = warm ? (i === 6 || i === 7 ? '#ff983c' : '#f27b32') : '#083846'
          tri(u, arc[i - 1], arc[i], warm ? '#8f3422' : teal, c1, c2)
        }
      }
      tri(u, arc[0], arc[12], teal, '#07323f', '#0d505c')
      // Raised chamfered brass arch molding + pumpkin piping line.
      line(arc, 0.014, brass, cream, 5)
      line([arc[0], arc[12]], 0.012, brass, gold, 4)
      emblem(x, 1.085, v + s * 0.011, 0.155, false)
    }
  }
  // Practical curved brass J-hook & plump personal canvas/leather satchel hanging cleanly on the divider.
  for (const [x, z] of [[-42.135, 3.48], [-41.05, 2.12]]) {
    const dir = z > 3 ? -1 : 1
    const wallZ = z - dir * 0.054
    // Circular chamfered brass wall escutcheon plate & sculpted J-hook.
    turn(x, 1.275, wallZ, [[0, 0.042, bark], [0.015, 0.046, brass], [0.02, 0.034, gold]], 8)
    line([[x, 1.275, wallZ], [x, 1.265, z + dir * 0.022], [x, 1.23, z + dir * 0.036], [x, 1.268, z + dir * 0.046]], 0.016, brass, cream, 5)
    gem(x, 1.276, z + dir * 0.048, 0.026, 0.026, 0.024, brass, gold, cream, 6)
    // Contact shadow of satchel against the cherry divider.
    paintInto(shade)
    quad(
      [x - 0.115, 0.87, wallZ + dir * 0.004],
      [x + 0.115, 0.87, wallZ + dir * 0.004],
      [x + 0.125, 1.11, wallZ + dir * 0.004],
      [x - 0.125, 1.11, wallZ + dir * 0.004],
      ink,
      ink,
      plum,
      plum,
      0.35,
    )
    paintInto(room)
    // Twin taut leather straps looping over the hook down to brass side D-ring buckles.
    line(
      [[x - 0.092, 1.055, z], [x - 0.018, 1.258, z + dir * 0.028], [x + 0.018, 1.258, z + dir * 0.028], [x + 0.095, 1.055, z]],
      0.013,
      '#5c212e',
      '#a84d35',
      5,
    )
    for (const sx of [-0.095, 0.095]) gem(x + sx, 1.052, z, 0.021, 0.025, 0.022, bark, gold, silk, 5)
    // Plump faceted cream-canvas & warm-tan leather satchel body.
    turn(
      x,
      0.895,
      z,
      [
        [0, 0, bark],
        [0.015, 0.108, '#9c4a2e'],
        [0.065, 0.128, '#c87242'],
        [0.165, 0.126, '#efc18e'],
        [0.205, 0.105, cream],
        [0.215, 0, silk],
      ],
      8,
      0.42,
    )
    // Folded cream canvas front flap with stitched tan piping & small front brass clasp pocket.
    const fz = z + dir * 0.054
    quad([x - 0.092, 0.965, fz], [x + 0.092, 0.965, fz], [x + 0.106, 1.088, fz], [x - 0.106, 1.088, fz], '#f5d2a4', '#f5d2a4', cream, cream)
    line([[x - 0.092, 0.965, fz + dir * 0.003], [x + 0.092, 0.965, fz + dir * 0.003]], 0.006, bark, brass, 4)
    box(x, 0.948, fz + dir * 0.007, 0.044, 0.056, 0.016, bark, true)
    box(x, 0.955, fz + dir * 0.015, 0.026, 0.024, 0.008, gold, true)
    // Coral-orange three-leaf emblem inlaid on the satchel flap.
    const ez = fz + dir * 0.008
    blade([x, 0.99, ez], [x, 1.078, ez], [0.021, 0, 0], [0, 0, dir * 0.008], bark, coral, gold)
    for (const sx of sides)
      blade([x, 0.995, ez], [x + sx * 0.052, 1.052, ez], [0.015, -0.012 * sx, 0], [0, 0, dir * 0.007], bark, ember, coral)
  }

  return {emblem}
}
