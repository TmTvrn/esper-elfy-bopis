const ROCK_DARK = '#442b5c'
const ROCK_MID = '#70498f'
const ROCK_LIGHT = '#9c6ebf'
const ROCK_STRATA = '#b87a62'
const MOSS_BRIGHT = '#5ec970'
const MOSS_MID = '#3c9c5a'
const CRYSTAL_LILAC = '#c28de6'
const CRYSTAL_PINK = '#f57eb8'

export default b => {
  // 1. Four big fractured stone slabs broken along one shared ~18° tilt (high on -x, sloping down toward +x)
  // Slab 1: largest central-back tilted monolith resting solidly on y = 0
  b.slab([
    [-1.18, 0.00],
    [ 1.05, 0.00],
    [ 1.15, 0.42],
    [ 0.72, 0.92],
    [-0.45, 1.32],
    [-1.02, 1.16],
    [-1.28, 0.48],
  ], 1.10, -0.05, 0, 0.14, {ry: 0.06, c: [ROCK_DARK, ROCK_MID]})

  // Slab 2: sheared front-left shoulder plate stepping forward along the same fracture tilt
  b.slab([
    [-1.22, 0.00],
    [ 0.32, 0.00],
    [ 0.48, 0.45],
    [ 0.12, 0.88],
    [-0.78, 1.16],
    [-1.25, 0.72],
  ], 0.72, -0.10, 0, -0.48, {ry: -0.08, c: [ROCK_MID, ROCK_LIGHT]})

  // Slab 3: lower-right fractured shelf split off along the same tilt plane
  b.slab([
    [-0.15, 0.00],
    [ 1.24, 0.00],
    [ 1.32, 0.34],
    [ 0.96, 0.68],
    [ 0.10, 0.92],
    [-0.22, 0.50],
  ], 0.86, 0.04, 0, -0.34, {ry: 0.10, c: [ROCK_DARK, ROCK_STRATA]})

  // Slab 4: rear buttress slab completing the back silhouette along the same cleavage angle
  b.slab([
    [-0.88, 0.00],
    [ 0.82, 0.00],
    [ 0.94, 0.56],
    [ 0.25, 1.02],
    [-0.62, 1.22],
    [-0.96, 0.64],
  ], 0.58, 0.05, 0, 0.64, {ry: -0.05, c: [ROCK_DARK, ROCK_MID]})

  // 2. Moss ONLY on the tilted top faces of the slabs!
  b.box(1.18, 0.055, 0.92, -0.06, 1.13, 0.16, {rz: -0.32, ry: 0.06, c: MOSS_BRIGHT})
  b.box(0.84, 0.050, 0.54, -0.44, 1.03, -0.46, {rz: -0.30, ry: -0.08, c: MOSS_MID})
  b.box(0.74, 0.048, 0.60, 0.54, 0.81, -0.32, {rz: -0.28, ry: 0.10, c: MOSS_BRIGHT})

  // 3. Small fractured stones resting flat at the foot (exact y = 0) + mineral crystal shards
  b.box(0.38, 0.22, 0.32, -1.06, 0.11, -0.78, {ry: 0.42, c: ROCK_MID})
  b.box(0.28, 0.16, 0.24, -0.68, 0.08, -0.88, {ry: -0.35, c: ROCK_DARK})
  b.box(0.36, 0.20, 0.28,  0.96, 0.10,  0.76, {ry: 0.55, c: ROCK_MID})
  b.box(0.26, 0.14, 0.22,  1.22, 0.07, -0.66, {ry: -0.48, c: ROCK_LIGHT})

  // Tiny faceted amethyst & rose crystal shards tucked at the front-right foot
  b.cyl(0.11, 0.44, 0.88, 0.26, -0.78, {r2: 0.02, n: 5, rz: -0.22, rx: 0.18, c: CRYSTAL_LILAC})
  b.cyl(0.07, 0.28, 1.04, 0.18, -0.72, {r2: 0.015, n: 4, rz: -0.42, c: CRYSTAL_PINK})
}
