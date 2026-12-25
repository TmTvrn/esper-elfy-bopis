// Grin Theatre — the crimson lacquered crown mask with three glowing golden eyes,
// wide concave heart face, rounded gilded horns growing from the shoulders, chin diamond,
// and soft 16-pleat warm linen collar with stamped hem signs.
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

const CROWN_LACQUER = {...LACQUER, wear: 0.1}
const DARK_LACQUER = {...LACQUER, a: '#3d0810', b: '#180306', wear: 0.1}
const CHIN_GLOW = {...BULB, k: [0.85]}
const WARM_PLEAT = {...PLEAT, a: '#f2d6a0', b: '#a8713a'}

const FACE_AT = [0.45, 6.55, -9.36]

export function build() {
  const s = new Set3('crown')

  // 1. Wide heart-shaped crimson lacquered mask face + dark hollow back + 3.6 cm raised gold edge band
  const {faceGeo, backGeo, goldLines} = buildMaskFace()
  s.add('enamel', faceGeo, {at: FACE_AT, smooth: 25, ...CROWN_LACQUER})
  s.add('enamel', backGeo, {at: FACE_AT, smooth: 30, ...DARK_LACQUER})
  for (const g of goldLines) s.add('brass', g, {at: FACE_AT, smooth: 35, ...GOLD})

  // Cast-brass mounting brackets on the back of the mask
  for (const [bx, by, rz] of [[-0.50, 0.25, 0.3], [0.50, 0.25, -0.3], [-0.36, -0.28, -0.3], [0.36, -0.28, 0.3]]) {
    const br = block(0.28, 0.08, 0.04, 0.008)
    br.rotateZ(rz)
    s.add('brass', br, {at: [FACE_AT[0] + bx, FACE_AT[1] + by, FACE_AT[2] - 0.16], smooth: 30, ...DARK_GOLD})
  }

  // 2. Rounded sculptural horns and side leaves growing seamlessly out of the wide face shoulders (wear: 0.1)
  const spines = [
    // Left upper crest wing growing directly out of the broad left shoulder
    {
      pts: [
        [-0.46, 0.56, -0.02, 0.25, 0.13],
        [-0.86, 0.76, -0.06, 0.23, 0.12],
        [-1.22, 0.86, -0.10, 0.15, 0.09],
        [-1.46, 0.82, -0.12, 0.04, 0.04],
      ],
      rim: 0.032,
      ball: 0.056,
    },
    // Right upper crest wing
    {
      pts: [
        [0.46, 0.56, -0.02, 0.25, 0.13],
        [0.84, 0.74, -0.06, 0.23, 0.12],
        [1.20, 0.82, -0.10, 0.15, 0.09],
        [1.44, 0.78, -0.12, 0.04, 0.04],
      ],
      rim: 0.032,
      ball: 0.056,
    },
    // Left grand swept horn growing smoothly out of the shoulder -> gold ball at [-1.48, 6.65]
    {
      pts: [
        [-0.64, 0.38, -0.02, 0.27, 0.15],
        [-1.08, 0.48, -0.06, 0.24, 0.14],
        [-1.50, 0.44, -0.10, 0.17, 0.11],
        [-1.80, 0.28, -0.13, 0.10, 0.08],
        [-1.93, 0.08, -0.14, 0.04, 0.04],
      ],
      rim: 0.036,
      ball: 0.078,
    },
    // Right grand swept horn -> gold ball at [2.27, 6.57]
    {
      pts: [
        [0.64, 0.36, -0.02, 0.27, 0.15],
        [1.06, 0.44, -0.06, 0.24, 0.14],
        [1.44, 0.38, -0.10, 0.17, 0.11],
        [1.70, 0.22, -0.13, 0.10, 0.08],
        [1.82, 0.02, -0.14, 0.04, 0.04],
      ],
      rim: 0.036,
      ball: 0.078,
    },
    // Left lower upturned ornamental side leaf growing from cheek
    {
      pts: [
        [-0.58, -0.10, -0.05, 0.19, 0.11],
        [-0.96, -0.18, -0.08, 0.16, 0.10],
        [-1.32, -0.16, -0.11, 0.11, 0.07],
        [-1.54, -0.06, -0.12, 0.035, 0.035],
      ],
      rim: 0.030,
      ball: 0.055,
    },
    // Right lower upturned ornamental side leaf
    {
      pts: [
        [0.58, -0.10, -0.05, 0.19, 0.11],
        [0.96, -0.20, -0.08, 0.16, 0.10],
        [1.30, -0.18, -0.11, 0.11, 0.07],
        [1.52, -0.08, -0.12, 0.035, 0.035],
      ],
      rim: 0.030,
      ball: 0.055,
    },
  ]

  for (const sp of spines) {
    const {bladeGeo, goldGeoms} = buildHornOrLeaf(sp.pts, {
      rimRadius: sp.rim,
      tipBall: sp.ball,
    })
    s.add('enamel', bladeGeo, {at: FACE_AT, smooth: 45, ...CROWN_LACQUER})
    for (const g of goldGeoms) s.add('brass', g, {at: FACE_AT, smooth: 35, ...GOLD})
  }

  // 3. Three glowing amber almond eyes (1 upright on forehead, 2 slanted below) in raised cast-gold rims
  const crownEyes = [
    {at: [0.46, 6.96, -9.15], turn: [0, 0, 0], rx: 0.145, ry: 0.30, rz: 0.09},
    {at: [0.04, 6.42, -9.18], turn: [0, -0.22, 0.44], rx: 0.155, ry: 0.28, rz: 0.09},
    {at: [0.87, 6.40, -9.18], turn: [0, 0.22, -0.44], rx: 0.155, ry: 0.28, rz: 0.09},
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

  // 4. Glowing gold diamond at the chin [0.44, 5.96, -9.14]
  const chinAt = [0.44, 5.96, -9.14]
  const diamond = new T.OctahedronGeometry(0.11, 0)
  diamond.scale(0.68, 1.25, 0.45)
  s.add('lamp', diamond, {at: chinAt, ...CHIN_GLOW})
  const bezel = new T.OctahedronGeometry(0.135, 0)
  bezel.scale(0.74, 1.32, 0.28)
  s.add('brass', bezel, {at: [chinAt[0], chinAt[1], chinAt[2] - 0.02], smooth: 35, ...GOLD})

  // 5. Soft, warm 16-pleat heavy-linen collar (smooth: 60) with stamped gold hem signs (no white patch)
  const collarAt = [0.44, 5.98, -9.35]
  const collarTurn = [-0.14, 0, 0]
  const {collarGeo, goldHem, stampedSigns} = buildPleatedCollar({
    folds: 16,
    subPerFold: 6,
    radSteps: 5,
    rInner: 0.26,
    rOuter: 1.50,
    yScale: 0.68,
    pleatDepth: 0.095,
    thick: 0.018,
  })
  s.add('cloth', collarGeo, {at: collarAt, turn: collarTurn, smooth: 60, ...WARM_PLEAT})
  s.add('brass', goldHem, {at: collarAt, turn: collarTurn, smooth: 35, ...GOLD})
  for (const sign of stampedSigns) s.add('brass', sign, {at: collarAt, turn: collarTurn, smooth: 35, ...GOLD})

  return {group: s.finish()}
}
