// The wind-up toy stations the marble passes: cam towers, Tick-Top, Cog Strider, Gear Bloom and the catch bowl.
import * as T from 'three'
import {cos, sin} from '../../core/scene-context.mjs'
import {mixPoints} from '../../core/points.mjs'

export function buildWindUpStations(kit) {
  const {
    box,
    aura,
    lathe,
    line,
    rod,
    block,
    hoop,
    face,
    key,
    orb,
    bloom,
    wheel,
    escWheel,
    shadowPatch,
    jewel,
    ring,
    PI,
    BR,
    BR2,
    PLUM2,
    TEAL,
    CORAL,
    Y,
    TAU,
    ink,
    gold,
    hot,
    ivory,
    wine,
    plus,
    polar,
    sample,
  } = kit
  for (const [hx, hz] of [[-30.9, 45.9], [-31.2, 49.6]]) {
    box(hx, Y(4.687), hz, 1.0, 0.03, 0.8, PLUM2)
    box(hx, Y(4.67), hz, 1.1, 0.024, 0.9, BR)
    for (const s of [-1, 1]) {
      box(hx + 0.18 * s, Y(4.654), hz + 0.18, 0.04, 0.03, 0.04, gold)
      rod([hx + 0.46 * s, 4.66, hz - 0.4], [hx + 0.46 * s, 4.66, hz - 0.46], 0.03, gold)
    }
    rod([hx - 0.2, 4.652, hz + 0.3], [hx + 0.2, 4.652, hz + 0.3], 0.012, hot)
    jewel([hx, 4.646, hz + 0.3], 0.035, hot)
    for (const s of [-1, 1]) rod([hx + 0.28 * s, 4.66, hz - 0.22], [hx + 0.28 * s, 4.58, hz + 0.22], 0.014, gold)
    for (let i = 0; i < 4; i++)
      rod([hx - 0.28, 4.652 - 0.003 * i, hz - 0.15 + 0.1 * i], [hx + 0.28, 4.652 - 0.003 * i, hz - 0.15 + 0.1 * i], 0.01, BR)
  }
  // Cam towers and the twin flower lifts
  for (const [z, r] of [[48.471, 0.6], [49.728, 0.581]]) {
    const f = face([-35.29, 2.046, z])
    wheel(f, r, 14, z > 49 ? PI / 14 : 0)
    lathe([-35.128, 1.026, z], [[0, 0.247], [0.06, 0.259, gold], [0.122, 0.339, hot], [0.157, 0.339, BR2]], 12)
    shadowPatch([-35.128, 1.035, z], 0.34, 0.38, '#281430')
    rod(f(0, -0.94, 0.085), f(0, 0, 0.085), 0.061)
    // Ornate brass A-frame cheek struts & bearing rivets anchoring wheel shafts
    for (const s of [-1, 1]) {
      rod(f(0.26 * s, -0.98, 0.08), f(0.05 * s, -0.12, 0.085), 0.022, BR)
      jewel(f(0.22 * s, -0.92, 0.11), 0.028, hot)
    }
    for (const a of [0.58, 3.71]) {
      const p = f(...polar(a, r * 0.855), 0.255)
      rod(f(...polar(a, r * 0.855)), p, 0.04)
      bloom(p, 0.225)
      orb(plus(p, [0, 0.143, 0]), 0.114, z > 49 ? '#ff3665' : '#389aff')
    }
  }
  // Glowing miniature violet-gold lotus crest tucked between the twin cam wheels (below Track 3)
  {
    const lp = [-35.12, 2.56, 49.1]
    rod([-35.18, 1.04, 49.1], plus(lp, [0, -0.12, 0]), 0.022, BR)
    shadowPatch([-35.18, 1.035, 49.1], 0.11, 0.11, '#281430')
    bloom(lp, 0.175, 6)
    orb(plus(lp, [0, 0.105, 0]), 0.074, '#c26cff', ivory)
    aura.halo(face(plus(lp, [0.06, 0.06, 0])), 0.28, '#ff9ce4', 0.2, 10)
  }
  // Tick-Top. The seesaw under the spring throws a coral hammer into the bell.
  {
    const p = face([-35.11, 1.034, 44.68])
    shadowPatch([-35.11, 1.035, 44.68], 0.31, 0.33, '#281430')
    shadowPatch([-35.04, 1.035, 44.68 + 0.424], 0.12, 0.12, '#281430')
    shadowPatch([-35.11, 1.035, 44.68 + 1.21], 0.24, 0.24, '#281430')
    line(
      sample(32, t => p(0.124 * sin(TAU * 4 * t), 0.05 + 0.475 * t, 0.124 * cos(TAU * 4 * t))),
      0.031,
      hot,
    )
    lathe(p(0, 0), [[0, 0.259], [0.063, 0.235, gold], [0.094, 0, hot]], 10)
    lathe(
      p(0, 0.421),
      [
        [0, 0.069],
        [0.109, 0.218, hot],
        [0.184, 0.342, '#14d6d1'],
        [0.267, 0.37, '#ff4a57'],
        [0.3, 0.36, hot],
        [0.397, 0.205, TEAL],
        [0.452, 0.124, wine],
        [0.463, 0, hot],
      ],
      12,
    )
    // Crisp concentric enamel & gold spinner bands + bottom brass finial tip
    ring(p(0, 0.605), 0.368, 0.022, ivory, 16)
    ring(p(0, 0.722), 0.374, 0.024, hot, 16)
    jewel(p(0, 0.395), 0.048, gold)
    key((a, b) => p(a - 0.281, b + 0.906, -0.084), 0.112)
    for (const s of [-1, 1]) {
      const q = p(0.093 * s, 0.91, 0.11)
      rod(p(0.04 * s, 0.738), q, 0.025)
      jewel(q, 0.101, hot)
      jewel(plus(q, [0.085, 0.016, 0.009]), 0.042, ink)
    }
    bloom(p(0, 1.041, -0.069), 0.162)
    rod(p(0, 0.478, 0.137), p(0.916, 0.307, 0.145), 0.043, TEAL)
    rod(p(0.424, 0.003, 0.137), p(0.424, 0.417, 0.137), 0.059)
    // Miniature brass ratchet gear on the seesaw pivot fulcrum
    escWheel((u, v, d = 0) => p(0.424 + u, 0.39 + v, 0.178 + d), 0.105, 10, 0.3, hot)
    jewel(p(0.909, 0.303, 0.149), 0.097, CORAL)
    // Brass bell with arched yoke frame & shiny specular glint
    hoop((u, v) => p(1.21 + u, 0.62 + v), 0.26, 0.032, BR, 12, 0, PI)
    lathe(p(1.21, 0.288), [[0, 0.211], [0.052, 0.225, hot], [0.346, 0.131, gold], [0.41, 0.067, hot], [0.63, 0.031, gold]], 9)
    rod(p(1.21, 0.34, 0.2), p(1.21, 0.64, 0.12), 0.01, ivory)
    rod(p(1.21, 0.908), p(1.21, 0.908, -0.28), 0.05)
    jewel(p(1.21, 0.265), 0.081, CORAL)
    for (let i = -1; i <= 1; i++) rod(p(1.45, 0.341), p(1.58, 0.341 + i * 0.114), 0.014, ivory)
  }
  // Cog Strider, working bellows and glazed lantern.
  {
    const f = face([-35.12, 1.41, 47.323])
    block(-35.166, 1.38, 47.32, 0.492, 0.07, 1.336, BR)
    for (const u of [-1, 0, 1]) {
      const q = f(0.392 * u, 0.038, u ? 0.122 : -0.14),
        k = f(0.34 * u, 0.292, u ? 0.138 : -0.09),
        hip = f(0.13 * u, 0.685)
      shadowPatch([q[0], 1.418, q[2]], 0.15, 0.15, '#3b2218')
      lathe(q, [[-0.04, 0.135], [0.031, 0.133, gold], [0.074, 0.082, hot]], 8)
      rod(q, k, 0.065)
      rod(k, hip, 0.065, '#7a4174')
      for (let i = 0; i < 5; i++) rod(mixPoints(k, hip, 0.12 + i * 0.17), mixPoints(k, hip, 0.204 + i * 0.17), 0.089, '#e99ad4')
      jewel(k, 0.086, BR)
    }
    lathe(
      f(0, 0),
      [
        [0.559, 0.144],
        [0.63, 0.255, hot],
        [0.73, 0.32, '#a766df'],
        [0.964, 0.312, '#cd8df5'],
        [1.057, 0.224, '#bc84ea'],
        [1.104, 0.099, hot],
        [1.11, 0, wine],
      ],
      9,
    )
    // Sculpted brass dome chimney crown & vent collar on lantern head
    lathe(f(0, 1.08), [[0, 0.175], [0.04, 0.185, gold], [0.09, 0.125, BR2], [0.14, 0.14, hot], [0.175, 0, gold]], 8)
    ring(f(0, 0.73), 0.328, 0.024, gold, 14)
    ring(f(0, 0.97), 0.318, 0.024, hot, 14)
    for (const u of [-1, 1]) {
      const g = (x, y) => f(x + u * 0.136, y + 0.843, 0.299)
      hoop(g, 0.128, 0.121, '#f79735', 8)
      hoop((a, b) => plus(g(a, b), [0.012, 0, 0]), 0.098, 0.099, ivory, 8)
      for (const s of [-1, 1]) rod(g(-0.069 * s, -0.069), g(0.069 * s, 0.069), 0.011, BR2)
      aura.halo((a, b) => plus(g(a, b), [0.03, 0, 0]), 0.26, '#ffd978', 0.24, 10)
    }
    // Secondary stubby brass balance arm with miniature pressure gauge on right flank
    {
      const sh = f(0.22, 0.82, 0.04),
        el = f(0.42, 0.74, 0.1),
        dialP = f(0.44, 0.86, 0.13)
      rod(sh, el, 0.036, BR)
      jewel(el, 0.048, hot)
      hoop((u, v) => plus(dialP, [0.01, v, u]), 0.082, 0.078, ivory, 10)
      hoop((u, v) => plus(dialP, [0.015, v, u]), 0.088, 0.02, gold, 10)
      rod(plus(dialP, [0.02, 0, 0]), plus(dialP, [0.02, 0.048, 0.03]), 0.009, wine)
    }
    key((u, v) => f(u + 0.11, v + 1.279), 0.131)
    const cup = f(-0.536, 0.697)
    rod(f(-0.185, 0.785), cup, 0.055)
    jewel(f(-0.36, 0.74), 0.055, hot)
    ring(cup, 0.187, 0.027, hot)
    ring(plus(cup, [0, -0.153, 0]), 0.121, 0.027, hot)
    for (let i = 0; i < 8; i++) {
      rod(
        plus(cup, [0.17 * cos((i * PI) / 4), 0, 0.17 * sin((i * PI) / 4)]),
        plus(cup, [0.109 * cos(((i + 1) * PI) / 4), -0.153, 0.109 * sin(((i + 1) * PI) / 4)]),
        0.014,
        hot,
      )
      rod(
        plus(cup, [0.17 * cos((i * PI) / 4), 0, 0.17 * sin((i * PI) / 4)]),
        plus(cup, [0.109 * cos(((i - 1) * PI) / 4), -0.153, 0.109 * sin(((i - 1) * PI) / 4)]),
        0.01,
        gold,
      )
    }
    orb(plus(cup, [0, 0.072, 0]), 0.124, '#ff6c12')
  }
}

export function buildGearBloomStation(kit) {
  const {put, box, beam, line, hoop, orb, ring, run, FL, PI, BR, BR2, TIM, TIM2, CORAL, AMB, GLASS, Y, qOrient, disc, hot, ivory, plus} =
    kit
  // EAST / NE CORNER: Station 4 "Gear Bloom", the glass chute and the catch bowl.
  // ====================================================================================================================
  {
    const bx = -26.52,
      bz = 51.15,
      bh = 3.45
    box(-26.46, Y(3.1), 51.2, 0.32, 0.04, 0.9, TIM2)
    box(-26.3, Y(3.1), 51.2, 0.04, 0.46, 0.9, BR2)
    beam([-26.3, Y(2.8), 51.0], [-26.46, Y(3.1), 51.0], 0.014, BR2)
    beam([-26.3, Y(2.8), 51.4], [-26.46, Y(3.1), 51.4], 0.014, BR2)
    put('post', bx, Y(3.28), bz, 0.03, 0.3, 0.03, BR)
    put('dome', bx, Y(bh), bz, 0.17, 0.11, 0.17, BR, PI, 0, 0)
    for (let i = 0; i < 8; i++) {
      // eight open petals, alternating coral and gold
      const a = (i / 8) * PI * 2,
        out = [cos(a) * sin(0.62), cos(0.62), sin(a) * sin(0.62)]
      put(
        'spire',
        bx + cos(a) * 0.17,
        Y(bh + 0.08) + 0.07,
        bz + sin(a) * 0.17,
        0.055,
        0.26,
        0.055,
        i % 2 ? CORAL : BR,
        qOrient(
          [-out[2], 0, out[0]].map(v => v || 0),
          out,
        ),
      )
    }
    put('stone', bx, Y(bh + 0.02), bz, 0.05, 0.05, 0.05, AMB, 0, 0, 0, true)
    disc(-26.335, Y(3.45), bz + 0.25, 0.1, 0.03, [1, 0, 0], BR2)
    put('stone', -26.35, Y(3.45), bz + 0.25, 0.03, 0.03, 0.03, AMB, 0, 0, 0, true) // wind key plate
    // glass chute from the bloom, hugging the east post and falling to the bowl
    const chute = [
      [-26.6, 3.38, 51.05],
      [-26.58, 3.1, 50.85],
      [-26.55, 2.5, 50.62],
      [-26.55, 1.9, 50.4],
      [-26.62, 1.4, 50.28],
      [-26.85, 1.05, 50.3],
      [-27.1, 0.96, 50.45],
    ]
    const chuteCv = new T.CatmullRomCurve3(chute.map(p => new T.Vector3(p[0], Y(p[1]), p[2])))
    const pipe = chuteCv.getSpacedPoints(22).map(p => [p.x, p.y - FL, p.z])
    line(pipe, 0.06, GLASS, 7)
    line(
      pipe.map(([x, y, z]) => [x - 0.052, y + 0.014, z - 0.025]),
      0.008,
      ivory,
    )
    function ferrule(u) {
      const pos = chuteCv.getPoint(u),
        axis = chuteCv.getTangent(u)
      const v = new T.Vector3().crossVectors(axis, new T.Vector3(0, 0, 1)).normalize(),
        w = axis.clone().cross(v)
      const center = [pos.x, pos.y - FL, pos.z]
      hoop((i, j) => plus(center, v.clone().multiplyScalar(i).addScaledVector(w, j).toArray()), 0.084, 0.031, hot, 10)
    }
    box(-26.25, Y(1.32), 50.45, 0.07, 2.64, 0.45, TIM)
    // Bloom exit ferrule and shelf pass-through grommet with back-plate bracket.
    ferrule(0)
    ferrule(0.166)
    beam([-26.3, Y(3.1), 50.85], [-26.525, Y(3.1), 50.85], 0.016, BR2)
    for (const [x, h, z] of chute.slice(2, 5)) {
      beam([-26.25, Y(h), z], [x + 0.056, Y(h), z], 0.018, BR2)
      ring([x, h, z], 0.086, 0.035, hot, 10)
    }
    // Catch-bowl rim cradle supporting the lower chute bend and brass nozzle lip at the mouth.
    const rimP = chuteCv.getPoint(0.924)
    ferrule(0.924)
    beam([rimP.x, Y(0.82), rimP.z], [rimP.x, rimP.y - 0.052, rimP.z], 0.014, BR2)
    put('stone', rimP.x, Y(0.82), rimP.z, 0.03, 0.024, 0.03, BR2)
    ferrule(1)
    orb([-26.55, 2.05, 50.45], 0.107, '#c9a0ff') // marble 4: in the chute
    // bridge's last rail runs into the bloom, anchored at the east gallery panel clear of the wind key plate
    run([[-26.65, 3.74, 51.45], [-26.56, 3.55, 51.25], [bx, bh + 0.08, bz]])
    beam([-26.65, Y(3.72), 51.45], [-26.28, Y(3.72), 51.45], 0.014, BR2)
    beam([-26.65, Y(3.72), 51.45], [-26.28, Y(3.44), 51.62], 0.012, BR2)
    put('stone', -26.65, Y(3.72), 51.45, 0.024, 0.018, 0.024, BR2)
  }
  // catch bowl at child height (rim 0.82 m) on a pedestal, with a lit pearl at its heart
}
