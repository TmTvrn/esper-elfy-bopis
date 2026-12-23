// The rug, turntable dais, chandelier and hanging sign of the Calyx Orbit demo beside the jewelry counter.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import {GOLD, GOLD2, PLUM2, CREAM, ICE, WARM} from './atelier-palette.mjs'

const PI = Math.PI

export function buildCalyxCourt(FY, frame) {
  const {put, sign, group, beam} = ctx
  const DX = 37.0,
    DZ = 31.7,
    DH = 0.14,
    CY = 15.35,
    CEIL = 17.15
  const PINK = '#ff8fd0',
    LILAC = '#d9c2ff',
    ROSE = '#ffc2e8'
  // rug under the court, x 33.55..39.1 (west end now under Aster and the Core Pulse counter, east end at the jewelry counter front), z 29.9..33.6
  put('box', 36.325, FY + 0.01, 31.75, 5.55, 0.02, 3.7, GOLD2)
  put('box', 36.325, FY + 0.011, 31.75, 5.47, 0.02, 3.62, PLUM2)
  put('box', 36.325, FY + 0.012, 31.75, 5.3, 0.02, 3.45, '#5a3a86')
  // runway lights: a ring of lit beads inlaid in the rug round the dais
  for (let k = 0; k < 28; k++) {
    const a = (k * PI) / 14
    put('post', DX + 1.04 * cos(a), FY + 0.03, DZ + 1.04 * sin(a), 0.045, 0.012, 0.045, k % 2 ? ROSE : WARM, 0, 0, 0, true)
  }
  // turntable dais, 0.14 m high and 1.8 m across, with a lit gold top rim, a lit pink foot ring and marquee bulbs round the side
  put('post', DX, FY + DH / 2, DZ, 0.9, DH, 0.9, PLUM2)
  put('post', DX, FY + DH + 0.006, DZ, 0.87, 0.012, 0.87, CREAM)
  put('band', DX, FY + DH, DZ, 0.9, 0.9, 0.9, '#ffd98a', PI / 2, 0, 0, true)
  put('band', DX, FY + 0.03, DZ, 0.91, 0.91, 0.91, PINK, PI / 2, 0, 0, true)
  for (let k = 0; k < 24; k++) {
    const a = (k * PI) / 12
    put('seed', DX + 0.915 * cos(a), FY + 0.085, DZ + 0.915 * sin(a), 0.022, 0.022, 0.022, k % 3 ? WARM : '#ffffff', 0, 0, 0, true)
  }
  // Plume Shard pad: the spinner stands on a small lit round pad, the south bookend of the counter (spinner centre 39.4, 28.3)
  put('post', 39.4, FY + 0.025, 28.3, 0.6, 0.05, 0.6, PLUM2)
  put('post', 39.4, FY + 0.052, 28.3, 0.56, 0.012, 0.56, CREAM)
  put('band', 39.4, FY + 0.05, 28.3, 0.6, 0.6, 0.6, '#ffd98a', PI / 2, 0, 0, true)
  put('band', 39.4, FY + 0.012, 28.3, 0.605, 0.605, 0.605, GOLD2, PI / 2, 0, 0, false) // low brass chamfer ring echoing the dais
  // crystal chandelier over the dais: two gold rings, 32 hanging crystals and a tall crown crystal, hung from the ceiling on three strands
  put('post', DX, CEIL - 0.03, DZ, 0.2, 0.06, 0.2, GOLD)
  put('band', DX, CY, DZ, 1.1, 1.1, 1.1, GOLD, PI / 2, 0, 0, false)
  put('band', DX, CY + 0.3, DZ, 0.55, 0.55, 0.55, GOLD, PI / 2, 0, 0, false)
  for (const a of [PI / 2, PI / 2 + (2 * PI) / 3, PI / 2 + (4 * PI) / 3]) {
    beam([DX, CEIL - 0.05, DZ], [DX + 1.1 * cos(a), CY, DZ + 1.1 * sin(a)], 0.012, GOLD)
    beam([DX + 1.1 * cos(a), CY, DZ + 1.1 * sin(a)], [DX + 0.55 * cos(a), CY + 0.3, DZ + 0.55 * sin(a)], 0.008, GOLD)
  }
  const HUE = [ICE, WARM, ROSE, LILAC]
  for (let k = 0; k < 22; k++) {
    const a = (k * 2 * PI) / 22,
      x = DX + 1.1 * cos(a),
      z = DZ + 1.1 * sin(a),
      L = 0.2 + 0.09 * (k % 3)
    beam([x, CY, z], [x, CY - L, z], 0.004, GOLD)
    put('stone', x, CY - L - 0.07, z, 0.05, 0.1, 0.05, HUE[k % 4], 0, a, 0, true)
    if (k % 2) put('seed', x, CY + 0.03, z, 0.022, 0.022, 0.022, '#ffffff', 0, 0, 0, true)
  }
  for (let k = 0; k < 10; k++) {
    const a = (k * PI) / 5 + 0.3,
      x = DX + 0.55 * cos(a),
      z = DZ + 0.55 * sin(a),
      L = 0.16 + 0.06 * (k % 2)
    beam([x, CY + 0.3, z], [x, CY + 0.3 - L, z], 0.004, GOLD)
    put('stone', x, CY + 0.3 - L - 0.06, z, 0.04, 0.08, 0.04, HUE[(k + 1) % 4], 0, a, 0, true)
  }
  beam([DX, CEIL - 0.05, DZ], [DX, CY + 0.05, DZ], 0.012, GOLD)
  put('stone', DX, CY - 0.12, DZ, 0.13, 0.3, 0.13, '#ffffff', 0, 0, 0, true)
  for (let k = 0; k < 6; k++) {
    const a = (k * PI) / 3,
      x = DX + 0.24 * cos(a),
      z = DZ + 0.24 * sin(a)
    put('stone', x, CY - 0.02 - (k % 2) * 0.06, z, 0.04, 0.1, 0.04, HUE[k % 4], 0, a, 0, true)
  }
  // hanging sign over the south side of the court, two faces, on two gold rods with sculpted tapered collars
  // (widened to 3.4 m and centred on x 36.1 so it spans the Core Pulse counter and the Calyx dais)
  const SX = 37.95
  for (const [ry, dz] of [[0, 0], [PI, 0.02]])
    sign('Jewelry & Wands', SX, FY + 2.2, 30.2 + dz, 2.44, 0.5, '#2a1540', ry, '#ffd98a')
  for (const u of [-1.1, 1.1]) {
    beam([SX + u, FY + 2.45, 30.2], [SX + u, CEIL - 0.05, 30.2], 0.01, GOLD)
    put('flute', SX + u, CEIL - 0.11, 30.2, 0.032, 0.12, 0.032, GOLD2, 0, 0, PI) // tapered ceiling bell collar
    put('flute', SX + u, FY + 2.52, 30.2, 0.024, 0.09, 0.024, GOLD2) // tapered lower rod socket
  }
  put('box', SX, FY + 2.47, 30.2, 2.52, 0.04, 0.06, GOLD)
  for (const s of [-1, 1]) put('seed', SX + s * 1.27, FY + 2.47, 30.2, 0.032, 0.032, 0.032, GOLD2)
  // crystal mobile over the wand pair: a smaller sister of the chandelier at (34.65, 31.75), same height, with a lit crown drop,
  // and two garlands of lit beads that swag between the two rings, so Calyx, Core Pulse and Aster read as one lit canopy
  const MX = 34.65,
    MZ = 31.75,
    MR = 0.62
  put('post', MX, CEIL - 0.03, MZ, 0.14, 0.06, 0.14, GOLD)
  put('band', MX, CY, MZ, MR, MR, MR, GOLD, PI / 2, 0, 0, false)
  put('band', MX, CY + 0.22, MZ, 0.3, 0.3, 0.3, GOLD, PI / 2, 0, 0, false)
  for (const a of [PI / 2, PI / 2 + (2 * PI) / 3, PI / 2 + (4 * PI) / 3]) {
    beam([MX, CEIL - 0.05, MZ], [MX + MR * cos(a), CY, MZ + MR * sin(a)], 0.01, GOLD)
    beam([MX + MR * cos(a), CY, MZ + MR * sin(a)], [MX + 0.3 * cos(a), CY + 0.22, MZ + 0.3 * sin(a)], 0.007, GOLD)
  }
  beam([MX, CEIL - 0.05, MZ], [MX, CY + 0.25, MZ], 0.01, GOLD)
  for (let k = 0; k < 16; k++) {
    const a = (k * PI) / 8,
      x = MX + MR * cos(a),
      z = MZ + MR * sin(a),
      L = 0.16 + 0.08 * (k % 3)
    beam([x, CY, z], [x, CY - L, z], 0.004, GOLD)
    put('stone', x, CY - L - 0.06, z, 0.04, 0.09, 0.04, HUE[k % 4], 0, a, 0, true)
  }
  put('stone', MX, CY - 0.12, MZ, 0.1, 0.26, 0.1, '#ffffff', 0, 0, 0, true)
  for (const [ma, ca] of [[0.55, PI - 0.5], [-0.55, PI + 0.5]]) {
    const A = [MX + MR * cos(ma), CY, MZ + MR * sin(ma)],
      B = [DX + 1.1 * cos(ca), CY, DZ + 1.1 * sin(ca)]
    for (let k = 1; k < 12; k++) {
      const t = k / 12,
        sag = 0.16 * sin(t * PI)
      put(
        'seed',
        A[0] + (B[0] - A[0]) * t,
        CY - sag,
        A[2] + (B[2] - A[2]) * t,
        0.024,
        0.024,
        0.024,
        k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? WARM : ROSE,
        0,
        0,
        0,
        true,
      )
    }
  }
  // ---------------------------------------------------------------------------------------------------------------------
  // ECLIPSE ATELIER alcove (Products #368 keep; #369 poster retired; the cloak goes with the wands and wearable accessories go in jewelry).
  // After #368: an ivory hooded cloak, no wearer, hung on a slim open brass crescent from two near-invisible lines in a black arched alcove, three thin
  // hoops on the back wall (one large warm-white lit ring round two gold ones, one a smoked mirror), on a shallow dark stone plinth lettered ECLIPSE
  // ATELIER. Free-standing, facing north to the north aisle, backed on the blinkcase: centre (32.6, 32.0), x 31.8..33.4, z 31.98..32.67, 1.4 m of
  // aisle left to the north run. Accessories (jewelry): fan clasp, eclipse hoop pendant and crescent pin, on a velvet tray on the plinth at 2x.
  // ---------------------------------------------------------------------------------------------------------------------
  {
    const e = frame(32.6, FY, 32.0, PI / 2),
      OAK2 = '#1a1511',
      INK = '#0b0a0d',
      STONE = '#1a191e',
      STONE2 = '#2b2931',
      IVORY = '#efe8d6',
      IVORY2 = '#e3dac4',
      BRASS = '#d8b46a'
    for (const u of [-0.8, 0.8]) e.part('box', u, 1.05, 0.1, 0.14, 2.1, 0.3, OAK2) // oak jambs and arched header
    e.part('half', 0, 2.1, 0.1, 1.74, 0.82, 0.3, OAK2)
    e.part('box', 0, 1.05, 0.0, 1.5, 2.1, 0.05, INK) // black back wall and arch
    e.part('half', 0, 2.1, 0.02, 1.5, 0.7, 0.05, INK)
    e.part('box', 0, 0.14, 0.34, 1.6, 0.28, 0.6, STONE) // shallow dark stone plinth
    e.part('box', 0, 0.285, 0.34, 1.62, 0.025, 0.62, STONE2)
    sign('Eclipse Atelier', ...e.at(0, 0.14, 0.645), 1.1, 0.17, STONE, e.ry, BRASS)
    // three hoops: one large lit warm-white ring embracing two gold ones, the right a smoked fitting mirror
    e.part('band', 0, 1.72, 0.07, 0.58, 0.58, 0.6, '#fff0c8', 0, 0, true)
    e.part('band', -0.32, 1.6, 0.075, 0.34, 0.34, 0.5, BRASS)
    e.part('band', 0.32, 1.6, 0.075, 0.34, 0.34, 0.5, BRASS)
    e.part('post', 0.32, 1.6, 0.06, 0.33, 0.012, 0.33, '#23242d', 0, PI / 2)
    e.part('seed', 0.34, 1.62, 0.075, 0.11, 0.2, 0.012, '#b8b2a6', -0.5, 0, false) // a sliver of the cloak back in the mirror
    // slim open brass crescent hanger on two near-invisible lines
    e.part('band', 0, 1.98, 0.24, 0.27, 0.27, 0.35, BRASS)
    for (const u of [-0.26, 0.26]) beam(e.at(u, 1.98, 0.24), e.at(u * 0.9, 2.7, 0.24), 0.0035, '#d9d2c0')
    // the cloak: hood turned right with a pale inner fold, tall crown, sweeping asymmetric bell hem, pearl satin flash in the open front
    e.part('seed', 0.04, 1.84, 0.26, 0.22, 0.31, 0.21, IVORY) // hood
    e.part('seed', 0.12, 1.83, 0.36, 0.1, 0.2, 0.07, '#2c2a2e') // hollow opening
    e.part('seed', 0.12, 1.84, 0.34, 0.12, 0.22, 0.06, IVORY2)
    e.part('seed', 0, 1.55, 0.24, 0.36, 0.17, 0.23, IVORY) // shoulders
    e.part('flute', 0.03, 0.98, 0.24, 0.52, 1.3, 0.34, IVORY) // main bell
    e.part('flute', -0.2, 0.66, 0.26, 0.5, 0.78, 0.3, IVORY2, 0.2) // sweeping low hem on the left (viewer's right)
    e.part('flute', 0.14, 0.9, 0.3, 0.3, 1.0, 0.16, IVORY, -0.05)
    e.part('tri', 0.14, 0.95, 0.42, 0.12, 0.9, 0.02, '#f8f1e2', 0, 0, false) // pearl satin flash
    for (const u of [-0.22, -0.08, 0.2]) e.part('box', u, 0.95, 0.46 + Math.abs(u) * 0.1, 0.012, 1.0, 0.02, '#d8cfb8') // deep rolling pleats
    e.part('half', -0.02, 1.5, 0.43, 0.17, 0.12, 0.025, '#10302f') // fan clasp: teal-black vanes round a rose jewel on a gold hook
    e.part('seed', -0.02, 1.5, 0.46, 0.025, 0.025, 0.02, '#ff8fb0', 0, 0, true)
    e.part('box', 0.06, 1.5, 0.45, 0.12, 0.012, 0.012, GOLD)
    // accessories on a brass-beveled velvet tray with angled contrast risers and tapered stand (jewelry at 2x): fan clasp | eclipse hoop pendant | crescent pin
    e.part('box', 0, 0.308, 0.36, 1.34, 0.016, 0.46, BRASS) // brass outer bevel frame
    e.part('box', 0, 0.316, 0.36, 1.28, 0.02, 0.4, '#1b1830') // deep indigo-velvet tray
    for (const sv of [-1, 1]) e.part('box', 0, 0.327, 0.36 + sv * 0.215, 1.34, 0.014, 0.022, GOLD2) // front/back gallery lips
    for (const su of [-1, 1]) e.part('box', su * 0.655, 0.327, 0.36, 0.022, 0.014, 0.42, GOLD2) // left/right gallery lips
    // 1. Fan clasp on angled ivory-linen velvet wedge easel (high contrast behind dark teal-black vanes)
    e.part('flute', -0.42, 0.385, 0.41, 0.011, 0.125, 0.011, GOLD2, 0, 0.35) // tapered brass easel prop
    const e1 = e.plane(-0.42, 0.395, 0.47, -0.62)
    e1.p('box', 0, 0, 0, 0.28, 0.19, 0.014, BRASS)
    e1.p('box', 0, 0, 0.008, 0.25, 0.16, 0.012, IVORY)
    e1.p('post', 0, -0.01, 0.02, 0.01, 0.016, 0.01, GOLD2, 0, false, PI / 2) // physical brass standoff peg
    e1.p('half', 0, -0.06, 0.032, 0.19, 0.13, 0.028, '#10302f')
    e1.p('seed', 0, -0.015, 0.046, 0.028, 0.028, 0.022, '#ff8fb0', 0, true)
    e1.p('box', 0.055, -0.02, 0.04, 0.13, 0.014, 0.014, GOLD)
    // 2. Eclipse hoop pendant on sculpted tapered brass necklace stand with angled plum contrast card
    e.part('post', 0, 0.332, 0.495, 0.058, 0.016, 0.058, GOLD2)
    e.part('flute', 0, 0.435, 0.495, 0.015, 0.195, 0.015, GOLD) // tapered brass riser stem
    e.part('box', 0, 0.535, 0.495, 0.1, 0.012, 0.012, BRASS)
    const e2 = e.plane(0, 0.495, 0.46, -0.16)
    e2.p('box', 0, 0, 0, 0.25, 0.18, 0.01, BRASS)
    e2.p('box', 0, 0, 0.006, 0.225, 0.155, 0.008, '#e5d6b6')
    e2.p('box', 0, 0, 0.011, 0.205, 0.135, 0.01, '#24143c')
    e.part('band', 0, 0.505, 0.515, 0.105, 0.105, 0.5, '#fff0c8', 0, 0, true)
    e.part('band', -0.065, 0.485, 0.52, 0.068, 0.068, 0.5, BRASS)
    e.part('band', 0.065, 0.485, 0.52, 0.068, 0.068, 0.5, BRASS)
    // 3. Crescent pin on angled plum velvet pin card with champagne bevel and physical standoffs
    e.part('flute', 0.42, 0.385, 0.41, 0.011, 0.125, 0.011, GOLD2, 0, 0.35) // tapered brass easel prop
    const e3 = e.plane(0.42, 0.395, 0.47, -0.62)
    e3.p('box', 0, 0, 0, 0.26, 0.19, 0.014, BRASS)
    e3.p('box', 0, 0, 0.007, 0.23, 0.16, 0.01, '#e5d6b6')
    e3.p('box', 0, 0, 0.012, 0.205, 0.135, 0.012, '#1b1830')
    e3.p('post', -0.025, 0, 0.024, 0.007, 0.018, 0.007, GOLD2, 0, false, PI / 2) // physical brass standoff
    e3.p('band', -0.01, 0, 0.038, 0.085, 0.085, 0.6, BRASS)
    e3.p('post', 0.025, 0, 0.042, 0.075, 0.022, 0.075, '#1b1830', 0, false, PI / 2) // crescent pin velvet bite
    // night: a warm-white wash on the plinth and wall from the lit hoop
    const pe = new T.PointLight('#ffe7c2', 3, 4, 2)
    pe.position.copy(V(32.6, FY + 1.7, 32.6))
    group('night2')
    ctx.groups.night2.add(pe)
    group('jewelry2')
  }
  // night: a lilac-pink pool on the rug, an ice pool at the spinner pad and one soft light inside the chandelier
  group('night2')
  const cv = document.createElement('canvas')
  cv.width = cv.height = 128
  const a2 = cv.getContext('2d'),
    gr = a2.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,170,230,0.7)')
  gr.addColorStop(0.5, 'rgba(215,160,255,0.3)')
  gr.addColorStop(1, 'rgba(200,150,255,0)')
  a2.fillStyle = gr
  a2.fillRect(0, 0, 128, 128)
  const tx = new T.CanvasTexture(cv)
  tx.colorSpace = T.SRGBColorSpace
  const pm = new T.MeshBasicMaterial({
    map: tx,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  const disc = new T.CircleGeometry(1, 24)
  for (const [x, z, r] of [[DX + 0.4, DZ, 2.2], [39.4, 28.3, 1.3]]) {
    const m = new T.Mesh(disc, pm)
    m.rotation.x = -PI / 2
    m.position.copy(V(x, FY + 0.06, z))
    m.scale.setScalar(r)
    ctx.groups.night2.add(m)
  }
  const pl = new T.PointLight('#ffe0f5', 9, 8, 2)
  pl.position.copy(V(DX, CY - 0.5, DZ))
  ctx.groups.night2.add(pl)
  const pl2 = new T.PointLight('#d4efff', 4, 4.5, 2)
  pl2.position.copy(V(38.9, FY + 2.4, 28.3))
  ctx.groups.night2.add(pl2)
  const pl3 = new T.PointLight('#ffeaf8', 6, 5, 2)
  pl3.position.copy(V(MX, CY - 0.45, MZ))
  ctx.groups.night2.add(pl3)
  // sparkle: 46 star glints (three crossed lit bars) drifting through the court, seeded so every build is the same; night only
  {
    let sd = 11
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647
    const SP = ['#ffffff', WARM, ROSE, ICE, LILAC]
    for (let k = 0; k < 46; k++) {
      const x = 33.7 + rnd() * 5.2,
        z = 29.85 + rnd() * 3.6,
        y = FY + 1.1 + rnd() * 2.3,
        r = 0.022 + 0.02 * rnd(),
        c = SP[k % 5]
      if (x > 38.9 && z < 33.4) continue
      put('box', x, y, z, r * 2.6, r * 0.3, r * 0.3, c, 0, 0, 0, true)
      put('box', x, y, z, r * 0.3, r * 2.6, r * 0.3, c, 0, 0, 0, true)
      put('box', x, y, z, r * 0.3, r * 0.3, r * 2.6, c, 0, 0, 0, true)
      put('seed', x, y, z, r * 0.55, r * 0.55, r * 0.55, '#ffffff', 0, 0, 0, true)
    }
    // a few more at the rug level, glinting among the runway beads
    for (let k = 0; k < 14; k++) {
      const a = rnd() * 2 * PI,
        rr = 1.2 + rnd() * 0.9
      put('seed', DX + rr * cos(a), FY + 0.05 + rnd() * 0.12, DZ + rr * sin(a), 0.02, 0.02, 0.02, k % 2 ? ROSE : '#ffffff', 0, 0, 0, true)
    }
  }
  group('jewelry2')
}
