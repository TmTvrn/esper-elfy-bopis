// The Plume Shard pin spinner (product sheet #38) at the south end of the Opal Atelier jewelry counter, on its own lit pad.
// Plume Shard language, from the sheet: a black card, a fine silver triangle, an overlapping fan of iridescent teal vanes, one
// tall pale opal vane, silver rivets and a single contrasting jewel. Every pin below reuses those parts. The build also draws the
// atelier court round the counter.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {turnY, turnZ, turnX} from '../../core/quaternions.mjs'
import {buildAtelierCourt} from './atelier-court.mjs'
const PI = Math.PI
const ink = '#14131b',
  card = '#1c1b26',
  silver = '#d2d9df',
  steel = '#8a95a1',
  opal = '#f6e6cf',
  shadow = '#0c0b12'
// Four colourways. Each keeps the teal-to-green family of the card and takes one contrasting jewel.
const WAYS = [
  {back: '#0b4a50', mid: '#127a74', front: '#26a07a', tip: '#3dc4a8', jewel: '#e0308f'},
  {back: '#16385e', mid: '#235c94', front: '#2f86b4', tip: '#4db6d0', jewel: '#f2a93b'},
  {back: '#0d4a3c', mid: '#18805b', front: '#37ad6e', tip: '#8fd98a', jewel: '#ff7a59'},
  {back: '#2c2a66', mid: '#3f58a0', front: '#2b9a96', tip: '#53cdb4', jewel: '#8ff0c8'},
]

export function buildPinSpinner() {
  const {put, sign, group} = ctx
  group('jewelry2') // spinner now stands in the Opal Atelier, level 2
  const Y0 = 12.08 // level 2 floor finish
  buildAtelierCourt(Y0)

  // A face frame: origin plan (cx,cz) at floor height fy, outward normal at heading th (0 = east, anticlockwise to north).
  // Local u runs left-to-right as seen from outside, h is height above fy, v is out of the face.
  function frame(cx, fy, cz, th) {
    const ry = th + PI / 2,
      tx = -sin(th),
      tz = cos(th),
      nx = cos(th),
      nz = sin(th)
    const at = (u, h, v) => [cx + u * tx + v * nx, fy + h, cz + u * tz + v * nz]
    // part(kind, centre u,h,v, half-extents or size w,h,d, colour, roll in face plane, tilt about local x, lit, local yaw)
    const part = (k, u, h, v, w, hh, d, c, roll = 0, tilt = 0, lit = false, yaw = 0) => {
      const [X, Y, Z] = at(u, h, v)
      // Use the shared low-poly kit for the tiny enamel parts on the four-sided spinner.
      if (k === 'seed' && Math.max(w, hh, d) < 0.09) k = Math.max(w, hh, d) < 0.014 ? 'stone' : 'round'
      if (!roll && !tilt && !yaw) put(k, X, Y, Z, w, hh, d, c, 0, ry, 0, lit)
      else
        put(k, X, Y, Z, w, hh, d, c, turnY(ry + yaw).multiply(turnZ(roll)).multiply(turnX(tilt)), 0, 0, lit)
    }
    return {at, part, ry}
  }

  // ---- Pin vocabulary -------------------------------------------------------------------------------------
  // Pins are drawn in a face frame f at (u,h), s = pin height in metres, vCard = front surface of the backing card.
  // Every pin sits on a crisp physical standoff post (shadow gap) + slim metallic backing rim proud of its backing card,
  // with strictly monotonic intra-pin layer depths so no vane, bevel or jewel can merge flat or z-fight.
  const pinGap = s => Math.max(0.011, s * 0.068)
  function standoff(f, u, h, vCard, gap, r) {
    f.part('post', u, h, vCard + 0.0015, r * 1.35, 0.003, r * 1.35, steel, 0, PI / 2) // slim clutch washer on backing card
    f.part('post', u, h, vCard + gap * 0.5, r, gap, r, shadow, 0, PI / 2) // dark standoff post creating physical shadow gap
  }
  function vane(f, u, h, v, s, len, wid, a, c, d = 0.017) {
    // one low-relief ellipsoid vane hanging along angle a from straight down
    const dx = (sin(a) * len) / 2,
      dy = (-cos(a) * len) / 2
    f.part('seed', u + s * dx, h + s * dy, v, s * wid, (s * len) / 2, s * d, c, a)
  }
  const rivet = (f, u, h, v, s) => f.part('seed', u, h, v, s, s, s * 0.75, silver)
  // The jewel is a flat lit triangle in a crisp silver bezel, the one contrasting colour on the pin.
  function jewel(f, u, h, v, s, c) {
    f.part('tri', u, h - s * 0.09, v, s * 0.21, s * 0.18, s * 0.028, silver)
    f.part('tri', u, h - s * 0.075, v + s * 0.02, s * 0.14, s * 0.12, s * 0.02, c, 0, 0, true)
  }
  // 1. Fan pin: #38 in miniature. Three tiers of vanes cascade from a top jewel with one tall opal vane.
  function fan(f, u, h, vCard, s, w) {
    const gap = pinGap(s),
      v = vCard + gap,
      px = u,
      py = h + s * 0.42
    standoff(f, u, h + s * 0.08, vCard, gap, s * 0.085)
    // metallic bevel rim framing the outer fan silhouette behind the enamel vanes
    f.part('half', px, py - s * 0.04, v, s * 0.92, s * 0.46, s * 0.014, silver, PI)
    for (const [a, l, wd] of [[84, 0.6, 0.115], [66, 0.74, 0.125], [0, 1.03, 0.145]])
      for (const sg of a ? [-1, 1] : [1]) vane(f, px, py, v + s * 0.004, s, l, wd, (sg * a * PI) / 180, silver, 0.011)
    for (const [a, l, wd, c] of [[84, 0.56, 0.1, w.back], [66, 0.7, 0.115, w.mid]])
      for (const sg of [-1, 1]) vane(f, px, py, v + s * 0.022, s, l, wd, (sg * a * PI) / 180, c, 0.016)
    for (const sg of [-1, 1]) vane(f, px, py, v + s * 0.038, s, 0.84, 0.12, (sg * 46 * PI) / 180, w.mid, 0.016)
    for (const sg of [-1, 1]) vane(f, px, py, v + s * 0.054, s, 0.9, 0.125, (sg * 24 * PI) / 180, w.front, 0.016)
    vane(f, px, py, v + s * 0.07, s, 1, 0.13, 0, opal, 0.017)
    vane(f, px, py, v + s * 0.086, s, 0.72, 0.07, 0, w.tip, 0.014)
    rivet(f, px, py - s * 0.18, v + s * 0.1, s * 0.03)
    rivet(f, px - s * 0.14, py - s * 0.1, v + s * 0.09, s * 0.025)
    rivet(f, px + s * 0.14, py - s * 0.1, v + s * 0.09, s * 0.025)
    jewel(f, px, py + s * 0.06, v + s * 0.096, s, w.jewel)
  }
  // 2. Quill pin: one tall opal vane on a silver shaft, with a teal tip and two small base vanes.
  function quill(f, u, h, vCard, s, w) {
    const gap = pinGap(s),
      v = vCard + gap
    standoff(f, u, h, vCard, gap, s * 0.065)
    // slim silver metallic backing silhouette proud of the card
    f.part('seed', u, h, v, s * 0.175, s * 0.53, s * 0.014, silver)
    vane(f, u - s * 0.17, h - s * 0.3, v + s * 0.002, s, 0.48, 0.082, -0.5, silver, 0.011)
    vane(f, u + s * 0.17, h - s * 0.3, v + s * 0.002, s, 0.48, 0.082, 0.5, silver, 0.011)
    vane(f, u - s * 0.17, h - s * 0.3, v + s * 0.022, s, 0.45, 0.07, -0.5, w.mid, 0.016)
    vane(f, u + s * 0.17, h - s * 0.3, v + s * 0.022, s, 0.45, 0.07, 0.5, w.mid, 0.016)
    f.part('seed', u, h, v + s * 0.036, s * 0.15, s * 0.5, s * 0.02, opal)
    f.part('seed', u, h + s * 0.3, v + s * 0.056, s * 0.1, s * 0.2, s * 0.016, w.tip)
    f.part('box', u, h, v + s * 0.072, s * 0.02, s * 1.04, s * 0.014, silver)
    jewel(f, u, h + s * 0.45, v + s * 0.08, s * 0.8, w.jewel)
  }
  // 3. Triangle pin: the fine silver triangle of the card as a frame round a single teal vane.
  function tri(f, u, h, vCard, s, w) {
    const gap = pinGap(s),
      v = vCard + gap,
      a = 0.4608
    standoff(f, u, h - s * 0.04, vCard, gap, s * 0.075)
    // brushed steel bevel plate + proud silver triangle frame
    f.part('tri', u, h - s * 0.41, v, s * 0.93, s * 0.87, s * 0.012, steel)
    f.part('tri', u, h - s * 0.38, v + s * 0.009, s * 0.82, s * 0.76, s * 0.008, ink)
    vane(f, u, h + s * 0.2, v + s * 0.024, s, 0.58, 0.11, 0, w.mid, 0.015)
    vane(f, u, h + s * 0.2, v + s * 0.04, s, 0.43, 0.06, 0, w.tip, 0.013)
    f.part('seed', u, h - s * 0.12, v + s * 0.052, s * 0.05, s * 0.19, s * 0.014, opal)
    f.part('box', u, h - s * 0.4, v + s * 0.028, s * 0.9, s * 0.028, s * 0.024, silver)
    f.part('box', u - s * 0.21, h + s * 0.02, v + s * 0.028, s * 0.028, s * 0.95, s * 0.024, silver, -a)
    f.part('box', u + s * 0.21, h + s * 0.02, v + s * 0.028, s * 0.028, s * 0.95, s * 0.024, silver, a)
    jewel(f, u, h + s * 0.44, v + s * 0.054, s * 0.8, w.jewel)
  }
  // 4. Orbit pin: a sculpted silver crescent and bead with three vanes hanging from it (no cutout puck).
  function orbit(f, u, h, vCard, s, w) {
    const gap = pinGap(s),
      v = vCard + gap,
      cy = h + s * 0.17,
      R = s * 0.27
    standoff(f, u - s * 0.04, h + s * 0.02, vCard, gap, s * 0.065)
    // true 3D crescent built from 11 overlapping tapered metallic segments (open toward upper-right bead)
    for (let m = 0; m < 11; m++) {
      const t = (m / 10) * 2 - 1,
        ang = ((220 + t * 110) * PI) / 180,
        c = cos((t * PI) / 2),
        thick = 0.018 + 0.052 * c,
        seg = 0.068 + 0.042 * c
      const cx = u + R * cos(ang),
        ch = cy + R * sin(ang)
      f.part('seed', cx, ch, v + s * 0.006, s * (thick + 0.012), s * (seg + 0.01), s * 0.012, steel, ang)
      f.part('seed', cx, ch, v + s * 0.024, s * thick, s * seg, s * 0.018, silver, ang)
    }
    f.part('seed', u + s * 0.22, cy + s * 0.18, v + s * 0.01, s * 0.06, s * 0.06, s * 0.012, steel)
    f.part('seed', u + s * 0.22, cy + s * 0.18, v + s * 0.026, s * 0.048, s * 0.048, s * 0.02, silver)
    for (const a of [-0.34, 0.34]) {
      vane(f, u + s * (-0.05 + a * 0.25), h - s * 0.05, v + s * 0.006, s, 0.47 - Math.abs(a) * 0.25, 0.082, a, silver, 0.01)
      vane(f, u + s * (-0.05 + a * 0.25), h - s * 0.05, v + s * 0.024, s, 0.44 - Math.abs(a) * 0.25, 0.07, a, w.mid, 0.015)
    }
    vane(f, u - s * 0.05, h - s * 0.05, v + s * 0.014, s, 0.5, 0.085, 0, silver, 0.011)
    vane(f, u - s * 0.05, h - s * 0.05, v + s * 0.04, s, 0.47, 0.072, 0, w.front, 0.016)
    rivet(f, u - s * 0.05, h - s * 0.08, v + s * 0.06, s * 0.032)
  }
  // 5. Wing pin: a wide spread of vanes, the open position of the reversible clasp.
  function wing(f, u, h, vCard, s, w) {
    const gap = pinGap(s),
      v = vCard + gap,
      py = h + s * 0.12
    standoff(f, u, h + s * 0.02, vCard, gap, s * 0.075)
    for (const sg of [-1, 1]) vane(f, u, py, v + s * 0.004, s, 0.6, 0.095, (sg * 76 * PI) / 180, silver, 0.011)
    for (const sg of [-1, 1]) vane(f, u, py, v + s * 0.02, s, 0.56, 0.075, (sg * 80 * PI) / 180, w.back, 0.015)
    for (const sg of [-1, 1]) vane(f, u, py, v + s * 0.036, s, 0.54, 0.08, (sg * 62 * PI) / 180, w.mid, 0.015)
    for (const sg of [-1, 1]) vane(f, u, py, v + s * 0.052, s, 0.48, 0.08, (sg * 44 * PI) / 180, w.front, 0.015)
    vane(f, u, py, v + s * 0.068, s, 0.46, 0.1, 0, opal, 0.017)
    rivet(f, u - s * 0.28, py - s * 0.2, v + s * 0.058, s * 0.026)
    rivet(f, u + s * 0.28, py - s * 0.2, v + s * 0.058, s * 0.026)
    jewel(f, u, py + s * 0.04, v + s * 0.084, s, w.jewel)
  }
  // 6. Clasp pin: an inverted silver fan plate hanging three vanes, the jewel set above.
  function clasp(f, u, h, vCard, s, w) {
    const gap = pinGap(s),
      v = vCard + gap
    standoff(f, u, h + s * 0.1, vCard, gap, s * 0.075)
    f.part('half', u, h + s * 0.28, v, s * 0.68, s * 0.37, s * 0.014, steel, PI)
    for (const [a, l] of [[-0.45, 0.52], [0, 0.68], [0.45, 0.52]])
      vane(f, u + s * a * 0.25, h + s * 0.2, v + s * 0.004, s, l + 0.03, 0.112, a, silver, 0.01)
    for (const [a, l] of [[-0.45, 0.5], [0.45, 0.5]])
      vane(f, u + s * a * 0.25, h + s * 0.2, v + s * 0.022, s, l, 0.1, a, w.mid, 0.015)
    vane(f, u, h + s * 0.2, v + s * 0.038, s, 0.66, 0.1, 0, w.front, 0.016)
    f.part('half', u, h + s * 0.28, v + s * 0.054, s * 0.62, s * 0.34, s * 0.026, silver, PI)
    for (const k of [-1, 0, 1]) rivet(f, u + s * k * 0.16, h + s * 0.22, v + s * 0.074, s * 0.028)
    jewel(f, u, h + s * 0.34, v + s * 0.078, s * 1.05, w.jewel)
  }
  const PINS = [fan, quill, tri, orbit, wing, clasp]

  // ---- The spinner ----------------------------------------------------------------------------------------
  // Stands at the south end of the jewelry counter (x 39.1..40, z 28.9..33.4), centre (39.4, 28.3), footprint about x 38.85..39.95,
  // z 27.75..28.85, on a lit round pad (atelier-jewelry-counter.mjs). 1.3 m of aisle to the knit-rail island end (x 37.5), 0.2 m to the end of the
  // A1/E run (z 27.5, so the two read as one wall), and the cards stay inside the open east edge (x 40).
  const CX = 39.4,
    CZ = 28.3,
    TH0 = PI + 0.35
  const base = frame(CX, Y0, CZ, 0)
  // Tapered pedestal grounded on level 2 floor (Y0 = 12.08): flared foot -> tapered waist column -> inverted capital flare -> turntable collar
  base.part('post', 0, 0.035, 0, 0.42, 0.07, 0.42, ink) // grounded anchor base (y = 12.08..12.15, through 0.058 m pad)
  base.part('band', 0, 0.064, 0, 0.422, 0.422, 0.422, silver, 0, PI / 2) // slim silver foot trim ring seated above the pad
  base.part('flute', 0, 0.145, 0, 0.41, 0.16, 0.41, ink) // flared tapered foot skirt (r 0.41 -> 0.254)
  base.part('flute', 0, 0.24, 0, 0.27, 0.034, 0.27, silver) // stepped silver collar bevel (r 0.27 -> 0.167)
  base.part('flute', 0, 0.355, 0, 0.175, 0.2, 0.175, ink) // gracefully tapered waist column (r 0.175 -> 0.109)
  base.part('band', 0, 0.355, 0, 0.146, 0.146, 0.146, silver, 0, PI / 2) // slim silver waist ring
  base.part('flute', 0, 0.49, 0, 0.2, 0.075, 0.2, steel, 0, PI) // inverted lower capital flare (r 0.124 -> 0.20)
  base.part('flute', 0, 0.55, 0, 0.335, 0.052, 0.335, steel, 0, PI) // inverted upper turntable flare (r 0.208 -> 0.335)
  base.part('band', 0, 0.572, 0, 0.338, 0.338, 0.338, silver, 0, PI / 2) // turntable bearing rim
  base.part('post', 0, 0.578, 0, 0.33, 0.016, 0.33, ink) // carousel deck plate supporting the four faces at CY = 0.58
  // Tapered central mast segments through the carousel core
  base.part('flute', 0, 0.91, 0, 0.052, 0.68, 0.052, silver)
  base.part('post', 0, 1.25, 0, 0.055, 0.04, 0.055, steel)
  base.part('flute', 0, 1.59, 0, 0.048, 0.66, 0.048, silver)
  // Four card faces round the mast, rotated by 20 degrees so no face looks straight at the glass
  const CW = 0.5,
    CH = 1.32,
    CY = 0.58,
    ROWS = 5,
    D = 0.255,
    VBOARD = D + 0.013,
    VCARD = 0.284
  for (let k = 0; k < 4; k++) {
    const th = TH0 + (k * PI) / 2,
      w = WAYS[k],
      f = frame(CX, Y0, CZ, th)
    // tapered radial spider arms tying each face back to the central mast
    for (const ah of [CY + 0.06, CY + CH / 2, CY + CH - 0.06]) f.part('flute', 0, ah, 0.135, 0.016, 0.21, 0.016, steel, 0, PI / 2)
    // slim corner stanchion with tapered silver end collars joining adjacent faces cleanly
    const cf = frame(CX, Y0, CZ, th + PI / 4)
    cf.part('post', 0, CY + CH / 2, 0.362, 0.014, CH, 0.014, steel)
    cf.part('flute', 0, CY + 0.025, 0.362, 0.022, 0.05, 0.022, silver)
    cf.part('flute', 0, CY + CH - 0.025, 0.362, 0.022, 0.05, 0.022, silver, 0, PI)
    // main dark display panel (obsidian slate so individual pin backing cards read crisply in front)
    f.part('box', 0, CY + CH / 2, D, CW, CH, 0.026, ink)
    // silver keyline frame and a lit jade header strip so the card reads at a distance
    for (const s of [-1, 1]) f.part('box', s * (CW / 2 - 0.008), CY + CH / 2, VBOARD + 0.005, 0.014, CH - 0.02, 0.01, silver)
    f.part('box', 0, CY + 0.012, VBOARD + 0.005, CW - 0.02, 0.014, 0.01, silver)
    f.part('box', 0, CY + CH - 0.012, VBOARD + 0.005, CW - 0.02, 0.014, 0.01, silver)
    f.part('box', 0, CY + CH - 0.048, VBOARD + 0.006, CW - 0.07, 0.022, 0.008, w.tip, 0, 0, true)
    // five rows of two pins: angled gallery card ledges with tapered corbel brackets, tapered peg hooks, and individual backing cards
    for (let i = 0; i < ROWS; i++) {
      const hy = CY + 0.172 + i * 0.238,
        ly = hy - 0.096
      // crisp angled card ledge tilted back slightly + bright silver front retaining lip
      f.part('box', 0, ly, VBOARD + 0.017, CW - 0.06, 0.008, 0.034, steel, 0, -0.14)
      f.part('box', 0, ly + 0.004, VBOARD + 0.035, CW - 0.056, 0.011, 0.005, silver)
      // repeated tapered corbel brackets supporting the ends of each ledge
      for (const sg of [-1, 1]) {
        f.part('saw', sg * (CW / 2 - 0.058), ly - 0.004, VBOARD + 0.015, 0.03, 0.026, 0.007, steel, PI, 0, false, -PI / 2)
        f.part('seed', sg * (CW / 2 - 0.03), ly + 0.004, VBOARD + 0.035, 0.006, 0.006, 0.006, silver)
      }
      for (let j = 0; j < 2; j++) {
        const u = j ? 0.12 : -0.12
        // individual Plume Shard backing card proud of the display board (10 mm physical shadow gap behind card)
        f.part('box', u, hy + 0.0015, VCARD - 0.003, 0.194, 0.191, 0.006, card)
        f.part('box', u, hy - 0.08, VCARD + 0.001, 0.176, 0.004, 0.003, silver) // hairline metallic foot accent visible above ledge lip
        // tapered peg hook with wall escutcheon, card grommet, and spherical finial tip
        f.part('post', u, hy + 0.089, VBOARD + 0.0015, 0.009, 0.003, 0.009, steel, 0, PI / 2)
        f.part('flute', u, hy + 0.089, VBOARD + 0.015, 0.0055, 0.029, 0.0055, silver, 0, PI / 2)
        f.part('seed', u, hy + 0.089, VBOARD + 0.031, 0.0055, 0.0055, 0.0055, silver)
        f.part('post', u, hy + 0.089, VCARD + 0.0015, 0.0085, 0.003, 0.0085, silver, 0, PI / 2)
        // enamel pin on physical standoff + metallic bevel rim proud of its backing card
        PINS[(i * 2 + j + k * 3) % 6](f, u, hy - 0.006, VCARD, 0.152, w)
      }
    }
  }
  // Tapered crown capital, finial stem and the #38 hero card: framed black card on brushed silver stepped foot, silver triangle, full fan
  const top = frame(CX, Y0, CZ, 0)
  top.part('post', 0, 1.908, 0, 0.33, 0.018, 0.33, ink) // crown seating plate flush on card tops (1.90)
  top.part('band', 0, 1.917, 0, 0.338, 0.338, 0.338, silver, 0, PI / 2)
  top.part('flute', 0, 1.945, 0, 0.325, 0.056, 0.325, steel) // tapered crown cap (r 0.325 -> 0.202)
  top.part('flute', 0, 1.984, 0, 0.195, 0.026, 0.195, silver) // tapered silver step collar (r 0.195 -> 0.121)
  top.part('flute', 0, 2.012, 0, 0.115, 0.034, 0.115, steel) // tapered finial neck stem (r 0.115 -> 0.071)
  top.part('flute', 0, 2.036, 0, 0.115, 0.022, 0.115, silver, 0, PI) // inverted collar flaring into hero card foot
  for (const face of [0, 1]) {
    const f = frame(CX, Y0, CZ, TH0 + PI * face),
      HCARD = 0.018
    if (!face) {
      // stepped brushed silver foot with tapered end finials + card slot channel (drawn once to avoid duplicate coplanar faces)
      f.part('box', 0, 2.054, 0, 0.72, 0.018, 0.15, steel)
      f.part('box', 0, 2.071, 0, 0.695, 0.018, 0.1, silver)
      f.part('box', 0, 2.082, 0, 0.688, 0.008, 0.048, ink)
      for (const sg of [-1, 1]) f.part('flute', sg * 0.372, 2.06, 0, 0.014, 0.028, 0.014, silver, (-sg * PI) / 2)
      // single hero card body + slim metallic perimeter trim
      f.part('box', 0, 2.53, 0, 0.68, 0.9, 0.036, card)
      for (const sg of [-1, 1]) f.part('box', sg * 0.344, 2.53, 0, 0.01, 0.908, 0.04, silver)
      f.part('box', 0, 2.984, 0, 0.698, 0.01, 0.04, silver)
    }
    // fine silver triangle cleanly proud of the hero card, with the full fan mounted on physical standoff proud of the triangle
    f.part('box', 0, 2.22, HCARD + 0.006, 0.54, 0.014, 0.008, silver)
    for (const sg of [-1, 1]) f.part('box', sg * 0.13, 2.57, HCARD + 0.006, 0.014, 0.7467, 0.008, silver, sg * 0.3555)
    fan(f, 0, 2.6, HCARD, 0.48, WAYS[0])
    // subtle faceted opal corner glints on the hero card outer corners (clear of triangle, fan and nameplate)
    for (const sg of [-1, 1]) {
      f.part('tri', sg * 0.295, 2.925, HCARD + 0.006, 0.042, 0.042, 0.008, silver)
      f.part('tri', sg * 0.295, 2.93, HCARD + 0.011, 0.026, 0.026, 0.007, WAYS[0].tip, 0, 0, true)
    }
    if (!face) {
      f.part('box', 0, 2.14, HCARD + 0.004, 0.516, 0.112, 0.006, silver) // silver nameplate bezel
      sign('Plume Shard', ...f.at(0, 2.14, HCARD + 0.009), 0.5, 0.1, '#14131b', f.ry, '#d2d9df')
    }
  }
  // faceted crystal collar glints around the tapered crown cap
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4 + TH0,
      r = 0.255
    top.part('stone', r * cos(a), 1.955, r * sin(a), 0.016, 0.024, 0.016, k % 2 ? opal : WAYS[k % 4].tip, 0, 0, true, a)
  }
}

// The pick face and the court share one opaque, vertex-painted batch. Coordinates
// are plan metres relative to the finished floor. Folds and stone cuts have
// discontinuous colours at their ridges, with softer gradients inside a facet.
