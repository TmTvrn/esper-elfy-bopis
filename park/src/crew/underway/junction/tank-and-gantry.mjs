// Middle of the Spine Street junction: the glowing coolant tank column with its floating bobbler, and the overhead gantry
// with glass coolant pipes, valves and task lamps (lidB). Tugger and walking lanes stay clear.
import {PI, STEEL, COOL} from '../sectors-and-lanes.mjs'
import {cos, sin} from '../../../core/scene-context.mjs'
import * as T from 'three'
import {aroundCircle} from '../../../core/lists.mjs'

export function buildTankAndGantry(kit) {
  const {dark, iron, blue, cobalt, gold, brass, hot, red, aqua, milk, shade, light, tau, local} = kit
  // 1) CENTRAL JUNCTION HERO COLUMN: bioluminescent cyan specimen/coolant tank,
  //    a floating bobbler + folded skiff, brass viewport, dials & red handwheel.
  {
    const {panel, oct, rect, disc, rod, gRod, flange, gem, tube, front, gFront, cyl, face, join, oval} = local(-37.68, 27.23, -0.93)
    // Rear structural pier armor with crisp cobalt-blue corner ribs & gold trim collars
    panel(oct(0, 1.94, 2.56, 3.62, 0.28), 0.11, 0.56, iron, 0.06)
    for (const s of [-1, 1]) {
      panel(oct(s * 1.19, 1.92, 0.22, 3.44, 0.04), 0.22, 0.46, cobalt, 0.08)
      rect(s * 1.19, 1.92, 0.228, 0.06, 3.12, gold)
    }
    // Indigo riveted waist plinth & glowing cyan-teal flared foot
    panel(oct(0, 0.46, 2.7, 0.82, 0.13), 0.61, 0.88, '#354296', 0.11)
    rect(0, 0.84, 0.618, 2.34, 0.045, gold)
    panel(oct(-0.31, 0.2, 2.26, 0.4, 0.11), 0.77, 1.12, '#196e94', 0.16)
    rect(-0.31, 0.36, 0.784, 1.88, 0.042, aqua)
    rect(-0.31, 0.05, 0.784, 1.96, 0.048, '#1cf6eb')
    // Safety-orange shoulder housing, dark gasket & thick beveled brass viewport bezel
    {
      const o = oct(-0.34, 1.84, 1.94, 2.38, 0.39),
        win = oct(-0.34, 1.85, 1.38, 1.93, 0.3),
        at = (q, v) => q.map(([u, h]) => [u, h, v])
      join(at(o, 0.12), at(o, 0.58), i => (i % 3 === 0 ? light(hot, 0.3) : i % 3 === 1 ? hot : shade(hot, 0.3)))
      join(at(o, 0.58), at(win, 0.58), i => (i < 3 || i > 6 ? light(hot, 0.2) : shade(hot, 0.12)))
    }
    for (const s of [-1, 1]) rod([-0.34 + s * 0.92, 0.82, 0.58], [-0.34 + s * 0.92, 2.86, 0.58], 0.045, cobalt, 6)
    // Open window frames (solid panels here used to hide the whole chamber): dark collar, then brass bezel ring
    {
      const win = oct(-0.34, 1.85, 1.38, 1.93, 0.3),
        dk = oct(-0.34, 1.85, 1.74, 2.21, 0.34),
        br = oct(-0.34, 1.85, 1.62, 2.12, 0.34)
      const at = (q, v) => q.map(([u, h]) => [u, h, v])
      join(at(dk, 0.618), at(win, 0.618), i => (i % 2 ? shade(dark, 0.1) : dark))
      join(at(dk, 0.618), at(br, 0.618), i => shade(dark, 0.2))
      join(at(br, 0.618), at(br, 0.682), i => (i < 4 ? light(brass, 0.25) : shade(brass, 0.25)))
      join(at(br, 0.682), at(win, 0.682), i => (i % 2 ? light(brass, 0.35) : brass))
    }
    // Recessed 3D octagonal bioluminescent specimen/coolant chamber (v = .30 back -> .68 front)
    const gOuter = oct(-0.34, 1.85, 1.38, 1.93, 0.3)
    const gBack = oct(-0.34, 1.85, 1.2, 1.74, 0.27)
    front(gBack, 0.3, ['#09567c', '#0f8b9d', '#12bac0', '#0b789a', '#063d69', '#0b6d90', '#094d78', '#0c8a9e'])
    // Subtle backlit vertical coolant ribs & luminous aqua core behind the fluid
    for (let i = -2; i <= 2; i++) rect(-0.34 + i * 0.22, 1.85, 0.308, 0.032, 1.52, i === 0 ? '#6afffa' : '#1ad6d8')
    disc(-0.34, 1.92, 0.314, 0.52, '#26f5ea', 10, 0.68)
    disc(-0.34, 1.92, 0.32, 0.3, '#a2ffff', 8, 0.4)
    join(
      gBack.map(([u, h]) => [u, h, 0.3]),
      gOuter.map(([u, h]) => [u, h, 0.68]),
      i => (i < 2 || i > 5 ? ['#0a728e', '#1095a6', '#3cf8f0', '#2be6e2'] : ['#085278', '#0b6b8d', '#22d6d8', '#15b3c4']),
    )
    // Sculpted 3D 6-blade golden turbine impeller at tank bottom (v = .47)
    cyl(-0.34, 1.25, 0.47, 0.16, 0.18, '#b55519', 10)
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3,
        a1 = a + 0.44
      const b0 = [-0.34 + 0.11 * cos(a), 1.25 + 0.11 * sin(a), 0.43]
      const b1 = [-0.34 + 0.46 * cos(a + 0.18), 1.25 + 0.46 * sin(a + 0.18), 0.55]
      const b2 = [-0.34 + 0.49 * cos(a1 + 0.22), 1.25 + 0.49 * sin(a1 + 0.22), 0.49]
      const b3 = [-0.34 + 0.16 * cos(a1), 1.25 + 0.16 * sin(a1), 0.4]
      face([b0, b1, b2, b3], ['#d46d18', '#ffe85c', milk, gold])
      // Thickness rim on leading edge
      face([b1, b2, [b2[0], b2[1], b2[2] - 0.045], [b1[0], b1[1], b1[2] - 0.045]], ['#fff6c4', gold, '#c46212', '#d9781a'])
    }
    rod([-0.34, 1.25, 0.34], [-0.34, 1.25, 0.56], 0.13, '#dd6b27', 10)
    disc(-0.34, 1.25, 0.568, 0.086, milk, 8)
    // 3D helical bioluminescent cyan coolant vortex ribbon spiraling in full depth (v = .40..62)
    let last
    for (let i = 0; i <= 26; i++) {
      const t = i / 26,
        h = 0.96 + t * 1.82,
        ang = t * 8.8 - 0.72,
        u = -0.34 + 0.44 * sin(ang),
        vz = 0.5 + 0.11 * cos(ang)
      const row = [-0.11, -0.052, -0.018, 0.105].map(dx => [u + dx, h, vz + dx * 0.18])
      if (last)
        for (let j = 0; j < 3; j++) {
          const cA = ['#0bc4da', '#f8ffff', aqua][j],
            cB = ['#58ffff', '#c4ffff', '#17c9c2'][j]
          face([last[j], last[j + 1], row[j + 1], row[j]], [cA, cB, cB, cA])
        }
      last = row
    }
    // A bobbler floating in upper-left of tank
    {
      const ju = -0.54,
        jh = 2.24,
        jv = 0.49
      // Faceted glowing dome bell with scalloped skirt
      const bellRim = aroundCircle(8, t => [ju + 0.2 * cos(t), jh - 0.05 + 0.025 * sin(t * 4), jv + 0.14 * sin(t)])
      const bellMid = aroundCircle(8, t => [ju + 0.16 * cos(t), jh + 0.09, jv + 0.11 * sin(t)])
      const bellTop = [ju, jh + 0.19, jv]
      join(bellRim, bellMid, i => (i % 2 ? ['#38fff6', '#8cffff', '#d8ffff', '#52fff4'] : ['#20d8e6', '#68f8ff', '#b2ffff', '#3aeef4']))
      for (let i = 0; i < 8; i++) face([bellMid[i], bellMid[(i + 1) % 8], bellTop], ['#82ffff', '#d4ffff', '#ffffff'])
      // Radiant pink-gold glowing nucleus under the bell
      gem(ju, jh + 0.03, jv, 0.075, '#ff7ce0', 1.15)
      // three eyes in a row, two mitten paddles: the same bobblers that swim past the portholes
      for (let k = 0; k < 3; k++) {
        gem(ju - 0.075 + k * 0.075, jh + 0.055, jv + 0.135, 0.028, '#fffaf0', 1)
        gem(ju - 0.07 + k * 0.075, jh + 0.052, jv + 0.16, 0.014, '#1c1826', 1)
      }
      for (const s of [-1, 1])
        tube(
          [[ju + s * 0.18, jh - 0.02, jv], [ju + s * 0.27, jh - 0.1, jv + 0.03], [ju + s * 0.24, jh - 0.19, jv + 0.04]],
          0.035,
          '#ff9ce8',
          5,
        )
      tube([[ju, jh + 0.18, jv], [ju - 0.04, jh + 0.28, jv], [ju + 0.05, jh + 0.33, jv]], 0.018, '#d4ffff', 5)
    }
    // Iconic 3D folded magenta origami sailboat riding the cyan vortex (upper-right of tank)
    {
      const su = -0.14,
        sh = 1.9,
        sv = 0.56
      // 3D faceted hull
      face(
        [[su - 0.26, sh + 0.06, sv], [su + 0.2, sh + 0.04, sv], [su + 0.12, sh - 0.06, sv + 0.05], [su - 0.18, sh - 0.05, sv + 0.05]],
        ['#ff90e4', '#fff6ee', '#a41e8e', '#f4238a'],
      )
      face(
        [[su - 0.26, sh + 0.06, sv], [su - 0.18, sh - 0.05, sv + 0.05], [su - 0.15, sh - 0.04, sv - 0.05]],
        ['#ff75d8', '#9e1b85', '#721466'],
      )
      face(
        [[su + 0.2, sh + 0.04, sv], [su + 0.12, sh - 0.06, sv + 0.05], [su + 0.1, sh - 0.05, sv - 0.05]],
        ['#ffe0f8', '#c22296', '#851672'],
      )
      // Twin angled folded triangular sails catching cyan light
      face(
        [[su - 0.03, sh + 0.08, sv + 0.01], [su - 0.03, sh + 0.46, sv], [su - 0.26, sh + 0.09, sv - 0.02]],
        ['#ff38a6', '#ffe8fd', '#ff289f'],
      )
      face(
        [[su + 0.01, sh + 0.39, sv + 0.02], [su + 0.01, sh + 0.08, sv + 0.01], [su + 0.19, sh + 0.07, sv - 0.01]],
        ['#ff94e8', '#ff4ec2', '#d81f92'],
      )
    }
    // 20 3D faceted polygonal bubbles rising at varied depths inside the tank
    for (let i = 0; i < 20; i++) {
      const bu = -0.34 + 0.52 * sin(i * 11.37),
        bh = 1.08 + (1.52 * ((i * 7) % 19)) / 19,
        bv = 0.39 + (0.22 * ((i * 5) % 7)) / 7,
        br = 0.019 + (0.036 * (i % 4)) / 3
      gem(bu, bh, bv, br, i % 3 ? '#b4ffff' : '#56fff6', 1.08)
    }
    // Translucent octagonal glass front pane + specular diagonal streaks (glassBuckets -> shellB)
    gFront(gOuter, 0.685, ['#3ad8f0', '#1cb8d4', '#0f8ec0', '#0c72b4', '#14a0c8', '#30d8f0', '#1090c0', '#28c8e0'])
    gFront([[-0.84, 2.52], [-0.66, 2.52], [-0.02, 1.22], [-0.18, 1.22]], 0.69, '#f2ffff')
    gFront([[-0.42, 2.62], [-0.31, 2.62], [0.14, 1.64], [0.04, 1.64]], 0.69, '#d4ffff')
    // Crisp aqua rim lines + 16 sculpted 3D brass hex bolts around viewport bezel
    for (const u of [-0.98, 0.29]) rect(u, 1.85, 0.694, 0.018, 1.28, '#beffff')
    for (const [u, h] of oct(-0.34, 1.85, 1.52, 2.01, 0.33)) rod([u, h, 0.665], [u, h, 0.715], 0.042, gold, 6)
    for (const [u, h] of [[-0.76, 2.85], [0.08, 2.85], [-0.76, 0.85], [0.08, 0.85]])
      rod([u, h, 0.665], [u, h, 0.715], 0.042, STEEL, 6)
    // Riveted safety-orange octagonal shoulder cupola + brass crown collar + overhead manifold neck
    panel([[-1.3, 2.82], [-1.27, 3.16], [-0.64, 3.66], [0.22, 3.66], [0.62, 3.28], [1.2, 3.1], [1.27, 2.8]], 0.55, 0.78, hot, 0.13)
    for (let i = 0; i < 5; i++) {
      const ru = -0.88 + i * 0.32
      rod([ru, 2.86, 0.56], [ru * 0.65 - 0.12, 3.58, 0.46], 0.032, brass, 6)
    }
    for (const [h, r, H, c] of [[3.66, 0.52, 0.18, dark], [3.8, 0.46, 0.22, hot], [3.93, 0.56, 0.14, iron], [3.71, 0.55, 0.06, gold]])
      cyl(-0.29, h, 0.07, r, H, c, 10)
    // Two expressive analog pressure dial gauges with brass bezels, red danger arcs, needles & copper tubes
    for (const [u, h, r, s] of [[0.79, 2.48, 0.365, 1], [1.08, 1.98, 0.255, -1]]) {
      rod([u, h, 0.08], [u, h, 0.47], r, dark, 12)
      rod([u, h, 0.43], [u, h, 0.495], r * 1.04, brass, 12)
      disc(u, h, 0.498, r * 0.92, gold, 12)
      disc(u, h, 0.503, r * 0.81, '#fff2cc', 12)
      // Red-orange high-pressure zone arc on right quadrant of dial
      for (let k = 0; k < 3; k++) {
        const a0 = 0.25 + k * 0.42,
          a1 = a0 + 0.38
        front(
          [
            [u + r * 0.62 * sin(a0), h + r * 0.62 * cos(a0)],
            [u + r * 0.76 * sin(a0), h + r * 0.76 * cos(a0)],
            [u + r * 0.76 * sin(a1), h + r * 0.76 * cos(a1)],
            [u + r * 0.62 * sin(a1), h + r * 0.62 * cos(a1)],
          ],
          0.506,
          k === 2 ? red : hot,
        )
      }
      // 9 crisp radial tick marks
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.52,
          ca = cos(a),
          sa = sin(a),
          r0 = i % 2 ? r * 0.6 : r * 0.54,
          r1 = r * 0.75
        rod([u + r0 * sa, h + r0 * ca, 0.508], [u + r1 * sa, h + r1 * ca, 0.508], r * 0.026, iron, 4)
      }
      // Expressive tapered needle with crimson counterweight tail
      front([[u - 0.036, h + s * 0.034], [u + 0.036, h - s * 0.03], [u + s * r * 0.54, h + r * 0.48]], 0.514, dark)
      front([[u + 0.024, h - s * 0.022], [u - 0.024, h + s * 0.024], [u - s * r * 0.2, h - r * 0.18]], 0.514, red)
      disc(u, h, 0.52, r * 0.115, brass, 8)
      disc(u, h, 0.524, r * 0.06, dark, 6)
      // Subtle glass highlight wedge on dial
      gFront(
        [[u - r * 0.48, h + r * 0.52], [u - r * 0.12, h + r * 0.66], [u + r * 0.32, h + r * 0.12], [u - r * 0.08, h - 0.06]],
        0.528,
        '#ffffff',
      )
      // Copper capillary tube into side wall
      tube([[u, h - r * 0.95, 0.28], [u - 0.12, h - r * 1.12, 0.22], [0.42, h - r * 1.12, 0.22]], 0.026, brass, 5)
    }
    // Curved friendly-face louver grille ("smile") in chamfered gold frame
    panel(oct(0.75, 1.62, 0.68, 0.36, 0.07), 0.44, 0.38, brass, 0.14)
    for (let i = 0; i < 3; i++) {
      rect(0.75, 1.52 + i * 0.092, 0.448, 0.42 + 0.045 * i, 0.056, dark)
      rect(0.75, 1.495 + i * 0.092, 0.454, 0.41 + 0.045 * i, 0.014, gold)
    }
    // Chunky red 5-spoke shutoff handwheel valve with brass packing bonnet & finger grips
    cyl(0.93, 1.05, 0.18, 0.19, 0.18, cobalt, 8)
    rod([0.93, 1.05, 0.14], [0.93, 1.05, 0.52], 0.15, brass, 6)
    rod([0.93, 1.05, 0.5], [0.93, 1.05, 0.65], 0.105, iron, 8)
    const wheel = aroundCircle(16, t => [0.93 + 0.415 * cos(t), 1.05 + 0.415 * sin(t), 0.65])
    tube([...wheel, wheel[0]], 0.062, red, 6)
    for (let i = 0; i < 5; i++) {
      const ang = (i * tau) / 5
      rod([0.93, 1.05, 0.65], [0.93 + 0.41 * cos(ang), 1.05 + 0.41 * sin(ang), 0.65], 0.042, red, 6)
      gem(0.93 + 0.44 * cos(ang), 1.05 + 0.44 * sin(ang), 0.65, 0.046, '#ff5454')
    }
    disc(0.93, 1.05, 0.714, 0.102, red, 8)
    disc(0.93, 1.05, 0.72, 0.056, gold, 6)
    // Glowing curved turquoise overflow return glass pipe with brass flanges & cyan flow rings
    tube([[0.76, 0.57, 0.56], [0.76, 0.57, 0.85], [0.86, 0.44, 0.93], [0.86, 0.18, 0.93]], 0.072, '#62ffff', 8)
    gRod([0.76, 0.57, 0.56], [0.76, 0.57, 0.85], 0.115, aqua, 10)
    gRod([0.76, 0.57, 0.85], [0.86, 0.44, 0.93], 0.115, aqua, 10)
    gRod([0.86, 0.44, 0.93], [0.86, 0.18, 0.93], 0.115, aqua, 10)
    for (const [u, h, v] of [[0.76, 0.57, 0.74], [0.82, 0.49, 0.9], [0.86, 0.34, 0.93]])
      gem(u, h, v, 0.032, '#e2ffff')
    cyl(0.86, 0.16, 0.93, 0.19, 0.2, iron, 10)
    cyl(0.86, 0.27, 0.93, 0.175, 0.065, gold, 10)
    rod([0.76, 0.57, 0.53], [0.76, 0.57, 0.62], 0.145, gold, 8)
    // SPINE 1 cobalt square emblem & bolted rivets on lower base
    rect(-0.34, 0.56, 0.622, 0.36, 0.34, COOL)
    rect(-0.34, 0.56, 0.627, 0.265, 0.265, blue)
    for (const u of [-1.15, -0.72, 0.12, 0.47]) rod([u, 0.53, 0.61], [u, 0.53, 0.65], 0.052, STEEL, 6)
  }

  // 2) OVERHEAD SPINE 1 / UTILIDOR GLOWING GANTRY TRUSS, TRANSLUCENT TURQUOISE
  //    GLASS COOLANT CONDUITS, BOLTED BRASS FLANGES, PRESSURE VALVES & AMBER TASK BARS (lidB)
  {
    const {rod, gRod, flange, gem, tube, box, front, face, gFace} = local(0, 0, 0, 'lidB')
    // Reusable translucent turquoise glass sight-conduit segment with glowing flow rings,
    // 3D bubbles, optional directional arrow, and twin bolted iron/brass pipe flanges.
    const sightSpan = (A, B, r, arrowFace = null) => {
      const vA = new T.Vector3(...A),
        vB = new T.Vector3(...B),
        d = vB.clone().sub(vA),
        len = d.length(),
        dir = d.clone().normalize()
      flange(A, [dir.x, dir.y, dir.z], r, 8)
      flange(B, [dir.x, dir.y, dir.z], r, 8)
      const inset = p => [vA.x + dir.x * p, vA.y + dir.y * p, vA.z + dir.z * p]
      // Inner luminous teal-cyan core stream
      rod(inset(0.06), inset(len - 0.06), r * 0.48, '#14c8cf', 8)
      // 4 glowing aqua pressure flow rings spaced along the glass tube
      for (let i = 1; i <= 4; i++) {
        const s = 0.18 + ((len - 0.36) * (i - 0.5)) / 4
        rod(inset(s - 0.024), inset(s + 0.024), r * 0.76, '#8affff', 10)
      }
      // 12 3D faceted polygonal bubbles suspended in the coolant stream
      const U = new T.Vector3(0, Math.abs(dir.y) > 0.95 ? 0 : 1, Math.abs(dir.y) > 0.95 ? 1 : 0).cross(dir).normalize()
      const W = dir.clone().cross(U)
      for (let i = 0; i < 12; i++) {
        const s = 0.2 + ((len - 0.4) * (i + 0.5)) / 12,
          ang = i * 2.15,
          rad = r * (0.38 + (0.32 * (i % 3)) / 2)
        const p = inset(s)
        gem(
          p[0] + rad * (U.x * cos(ang) + W.x * sin(ang)),
          p[1] + rad * (U.y * cos(ang) + W.y * sin(ang)),
          p[2] + rad * (U.z * cos(ang) + W.z * sin(ang)),
          r * (0.12 + 0.07 * (i % 3)),
          i % 2 ? '#e2ffff' : '#66fff8',
        )
      }
      // Optional glowing flow arrow floating inside the sight glass
      if (arrowFace === 'S') {
        const m = inset(len * 0.5),
          vz = m[2] + r * 0.82
        front(
          [[m[0] - 0.24, m[1] + 0.026], [m[0] + 0.04, m[1] + 0.026], [m[0] + 0.04, m[1] - 0.026], [m[0] - 0.24, m[1] - 0.026]],
          vz,
          milk,
        )
        front([[m[0] + 0.02, m[1] + 0.095], [m[0] + 0.2, m[1]], [m[0] + 0.02, m[1] - 0.095]], vz, milk)
      } else if (arrowFace === 'W') {
        const m = inset(len * 0.5),
          vx = m[0] - r * 0.82
        face(
          [
            [vx, m[1] + 0.026, m[2] - 0.24],
            [vx, m[1] + 0.026, m[2] + 0.06],
            [vx, m[1] - 0.026, m[2] + 0.06],
            [vx, m[1] - 0.026, m[2] - 0.24],
          ],
          milk,
        )
        face([[vx, m[1] + 0.095, m[2] + 0.04], [vx, m[1], m[2] + 0.22], [vx, m[1] - 0.095, m[2] + 0.04]], milk)
      }
      // Outer translucent turquoise glass cylinder jacket (glassBuckets -> lidB)
      gRod(inset(0.05), inset(len - 0.05), r * 0.98, aqua, 10)
    }
    // Left-of-SPINE-1 Hero Conduit (aligned directly left of SPINE 1 sign, clear of text!)
    rod([-47.9, 3.45, -27.92], [-45.72, 3.45, -27.92], 0.23, blue, 10)
    sightSpan([-45.72, 3.45, -27.92], [-44.24, 3.45, -27.92], 0.23, 'S')
    // Stepped cobalt gantry beam & truss brackets framing SPINE 1 and UTILIDOR (cleanly above signs h>=3.60)
    box(-42.6, 3.78, -28.18, 10.6, 0.34, 0.32, blue)
    box(-42.6, 3.59, -28.18, 10.6, 0.05, 0.38, cobalt)
    for (const x of [-46.8, -44.2, -41.4, -38.6]) {
      box(x, 3.82, -28.18, 0.18, 0.42, 0.42, iron)
      box(x, 3.62, -28.18, 0.22, 0.07, 0.44, brass)
    }
    // Foreground overhead coolant main (z = 25.64, h = 3.68) with translucent sight glass
    rod([-48, 3.68, -25.64], [-45.9, 3.68, -25.64], 0.24, blue, 10)
    sightSpan([-45.9, 3.68, -25.64], [-44.38, 3.68, -25.64], 0.24, 'S')
    rod([-44.38, 3.68, -25.64], [-41.1, 3.68, -25.64], 0.24, blue, 10)
    sightSpan([-41.1, 3.68, -25.64], [-39.5, 3.68, -25.64], 0.24, 'S')
    rod([-39.5, 3.68, -25.64], [-38.0, 3.68, -25.64], 0.24, blue, 10)
    tube([[-38.0, 3.68, -25.64], [-37.72, 3.68, -25.94], [-37.72, 3.68, -27.43]], 0.24, blue, 9)
    // RIGHT-SIDE HERO COOLANT CONDUIT bursting out of Hero Pump cupola -> huge sight glass -> arrowed blue main!
    tube([[-37.62, 3.34, -26.95], [-37.54, 3.52, -26.62], [-37.5, 3.6, -26.25]], 0.26, blue, 10)
    sightSpan([-37.5, 3.6, -26.25], [-37.5, 3.6, -24.25], 0.26, 'W')
    rod([-37.5, 3.6, -24.25], [-37.5, 3.6, -18.4], 0.26, blue, 10)
    flange([-37.5, 3.6, -21.7], [0, 0, 1], 0.26, 8)
    flange([-37.5, 3.6, -19.4], [0, 0, 1], 0.26, 8)
    // Crisp white stenciled directional flow arrow on the cobalt pipe's west flank (z = 23.1)
    face([[-37.77, 3.645, -23.52], [-37.77, 3.645, -23.02], [-37.77, 3.555, -23.02], [-37.77, 3.555, -23.52]], milk)
    face([[-37.77, 3.72, -23.04], [-37.77, 3.6, -22.74], [-37.77, 3.48, -23.04]], milk)
    // Branching safety-orange steam manifold radiating from Hero Pump crown across upper ceiling
    tube([[-37.95, 3.92, -27.15], [-38.9, 3.92, -27.15], [-39.6, 3.92, -26.3], [-41.6, 3.92, -26.3]], 0.15, hot, 8)
    tube([[-37.95, 3.92, -27.15], [-36.6, 3.92, -27.15], [-35.4, 3.88, -26.4], [-32.0, 3.88, -26.4]], 0.15, hot, 8)
    tube([[-37.95, 3.92, -27.15], [-37.95, 3.92, -25.0], [-36.9, 3.84, -24.1]], 0.13, hot, 8)
    for (const [px, py, pz, dx, dz] of [[-38.9, 3.92, -27.15, 1, 0], [-36.6, 3.92, -27.15, 1, 0], [-35.4, 3.88, -26.4, 1, 0]])
      flange([px, py, pz], [dx, 0, dz], 0.15, 6)
    // Overhead tangerine steam, yellow air & cobalt utility lines with bolted collars + pressure valves
    for (const [z, h, r, c] of [
      [24.62, 3.82, 0.125, hot],
      [24.26, 3.78, 0.092, '#ed5230'],
      [24.01, 3.65, 0.058, gold],
      [27.42, 3.18, 0.062, gold],
      [30.36, 3.45, 0.083, hot],
      [30.63, 3.46, 0.055, gold],
      [35.5, 3.53, 0.13, blue],
    ]) {
      const xEnd = z === 27.42 ? -44.3 : -37.65
      rod([-48, h, -z], [xEnd, h, -z], r, c, 7)
      if (z !== 27.42) rod([xEnd, h, -z], [xEnd, 4, -z], r, c, 7)
      for (let lx = -47; lx < xEnd - 0.4; lx += 2.6) rod([lx, h, -z], [lx + 0.11, h, -z], r * 1.36, iron, 6)
    }
    // Overhead mini pressure valves (brass stem + red wheel) hanging from pipes
    for (const [vx, vh, vz] of [[-44.6, 3.18, -27.42], [-39.8, 3.65, -24.01], [-36.1, 3.37, -25.2], [-35.48, 3.37, -22.4]]) {
      rod([vx, vh, vz], [vx, vh - 0.22, vz], 0.028, brass, 6)
      const vw = aroundCircle(10, t => [vx + 0.13 * cos(t), vh - 0.22, vz + 0.13 * sin(t)])
      tube([...vw, vw[0]], 0.022, red, 5)
      gem(vx, vh - 0.22, vz, 0.038, gold)
    }
    // Ceiling hanger girders & bolted saddle straps
    for (const gx of [-46.52, -43.68, -40.74, -39.33]) {
      box(gx, 3.965, -31.1, 0.12, 0.14, 16.2, iron)
      for (const gz of [24.4, 25.65, 27.9, 30.5, 35.5]) box(gx, 3.76, -gz, 0.082, 0.52, 0.092, iron)
    }
    // Right-bay longitudinal orange, yellow & cobalt service pipes over the SweepVolt bay
    for (const [rx, rh, rr, rc] of [
      [-36.1, 3.36, 0.115, hot],
      [-35.48, 3.34, 0.072, gold],
      [-35.02, 3.44, 0.095, '#be5238'],
      [-33.88, 3.36, 0.105, hot],
      [-32.1, 3.38, 0.12, blue],
    ]) {
      rod([rx, rh, -27.76], [rx, rh, -18.3], rr, rc, 7)
      for (const rz of [20.3, 23.6, 26.68]) {
        rod([rx, rh, -rz - 0.08], [rx, rh, -rz + 0.08], rr * 1.34, iron, 7)
        rod([rx, rh, -rz - 0.04], [rx, rh, -rz + 0.04], rr * 1.4, brass, 7)
      }
    }
    // Warm amber soffit task light bars (beveled dark housing, bright louvered amber bars & soft glow skirt)
    const lamps = [
      [-44.1, 26.52, 3.76, 0],
      [-40.36, 25.0, 3.48, 0],
      [-46.31, 30.5, 3.2, 0],
      [-43.0, 32.7, 3.43, 0],
      [-41.0, 36.3, 3.57, 0],
      [-46.5, 38.6, 3.44, 0],
      [-34.48, 24.0, 3.16, 0],
      [-31.4, 21.0, 3.12, 0],
      [-37.3, 21.9, 3.32, 1],
      [-33.2, 26.6, 3.18, 0],
    ]
    for (const [lx, lz, lh, cool] of lamps) {
      box(lx, lh, -lz, 1.24, 0.15, 0.5, iron)
      box(lx, lh - 0.06, -lz, 1.28, 0.04, 0.54, cool ? '#45608a' : brass)
      box(lx, (lh + 4) / 2, -lz, 0.14, 4 - lh, 0.14, dark)
      const cBar = cool ? '#e0ffff' : '#ffdc7a',
        cCore = cool ? '#ffffff' : '#fff5cc'
      for (const s of [-1, 1]) {
        face(
          [
            [lx - 0.54, lh - 0.082, -lz + s * 0.03],
            [lx + 0.54, lh - 0.082, -lz + s * 0.03],
            [lx + 0.54, lh - 0.082, -lz + s * 0.19],
            [lx - 0.54, lh - 0.082, -lz + s * 0.19],
          ],
          [cBar, cCore, cBar, cCore],
        )
      }
      // Subtle translucent light halo bar underneath each task fixture
      gFace(
        [
          [lx - 0.58, lh - 0.105, -lz - 0.22],
          [lx + 0.58, lh - 0.105, -lz - 0.22],
          [lx + 0.58, lh - 0.105, -lz + 0.22],
          [lx - 0.58, lh - 0.105, -lz + 0.22],
        ],
        cool ? '#8cf8ff' : '#ffbe55',
      )
    }
    // Warm Crew Desk circular rotunda canopy: layered violet/rose fascia, radial glowing amber light ribs & central peach oculus!
    const ringAt = (r, t, y) => [-33.5 + r * cos(t), y, -34 + r * 0.64 * sin(t)]
    for (let i = 0; i < 30; i++) {
      const a0 = (tau * i) / 30,
        b0 = a0 + tau / 30
      face([ringAt(8.62, a0, 3.21), ringAt(8.62, b0, 3.21), ringAt(8.62, b0, 3.34), ringAt(8.62, a0, 3.34)], i % 3 ? '#8b5598' : '#ffd6f2')
      if (i % 2)
        face(
          [ringAt(8.25, a0, 3.18), ringAt(8.25, b0, 3.18), ringAt(7.65, b0, 3.18), ringAt(7.65, a0, 3.18)],
          ['#ffb85c', '#ffe6a4', '#ffd278', '#ffb85c'],
        )
    }
    // 10 radial glowing warm amber soffit light strips pointing into the central oculus
    for (let i = 0; i < 10; i++) {
      const a0 = (tau * i) / 10,
        da = 0.075
      face(
        [ringAt(7.45, a0 - da, 3.17), ringAt(7.45, a0 + da, 3.17), ringAt(3.15, a0 + da * 1.3, 3.15), ringAt(3.15, a0 - da * 1.3, 3.15)],
        ['#ff9838', '#ff9838', '#fff1b8', '#fff1b8'],
      )
    }
    for (let i = 0; i < 18; i++) {
      const a0 = (tau * i) / 18,
        b0 = a0 + tau / 18
      face(
        [ringAt(2.85, a0, 3.13), ringAt(2.85, b0, 3.13), ringAt(1.75, b0, 3.11), ringAt(1.75, a0, 3.11)],
        ['#ff943a', '#ff943a', '#fff2c4', '#fff2c4'],
      )
    }
  }
}
