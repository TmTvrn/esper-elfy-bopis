// Grin Theatre — wide dark-timber stage with carved gem-and-leaf front,
// five horizontal ribbed-cage brass footlights, and waisted harlequin drum.
import {Set3, block, ball} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, WOOD, VIOLET, PLEAT, BULB} from './looks.mjs'
import {
  buildDiamondField,
  buildCarvedLeaves,
  buildFootlight,
  buildStageDrum,
} from './stage/shapes.mjs'

export const ready = true

// Shared material palettes (11 meshes total — well under 16-mesh budget)
const STAGE_WOOD = {...WOOD, a: '#5e3722', b: '#26130a', c: '#866040', k: [0.36], wear: 0.45}
const WORN_DECK = {...WOOD, a: '#7c5030', b: '#381e0e', c: '#b08658', k: [0.36], wear: 0.68}
const FRONT_RED = {a: '#5a0c1a', b: '#200308', c: '#7a1626', wear: 0.3, rough: 0.2}
// Cut red gem per lead's recipe: crystal with k: [0.8, 1, 1], smooth: 0, wear: 0
const RUBY_GEM = {a: '#e01a20', b: '#5a0408', c: '#ff8a70', k: [0.8, 1, 1], wear: 0}
const FOOT_GLOW = {...BULB, a: '#ffaa2c', c: '#ffe8a0', k: [1.35]}
const FOOT_GLASS = {a: '#fff2d8', b: '#d8a860', c: '#ffffff', k: [0.12]}
const DRUM_VIOLET = {...VIOLET, a: '#62488e', b: '#261844', wear: 0.35}
const DRUM_CREAM = {...PLEAT, a: '#ebd8b2', b: '#9a7e56'}
const DRUM_SKIN = {a: '#84d6ce', b: '#387674', c: '#d8faf4', wear: 0.3}

// Measured footlight X positions at z = -9.4, y = 0.83
const FOOTLIGHT_XS = [-3.52, -2.25, -0.58, 1.36, 4.65]

export function build() {
  const s = new Set3('stage')

  // 1. Stage Deck & Timber Body (top y = 0.65, foot y = 0, running back to z = -12.4)
  const mainW = 11.95
  const mainX = (-4.35 + 7.60) * 0.5
  const mainD = 3.30
  const mainZ = (-9.10 + -12.40) * 0.5
  s.add('wood', block(mainW, 0.65, mainD, 0.015), {at: [mainX, 0.325, mainZ], along: 'x', smooth: 20, ...STAGE_WOOD})

  // Left step-back wing of the stage
  const leftW = 0.95
  const leftX = (-5.25 + -4.30) * 0.5
  const leftD = 3.04
  const leftZ = (-9.36 + -12.40) * 0.5
  s.add('wood', block(leftW, 0.65, leftD, 0.015), {at: [leftX, 0.325, leftZ], along: 'x', smooth: 20, ...STAGE_WOOD})

  // Worn paler timber path on the stage deck leading toward the podium
  s.add('wood', block(5.4, 0.016, 2.5, 0.005), {at: [0.35, 0.648, -10.45], along: 'x', smooth: 20, ...WORN_DECK})

  // 2. Carved Stage Front (dark red panel between two gold moldings, cut ruby gems in gold bezels, carved gold leaves)
  s.add('enamel', block(mainW, 0.46, 0.06, 0.01), {at: [mainX, 0.33, -9.09], smooth: 20, ...FRONT_RED})
  s.add('brass', block(mainW + 0.08, 0.095, 0.14, 0.022), {at: [mainX, 0.608, -9.07], smooth: 35, ...GOLD})
  s.add('brass', block(mainW + 0.08, 0.10, 0.14, 0.022), {at: [mainX, 0.05, -9.07], smooth: 35, ...GOLD})

  // Gold edge screws along the top front lip
  for (let sx = -4.1; sx <= 7.3; sx += 0.48) {
    s.add('brass', ball(0.014, 0), {at: [sx, 0.656, -9.05], smooth: 35, ...GOLD})
  }

  // Left step-back front (x = -5.25..-4.35, z = -9.36) + return cheek at x = -4.35
  s.add('enamel', block(leftW, 0.46, 0.06, 0.01), {at: [leftX, 0.33, -9.35], smooth: 20, ...FRONT_RED})
  s.add('brass', block(leftW + 0.06, 0.095, 0.14, 0.022), {at: [leftX, 0.608, -9.33], smooth: 35, ...GOLD})
  s.add('brass', block(leftW + 0.06, 0.10, 0.14, 0.022), {at: [leftX, 0.05, -9.33], smooth: 35, ...GOLD})
  s.add('brass', block(0.10, 0.65, 0.32, 0.018), {at: [-4.35, 0.325, -9.21], smooth: 35, ...GOLD})

  // Red cut diamond gems in gold bezels aligned directly to target.webp, with wavy gold stems & carved leaves between them
  const diamondXs = [-4.05, -2.05, -0.45, 1.25, 2.90, 4.50, 5.95, 7.30]
  for (let i = 0; i < diamondXs.length; i++) {
    const dx = diamondXs[i]
    const {gem, bezel} = buildDiamondField({w: 0.29, h: 0.36})
    s.add('crystal', gem, {at: [dx, 0.33, -9.05], smooth: 0, ...RUBY_GEM})
    s.add('brass', bezel, {at: [dx, 0.33, -9.06], smooth: 35, ...GOLD})

    if (i < diamondXs.length - 1) {
      const midX = (dx + diamondXs[i + 1]) * 0.5
      const span = diamondXs[i + 1] - dx
      for (const g of buildCarvedLeaves(span)) {
        s.add('brass', g, {at: [midX, 0.33, -9.06], smooth: 60, ...GOLD})
      }
    }
  }
  const leftField = buildDiamondField({w: 0.26, h: 0.34})
  s.add('crystal', leftField.gem, {at: [-4.80, 0.33, -9.31], smooth: 0, ...RUBY_GEM})
  s.add('brass', leftField.bezel, {at: [-4.80, 0.33, -9.32], smooth: 35, ...GOLD})

  // 3. The Five Horizontal Ribbed-Cage Brass Footlights (z = -9.4, y = 0.83)
  const footlight = buildFootlight({w: 0.64, r: 0.205})
  for (let i = 0; i < FOOTLIGHT_XS.length; i++) {
    const fx = FOOTLIGHT_XS[i]
    const yaw = (0.35 - fx) * 0.025
    const at = [fx, 0.83, -9.40]
    const turn = [0.16, yaw, 0]

    for (const g of footlight.gold) s.add('brass', g, {at, turn, smooth: 35, ...GOLD})
    for (const g of footlight.dark) s.add('brass', g, {at, turn, smooth: 35, ...DARK_GOLD})
    s.add('lamp', footlight.lampCore, {at, turn, smooth: 60, ...FOOT_GLOW})
    s.add('glass', footlight.glassFront, {at, turn, smooth: 60, ...FOOT_GLASS})
  }

  // 4. Waisted Harlequin Drum at [-3.88, 0, -8.6], 1.05 m high (safely behind z = -8.3!)
  const drumAt = [-3.88, 0, -8.60]
  const drum = buildStageDrum({height: 1.05, rEnd: 0.25, rWaist: 0.215, segs: 8})
  for (const g of drum.violet) s.add('enamel', g, {at: drumAt, smooth: 35, ...DRUM_VIOLET})
  for (const g of drum.cream) s.add('cloth', g, {at: drumAt, smooth: 35, ...DRUM_CREAM})
  for (const g of drum.gold) s.add('brass', g, {at: drumAt, smooth: 35, ...GOLD})
  s.add('vinyl', drum.skin, {at: drumAt, smooth: 50, ...DRUM_SKIN})

  return {group: s.finish()}
}
