// The hover freight tug in the westbound lane of the Tide Way gallery and the two crew members beside it (peopleB).
import {ctx, cos, sin} from '../../../core/scene-context.mjs'
import {tau} from '../../../core/math.mjs'

export function buildTideTugAndCrew(gallery) {
  const {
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
    pink,
    ice,
    sides,
    staff,
    glassBase,
    tri,
    quad,
    box,
    rod,
    disk,
    gDisk,
    shade,
    lathe,
    gem,
    coil,
    cbox,
    paintOn,
  } = gallery
  // ============================================================================
  // 8. HERO COMPACT AUTONOMOUS FREIGHT HOVER-TUG (westbound lane, 100% in-lane!)
  // ============================================================================
  // Gliding west (-x) toward camera cleanly inside its westbound lane (z=10.78..11.70,
  // leaving centerline z=10.5, right passing lane z=9..10.5, yellow border z=11.88,
  // foreground -28 chevron, and -24 chevron 100% clear!).
  {
    const tx = -25.85,
      tz = 11.24
    // Grounded dark shadow + twin glowing electric-aqua hover light puddles (below 0.131 chevron height!).
    shade(tx, 0.1291, tz, 0.72, 0.44, '#0d1229', '#202a4a', 14)
    for (const sx of sides)
      for (const sz of sides) {
        shade(tx + sx * 0.44, 0.1294, tz + sz * 0.27, 0.2, 0.15, foam, aqua, 10)
        gDisk(glassBase, [tx + sx * 0.44, 0.134, tz + sz * 0.27], [0.28, 0, 0], [0, 0, 0.22], white, aqua, 10)
        // Twin stacked glowing aqua hover-skid lift coils suspended cleanly off the asphalt!
        coil(tx + sx * 0.44, 0.185, tz + sz * 0.27, 0.145, 0.115, 0.02, 8, aqua, white)
        coil(tx + sx * 0.44, 0.232, tz + sz * 0.27, 0.13, 0.102, 0.018, 8, ice, foam)
        // Dark-navy magnetic emitter shroud above each coil.
        lathe(tx + sx * 0.44, 0.25, tz + sz * 0.27, [[0, 0.12, ink], [0.04, 0.13, navy], [0.07, 0.09, petrol]], 8, 0.82)
      }
    // Thick rubberized navy lower rub-skirt + chamfered tangerine-orange autonomous tug hull.
    cbox(tx, 0.335, tz, 1.34, 0.11, 0.92, 0.028, navy, ink, '#0e1022', navy)
    cbox(tx, 0.475, tz, 1.28, 0.22, 0.86, 0.038, lemon, amber, bronze, '#ff8c20')
    // Crisp sunflower-gold top rub-rail rim wrapping the cargo deck.
    box(tx, 0.592, tz, 1.22, 0.034, 0.82, lemon, true)
    // Front prow details (facing camera at x = tx - 0.64): paired glowing square headlamps + round Tide badge!
    for (const sz of sides) {
      box(tx - 0.645, 0.465, tz + sz * 0.275, 0.045, 0.135, 0.155, rust)
      box(tx - 0.665, 0.465, tz + sz * 0.275, 0.022, 0.092, 0.112, white, true)
      gDisk(glassBase, [tx - 0.678, 0.465, tz + sz * 0.275], [0, 0.125, 0], [0, 0, 0.135], white, lemon, 8)
      // Rear cherry-red tail lamps (x = tx + 0.645).
      box(tx + 0.645, 0.465, tz + sz * 0.26, 0.04, 0.105, 0.125, ink)
      box(tx + 0.662, 0.465, tz + sz * 0.26, 0.02, 0.072, 0.092, red, true)
    }
    // Round Tide-wave emblem centered on the front prow.
    disk([tx - 0.652, 0.465, tz], [0, 0.108, 0], [0, 0, 0.108], bronze, sun, 14)
    disk([tx - 0.657, 0.465, tz], [0, 0.086, 0], [0, 0, 0.086], navy, petrol, 12)
    tri([tx - 0.662, 0.435, tz - 0.055], [tx - 0.662, 0.515, tz + 0.008], [tx - 0.662, 0.44, tz + 0.06], aqua, white, foam)
    tri([tx - 0.664, 0.42, tz - 0.045], [tx - 0.664, 0.462, tz + 0.018], [tx - 0.664, 0.422, tz + 0.052], teal, ice, aqua)
    // Two squat strapped sea-teal lockboxes perched side-by-side on the cargo deck.
    for (const sz of sides) {
      const cz = tz + sz * 0.215
      cbox(tx + 0.02, 0.815, cz, 0.82, 0.42, 0.38, 0.026, '#3cccd8', '#0f8b9e', '#074f68', '#149cb0')
      // Stepped lid rim & corner guards
      cbox(tx + 0.02, 1.035, cz, 0.86, 0.065, 0.41, 0.018, '#6ef2f8', '#13a0b2', '#0a5d76', '#1bb2c4')
      // Contrasting sunflower-yellow over-center clamp latches (front & sides) + dark cinch strap.
      box(tx - 0.395, 0.88, cz, 0.045, 0.13, 0.085, sun, true)
      box(tx - 0.405, 0.96, cz, 0.052, 0.048, 0.105, lemon, true)
      box(tx + 0.02, 0.82, cz + sz * 0.195, 0.54, 0.035, 0.028, navy)
      for (const sx of [-0.22, 0.22]) box(tx + sx, 0.86, cz + sz * 0.198, 0.065, 0.11, 0.034, sun, true)
      // Top carry handle
      rod([tx - 0.12, 1.085, cz], [tx + 0.16, 1.085, cz], 0.02, navy)
      for (const hx of [-0.12, 0.16]) rod([tx + hx, 1.06, cz], [tx + hx, 1.085, cz], 0.018, sun)
      // Tiny crisp sail stencil decal on the camera-facing front of each teal crate (gold on left, coral-pink on right).
      const sc = sz > 0 ? sun : pink,
        sc2 = sz > 0 ? amber : red
      tri([tx - 0.396, 0.71, cz - 0.075], [tx - 0.396, 0.83, cz - 0.008], [tx - 0.396, 0.71, cz + 0.012], sc, white, sc2)
      tri([tx - 0.396, 0.71, cz + 0.016], [tx - 0.396, 0.81, cz + 0.002], [tx - 0.396, 0.71, cz + 0.072], sc2, lemon, sc)
    }
  }

  // ============================================================================
  // 9. TWO EXPRESSIVE ALIEN CREW MEMBERS (STRICTLY IN peopleB!)
  // ============================================================================
  // Both workers face across the lane, turned slightly toward oncoming traffic.
  // Every figure, tool, wand, tablet, goggle & belt charm lives inside peopleB
  // so the people toggle hides them cleanly!
  ctx.group('peopleB')
  paintOn(staff)
  function worker(x, y, z, loader) {
    const s = loader ? -1 : 1,
      a = loader ? 0.694 : 0.78,
      b = Math.sqrt(1 - a * a)
    const P = (u, h, v) => [x + s * b * u - a * v, y + h, z - a * u - s * b * v]
    const U = (u, h = 0) => [s * b * u, h, -a * u],
      H = h => [0, h, 0]
    const head = loader ? '#d89efc' : '#ff9863',
      light = loader ? '#ffe8ff' : '#ffe888',
      fin = loader ? '#7448d2' : '#eb2f38',
      shadow = loader ? '#8b50a0' : '#cc4060'
    const suit = loader ? '#592e6e' : '#1b5c9e',
      trim = loader ? '#b26ec0' : '#3692cf',
      coat = loader ? sun : '#2486c2',
      lo = loader ? '#391c4a' : '#162d5e'
    const g = (u, h, v, W, R, D, A, B = A, C = B, n = 8) => gem(...P(u, h, v), W, R, D, A, B, C, n)
    const line = (p, q, r, C) => rod(P(...p), P(...q), r, C, true)
    const mark = (u, h, v, w, r, A, B = A, n = 9) => disk(P(u, h, v), U(w), H(r), A, B, n)
    shade(x, y + 0.008, z, 0.54, 0.34, '#18112e', '#614264', 12)
    // Legs, knee cuffs & grounded chunky work boots.
    for (const k of sides) {
      const boot = k * (loader ? 0.145 : 0.208),
        knee = [k * 0.138, 0.338, 0.066]
      line([k * 0.112, 0.634, -0.024], knee, 0.102, suit)
      line(knee, [boot, 0.15, 0], 0.09, lo)
      g(...knee, 0.098, 0.076, 0.102, lo, trim, sun, 7)
      line([boot, 0.134, 0.009], [boot, 0.208, 0.018], 0.096, sun)
      g(boot, 0.088, 0.05, 0.118, 0.084, 0.145, ink, lo, '#7d6b8e', 8)
      g(boot, 0.044, 0.056, 0.126, 0.045, 0.162, ink, '#24223a', '#24223a', 8)
    }
    // Torso, high-vis safety vest / reflective straps, utility belt & buckle.
    g(0.008, 0.542, -0.008, 0.23, 0.172, 0.17, lo, suit, trim, 9)
    g(0.033, 0.774, 0.007, loader ? 0.266 : 0.23, 0.284, 0.195, lo, coat, loader ? lemon : trim, 10)
    for (const k of sides) {
      line([0.028 + k * 0.138, 0.928, 0.138], [0.028 + k * 0.104, 0.664, 0.164], 0.028, lemon)
      if (loader) line([0.028 + k * 0.16, 0.8, 0.15], [0.028 + k * 0.15, 0.68, 0.158], 0.024, white)
    }
    line([0.032, 0.678, 0], [0.035, 0.728, 0.002], 0.218, loader ? white : sun)
    line([0.03, 0.578, 0.004], [0.03, 0.642, 0.006], 0.218, ink)
    mark(0.022, 0.612, 0.226, 0.062, 0.039, lemon, sun, 6)
    g(0.053, 0.98, 0.027, 0.156, 0.096, 0.145, lo, navy, suit, 8)
    // Sculpted swept-back head fins (3 hot-vermilion axolotl blades for coral tech;
    // 2 long folded periwinkle rabbit-petal ears with pale-lilac inner plane for lavender crew!).
    if (loader) {
      for (let i = 0; i < 2; i++) {
        const u = s * (i === 1 ? 0.1 : -0.04),
          h = 1.34 + i * 0.042
        const A = P(u, h, 0.02),
          B = P(-s * 0.54 - 0.03 * i, 1.19 + i * 0.22, -0.28),
          C = P(-s * 0.3, h + 0.145, -0.12),
          D = P(-s * 0.27, h - 0.075, -0.175),
          E = P(-s * 0.32, h + 0.062, 0.035)
        tri(A, C, E, light, head, light)
        tri(A, D, E, fin, shadow, head)
        tri(B, E, C, fin, head, light)
        tri(B, E, D, shadow, fin, head)
        tri(A, C, D, fin, head, fin)
        tri(B, C, D, shadow, fin, fin)
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const u = s * (i === 1 ? 0.1 : -0.042),
          h = 1.32 + i * 0.048
        const A = P(u, h, 0.01),
          B = P(-s * 0.58 - 0.025 * i, 1.16 + i * 0.2, -0.26),
          C = P(-s * 0.31, h + 0.135, -0.115),
          D = P(-s * 0.27, h - 0.068, -0.17),
          E = P(-s * 0.33, h + 0.066, 0.02)
        tri(A, C, E, shadow, light, head)
        tri(A, D, E, fin, shadow, head)
        tri(B, E, C, fin, head, light)
        tri(B, E, D, shadow, fin, head)
        tri(A, C, D, fin, red, fin)
        tri(B, C, D, shadow, red, fin)
      }
    }
    // Expressive faceted head, glossy dark oval eyes with twin catchlights, rosy cheeks & joyful grin.
    const u = 0.049
    g(u, 1.242, 0.059, 0.292, 0.262, 0.29, shadow, head, light, 12)
    for (const k of sides) {
      const e = u + k * 0.128
      g(e, 1.268, 0.302, 0.072, 0.094, 0.06, navy, ink, '#532d72', 9)
      g(e - 0.016, 1.308, 0.358, 0.023, 0.027, 0.022, white, white, white, 6)
      g(e + 0.019, 1.244, 0.356, 0.013, 0.012, 0.013, ice, foam, white, 5)
      mark(u + k * 0.194, 1.176, 0.256, 0.05, 0.02, shadow, pink, 8)
    }
    const mouth = (u1, h) => P(u + u1, 1.14 + h, 0.348 - 0.38 * Math.abs(u1))
    tri(mouth(-0.088, 0.02), mouth(0.086, 0.034), mouth(0.006, -0.064), ink, ink, '#691543')
    tri(mouth(-0.04, -0.012), mouth(0.05, -0.006), mouth(0.006, -0.064), pink, '#ff8a79', pink)
    // Iconic smiling golden cog crew patch on the camera-facing shoulder sleeve.
    const patch = (pu, ph, pv) => {
      for (let i = 0; i < 8; i++) mark(pu + 0.068 * cos((i * tau) / 8), ph + 0.068 * sin((i * tau) / 8), pv, 0.018, 0.018, sun, sun, 5)
      mark(pu, ph, pv + 0.002, 0.066, 0.066, sun, lemon, 10)
      for (const k of sides) mark(pu + k * 0.021, ph + 0.016, pv + 0.006, 0.008, 0.014, ink, ink, 6)
      tri(P(pu - 0.035, ph - 0.009, pv + 0.006), P(pu + 0.035, ph - 0.009, pv + 0.006), P(pu, ph - 0.044, pv + 0.006), ink)
    }
    const arm = (k, elbow, hand) => {
      line([0.03 + k * 0.174, 0.898, 0.03], elbow, 0.096, suit)
      line(elbow, hand, 0.075, trim)
      g(...elbow, 0.094, 0.089, 0.1, lo, suit, trim, 8)
      g(...hand, 0.084, 0.084, 0.082, shadow, head, light, 8)
      if (k === -s) patch(elbow[0], elbow[1] + 0.088, elbow[2] + 0.092)
    }
    if (loader) {
      // Brass-and-amber brow goggles with sparkling turquoise lenses & white glints.
      line([-0.128, 1.448, 0.197], [0.242, 1.448, 0.197], 0.044, bronze)
      for (const k of sides) {
        g(u + k * 0.11, 1.446, 0.208, 0.098, 0.098, 0.096, bronze, sun, lemon, 9)
        g(u + k * 0.11, 1.448, 0.258, 0.078, 0.072, 0.07, navy, petrol, ice, 8)
        mark(u + k * 0.11, 1.468, 0.332, 0.04, 0.014, white, foam, 6)
      }
      // Enthusiastic raised THUMBS-UP arm + cargo-latching hand + matching sail belt charm!
      arm(-1, [-0.258, 0.812, 0.116], [-0.412, 1.068, 0.21])
      line([-0.432, 1.09, 0.205], [-0.454, 1.235, 0.19], 0.038, head)
      g(-0.455, 1.242, 0.189, 0.042, 0.044, 0.042, shadow, head, light, 7)
      arm(1, [0.316, 0.758, 0.115], [0.43, 0.722, 0.242])
      tri(P(-0.146, 0.594, 0.178), P(-0.226, 0.434, 0.186), P(-0.092, 0.452, 0.226), white, pink, red)
    } else {
      // Clipped dark-navy earset with golden ring & curved mic boom.
      g(-0.206, 1.262, -0.028, 0.096, 0.128, 0.096, ink, navy, sun, 8)
      mark(-0.246, 1.27, 0.052, 0.048, 0.068, sun, lemon, 8)
      line([-0.264, 1.212, 0.005], [-0.164, 1.116, 0.256], 0.013, navy)
      g(-0.162, 1.114, 0.256, 0.034, 0.022, 0.028, ink, navy, sun, 6)
      // Raised glowing emerald-green dispatch baton + handheld turquoise-screen reader tablet.
      arm(1, [0.326, 0.892, 0.122], [0.458, 1.052, 0.278])
      line([0.434, 0.974, 0.278], [0.5, 1.196, 0.278], 0.037, ink)
      line([0.494, 1.164, 0.278], [0.586, 1.495, 0.278], 0.046, '#28ff8c')
      line([0.488, 1.178, 0.322], [0.58, 1.48, 0.322], 0.014, white)
      g(0.586, 1.5, 0.278, 0.046, 0.046, 0.046, '#28ff8c', white, foam, 6)
      arm(-1, [-0.206, 0.704, 0.118], [-0.096, 0.73, 0.294])
      const panel = (w, h, v, A, B) =>
        quad(P(-w, 0.782 - h, v - 0.042), P(w, 0.782 - h, v - 0.042), P(w, 0.782 + h, v + 0.042), P(-w, 0.782 + h, v + 0.042), A, A, B, B)
      panel(0.114, 0.136, 0.356, ink, navy)
      panel(0.092, 0.096, 0.364, teal, foam)
      // Tiny glowing amber status dot on the tablet corner.
      mark(0.072, 0.682, 0.368, 0.014, 0.014, lemon, sun, 6)
    }
  }
  worker(-27.96, 0.244, 13.23, false)
  worker(-27.25, 0.033, 8.421, true)
}
