// Cooks and diners of the crew kitchen, painted into peopleFeast1 so Hide guests removes them.
import {cos, sin} from '../../core/scene-context.mjs'
import {addScaled, mixPoints} from '../../core/points.mjs'
import {seats} from '../../building/fittings/shared.mjs'

export function buildKitchenDiners({
  paintInto,
  staff,
  sides,
  gem,
  ink,
  gold,
  silk,
  cream,
  line,
  bark,
  sea,
  aqua,
  teal,
  turn,
  brass,
  ember,
  tri,
  blade,
  lime,
  plum,
  rod,
  coral,
  soup,
  steam,
}) {
  // ======================================================================================
  // 8. EXPRESSIVE ALIEN COOKS & DINERS (staff batch -> peopleFeast1)
  // ======================================================================================
  paintInto(staff)
  function face(x, h, z, yaw, r, squint = false) {
    const f = (u, y, d) => [x + r * (d * cos(yaw) - u * sin(yaw)), h + r * y, z + r * (d * sin(yaw) + u * cos(yaw))]
    for (const s of sides) {
      gem(...f(0.435 * s, 0.024, 0.81), r * 0.198, r * (squint ? 0.16 : 0.262), r * 0.198, ink, ink, '#522444', 6)
      gem(...f(0.435 * s, 0.082, 0.995), r * 0.082, r * 0.084, r * 0.082, gold, silk, cream, 5)
    }
    line([f(-0.22, -0.24, 0.918), f(-0.04, -0.335, 0.938), f(0.11, -0.325, 0.942), f(0.235, -0.208, 0.9)], r * 0.046, ink)
  }
  function badge(p) {
    gem(...p, 0.044, 0.048, 0.048, bark, gold, cream, 5)
    gem(...addScaled(p, [0.034, 0, 0]), 0.02, 0.024, 0.02, sea, aqua, cream, 4)
  }
  // Seated left-row aliens:
  //  1. Violet leaf-fin alien waving cheerfully over a steaming mug (-45.85, 0.56).
  //  2. Golden saffron conical-crested diner chatting across lunch (-48.0, 0.56).
  for (const [x, z, wave] of [[-45.85, 0.56, true], [-48, 0.56, false]]) {
    const chair = seats.find(q => q.area === 'CAFE' && Math.hypot(q.x - x, q.z - z) < 0.01)
    if (chair) chair.occupied = true
    const skin = wave ? ['#733396', '#c463d4', '#ffd0f2'] : ['#bc4f14', '#ffa622', '#fff590']
    for (const s of sides) {
      const a = x + 0.129 * s
      line([[a, 0.56, z], [a, 0.56, z + 0.414], [a, 0.113, z + 0.458]], 0.074, teal)
      gem(a, 0.107, z + 0.491, 0.093, 0.09, 0.156, ink, teal, sea)
    }
    turn(x, 0.474, z, [[0, 0.151, ink], [0.093, 0.222, sea], [0.372, 0.198, teal], [0.46, 0.246, sea], [0.498, 0.16, aqua]], 8, 0.803)
    // Pointed saffron/amber uniform shoulder mantle with gold piping & uniform patch.
    turn(x, 0.885, z, [[0, 0.284, brass], [0.045, 0.264, ember], [0.148, 0.165, gold], [0.195, 0.166, '#bd391f']], 9, 0.867)
    if (wave) {
      // Dramatic folded teal-and-gold triangular front capelet tip!
      tri([x + 0.26, 0.9, z - 0.06], [x + 0.26, 0.9, z + 0.14], [x + 0.29, 0.64, z + 0.04], teal, sea, gold)
    }
    badge([x + 0.238, 0.964, z + 0.048])
    const hx = x - (wave ? -0.02 : 0.065),
      hz = z + 0.075,
      head = wave ? 1.225 : 1.17
    if (wave) {
      // Two long sweeping jade/lime leaf fins curving back from the crown + two swept lavender cheek fins!
      for (const s of sides)
        blade(
          [hx + 0.03 * s, head + 0.17, hz - 0.04],
          [hx - 0.14 + 0.19 * s, head + 0.53 - 0.1 * s, hz - 0.62],
          [0.105, 0, 0.034],
          [0, 0.27, 0],
          sea,
          '#72c92d',
          lime,
        )
      for (const s of sides)
        blade(
          [hx + 0.09 * s, head + 0.12, hz - 0.039],
          [hx + 0.27 * s - 0.13, head - 0.11, hz - 0.45],
          [0, 0.13, 0],
          [0.12 * s, 0.11, 0],
          plum,
          skin[1],
          skin[2],
        )
    } else {
      // Golden conical hood/crest plates for the saffron colleague.
      for (let i = 0; i < 3; i++)
        gem(hx - 0.18 + 0.157 * i, head + 0.212, hz - 0.03, 0.075, 0.192 - 0.045 * i, 0.128, ember, brass, silk, 5, -0.24)
    }
    gem(hx, head, hz, 0.298, 0.252, 0.284, ...skin, 10, 0.083)
    face(hx, head, hz, wave ? 0.91 : 2.06, 0.295)
    for (const s of sides) {
      const greeting = wave && s === 1
      const a = [x + s * 0.196, 0.878, z + 0.051],
        b = [x + s * 0.291, 0.832, z + 0.288],
        c = greeting ? [x + 0.368, 1.14, z + 0.445] : [x + s * 0.249, 0.92, z + 0.499]
      rod(a, b, 0.093, teal, sea, 0.079)
      gem(...b, 0.067, 0.066, 0.071, skin[0], skin[1])
      rod(b, c, 0.062, ...skin.slice(0, 2), 0.042)
      gem(...mixPoints(b, c, 0.83), 0.058, 0.058, 0.06, brass, gold, silk, 5)
      gem(...c, 0.062, 0.082, 0.085, ...skin, 6)
      // Four expressive spread waving fingers in greeting!
      if (greeting)
        for (let k = -1.5; k <= 1.5; k += 1) {
          const d = addScaled(c, [k * 0.018, 0.138 - 0.024 * Math.abs(k), k * 0.046])
          rod(addScaled(c, [0, 0.02, 0.022 * k]), d, 0.022, skin[1], skin[2], 0.017)
          gem(...d, 0.018, 0.02, 0.018, ...skin, 4)
        }
    }
  }
  // Distant seated colleagues leaning toward each other over lunch (sea-glass & sunset-plume aliens).
  for (const z of [2.04, 5.44]) {
    const x = -48.7
    turn(x, 0.889, z, [[0, 0.348, teal], [0.041, 0.358, brass], [0.178, 0.2, z < 3 ? sea : ember]], 9, 0.78)
    for (let i = 0; i < 3; i++)
      blade(
        [x, 1.33, z],
        [x - 0.2 + i * 0.15, 1.55 + i * 0.06, z + 0.14],
        [0.074, 0.014, 0.02],
        [0, 0.12, 0.03],
        teal,
        z < 3 ? aqua : brass,
        z < 3 ? lime : silk,
      )
    if (z < 3) {
      // Sea-glass rounded head & cheerful tilted posture facing their saffron friend across the table.
      gem(x, 1.18, z, 0.245, 0.235, 0.23, '#2a8f88', '#79d9c8', '#d4fff2', 9)
    }
    badge([x + 0.301, 0.954, z - 0.033])
    face(x, 1.18, z, -0.887, 0.245, true)
  }
  // Right-queue shift workers:
  //  Near (-45.3, 5.95): turquoise crystalline fin-crested worker eagerly reaching for the server's bowl!
  //  Far (-47.9, 5.95): coral/plum worker waiting down the line.
  for (const [x, near] of [[-45.3, true], [-47.9, false]]) {
    const z = 5.95
    // Vibrant orange/copper mantle collar over dark teal work tunic.
    turn(
      x,
      1.227,
      z,
      [[0, 0.412, teal], [0.052, 0.412, near ? brass : sea], [0.172, 0.236, near ? ember : aqua], [0.21, 0.24, gold]],
      9,
      0.8,
    )
    if (near) {
      // Faceted crystalline turquoise-to-sky-blue head + 5 swept-back translucent aqua fin crests!
      gem(x, 1.575, z, 0.298, 0.256, 0.282, '#198ea8', '#5ce0eb', '#d4ffff', 10, 0.06)
      for (let k = 0; k < 4; k++)
        for (const s of sides) {
          blade(
            [x + 0.11 * s, 1.62 + 0.04 * k, z - 0.04],
            [x + s * (0.27 - 0.04 * k), 1.52 + 0.16 * k, z - 0.58 + 0.04 * k],
            [0.062, 0.092, 0.012],
            [0.08 * s, 0.112, 0],
            teal,
            '#45e2eb',
            '#d4fff8',
          )
        }
      // Central swept crown fin crest!
      blade([x, 1.76, z - 0.02], [x - 0.02, 1.98, z - 0.54], [0.025, 0.085, 0], [0, 0.14, 0], sea, aqua, cream)
    } else {
      for (let k = 0; k < 3; k++)
        for (const s of sides) {
          blade(
            [x + 0.124 * s, 1.65, z - 0.047],
            [x + s * (0.25 - 0.036 * k), 1.543 + 0.185 * k, z - 0.526 + 0.041 * k],
            [0.058, 0.09, 0.01],
            [0.073 * s, 0.108, 0],
            plum,
            '#fe7b47',
            silk,
          )
        }
    }
    face(x, 1.572, z, 1.071, 0.296)
    badge([x + 0.342, 1.284, z - 0.073])
    for (const s of sides) {
      const a = [x + 0.242 * s, 1.17, z + 0.055],
        b = [x + 0.31 * s, 1.169, z + 0.36],
        c = [x + 0.162 * s - 0.11, near ? 1.49 : 1.28, z + 0.68]
      rod(a, b, 0.103, teal, sea, 0.08)
      gem(...b, 0.084, 0.08, 0.086, teal, sea)
      rod(b, c, 0.075, sea, aqua, 0.042)
      gem(...mixPoints(b, c, 0.77), 0.064, 0.063, 0.065, ember, brass, silk)
      gem(...c, 0.072, 0.058, 0.08, sea, aqua, cream)
    }
  }
  // HERO COOK 1: Buttery-enamel Cloche-Head Dinner Server leaning gently over the pass (-45.15, 7.32).
  {
    const x = -45.15,
      z = 7.318
    // Three telescoping layered buttery-enamel chest bowls with glowing amber seam rings & persimmon leaf stamps.
    for (let i = 0; i < 3; i++) {
      const y = 1.608 + i * 0.132,
        r = 0.31 - i * 0.022,
        v = z - i * 0.054
      turn(
        x,
        y,
        v,
        [
          [0, r, bark],
          [0.022, r * 1.048, brass],
          [0.082, r * 0.85, '#ffd485'],
          [0.106, r * 0.63, cream],
          [0.11, r * 0.5, '#ff5e1f'],
          [0.142, r * 0.535, '#ffa044'],
        ],
        12,
        0.795,
        -0.18,
      )
      // Glowing amber chest stud + persimmon leaf stamp motif.
      gem(x, y + 0.112, v - 0.14, 0.044, 0.046, 0.04, ember, gold, cream, 6)
      for (const a of [-0.66, 0.13, 0.91]) {
        const p = [x + r * sin(a), y + 0.026 - r * sin(a) * 0.18, v - r * 0.818 * cos(a)]
        tri(p, addScaled(p, [0.028, 0.052, 0]), addScaled(p, [-0.028, 0.056, 0]), ember, coral, gold)
      }
    }
    // Wide domed buttery-enamel cloche lid head with segmented seams, copper brim, broad happy smile & arched handle.
    const u = x - 0.02,
      h = 2.032,
      v = z - 0.195
    turn(
      u,
      h,
      v,
      [
        [0, 0, ember],
        [0, 0.334, gold],
        [0.024, 0.358, bark],
        [0.052, 0.352, brass],
        [0.078, 0.338, silk],
        [0.198, 0.268, cream],
        [0.272, 0.128, '#ffe898'],
        [0.284, 0, brass],
      ],
      14,
      0.92,
      -0.225,
    )
    const hood = (a, b) => [u + 0.342 * sin(a), h + b - 0.076 * sin(a), v - 0.314 * cos(a)]
    // Vertical cloche panel ribs & warm decorative rivets.
    for (const a of [-0.92, -0.32, 0.32, 0.92]) {
      line([hood(a, 0.055), hood(a, 0.19), hood(a * 0.5, 0.26)], 0.01, bark, brass, 4)
      gem(...hood(a, 0.062), 0.018, 0.018, 0.018, ember, gold, cream, 4)
    }
    // Broad friendly curved dark smiling slot!
    const smile = [-0.42, -0.16, 0.14, 0.42, 0.68, 0.92].map((a, i) => hood(a, 0.102 + 0.0095 * (i - 2.5) ** 2))
    line(smile, 0.022, ink, ink, 5)
    // Arched brass cloche lid handle on top.
    line(
      [
        [u - 0.085, h + 0.262, v],
        [u - 0.082, h + 0.348, v],
        [u + 0.014, h + 0.376, v],
        [u + 0.075, h + 0.312, v],
        [u + 0.056, h + 0.255, v],
      ],
      0.027,
      bark,
      gold,
      6,
    )
    // Articulated copper ball-and-socket shoulders & elbows, segmented forearms & 3-fingered hands.
    for (const s of sides) {
      const a = [x + s * 0.278, 1.98, z],
        b = [x + s * 0.535, 1.68, z - 0.115],
        c = s < 0 ? [x - 0.435, 1.56, 6.78] : [x + 0.645, 1.91, 6.91]
      for (const p of [a, b]) {
        gem(...p, 0.098, 0.094, 0.098, bark, brass, silk, 7)
        gem(...addScaled(p, [0.022, 0, -0.072]), 0.054, 0.053, 0.054, plum, ember, gold, 5)
      }
      rod(a, b, 0.069, gold, cream, 0.051, 6)
      rod(b, c, 0.052, brass, silk, 0.078, 6)
      gem(...c, 0.098, 0.06, 0.07, bark, brass, silk)
      for (let k = -1; k <= 1; k++)
        rod(addScaled(c, [0, 0, k * 0.04]), addScaled(c, [0.132, 0.048, k * 0.052 - 0.036]), 0.022, '#ffd172', cream)
    }
    // Steaming ivory broth bowl offered gently right out over the pass!
    soup(-45.505, 1.595, 6.77, 0.158, true)
  }
  // HERO COOK 2: Round basalt Kettle Sen whisking in a russet bowl further down the counter (-48.62, 7.38).
  {
    const x = -48.62,
      z = 7.381
    // Olive-moss leafy wrap & apron over Kettle Sen's rounded torso.
    turn(x, 1.599, z, [[0, 0.415, '#254438'], [0.125, 0.41, '#6f8e36'], [0.32, 0.325, '#a6bc48'], [0.39, 0.195, teal]], 9)
    blade([x - 0.23, 1.96, z - 0.12], [x + 0.32, 1.62, z - 0.3], [0.11, 0.075, 0], [0, 0, -0.34], teal, '#86af40', lime)
    blade([x + 0.22, 1.94, z - 0.12], [x - 0.26, 1.64, z - 0.28], [0.09, -0.06, 0], [0, 0, -0.3], teal, '#66963a', '#b7d95c')
    // Smooth faceted warm-basalt pebble head with tiny glossy eyes & warm amber glints.
    gem(x, 2.1, z, 0.362, 0.232, 0.278, '#463542', '#756665', '#cbb79f', 11, 0.085)
    for (const s of sides) {
      gem(x + s * 0.148 + 0.04, 2.1, z - 0.242, 0.054, 0.058, 0.045, ink, plum, bark, 6)
      gem(x + s * 0.148 + 0.04, 2.107, z - 0.274, 0.025, 0.026, 0.024, brass, silk, cream, 5)
      const elbow = [x + 0.435 * s, 1.76, z - 0.18],
        hand = s > 0 ? [x + 0.135, 1.712, z - 0.526] : [x - 0.115, 1.97, z - 0.462]
      rod([x + s * 0.235, 1.875, z], elbow, 0.108, teal, '#789033', 0.084)
      rod(elbow, hand, 0.041, bark, '#cb8959', 0.054)
      gem(...hand, 0.061, 0.063, 0.068, bark, '#e09352', silk, 5)
    }
    // Gentle serene smile on Kettle Sen's basalt face.
    line([[x - 0.055, 2.01, z - 0.262], [x + 0.03, 1.995, z - 0.268], [x + 0.11, 2.01, z - 0.262]], 0.012, ink)
    // Russet ceramic mixing bowl with golden broth/batter + wire balloon whisk caught mid-turn.
    turn(
      x + 0.078,
      1.685,
      z - 0.48,
      [[0, 0.094, plum], [0.072, 0.15, bark], [0.136, 0.168, '#d47638'], [0.148, 0.138, gold], [0.148, 0, '#f29f30']],
      10,
    )
    steam(x + 0.078, 1.85, z - 0.48, 0.95)
    rod([x - 0.158, 2.06, z - 0.45], [x - 0.045, 1.915, z - 0.492], 0.023, bark, gold, 0.018, 5)
    for (const s of [-1, 0, 1])
      line([[x - 0.045, 1.915, z - 0.492], [x + s * 0.06, 1.85, z - 0.492], [x + 0.072, 1.805, z - 0.474]], 0.007, silk, cream, 4)
  }
}
