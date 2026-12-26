// Cast of Clockwork Garden: stylized alien watchmaker Keeper Tock & whimsical wind-up automaton companions
// Sprocket and Chime (zero Earth animals or humans).
import {Set3, T, PI, TAU, block, turned, tube, ring, ball, leaf} from '../../../style/pbr/kit.mjs'
import {
  BRASS,
  POLISHED_BRASS,
  COPPER,
  PORCELAIN,
  PLUM_ENAMEL,
  TEAL_ENAMEL,
  CORAL_ENAMEL,
  INK_ENAMEL,
  VELVET_PLUM,
  VELVET_TEAL,
  AMBER_CRYSTAL,
  EMERALD_CRYSTAL,
  LAMP_WARM,
  LAMP_MINT,
} from './looks.mjs'
import {addWindUpKey} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('cast')

  // ---- 1. Keeper Tock — Alien Horologist standing behind the main curved counter ----
  const kx = -3.72,
    kz = -2.25
  const km = new T.Matrix4().compose(new T.Vector3(kx, 0, kz), new T.Quaternion().setFromEuler(new T.Euler(0, PI / 2, 0, 'YXZ')), new T.Vector3(1, 1, 1))

  // Tailored plum-velvet bell coat & brass apron trim (y = 0 .. 1.18)
  s.add('velvet', turned([[0, 0], [0.34, 0], [0.32, 0.35], [0.26, 0.78], [0.22, 1.12], [0.14, 1.24], [0, 1.24]], 14), {
    matrix: km,
    smooth: 60,
    ...VELVET_PLUM,
  })
  // Teal velvet waistcoat front & brass buttons
  s.add('velvet', block(0.24, 0.44, 0.1, 0.03), {at: [0, 0.96, 0.16], matrix: km, smooth: 60, ...VELVET_TEAL})
  for (const by of [0.84, 0.96, 1.08]) {
    s.add('brass', ball(0.024, 1), {at: [0, by, 0.22], matrix: km, smooth: 45, ...POLISHED_BRASS})
  }
  // Ornate brass shoulder pauldrons & ruffled collar ring
  s.add('brass', ring(0.16, 0.032, {n: 16, m: 6}), {at: [0, 1.22, 0], turn: [PI / 2, 0, 0], matrix: km, smooth: 45, ...POLISHED_BRASS})

  // Articulated arms: left holding a gleaming brass wind-up key, right holding an inspection loupe
  s.add('velvet', tube([[-0.22, 1.14, 0], [-0.36, 0.98, 0.16], [-0.26, 1.06, 0.34]], 0.055, {n: 8, steps: 10}), {
    matrix: km,
    smooth: 60,
    ...VELVET_PLUM,
  })
  s.add('brass', ring(0.06, 0.018, {n: 12, m: 6}), {at: [-0.26, 1.06, 0.33], turn: [0.4, 0.2, 0], matrix: km, smooth: 40, ...POLISHED_BRASS})
  s.add('ceramic', ball(0.055, 1), {at: [-0.25, 1.07, 0.38], matrix: km, smooth: 60, ...PORCELAIN})
  addWindUpKey(s, {scale: 0.24, at: [kx + 0.4, 1.07, kz + 0.25], turn: [0.5, PI / 2 + 0.4, -0.35]})

  s.add('velvet', tube([[0.22, 1.14, 0], [0.36, 1.0, 0.15], [0.24, 1.12, 0.32]], 0.055, {n: 8, steps: 10}), {
    matrix: km,
    smooth: 60,
    ...VELVET_PLUM,
  })
  s.add('brass', ring(0.06, 0.018, {n: 12, m: 6}), {at: [0.24, 1.12, 0.31], turn: [0.4, -0.2, 0], matrix: km, smooth: 40, ...POLISHED_BRASS})
  s.add('ceramic', ball(0.055, 1), {at: [0.23, 1.13, 0.36], matrix: km, smooth: 60, ...PORCELAIN})

  // Animated Alien Head (pear-shaped porcelain-ivory head, 3 tuning-fork antennae, oversized glowing teal goggles)
  const head = s.part('keeperHead', [kx, 1.24, kz])
  head.rotation.y = PI / 2
  s.add('ceramic', turned([[0, 0], [0.11, 0.02], [0.19, 0.14], [0.21, 0.28], [0.16, 0.4], [0.08, 0.46], [0, 0.48]], 16), {
    into: 'keeperHead',
    smooth: 80,
    ...PORCELAIN,
  })
  // Brass horologist cap & 3 curved tuning-fork antennae
  s.add('enamel', turned([[0, 0], [0.18, 0.02], [0.15, 0.12], [0, 0.15]], 12), {at: [0, 0.38, 0], into: 'keeperHead', smooth: 40, ...TEAL_ENAMEL})
  for (const [ax, az, tilt] of [[-0.08, 0, -0.35], [0, -0.05, 0], [0.08, 0, 0.35]]) {
    s.add('brass', tube([[ax, 0.46, az], [ax * 1.8, 0.64, az], [ax * 2.1, 0.72, az + 0.03]], 0.014, {n: 6, steps: 8}), {
      into: 'keeperHead',
      smooth: 40,
      ...POLISHED_BRASS,
    })
    s.add('lamp', ball(0.032, 1), {at: [ax * 2.1, 0.73, az + 0.03], into: 'keeperHead', smooth: 50, ...LAMP_WARM})
  }
  // Oversized brass-rimmed compound goggles with glowing mint-teal lenses
  for (const side of [-1, 1]) {
    const gx = side * 0.088
    s.add('brass', ring(0.072, 0.02, {n: 16, m: 6}), {at: [gx, 0.24, 0.19], into: 'keeperHead', smooth: 45, ...POLISHED_BRASS})
    s.add('lamp', ball(0.058, 1), {at: [gx, 0.24, 0.17], size: [1, 1, 0.5], into: 'keeperHead', smooth: 60, ...LAMP_MINT})
  }
  // Small brass goggle bridge & smile-arc accent
  s.add('brass', block(0.08, 0.022, 0.03, 0.005), {at: [0, 0.25, 0.2], into: 'keeperHead', ...POLISHED_BRASS})

  // ---- 2. Sprocket — Whimsical Wind-Up Automaton Companion beside the West Planter ----
  const sx = -5.55,
    sz = -0.35
  const sprocket = s.part('sprocketBot', [sx, 0, sz])
  sprocket.rotation.y = 1.15 // faces toward center/camera

  // Three curved brass tripod feet
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3 + 0.5
    s.add('brass', tube([[Math.cos(a) * 0.12, 0.24, Math.sin(a) * 0.12], [Math.cos(a) * 0.24, 0.04, Math.sin(a) * 0.24]], 0.032, {n: 6, straight: true}), {
      into: 'sprocketBot',
      smooth: 40,
      ...BRASS,
    })
    s.add('brass', ball(0.048, 1), {at: [Math.cos(a) * 0.24, 0.045, Math.sin(a) * 0.24], into: 'sprocketBot', smooth: 40, ...POLISHED_BRASS})
  }
  // Faceted teal & coral enamel bell-body
  s.add('enamel', turned([[0, 0], [0.24, 0.04], [0.28, 0.22], [0.24, 0.44], [0.14, 0.56], [0, 0.6]], 10), {
    at: [0, 0.22, 0],
    into: 'sprocketBot',
    smooth: 0,
    ...TEAL_ENAMEL,
  })
  s.add('enamel', ring(0.27, 0.034, {n: 16, m: 6}), {at: [0, 0.44, 0], turn: [PI / 2, 0, 0], into: 'sprocketBot', smooth: 40, ...CORAL_ENAMEL})
  // Glowing amber optical cyclops lens eye
  s.add('brass', ring(0.11, 0.022, {n: 16, m: 6}), {at: [0, 0.56, 0.22], into: 'sprocketBot', smooth: 40, ...POLISHED_BRASS})
  s.add('lamp', ball(0.088, 1), {at: [0, 0.56, 0.2], size: [1, 1, 0.6], into: 'sprocketBot', smooth: 50, ...LAMP_WARM})
  s.add('enamel', ball(0.038, 1), {at: [0, 0.56, 0.25], into: 'sprocketBot', smooth: 40, ...INK_ENAMEL})
  // Miniature brass crown finial
  s.add('brass', turned([[0, 0], [0.08, 0.02], [0.05, 0.1], [0.09, 0.14], [0, 0.18]], 10), {at: [0, 0.8, 0], into: 'sprocketBot', smooth: 40, ...POLISHED_BRASS})

  // Animated spinning wind-up key on Sprocket's back
  const spKey = s.part('sprocketKey', [0, 0.5, -0.25])
  sprocket.add(spKey)
  addWindUpKey(s, {scale: 0.34, at: [0, 0, 0], turn: [-PI / 2, 0, 0], into: 'sprocketKey', look: POLISHED_BRASS})

  // ---- 3. Chime — Perched Musical Clockwork Orb-Sprite near the Marble Catch Bowl ----
  const chime = s.part('chimeSprite', [-1.75, 1.78, -4.15])
  chime.rotation.y = 0.7
  s.add('brass', ring(0.17, 0.02, {n: 18, m: 6}), {into: 'chimeSprite', smooth: 45, ...POLISHED_BRASS})
  s.add('brass', ring(0.17, 0.02, {n: 18, m: 6}), {turn: [0, PI / 2, 0], into: 'chimeSprite', smooth: 45, ...COPPER})
  s.add('crystal', ball(0.11, 1), {into: 'chimeSprite', smooth: 0, ...EMERALD_CRYSTAL})
  for (const side of [-1, 1]) {
    s.add('leaf', leaf(0.24, 0.11, 0.25, 4), {
      at: [side * 0.15, 0.04, 0],
      turn: [0.2, side * 1.1, -side * 0.75],
      into: 'chimeSprite',
      smooth: 70,
      ...AMBER_CRYSTAL,
    })
  }

  const group = s.finish()

  const tick = t => {
    head.rotation.y = PI / 2 + 0.22 * Math.sin(t * 0.7)
    head.rotation.z = 0.05 * Math.sin(t * 1.1)
    spKey.rotation.z = t * 1.25
    sprocket.position.y = 0.012 * Math.abs(Math.sin(t * 2.2))
    chime.position.y = 1.65 + 0.07 * Math.sin(t * 1.8)
    chime.rotation.y = 0.7 + 0.3 * Math.sin(t * 0.9)
  }

  return {group, tick}
}
