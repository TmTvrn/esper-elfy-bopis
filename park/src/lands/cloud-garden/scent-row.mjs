// The other displays of the Opal Atelier: Static Bloom ear cuffs, the blinkcase bag, the scent row (Chrome Fang, Bad Apple,
// Odd Orchid, Velvet Chainsaw, Velvet Comet) and the Bohemian Blends plate and Basement UFO jacket over the knit-rail island.
import {cos, sin} from '../../core/scene-context.mjs'
import basementLockup from '../../../assets/logos/basement-ufo-lockup.jpg?inline'
import blinkInsert from '../../../assets/logos/blinkcase-insert.jpg?inline'
import badAppleArch from '../../../assets/logos/prevf4-badapple-arch.png?inline'
import {PI} from '../../core/math.mjs'
import {
  chromeFang,
  comet,
  chainsaw,
  bohemian,
  basementUfo,
  popWord,
  joyWord,
  bohemianSpiral,
  staticLogo,
  nameWord,
  rng,
} from '../../style/product-lettering.mjs'
import {
  frame,
  ped,
  standoff,
  riser,
  FY,
  SOUTH,
  NORTH,
  SILVER,
  STEEL,
  GOLD,
  GOLD2,
  PLUM_BACK,
  PLUM_DEEP,
} from '../../props/product-display.mjs'

export function buildScentRow() {
  // ---- #39 / #244-245 / #358 Static Bloom ear cuffs. Products #358 is the A+ preferred version, grouped with Products #244-245 and Studio #39
  //      (all one display). Preserved: the STATIC / Bloom logo with the comet (a hot coral bead with three lime trails; no flower glyph anywhere),
  //      the hot red, white chrome, chartreuse and deep ink velvet colours, and the display: two deep purple-blue flocked ear fins on a low oval plinth,
  //      a matching pair of open spring cuffs on them, each with a smoke-violet teardrop canopy, three lime fibre-optic fins streaming to a coral bead,
  //      a silver thumbwheel and a red bolt on the strap. The old four-petal dial and navy horns are retired. Earbuds (#358 note) go to an electronics seat.
  //      Pedestal 2.2 x 1.1 m at (36.5, 25.5), facing north to the main aisle.
  {
    const f = frame(36.5, FY, 25.5, NORTH)
    ped(f, 2.2, 1.1, '#14264d', '#ff2a4a', 'Static Bloom')
    const PT = 0.56,
      VEL = '#2a2a78',
      VEL2 = '#35358f',
      CHR = '#dfe4ea'
    f.part('post', 0, PT + 0.012, 0, 0.99, 0.024, 0.47, CHR) // brushed-chrome base bezel on slab
    f.part('post', 0, PT + 0.09, 0, 0.96, 0.18, 0.44, '#1f1f66') // low oval flocked plinth
    f.part('post', 0, PT + 0.178, 0, 0.93, 0.012, 0.42, STEEL) // subtle metallic lip rim
    f.part('post', 0, PT + 0.185, 0, 0.9, 0.012, 0.4, VEL)
    f.part('post', 0, PT + 0.19, 0.04, 0.2, 0.01, 0.11, '#ff3a2a', 0, 0, true) // the red and lime caustic kiss on the velvet
    f.part('post', -0.55, PT + 0.19, 0.1, 0.18, 0.01, 0.08, '#c8ff2a', 0, 0, true)
    f.part('post', 0.55, PT + 0.19, 0.1, 0.18, 0.01, 0.08, '#c8ff2a', 0, 0, true)
    // two flared ear fins, flocked deep purple-blue, mirror images, tips curling outward, seated in chrome collars
    for (const s of [-1, 1]) {
      f.part('post', s * 0.45, PT + 0.196, -0.14, 0.18, 0.024, 0.14, STEEL)
      f.part('spire', s * 0.5, PT + 0.19 + 0.4, -0.14, 0.36, 0.8, 0.13, VEL, s * 0.3)
      f.part('spire', s * 0.7, PT + 0.19 + 0.72, -0.14, 0.18, 0.4, 0.11, VEL2, s * 0.85)
    }
    // the cuffs: mounted on tapered chrome risers + dark-ink velvet contrast bezels + 12 mm physical standoffs
    for (const s of [-1, 1]) {
      const cu = s * 0.5,
        ch = PT + 0.38,
        cv = 0.26
      riser(f, cu, PT + 0.185, ch - 0.11, cv - 0.096, 0.018, CHR, STEEL) // tapered chrome riser stanchion from plinth
      f.part('seed', cu, ch, cv - 0.098, 0.35, 0.21, 0.01, CHR) // chrome outer bevel backing
      f.part('seed', cu, ch, cv - 0.09, 0.33, 0.195, 0.012, '#0e1033') // deep-ink velvet contrast bezel
      standoff(f, cu, ch, cv - 0.082, 0.012, 0.016, CHR) // 12 mm physical shadow standoff to cuff rim
      f.part('seed', cu, ch, cv, 0.3, 0.17, 0.07, CHR) // chrome rim
      f.part('seed', cu, ch, cv + 0.025, 0.26, 0.135, 0.056, '#4b2f84') // smoke-violet crystal canopy
      for (let k = -1; k <= 1; k++) {
        standoff(f, cu + s * 0.08, ch + k * 0.03, cv + 0.078, 0.008, 0.006, STEEL) // 8 mm micro-standoffs lifting lime fins clear of canopy
        f.part('box', cu - s * 0.02, ch + k * 0.045, cv + 0.092, 0.27, 0.016, 0.012, '#c8ff2a', -s * k * 0.2, 0, true) // three lime fins, fanned proud
      }
      f.part('seed', cu - s * 0.2, ch - 0.01, cv + 0.096, 0.05, 0.05, 0.04, '#ff5a3a', 0, 0, true) // coral bead at the narrow tip
      f.part('post', cu + s * 0.1, ch + 0.16, cv, 0.045, 0.05, 0.045, '#c9ced6') // fluted silver thumbwheel
      f.part('box', cu + s * 0.4, ch, cv - 0.015, 0.3, 0.075, 0.03, CHR) // spring strap
      standoff(f, cu + s * 0.38, ch + 0.035, cv, 0.006, 0.007, STEEL) // 6 mm bolt standoff proud of strap
      f.part('tri', cu + s * 0.38, ch, cv + 0.012, 0.07, 0.11, 0.016, '#ff2a2a', -s * 0.4, 0, true) // red enamel bolt
      f.part('band', cu + s * 0.6, ch - 0.03, cv - 0.04, 0.13, 0.13, 0.7, CHR) // open padded clip
    }
    // logo badge on twin tapered chrome risers at the back: dark-navy rear housing + 10 mm corner standoffs for STATIC/Bloom plate
    for (const s of [-1, 1]) riser(f, s * 0.55, PT + 0.18, 1.68, -0.45, 0.022, STEEL, CHR)
    f.box(0, 2.2, -0.474, 2.06, 1.12, 0.016, '#141c38') // clean dark-navy matte rear housing (zero red spill south)
    f.box(0, 2.2, -0.45, 2.04, 1.1, 0.04, '#ff2a5a', 0, true)
    for (const u of [-0.94, 0.94]) for (const h of [1.74, 2.66]) standoff(f, u, h, -0.43, 0.01, 0.014, CHR)
    f.plate('staticlogo', 900, 470, staticLogo, 0, 2.2, -0.42, 1.96, 1.02)
  }

  // ---- #40 blinkcase (salvage-element: the soft bag and the charms only; no wordmark). Holographic puffy bag and oval acrylic charms.
  {
    const f = frame(32.4, FY, 31.3, SOUTH)
    ped(f, 2.2, 1.1, '#1c1250', '#b78cff', 'blinkcase')
    f.box(0, 1.6, -0.45, 2.2, 2.3, 0.06, '#2a1a7a') // indigo backdrop
    // N05c: slim metallic bezel + 6 mm corner standoffs behind the N41 ink insert (unoccluded)
    f.box(-0.1, 1.75, -0.419, 1.32, 1.955, 0.006, SILVER)
    for (const u of [-0.72, 0.52]) for (const h of [0.82, 2.68]) standoff(f, u, h, -0.421, 0.006, 0.009)
    f.img(blinkInsert, 832 / 1248, -0.1, 1.75, -0.415, 1.27) // N41 ink insert (wordmark top, quiet violet centre for the modelled bag and charms, lime drip low right)
    for (let i = 0; i < 5; i++) {
      const u = -0.8 + i * 0.4
      f.box(u, 0.62, -0.419, 0.385, 0.108, 0.004, SILVER) // metallic outer trim
      f.box(u, 0.62, -0.415, 0.37, 0.095, 0.008, '#130b34') // dark-indigo velvet bezel
      standoff(f, u, 0.62, -0.411, 0.01, 0.011) // 10 mm standoff
      f.box(u, 0.62, -0.389, 0.34, 0.07, 0.024, ['#ff7ad0', '#ffd24a', '#6ae0ff', '#b78cff', '#8dffb0'][i], 0, true)
    }
    // bag: seated cleanly on a stepped velvet & silver oval display riser cushion (no slab clipping)
    f.part('post', -0.28, 0.568, -0.05, 0.56, 0.016, 0.28, SILVER)
    f.part('post', -0.28, 0.586, -0.05, 0.52, 0.022, 0.25, '#170d3e')
    f.ball(-0.28, 1.04, -0.05, 0.66, 0.44, 0.34, '#b79af2', false, 'round')
    const rnd = rng(40),
      pastel = ['#dccbff', '#f7bde8', '#bfe3ff', '#ffd9f6', '#cfc0ff']
    for (let k = 0; k < 17; k++) {
      const a = rnd() * 6.28,
        r = Math.sqrt(rnd()) * 0.82,
        u = -0.28 + cos(a) * r * 0.52,
        h = 1.04 + sin(a) * r * 0.32
      f.ball(u, h, 0.27 - r * r * 0.07, 0.09 + rnd() * 0.07, 0.09 + rnd() * 0.06, 0.04, pastel[k % 5])
    }
    for (let k = -8; k <= 8; k++) {
      const u = -0.28 + k * 0.07,
        h = 1.28 + 0.07 * (1 - (k / 8) ** 2)
      f.box(u, h, 0.24, 0.045, 0.03, 0.05, k % 2 ? '#d2d9df' : '#8a95a1', 0, false)
    }
    f.box(-0.28, 1.3, 0.18, 1.1, 0.025, 0.04, '#6a46b8') // zip opening
    f.box(0.42, 1.23, 0.27, 0.07, 0.16, 0.05, '#e6ebf5') // slider
    f.ring(0.42, 1.12, 0.27, 0.05, 3, '#d2d9df')
    // hero charm: planet and stars in a clear oval, hung from a tapered riser stanchion + forward cantilever arm
    f.col(0.96, 0.56, -0.1, 0.09, 0.016, SILVER)
    f.col(0.96, 0.576, -0.1, 0.075, 0.014, '#170d3e')
    riser(f, 0.96, 0.59, 2.7, -0.1, 0.02, SILVER, STEEL)
    f.box(0.84, 2.7, -0.1, 0.26, 0.03, 0.03, '#d2d9df')
    f.box(0.72, 2.7, -0.02, 0.028, 0.028, 0.18, '#d2d9df') // forward cantilever arm connecting to zipper pull
    f.ball(0.72, 2.7, 0.07, 0.022, 0.022, 0.022, SILVER)
    f.ball(0.72, 1.95, -0.018, 0.385, 0.585, 0.032, SILVER) // brushed-silver outer contrast bezel
    f.ball(0.72, 1.95, 0.005, 0.37, 0.57, 0.045, '#f6b8ee')
    standoff(f, 0.72, 1.95, 0.022, 0.01, 0.018) // 10 mm internal shadow standoff
    f.ball(0.72, 1.95, 0.052, 0.34, 0.54, 0.065, '#eadcff')
    f.ring(0.72, 2.56, 0.06, 0.05, 3, '#d2d9df')
    f.col(0.72, 2.56, 0.06, 0.008, 0.14, '#d2d9df')
    f.ball(0.72, 2.09, 0.112, 0.16, 0.16, 0.075, '#f08cd6')
    f.ring(0.72, 2.09, 0.13, 0.27, 2, '#e6ebf5', false, 1.1, 0.3)
    for (let k = 0; k < 18; k++) {
      const a = rnd() * 6.28,
        r = Math.sqrt(rnd())
      f.part(
        'tri',
        0.72 + cos(a) * r * 0.2,
        1.55 + Math.abs(sin(a)) * r * 0.12,
        0.11,
        0.085,
        0.085,
        0.03,
        ['#ff7ad0', '#6ae0ff', '#ffd24a', '#b78cff', '#8dffb0'][k % 5],
        rnd() * 3,
      )
    } // N36: stars pile in the lower arc
    f.box(0.72, 2.72, 0.06, 0.07, 0.1, 0.04, '#8a5cd8') // N36 violet zipper pull
    f.ball(0.72, 2.64, 0.07, 0.035, 0.11, 0.025, '#c4cad4')
    f.ring(0.72, 2.6, 0.07, 0.03, 2, '#c4cad4', false, 0, 0) // N36 lobster clip
    // three small round charms on a wall-bracketed rail, each with a dark-indigo velvet bezel + silver rim + 10 mm standoff
    f.rod(-0.28, 2.16, -0.2, 0.012, 1.0, '#d2d9df') // N41: rail lowered 0.14 m so it clears the wordmark band
    for (const u of [-0.76, 0.2]) {
      f.disc(u, 2.16, -0.31, 0.011, 0.22, SILVER) // horizontal wall-mount standoff arms
      f.disc(u, 2.16, -0.415, 0.026, 0.008, SILVER)
      f.ball(u, 2.16, -0.2, 0.018, 0.018, 0.018, SILVER)
    }
    ;[[-0.6, '#6ae0ff'], [-0.28, '#ff7ad0'], [0.04, '#ffd24a']].forEach(([u, c]) => {
      f.ring(u, 2.16, -0.2, 0.024, 2.4, SILVER)
      f.col(u, 1.93, -0.2, 0.008, 0.23, '#d2d9df')
      f.ring(u, 1.93, -0.2, 0.022, 2.2, SILVER)
      f.disc(u, 1.82, -0.228, 0.128, 0.006, SILVER) // metallic contrast bezel
      f.disc(u, 1.82, -0.221, 0.12, 0.008, '#130b34') // dark velvet contrast disc
      standoff(f, u, 1.82, -0.217, 0.01, 0.012) // 10 mm physical shadow gap
      f.ball(u, 1.82, -0.187, 0.1, 0.1, 0.022, c)
      f.ball(u, 1.82, -0.164, 0.06, 0.06, 0.024, '#f0e6ff')
    })
    // #204-206: a small gel-phone platform after the style of #206. A round iridescent stage on the plinth with three puffy gel-covered
    // phones (pink heart, lavender bubbles, lime star), a rainbow "pop" bubble on the backdrop, a tall "joy" at the left edge and the lime gel
    // puddle at the lower right. The oval planet charm above stays #204 / Studio #40; #205 (the logo) stays reference.
    f.part('post', 0.5, 0.63, 0.26, 0.4, 0.1, 0.4, '#c6b2ff')
    f.part('post', 0.5, 0.69, 0.26, 0.37, 0.03, 0.37, '#e8f0ff')
    f.ring(0.5, 0.68, 0.26, 0.37, 3, '#9ee8ff', true, PI / 2, 0)
    f.ring(0.5, 0.72, 0.26, 0.37, 3, '#ffb3ec', false, PI / 2, 0)
    ;[
      [0.34, '#ff9ac4', 0.2, '#ff5f9e'],
      [0.5, '#b9a0ff', 0.0, '#9a7af0'],
      [0.66, '#c8ff6a', -0.2, '#8fd62a'],
    ].forEach(([u, c, lean, k]) => {
      riser(f, u, 0.705, 0.82, 0.185, 0.01, SILVER, '#9a7af0') // tapered chrome easel riser to stage top
      f.box(u, 0.735, 0.215, 0.105, 0.012, 0.04, SILVER, lean) // chrome easel cradle lip
      f.box(u, 0.88, 0.192, 0.112, 0.312, 0.01, SILVER, lean) // slim metallic contrast bezel
      standoff(f, u, 0.88, 0.197, 0.008, 0.01) // 8 mm physical standoff
      f.box(u, 0.88, 0.222, 0.1, 0.3, 0.034, '#2a1a5a', lean) // the phone
      f.ball(u, 0.88, 0.255, 0.062, 0.17, 0.03, c, false, 'round', lean) // puffy gel cover
      f.ball(u - 0.02, 0.96, 0.275, 0.02, 0.02, 0.015, k)
      f.ball(u, 0.85, 0.275, 0.03, 0.03, 0.015, '#ffffff', true, 'seed') // heart / bubble / star glint
    })
    f.ball(0.9, 0.578, 0.38, 0.12, 0.02, 0.09, '#9be82a', false, 'seed') // green gel puddle grounded on counter
    f.ball(0.86, 0.594, 0.4, 0.04, 0.03, 0.03, '#c8ff6a')
    // "pop" mounted on 14 mm silver standoffs + slim bar (keeps N41 lime drip completely unoccluded); "joy" on velvet bezel + 10 mm standoffs
    for (const u of [0.16, 0.84]) standoff(f, u, 1.2, -0.415, 0.014, 0.011)
    f.box(0.5, 1.2, -0.396, 0.7, 0.014, 0.008, SILVER)
    f.plate('pop', 360, 160, popWord, 0.5, 1.2, -0.382, 0.8, 0.34)
    f.box(-1.02, 1.5, -0.413, 0.33, 0.83, 0.008, SILVER)
    f.box(-1.02, 1.5, -0.408, 0.31, 0.81, 0.008, '#130b34')
    for (const h of [1.18, 1.82]) standoff(f, -1.02, h, -0.404, 0.01, 0.01)
    f.plate('joy', 160, 420, joyWord, -1.02, 1.5, -0.392, 0.3, 0.8)
  }

  // ======================================================================================================================
  // SCENT ROW (z 25.5): the atomizer and scent line, with the velvet pouch beside the velvet case
  // ======================================================================================================================

  // ---- #43 Chrome Fang (keep): round chrome flask, three-window cap, blue sprayer, chrome fang lettering.
  {
    const f = frame(27.9, FY, 25.5, SOUTH)
    ped(f, 1.8, 1.2, '#2b1646', '#ff3fa8', 'Chrome Fang')
    f.disc(0, 0.55, 0, 0.42, 0.05, '#d2d9df')
    f.disc(0, 1.14, -0.02, 0.62, 0.26, '#6f78c8') // glass rim
    f.disc(0, 1.14, 0.08, 0.56, 0.2, '#e1e8f4') // chrome face
    f.disc(0, 0.88, -0.2, 0.5, 0.04, '#ff3fa8', true) // pink glow under the glass
    f.plate('chromefang', 700, 330, chromeFang, 0, 1.12, 0.19, 1.06, 0.5)
    f.col(0, 1.72, 0, 0.2, 0.12, '#d2d9df')
    f.col(0, 1.82, 0, 0.32, 0.34, '#d2d9df') // cap collar
    for (let k = 0; k < 2; k++) for (const s of [-1, 1]) f.box(s * 0.34, 1.99, 0, 0.05, 0.3, 0.2, k ? '#8a95a1' : '#aab4c2') // fluted side bands
    for (const [u, c, l] of [[-0.16, '#0b0b2a', false], [0, '#2438ff', true], [0.16, '#0b0b2a', false]])
      f.part('tri', u, 1.88, 0.33, 0.14, 0.16, 0.03, c, 0, 0, l)
    f.col(0, 2.16, 0, 0.19, 0.24, '#2a3de0')
    f.ball(0, 2.3, 0.17, 0.035, 0.035, 0.03, '#0b0b12')
  }

  // ---- #44 / #198-200 Bad Apple (no longer a perfume). Steven asked for a product other than perfume, so the line is now
  //      dark-pop accessories: a bitten "gloombulb" hero fruit, pendant necklaces, hair clips and striped arm warmers. The fruit is an invented
  //      three-lobed gloombulb in purple (lower lobes) and green (upper lobes) with the bite, the plaster and a lime drip kept from #198;
  //      the alien girl in the arch is a PLACEHOLDER panel until the GPT Image face rework (#198) arrives. #199 and #200 stay reference.
  //      Corner of the frontage, centre (36.5, 24.2), 2.0 x 1.0 m, facing south.
  {
    const f = frame(36.5, FY, 24.2, SOUTH)
    ped(f, 2.0, 1.0, '#1c1226', '#c8ff2a', 'Bad Apple')
    // N05c opt-in boundary screen along north back edge (z 24.65): dark-plum matte + brass exterior shields bright jewelry court & Static Bloom seam
    f.box(0, 1.52, -0.45, 1.96, 1.92, 0.036, PLUM_BACK)
    f.box(0, 1.52, -0.43, 1.88, 1.84, 0.008, PLUM_DEEP)
    f.box(0, 1.52, -0.471, 1.76, 1.72, 0.008, '#1b0e26')
    for (const h of [0.64, 2.4]) f.box(0, h, -0.473, 1.82, 0.016, 0.008, GOLD2)
    for (const u of [-0.9, 0.9]) f.box(u, 1.52, -0.473, 0.016, 1.78, 0.008, GOLD2)
    const PU = '#8a2fd0',
      PU2 = '#6e22b0',
      GR = '#8ad82a',
      GR2 = '#6cb81e',
      FU = -0.55,
      FH = 1.06
    f.ball(FU, FH - 0.1, 0, 0.3, 0.26, 0.26, PU)
    f.ball(FU - 0.2, FH - 0.12, 0.02, 0.22, 0.24, 0.22, PU2)
    f.ball(FU + 0.2, FH - 0.12, 0.02, 0.22, 0.24, 0.22, PU2) // lower lobes, purple
    f.ball(FU, FH + 0.16, 0, 0.28, 0.2, 0.24, GR)
    f.ball(FU - 0.17, FH + 0.14, 0.02, 0.2, 0.19, 0.2, GR2)
    f.ball(FU + 0.17, FH + 0.14, 0.02, 0.2, 0.19, 0.2, GR2) // upper lobes, green
    f.ball(FU - 0.1, FH + 0.22, 0.2, 0.07, 0.09, 0.03, '#e9ffb0') // gloss
    f.ball(FU + 0.3, FH + 0.02, 0.1, 0.12, 0.17, 0.13, '#25102f') // the bite: a dark scalloped cavity
    for (const [du, dh] of [[0.2, 0.19], [0.3, 0.2], [0.4, 0.14], [0.43, 0.04], [0.41, -0.07], [0.33, -0.14]])
      f.ball(FU + du, FH + dh - 0.02, 0.14, 0.04, 0.04, 0.04, '#f3e9d2') // tooth marks
    f.box(FU - 0.18, FH - 0.12, 0.24, 0.16, 0.05, 0.02, '#f2c49a', 0.6)
    f.box(FU - 0.18, FH - 0.12, 0.245, 0.16, 0.05, 0.02, '#f2c49a', -0.6) // plaster
    f.ball(FU + 0.38, FH - 0.26, 0.1, 0.03, 0.07, 0.03, '#b6ff3a', true) // lime drip
    f.col(FU, FH + 0.32, 0, 0.014, 0.2, '#d9a63a')
    f.ball(FU + 0.14, FH + 0.54, 0, 0.14, 0.04, 0.08, '#9be82a', false, 'seed', 0.5) // stem and leaf
    f.ring(FU, FH + 0.04, 0.04, 0.46, 2.2, '#c8ff2a', true, 1.24, 0.22) // lime orbit contained strictly within alcove & clear of north screen
    f.box(FU, 0.72, 0.292, 0.62, 0.31, 0.008, PLUM_DEEP)
    f.box(FU, 0.57, 0.294, 0.62, 0.01, 0.01, GOLD2) // opaque backing behind double-sided name plate
    f.plate('badapple', 420, 230, nameWord('Bad Apple', '#ffffff'), FU, 0.72, 0.3, 0.6, 0.3)
    // arch panel: PLACEHOLDER for the alien girl (a crystal-shard head and two glowing slit eyes), cream frame, dark glass
    const AU = 0.12
    f.box(AU, 1.3, -0.1, 0.76, 1.5, 0.05, '#f3e9d2')
    f.part('half', AU, 2.05, -0.1, 0.76, 0.4, 0.05, '#f3e9d2')
    f.box(AU, 1.3, -0.07, 0.66, 1.48, 0.03, '#1a1020')
    f.part('half', AU, 2.04, -0.07, 0.66, 0.34, 0.03, '#1a1020')
    f.imgA(badAppleArch, 186 / 512, AU, 1.47, -0.04, 0.66)
    // pendant stand: three bitten-fruit pendants on chains
    f.col(0.84, 0.5, -0.05, 0.016, 1.5, '#d9a63a')
    f.box(0.8, 1.98, -0.05, 0.36, 0.03, 0.03, '#d9a63a')
    for (const [u, L] of [[0.68, 0.62], [0.8, 0.8], [0.92, 0.62]]) {
      f.box(u, 1.98 - L / 2, -0.05, 0.006, L, 0.006, '#d2d9df')
      f.ball(u, 1.98 - L - 0.04, -0.05, 0.045, 0.05, 0.03, PU)
      f.ball(u, 1.98 - L + 0.01, -0.05, 0.035, 0.025, 0.025, GR)
    }
    // on the plinth: hair clips grounded on a velvet display tray + striped arm warmers
    f.box(0.34, 0.565, 0.32, 0.46, 0.01, 0.16, GOLD2)
    f.box(0.34, 0.575, 0.32, 0.44, 0.014, 0.14, PLUM_DEEP)
    for (const [u, c] of [[0.2, '#c8ff2a'], [0.34, '#8a2fd0'], [0.48, '#ff3fa8']]) {
      f.col(u, 0.582, 0.32, 0.01, 0.012, STEEL)
      f.box(u, 0.604, 0.32, 0.11, 0.022, 0.04, '#d2d9df', 0.3)
      f.ball(u, 0.622, 0.34, 0.03, 0.03, 0.02, c, true)
    }
    for (let k = 0; k < 6; k++) f.rod(0.56 + k * 0.045, 0.6, 0.3, 0.04, 0.045, k % 2 ? '#16101e' : '#b85a8a')
    for (let k = 0; k < 6; k++) f.rod(0.56 + k * 0.045, 0.6, 0.18, 0.04, 0.045, k % 2 ? '#16101e' : '#b85a8a')
  }

  // ---- #123 Odd Orchid (keep the two characters; #124 logo and #125 scene stay reference only; name and logo are pending a GPT Image rethink).
  //      Two original alien friends in knits on one plinth between Bad Apple and Velvet Chainsaw: a tall teal one in a pink and lime stripe
  //      jumper with long braids and looped antennae, and a lilac one in a blue collared jumper with a heart cut-out and a faceted bubble helm.
  {
    const f = frame(30.0, FY, 25.5, SOUTH)
    ped(f, 1.8, 1.2, '#5a2a5e', '#ffd21a', 'Knitwear duo')
    const H = 0.56
    // teal friend
    {
      const u = -0.42,
        skin = '#7cc8b3'
      for (const s of [-1, 1]) {
        f.col(u + s * 0.09, H, 0, 0.05, 0.56, '#3a3a52')
        f.box(u + s * 0.09, H + 0.03, 0.05, 0.1, 0.06, 0.16, '#2a2a3c')
      }
      f.box(u, H + 0.8, 0, 0.5, 0.52, 0.26, '#f2a6b8')
      for (let k = 0; k < 4; k++) f.box(u, H + 0.62 + k * 0.17, 0.002, 0.5, 0.085, 0.265, '#a6cf6a')
      for (const s of [-1, 1]) {
        f.box(u + s * 0.31, H + 0.78, 0, 0.12, 0.48, 0.14, s > 0 ? '#f2a6b8' : '#a6cf6a', s * 0.08)
        f.ball(u + s * 0.34, H + 0.52, 0.02, 0.06, 0.07, 0.06, skin)
      }
      f.col(u, H + 1.04, 0, 0.06, 0.2, '#5fb9a6')
      f.ball(u, H + 1.38, 0, 0.18, 0.23, 0.17, skin) // head
      for (const s of [-1, 1]) {
        f.ball(u + s * 0.075, H + 1.38, 0.15, 0.04, 0.055, 0.02, '#16303a')
        f.ball(u + s * 0.07, H + 1.4, 0.17, 0.012, 0.012, 0.01, '#ffffff')
      }
      f.box(u, H + 1.27, 0.16, 0.06, 0.012, 0.01, '#d98a96')
      for (const s of [-1, 1]) {
        f.ring(u + s * 0.12, H + 1.7, 0, 0.1, 2, '#bfeee0', true) // looped antenna
        f.part('tri', u + s * 0.12, H + 1.52, 0.0, 0.045, 0.075, 0.02, '#dff1ff', PI, 0, true)
        f.col(u + s * 0.2, H + 0.35, -0.02, 0.012, 1.1, '#b7c87a')
        f.ball(u + s * 0.2, H + 0.32, -0.02, 0.03, 0.05, 0.03, '#b7c87a') // braid and tassel
      }
    }
    // lilac friend
    {
      const u = 0.45,
        skin = '#d8b6e6'
      for (const s of [-1, 1]) {
        f.col(u + s * 0.09, H, 0, 0.05, 0.56, '#e7e0f2')
        f.box(u + s * 0.09, H + 0.03, 0.05, 0.1, 0.06, 0.16, '#cfc6e0')
      }
      f.box(u, H + 0.8, 0, 0.5, 0.52, 0.26, '#2c4fb8')
      f.part('tri', u, H + 1.03, 0.14, 0.34, 0.16, 0.03, '#3f66d4', PI) // collar
      f.ball(u - 0.045, H + 0.74, 0.135, 0.05, 0.05, 0.02, '#f3e2b0')
      f.ball(u + 0.045, H + 0.74, 0.135, 0.05, 0.05, 0.02, '#f3e2b0')
      f.part('tri', u, H + 0.66, 0.135, 0.13, 0.09, 0.02, '#f3e2b0', PI) // heart cut-out
      for (let k = 0; k < 5; k++)
        for (const s of [-1, 1]) f.box(u + s * (0.12 + k * 0.025), H + 0.98 - k * 0.05, 0.14, 0.012, 0.06, 0.01, '#e6ebf5') // bead fringe
      for (const s of [-1, 1]) {
        f.box(u + s * 0.31, H + 0.78, 0, 0.12, 0.48, 0.14, '#2c4fb8', s * 0.08)
        f.ball(u + s * 0.34, H + 0.52, 0.02, 0.06, 0.07, 0.06, skin)
      }
      f.col(u, H + 1.04, 0, 0.06, 0.2, skin)
      f.ball(u, H + 1.38, 0, 0.17, 0.22, 0.16, skin)
      for (const s of [-1, 1]) {
        f.ball(u + s * 0.07, H + 1.38, 0.14, 0.04, 0.055, 0.02, '#2a2440')
        f.ball(u + s * 0.065, H + 1.4, 0.16, 0.012, 0.012, 0.01, '#ffffff')
      }
      f.box(u, H + 1.27, 0.15, 0.06, 0.012, 0.01, '#d98a96')
      for (let k = 0; k < 12; k++) {
        const a = (k * PI) / 6
        f.ball(u + cos(a) * 0.3, H + 1.38 + sin(a) * 0.3, 0.02, 0.09, 0.09, 0.08, '#c58be0', false, 'stone')
      } // faceted bubble helm
    }
  }

  // ---- #48 Velvet Chainsaw (keep): black velvet case with a fuzzy pink lid and a drawer of three scent minis, heart pull.
  {
    const f = frame(32.2, FY, 25.5, SOUTH)
    ped(f, 2.0, 1.2, '#17101a', '#ff2f8a', 'Velvet Chainsaw')
    f.box(0, 0.65, 0, 1.85, 0.3, 0.9, '#120c14')
    f.box(0, 0.81, 0, 1.68, 0.02, 0.72, '#7a1038') // maroon velvet tray
    f.box(0, 1.6, -0.42, 1.85, 1.6, 0.12, '#120c14', 0) // lid, standing open
    f.plate('chainsaw', 1100, 620, chainsaw, 0, 1.85, -0.35, 1.75, 0.96) // full Chainsaw interior graphic facing south inside opt-in scent row
    // N05c: quiet dark-plum matte rear lid exterior + subtle brass hinge & inlay trim facing north (z ~ 25.99) toward bright Jewelry Court
    f.box(0, 1.6, -0.484, 1.78, 1.52, 0.012, PLUM_BACK) // dark-plum matte rear lid panel
    f.box(0, 1.6, -0.491, 1.56, 1.3, 0.008, '#1b0e26') // recessed matte inner field
    for (const h of [0.94, 2.26]) f.box(0, h, -0.493, 1.6, 0.014, 0.006, GOLD2) // subtle horizontal brass inlay trim
    for (const u of [-0.79, 0.79]) f.box(u, 1.6, -0.493, 0.014, 1.34, 0.006, GOLD2) // subtle vertical brass inlay trim
    for (const u of [-0.79, 0.79]) for (const h of [0.94, 2.26]) f.disc(u, h, -0.496, 0.012, 0.006, GOLD)
    f.box(0, 0.67, -0.456, 1.78, 0.22, 0.012, PLUM_BACK) // matching dark-plum rear case fascia
    for (const u of [-0.66, 0, 0.66]) {
      // three architectural brass butt hinges along rear seam
      f.rod(u, 0.8, -0.49, 0.014, 0.11, GOLD) // hinge knuckle barrel
      f.box(u, 0.86, -0.488, 0.085, 0.1, 0.012, GOLD2) // upper lid hinge leaf
      f.box(u, 0.73, -0.462, 0.085, 0.12, 0.038, GOLD2) // lower case hinge leaf
    }
    for (let k = -8; k <= 8; k++) f.part('tri', k * 0.108, 0.84, -0.35, 0.07, 0.07, 0.02, '#ff3f99', 0, 0) // pink zigzag trim
    f.rod(0, 1.14, -0.2, 0.018, 1.8, '#d9a63a') // gold rail
    for (const s of [-1, 1]) f.ball(s * 0.9, 1.14, -0.2, 0.05, 0.05, 0.05, '#d9a63a')
    // pink round bottle with a black bow
    f.ball(-0.6, 1.0, 0.05, 0.2, 0.2, 0.15, '#f49abd')
    f.col(-0.6, 1.17, 0.05, 0.05, 0.07, '#d9a63a')
    f.ball(-0.6, 1.3, 0.05, 0.09, 0.09, 0.09, '#f8c0d4', false, 'round')
    f.part('tri', -0.7, 1.2, 0.2, 0.1, 0.08, 0.02, '#111', PI / 2)
    f.part('tri', -0.5, 1.2, 0.2, 0.1, 0.08, 0.02, '#111', -PI / 2)
    f.box(-0.6, 1.2, 0.2, 0.04, 0.04, 0.03, '#111')
    // red faceted bottle with a gold star
    f.box(0, 1.03, 0.05, 0.34, 0.44, 0.2, '#c71236')
    f.ball(0, 1.32, 0.05, 0.14, 0.1, 0.12, '#e0304e', false, 'stone')
    f.col(0, 1.25, 0.05, 0.06, 0.05, '#d9a63a')
    f.part('tri', 0, 1.38, 0.14, 0.06, 0.06, 0.02, '#ffd21a', 0, 0, true)
    // purple swirl bottle with a pink drop
    f.ball(0.6, 1.02, 0.05, 0.18, 0.24, 0.14, '#7b3fd0')
    f.part('spire', 0.6, 1.37, 0.05, 0.09, 0.2, 0.09, '#a070ee')
    f.col(0.6, 1.24, 0.05, 0.05, 0.05, '#d9a63a')
    f.box(0.6, 1.0, 0.2, 0.012, 0.1, 0.012, '#d9a63a', 0.3)
    f.ball(0.6, 0.9, 0.2, 0.04, 0.06, 0.03, '#ff8ab4')
    // gold heart pull on a short chain
    f.ring(0, 0.72, 0.5, 0.05, 3, '#d9a63a')
    f.ball(0, 0.6, 0.6, 0.02, 0.04, 0.02, '#d9a63a')
    f.ball(0, 0.54, 0.6, 0.02, 0.04, 0.02, '#d9a63a')
    f.ball(-0.045, 0.42, 0.62, 0.075, 0.075, 0.04, '#f2b53a')
    f.ball(0.045, 0.42, 0.62, 0.075, 0.075, 0.04, '#f2b53a')
    f.part('tri', 0, 0.28, 0.62, 0.18, 0.14, 0.05, '#f2b53a', PI)
  }

  // ---- #41 Velvet Comet (keep): quilted royal-blue oval pouch, gold zip, pink cord with a rose-glass bead and a comet wing, tag.
  {
    const f = frame(34.4, FY, 25.5, SOUTH)
    ped(f, 1.8, 1.2, '#4a0f33', '#ff5a8a', 'Velvet Comet')
    f.box(0, 1.12, -0.45, 1.8, 1.24, 0.08, '#5b1040') // plum velvet drape (cut from 1.6 to 1.24 m tall so the back of the sign reads from the north aisle)
    f.plate('comet', 900, 360, comet, 0, 2.22, -0.38, 1.7, 0.68, true) // two-faced: the drape is open air behind it, A1's main aisle looks at the back
    f.ball(0, 1.16, 0, 0.66, 0.46, 0.2, '#1c2896', false, 'seed', 0.2)
    for (let i = -3; i <= 3; i++)
      for (let j = -2; j <= 2; j++) {
        const u = i * 0.17 + (j % 2 ? 0.085 : 0),
          h = 1.14 + j * 0.15
        if ((u / 0.6) ** 2 + ((h - 1.16) / 0.42) ** 2 < 0.82) f.box(u, h, 0.2, 0.11, 0.11, 0.025, '#2a38b8', PI / 4)
      }
    for (let k = 0; k < 12; k++) {
      const a = PI * (0.18 + k * 0.065)
      f.box(cos(a) * 0.5 - 0.04, 1.16 + sin(a) * 0.4, 0.2, 0.06, 0.03, 0.04, '#e2b13b', a - PI / 2)
    } // gold zip
    f.box(-0.16, 1.52, 0.22, 0.04, 0.12, 0.04, '#e2b13b')
    f.ring(-0.16, 1.4, 0.22, 0.04, 3, '#e2b13b')
    f.box(-0.1, 1.08, 0.22, 0.74, 0.035, 0.035, '#e85a92', -0.18) // pink cord
    f.box(-0.46, 1.12, 0.2, 0.28, 0.07, 0.03, '#8a1030', -0.18)
    f.part('tri', -0.48, 1.1, 0.22, 0.05, 0.05, 0.02, '#ffd21a', 0, 0, true)
    f.ball(0.2, 1.05, 0.24, 0.1, 0.1, 0.1, '#f4a0b8')
    f.part('tri', 0.4, 1.06, 0.23, 0.2, 0.22, 0.03, '#f0a8c8', -PI / 2 + 0.3)
    f.box(0.78, 0.84, 0.15, 0.2, 0.28, 0.02, '#f2dcb0', -0.12)
    f.box(0.78, 0.84, 0.16, 0.09, 0.012, 0.02, '#e85a92', -0.12, false)
    f.box(0.72, 1.05, 0.15, 0.008, 0.35, 0.008, '#e2b13b', 0.2)
  }

  // ---- #79 Bohemian Blends iridescent serif (salvage-element: the lettering only; the product stays open).
  //      Framed strictly within the opt-in scent bay width (x 30.96..35.04) over the knit-rail island: full iridescent
  //      lettering faces south into the opt-in scent row; north exterior uses quiet dark-plum matte + brass trim (zero Jewelry Court spill).
  {
    const f = frame(33, FY, 29, SOUTH)
    // Raised from 3.7 to 4.25 m (fixpass): from the scent-row frontage the Velvet Chainsaw lid and sign stood in front of it and buried the lettering.
    for (const s of [-1, 1]) {
      riser(f, s * 2.04, 1.6, 4.88, 0, 0.032, GOLD, GOLD2) // tapered brass portal posts aligned to sign edges (west of Jewelry Court)
      f.ball(s * 2.04, 4.91, 0, 0.042, 0.042, 0.042, GOLD)
    }
    for (const h of [3.64, 4.86]) f.box(0, h, 0, 4.14, 0.036, 0.12, GOLD2) // horizontal brass header & sill bars tying sign to posts
    f.box(0, 4.25, 0, 4.0, 1.2, 0.1, '#14061a') // single solid sign housing
    for (const u of [-1.88, 1.88]) for (const h of [3.76, 4.74]) standoff(f, u, h, 0.05, 0.012, 0.014, GOLD)
    f.plate('bohemian', 1200, 380, bohemian, 0, 4.25, 0.064, 3.92, 1.12) // south face: full Bohemian Blends lettering inside scent row
    // north exterior: quiet dark-plum matte panel + slim brushed-brass inlay trim facing bright Jewelry Court
    f.box(0, 4.25, -0.056, 3.88, 1.08, 0.012, PLUM_BACK)
    f.box(0, 4.25, -0.062, 3.68, 0.88, 0.006, '#1b0e26')
    for (const h of [3.81, 4.69]) f.box(0, h, -0.064, 3.72, 0.014, 0.006, GOLD2)
    for (const u of [-1.84, 1.84]) f.box(u, 4.25, -0.064, 0.014, 0.92, 0.006, GOLD2)
  }

  // ---- #207 Bohemian Blends tag: the printed hang tag grouped with the #79 lettering plate. An orange-to-magenta tag with the purple and gold
  //      spiral, brass eyelet and two cords, hung under the plate on its centre line at (33, 29), facing south into the opt-in scent row with a quiet
  //      dark-plum matte & brass north backing toward the bright Jewelry Court. #208 is retired.
  {
    const f = frame(33, FY, 29, SOUTH)
    f.box(0, 2.4, 0, 0.82, 1.12, 0.036, PLUM_BACK) // solid dark-plum matte tag core
    for (const s of [-1, 1]) f.box(s * 0.36, 2.9, 0, 0.12, 0.12, 0.042, '#14061a', s * 0.78) // mitered top corners
    // south face: clean non-overlapping magenta-to-amber bands + 10 mm standoff spiral inside opt-in scent row
    f.box(0, 2.125, 0.022, 0.78, 0.55, 0.008, '#e8307a')
    f.box(0, 2.525, 0.022, 0.78, 0.25, 0.008, '#ff6a1a')
    f.box(0, 2.8, 0.022, 0.78, 0.3, 0.008, '#ff8a1a')
    for (const s of [-1, 1]) f.box(s * 0.36, 2.9, 0.025, 0.12, 0.12, 0.01, '#14061a', s * 0.78)
    standoff(f, 0, 2.34, 0.026, 0.01, 0.014, GOLD)
    f.plate('bohspiral', 360, 360, bohemianSpiral, 0, 2.34, 0.038, 0.56, 0.56)
    f.ring(0, 2.88, 0.032, 0.05, 2, GOLD)
    // north face: quiet dark-plum matte + hairline brass border facing bright Jewelry Court (zero bright orange/magenta spill)
    f.box(0, 2.4, -0.021, 0.74, 1.02, 0.008, '#1b0e26')
    for (const h of [1.89, 2.91]) f.box(0, h, -0.025, 0.76, 0.012, 0.006, GOLD2)
    for (const u of [-0.37, 0.37]) f.box(u, 2.4, -0.025, 0.012, 1.04, 0.006, GOLD2)
    for (const s of [-1, 1]) f.box(s * 0.05, 3.27, 0, 0.012, 0.74, 0.012, GOLD, s * 0.04) // twin brass cords up to #79 bottom header bar
  }

  // ---- #201-203 Basement UFO saucer jacket. Placement-schedule says Dress Circle knit rail (A1/I), so the hero form stands against the
  //      west end of the knit-rail island, facing south, centre (27.95, 29.0), plinth R 0.55 (x 27.4..28.5). It is a sell-through jacket on a form in the
  //      Sip alien's species: slim teal gel body, long neck, a small bulb head with five magenta eyes, a purple metal cropped jacket with a high
  //      lime-lined collar, dotted mesh sleeves, an embroidered saucer patch and the little grey pilot under its dome. Lettering after #203.
  {
    const f = frame(27.95, FY, 29.0, SOUTH)
    const TEAL = '#6fd8cf',
      TEAL2 = '#8ee8df',
      JK = '#4b1fa8',
      JK2 = '#7a3de0',
      LIME = '#c8ff2a'
    f.part('post', 0, 0.11, 0, 0.55, 0.22, 0.55, '#1a0f33')
    f.part('post', 0, 0.23, 0, 0.5, 0.03, 0.5, '#2a1550')
    f.ring(0, 0.05, 0, 0.56, 2, LIME, true, PI / 2, 0)
    f.rod(0, 0.92, -0.34, 0.02, 1.3, '#d2d9df')
    for (const s of [-1, 1]) f.col(s * 0.62, 0.22, -0.34, 0.02, 0.7, '#d2d9df') // chrome rail behind
    f.ball(0, 0.52, 0, 0.24, 0.52, 0.24, TEAL, false, 'flute') // N35: gel body tapers up from a flared base to the hem
    f.ball(0, 0.3, 0, 0.34, 0.08, 0.34, TEAL2)
    f.col(0, 1.45, 0, 0.05, 0.5, TEAL) // long neck
    f.ball(0, 2.08, 0, 0.13, 0.14, 0.13, TEAL2) // bulb head (N35: wider, open spout on top)
    f.col(0, 2.2, 0, 0.03, 0.1, TEAL)
    f.col(0, 2.28, 0, 0.018, 0.03, '#0a0a12')
    for (let k = 0; k < 5; k++) {
      const t = (k - 2) * 0.4
      f.ball(sin(t) * 0.125, 2.12 + 0.012 * Math.abs(k - 2), cos(t) * 0.125, 0.04, 0.04, 0.04, '#e63fb0')
    } // five pink bead eyes in a ring
    f.ball(0, 1.25, 0, 0.31, 0.27, 0.2, JK, false, 'round') // cropped jacket body
    f.ball(-0.04, 1.3, 0.06, 0.24, 0.18, 0.16, JK2, false, 'round') // metallic sheen
    f.part('post', 0, 1.0, 0, 0.28, 0.06, 0.2, '#2a1070') // elastic hem
    for (const s of [-1, 1]) {
      f.box(s * 0.17, 1.58, -0.1, 0.17, 0.3, 0.04, '#3a168a', s * 0.35)
      f.box(s * 0.17, 1.58, -0.07, 0.12, 0.26, 0.02, LIME, s * 0.35)
    } // high collar, lime lining
    f.ball(-0.4, 1.1, 0, 0.1, 0.26, 0.1, JK, false, 'round', 0.3)
    f.ball(-0.47, 0.88, 0.01, 0.11, 0.06, 0.1, LIME) // resting sleeve and lime cuff
    f.ball(-0.43, 0.74, 0.01, 0.05, 0.1, 0.05, TEAL) // teal hand on the rail
    f.ball(0.4, 1.1, 0, 0.1, 0.26, 0.1, JK, false, 'round', -0.3)
    f.ball(0.47, 0.88, 0.01, 0.11, 0.06, 0.1, JK2) // N35: both arms hang, purple cuff on the right
    f.ball(0.43, 0.72, 0.01, 0.05, 0.1, 0.05, TEAL)
    for (const k of [-1, 0, 1]) f.part('spire', 0.43 + k * 0.025, 0.58, 0.01, 0.012, 0.1, 0.012, TEAL, k * 0.2, PI) // long tapered fingers
    for (let k = 0; k < 4; k++) f.ball(0.38 + (k % 2) * 0.03, 1.04 + Math.floor(k / 2) * 0.1, 0.095, 0.01, 0.01, 0.01, '#0a0a12') // right-sleeve mesh dots
    for (let k = 0; k < 8; k++)
      f.ball(-0.4 + (k % 4) * 0.02, 1.04 + Math.floor(k / 4) * 0.1 + (k % 4) * 0.05, 0.095, 0.01, 0.01, 0.01, '#0a0a12') // dotted mesh
    // saucer patch: silver disc with three lime windows, lilac dome with the little grey pilot, and the purple star above
    f.ball(0, 1.2, 0.17, 0.2, 0.05, 0.03, '#aab2bd')
    f.ball(0, 1.19, 0.19, 0.2, 0.03, 0.01, '#d2d9df')
    for (const u of [-0.1, 0, 0.1]) f.ball(u, 1.18, 0.2, 0.035, 0.014, 0.012, LIME, true)
    f.ball(0, 1.22, 0.17, 0.1, 0.1, 0.06, '#c9b8ff', false, 'dome')
    f.ball(0, 1.255, 0.185, 0.026, 0.03, 0.02, '#b8bfcb')
    f.ball(-0.01, 1.26, 0.205, 0.006, 0.008, 0.004, '#0a0a12')
    f.ball(0.01, 1.26, 0.205, 0.006, 0.008, 0.004, '#0a0a12') // little grey pilot
    f.part('tri', 0.0, 1.46, 0.2, 0.1, 0.1, 0.02, '#b05cff', 0, 0, true)
    f.part('tri', 0.0, 1.42, 0.2, 0.1, 0.1, 0.02, '#b05cff', PI, 0, true) // star
    f.col(0.45, 0.22, -0.34, 0.016, 2.62, '#d2d9df') // sign post
    f.plate('basementufo', 560, 300, basementUfo, 0.1, 2.72, -0.28, 1.5, 0.8)
    f.img(basementLockup, 512 / 269, 0.1, 2.72, -0.272, 1.5) // N34 lockup printed over the old plate (neon study, 1.5 x 0.79 m)
  }
}
