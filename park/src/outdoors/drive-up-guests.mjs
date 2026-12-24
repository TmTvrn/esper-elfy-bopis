// Drive Up, the guest's side: a call post at every bay, three hover cars being loaded, a window over the waiting bench where
// the parcels go by, and an arch that shows the way out. Bays, lanes and the crew's hand-over posts are in dock.mjs.
import {sunlit, PI, sin, cos, place} from '../core/prop-kit.mjs'
import {starPlate} from '../core/star-plate.mjs'
import {ctx} from '../core/scene-context.mjs'
import {LANDS} from '../core/lands.mjs'
import {addStillModel, addInstancedModel} from '../core/place-model.mjs'
import {outQuad, loftZ, carSection, hoverPad, insetLamp, carSeat} from './car-parts.mjs'
const Y = 0.02,
  INK = '#1b1633',
  NAVY = '#1d3550',
  BLUE = '#4c7ea0',
  [GOLD, DIM] = LANDS.star.metal,
  CREAM = '#fff2d4',
  WARM = '#ffe39a',
  MINT = '#5cf0e4',
  ROSE = '#ff5c8a',
  ORANGE = '#ff8a3a'
const BAY = ['#3fd0c0', '#ffb845', '#ff7f6e', '#6fb6ff'],
  GIFT = [ROSE, '#ffcf3a', '#2fd6c4', '#7a5cff', ORANGE, '#5b7cff'],
  W = -PI / 2
const parcel = (b, x, y, z, w, h, d, c, r = CREAM) => {
  b.chamfer(w, h, d, x, y + h / 2, z, {c: [c, sunlit(c, 0.2)], r: 0.015})
  b.box(0.035, h + 0.008, d + 0.008, x, y + h / 2, z, {c: r})
  b.box(w + 0.008, h + 0.008, 0.035, x, y + h / 2, z, {c: r})
  for (const s of [-1, 1]) b.ring(0.04, 0.013, x + s * 0.04, y + h + 0.025, z, {c: r, n: 8, m: 4, ry: s * 0.5})
}
const bag = (b, x, y, z, c) => {
  b.chamfer(0.26, 0.32, 0.17, x, y + 0.16, z, {c: [c, sunlit(c, 0.3)], r: 0.02, top: [1.08, 1.15]})
  b.bar([[x - 0.07, y + 0.32, z], [x - 0.05, y + 0.43, z], [x + 0.05, y + 0.43, z], [x + 0.07, y + 0.32, z]], 0.01, {c: CREAM, n: 4})
  starPlate(b, 0.06, x, y + 0.17, z - 0.1, {c: CREAM, d: 0.012})
}
// A turned hull that lies along the car: pairs of [radius, place along the car], nose first.
const hull = (b, P, y, wide, tall, c, n = 18) => b.lathe(P, 0, y, 0, {c, n, s: [wide, 1, tall], rx: -PI / 2})
const pads = (b, x, zs, r, c) => {
  for (const s of [-1, 1])
    for (const z of zs) {
      b.lathe([[r * 0.7, 0], [r, 0.06], [r * 0.92, 0.15], [r * 0.5, 0.2]], s * x, 0.2, z, {c: [INK, '#4b4270'], n: 14})
      b.ring(r * 0.8, 0.03, s * x, 0.19, z, {c, glow: true, n: 16, m: 4, rx: PI / 2})
      b.cyl(r * 0.6, 0.015, s * x, 0.205, z, {c: sunlit(c, 0.4), glow: true, n: 12})
    }
}

// Bay 3: the family bubble. Round two-tone coral/cream family hover-wagon with one big rear liftgate swung up.
function bubble(b) {
  const A = '#ff7f6e',
    A2 = '#d95b4f',
    L = '#ffc8a8',
    SLATE = '#342c54',
    GLASS = '#5f9fc8',
    SEAT = '#4ec4bc'

  // 1. Four real hover pads with sculpted skirts, trim collars, mint emitters & angled struts
  for (const s of [-1, 1])
    for (const z of [-0.95, 0.95])
      hoverPad(b, s * 0.74, z, 0.32, {
        yBase: 0.18,
        dark: INK,
        skirt: SLATE,
        shroud: '#584e82',
        trim: CREAM,
        glow: MINT,
        attachX: s * 0.44,
        attachY: 0.44,
        n: 7,
        detail: true,
      })

  // 2. Continuous sculpted multi-panel rounded family hull (nose z=-1.72 to cabin bulkhead z=0.72)
  const S = [
    carSection({z: -1.72, keelY: 0.48, rockerY: 0.52, fenderY: 0.62, beltY: 0.72, deckY: 0.75, wKeel: 0.3, wRocker: 0.56, wFender: 0.64, wBelt: 0.56, wDeck: 0.44}),
    carSection({z: -1.32, keelY: 0.36, rockerY: 0.43, fenderY: 0.66, beltY: 0.88, deckY: 0.94, wKeel: 0.52, wRocker: 0.84, wFender: 0.96, wBelt: 0.88, wDeck: 0.68}),
    carSection({z: -0.68, keelY: 0.31, rockerY: 0.39, fenderY: 0.68, beltY: 0.94, deckY: 0.98, wKeel: 0.58, wRocker: 0.9, wFender: 1.0, wBelt: 0.93, wDeck: 0.76}),
    carSection({z: 0.15, keelY: 0.31, rockerY: 0.39, fenderY: 0.68, beltY: 0.95, deckY: 0.99, wKeel: 0.58, wRocker: 0.9, wFender: 1.0, wBelt: 0.93, wDeck: 0.76}),
    carSection({z: 0.72, keelY: 0.33, rockerY: 0.41, fenderY: 0.68, beltY: 0.95, deckY: 0.99, wKeel: 0.56, wRocker: 0.88, wFender: 0.98, wBelt: 0.91, wDeck: 0.75}),
  ]
  loftZ(
    b,
    S,
    (seg, j) => {
      if (j === 0 || j === 10) return INK
      if (j === 1 || j === 9) return SLATE
      if (j === 2 || j === 8) return A2
      if (j === 3 || j === 7) return A
      if (j === 5 && seg >= 2) return INK
      return CREAM
    },
    {capFront: {p: [0, 0.62, -1.78], c: SLATE}},
  )

  // Seamless sculpted rear cargo bay flanks & contoured underbody sweeping cleanly from z=0.72 to z=1.60
  const Q = [
    [0.72, 0.33, 0.41, 0.68, 0.95, 1.06, 0.56, 0.88, 0.98, 0.91, 0.86],
    [1.22, 0.36, 0.44, 0.7, 0.97, 1.08, 0.54, 0.86, 0.97, 0.9, 0.85],
    [1.6, 0.44, 0.5, 0.72, 0.96, 1.04, 0.46, 0.78, 0.9, 0.85, 0.81],
  ]
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[i],
      c = Q[i + 1]
    // Underbody keel + rear diffuser (between left/right rockers)
    outQuad(b, [-a[6], a[1], a[0]], [a[6], a[1], a[0]], [c[6], c[1], c[0]], [-c[6], c[1], c[0]], [0, -1, 0], INK)
    for (const s of [-1, 1]) {
      const pA = [
        [s * a[6], a[1], a[0]],
        [s * a[7], a[2], a[0]],
        [s * a[8], a[3], a[0]],
        [s * a[9], a[4], a[0]],
        [s * a[10], a[5], a[0]],
      ]
      const pC = [
        [s * c[6], c[1], c[0]],
        [s * c[7], c[2], c[0]],
        [s * c[8], c[3], c[0]],
        [s * c[9], c[4], c[0]],
        [s * c[10], c[5], c[0]],
      ]
      const cols = [SLATE, A2, A, CREAM]
      for (let k = 0; k < 4; k++) {
        outQuad(b, pA[k], pA[k + 1], pC[k + 1], pC[k], [s, k === 0 ? -0.5 : k === 3 ? 0.45 : 0.1, 0.1], cols[k])
      }
      // Inner cargo wall lining
      outQuad(b, [s * (a[10] - 0.08), 0.6, a[0]], [s * (a[10] - 0.08), a[5], a[0]], [s * (c[10] - 0.08), c[5], c[0]], [s * (c[10] - 0.08), 0.6, c[0]], [-s, 0.1, 0], SLATE)
      outQuad(b, [s * a[10], a[5], a[0]], [s * (a[10] - 0.08), a[5], a[0]], [s * (c[10] - 0.08), c[5], c[0]], [s * c[10], c[5], c[0]], [0, 1, 0], L)
    }
  }
  // Cargo floor at exact y = 0.60..0.63, bulkhead & rear bumper sill
  b.box(1.56, 0.06, 0.9, 0, 0.6, 1.14, {c: SLATE})
  b.box(1.56, 0.62, 0.06, 0, 0.91, 0.71, {c: [INK, SLATE]})
  b.box(1.4, 0.03, 0.045, 0, 1.22, 0.75, {c: WARM, glow: true})
  b.box(1.66, 0.12, 0.14, 0, 0.54, 1.59, {c: CREAM})
  b.box(1.38, 0.05, 0.06, 0, 0.45, 1.61, {c: INK})
  for (const s of [-1, 1]) {
    // Rear tail shoulder cap, vertical taillamps & crisp front headlamps
    b.box(0.11, 0.36, 0.08, s * 0.82, 0.85, 1.59, {c: A2})
    insetLamp(b, s * 0.82, 0.9, 1.62, 0.13, 0.16, 0.06, INK, '#ff4f5e', {dir: 1})
    insetLamp(b, s * 0.5, 0.72, -1.62, 0.3, 0.15, 0.13, INK, '#fff7dc', {ry: s * -0.34, dir: -1})
    b.box(0.05, 0.05, 0.22, s * 0.99, 0.92, -0.06, {c: GOLD})
  }
  // Front recessed intake grille & curved cream bumper bar
  b.box(0.68, 0.13, 0.09, 0, 0.57, -1.73, {c: INK})
  b.box(0.56, 0.032, 0.1, 0, 0.57, -1.74, {c: GOLD})
  b.bar([[-0.54, 0.5, -1.64], [0, 0.44, -1.8], [0.54, 0.5, -1.64]], 0.042, {c: CREAM, n: 5, smooth: false})

  // 3. Framed translucent glass greenhouse with A/B/C pillars, sculpted roof & visible interior seats
  b.box(1.24, 0.12, 0.28, 0, 0.98, -0.78, {c: INK})
  b.ring(0.15, 0.018, 0.34, 1.13, -0.62, {c: SLATE, n: 8, m: 3, rx: 0.45})
  for (const s of [-1, 1]) carSeat(b, s * 0.34, 0.88, -0.18, SEAT, CREAM, {scale: 0.95, lean: 0.18})

  const wb = [
    [-0.66, 0.96, -0.96],
    [0.66, 0.96, -0.96],
    [0.75, 0.97, -0.15],
    [0.72, 0.97, 0.68],
    [-0.72, 0.97, 0.68],
    [-0.75, 0.97, -0.15],
  ]
  const wt = [
    [-0.5, 1.5, -0.42],
    [0.5, 1.5, -0.42],
    [0.56, 1.54, 0.12],
    [0.54, 1.49, 0.72],
    [-0.54, 1.49, 0.72],
    [-0.56, 1.54, 0.12],
  ]
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6
    const mx = (wb[i][0] + wb[j][0] + wt[i][0] + wt[j][0]) * 0.25
    const mz = (wb[i][2] + wb[j][2] + wt[i][2] + wt[j][2]) * 0.25
    if (i !== 3) outQuad(b, wb[i], wb[j], wt[j], wt[i], [mx, 0.35, mz], GLASS, {glass: true})
    b.bar([wb[i], wt[i]], 0.028, {c: CREAM, n: 4, smooth: false})
  }
  // Sculpted two-tone family roof cap + roof rails + warm roof beacon
  b.box(1.12, 0.08, 1.24, 0, 1.53, 0.18, {c: CREAM})
  b.box(0.92, 0.05, 1.0, 0, 1.59, 0.16, {c: L})
  for (const s of [-1, 1]) b.bar([[s * 0.48, 1.58, -0.34], [s * 0.48, 1.63, -0.2], [s * 0.48, 1.63, 0.62], [s * 0.48, 1.58, 0.74]], 0.018, {c: GOLD, n: 4, smooth: false})
  b.ball(0.055, 0, 1.66, -0.18, {c: WARM, glow: true, detail: 0})

  // 4. Open rear liftgate pivoted at exact (0, 1.42, 0.86) with roof hinges, framed glass, brake bar & gold struts
  b.at(0, 1.42, 0.86, 0, () => {
    b.box(1.62, 0.075, 1.0, 0, 0.26, 0.4, {c: [A, L], rx: 0.5})
    b.box(1.24, 0.04, 0.56, 0, 0.25, 0.44, {c: GLASS, glass: true, rx: 0.5})
    b.box(1.16, 0.06, 0.14, 0, 0.1, -0.05, {c: CREAM, rx: 0.3})
    b.box(0.84, 0.025, 0.035, 0, 0.43, 0.82, {c: '#ff4f5e', glow: true})
    for (const s of [-1, 1]) b.bar([[s * 0.76, -0.34, 0.18], [s * 0.74, 0.3, 0.52]], 0.018, {c: GOLD, n: 4, smooth: false})
  })
  // Parcels & bags in exact loading bay at y = 0.63
  parcel(b, -0.5, 0.63, 1.08, 0.5, 0.36, 0.4, GIFT[3])
  parcel(b, -0.52, 1.0, 1.06, 0.34, 0.22, 0.3, GIFT[1], ROSE)
  bag(b, 0.05, 0.63, 1.2, GIFT[2])
  bag(b, 0.42, 0.63, 1.02, ORANGE)
}

// Bay 5: the long skiff. Open to the sky, pointed sculpted boat hull, flat slatted deck with lowered tailgate.
function skiff(b) {
  const A = '#2a6fd0',
    A2 = '#1b4a94',
    L = '#7fd0ff',
    SLATE = '#2c294c',
    GLASS = '#8fd8f2',
    WOOD = '#d6a468',
    WOOD2 = '#a87640'

  // 1. Sculpted multi-chine pointed boat hull with real V-keel belly (not flat!)
  const H = [
    carSection({z: -2.06, keelY: 0.56, rockerY: 0.62, fenderY: 0.7, beltY: 0.78, deckY: 0.81, wKeel: 0.04, wRocker: 0.1, wFender: 0.14, wBelt: 0.13, wDeck: 0.1}),
    carSection({z: -1.3, keelY: 0.31, rockerY: 0.42, fenderY: 0.62, beltY: 0.79, deckY: 0.83, wKeel: 0.34, wRocker: 0.62, wFender: 0.76, wBelt: 0.74, wDeck: 0.62}),
    carSection({z: -0.3, keelY: 0.25, rockerY: 0.38, fenderY: 0.6, beltY: 0.8, deckY: 0.84, wKeel: 0.54, wRocker: 0.86, wFender: 0.99, wBelt: 0.96, wDeck: 0.84}),
    carSection({z: 0.95, keelY: 0.27, rockerY: 0.4, fenderY: 0.61, beltY: 0.8, deckY: 0.84, wKeel: 0.56, wRocker: 0.86, wFender: 0.98, wBelt: 0.95, wDeck: 0.83}),
    carSection({z: 1.82, keelY: 0.36, rockerY: 0.46, fenderY: 0.64, beltY: 0.8, deckY: 0.84, wKeel: 0.5, wRocker: 0.82, wFender: 0.94, wBelt: 0.92, wDeck: 0.81}),
  ]
  loftZ(
    b,
    H,
    (seg, j) => {
      if (j === 0 || j === 10) return INK
      if (j === 1 || j === 9) return SLATE
      if (j === 2 || j === 8) return A2
      if (j === 3 || j === 7) return A
      if (j === 4 || j === 6) return CREAM
      return WOOD
    },
    {
      capFront: {p: [0, 0.68, -2.12], c: CREAM},
      capRear: {p: [0, 0.6, 1.84], c: SLATE},
    },
  )
  // Slatted cargo deck trim strips at y = 0.845 & tucked ventral keel emitter
  for (let i = 0; i < 4; i++) b.box(1.52, 0.012, 0.03, 0, 0.848, -0.7 + 0.74 * i, {c: WOOD2})
  b.box(0.14, 0.024, 1.9, 0, 0.24, 0.15, {c: MINT, glow: true})

  // 2. Four real hover pads (2 front tucked under bow + 2 rear twin-nacelle hover pods with fins & exhausts)
  for (const s of [-1, 1]) {
    hoverPad(b, s * 0.66, -1.1, 0.26, {
      yBase: 0.16,
      dark: INK,
      skirt: SLATE,
      shroud: A2,
      trim: CREAM,
      glow: MINT,
      attachX: s * 0.36,
      attachY: 0.42,
      n: 6,
      detail: false,
    })
    hoverPad(b, s * 0.98, 1.05, 0.3, {
      yBase: 0.18,
      dark: INK,
      skirt: SLATE,
      shroud: A,
      trim: L,
      glow: MINT,
      attachX: s * 0.68,
      attachY: 0.5,
      n: 6,
      detail: true,
    })
    // Tapered rear thruster nacelle + canted aero tail fin + tail beacon
    b.slab([[-0.64, -0.1], [0.52, -0.12], [0.56, 0.12], [-0.28, 0.12]], 0.26, s * 1.02, 0.54, 1.08, {c: [A2, A], ry: -PI / 2})
    b.box(0.18, 0.15, 0.05, s * 1.02, 0.54, 1.64, {c: MINT, glow: true})
    b.slab([[-0.42, 0], [0.4, 0], [0.56, 0.54], [0.3, 0.48]], 0.045, s * 1.04, 0.64, 1.12, {c: [A, L], ry: -PI / 2})
    b.box(0.08, 0.12, 0.08, s * 1.04, 1.14, 1.6, {c: INK})
    b.box(0.05, 0.08, 0.04, s * 1.04, 1.14, 1.64, {c: '#ff4f5e', glow: true})
    // Cargo deck side rails & recessed bow headlamps
    b.bar([[s * 0.9, 0.84, 0.1], [s * 0.9, 1.06, 0.2], [s * 0.9, 1.06, 1.55], [s * 0.9, 0.84, 1.7]], 0.022, {c: GOLD, n: 4, smooth: false})
    insetLamp(b, s * 0.36, 0.7, -1.72, 0.22, 0.11, 0.1, INK, '#fff3cf', {ry: s * -0.48, dir: -1})
    // Sculpted cockpit bucket seats
    carSeat(b, s * 0.36, 0.84, -0.45, ROSE, CREAM, {scale: 1.0, lean: 0.18})
  }

  // 3. Framed wrap-around windscreen with A-pillars, center mullion, cockpit dashboard & steering wheel
  b.box(1.26, 0.14, 0.32, 0, 0.92, -0.96, {c: INK})
  b.box(0.46, 0.06, 0.04, 0.22, 1.0, -0.82, {c: MINT, glow: true, rx: -0.4})
  b.ring(0.16, 0.02, 0.36, 1.14, -0.8, {c: INK, n: 8, m: 3, rx: 0.5})
  const wsB = [[-0.78, 0.84, -0.64], [-0.58, 0.84, -1.12], [0, 0.84, -1.24], [0.58, 0.84, -1.12], [0.78, 0.84, -0.64]]
  const wsT = [[-0.68, 1.24, -0.48], [-0.48, 1.26, -0.88], [0, 1.28, -0.96], [0.48, 1.26, -0.88], [0.68, 1.24, -0.48]]
  for (let i = 0; i < 4; i++) {
    outQuad(b, wsB[i], wsB[i + 1], wsT[i + 1], wsT[i], [0, 0.4, -1], GLASS, {glass: true})
    b.bar([wsT[i], wsT[i + 1]], 0.022, {c: GOLD, n: 4, smooth: false})
  }
  for (const idx of [0, 1, 2, 3, 4]) b.bar([wsB[idx], wsT[idx]], idx === 2 ? 0.016 : 0.024, {c: GOLD, n: 3, smooth: false})

  // Rollbar & 4 compact hooded roof spotlights
  b.bar([[-0.86, 0.84, 0.08], [-0.78, 1.5, 0.06], [0.78, 1.5, 0.06], [0.86, 0.84, 0.08]], 0.036, {c: CREAM, n: 4, smooth: false})
  for (let i = 0; i < 4; i++) {
    const lx = -0.48 + 0.32 * i
    b.box(0.14, 0.11, 0.1, lx, 1.56, 0.02, {c: INK})
    b.box(0.1, 0.07, 0.03, lx, 1.56, -0.035, {c: WARM, glow: true})
  }

  // 4. Lowered tailgate at exact pivot (0, 0.78, 1.84) with gold stay cables & star emblem
  b.at(0, 0.78, 1.84, 0, () => {
    b.box(1.62, 0.065, 0.52, 0, -0.1, 0.24, {c: [A, L], rx: 0.35})
    b.box(1.62, 0.025, 0.04, 0, -0.18, 0.49, {c: CREAM, rx: 0.35})
    for (const s of [-1, 1]) b.bar([[s * 0.8, 0.24, -0.1], [s * 0.78, -0.16, 0.42]], 0.012, {c: GOLD, n: 3, smooth: false})
    starPlate(b, 0.14, 0, -0.05, 0.25, {c: CREAM, rx: -PI / 2 + 0.35, d: 0.02})
  })
  // Exact cargo load on the flat deck at y = 0.85
  parcel(b, -0.4, 0.85, 0.78, 0.62, 0.52, 0.62, GIFT[4])
  parcel(b, 0.42, 0.85, 0.7, 0.5, 0.34, 0.5, GIFT[2], ROSE)
  parcel(b, 0.4, 1.2, 0.72, 0.34, 0.26, 0.34, GIFT[1])
  parcel(b, 0.1, 0.85, 1.4, 0.46, 0.24, 0.36, GIFT[0])
  bag(b, 0.58, 0.85, 1.36, GIFT[3])
  b.cyl(0.09, 1.9, -0.62, 1.28, 0.95, {c: ['#7a5cff', '#b7a4ff'], n: 6, rx: PI / 2 + 0.14})
  for (const z of [0.4, 1.35]) b.box(0.21, 0.21, 0.045, -0.62, 1.28 + (0.95 - z) * 0.14, z, {c: CREAM})
}

// Bay 8: the shell camper. Tall rounded violet/gold shell with side spirals, framed glass cab, interior seats & open rear cupboard doors.
function camper(b) {
  const A = '#6a4fc4',
    A2 = '#4d359a',
    L = '#b79cff',
    R = '#ffcf5a',
    R2 = '#d99e32',
    SLATE = '#342c54',
    GLASS = '#6fb4d8'

  // 1. Four real hover pads with sculpted skirts, gold trim collars, pink emitters & struts
  for (const s of [-1, 1])
    for (const z of [-1.05, 0.95])
      hoverPad(b, s * 0.78, z, 0.31, {
        yBase: 0.18,
        dark: INK,
        skirt: SLATE,
        shroud: A2,
        trim: R,
        glow: '#ffb0f0',
        attachX: s * 0.48,
        attachY: 0.46,
        n: 6,
        detail: false,
      })

  // 2. Sculpted non-flat V-keel lower touring body with dark rocker skirt, gold body panels & cream beltline
  const B = [
    carSection({z: -1.76, keelY: 0.46, rockerY: 0.52, fenderY: 0.72, beltY: 0.98, deckY: 1.06, wKeel: 0.46, wRocker: 0.74, wFender: 0.84, wBelt: 0.78, wDeck: 0.66}),
    carSection({z: -1.25, keelY: 0.34, rockerY: 0.44, fenderY: 0.72, beltY: 1.04, deckY: 1.1, wKeel: 0.58, wRocker: 0.88, wFender: 0.95, wBelt: 0.91, wDeck: 0.8}),
    carSection({z: 0.2, keelY: 0.32, rockerY: 0.42, fenderY: 0.72, beltY: 1.04, deckY: 1.08, wKeel: 0.58, wRocker: 0.9, wFender: 0.96, wBelt: 0.92, wDeck: 0.82}),
    carSection({z: 1.48, keelY: 0.36, rockerY: 0.46, fenderY: 0.72, beltY: 1.0, deckY: 1.04, wKeel: 0.54, wRocker: 0.86, wFender: 0.94, wBelt: 0.9, wDeck: 0.8}),
  ]
  loftZ(
    b,
    B,
    (seg, j) => {
      if (j === 0 || j === 10) return INK
      if (j === 1 || j === 9) return SLATE
      if (j === 2 || j === 8) return R2
      if (j === 3 || j === 7) return R
      if (j === 4 || j === 6) return CREAM
      return SLATE
    },
    {
      capFront: {p: [0, 0.74, -1.82], c: R2},
      capRear: {p: [0, 0.68, 1.54], c: SLATE},
    },
  )

  // Sculpted tall domed violet camper shell (from behind the cab windshield z = -0.68 back to rear doors z = 1.44)
  const shellPts = [
    [-0.7, 0.88, 1.12],
    [-0.36, 0.96, 1.38],
    [0.28, 0.99, 1.42],
    [0.96, 0.97, 1.4],
    [1.44, 0.92, 1.34],
  ]
  const archN = 8
  const archRings = shellPts.map(([z, rx, ry]) =>
    Array.from({length: archN + 1}, (_, i) => {
      const a = (PI * i) / archN
      return [cos(a) * rx, 1.02 + sin(a) * ry * 0.95, z]
    }),
  )
  for (let i = 0; i < archRings.length - 1; i++) {
    const Ra = archRings[i],
      Rb = archRings[i + 1]
    for (let j = 0; j < archN; j++) {
      const mx = (Ra[j][0] + Ra[j + 1][0] + Rb[j][0] + Rb[j + 1][0]) * 0.25,
        my = (Ra[j][1] + Ra[j + 1][1] + Rb[j][1] + Rb[j + 1][1]) * 0.25 - 1.02
      const col = j === 0 || j === archN - 1 ? A2 : j >= 2 && j <= 5 ? L : A
      outQuad(b, Ra[j], Ra[j + 1], Rb[j + 1], Rb[j], [mx, my, 0], col)
    }
  }
  // Close front dome bulkhead cleanly behind cab roof so there is zero gap
  for (let j = 0; j < archN; j++) {
    outQuad(b, archRings[0][j], archRings[0][j + 1], [0, 1.02, -0.7], [0, 1.02, -0.7], [0, 0, -1], A2)
  }
  // Structural gold ribs over the arched camper shell & iconic side spirals
  for (let i = 0; i < 3; i++) {
    const z = -0.22 + i * 0.62,
      pts = Array.from({length: 7}, (_, k) => {
        const a = (PI * k) / 6
        return [cos(a) * 0.99, 1.02 + sin(a) * 1.35, z]
      })
    b.bar(pts, 0.028, {c: R, n: 3, smooth: false})
  }
  for (const s of [-1, 1])
    b.at(s * 0.96, 1.54, 0.34, (s * PI) / 2, () => {
      const P = []
      for (let i = 0; i <= 14; i++) {
        const a = i * 0.94,
          r = 0.08 + 0.032 * i
        P.push([r * cos(a), r * sin(a), -0.07 + 0.003 * i])
      }
      b.bar(P, t => 0.028 + 0.024 * t, {c: R, n: 3, seg: 14, smooth: false})
      b.cyl(0.07, 0.04, 0, 0, -0.06, {c: CREAM, n: 6, rx: PI / 2})
    })

  // 3. Framed panoramic cab window with A/B pillars, brow visor, dashboard & two visible sculpted front seats
  b.box(1.36, 0.14, 0.3, 0, 1.14, -1.42, {c: INK})
  b.ring(0.15, 0.02, 0.36, 1.32, -1.25, {c: SLATE, n: 8, m: 3, rx: 0.45})
  for (const s of [-1, 1]) carSeat(b, s * 0.36, 1.06, -0.96, ROSE, CREAM, {scale: 0.96, lean: 0.16})

  const cbB = [[-0.84, 1.06, -0.68], [-0.74, 1.06, -1.62], [0.74, 1.06, -1.62], [0.84, 1.06, -0.68]]
  const cbT = [[-0.68, 1.88, -0.66], [-0.56, 1.82, -1.22], [0.56, 1.82, -1.22], [0.68, 1.88, -0.66]]
  for (let i = 0; i < 3; i++) {
    outQuad(b, cbB[i], cbB[i + 1], cbT[i + 1], cbT[i], [i === 1 ? 0 : i === 0 ? -1 : 1, 0.35, -0.8], GLASS, {glass: true})
  }
  for (let i = 0; i < 4; i++) b.bar([cbB[i], cbT[i]], 0.032, {c: CREAM, n: 3, smooth: false})
  b.bar([cbT[0], cbT[1], cbT[2], cbT[3]], 0.036, {c: CREAM, n: 3, smooth: false})
  // Overhanging cab sun-visor roof bridging smoothly into the violet shell
  b.box(1.36, 0.1, 0.76, 0, 1.9, -0.96, {c: [A, L]})
  b.box(1.22, 0.05, 0.16, 0, 1.86, -1.34, {c: R, rx: 0.2})

  // Front grille, set-in headlamps, nose emblem, antennae & rear taillamps
  b.box(0.7, 0.14, 0.08, 0, 0.68, -1.78, {c: INK})
  b.box(0.56, 0.035, 0.09, 0, 0.68, -1.79, {c: CREAM})
  b.box(0.18, 0.12, 0.08, 0, 0.92, -1.78, {c: ROSE})
  for (const s of [-1, 1]) {
    insetLamp(b, s * 0.54, 0.88, -1.75, 0.24, 0.15, 0.1, CREAM, '#fff3cf', {dir: -1})
    b.bar([[s * 0.3, 2.24, -0.55], [s * 0.44, 2.48, -0.72]], 0.018, {c: R, n: 3, smooth: false})
    b.ball(0.05, s * 0.46, 2.52, -0.75, {c: WARM, glow: true, detail: 0})
    b.box(0.14, 0.15, 0.06, s * 0.78, 0.94, 1.54, {c: INK})
    b.box(0.1, 0.1, 0.03, s * 0.78, 0.94, 1.58, {c: '#ff4f5e', glow: true})
  }

  // 4. Roof gear: rack, striped rolled tent (clean cylinder + stripe bands), turquoise cargo box & chimney
  b.box(1.0, 0.05, 1.18, 0, 2.36, 0.48, {c: GOLD})
  b.cyl(0.12, 1.14, 0, 2.5, 0.26, {c: CREAM, n: 7, rz: PI / 2})
  for (const x of [-0.38, 0, 0.38]) b.cyl(0.128, 0.19, x, 2.5, 0.26, {c: ROSE, n: 7, rz: PI / 2, open: true})
  b.box(0.52, 0.22, 0.4, 0.1, 2.49, 0.8, {c: ['#2fa59a', '#7fe0cc']})
  b.lathe([[0.06, 0], [0.06, 0.2], [0.095, 0.22], [0.03, 0.32]], -0.4, 2.36, 0.85, {c: [INK, BLUE], n: 6})

  // 5. Rear open interior bay (exact loading height y=0.86..0.89), shelf, backlit wall & twin cupboard doors at exact pivots
  b.box(1.44, 1.16, 0.04, 0, 1.46, 1.43, {c: ['#ffcf8a', '#ffe9b8'], glow: true})
  b.box(1.52, 0.05, 0.32, 0, 0.86, 1.55, {c: DIM})
  b.box(1.48, 0.04, 0.12, 0, 1.42, 1.5, {c: DIM})
  // Arched rear doorway molding
  b.bar(
    Array.from({length: 7}, (_, k) => {
      const a = (PI * k) / 6
      return [cos(a) * 0.92, 1.06 + sin(a) * 1.24, 1.45]
    }),
    0.042,
    {c: CREAM, n: 3, smooth: false},
  )
  for (const x of [-0.4, 0.1, 0.45])
    b.box(0.22, 0.16 + 0.05 * (x > 0), 0.1, x, 1.53, 1.5, {c: GIFT[x > 0.3 ? 0 : x > 0 ? 3 : 2]})
  // Two rounded cupboard doors pivoted at exact (s * 0.92, 1.36, 1.46) swung open (s * 1.9)
  for (const s of [-1, 1])
    b.at(s * 0.92, 1.36, 1.46, s * 1.9, () => {
      b.slab(
        Array.from({length: 7}, (_, i) => {
          const a = -PI / 2 + (PI * i) / 6
          return [-(0.84 * cos(a)), 0.84 * sin(a)]
        }).reverse(),
        0.055,
        s < 0 ? 0.84 : 0,
        0,
        0,
        {c: A},
      )
      b.cyl(0.2, 0.075, s < 0 ? 0.5 : -0.34, 0.2, 0, {c: GLASS, n: 6, rx: PI / 2})
      b.box(0.05, 0.14, 0.08, s < 0 ? 0.14 : -0.7, -0.06, 0, {c: GOLD})
    })
  // Exact parcels & bags on rear floor at y = 0.89
  parcel(b, -0.42, 0.89, 1.56, 0.42, 0.34, 0.3, GIFT[5])
  bag(b, 0.08, 0.89, 1.58, GIFT[0])
  bag(b, 0.46, 0.89, 1.56, GIFT[2])
}

// A post you can reach from the seat: the number of the bay and one big button.
function post(b, c, n) {
  b.lathe([[0.21, 0], [0.22, 0.04], [0.1, 0.1], [0.07, 0.2], [0.065, 0.78], [0.1, 0.86]], 0, 0, 0, {c: [NAVY, BLUE], n: 12})
  b.ring(0.075, 0.018, 0, 0.5, 0, {c: GOLD, n: 12, m: 4, rx: PI / 2})
  b.chamfer(0.5, 0.72, 0.22, 0, 1.2, 0, {c: [NAVY, '#33587a'], r: 0.06})
  b.chamfer(0.56, 0.07, 0.28, 0, 1.58, 0, {c: GOLD, r: 0.025})
  b.chamfer(0.54, 0.05, 0.26, 0, 0.85, 0, {c: GOLD, r: 0.02})
  b.chamfer(0.3, 0.05, 0.14, 0, 1.635, 0, {c, glow: true, r: 0.02})
  for (const s of [-1, 1]) b.box(0.02, 0.62, 0.225, s * 0.245, 1.2, 0, {c, glow: true})
  for (const q of [0, PI])
    b.at(0, 0, 0, q, () => {
      b.ring(0.135, 0.03, 0, 1.16, -0.115, {c: GOLD, n: 20, m: 6})
      b.lathe(
        [[0.115, 0], [0.11, 0.04], [0.07, 0.07], [0.001, 0.08]],
        0,
        1.16,
        -0.11,
        {c: sunlit(c, 0.35), glow: true, n: 18, rx: PI / 2},
      )
      b.cyl(0.028, 0.012, 0, 1.16, -0.195, {c: INK, n: 8, rx: PI / 2})
    })
}
const POSTS = [
  ...Array.from({length: 8}, (_, i) => [-79.55, i * 4 + 0.42, i + 1, BAY[i >> 1]]),
  ...Array.from({length: 4}, (_, i) => [-88.75, 8.5 + i * 3.5 + 0.42, i + 9, BAY[(i + 1) % 4]]),
]

function waiting(b) {
  // The window over the bench: the packing belt goes by behind it, so there is something to watch while you wait.
  b.at(-70.02, 0, 7.6, W, () => {
    const w = 2.3
    b.chamfer(w, 1.5, 0.3, 0, 2.05, -0.12, {c: [INK, NAVY], r: 0.05})
    b.box(w - 0.24, 1.2, 0.02, 0, 2.06, -0.275, {c: ['#ffb870', '#ffe6b8'], glow: true})
    for (let i = 0; i < 4; i++) b.box(0.3, 0.62, 0.012, -0.78 + i * 0.52, 2.24, -0.288, {c: ['#ff9d5c', '#ffd08a']})
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 3; k++)
        b.chamfer(0.2, 0.11 + 0.03 * ((i + k) % 2), 0.03, -0.78 + i * 0.52, 2.02 + k * 0.18, -0.3, {c: GIFT[(i * 2 + k) % 6], r: 0.01})
    for (const s of [-1, 1]) b.chamfer(0.12, 1.5, 0.24, (s * w) / 2, 2.05, -0.36, {c: [DIM, GOLD], r: 0.03})
    b.chamfer(w + 0.24, 0.13, 0.36, 0, 2.84, -0.36, {c: ORANGE, r: 0.04})
    b.chamfer(w + 0.3, 0.09, 0.42, 0, 1.29, -0.36, {c: GOLD, r: 0.03})
    b.box(w - 0.14, 0.09, 0.2, 0, 1.5, -0.38, {c: INK})
    b.box(w - 0.14, 0.02, 0.2, 0, 1.55, -0.38, {c: '#4b4270'})
    for (let i = 0; i < 9; i++) b.cyl(0.035, 0.03, -0.96 + i * 0.24, 1.5, -0.49, {c: GOLD, n: 9, rx: PI / 2})
    for (let i = 0; i < 8; i++)
      b.slab(
        [[-0.15, 0], [0.15, 0], [0.15, -0.12], [0.07, -0.19], [-0.07, -0.19], [-0.15, -0.12]],
        0.03,
        -1.05 + i * 0.3,
        2.78,
        -0.55,
        {c: i % 2 ? CREAM : '#3fd0c0', rx: -0.2},
      )
    b.lathe([[0.03, 0.16], [0.06, 0.1], [0.16, 0], [0.17, -0.01]], 0, 2.6, -0.38, {c: [NAVY, ORANGE], n: 12})
    b.cyl(0.13, 0.02, 0, 2.585, -0.38, {c: '#fff3cf', glow: true, n: 12})
  })
  // cushions, a small table and a planter make the bench a place to sit; a lamp marks it from the bays
  b.at(-70.62, 0, 6.4, W, () => {
    for (const [x, c] of [[-0.72, '#3fd0c0'], [0.76, ROSE]])
      b.chamfer(0.36, 0.34, 0.12, x, 0.72, 0.03, {c: [c, sunlit(c, 0.3)], r: 0.05, rx: 0.25, rz: 0.08})
  })
  b.at(-70.55, 0, 4.72, W, () => {
    b.lathe(
      [[0.2, 0], [0.22, 0.03], [0.05, 0.07], [0.04, 0.5], [0.25, 0.54], [0.26, 0.57], [0.001, 0.58]],
      0,
      0.01,
      0,
      {c: [NAVY, GOLD], n: 16},
    )
    b.lathe([[0.04, 0], [0.05, 0.02], [0.05, 0.1], [0.04, 0.1]], -0.08, 0.59, -0.04, {c: [ROSE, '#ffb0c0'], n: 10})
    b.chamfer(0.2, 0.02, 0.14, 0.08, 0.6, 0.03, {c: '#5b7cff', r: 0.005, ry: 0.4})
    starPlate(b, 0.05, 0.08, 0.615, 0.03, {c: WARM, rx: -PI / 2, d: 0.006})
  })
}

function wayOut(b) {
  // Arch over the way out, the brother of the one at the way in: three arrows run to the road.
  for (const z of [1.05, 8.0]) {
    b.lathe([[0.34, 0], [0.36, 0.06], [0.17, 0.14], [0.13, 0.4], [0.11, 4.0], [0.18, 4.12]], -89.6, Y, z, {c: [NAVY, BLUE], n: 10})
    b.ring(0.16, 0.04, -89.6, 1.2, z, {c: ORANGE, n: 12, m: 5, rx: PI / 2})
    b.ring(0.15, 0.03, -89.6, 2.6, z, {c: MINT, glow: true, n: 12, m: 4, rx: PI / 2})
    b.ball(0.2, -89.6, 4.85, z, {c: WARM, glow: true, detail: 1})
  }
  b.chamfer(0.34, 0.74, 7.5, -89.6, 4.32, 4.52, {c: [INK, NAVY], r: 0.08})
  for (const y of [3.92, 4.72]) b.box(0.38, 0.05, 7.3, -89.6, y, 4.52, {c: MINT, glow: true})
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const z = 4.52 + s * (1.9 + 0.42 * i)
      for (const q of [-1, 1]) b.box(0.03, 0.09, 0.34, -89.41, 4.32 + q * 0.1, z, {c: i === 2 ? CREAM : WARM, glow: true, rx: q * s * 0.75})
    }
  // a bold arrow in the lane, standing on the floor paint
  b.at(-86.6, 0.055, 4.5, W, () => {
    b.slab(
      [[-0.16, -0.9], [0.16, -0.9], [0.16, 0.1], [0.5, 0.1], [0, 0.85], [-0.5, 0.1], [-0.16, 0.1]],
      0.012,
      0,
      0,
      0,
      {c: MINT, rx: -PI / 2},
    )
  })
}

export function buildDriveUpGuestSide() {
  const g = ctx.group('Site'),
    had = new Set(g.children)
  addStillModel('Drive Up · cars', 'Site', b => {
    for (const [i, fn] of [[2, bubble], [4, skiff], [7, camper]])
      b.at(-77.95 - (i === 4 ? 0.05 : 0), 0.045, i * 4 + 2, W, () => fn(b))
  })
  // The cars of the picture go home while somebody works a shift: the guests of the shift bring their own (play/index.mjs).
  const cars = g.children.filter(o => !had.has(o))
  ctx.parked = on => {
    for (const o of cars) o.visible = on
  }
  addStillModel('Drive Up · call posts', 'Site', b => {
    for (const [x, z, n, c] of POSTS) b.at(x, Y, z, W, () => post(b, c, n))
  })
  addStillModel('Drive Up · waiting', 'Site', waiting)
  addStillModel('Drive Up · way out', 'Site', wayOut)
  addInstancedModel(
    'Drive Up · belt',
    'Site',
    5,
    b => {
      parcel(b, 0, 0, 0, 0.24, 0.2, 0.13, '#ffffff', ROSE)
    },
    (i, t) => {
      const u = (i / 5 + t * 0.035) % 1
      return [-70.4, 1.565, 8.6 - 2 * u, W, 0, Math.min(1, u * 12, (1 - u) * 12) + 0.001]
    },
  )
  ctx.group('Site')
  const {sign} = ctx
  for (const [x, z, n, c] of POSTS)
    for (const s of [-1, 1]) {
      sign('BAY ' + n, x + s * 0.122, Y + 1.43, z, 0.46, 0.17, INK, (s * PI) / 2, c)
      sign("I'M HERE", x + s * 0.122, Y + 0.94, z, 0.46, 0.12, INK, (s * PI) / 2, CREAM)
    }
  sign('WAIT HERE', -70.56, 2.84, 7.6, 1.3, 0.12, INK, W, WARM)
  sign('WAY OUT', -89.42, 4.32, 4.52, 2.9, 0.6, INK, PI / 2, CREAM)
  // guests: one by the open bubble, one who has just pressed the button with a small one beside
  place('guest_shell_adult_wave', '0', -77.1, 0.055, 11.62, PI * 0.75, 1, '#16767d')
  place('guest_peak_adult_look', '0', -79.0, 0.055, 28.95, W, 1, '#c22a5c')
  place('guest_peak_child_look', '0', -78.35, 0.055, 28.6, W, 1, '#ffb845')
  place('guest_plume_adult_sit', '0', -70.62, 0.01, 5.75, W, 1, '#3a5fd0')
}
