// Star Post (S1, level 0): the parcel dispatch, the postmaster, the capsule-machine wall with the Comet crank machine, the
// queue lanes and the pin rail. Groups: starpost0 by day, night0 for the night button.
import * as T from 'three'
import atlasURL from '../../../assets/logos/starpost-atlas.webp?inline'
import m14BaseUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-base-512.webp?inline'
import m14RoughUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-roughness-256.webp?inline'
import m14NormUrl from '../../../assets/materials/star-post-counter/m14-celestial-enamel-normal-gl-256.webp?inline'
import m14LacquerUrl from '../../../assets/materials/star-post-counter/m14-peacock-lacquer-256.webp?inline'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import {
  PI,
  TAU,
  Y,
  XB,
  W,
  INK,
  PLUM,
  GOLD,
  CREAM,
  CAP,
  BODY,
  teal,
  deep,
  amber,
  shine,
  batch,
  face,
  compass,
  wings,
  turn,
  shadow,
  gachaGlobe,
} from './star-post-shapes.mjs'
import {dispatch} from './parcel-dispatch.mjs'
import {postmaster} from './postmaster.mjs'
import {buildQueueAndPayExit} from './queue-and-pay-exit.mjs'
import {buildPinRail} from './pin-rail.mjs'
// floor top, as fittings.mjs (level 0 + 0.08)
// back plane of the capsule wall, just in front of the cooler face (x -7.85)
// sign angle that faces west

export function buildCapsuleWall() {
  const {put, box, beam, sign, group} = ctx
  group('starpost0')
  const metal = batch('Post office | enamel and brass'),
    glass = batch('Post office | pneumatic tubes'),
    prints = batch('Post office | pack labels')
  dispatch(metal, glass)
  postmaster(metal, glass, prints)
  // Local helpers: f = forward from the wall's back plane (west is forward), z = plan north, y = height above the level origin.
  // What shines by itself here is old gold in lamp light: brighter, the shelves would outshine the planet machine in front of them.
  const calm = {[GOLD]: '#a86e22', [shine]: '#c8944a', '#ffe9ad': '#94643a', '#f3ecff': '#b8a294', '#ffb040': '#a8641c'},
    P = (k, f, y, z, sx, sy, sz, c, rx = 0, ry = 0, rz = 0, lit = false) => put(k, XB - f, y, z, sx, sy, sz, (lit && calm[c]) || c, rx, ry, rz, lit)
  // A disc whose axis runs along x (a face plate on a west-facing surface): radius r, thickness t.
  const disc = (f, y, z, r, t, c, lit = false) => {
    if (r > 0.055) return P('post', f, y, z, r, t, r, c, 0, 0, PI / 2, lit)
    turn(
      metal,
      (d, u, v) => [XB - f - d, y + u, z + v],
      [[-t / 2, r], [t / 2, r, c], [t / 2 + 0.002, 0, c]],
      7,
    )
  }
  // Twenty shaded faces per toy, including two softly tinted polar caps.
  const ico = new T.IcosahedronGeometry(1, 0).attributes.position
  function ball(f, y, z, r, c) {
    const p = i => [XB - f + ico.getX(i) * r, y + ico.getY(i) * r, z + ico.getZ(i) * r]
    const k = i => 0.86 + 0.31 * ico.getY(i) - 0.09 * ico.getX(i)
    for (let i = 0; i < ico.count; i += 3) metal.tri(p(i), p(i + 1), p(i + 2), c, k(i), k(i + 1), k(i + 2))
  }

  // ---------------- Backing panel and brass architectural framing over the old cooler fronts ----------------
  // The lit chiller panel and the cans of S1/W are food-era leftovers; this panel stands in front and hides them completely.
  const tiers = [Y, Y + 0.84, Y + 1.68],
    TOP = Y + 2.42
  const tint = ['#7a4428', '#6c3a30', '#744a2c'] // warm wood in lamp light: a white wall would outshine the planet machine
  shadow(metal, XB - 0.32, 6, 0.72, 9.08, 0.11)
  tiers.forEach((yt, t) => P('box', 0.015, yt + 0.42, 6, 0.03, 0.84, 9.0, tint[t], 0, 0, 0, true))
  P('box', 0.015, TOP + 0.03, 6, 0.03, 0.06, 9.0, '#7a4428', 0, 0, 0, true)
  // Navy-and-brass floor plinth along the capsule wall toe-kick.
  P('box', 0.26, Y + 0.028, 6, 0.52, 0.056, 9.06, deep)
  P('box', 0.525, Y + 0.032, 6, 0.02, 0.032, 9.08, GOLD, 0, 0, 0, true)
  // Boards: plum shelf with crisp brass front molding and warm under-shelf marquee glow.
  for (const yb of [tiers[1] - 0.025, tiers[2] - 0.025, TOP + 0.03]) {
    P('box', 0.26, yb, 6, 0.5, 0.05, 9.0, PLUM)
    P('box', 0.51, yb + 0.005, 6, 0.024, 0.038, 9.04, GOLD, 0, 0, 0, true)
    P('box', 0.524, yb + 0.024, 6, 0.014, 0.014, 9.04, shine, 0, 0, 0, true)
    P('box', 0.34, yb - 0.032, 6, 0.24, 0.016, 8.88, '#ffe9ad', 0, 0, 0, true)
  }
  // Sculpted navy-and-brass architectural pilasters between blocks and at both ends.
  for (const z of [1.5, 5.25, 6.75, 10.5]) {
    P('box', 0.25, (Y + TOP) / 2, z, 0.52, TOP - Y, 0.09, deep)
    P('box', 0.515, (Y + TOP) / 2, z, 0.03, TOP - Y + 0.04, 0.065, amber)
    P('box', 0.53, (Y + TOP) / 2, z, 0.014, TOP - Y, 0.024, shine, 0, 0, 0, true)
    for (const y of [Y + 0.1, tiers[1], tiers[2], TOP + 0.02]) P('stone', 0.535, y, z, 0.022, 0.024, 0.032, GOLD, 0, 0, 0, true)
  }
  // Slim vertical brass bay dividers framing each of the 5 columns per block.
  for (const z0 of [1.55, 6.75])
    for (let k = 1; k < 5; k++) {
      const z = z0 + k * 0.74
      P('box', 0.26, (Y + TOP) / 2, z, 0.46, TOP - Y, 0.022, deep)
      P('box', 0.495, (Y + TOP) / 2, z, 0.018, TOP - Y, 0.024, amber)
    }

  // ---------------- Thirty small alien machines ----------------
  // Each one: plinth with a face (eyes, blush, crank knob, chute), packed colorful capsules inside a faceted glass gacha dome, and a species cap.
  function machine(zc, yt, n) {
    const sp = n % 6,
      set = CAP[(n * 5 + (n >> 2)) % 6],
      body = BODY[(n * 7 + (n >> 1)) % 6]
    const cf = 0.21,
      wd = sp === 1 ? 0.6 : 0.66
    // plinth
    if (sp === 1) P('flute', cf, yt + 0.11, zc, 0.3, 0.22, 0.3, body)
    else if (sp === 3) P('post', cf, yt + 0.11, zc, 0.32, 0.22, 0.32, body)
    else P('box', cf, yt + 0.11, zc, 0.42, 0.22, wd, body)
    P('box', 0.43, yt + 0.05, zc, 0.02, 0.04, 0.62, set[1], 0, 0, 0, true) // lit trim at the foot
    // face: 1 to 3 eyes with dark pupils + rosy alien cheek pips
    const eyes = [1, 2, 3, 2, 3, 1][sp],
      sx = 0.14
    for (let e = 0; e < eyes; e++) {
      const z = zc + (e - (eyes - 1) / 2) * sx
      disc(0.435, yt + 0.15, z, 0.04, 0.01, '#ffffff', true)
      disc(0.44, yt + 0.15, z, 0.02, 0.01, INK)
    }
    for (const s of [-1, 1]) disc(0.436, yt + 0.118, zc + s * 0.21, 0.018, 0.008, '#ff8ea8', true)
    // crank knob (with brass lip) and prize chute
    disc(0.44, yt + 0.075, zc + 0.2, 0.036, 0.014, GOLD, true)
    disc(0.448, yt + 0.075, zc + 0.2, 0.014, 0.012, CREAM, true)
    P('box', 0.43, yt + 0.06, zc - 0.12, 0.03, 0.08, 0.2, INK)
    P('box', 0.442, yt + 0.085, zc - 0.12, 0.012, 0.018, 0.16, amber)
    // globe: packed individually colored capsule spheres inside a gleaming faceted transparent glass gacha dome
    const gy = yt + 0.46,
      gx = cf
    P('post', gx, yt + 0.225, zc, 0.215, 0.026, 0.215, GOLD, 0, 0, 0, true)
    P('post', gx, yt + 0.245, zc, 0.195, 0.018, 0.195, '#f3ecff', 0, 0, 0, true)
    for (let k = 0; k < 14; k++) {
      const ph = Math.acos(1 - (2 * (k + 0.5)) / 14),
        th = k * 2.4 + n
      ball(gx - sin(ph) * cos(th) * 0.155, gy + cos(ph) * 0.155, zc + sin(ph) * sin(th) * 0.155, 0.076, set[(k + sp) % 4])
    }
    for (let k = 0; k < 4; k++) ball(gx - 0.02, gy - 0.07 + k * 0.055, zc + (k % 2 ? 0.065 : -0.065), 0.068, set[(k + 2) % 4])
    gachaGlobe(glass, metal, XB - gx, gy, zc, 0.235, 10, 4)
    // cap, one of six alien silhouettes with a brass collar
    const cy = yt + 0.715
    P('post', gx, cy - 0.028, zc, 0.165, 0.022, 0.165, amber)
    if (sp === 0) P('post', gx, cy, zc, 0.15, 0.04, 0.15, set[1], 0, 0, 0, true)
    else if (sp === 1) P('spire', gx, cy + 0.015, zc, 0.15, 0.1, 0.15, set[0], 0, 0, 0, true)
    else if (sp === 2)
      for (const s of [-0.1, 0, 0.1]) P('box', gx, cy + 0.01, zc + s, 0.07, 0.06 + (s ? 0 : 0.02), 0.06, set[2], 0, 0, 0, true)
    else if (sp === 3) P('dome', gx, cy - 0.025, zc, 0.17, 0.08, 0.17, set[3], 0, 0, 0, true)
    else if (sp === 4) {
      ball(gx, cy + 0.01, zc, 0.07, '#ffffff')
      P('post', gx, cy - 0.02, zc, 0.14, 0.02, 0.14, set[0], 0, 0, 0, true)
    } else
      for (const s of [-0.1, 0.1]) {
        P('spire', gx, cy + 0.015, zc + s, 0.05, 0.1, 0.05, set[2], 0, 0, 0.0, true)
      }
  }
  let n = 0
  for (const block of [[1.92, 0], [7.12, 0]])
    for (let i = 0; i < 5; i++)
      for (let t = 0; t < 3; t++) {
        machine(block[0] + 0.74 * i, tiers[t], n++)
      }

  // ---------------- COMET: the 2.4 m sculptural crank machine centerpiece on the wall centre ----------------
  const zc = 6.0
  shadow(metal, XB - 0.52, zc, 1.08, 1.52, 0.12)
  // Celestial star-arch crown backplate + sunburst halo behind the globe so it commands the centre aisle sightline.
  disc(0.02, Y + 1.7, zc, 0.98, 0.01, '#ffb040', true)
  disc(0.03, Y + 1.7, zc, 0.76, 0.012, deep, true)
  put('band', XB - 0.04, Y + 1.7, zc, 0.88, 0.88, 0.4, shine, 0, PI / 2, 0, true)
  for (let r = 0; r < 12; r++) {
    const a = (r * TAU) / 12
    beam(
      [XB - 0.05, Y + 1.7 + sin(a) * 0.74, zc + cos(a) * 0.74],
      [XB - 0.05, Y + 1.7 + sin(a) * 0.98, zc + cos(a) * 0.98],
      0.018,
      r % 2 ? GOLD : shine,
      true,
    )
  }
  // Golden pointed celestial arch & raised 4-point brass star peak rising cleanly above the capping board.
  {
    const archF = face(XB - 0.26, TOP + 0.05, zc, W)
    metal.tri(archF(-0.78, 0, 0), archF(0.78, 0, 0), archF(0, 0.52, 0), deep, 0.9, 0.9, 1.1)
    metal.quad(archF(-0.82, 0, 0.02), archF(-0.72, 0, 0.02), archF(0, 0.5, 0.02), archF(0, 0.6, 0.02), amber, 0.85, 1.1, 1.25, 1.15)
    metal.quad(archF(0.72, 0, 0.02), archF(0.82, 0, 0.02), archF(0, 0.6, 0.02), archF(0, 0.5, 0.02), shine, 1.1, 0.85, 1.15, 1.25)
    compass(metal, (u, v, d) => archF(u, 0.36 + v, 0.05 + d), 0.24, 0.24, 0.04)
  }
  // Beveled brass-and-teal framed violet cabinet: 1.4 wide, 0.95 deep, 1.1 high.
  P('box', 0.475, Y + 0.55, zc, 0.95, 1.1, 1.4, '#6a2fb0')
  P('box', 0.485, Y + 0.11, zc, 0.98, 0.22, 1.44, teal)
  P('box', 0.97, Y + 0.05, zc, 0.04, 0.1, 1.46, GOLD, 0, 0, 0, true) // lit foot strip
  P('box', 0.972, Y + 0.12, zc, 0.02, 0.04, 1.38, '#2a0f4a')
  P('box', 0.49, Y + 0.235, zc, 0.99, 0.032, 1.45, amber)
  P('box', 0.49, Y + 1.09, zc, 0.99, 0.042, 1.45, amber)
  for (const s of [-1, 1]) {
    P('box', 0.955, Y + 0.56, zc + s * 0.705, 0.065, 1.12, 0.065, deep)
    P('box', 0.978, Y + 0.56, zc + s * 0.715, 0.032, 1.12, 0.038, GOLD)
    for (const y of [Y + 0.18, Y + 0.56, Y + 0.98]) P('stone', 0.992, y, zc + s * 0.715, 0.024, 0.024, 0.024, shine, 0, 0, 0, true)
    // Star-embossed brass side cheeks facing north & south.
    compass(metal, face(XB - 0.5, Y + 0.62, zc + s * 0.71, s > 0 ? PI : 0), 0.18, 0.18, 0.02)
  }
  // plaque: COMET, dark with gold letters (same sign style as the lane numbers)
  sign('Comet', XB - 0.975, Y + 0.88, zc, 1.2, 0.28, '#2a1550', W, '#fff0a6')
  // From the lane, read left to right: token, turn, catch. A token waits halfway in the slot.
  const mint = '#38efd2',
    pink = '#ff538d'
  P('box', 0.96, Y + 0.43, zc, 0.04, 0.56, 1.33, INK)
  disc(1, Y + 0.46, zc + 0.45, 0.145, 0.05, GOLD, true)
  disc(1.03, Y + 0.46, zc + 0.45, 0.114, 0.025, PLUM)
  P('box', 1.05, Y + 0.46, zc + 0.45, 0.02, 0.19, 0.055, INK, 0, 0, 0, true)
  P('post', 1.075, Y + 0.46, zc + 0.45, 0.08, 0.026, 0.08, GOLD, PI / 2, 0, 0, true)
  // Clockwise sweep on the wheel. Keep the offset handle below the nameplate.
  disc(1, Y + 0.43, zc, 0.235, 0.05, GOLD, true)
  disc(1.03, Y + 0.43, zc, 0.19, 0.025, '#52268a')
  for (const a of [-1.35, -0.95, -0.55, -0.15]) disc(1.05, Y + 0.43 + 0.15 * cos(a), zc - 0.15 * sin(a), 0.019, 0.02, CREAM, true)
  P('spire', 1.06, Y + 0.565, zc - 0.058, 0.047, 0.085, 0.047, CREAM, 1.18, 0, 0, true)
  disc(1.105, Y + 0.43, zc, 0.06, 0.13, CREAM, true)
  beam([XB - 1.16, Y + 0.43, zc], [XB - 1.16, Y + 0.33, zc + 0.135], 0.033, CREAM, true)
  ball(1.18, Y + 0.33, zc + 0.135, 0.074, pink)
  // Two stalk eyes follow the split-shell prize onto a projecting lower jaw.
  const mouth = zc - 0.45
  P('box', 0.995, Y + 0.415, mouth, 0.05, 0.29, 0.37, mint, 0, 0, 0, true)
  P('box', 1.025, Y + 0.405, mouth, 0.03, 0.225, 0.32, INK, 0, 0, 0, true)
  for (const side of [-1, 1]) {
    const eye = mouth + side * 0.085
    disc(1.01, Y + 0.595, eye, 0.081, 0.065, mint, true)
    disc(1.05, Y + 0.595, eye, 0.058, 0.03, CREAM, true)
    disc(1.075, Y + 0.575, eye - side * 0.014, 0.033, 0.025, INK)
    P('box', 1.11, Y + 0.32, mouth + side * 0.168, 0.2, 0.09, 0.034, mint)
  }
  P('box', 1.1, Y + 0.27, mouth, 0.26, 0.045, 0.37, mint, 0, 0, 0, true)
  P('dome', 1.13, Y + 0.38, mouth, 0.089, 0.089, 0.089, pink, 0, 0, 0, true)
  P('dome', 1.13, Y + 0.38, mouth, 0.089, 0.089, 0.089, CREAM, PI, 0, 0, 0, true)
  P('post', 1.13, Y + 0.38, mouth, 0.092, 0.014, 0.092, INK)
  // Sculpted brass collar, densely packed vibrant capsules inside a gleaming transparent glass globe, dome lid & star finial.
  const gx = 0.5,
    gy = Y + 1.7
  P('post', gx, Y + 1.13, zc, 0.56, 0.06, 0.56, deep)
  P('post', gx, Y + 1.175, zc, 0.53, 0.05, 0.53, GOLD, 0, 0, 0, true)
  P('post', gx, Y + 1.21, zc, 0.49, 0.03, 0.49, '#fff1c4', 0, 0, 0, true)
  const hues = [...CAP[0], ...CAP[1], ...CAP[2], ...CAP[3], ...CAP[4], ...CAP[5]]
  for (let k = 0; k < 44; k++) {
    const ph = Math.acos(1 - (2 * (k + 0.5)) / 44),
      th = k * 2.4
    ball(gx - sin(ph) * cos(th) * 0.38, gy + cos(ph) * 0.38, zc + sin(ph) * sin(th) * 0.38, 0.098, hues[(k * 7) % 24])
  }
  for (let k = 0; k < 12; k++) {
    const a = k * 2.4
    ball(gx - cos(a) * 0.17, gy + (k - 5.5) * 0.065, zc + sin(a) * 0.18, 0.085, hues[(k * 5 + 3) % 24])
  }
  gachaGlobe(glass, metal, XB - gx, gy, zc, 0.51, 14, 6)
  // Sculpted crown cap & glowing 4-point compass star finial on top of the Comet globe.
  P('post', gx, Y + 2.215, zc, 0.37, 0.045, 0.37, GOLD, 0, 0, 0, true)
  P('flute', gx, Y + 2.275, zc, 0.31, 0.09, 0.31, '#6a2fb0')
  P('post', gx, Y + 2.33, zc, 0.2, 0.03, 0.2, amber)
  P('spire', gx, Y + 2.395, zc, 0.085, 0.12, 0.085, GOLD, 0, 0, 0, true)
  compass(metal, face(XB - gx, Y + 2.42, zc, W), 0.15, 0.15, 0.03)
  // Dual intersecting glowing orbital rings (gold + cyan-mint) studded with colorful moons & comet sparks.
  put('band', XB - gx, gy, zc, 0.63, 0.63, 0.63, GOLD, 0, PI / 2 - 0.6, 0, true)
  put('band', XB - gx, gy, zc, 0.71, 0.71, 0.71, '#4ef2e0', 0.38, PI / 2 + 0.55, 0, true)
  for (const [a, col] of [[0.9, '#ff4f87'], [4.1, '#27d6c7'], [2.5, '#ffe26a']]) {
    const al = PI / 2 - 0.6
    put(
      'seed',
      XB - gx + 0.63 * cos(a) * cos(al),
      gy + 0.63 * sin(a),
      zc + 0.63 * cos(a) * sin(al),
      0.068,
      0.068,
      0.068,
      col,
      0,
      0,
      0,
      true,
    )
  }
  for (const [a, col] of [[0.4, '#c88aff'], [3.5, '#ff8c42']]) {
    const al = PI / 2 + 0.55
    put(
      'stone',
      XB - gx + 0.71 * cos(a) * cos(al),
      gy + 0.71 * sin(a) * 0.92,
      zc + 0.71 * cos(a) * sin(al),
      0.062,
      0.062,
      0.062,
      col,
      0,
      a,
      0,
      true,
    )
  }
  // Sculpted brass-and-navy marquee header framing the 'Comet capsules' sign above the wall.
  for (const z of [4.15, 7.85]) {
    P('box', 0.3, (TOP + 0.06 + 3.38) / 2, z, 0.07, 3.38 - TOP - 0.06, 0.07, deep)
    P('box', 0.34, (TOP + 0.06 + 3.38) / 2, z, 0.024, 3.38 - TOP - 0.06, 0.032, amber)
    compass(metal, face(XB - 0.35, TOP + 0.38, z, W), 0.13, 0.13, 0.02)
  }
  P('box', 0.26, 3.8, 6, 0.08, 1.02, 4.24, deep)
  for (const s of [-1, 1]) {
    P('box', 0.31, 3.8 + s * 0.49, 6, 0.06, 0.065, 4.3, amber)
    P('box', 0.33, 3.8 + s * 0.51, 6, 0.025, 0.022, 4.32, shine, 0, 0, 0, true)
    P('box', 0.31, 3.8, 6 + s * 2.09, 0.06, 0.98, 0.07, amber)
    for (const t of [-1, 1]) P('stone', 0.34, 3.8 + t * 0.48, 6 + s * 2.09, 0.035, 0.035, 0.035, shine, 0, 0, 0, true)
  }
  wings(metal, face(XB - 0.3, 3.8, 6, W), 2.12, 0.52, 0.14)
  sign('Comet capsules', XB - 0.31, 3.8, 6, 4.0, 0.875, '#2a1550', W, '#fff0a6')
  const {fasciaPos, fasciaUv, fasciaNrm, lacqPos, lacqUv, lacqNrm, lacqRgb} = buildQueueAndPayExit({
    metal,
    glass,
    prints,
    box,
    put,
    beam,
    sign,
  })
  buildPinRail({metal, put, sign, glass})

  // ---------------- Night: warm pools on the floor in front of the wall, the island and the bottle spot ----------------
  const loader = new T.TextureLoader()
  const atlas = loader.load(atlasURL, requestRedraw)
  atlas.colorSpace = T.SRGBColorSpace
  atlas.anisotropy = 4
  metal.finish()
  glass.finish({transparent: true, opacity: 0.23, depthWrite: false, forceSinglePass: true})
  prints.finish({map: atlas})
  {
    const loadM14 = (url, cs) => {
      const t = loader.load(url, requestRedraw)
      t.colorSpace = cs
      t.wrapS = t.wrapT = T.RepeatWrapping
      t.anisotropy = 4
      return t
    }
    const fGeo = new T.BufferGeometry()
    fGeo.setAttribute('position', new T.Float32BufferAttribute(fasciaPos, 3))
    fGeo.setAttribute('normal', new T.Float32BufferAttribute(fasciaNrm, 3))
    fGeo.setAttribute('uv', new T.Float32BufferAttribute(fasciaUv, 2))
    const fMat = new T.MeshStandardMaterial({
      color: '#e6e6e6',
      map: loadM14(m14BaseUrl, T.SRGBColorSpace),
      roughnessMap: loadM14(m14RoughUrl, T.NoColorSpace),
      normalMap: loadM14(m14NormUrl, T.NoColorSpace),
      normalScale: new T.Vector2(0.42, 0.42),
      emissive: '#ffffff',
      emissiveIntensity: 0.42,
      roughness: 1,
      metalness: 0.06,
      side: T.FrontSide,
    })
    fMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    fMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const fMesh = new T.Mesh(fGeo, fMat)
    fMesh.name = 'Star Post | celestial counter enamel (M14)'
    ctx.groups.starpost0.add(fMesh)
    // Shared 256px satin peacock lacquer field framing all 20 enamel fascia bays.
    const lGeo = new T.BufferGeometry()
    lGeo.setAttribute('position', new T.Float32BufferAttribute(lacqPos, 3))
    lGeo.setAttribute('normal', new T.Float32BufferAttribute(lacqNrm, 3))
    lGeo.setAttribute('color', new T.Float32BufferAttribute(lacqRgb, 3))
    lGeo.setAttribute('uv', new T.Float32BufferAttribute(lacqUv, 2))
    const lMat = new T.MeshStandardMaterial({
      color: '#ffffff',
      vertexColors: true,
      map: loadM14(m14LacquerUrl, T.SRGBColorSpace),
      emissive: '#ffffff',
      emissiveIntensity: 0.42,
      roughness: 0.34,
      metalness: 0.08,
      side: T.FrontSide,
    })
    lMat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    lMat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    const lMesh = new T.Mesh(lGeo, lMat)
    lMesh.name = 'Star Post | peacock lacquer surround (M14F)'
    ctx.groups.starpost0.add(lMesh)
  }

  group('night0')
}
