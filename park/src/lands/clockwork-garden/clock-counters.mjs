// The counter displays, boxed figures, marble cubbies and nameplate of the Clock Garden.
import * as T from 'three'
import windwonder from '../../../assets/brands/windwonder.webp?inline'
import falls from '../../../assets/brands/marble-falls.webp?inline'
import {V, cos, sin} from '../../core/scene-context.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import {facing, hangPrints} from '../../merchandise/studio-prints.mjs'

export function buildClockCounters(kit) {
  const {
    brassLip,
    aura,
    quad,
    lathe,
    line,
    rod,
    blade,
    gem,
    block,
    foot,
    hoop,
    face,
    dial,
    key,
    orb,
    escWheel,
    brassKey,
    shadowPatch,
    jewel,
    ring,
    PI,
    BR,
    BR2,
    TIM2,
    TEAL,
    CORAL,
    Y,
    add,
    TAU,
    ink,
    gold,
    hot,
    ivory,
    wine,
    jade,
    plus,
    polar,
    sample,
  } = kit
  function label(tex, w, h, x, y, z, name) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.05}))
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    m.position.copy(V(x, Y(y), z))
    m.rotation.y = PI / 2
    m.name = name
    add('clock1', m)
  }
  const logo = url => new T.TextureLoader().load(url, requestRedraw)
  // L3/I. Fittings owns the stock, central clock standard and 400 mm shelf.
  {
    const z = 47.32,
      x = -30.75
    block(x, 0.96, z, 0.932, 0.086, 2.03, '#227d80')
    block(x, 1.005, z, 0.914, 0.014, 2.015, '#81e4c3')
    block(x, 0.269, z, 0.86, 0.201, 1.906, '#572138')
    block(x, 0.207, z, 0.876, 0.019, 1.925, '#c86239')
    // The Turning Tree retail carton already stands on the far corner of
    // the top. Wrap its three exposed faces and give it a punched gold sprig.
    shadowPatch([-31.047, 1.015, 46.57], 0.19, 0.24, '#1c4f4c')
    block(-31.047, 1.204, 46.57, 0.303, 0.391, 0.397, '#12635c')
    for (const h of [1.038, 1.356, 1.39]) block(-31.047, h, 46.57, 0.308, 0.015, 0.403, hot)
    for (const side of [-1, 1]) block(-31.047, 1.207, 46.57 + 0.179 * side, 0.31, 0.326, 0.021, '#e79934')
    for (const g of [face([-30.884, 1.18, 46.57]), dial([-31.047, 1.18, 46.357])]) {
      const normal = g(0, 0, 1).map((v, i) => v - g(0, 0)[i])
      rod(g(0, -0.099), g(0, 0.077), 0.011, gold)
      for (const s of [-1, 0, 1]) blade(g(0, -0.026), g(0.11 * s, 0.118 - 0.06 * Math.abs(s)), 0.043, s === 0 ? hot : '#8dff9a', normal)
    }
    for (const [h, b, d, c] of [
      [0.104, 0.055, 0.894, hot],
      [0.156, 0.049, 0.916, wine],
      [0.392, 0.041, 0.91, gold],
      [0.899, 0.079, 0.944, wine],
      [0.952, 0.03, 0.953, gold],
      [0.995, 0.013, 0.946, hot],
    ]) {
      for (const s of [-1, 1]) {
        if (c === wine) {
          block(x + s * d * 0.5, h, z, 0.021, b, 2.035, c)
          block(x, h, z + 1.01 * s, d, b, 0.02, c)
        } else {
          brassLip.rail(x + s * d * 0.5, h, z, 0.021, b, 2.035)
          brassLip.rail(x, h, z + 1.01 * s, d, b, 0.02)
        }
      }
    }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        block(x + 0.429 * s, 0.531, z + 0.962 * t, 0.059, 0.77, 0.079, '#55233b')
        for (const h of [0.209, 0.812]) block(x + 0.429 * s, h, z + 0.962 * t, 0.073, 0.056, 0.104, gold)
      }
    label(logo(windwonder), 1.168, 0.389, -30.249, 0.891, z, 'Windwonder')
    // Each boxed figure occupies a different window with an individualized silhouette:
    // 0: Emerald Surveyor Bot, 1: Ding, the bell on legs, 2: Cobalt Tripod Observatory Bot.
    for (let i = 0; i < 3; i++) {
      const zz = z + 0.566 * (i - 1),
        c = ['#0fa286', '#dd3f35', '#525be1'][i]
      const f = face([-30.435, 0.43, zz])
      block(-30.607, 0.63, zz, 0.21, 0.424, 0.525, c)
      block(-30.495, 0.63, zz, 0.021, 0.359, 0.443, ink)
      for (const s of [-1, 1]) {
        block(-30.409, 0.63, zz + 0.242 * s, 0.18, 0.423, 0.045, c)
        block(-30.316, 0.63, zz + 0.224 * s, 0.016, 0.43, 0.012, hot)
        block(-30.403, 0.632 + 0.193 * s, zz, 0.18, 0.038, 0.526, c)
        block(-30.311, 0.632 + 0.193 * s, zz, 0.009, 0.012, 0.481, hot)
        blade(f(0.223 * s, 0.381, 0.126), f(0.109 * s, 0.376, 0.126), 0.024, hot)
        blade(f(0.215 * s, 0.04, 0.124), f(0.14 * s, 0.045, 0.124), 0.018, gold)
      }
      hoop((u, v) => f(u, v + 0.24, 0.118), 0.185, 0.014, gold, 12, 0.15, PI - 0.15)
      shadowPatch([-30.41, 0.461, zz], 0.075, 0.11, '#140b1d')
      if (i === 0) {
        // Emerald Surveyor Bot: plump dome torso, top antenna finial, twin wide eyes, splayed brass feet & right-side key
        lathe(
          f(-0.02, 0.02),
          [
            [0.065, 0.045],
            [0.095, 0.108, '#2be3b8'],
            [0.155, 0.118, '#3aedbe'],
            [0.208, 0.092, gold],
            [0.242, 0.056, hot],
            [0.265, 0, gold],
          ],
          9,
        )
        rod(f(-0.02, 0.26), f(-0.02, 0.328), 0.011, hot)
        jewel(f(-0.02, 0.338), 0.024, ivory)
        ring(f(-0.02, 0.155), 0.121, 0.015, hot, 12)
        for (const s of [-1, 1]) {
          rod(f(-0.02 + 0.055 * s, 0.038), f(-0.02 + 0.064 * s, 0.112), 0.013, gold)
          gem(f(-0.02 + 0.058 * s, 0.036), 0.042, 0.022, 0.042, hot)
          rod(f(-0.02 + 0.105 * s, 0.168), f(-0.02 + 0.152 * s, 0.128, 0.025), 0.011, gold)
          jewel(f(-0.02 + 0.158 * s, 0.124, 0.028), 0.022, hot)
          jewel(f(-0.02 + 0.042 * s, 0.184, 0.095), 0.024, ivory)
          jewel(f(-0.02 + 0.042 * s, 0.184, 0.114), 0.011, ink)
        }
        brassKey((u, v, d = 0) => f(0.13 + u, 0.22 + v, 0.03 + d), 0.042, -0.18)
      } else if (i === 1) {
        // Ding: one smooth red bell with a flared brass lip, a clapper below, a round eye, a brass knob & key
        lathe(
          f(-0.02, 0.02),
          [
            [0.05, 0.136, gold],
            [0.072, 0.128, hot],
            [0.1, 0.106, '#f2433c'],
            [0.16, 0.094, '#ff5648'],
            [0.222, 0.086, '#f2433c'],
            [0.262, 0.062, '#dd3530'],
            [0.284, 0.022, gold],
            [0.296, 0, gold],
          ],
          9,
        )
        for (const s of [-1, 1]) gem(f(-0.02 + 0.062 * s, 0.036), 0.032, 0.024, 0.034, hot)
        jewel(f(-0.02, 0.048, 0.02), 0.028, gold)
        jewel(f(-0.02, 0.312), 0.02, ivory)
        const ph = (u, v, d = 0) => f(-0.02 + u, 0.172 + v, 0.092 + d)
        hoop(ph, 0.044, 0.014, hot, 10)
        hoop((u, v) => ph(u, v, -0.004), 0.034, 0.032, ink, 10)
        jewel(ph(0.006, 0.008, 0.01), 0.015, ivory)
        brassKey((u, v, d = 0) => f(0.125 + u, 0.225 + v, 0.035 + d), 0.043, 0.15)
      } else {
        // Cobalt Tripod Observatory Bot: fluted saucer parasol skirt, 3 spring tripod legs, big twin brass goggles
        lathe(
          f(-0.02, 0.02),
          [[0.115, 0.134, hot], [0.132, 0.138, '#7b74f0'], [0.182, 0.102, '#9c93ff'], [0.218, 0.048, gold], [0.232, 0, hot]],
          10,
        )
        for (let k = 0; k < 3; k++) {
          const a = (k * TAU) / 3 + 0.3,
            lx = -0.02 + 0.082 * cos(a),
            ld = 0.058 * sin(a)
          line(
            sample(14, t => f(lx + 0.012 * cos(t * TAU * 3), 0.035 + 0.1 * t, ld + 0.012 * sin(t * TAU * 3))),
            0.009,
            gold,
          )
          gem(f(lx, 0.034, ld), 0.028, 0.02, 0.028, hot)
        }
        for (const s of [-1, 1]) {
          const g = (u, v, d = 0) => f(-0.02 + 0.054 * s + u, 0.268 + v, 0.058 + d)
          hoop(g, 0.046, 0.042, hot, 10)
          hoop((u, v) => g(u, v, 0.006), 0.031, 0.03, ivory, 8)
          jewel(g(0, 0, 0.014), 0.013, ink)
        }
        brassKey((u, v, d = 0) => f(0.132 + u, 0.24 + v, 0.032 + d), 0.044, -0.28)
      }
    }
    // Side escapement serves as the clock medallion viewed from the entrance, framed in an ornate brass bezel plaque.
    const end = dial([x, 0.592, 46.29])
    quad(
      end(-0.38, -0.34, -0.012),
      end(0.38, -0.34, -0.012),
      end(0.38, 0.32, -0.012),
      end(-0.38, 0.32, -0.012),
      '#3a1936',
      0.85,
      0.85,
      1.05,
      1.05,
    )
    for (const [a, b] of [
      [[-0.38, -0.34], [0.38, -0.34]],
      [[0.38, -0.34], [0.38, 0.32]],
      [[0.38, 0.32], [-0.38, 0.32]],
      [[-0.38, 0.32], [-0.38, -0.34]],
    ]) {
      rod(end(a[0], a[1], -0.004), end(b[0], b[1], -0.004), 0.014, gold)
    }
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) blade(end(0.36 * sx, 0.3 * sy, 0.004), end(0.25 * sx, 0.2 * sy, 0.004), 0.024, hot, [0, 0, -1])
    hoop(end, 0.296, 0.286, jade, 20)
    hoop((a, b) => end(a, b, 0.01), 0.303, 0.028, hot, 20)
    hoop((a, b) => end(a, b, 0.006), 0.336, 0.024, BR, 20)
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      jewel(end(...polar(a, 0.229), 0.015), 0.022, hot)
      gem(end(...polar(a, 0.342), 0.006), 0.024, 0.024, 0.018, gold)
    }
    for (const a of [1.47, -0.5]) rod(end(0, 0, 0.016), end(...polar(a, 0.186), 0.016), 0.014, ivory)
    jewel(end(0, 0, 0.024), 0.034, '#ef164e')
    // Windup Envoy. Antique iron, vermilion lamellar coat, armored pauldrons and lit spring barrel.
    const f = face([-30.51, 1.013, 46.831])
    foot(f(0, 0.002), 0.159, '#306055', 1.55)
    const iron = '#65526a'
    for (const s of [-1, 1]) {
      const p = f(0.143 * s, s === 1 ? 0.098 : 0.044, s * 0.041)
      shadowPatch([p[0], 1.015, p[2]], 0.09, 0.08, '#1b4c49')
      rod(f(0.051 * s, 0.206), p, 0.054, iron, 6)
      block(p[0], p[1], p[2], 0.149, 0.084, 0.116, '#ae292c')
      block(p[0] + 0.054, p[1] - 0.026, p[2], 0.049, 0.031, 0.123, BR)
      const elbow = f(0.205 * s, 0.259 + 0.049 * s),
        hand = f(0.275 * s, 0.245 + s * 0.086, 0.058)
      rod(f(0.108 * s, 0.336), elbow, 0.048, iron, 6)
      rod(elbow, hand, 0.052, wine, 6)
      jewel(hand, 0.059, iron)
      jewel(f(0.117 * s, 0.338, 0.074), 0.032, hot)
      // Layered vermilion-and-gold shoulder pauldrons & helmet ear-bolts
      quad(
        f(0.09 * s, 0.385, 0.085),
        f(0.22 * s, 0.325, 0.085),
        f(0.22 * s, 0.325, -0.085),
        f(0.09 * s, 0.385, -0.085),
        '#e93836',
        1.1,
        0.8,
        0.65,
        0.95,
      )
      rod(f(0.22 * s, 0.325, 0.085), f(0.22 * s, 0.325, -0.085), 0.011, gold)
      jewel(f(0.124 * s, 0.456, 0), 0.026, gold)
    }
    lathe(
      f(0, 0),
      [
        [0.139, 0.079],
        [0.175, 0.171, gold],
        [0.319, 0.127, iron],
        [0.352, 0.143, hot],
        [0.379, 0.119, iron],
        [0.487, 0.1, '#958090'],
        [0.528, 0.061, iron],
        [0.544, 0.05, gold],
        [0.601, 0.033, wine],
        [0.622, 0, hot],
      ],
      8,
    )
    // Helmet crest ridge & visor rim
    blade(f(0, 0.56, 0.03), f(0, 0.67, 0.03), 0.032, hot, [1, 0, 0])
    rod(f(-0.09, 0.512, 0.118), f(0.09, 0.512, 0.118), 0.012, gold)
    key((u, v) => f(u - 0.178, 0.512 + v, -0.088), 0.074)
    for (let i = 1; i <= 7; i++) {
      const a = (TAU * i) / 8
      const p = (u, r, h) => f(r * sin(a + u), h, r * cos(a + u))
      quad(p(-0.34, 0.148, 0.34), p(0.34, 0.148, 0.34), p(0.34, 0.196, 0.181), p(-0.34, 0.196, 0.181), '#e93836', 1, 0.68, 0.42, 0.93)
      rod(p(-0.34, 0.196, 0.18), p(0.34, 0.196, 0.18), 0.009, gold)
    }
    for (const s of [-1, 1]) {
      const g = (u, v, o = 0) => f(0.057 * s + u, 0.457 + v, 0.125 + o)
      hoop(g, 0.047, 0.046, hot, 12)
      hoop((u, v) => g(u, v, 0.003), 0.034, 0.033, ivory, 10)
      rod(g(0, 0, 0.005), g(0.021 * s, s === 1 ? 0.021 : -0.014, 0.005), 0.008, wine)
    }
    for (let i = 0; i < 3; i++) block(-30.379, 1.405 + i * 0.014, 46.831, 0.022, 0.006, 0.111, hot)
    hoop((u, v) => f(u, v + 0.256, 0.177), 0.085, 0.082, ink, 8)
    hoop((u, v) => f(u, v + 0.256, 0.18), 0.081, 0.014, gold, 8)
    line(
      sample(23, t => f(0.052 * cos(t * TAU * 3), 0.206 + 0.091 * t, 0.184 + 0.014 * sin(t * TAU * 3))),
      0.014,
      '#ffb412',
    )
    aura.halo((u, v) => f(u, v + 0.256, 0.205), 0.22, '#ffb438', 0.28, 12)
    // Enamel crescent and sleeping seed cluster, geared to the Envoy's right hand.
    const g = face([-30.495, 1.018, 47.476])
    shadowPatch([-30.495, 1.015, 47.476], 0.19, 0.2, '#1b4c49')
    lathe(g(0, 0), [[0, 0.168], [0.036, 0.149, gold], [0.063, 0.059, hot]], 10)
    ring(g(0, 0.032), 0.174, 0.018, hot, 14)
    for (const s of [-1, 1]) {
      blade(g(0, 0.065), g(0.206 * s, 0.241), 0.079, '#e02b51', [0, 1, 0])
      rod(g(0.02 * s, 0.07, 0.03), g(0.19 * s, 0.235, 0.045), 0.009, gold)
    }
    line(
      sample(14, t => g(0.193 * cos(t * PI), 0.239 - 0.149 * sin(t * PI), 0.05)),
      0.014,
      hot,
    )
    gem(g(0, 0.156), 0.077, 0.071, 0.121, '#ff9328')
    blade(g(0, 0.193), g(0.11, 0.261), 0.036, hot)
    for (const [du, dv, c] of [[-0.07, 0.165, '#ffb842'], [0.072, 0.17, '#ff6b3d'], [0, 0.215, ivory]])
      jewel(g(du, dv, 0.022), 0.034, c)
    aura.halo((u, v) => g(u, v + 0.18, 0.07), 0.24, '#ff9b38', 0.24, 10)
    rod(f(0.275, 0.331, 0.058), g(-0.168, 0.198, 0.048), 0.011)
    key((u, v) => g(u + 0.223, 0.147 + v, 0.018), 0.036)
    // Brass Turning Tree in planter pot with miniature gear emblem on front face
    const tree = face([-30.592, 1.014, 47.989])
    shadowPatch([-30.592, 1.015, 47.989], 0.15, 0.15, '#1b4c49')
    lathe(tree(0, 0), [[0, 0.112], [0.14, 0.13, '#bb6339'], [0.175, 0.139, gold], [0.179, 0, ink]], 9)
    escWheel((u, v, d = 0) => tree(u, 0.092 + v, 0.132 + d), 0.062, 10, 0.2, hot)
    rod(tree(0, 0.128), tree(0.018, 0.417), 0.018)
    for (const s of [-1, 0, 1]) {
      const a = s === 0 ? 1.85 : s === 1 ? 0.73 : 2.57,
        p = tree(0.013, 0.24 + (1 - Math.abs(s)) * 0.138)
      line(
        sample(14, t =>
          plus(p, [
            0.02 * sin(TAU * t),
            0.237 * cos(t * PI) * sin(a) * 0.5 + 0.117 * sin(a) + 0.055 * sin(TAU * t) * cos(a),
            0.12 * (1 + cos(t * PI)) * cos(a) - 0.055 * sin(TAU * t) * sin(a),
          ]),
        ),
        0.013,
        hot,
      )
      rod(p, plus(p, [0.01, 0.2 * sin(a), 0.17 * cos(a)]), 0.008, ivory)
    }
    // Tiny countertop bench stories: stray brass key, watchmaker's oiler, coiled spring & pocket cog
    {
      shadowPatch([-30.9, 1.015, 47.2], 0.12, 0.09, '#1b4c49')
      const flat =
        (x0, z0) =>
        (u, v, d = 0) => [x0 + v, 1.022 + d, z0 + u]
      brassKey(flat(-30.9, 47.2), 0.044, 0.52)
      shadowPatch([-30.95, 1.015, 47.76], 0.13, 0.16, '#1b4c49')
      escWheel(flat(-30.92, 47.66), 0.068, 10, 0.3, gold)
      lathe([-30.97, 1.014, 47.82], [[0, 0.042], [0.055, 0.046, gold], [0.085, 0.018, hot], [0.13, 0.007, ivory]], 8)
      line(
        sample(22, t => [-30.89 + 0.042 * cos(t * TAU * 3), 1.02 + 0.028 * t, 47.87 + 0.042 * sin(t * TAU * 3)]),
        0.007,
        hot,
      )
    }
  }

  // Deep marble cubbies under the launch mechanism. The rear and sides are
  // solid so the painted-on interior shadow still works on the return walk.
  block(-35.136, 0.55, 47.406, 0.487, 0.879, 8.652, '#3d233e')
  for (const h of [0.061, 0.141, 0.93, 1.005]) {
    if (h === 1.005 || h === 0.141) brassLip.rail(-35.113, h, 47.41, 0.546, 0.054, 8.706)
    else block(-35.113, h, 47.41, 0.546, 0.054, 8.706, wine)
  }
  const packs = [],
    TICKWORKS = ['windup-tick-top', 'windup-cog-strider', 'windup-gear-bloom', 'windup-snail', 'windup-hopper', 'automata-surveyor', 'automata-ding', 'automata-observatory', 'windup-capsule-bots', 'windup-tick-top']
  for (let j = 0; j < 8; j++) {
    const z = 43.646 + j * 1.074
    block(-34.887, 0.521, z, 0.031, 0.693, 1.014, '#251632')
    block(-34.847, 0.529, z - 0.524, 0.104, 0.746, 0.097, '#772c50')
    hoop((u, v) => [-34.781, 0.583 + v, z + u], 0.504, 0.033, BR, 10, 0.35, PI - 0.35)
    jewel([-34.777, 0.715, z - 0.529], 0.039, hot)
    jewel([-34.775, 0.895, z], 0.034, gold)
    // Painted recessed shelf contact shadow along each cubby floor
    quad(
      [-34.87, 0.171, z - 0.47],
      [-34.75, 0.171, z - 0.47],
      [-34.75, 0.171, z + 0.47],
      [-34.87, 0.171, z + 0.47],
      ink,
      0.35,
      0.75,
      0.75,
      0.35,
    )
    if (j <= 1) {
      // Cubbies 0-1: tall glowing glass marble jars sorted by color with cork/brass lids & specular streaks
      const pal =
        j === 0 ? ['#ff4b45', '#ffaa34', '#2fd8f5', '#35d98a', '#c46cff'] : ['#31c8f7', '#4be08a', '#ffd144', '#ff5c8a', '#6f83ff']
      for (let i = 0; i < 5; i++) {
        const zz = z + 0.182 * (i - 2),
          c = pal[i],
          r = 0.56 - 0.08 * (i % 2)
        lathe([-34.818, 0.173, zz], [[0, 0.071], [0.052, 0.078, gold], [r, 0.078, c], [r + 0.045, 0.072, hot], [r + 0.075, 0.052, TIM2]], 7)
        for (let k = 0; k < 4; k++) jewel([-34.765, 0.245 + 0.095 * k, zz + (k % 2 ? 1 : -1) * 0.018], 0.052, k === 2 ? ivory : c)
        rod([-34.736, 0.23, zz - 0.042], [-34.736, r + 0.145, zz - 0.042], 0.007, ivory)
        packs.push({key: 'clock-marble-jars', w: 0.115, h: 0.144, on: facing([-34.69, Y(0.345), zz], [1, 0])})
      }
    } else if (j === 2) {
      // Cubby 2 (below left MARBLE FALLS): stacked miniature curved crimson-and-brass starter track bridges
      for (const s of [-1, 1]) {
        const cz = z + 0.23 * s
        for (const dh of [0, 0.12]) {
          hoop((u, v) => [-34.795, 0.18 + dh + v, cz + u], 0.19, 0.036, '#c7383b', 12, 0.12, PI - 0.12)
          hoop((u, v) => [-34.775, 0.18 + dh + v, cz + u], 0.198, 0.014, hot, 12, 0.12, PI - 0.12)
        }
        orb([-34.775, 0.21, cz], 0.048, s < 0 ? TEAL : CORAL, ivory)
      }
    } else if (j === 3) {
      // Cubby 3 (below right MARBLE FALLS): watchmaker's velvet risers with standing brass wind-up keys & mini bells
      for (let i = 0; i < 4; i++) {
        const zz = z + 0.21 * (i - 1.5),
          bh = 0.06 + 0.03 * (i % 2)
        block(-34.805, 0.173 + bh * 0.5, zz, 0.11, bh, 0.16, wine)
        if (i % 2 === 0) {
          brassKey((u, v, d = 0) => [-34.765 + d, 0.35 + bh + v, zz + u], 0.042, i === 0 ? -0.15 : 0.15)
        } else {
          lathe([-34.79, 0.175 + bh, zz], [[0, 0.068], [0.025, 0.074, hot], [0.135, 0.042, gold], [0.18, 0.018, hot]], 8)
          jewel([-34.79, 0.365 + bh, zz], 0.024, CORAL)
        }
      }
    } else if (j === 4) {
      // Cubby 4: row of colorful miniature enamel wind-up capsule bots with eyes & keys
      for (let i = 0; i < 5; i++) {
        const zz = z + 0.181 * (i - 2),
          c = [CORAL, TEAL, '#838aff', '#ffc63e', '#ef5dff'][i]
        lathe([-34.81, 0.173, zz], [[0, 0.062], [0.04, 0.072, gold], [0.19, 0.072, c], [0.27, 0.058, c], [0.31, 0, hot]], 7)
        for (const s of [-1, 1]) jewel([-34.742, 0.36, zz + 0.024 * s], 0.014, ivory)
        brassKey((u, v, d = 0) => [-34.77 + d, 0.42 + v, zz + 0.06 + u], 0.026, 0.2)
      }
    } else if (j === 5) {
      // Cubby 5: the whole Tickworks line in its boxes, two shelves of five
      block(-34.81, 0.4, z, 0.13, 0.016, 0.9, hot)
      TICKWORKS.forEach((k, i) =>
        packs.push({key: k, w: 0.166, h: 0.2075, deep: 0.1, on: facing([-34.755, Y(0.279 + 0.233 * Math.floor(i / 5)), z + 0.178 * ((i % 5) - 2)], [1, 0])}),
      )
    } else if (j === 6) {
      // Cubby 6: miniature brass balance scale flanked by coiled mainsprings & marble specimen tubes
      rod([-34.8, 0.173, z], [-34.8, 0.58, z], 0.016, gold)
      rod([-34.79, 0.54, z - 0.22], [-34.79, 0.54, z + 0.22], 0.013, hot)
      for (const s of [-1, 1]) {
        rod([-34.79, 0.54, z + 0.2 * s], [-34.79, 0.34, z + 0.2 * s], 0.007, gold)
        lathe([-34.79, 0.33, z + 0.2 * s], [[0, 0.068], [0.03, 0.072, hot], [0.035, 0, BR2]], 8)
        orb([-34.785, 0.38, z + 0.2 * s], 0.038, s < 0 ? CORAL : TEAL, ivory)
        line(
          sample(18, t => [-34.79 + 0.038 * cos(t * TAU * 3), 0.19 + 0.16 * t, z + 0.38 * s + 0.038 * sin(t * TAU * 3)]),
          0.009,
          hot,
        )
      }
    } else {
      // Cubby 7: clockwork botany shelf — tiny potted brass gear-sprouts & miniature golden oiler
      for (let i = 0; i < 3; i++) {
        const zz = z + 0.24 * (i - 1)
        lathe([-34.8, 0.173, zz], [[0, 0.065], [0.11, 0.078, '#c6653d'], [0.135, 0.084, gold]], 7)
        rod([-34.8, 0.28, zz], [-34.8, 0.48 + 0.05 * (i % 2), zz], 0.012, gold)
        escWheel(face([-34.785, 0.5 + 0.05 * (i % 2), zz]), 0.072, 8, 0.4 * i, i === 1 ? TEAL : hot)
      }
      lathe([-34.78, 0.173, z + 0.38], [[0, 0.045], [0.07, 0.05, gold], [0.11, 0.02, hot], [0.17, 0.008, ivory]], 7)
    }
  }
  label(logo(falls), 2.33, (2.33 * 400) / 1254, -34.676, 0.835, 46.433, 'Marble Falls')
  // Bent nameplate with its own raised rim, golden sunburst escapement crest and outlined inscription.
  {
    const cv = document.createElement('canvas')
    cv.width = 640
    cv.height = 136
    const a = cv.getContext('2d')
    const path = () => {
      a.beginPath()
      a.moveTo(4, 68)
      a.quadraticCurveTo(320, -53, 636, 68)
      a.lineTo(627, 131)
      a.quadraticCurveTo(320, 24, 13, 131)
      a.closePath()
    }
    path()
    a.fillStyle = '#0d3848'
    a.fill()
    a.lineWidth = 7
    a.strokeStyle = '#f6a534'
    a.stroke()
    a.font = 'bold 51px Georgia,serif'
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    const str = 'CLOCK GARDEN',
      widths = [...str].map(c => a.measureText(c).width + 6),
      w = widths.reduce((p, q) => p + q)
    let x = 56
    for (let i = 0; i < str.length; i++) {
      const advance = (widths[i] * 528) / w,
        u = x + advance * 0.5 - 320
      a.save()
      a.translate(u + 320, 45 + u * u * 0.000534)
      a.rotate(Math.atan(0.00107 * u))
      a.fillStyle = '#7d351e'
      a.fillText(str[i], 2, 4)
      a.fillStyle = '#fff1aa'
      a.fillText(str[i], 0, 0)
      a.restore()
      x += advance
    }
    label(new T.CanvasTexture(cv), 4.08, 0.867, -35.048, 3.255, 46.357, 'Clock Garden')
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const p = [-35.063, 3.031, 46.357 + 2.01 * s]
        blade(p, plus(p, [0.021, 0.167 + j * 0.167, (0.52 - 0.15 * j) * s]), 0.094, hot)
      }
    // Golden sunburst escapement crest crowning the CLOCK GARDEN nameplate
    const crest = face([-35.06, 3.74, 46.357])
    escWheel(crest, 0.21, 12, 0.15, hot)
    blade(crest(0, 0.04, 0.02), crest(0, 0.36, 0.02), 0.095, '#ff6e38', [1, 0, 0])
    for (const s of [-1, 1]) {
      blade(crest(0.08 * s, 0.03, 0.02), crest(0.32 * s, 0.22, 0.02), 0.072, gold, [1, 0, 0])
      brassKey((u, v, d = 0) => crest(0.52 * s + u, -0.03 + v, d), 0.062, 0.35 * s)
    }
    jewel(crest(0, 0.05, 0.045), 0.055, ivory)
  }
  hangPrints('clock1', 'Tickworks', packs)
  // Pocket gardens at the ends of the run and the foot of the seed clock.
}
