import {loft, limb} from 'parts'

const HULL_RED = '#bf3d2f'
const HULL_DARK = '#8c2820'
const HULL_LIGHT = '#db5944'
const IRON_DARK = '#2e333d'
const IRON_MID = '#4c5361'
const IRON_LIGHT = '#757e8f'
const CREAM = '#ded4bc'
const CREAM_SHADE = '#b5aa91'

const VIOLET_LIGHT = '#7d52c7'
const VIOLET_MID = '#5b369c'
const VIOLET_DARK = '#3b216b'

const PATCH_TEAL = '#478c85'
const PATCH_OCHRE = '#d49d3b'
const PATCH_SLATE = '#5c728a'

const GLOW_CYAN = '#6ef2dc'
const GLOW_AMBER = '#f5b841'
const CABLE_DARK = '#252933'
const CABLE_COPPER = '#b56c3b'

export default b => {
  // 1. Central dark iron chassis / underbelly spine spanning x = [-4.2, +4.2], y = [2.4, 3.8]
  b.chamfer(8.2, 1.35, 3.2, 0, 3.15, 0.0, {r: 0.25, c: IRON_DARK})
  // Mechanical belly ribs & under-hull pipes
  for (let i = -3; i <= 3; i++) {
    b.box(0.28, 0.32, 3.3, i * 1.18, 2.45, 0.0, {c: IRON_MID})
  }
  // Longitudinal underbelly power conduit
  limb(b, [
    [-4.0, 2.55, -0.8],
    [-1.4, 2.42, -0.9],
    [ 1.4, 2.42, -0.9],
    [ 4.0, 2.55, -0.8],
  ], [0.14, 0.14, 0.14, 0.14], {n: 6, c: CABLE_COPPER})

  // 2. Overlapping hull plates like a pill bug of iron (6 staggered curved shingled carapace segments along X)
  const plateXs = [-3.65, -2.20, -0.75, 0.75, 2.20, 3.65]
  const plateRadii = [0.96, 1.18, 1.38, 1.36, 1.16, 0.94]
  const plateColors = [HULL_DARK, HULL_RED, HULL_LIGHT, HULL_RED, HULL_LIGHT, HULL_DARK]

  for (let i = 0; i < plateXs.length; i++) {
    const px = plateXs[i]
    const pr = plateRadii[i]
    const topY = 3.52 + pr
    const zSpan = 1.82 + pr * 0.28
    const plateW = i === 0 || i === 5 ? 1.56 : 1.78 // generous shingle overlap
    const col = plateColors[i]

    // Top crown slab
    b.chamfer(plateW, 0.42, zSpan * 0.94, px, topY - 0.12, 0.0, {r: 0.09, c: col})
    // Upper front & back sloped carapace shells
    b.chamfer(plateW, 0.40, zSpan * 0.64, px, 3.92 + (pr - 1.12) * 0.65, -zSpan * 0.68, {
      r: 0.08, rx: 0.56, c: col,
    })
    b.chamfer(plateW, 0.40, zSpan * 0.64, px, 3.92 + (pr - 1.12) * 0.65, zSpan * 0.68, {
      r: 0.08, rx: -0.56, c: col,
    })
    // Lower front & back overlapping iron skirt plates
    b.chamfer(plateW, 1.12, 0.34, px, 3.12, -zSpan * 0.96, {r: 0.06, c: i % 2 ? HULL_DARK : col})
    b.chamfer(plateW, 1.12, 0.34, px, 3.12, zSpan * 0.96, {r: 0.06, c: i % 2 ? HULL_DARK : col})

    // Raised dark-iron overlap seam rib & rivets along the shingle edge
    b.box(0.18, 0.48, zSpan * 0.98, px + plateW * 0.48, topY - 0.10, 0.0, {c: IRON_MID})
    b.box(0.18, 1.08, 0.38, px + plateW * 0.48, 3.14, -zSpan * 0.96, {c: IRON_DARK})
    b.box(0.18, 1.08, 0.38, px + plateW * 0.48, 3.14, zSpan * 0.96, {c: IRON_DARK})
  }

  // Spine exhaust vents & brass ridge caps along the top center (reaches y ~ 4.92m)
  b.chamfer(1.4, 0.28, 0.9, -0.75, 4.82, 0.0, {r: 0.06, c: IRON_MID})
  b.chamfer(1.4, 0.28, 0.9,  0.75, 4.80, 0.0, {r: 0.06, c: PATCH_OCHRE})
  b.cyl(0.22, 0.42, -2.2, 4.68, 0.15, {n: 8, c: IRON_DARK})
  b.cyl(0.16, 0.36, -1.6, 4.66, -0.20, {n: 8, c: IRON_LIGHT})

  // Front hull details: porthole gauge, brass crest emblem, repair patch
  b.chamfer(1.15, 0.72, 0.16, 0.75, 3.16, -2.18, {r: 0.04, c: PATCH_OCHRE})
  b.cyl(0.24, 0.14, 0.75, 3.16, -2.26, {n: 10, rx: Math.PI / 2, c: GLOW_CYAN, glow: true})
  b.chamfer(1.05, 0.65, 0.16, -0.75, 3.18, -2.18, {r: 0.04, c: CREAM})
  b.cyl(0.22, 0.14, -0.75, 3.18, -2.26, {n: 10, rx: Math.PI / 2, c: IRON_DARK})
  b.chamfer(0.95, 0.58, 0.14, -2.2, 3.12, -2.10, {r: 0.03, c: PATCH_TEAL})

  // 3. EIGHT LEGS THAT DIFFER IN BEND (4 front -z, 4 back +z, varied knee angles & stance, solidly grounded on y = 0!)
  const legSpecs = [
    // Front 4 legs (-z side)
    {x: -3.55, z: -1.45, kneeX: -4.05, kneeY: 1.62, kneeZ: -2.05, footX: -3.72, footZ: -1.78, col: HULL_RED},
    {x: -1.30, z: -1.55, kneeX: -1.08, kneeY: 1.38, kneeZ: -2.25, footX: -1.35, footZ: -1.82, col: HULL_DARK},
    {x:  1.15, z: -1.55, kneeX:  1.48, kneeY: 1.72, kneeZ: -2.02, footX:  1.22, footZ: -1.76, col: HULL_RED},
    {x:  3.45, z: -1.45, kneeX:  3.82, kneeY: 1.32, kneeZ: -1.88, footX:  3.52, footZ: -1.62, col: PATCH_TEAL},
    // Back 4 legs (+z side)
    {x: -3.55, z:  1.45, kneeX: -3.88, kneeY: 1.36, kneeZ:  2.15, footX: -3.60, footZ:  1.74, col: HULL_DARK},
    {x: -1.30, z:  1.55, kneeX: -1.60, kneeY: 1.68, kneeZ:  2.18, footX: -1.25, footZ:  1.84, col: HULL_RED},
    {x:  1.15, z:  1.55, kneeX:  0.88, kneeY: 1.40, kneeZ:  2.20, footX:  1.18, footZ:  1.78, col: PATCH_OCHRE},
    {x:  3.45, z:  1.45, kneeX:  3.86, kneeY: 1.64, kneeZ:  2.02, footX:  3.58, footZ:  1.72, col: HULL_DARK},
  ]

  for (const leg of legSpecs) {
    b.cyl(0.38, 0.42, leg.x, 2.50, leg.z, {n: 8, rz: Math.PI / 2, c: IRON_DARK})
    limb(b, [
      [leg.x, 2.50, leg.z],
      [leg.kneeX, leg.kneeY, leg.kneeZ],
      [leg.footX, 0.24, leg.footZ],
    ], [0.32, 0.26, 0.22], {n: 6, c: [IRON_MID, leg.col]})
    b.cyl(0.24, 0.36, leg.kneeX, leg.kneeY, leg.kneeZ, {n: 7, rz: Math.PI / 2, c: IRON_LIGHT})
    b.chamfer(0.66, 0.24, 0.72, leg.footX, 0.12, leg.footZ, {r: 0.05, c: IRON_DARK})
    b.box(0.46, 0.10, 0.52, leg.footX, 0.26, leg.footZ, {c: CREAM_SHADE})
  }

  // 4. HEAD SUNK LOW WITH CLOSED SHUTTERS FOR EYES (front-right, projecting clearly forward along -z)
  b.at(3.55, 2.56, -2.92, -0.16, () => {
    // Heavy armored neck collar connecting back into front-right hull
    b.cyl(0.76, 1.05, 0, 0.20, 0.78, {n: 9, rx: Math.PI / 2, c: IRON_DARK})

    // Rounded pill-bug iron helmet dome (sunk low in sleepy posture)
    loft(b, [
      [-0.80, 0.80, 0.74],
      [-0.42, 1.08, 0.96],
      [ 0.14, 1.18, 1.04],
      [ 0.60, 1.00, 0.88],
      [ 0.90, 0.62, 0.56],
      [ 1.02, 0.24, 0.24],
    ], {n: 10, c: [HULL_RED, HULL_LIGHT]})

    // Bold iron brow visor overhanging the sleeping eye shutters
    b.chamfer(1.76, 0.24, 0.52, 0, 0.28, -0.86, {r: 0.05, rx: 0.12, c: HULL_DARK})

    // Cream-colored lower jaw/chin bumper
    loft(b, [
      [-0.86, 0.72, 0.68, -0.06],
      [-0.52, 1.02, 0.90, -0.08],
      [-0.26, 1.08, 0.96, -0.06],
    ], {n: 10, c: [CREAM_SHADE, CREAM]})

    // Dark recessed visor bay
    b.chamfer(1.56, 0.54, 0.32, 0, -0.06, -0.92, {r: 0.05, c: IRON_DARK})

    // THREE CLOSED HEAVY IRON EYE SHUTTERS (crisp cream/gunmetal louvered lids with glowing cyan sleep slits!)
    const shutters = [
      {x: -0.46, y: -0.03, r: 0.25},
      {x:  0.00, y: -0.10, r: 0.28},
      {x:  0.46, y: -0.03, r: 0.25},
    ]
    for (const sh of shutters) {
      // Glowing cyan sleep slit peeking out from beneath the closed shutter
      b.box(sh.r * 1.48, 0.055, 0.06, sh.x, sh.y - 0.05, -1.09, {c: GLOW_CYAN, glow: true})
      // Upper heavy iron shutter lid (light gunmetal so it pops against dark visor!)
      b.box(sh.r * 1.72, sh.r * 0.78, 0.12, sh.x, sh.y + sh.r * 0.28, -1.07, {rx: 0.16, c: IRON_LIGHT})
      // Lower shutter lip
      b.box(sh.r * 1.72, sh.r * 0.36, 0.10, sh.x, sh.y - sh.r * 0.38, -1.06, {rx: -0.12, c: IRON_MID})
    }

    // Drooping sensor antennae on top of helmet
    for (const s of [-1, 1]) {
      limb(b, [
        [s * 0.48, 0.76, -0.28],
        [s * 0.72, 1.08, -0.38],
        [s * 0.86, 1.16, -0.54],
      ], [0.07, 0.05, 0.035], {n: 5, c: IRON_LIGHT})
      b.ball(0.08, s * 0.86, 1.16, -0.54, {detail: 1, c: GLOW_CYAN, glow: true})
    }
  })

  // 5. FOLDED ARMS WITH VIOLET JOINTS
  // Left sleeping arm (-x, draping expressively forward & down so side silhouette shines!)
  b.cyl(0.68, 0.78, -4.45, 3.22, -1.05, {n: 8, rz: Math.PI / 2, c: [VIOLET_DARK, VIOLET_LIGHT]})
  limb(b, [
    [-4.45, 3.22, -1.05],
    [-4.15, 3.12, -2.95],
  ], [0.42, 0.36], {n: 7, c: [HULL_RED, CREAM]})
  b.ball(0.46, -4.15, 3.12, -2.95, {detail: 1, c: VIOLET_MID})
  limb(b, [
    [-4.15, 3.12, -2.95],
    [-2.58, 2.55, -3.72],
  ], [0.36, 0.30], {n: 7, c: [CREAM, HULL_RED]})
  b.ball(0.32, -2.58, 2.55, -3.72, {detail: 1, c: VIOLET_LIGHT})
  // Three relaxed drooping mechanical fingers with glowing cyan knuckles
  for (let f = -1; f <= 1; f++) {
    const fx = -2.32 + f * 0.28
    const fz = -3.84 - Math.abs(f) * 0.06
    limb(b, [
      [-2.54, 2.52, -3.72],
      [fx, 2.28, fz - 0.16],
      [fx + 0.16, 1.76, fz - 0.24],
    ], [0.11, 0.09, 0.065], {n: 5, c: [CREAM, IRON_LIGHT]})
    b.box(0.11, 0.11, 0.11, fx, 2.28, fz - 0.16, {c: GLOW_CYAN, glow: true})
  }

  // Right folded arm tucked against the far-right flank (+x) with chunky violet joints
  b.cyl(0.68, 0.78, 4.55, 3.25, 0.35, {n: 8, rz: Math.PI / 2, c: [VIOLET_DARK, VIOLET_LIGHT]})
  limb(b, [
    [4.55, 3.25, 0.35],
    [5.35, 2.75, 0.55],
    [5.15, 2.05, -0.35],
  ], [0.44, 0.38, 0.32], {n: 7, c: [HULL_DARK, CREAM]})
  b.ball(0.46, 5.35, 2.75, 0.55, {detail: 1, c: VIOLET_MID})
  b.ball(0.36, 5.15, 2.05, -0.35, {detail: 1, c: VIOLET_LIGHT})
  // Folded right hand claws tucked in sleep
  for (let f = -1; f <= 1; f++) {
    limb(b, [
      [5.15, 2.05, -0.35],
      [4.95, 1.62, -0.58 + f * 0.24],
    ], [0.11, 0.07], {n: 5, c: IRON_LIGHT})
  }

  // Heavy violet counterweight/crystal joint drums at the far-left & far-right rear shoulders (matches ~11.8m silhouette!)
  for (const s of [-1, 1]) {
    b.at(s * 5.25, 3.15, 1.15, 0, () => {
      b.chamfer(1.25, 0.95, 1.15, 0, 0.25, 0, {r: 0.18, ry: s * 0.22, c: VIOLET_MID})
      b.chamfer(1.05, 0.85, 0.98, s * 0.18, -0.45, 0.18, {r: 0.16, ry: -s * 0.18, c: VIOLET_DARK})
      b.box(0.42, 0.42, 0.42, s * 0.52, 0.25, 0.25, {rx: 0.4, ry: 0.4, c: VIOLET_LIGHT})
    })
  }

  // 6. RICHLY DESIGNED BACK (+z side): HATCHES, LADDER, NEST OF CABLES, PAINT PATCHES!
  // Service ladder climbing the back-center hull (x = -0.7, z = +2.28)
  for (const s of [-1, 1]) {
    b.box(0.08, 2.15, 0.08, -0.7 + s * 0.34, 3.35, 2.26, {rx: -0.14, c: IRON_LIGHT})
  }
  for (let r = 0; r < 6; r++) {
    const ry = 2.52 + r * 0.34
    const rz = 2.38 - r * 0.048
    b.box(0.68, 0.065, 0.065, -0.7, ry, rz, {c: PATCH_OCHRE})
  }

  // Bolted circular pressure hatch on back-left (x = -2.3, z = +2.15)
  b.cyl(0.54, 0.18, -2.3, 3.18, 2.12, {n: 10, rx: Math.PI / 2, c: PATCH_TEAL})
  b.cyl(0.42, 0.22, -2.3, 3.18, 2.18, {n: 10, rx: Math.PI / 2, c: IRON_MID})
  b.box(0.58, 0.08, 0.10, -2.3, 3.18, 2.32, {rz: 0.45, c: PATCH_OCHRE})
  b.box(0.58, 0.08, 0.10, -2.3, 3.18, 2.32, {rz: -0.45, c: PATCH_OCHRE})

  // Rectangular hinged maintenance hatch on back-right (x = +2.25, z = +2.15)
  b.chamfer(1.25, 0.88, 0.18, 2.25, 3.16, 2.12, {r: 0.04, c: PATCH_SLATE})
  b.box(1.02, 0.66, 0.12, 2.25, 3.16, 2.20, {c: IRON_DARK})
  // Louvered radiator slats inside rear hatch + warm amber pilot light
  for (let s = 0; s < 3; s++) {
    b.box(0.86, 0.10, 0.08, 2.25, 2.96 + s * 0.20, 2.25, {c: IRON_LIGHT})
  }
  b.box(0.14, 0.14, 0.10, 2.72, 3.44, 2.24, {c: GLOW_AMBER, glow: true})

  // Repaired paint patches bolted onto the rear carapace plates
  b.chamfer(1.10, 0.62, 0.14, 0.78, 3.22, 2.18, {r: 0.03, c: PATCH_OCHRE})
  b.chamfer(0.85, 0.54, 0.14, -3.55, 3.14, 2.02, {r: 0.03, c: CREAM_SHADE})
  b.chamfer(0.95, 0.56, 0.14, 3.55, 3.14, 2.02, {r: 0.03, c: PATCH_TEAL})

  // Nest of sagging cables & braided conduits looping across the back (+z)
  const backCables = [
    {pts: [[-3.2, 3.55, 2.15], [-2.5, 2.75, 2.48], [-1.5, 2.95, 2.45], [-0.9, 3.60, 2.22]], r: 0.075, c: CABLE_DARK},
    {pts: [[-3.4, 3.25, 2.12], [-2.2, 2.45, 2.52], [-1.2, 2.65, 2.42], [-0.2, 3.35, 2.25]], r: 0.062, c: CABLE_COPPER},
    {pts: [[0.2, 3.52, 2.22], [1.1, 2.62, 2.55], [2.1, 2.55, 2.48], [3.1, 3.45, 2.18]], r: 0.080, c: CABLE_DARK},
    {pts: [[0.5, 3.18, 2.24], [1.4, 2.40, 2.58], [2.5, 2.78, 2.46], [3.5, 3.30, 2.12]], r: 0.060, c: PATCH_TEAL},
    {pts: [[-1.8, 3.92, 1.85], [-0.4, 3.72, 2.28], [1.2, 3.85, 2.10], [2.6, 3.92, 1.85]], r: 0.065, c: CABLE_COPPER},
  ]
  for (const cb of backCables) {
    limb(b, cb.pts, [cb.r, cb.r, cb.r, cb.r], {n: 6, c: cb.c})
  }
}
