// Grin Theatre — the crimson lacquered crown mask with three glowing golden eyes,
// wide concave heart face, rounded gilded horns growing from the shoulders, chin diamond,
// and soft 16-pleat warm linen collar with stamped hem signs.
import {Set3, T} from '../../../style/pbr/kit.mjs'
import {GOLD, BULB, PLEAT} from './looks.mjs'
import {buildCrownEye, makeCrownIrisMaterial, buildPleatedCollar} from './crown/shapes.mjs'
import {addCrown} from './crown/face.mjs'

export const ready = true

const CHIN_GLOW = {...BULB, k: [0.85]}
const WARM_PLEAT = {...PLEAT, a: '#fbe2b0', b: '#b8824a'}

export function build() {
  const s = new Set3('crown')

  const {eyes, chin: chinAt} = addCrown(s)
  const irisMat = makeCrownIrisMaterial()
  eyes.forEach(({at, turn, size: [rx, ry]}, i) => {
    // the iris is painted for one size of eye, so each is that size and scaled
    const {eyeGeo} = buildCrownEye({rx: 0.145, ry: 0.3, rz: 0.1}), {rimGeo} = buildCrownEye({rx, ry, rimR: 0.034})
    s.add('brass', rimGeo, {at, turn, smooth: 60, ...GOLD})
    const eye = new T.Mesh(eyeGeo, irisMat)
    eye.name = `crown_eye_${i}`
    eye.position.set(...at)
    eye.rotation.set(...turn, 'YXZ')
    eye.scale.set(rx / 0.145, ry / 0.3, 1)
    s.own(eye)
  })

  // 4. Glowing gold diamond at the chin [0.44, 5.96, -9.14]
  const diamond = new T.OctahedronGeometry(0.11, 0)
  diamond.scale(0.68, 1.25, 0.45)
  s.add('lamp', diamond, {at: chinAt, ...CHIN_GLOW})
  const bezel = new T.OctahedronGeometry(0.135, 0)
  bezel.scale(0.74, 1.32, 0.28)
  s.add('brass', bezel, {at: [chinAt[0], chinAt[1], chinAt[2] - 0.02], smooth: 35, ...GOLD})

  // 5. Soft, warm 16-pleat heavy-linen collar (smooth: 60) with stamped gold hem signs (no white patch)
  const collarAt = [0.44, 6.02, -9.62]
  const collarTurn = [-0.14, 0, 0]
  const {collarGeo, goldHem, stampedSigns} = buildPleatedCollar({
    folds: 19,
    subPerFold: 6,
    radSteps: 5,
    rInner: 0.26,
    rOuter: 1.66,
    yScale: 0.74,
    pleatDepth: 0.11,
    thick: 0.022,
  })
  s.add('cloth', collarGeo, {at: collarAt, turn: collarTurn, smooth: 60, ...WARM_PLEAT})
  s.add('brass', goldHem, {at: collarAt, turn: collarTurn, smooth: 35, ...GOLD})
  for (const sign of stampedSigns) s.add('brass', sign, {at: collarAt, turn: collarTurn, smooth: 35, ...GOLD})

  return {group: s.finish()}
}
