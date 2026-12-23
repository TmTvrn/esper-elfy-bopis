// The vignettes around the Bolt Crew workshop: two young alien builders with a glowing pedestal, a test-bot stand, an
// inspection booth with its pilot and a sample rack. All stay clear of the aisle.
import {berry, frame, FLOOR, PI, gold, neonPink, fire, C, ink, sun, mint, steel} from './bolt-crew-kit.mjs'
import {eye, sprue} from './bolt-crew-playsets.mjs'
import {sin, cos} from '../../core/scene-context.mjs'

// Foreground-right alien kids admiring a miniature robot on a glowing crystal-base pedestal,
// plus flanking faceted purple-amethyst crystal rock columns and the right inset test-pilot booth.
export function crew() {
  const rock = ['#491f4c', '#301b3e', '#6b2956', '#391a3f', '#5a295a', '#251732', '#451941']
  const crystal = (F, x, y, z, r, dir = 1) => {
    for (const [dx, dy, dz, s, c] of [
      [0, 2.1, 0, 0.38, '#b830ff'],
      [dir * 0.75, 1.45, 0.32, 0.32, '#e94cff'],
      [-dir * 0.68, 1.32, -0.28, 0.3, '#9c28eb'],
      [dir * 0.36, 1.68, -0.42, 0.28, '#ff66ea'],
    ]) {
      const v = [x + dx * r, y + dy * r, z + dz * r]
      F.beam([x, y, z], v, r * s, c, false, 'gem')
      F.face(
        [
          v,
          [x + r * dx * 0.42 - r * 0.16, y + 0.45 * r, z + r * dz * 0.42 + 0.2 * r],
          [x + r * dx * 0.42 + r * 0.16, y + 0.55 * r, z + r * dz * 0.42 + 0.24 * r],
        ],
        ['#fff6ff', '#b12cf2', '#ff88fd'],
      )
    }
    F.put('glowSeed', x, y + r * 0.95, z, r * 0.88, r * 1.12, r * 0.88, berry)
  }

  // ---- 1. FOREGROUND-RIGHT VIGNETTE: TWO EXCITED ALIEN KIDS + GLOWING CRYSTAL-BASE PEDESTAL + MINI-ROBOT ----
  // Placed cleanly off the wide yellow-dashed aisle (x >= -1.55) and clear of the right rock crag & S5/I (z <= 62.6).
  const V = frame(-0.76, FLOOR, 62.3, -PI / 2 - 0.16, 1)
  const {ball, put, box, beam, cyl, face, shadow} = V

  // Glowing crystal-base display pedestal right in front of the two kids (lx=0.02, lz=0.16)
  const px = 0.02,
    pz = 0.16
  shadow(px, 0.004, pz, 0.26, 0.24, '#1a0f26')
  box(px, 0.04, pz, 0.38, 0.08, 0.36, '#3a2046') // dark plum plinth base
  box(px, 0.085, pz, 0.36, 0.02, 0.34, gold) // lower gold frame trim
  box(px, 0.44, pz, 0.38, 0.06, 0.36, '#4b2858') // beveled top cap
  box(px, 0.474, pz, 0.35, 0.018, 0.33, '#e6d9e8') // light tabletop pad
  box(px, 0.412, pz, 0.39, 0.022, 0.37, gold) // upper gold trim lip
  // Four corner pillars framing the open glowing crystal vitrine base
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      box(px + sx * 0.162, 0.25, pz + sz * 0.152, 0.052, 0.34, 0.052, '#442450')
      box(px + sx * 0.168, 0.25, pz + sz * 0.158, 0.018, 0.32, 0.018, gold)
    }
  // Recessed dark-violet vitrine core packed with glowing faceted purple-amethyst crystals!
  box(px, 0.25, pz, 0.26, 0.31, 0.24, '#221032')
  crystal(V, px - 0.05, 0.1, pz + 0.04, 0.11, 1)
  crystal(V, px + 0.06, 0.1, pz - 0.01, 0.095, -1)
  put('glass', px, 0.25, pz + 0.155, 0.28, 0.29, 0.008, '#f0b8ff')
  put('glass', px - 0.165, 0.25, pz, 0.008, 0.29, 0.26, '#f0b8ff')
  face(
    [[px - 0.14, 0.11, pz + 0.162], [px + 0.14, 0.11, pz + 0.162], [px + 0.14, 0.39, pz + 0.162], [px - 0.14, 0.39, pz + 0.162]],
    [berry, neonPink, '#8a20d8', berry],
    'glow',
  )
  // Miniature articulated orange/ivory Bolt Crew robot standing proudly on the pedestal top!
  const rx = px - 0.02,
    ry = 0.486,
    rz = pz + 0.01
  shadow(rx, ry + 0.002, rz, 0.09, 0.08, '#7c6788')
  eye(V, rx, ry + 0.192, rz, 0.044, fire)
  cyl(rx, ry + 0.232, rz, 0.018, 0.012, 'y', gold)
  box(rx, ry + 0.122, rz, 0.082, 0.072, 0.054, C.ivo)
  box(rx, ry + 0.126, rz + 0.029, 0.052, 0.042, 0.01, fire)
  cyl(rx, ry + 0.126, rz + 0.036, 0.014, 0.008, 'z', gold)
  for (const k of [-1, 1]) {
    // articulated legs & chunky orange boots
    beam([rx + k * 0.024, ry + 0.088, rz], [rx + k * 0.036, ry + 0.03, rz], 0.015, ink)
    box(rx + k * 0.038, ry + 0.02, rz + 0.01, 0.042, 0.034, 0.056, fire)
    box(rx + k * 0.038, ry + 0.008, rz + 0.014, 0.044, 0.012, 0.06, gold)
    // left arm fitted, right shoulder waiting for the orange snap-pauldron Kid 2 is attaching!
    beam([rx + k * 0.048, ry + 0.142, rz], [rx + k * 0.074, ry + 0.096, rz + 0.02], 0.013, ink)
    ball(rx + k * 0.074, ry + 0.096, rz + 0.02, 0.018, 0.018, 0.018, k < 0 ? fire : gold)
    if (k < 0) ball(rx + k * 0.052, ry + 0.146, rz, 0.026, 0.024, 0.026, fire)
  }
  // Loose tiny snap-parts resting on the pedestal beside the mini-robot
  box(px + 0.1, ry + 0.016, pz + 0.09, 0.036, 0.024, 0.028, fire, 0, 0.4, 0)
  cyl(px + 0.12, ry + 0.016, pz + 0.03, 0.02, 0.022, 'y', berry)

  // ---- LEFT ALIEN KID (Turquoise crystal-fin builder in marigold utility smock holding salmon sprue) ----
  const K1 = frame(-1.04, FLOOR, 62.34, -PI / 2 + 0.65, 1)
  K1.shadow(0, 0.005, 0, 0.17, 0.16, ink)
  for (const k of [-1, 1]) {
    // chunky boots & trousers
    K1.box(k * 0.064, 0.052, 0.022, 0.094, 0.086, 0.15, ink)
    K1.box(k * 0.064, 0.074, 0.042, 0.088, 0.056, 0.138, '#a8563c')
    K1.beam([k * 0.062, 0.092, 0], [k * 0.046, 0.218, 0], 0.038, '#523564')
  }
  // marigold utility smock, pockets, leather belt, satchel bag
  K1.put('flute', 0, 0.41, 0, 0.145, 0.34, 0.118, gold, 0, 0, -0.04)
  K1.box(0, 0.275, 0.106, 0.155, 0.092, 0.024, '#f09b18')
  K1.box(0, 0.33, 0.108, 0.215, 0.026, 0.03, '#754035')
  K1.box(0, 0.33, 0.126, 0.056, 0.038, 0.012, sun)
  K1.box(-0.145, 0.295, -0.02, 0.068, 0.135, 0.12, '#c87222', 0, 0, 0.16) // side builder satchel
  K1.box(-0.148, 0.34, -0.02, 0.072, 0.038, 0.124, gold, 0, 0, 0.16)
  K1.cyl(0, 0.59, 0, 0.108, 0.056, 'y', '#6e2c54') // plum collar scarf
  // Expressive turquoise head with swept-back multi-layered crystal fins
  K1.ball(0, 0.74, 0, 0.165, 0.162, 0.142, '#26c6cf')
  for (let i = 0; i < 6; i++) {
    const a = i * 0.48 - 0.95
    const v = [-0.03, -0.04 + i * 0.012, -0.02]
    const tip = [-0.06 - 0.03 * (i % 2), 0.76 + 0.17 * sin(a) + 0.08, -0.19 - 0.14 * cos(a)]
    K1.beam([v[0], 0.74 + v[1], v[2]], tip, 0.082, i % 2 ? '#4de4e8' : '#148ea6', false, 'gem')
  }
  // Large glossy dark eye with bright gold iris ring & crisp catchlight
  for (const k of [-1, 1]) {
    const u = k * 0.074
    K1.cyl(u, 0.745, 0.118, 0.048, 0.034, 'z', gold)
    K1.cyl(u, 0.746, 0.138, 0.038, 0.02, 'z', ink)
    K1.ball(u - 0.012, 0.762, 0.15, 0.012, 0.015, 0.008, '#ffffff', true, 'seed')
    K1.box(u, 0.688, 0.124, 0.026, 0.011, 0.012, '#ff8c86', 0, 0, k * 0.35)
  }
  K1.ball(0, 0.672, 0.132, 0.028, 0.015, 0.018, '#62234c')
  // Articulated arms reaching forward holding up a bright salmon sprue with missing piece!
  for (const k of [-1, 1]) {
    const sh = [k * 0.115, 0.54, 0.03],
      el = [k * 0.105, 0.46, 0.16],
      hd = [k * 0.052, 0.535, 0.275]
    K1.beam(sh, el, 0.042, gold)
    K1.beam(el, hd, 0.032, '#563367')
    K1.ball(...hd, 0.038, 0.038, 0.034, '#26c6cf')
  }
  sprue(K1, 0, 0.62, 0.295, 0.092, '#fa704b')

  // ---- RIGHT ALIEN KID (Shorter lilac petal-crest builder in mint apron fitting shoulder piece onto mini-bot) ----
  const K2 = frame(-0.55, FLOOR, 62.46, -PI / 2 - 0.72, 1)
  K2.shadow(0, 0.005, 0, 0.15, 0.14, ink)
  for (const k of [-1, 1]) {
    K2.box(k * 0.056, 0.044, 0.018, 0.082, 0.072, 0.13, ink)
    K2.box(k * 0.056, 0.062, 0.036, 0.076, 0.048, 0.12, '#a5533a')
    K2.beam([k * 0.054, 0.08, 0], [k * 0.04, 0.182, 0], 0.033, '#5a3b70')
  }
  // violet tunic + cute mint-green craftsman apron with pocket
  K2.put('flute', 0, 0.34, 0, 0.128, 0.275, 0.104, '#7a48b8', 0, 0, 0.05)
  K2.box(0, 0.285, 0.092, 0.144, 0.165, 0.026, '#74e8bc')
  K2.box(0, 0.235, 0.108, 0.112, 0.064, 0.016, '#52c69c')
  K2.cyl(0, 0.49, 0, 0.095, 0.046, 'y', '#227179')
  // Expressive lilac head with bell-petal crest, triangular luminous aqua/mint ears & happy smile
  K2.ball(0, 0.625, 0, 0.152, 0.148, 0.128, '#d788ef')
  K2.put('flute', 0, 0.738, 0, 0.158, 0.128, 0.118, '#ea9eff')
  for (let i = 0; i < 5; i++) {
    const a = i * 0.54 - 1.08
    K2.beam(
      [0, 0.66, -0.02],
      [sin(a) * 0.12, 0.72 + 0.08 * cos(a), -0.15 - 0.05 * cos(a)],
      0.068,
      i % 2 ? '#e89eff' : '#9f55ce',
      false,
      'gem',
    )
  }
  for (const s of [-1, 1]) {
    K2.put('gem', s * 0.152, 0.665, 0.02, 0.052, 0.185, 0.062, '#d788ef', 0, 0, -s * 0.72)
    K2.put('gem', s * 0.156, 0.665, 0.042, 0.03, 0.128, 0.032, mint, 0, 0, -s * 0.72, true)
  }
  // Joyful squinting eyes & wide delighted smile
  for (const k of [-1, 1]) {
    const u = k * 0.058
    K2.box(u, 0.632, 0.122, 0.042, 0.014, 0.016, ink, 0, 0, k * -0.36)
    K2.box(u, 0.642, 0.122, 0.042, 0.014, 0.016, ink, 0, 0, k * 0.36)
    K2.box(u * 1.25, 0.592, 0.118, 0.026, 0.011, 0.012, '#ff7ca8')
  }
  K2.box(0, 0.572, 0.126, 0.056, 0.024, 0.016, '#62234c')
  K2.box(0, 0.564, 0.13, 0.034, 0.011, 0.012, '#ff8eb6')
  // Arms reaching eagerly toward the miniature robot's shoulder holding the bright orange pauldron!
  for (const k of [-1, 1]) {
    const sh = [k * 0.098, 0.455, 0.028],
      el = [k * 0.088, 0.395, 0.145],
      hd = [k * 0.042, 0.445, 0.255]
    K2.beam(sh, el, 0.036, '#7a48b8')
    K2.beam(el, hd, 0.028, '#8f5ad0')
    K2.ball(...hd, 0.033, 0.033, 0.03, '#d788ef')
  }
  // Bright orange shoulder piece poised in Kid 2's hands right beside the mini-bot!
  K2.ball(0, 0.46, 0.278, 0.038, 0.032, 0.034, fire)
  K2.cyl(0, 0.46, 0.298, 0.016, 0.012, 'z', gold)

  // ---- 2. MINI WORKBENCH TEST-BOT STAND ON WEST END OF S5/I ----
  const G = frame(-0.88, 1.075, 63.65, -PI / 2 - 0.38)
  G.box(0, -0.024, 0, 0.241, 0.047, 0.252, '#48204b')
  G.box(0, 0.013, 0, 0.242, 0.027, 0.241, gold)
  G.box(0, 0.105, 0, 0.072, 0.14, 0.068, '#9a5a32')
  G.box(0, 0.195, 0, 0.155, 0.046, 0.11, gold)
  eye(G, 0, 0.275, 0.012, 0.06, fire)
  G.cyl(0, 0.312, 0.014, 0.062, 0.02, 'y', gold)
  for (const d of [-1, 1]) {
    G.beam([d * 0.072, 0.195, 0.01], [d * 0.135, 0.155, 0.065], 0.014, C.org)
    G.ball(d * 0.135, 0.155, 0.065, 0.022, 0.022, 0.022, gold)
  }

  // ---- 3. RIGHT FOREGROUND FACETED AMETHYST CRYSTAL COLUMN & GLOWING INSET TEST-PILOT BOOTH ----
  // Hugs the west-facing edge of the right portal rock cheek (x=-1.26, z=60.48), zero aisle intrusion.
  const RB = frame(-1.26, 1.46, 60.48, -PI / 2 - 0.35)
  // Beveled dark-plum & gold inspection booth housing
  RB.box(0, -0.26, 0, 0.38, 0.09, 0.3, '#44204c')
  RB.box(0, -0.205, 0.02, 0.39, 0.03, 0.32, gold)
  RB.box(0, 0.28, 0, 0.39, 0.1, 0.31, '#44204c')
  RB.box(0, 0.225, 0.02, 0.39, 0.028, 0.32, gold)
  RB.box(0, 0.01, -0.12, 0.34, 0.44, 0.04, '#2b163b')
  RB.box(0, 0.205, 0.0, 0.28, 0.024, 0.22, sun, 0, 0, 0, true)
  RB.face(
    [[-0.15, 0.19, 0.1], [0.15, 0.19, 0.1], [0.15, -0.18, 0.1], [-0.15, -0.18, 0.1]],
    ['#ffd868', '#ffd868', '#281408', '#281408'],
    'glow',
  )
  for (const d of [-1, 1]) {
    RB.box(d * 0.172, 0.01, 0.0, 0.042, 0.44, 0.28, '#4e2658')
    RB.cyl(d * 0.152, 0.01, 0.132, 0.016, 0.42, 'y', gold)
  }
  RB.put('glass', 0, 0.01, 0.138, 0.3, 0.4, 0.008, '#d4f4ff')
  // Cheerful waving cyan-faced, orange-helmeted test-pilot inside the glowing booth!
  RB.put('flute', 0, -0.1, 0.01, 0.086, 0.13, 0.072, '#6e3ba8')
  RB.box(0, -0.08, 0.048, 0.076, 0.06, 0.02, gold)
  eye(RB, 0, 0.045, 0.012, 0.072, C.cyan)
  RB.put('dome', 0, 0.078, 0.006, 0.082, 0.072, 0.078, fire)
  RB.cyl(0, 0.108, 0.012, 0.084, 0.018, 'y', gold)
  for (const d of [-1, 1]) RB.cyl(d * 0.078, 0.048, 0.012, 0.024, 0.024, 'x', gold)
  // Waving thumbs-up arm!
  RB.beam([-0.068, -0.05, 0.02], [-0.115, -0.02, 0.085], 0.018, '#6e3ba8')
  RB.ball(-0.115, -0.02, 0.085, 0.026, 0.026, 0.024, gold)
  RB.box(-0.115, 0.006, 0.088, 0.012, 0.028, 0.012, gold)
  // Faceted amethyst rock column & glowing purple-magenta crystal spires above & below the right booth
  const RC = frame(-1.26, 0, 60.48, -PI / 2 - 0.35)
  for (const [y, s, c] of [
    [0.34, 0.28, rock[0]],
    [0.68, 0.3, rock[2]],
    [0.98, 0.26, rock[4]],
    [1.98, 0.28, rock[1]],
    [2.38, 0.32, rock[2]],
    [2.78, 0.28, rock[4]],
  ]) {
    RC.put('stone', 0.06, y, -0.08, s * 1.2, s * 1.3, s, c, 0.4 * y, 0.3, y * 0.5)
  }
  crystal(RC, 0.02, 2.08, 0.06, 0.19, -1)
  crystal(RC, -0.04, 2.46, 0.02, 0.17, 1)
  crystal(RC, -0.02, 0.28, 0.08, 0.18, -1)
  crystal(RC, 0.06, 0.72, 0.05, 0.15, 1)

  // ---- 4. LEFT FOREGROUND FACETED AMETHYST CRYSTAL COLUMN & COPPER GAUNTLET SAMPLE RACK ----
  const rack = frame(-3.755, 1.27, 60.206, -PI / 2 + 0.48, 0.65)
  rack.box(0, 0, 0, 0.426, 1.57, 0.042, '#371936')
  for (let j = -1; j <= 1; j++) {
    const y = j * 0.471
    for (const d of [-1, 1]) {
      rack.box(d * 0.182, y, 0.026, 0.026, 0.436, 0.032, gold)
      rack.box(0, y + d * 0.211, 0.026, 0.364, 0.026, 0.032, gold)
      rack.cyl(d * 0.097, y + 0.131, 0.047, 0.023, 0.152, 'y', steel)
      rack.box(d * 0.097, y + 0.051, 0.061, 0.129, 0.126, 0.103, fire)
      for (let i = -1; i <= 1; i++) rack.box(d * 0.097 + 0.039 * i, y - 0.048, 0.089, 0.031, 0.106, 0.065, gold, 0.32)
    }
  }
  // Faceted purple-amethyst rock column & glowing crystal clusters flanking the left portal edge
  const LC = frame(-3.74, 0, 60.12, -PI / 2 + 0.48, 0.81)
  for (const [y, s, c] of [
    [0.3, 0.32, rock[2]],
    [0.65, 0.28, rock[0]],
    [0.95, 0.26, rock[4]],
    [2.32, 0.3, rock[2]],
    [2.72, 0.34, rock[4]],
    [3.08, 0.28, rock[1]],
  ]) {
    LC.put('stone', -0.08, y, -0.06, s * 1.3, s * 1.2, s, c, 0.5 * y, 0.2, y * 0.4)
  }
  crystal(LC, 0.04, 2.3, 0.08, 0.2, 1)
  crystal(LC, -0.06, 2.68, 0.06, 0.18, -1)
  crystal(LC, 0.04, 0.24, 0.08, 0.18, 1)
  crystal(LC, -0.04, 0.64, 0.06, 0.15, -1)
}
