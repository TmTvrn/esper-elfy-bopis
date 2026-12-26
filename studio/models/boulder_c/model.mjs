const ROCK_DEEP = '#241433'
const ROCK_DARK = '#442a5c'
const ROCK_MID = '#70498f'
const ROCK_LIGHT = '#9c6ebf'
const ROCK_STRATA = '#b87a62'
const MOSS_BRIGHT = '#5ec970'
const MOSS_MID = '#3c9c5a'

export default b => {
  // 1. Left broad leaning stone resting flat on y = 0, leaning inward toward +x to brace against the right stone
  b.slab([
    [-0.88, 0.00],
    [-0.22, 0.00],
    [-0.14, 0.34],
    [ 0.08, 0.56],
    [-0.28, 0.71],
    [-0.74, 0.58],
    [-0.90, 0.24],
  ], 0.72, 0, 0, -0.02, {ry: 0.12, c: [ROCK_DARK, ROCK_LIGHT]})

  // Secondary fractured cheek on the left stone
  b.slab([
    [-0.76, 0.00],
    [-0.28, 0.00],
    [-0.16, 0.44],
    [-0.58, 0.62],
    [-0.82, 0.30],
  ], 0.36, 0, 0, 0.26, {ry: -0.14, c: [ROCK_DARK, ROCK_MID]})

  // 2. Right leaning stone resting flat on y = 0, leaning inward toward -x onto the left stone
  b.slab([
    [ 0.24, 0.00],
    [ 0.84, 0.00],
    [ 0.88, 0.30],
    [ 0.64, 0.62],
    [ 0.22, 0.67],
    [ 0.02, 0.50],
    [ 0.14, 0.26],
  ], 0.66, 0, 0, 0.02, {ry: -0.16, c: [ROCK_DARK, ROCK_MID]})

  // Warm sandstone fracture buttress on the outer right face
  b.slab([
    [ 0.34, 0.00],
    [ 0.80, 0.00],
    [ 0.84, 0.28],
    [ 0.58, 0.54],
    [ 0.28, 0.38],
  ], 0.32, 0, 0, -0.24, {ry: -0.20, c: [ROCK_DARK, ROCK_STRATA]})

  // 3. Dark inner bevel faces lining the gap between the two leaning stones
  b.box(0.08, 0.42, 0.60, -0.14, 0.22, 0.00, {rz: -0.22, c: ROCK_DEEP})
  b.box(0.08, 0.40, 0.56,  0.16, 0.21, 0.02, {rz:  0.24, c: ROCK_DEEP})

  // 4. Moss caps on the top faces of both leaning stones
  b.box(0.54, 0.05, 0.52, -0.44, 0.64, -0.02, {rz: 0.22, ry: 0.12, c: MOSS_BRIGHT})
  b.box(0.40, 0.05, 0.46,  0.42, 0.64,  0.02, {rz: -0.14, ry: -0.16, c: MOSS_MID})

  // 5. Small companion stone tucked on the rear-right
  b.slab([
    [0.08, 0.00],
    [0.50, 0.00],
    [0.52, 0.20],
    [0.32, 0.32],
    [0.10, 0.22],
  ], 0.28, 0.05, 0, 0.34, {ry: 0.24, c: [ROCK_DARK, ROCK_LIGHT]})
}
