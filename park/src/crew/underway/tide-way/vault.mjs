// Ceiling of the Tide Way gallery: the aquarium vault with its ribs and fish, the overhead signs and ducts, and the
// Tidekeeper current vane (lidB).
import {ctx, cos, sin} from '../../../core/scene-context.mjs'
import {tau} from '../../../core/math.mjs'

export function buildTideVault(gallery) {
  const {
    y0,
    ink,
    navy,
    petrol,
    teal,
    aqua,
    foam,
    sun,
    amber,
    lemon,
    white,
    bronze,
    rust,
    red,
    silver,
    pink,
    ice,
    cobalt,
    sides,
    glassLid,
    tri,
    quad,
    gQuad,
    box,
    rod,
    disk,
    gDisk,
    gem,
  } = gallery
  // ============================================================================
  // 1. VAULTED UNDERWATER AQUARIUM CEILING & RIVETED BRONZE-STEEL ARCHES (lidB)
  // ============================================================================
  ctx.group('lidB')
  const roof = z => 3.19 + 0.71 * Math.sqrt(Math.max(0, 1 - ((z - 13.5) / 4.4) ** 2))
  const wave = (x, z, h = 0) => [x, roof(z) - h, z]
  const ribs = [-33.52, -29.24, -24.77, -21.25, -17.46, -13.66, -9.97, -6.22, -2.48, -0.48]
  const water = ['#072e7a', '#064da8', '#0476cb', '#06a6d8', '#1fd4ec', '#56f0ff', '#1080d0', '#064694']
  for (let b = 1; b < ribs.length; b++) {
    const a = ribs[b - 1],
      e = ribs[b],
      w = e - a
    const pane = (i, j) => wave(a + (w * i) / 8, 13.5 + 4.395 * cos((Math.PI * j) / 16))
    // Rich cobalt at the vault haunches grading into sunlit turquoise-aqua at the crest.
    const dye = (i, j) => {
      const crest = sin((Math.PI * j) / 16)
      const idx = Math.max(
        0,
        Math.min(7, Math.round(1.4 + 2.8 * crest + 1.25 * sin(j * 0.88 + i * 0.68 + b) + 0.95 * cos(1.9 * j - i * 0.31 - b))),
      )
      return water[idx]
    }
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 16; j++) {
        const edgeShade = i === 0 || i === 7 ? 0.68 : 1
        quad(
          pane(i, j),
          pane(i + 1, j),
          pane(i + 1, j + 1),
          pane(i, j + 1),
          dye(i, j),
          dye(i + 1, j),
          dye(i + 1, j + 1),
          dye(i, j + 1),
          edgeShade,
        )
      }
    // Longitudinal riveted mullion bars framing the pressure glass panes.
    for (const mz of [10.67, 12.15, 13.5, 14.85, 16.15]) {
      quad(
        wave(a, mz - 0.032, 0.018),
        wave(e, mz - 0.032, 0.018),
        wave(e, mz + 0.032, 0.018),
        wave(a, mz + 0.032, 0.018),
        petrol,
        navy,
        petrol,
        ink,
      )
      quad(
        wave(a, mz - 0.012, 0.024),
        wave(e, mz - 0.012, 0.024),
        wave(e, mz + 0.012, 0.024),
        wave(a, mz + 0.012, 0.024),
        bronze,
        sun,
        bronze,
        sun,
      )
    }
    // Sweeping luminous underwater currents and bright refracted caustic needles.
    for (let l = 0; l < 10; l++) {
      const current = (i, o = 0) => {
        const t = i / 12,
          z = 9.65 + 0.75 * l + 0.37 * sin(t * 6 + 2.7 * l) + 0.63 * t + 0.11 * sin(t * 11 + b)
        return wave(a + w * t, z + o, 0.032)
      }
      for (let i = 0; i < 12; i++) {
        const s = 0.055 + 0.135 * sin(i * 0.49 + l) ** 2
        quad(current(i), current(i + 1), current(i + 1, s), current(i, s), l % 3 ? teal : '#128de7', ice, '#0684cf', '#0a96ca')
        if ((i + l) % 4 !== 0) tri(current(i, -0.005), current(i + 0.52, -0.028), current(i + 1, -0.006), ice, white, foam)
        if ((i + l) % 4 === 1) tri(current(i, 0.002), current(i + 0.55, 0.42), current(i + 0.08, 0.045), white, aqua, foam)
      }
    }
    // Rising aqua bubbles with bright specular crescent glints and soft translucent halos.
    for (let i = 0; i < (b < 5 ? 20 : 9); i++) {
      const x = a + w * (0.1 + 0.8 * ((i * 0.616 + b * 0.33) % 1)),
        z = 10.2 + 6.55 * (0.5 + 0.5 * sin(i * 5.1 + b)),
        r = 0.026 + 0.088 * (0.5 + 0.5 * cos(i * 4))
      disk(wave(x, z, 0.066), [r, 0, 0], [0, 0, r], '#0478c6', foam, 8)
      disk(wave(x - 0.24 * r, z + 0.35 * r, 0.079), [0.24 * r, 0, 0], [0, 0, 0.29 * r], white, white, 5)
      if (b < 4 && i % 3 === 0) gDisk(glassLid, wave(x, z, 0.054), [r * 1.75, 0, 0], [0, 0, r * 1.75], aqua, '#0868b8', 8)
    }
    // Distant shimmering schools of bioluminescent sea-creatures gliding in bays 2..7.
    if (b >= 2 && b <= 7) {
      const sx = a + w * 0.52,
        sz = 11.4 + ((b * 2.1) % 3.6)
      const nFish = b < 5 ? 6 : 4
      for (let f = 0; f < nFish; f++) {
        const fx = sx + (f - nFish * 0.5) * 0.46 + 0.16 * sin(f * 2.3 + b),
          fz = sz + ((f % 3) - 1) * 0.42 + 0.18 * cos(f * 1.7 + b)
        const fl = 0.24 + 0.08 * (f % 2),
          fw = 0.075 + 0.025 * (f % 3),
          fc = f % 2 ? aqua : lemon,
          fc2 = f % 2 ? cobalt : amber
        tri(wave(fx - fl, fz, 0.092), wave(fx + 0.2 * fl, fz + fw, 0.092), wave(fx + 0.2 * fl, fz - fw, 0.092), white, fc, fc)
        tri(wave(fx + 0.2 * fl, fz + fw, 0.092), wave(fx + 0.75 * fl, fz, 0.092), wave(fx + 0.2 * fl, fz - fw, 0.092), fc, fc2, fc)
        tri(
          wave(fx + 0.68 * fl, fz, 0.092),
          wave(fx + 1.15 * fl, fz + fw * 1.2, 0.092),
          wave(fx + 1.15 * fl, fz - fw * 1.2, 0.092),
          fc2,
          foam,
          aqua,
        )
      }
      // Occasional graceful distant glowing reef-ray silhouette cruising past overhead.
      if (b === 3 || b === 5) {
        const rx = a + w * 0.46,
          rz = b === 3 ? 12.6 : 14.4
        tri(wave(rx - 0.85, rz, 0.105), wave(rx + 0.15, rz + 0.82, 0.098), wave(rx + 0.15, rz - 0.82, 0.098), cobalt, aqua, ice)
        tri(wave(rx + 0.15, rz + 0.82, 0.098), wave(rx + 0.95, rz, 0.102), wave(rx + 0.15, rz - 0.82, 0.098), aqua, foam, ice)
        tri(wave(rx + 0.82, rz + 0.05, 0.102), wave(rx + 1.65, rz - 0.06, 0.104), wave(rx + 0.82, rz - 0.05, 0.102), ice, lemon, aqua)
      }
    }
  }
  // Soft dappled diagonal undersea sunlight shafts grazing the upper ribs (glassLid).
  for (const sx of [-30.6, -26.8, -22.9, -18.8, -14.9]) {
    gQuad(
      glassLid,
      wave(sx - 0.45, 14.8, 0.08),
      wave(sx + 0.35, 14.8, 0.08),
      wave(sx + 0.75, 13.0, 1.25),
      wave(sx - 0.15, 13.0, 1.25),
      foam,
      ice,
      '#096cb8',
      '#096cb8',
    )
  }

  // Riveted bronze-and-coral steel arched I-beams with chamfered web openings,
  // bolted gussets, haunch corbels and warm amber cove lanterns.
  for (const x of ribs) {
    const m = (d, i, h) => wave(x + d, 13.5 + 4.39 * cos((Math.PI * i) / 16), h)
    for (let i = 0; i < 16; i++) {
      for (const s of sides) {
        // Deep petrol I-beam web
        quad(m(s * 0.12, i, 0.01), m(s * 0.12, i + 1, 0.01), m(s * 0.12, i + 1, 0.265), m(s * 0.12, i, 0.265), ink, petrol, teal, petrol)
        // Chamfered dark web lightening slot on alternate arch segments
        if (i >= 2 && i <= 13 && i % 2 === 0) {
          const k0 = i + 0.22,
            k1 = i + 0.78
          quad(m(s * 0.126, k0, 0.09), m(s * 0.126, k1, 0.09), m(s * 0.126, k1, 0.21), m(s * 0.126, k0, 0.21), ink, ink, navy, navy)
        }
        // Heavy bronze-to-sunflower-amber lower flange with warm edge bevel
        quad(
          m(s * 0.165, i, 0.248),
          m(s * 0.165, i + 1, 0.248),
          m(s * 0.165, i + 1, 0.305),
          m(s * 0.165, i, 0.305),
          lemon,
          sun,
          bronze,
          amber,
        )
        // Upper turquoise-glazed cove reflection strip
        quad(m(s * 0.15, i, 0.013), m(s * 0.15, i + 1, 0.013), m(s * 0.15, i + 1, 0.066), m(s * 0.15, i, 0.066), foam, ice, navy, petrol)
      }
      // Bottom soffit face of the I-beam flange (warm bronze-amber catching light)
      quad(m(-0.165, i, 0.305), m(0.165, i, 0.305), m(0.165, i + 1, 0.305), m(-0.165, i + 1, 0.305), bronze, amber, sun, bronze)
    }
    // Bolted russet-and-bronze purlin gusset plates at three arch lines.
    for (const z of [10.67, 13.33, 15.83]) {
      const h = roof(z) - 0.15
      box(x, h, z, 0.355, 0.245, 0.54, '#de741f', true)
      box(x, h, z, 0.368, 0.125, 0.31, petrol, true)
      for (const s of sides)
        for (const t of sides) {
          disk([x + s * 0.186, h + 0.04, z + t * 0.21], [0, 0.034, 0], [0, 0, 0.034], white, silver, 6)
          disk([x + s * 0.186, h - 0.06, z + t * 0.21], [0, 0.028, 0], [0, 0, 0.028], lemon, bronze, 6)
        }
    }
    // Left-side (z=17.81) high arch haunch corbel & warm amber lantern sconce (all y>=2.88, 100% clear of walk & north plaza!)
    box(x, 3.12, 17.81, 0.36, 0.44, 0.24, bronze)
    box(x, 3.01, 17.78, 0.24, 0.18, 0.18, lemon, true)
    box(x, 2.91, 17.78, 0.27, 0.035, 0.21, navy)
    gQuad(
      glassLid,
      [x - 0.28, 2.9, 17.74],
      [x + 0.28, 2.9, 17.74],
      [x + 0.48, 2.45, 17.74],
      [x - 0.48, 2.45, 17.74],
      lemon,
      sun,
      amber,
      amber,
    )
    // Right-side (z=9.23) arch haunch corbel & warm sconce cap
    box(x, 3.16, 9.23, 0.35, 0.38, 0.21, sun)
    box(x, 2.99, 9.25, 0.24, 0.1, 0.14, lemon, true)
  }
  // Continuous high left spandrel beam & aqua-amber cove trim (stays above y=3.14).
  box(-17, 3.23, 17.85, 33.1, 0.25, 0.24, petrol)
  box(-17, 3.14, 17.73, 33.1, 0.05, 0.06, sun, true)
  box(-17, 3.19, 17.71, 33.1, 0.036, 0.045, foam, true)

  // ============================================================================
  // 2. OVERHEAD SIGNS (PROTECTED!), SPIRAL DUCT & RIVETED CONDUIT RACK (lidB)
  // ============================================================================
  // Lintel and repeater backs read cleanly in both directions; zero occlusion.
  for (const s of sides) {
    ctx.sign('TIDE WAY', -29.24 + s * 0.202, y0 + 3.606, 11.99, 2.08, 0.381, '#08344b', (s * Math.PI) / 2, white)
    for (const x of [-28, -14]) ctx.sign('STAFF ONLY', x + s * 0.046, y0 + 2.552, 14.5, 1.52, 0.232, navy, (s * Math.PI) / 2, white)
  }
  // Crisp riveted bronze-and-amber framing around TIDE WAY & STAFF ONLY housings.
  box(-29.24, 3.606, 11.99, 0.386, 0.442, 2.16, petrol)
  box(-29.24, 3.84, 11.99, 0.4, 0.04, 2.22, sun, true)
  box(-29.24, 3.37, 11.99, 0.4, 0.04, 2.22, bronze)
  for (const x of [-28, -14]) {
    box(x, 2.552, 14.5, 0.08, 0.268, 1.58, sun, true)
    for (const tz of [-0.78, 0.78]) box(x, 2.552, 14.5 + tz, 0.11, 0.29, 0.055, bronze)
  }
  // Left spiral pressure duct (z=14.2, y=3.52) with cobalt/amber riveted couplings & right conduit rack.
  for (let i = 0; i < 10; i++) {
    const x = -31 + i * 3.1
    // Deep cobalt coupling collar with twin sunflower-amber flanged rings and radial silver bolts.
    rod([x - 0.135, 3.52, 14.2], [x + 0.135, 3.52, 14.2], 0.355, '#214496')
    for (const t of sides) rod([x + t * 0.11, 3.52, 14.2], [x + t * 0.155, 3.52, 14.2], 0.362, sun)
    for (let r = 0; r < 8; r++) {
      const ang = (r * tau) / 8
      gem(x, 3.52 + 0.365 * cos(ang), 14.2 + 0.365 * sin(ang), 0.032, 0.024, 0.024, navy, silver, white, 5)
    }
    // Spiral seam bands along each ivory duct section.
    for (let j = 1; j <= 5; j++)
      if (x + j * 0.52 < -1) rod([x + j * 0.52, 3.52, 14.2], [x + j * 0.52 + 0.026, 3.52, 14.2], 0.309, '#88a0c8')
    // Right-side overhead riveted brass/steel pipe rack brackets & orange/amber pipe collars (all y>=3.12).
    box(x, 3.216, 9.78, 0.12, 0.095, 1.34, navy)
    box(x, 3.165, 9.78, 0.13, 0.028, 1.36, bronze)
    box(x, 3.29, 10.43, 0.115, 0.24, 0.08, sun)
    for (const [pz, py, pr, pc] of [
      [9.34, 3.45, 0.155, cobalt],
      [9.66, 3.42, 0.108, teal],
      [9.94, 3.4, 0.088, sun],
      [10.2, 3.38, 0.118, red],
    ]) {
      rod([x - 0.07, py, pz], [x + 0.07, py, pz], pr, pc)
      rod([x - 0.09, py, pz], [x - 0.06, py, pz], pr * 1.12, lemon)
      rod([x + 0.06, py, pz], [x + 0.09, py, pz], pr * 1.12, bronze)
    }
  }
  // Warm amber reflector strip along the underside of the high right cable tray (y=3.01, clear of all headroom).
  box(-17, 3.005, 9.62, 33, 0.022, 0.16, lemon, true)

  // ============================================================================
  // 3. HERO BIOLUMINESCENT TIDEKEEPER CURRENT VANE OVERHEAD (lidB + glassLid)
  // ============================================================================
  // Local u points across the vault, v down the passage; rides cleanly inside the
  // rib depth so the steel arches at -29.24 and -24.77 genuinely frame & occlude it.
  function keeper(u, v, h = 0) {
    return wave(-27.22 + v, 11.67 - u + 0.21 * v, 0.116 + h)
  }
  const hull = ['#10237d', '#1c45c0', '#0830a8', '#162282', '#1462f5', '#286be0', '#1338cc', '#18a0ff']
  // 8 sweeping translucent cyan/turquoise blade fins fanning gracefully back into the next bay.
  for (let j = 0; j < 8; j++) {
    const blade = (i, o) => {
      const t = i / 7
      return keeper(
        -0.62 - t * (1.62 + 0.46 * sin(j * 2.1)),
        (j - 3.5) * (0.11 + 0.66 * t) + 0.34 * sin(4.8 * t + j * 0.55) + o * 0.28 * sin(Math.PI * t),
        j * 0.004 + 0.014 * (1 - Math.abs(o)),
      )
    }
    for (let i = 0; i < 7; i++) {
      quad(blade(i, -1), blade(i + 1, -1), blade(i + 1, 0), blade(i, 0), teal, ice, foam, '#20a8c2')
      quad(blade(i, 0), blade(i + 1, 0), blade(i + 1, 1), blade(i, 1), ice, teal, '#0d528a', '#1882ab')
      quad(blade(i, -1.02), blade(i + 1, -1.02), blade(i + 1, -1.17), blade(i, -1.17), i % 2 ? sun : lemon, white, sun, lemon)
      if (i > 1 && j % 2 === 0)
        gQuad(glassLid, blade(i, -0.85), blade(i + 1, -0.85), blade(i + 1, 0.85), blade(i, 0.85), aqua, foam, ice, teal)
    }
  }
  // Branching coral-red & persimmon reef fronds tucked behind the Tidekeeper's eye (matching 09.png!).
  for (let f = 0; f < 5; f++) {
    const ang = -0.55 + f * 0.32,
      len = 0.55 + 0.26 * (f % 2)
    const b0 = keeper(-0.72 - 0.08 * f, -0.26 + 0.28 * f, 0.108),
      b1 = keeper(-0.72 - len * cos(ang), -0.26 + 0.28 * f + len * sin(ang), 0.102)
    const b2 = keeper(-0.72 - 0.55 * len * cos(ang + 0.25), -0.26 + 0.28 * f + 0.55 * len * sin(ang + 0.25) + 0.14, 0.104)
    tri(b0, b1, b2, rust, red, pink)
    tri(b2, b1, keeper(-0.72 - 0.88 * len * cos(ang - 0.2), -0.26 + 0.28 * f + 0.88 * len * sin(ang - 0.2) - 0.08, 0.1), pink, lemon, amber)
  }
  // 20-sided jewel-faceted cobalt body shell + bioluminescent aqua flank spots.
  const ring = (i, t) =>
    keeper(1.18 * t * cos((i * tau) / 20), 1.52 * t * sin((i * tau) / 20) + 0.24 * t * cos((i * tau) / 20), 0.11 - 0.059 * t)
  for (let i = 0; i < 20; i++) {
    const c = hull[i % 8]
    tri(keeper(0, 0, 0.11), ring(i, 0.68), ring(i + 1, 0.68), '#061c7c', hull[(i + 1) % 8], c)
    quad(ring(i, 0.68), ring(i, 1), ring(i + 1, 1), ring(i + 1, 0.68), c, i < 10 ? ice : '#1056e0', hull[(i + 3) % 8], c)
  }
  for (let d = 0; d < 6; d++) {
    const u = -0.52 + 0.24 * d,
      v = -0.78 + 0.22 * d
    disk(keeper(u, v, 0.118), [0.065, 0, 0], [0, 0, 0.052], foam, aqua, 7)
  }
  // Expressive glowing golden almond eyes + dark brow rim + sparkling white/aqua glints.
  for (const s of sides) {
    const p = s < 0 ? -0.35 : 0.86,
      w = s < 0 ? 0.41 : 0.132
    const eye = (i, t, h) =>
      keeper(p + w * t * cos((i * tau) / 16), 0.08 + 0.62 * t * sin((i * tau) / 16) - 0.28 * s * t * cos((i * tau) / 16), h)
    for (let i = 0; i < 16; i++) {
      quad(eye(i, 1.15, 0.123), eye(i + 1, 1.15, 0.123), eye(i + 1, 1, 0.123), eye(i, 1, 0.123), ink, navy, lemon, sun)
      quad(
        eye(i, 1, 0.123),
        eye(i + 1, 1, 0.123),
        eye(i + 1, 0.52, 0.126),
        eye(i, 0.52, 0.126),
        white,
        i < 8 ? white : lemon,
        sun,
        '#fa8c13',
      )
      tri(eye(i, 0.52, 0.126), eye(i + 1, 0.52, 0.126), keeper(p, 0.08, 0.13), i < 8 ? rust : '#f99516', bronze, '#5c1f29')
    }
    disk(keeper(p - w * 0.36, -0.15, 0.142), [0.102, 0, 0], [0, 0, 0.052], white, white, 7)
    disk(keeper(p + w * 0.24, 0.22, 0.142), [0.045, 0, 0], [0, 0, 0.032], foam, ice, 6)
  }
  // Joyful laughing notch mouth with coral-pink tongue.
  tri(keeper(0.245, 0.36, 0.123), keeper(0.659, 0.322, 0.123), keeper(0.49, 0.86, 0.123), ink, ink, rust)
  tri(keeper(0.354, 0.598, 0.129), keeper(0.586, 0.529, 0.129), keeper(0.49, 0.86, 0.129), pink, '#ffb65f', red)
}
