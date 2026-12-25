// Grin Theatre — the crimson lacquered crown mask with three glowing golden eyes,
// swept gilded horns and side leaves, chin diamond, and 20-fold pleated paper collar.
import {Set3, T, block} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, LACQUER, BULB, PLEAT} from './looks.mjs'
import {
  buildMaskFace,
  buildHornOrLeaf,
  buildCrownEye,
  makeCrownIrisMaterial,
  buildPleatedCollar,
} from './crown/shapes.mjs'

export const ready = true

const DARK_LACQUER = {...LACQUER, a: '#3d0810', b: '#180306', wear: 0.2}
const CHIN_GLOW = {...BULB, k: [0.85]}
const BRIGHT_PLEAT = {...PLEAT, a: '#f7e5be', b: '#885828', c: '#fff8e4'}
const PATCH_PAPER = {...PLEAT, a: '#efe0be', b: '#82562a'}

// Face center at [0.45, 6.55, -9.36]:
// tip above middle eye [0.48, 7.50], chin [0.44, 5.70],
// left horn [-1.48, 6.97], right horn [2.25, 6.78], collar bottom [0.42, 4.97].
const FACE_AT = [0.45, 6.55, -9.36]

export function build() {
  const s = new Set3('crown')

  // 1. Sculpted heart-shaped crimson lacquered mask face + dark hollow back + fine gold plane lines
  const {faceGeo, backGeo, goldLines} = buildMaskFace()
  s.add('enamel', faceGeo, {at: FACE_AT, smooth: 20, ...LACQUER})
  s.add('enamel', backGeo, {at: FACE_AT, smooth: 30, ...DARK_LACQUER})
  for (const g of goldLines) s.add('brass', g, {at: FACE_AT, smooth: 35, ...GOLD})

  // Cast-brass mounting brackets on the back of the mask
  for (const [bx, by, rz] of [[-0.45, 0.25, 0.3], [0.45, 0.25, -0.3], [-0.36, -0.28, -0.3], [0.36, -0.28, 0.3]]) {
    const br = block(0.28, 0.08, 0.04, 0.008)
    br.rotateZ(rz)
    s.add('brass', br, {at: [FACE_AT[0] + bx, FACE_AT[1] + by, FACE_AT[2] - 0.16], smooth: 30, ...DARK_GOLD})
  }

  // 2. Two large swept horns + two ornamental side leaves on each side (aligned directly to target.webp)
  const spines = [
    // Left upper crest wing (sweeps high & outward above the big horn)
    {
      pts: [
        [-0.36, 0.58, -0.10, 0.24],
        [-0.78, 0.78, -0.13, 0.22],
        [-1.18, 0.88, -0.15, 0.14],
        [-1.44, 0.82, -0.16, 0.03],
      ],
      rim: 0.032,
      ball: 0.058,
    },
    // Right upper crest wing
    {
      pts: [
        [0.36, 0.58, -0.10, 0.24],
        [0.76, 0.76, -0.13, 0.22],
        [1.16, 0.84, -0.15, 0.14],
        [1.42, 0.78, -0.16, 0.03],
      ],
      rim: 0.032,
      ball: 0.058,
    },
    // Left grand swept horn -> tip [-1.48, 6.97] (local [-1.93, +0.42] arching down to gold ball at B6)
    {
      pts: [
        [-0.58, 0.30, -0.10, 0.25],
        [-1.02, 0.44, -0.13, 0.22],
        [-1.46, 0.44, -0.15, 0.16],
        [-1.78, 0.28, -0.16, 0.10],
        [-1.93, 0.08, -0.15, 0.03],
      ],
      rim: 0.036,
      ball: 0.078,
    },
    // Right grand swept horn -> tip [2.25, 6.78] (local [+1.80, +0.23] arching down to gold ball at B9)
    {
      pts: [
        [0.58, 0.28, -0.10, 0.25],
        [1.00, 0.40, -0.13, 0.22],
        [1.40, 0.38, -0.15, 0.16],
        [1.68, 0.22, -0.16, 0.10],
        [1.82, 0.02, -0.15, 0.03],
      ],
      rim: 0.036,
      ball: 0.078,
    },
    // Left lower upturned ornamental side leaf (curls gracefully outward-up above the collar)
    {
      pts: [
        [-0.56, -0.14, -0.11, 0.18],
        [-0.94, -0.20, -0.13, 0.16],
        [-1.30, -0.18, -0.15, 0.11],
        [-1.54, -0.06, -0.14, 0.03],
      ],
      rim: 0.030,
      ball: 0.055,
    },
    // Right lower upturned ornamental side leaf
    {
      pts: [
        [0.56, -0.14, -0.11, 0.18],
        [0.94, -0.22, -0.13, 0.16],
        [1.28, -0.20, -0.15, 0.11],
        [1.52, -0.08, -0.14, 0.03],
      ],
      rim: 0.030,
      ball: 0.055,
    },
  ]

  for (const sp of spines) {
    const {bladeGeo, goldGeoms} = buildHornOrLeaf(sp.pts, {
      thickness: 0.072,
      rimRadius: sp.rim,
      tipBall: sp.ball,
    })
    s.add('enamel', bladeGeo, {at: FACE_AT, smooth: 35, ...LACQUER})
    for (const g of goldGeoms) s.add('brass', g, {at: FACE_AT, smooth: 35, ...GOLD})
  }

  // 3. Three glowing amber almond eyes (1 upright on forehead, 2 slanted below) in raised cast-gold rims
  const crownEyes = [
    {at: [0.46, 6.96, -9.17], turn: [0, 0, 0], rx: 0.145, ry: 0.30, rz: 0.09},
    {at: [0.06, 6.42, -9.20], turn: [0, -0.24, 0.44], rx: 0.155, ry: 0.28, rz: 0.09},
    {at: [0.85, 6.40, -9.20], turn: [0, 0.24, -0.44], rx: 0.155, ry: 0.28, rz: 0.09},
  ]
  const irisMat = makeCrownIrisMaterial()
  for (let i = 0; i < crownEyes.length; i++) {
    const ce = crownEyes[i]
    const {eyeGeo, rimGeo} = buildCrownEye({rx: ce.rx, ry: ce.ry, rz: ce.rz, rimR: 0.034})
    s.add('brass', rimGeo, {at: ce.at, turn: ce.turn, smooth: 35, ...GOLD})

    const eyeMesh = new T.Mesh(eyeGeo, irisMat)
    eyeMesh.name = `crown_eye_${i}`
    eyeMesh.position.set(...ce.at)
    eyeMesh.rotation.set(ce.turn[0], ce.turn[1], ce.turn[2], 'YXZ')
    s.own(eyeMesh)
  }

  // 4. Glowing gold diamond at the chin [0.44, 5.96, -9.16]
  const chinAt = [0.44, 5.96, -9.16]
  const diamond = new T.OctahedronGeometry(0.11, 0)
  diamond.scale(0.68, 1.25, 0.45)
  s.add('lamp', diamond, {at: chinAt, ...CHIN_GLOW})
  const bezel = new T.OctahedronGeometry(0.135, 0)
  bezel.scale(0.74, 1.32, 0.28)
  s.add('brass', bezel, {at: [chinAt[0], chinAt[1], chinAt[2] - 0.02], smooth: 35, ...GOLD})

  // 5. Wide 20-fold pleated stiff paper collar hanging under the chin (tilted slightly forward to catch warm light)
  const collarAt = [0.44, 5.98, -9.35]
  const collarTurn = [-0.14, 0, 0]
  const {collarGeo, goldHem, patchGeo, stitches} = buildPleatedCollar({
    folds: 20,
    rInner: 0.26,
    rOuter: 1.50,
    yScale: 0.68,
    pleatDepth: 0.10,
    thick: 0.015,
  })
  s.add('cloth', collarGeo, {at: collarAt, turn: collarTurn, smooth: 0, ...BRIGHT_PLEAT})
  s.add('brass', goldHem, {at: collarAt, turn: collarTurn, smooth: 35, ...GOLD})
  s.add('cloth', patchGeo, {at: collarAt, turn: collarTurn, smooth: 0, ...PATCH_PAPER})
  for (const st of stitches) s.add('brass', st, {at: collarAt, turn: collarTurn, smooth: 30, ...DARK_GOLD})

  return {group: s.finish()}
}
