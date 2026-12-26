import {tuft} from 'parts'

const ROCK_DARK = '#422859'
const ROCK_MID = '#6e478c'
const ROCK_LIGHT = '#9769ba'
const ROCK_STRATA = '#b57860'
const POLISHED_FACE = '#cdc7eb'
const POLISHED_RIM = '#a296cc'
const MOSS_GREEN = '#58c46b'
const TUFT_BRIGHT = '#8ae06e'
const TUFT_DARK = '#3a9c5a'

export default b => {
  // 1. Main tall notched stone body resting flat on y = 0 (carved notch shelf on upper-left at y = 0.56 m!)
  b.slab([
    [-0.64, 0.00],
    [ 0.60, 0.00],
    [ 0.66, 0.38],
    [ 0.52, 0.98],
    [ 0.14, 1.15], // tall peak cleanly under 1.20 m
    [-0.14, 1.04],
    [-0.20, 0.58], // vertical wall of the notch
    [-0.56, 0.56], // horizontal shelf floor of the notch!
    [-0.68, 0.32],
  ], 0.92, 0.00, 0, 0.06, {ry: 0.08, c: [ROCK_DARK, ROCK_MID]})

  // Secondary fractured rear buttress for natural irregular 3D depth
  b.slab([
    [-0.50, 0.00],
    [ 0.46, 0.00],
    [ 0.54, 0.50],
    [ 0.22, 1.06],
    [-0.12, 0.92],
    [-0.46, 0.52],
    [-0.58, 0.22],
  ], 0.54, 0.02, 0, 0.44, {ry: -0.18, c: [ROCK_DARK, ROCK_LIGHT]})

  // Warm sandstone strata buttress tucked on the right flank
  b.slab([
    [0.10, 0.00],
    [0.64, 0.00],
    [0.68, 0.34],
    [0.48, 0.68],
    [0.16, 0.56],
  ], 0.52, 0.06, 0, -0.22, {ry: 0.26, c: [ROCK_DARK, ROCK_STRATA]})

  // 2. ONE FACE POLISHED BY WATER: broad, smooth, unobstructed pale water-worn face on the front (-z)
  b.slab([
    [-0.24, 0.06],
    [ 0.38, 0.04],
    [ 0.46, 0.48],
    [ 0.32, 0.96],
    [ 0.04, 1.06],
    [-0.18, 0.64],
  ], 0.14, 0.02, 0, -0.45, {rx: -0.10, ry: 0.10, c: [POLISHED_RIM, POLISHED_FACE]})

  // 3. Moss cushion & lively green tuft bursting out of the carved notch (y = 0.56 m)!
  b.box(0.36, 0.055, 0.46, -0.38, 0.58, -0.02, {ry: 0.08, c: MOSS_GREEN})
  tuft(b, -0.38, 0.60, -0.02, {
    count: 7,
    long: 0.46,
    wide: 0.095,
    lean: 0.58,
    c: [TUFT_DARK, TUFT_BRIGHT],
  })

  // Small moss cap on top crest
  b.box(0.28, 0.045, 0.36, 0.12, 1.11, 0.08, {rz: -0.18, ry: 0.08, c: MOSS_GREEN})
}
