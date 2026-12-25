// Grin Theatre — the two-faced guardian mask (half violet calm + turquoise eye, half lacquer red sly + orange eye),
// curved jester-cap horns with gold balls, carved violet 4-finger hands gripping a 3-tube golden ring,
// gathered velvet curtains inside the ring, and pulsing eyes in tick(t).
import {Set3, T, block, slab, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {GOLD, DARK_GOLD, IRON, VELVET, LACQUER, VIOLET, WOOD} from './looks.mjs'
import {
  halfFaceShell,
  eyeHollowCup,
  taperedScroll,
  jesterHorn,
  addGrippingHand,
  ellipsePoints,
  gatheredRingCurtain,
} from './mask/sculpt.mjs'

export const ready = true

const GOLD_POLISHED = {...GOLD, a: '#f8cb6e', wear: 0.72}
const VIOLET_CLEAN = {...VIOLET, wear: 0.1}
const LACQUER_CLEAN = {...LACQUER, wear: 0.1}
const HOLLOW_BLACK = {a: '#07040a', b: '#020104', wear: 0, rough: 0.96}

/** Create one small almond glowing eye lens (fills ~1/3 of the deep black hollow) pulsing via `uGlow`. */
function makeLivingEye({at, turn, colorA, colorB}) {
  const geo = new T.SphereGeometry(0.115, 14, 10)
  geo.scale(1.25, 0.50, 0.36)
  const mat = new T.ShaderMaterial({
    uniforms: {
      uA: {value: new T.Color(colorA)},
      uB: {value: new T.Color(colorB)},
      uGlow: {value: 1.0},
    },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uA;
      uniform vec3 uB;
      uniform float uGlow;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float c = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        vec3 col = mix(uA, uB, pow(c, 1.35)) * (1.05 + 0.85 * pow(c, 2.0)) * uGlow;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  })
  const m = new T.Mesh(geo, mat)
  m.position.set(...at)
  m.rotation.set(...turn)
  return {mesh: m, mat}
}

/** Add a heavy brass clamp with 4 hex bolts wrapping all 3 tubes of the ring at angle `ang`. */
function addRingClamp(s, {cx, cy, cz, rx, ry, ang}) {
  const x = cx + Math.cos(ang) * rx
  const y = cy + Math.sin(ang) * ry
  const tx = -Math.sin(ang) * rx
  const ty = Math.cos(ang) * ry
  const rotZ = Math.atan2(ty, tx)

  s.add('brass', block(0.24, 0.48, 0.24, 0.018), {
    at: [x, y, cz],
    turn: [0, 0, rotZ],
    ...GOLD,
  })
  const nx = Math.cos(rotZ + PI / 2), ny = Math.sin(rotZ + PI / 2)
  const ux = Math.cos(rotZ), uy = Math.sin(rotZ)
  for (const du of [-0.075, 0.075]) {
    for (const dn of [-0.15, 0.15]) {
      s.add('steel', ball(0.026, 1), {
        at: [x + ux * du + nx * dn, y + uy * du + ny * dn, cz + 0.125],
        ...IRON,
      })
    }
  }
}

export function build() {
  const s = new Set3('mask')

  // ---------------------------------------------------------------------------
  // 1. GREAT GOLDEN RING at z = -9.6, middle [-7.35, 2.75], rx = 2.25, ry = 2.20
  // ---------------------------------------------------------------------------
  const cx = -7.35, cy = 2.75, cz = -9.6
  const rxOuter = 2.34, ryOuter = 2.29
  const rxMid = 2.20, ryMid = 2.15
  const rxInner = 2.06, ryInner = 2.01

  s.add('brass', tube(ellipsePoints(cx, cy, cz, rxOuter, ryOuter, 44), 0.088, {n: 10, steps: 48}), {smooth: 60, ...GOLD})
  s.add('brass', tube(ellipsePoints(cx, cy, cz - 0.02, rxMid, ryMid, 44), 0.056, {n: 8, steps: 48}), {smooth: 60, ...DARK_GOLD})
  s.add('brass', tube(ellipsePoints(cx, cy, cz, rxInner, ryInner, 44), 0.086, {n: 10, steps: 48}), {smooth: 60, ...GOLD})

  // Bright rubbed touch-wear sleeves on the inner tube at guest hand height (y ≈ 1.1..1.8)
  s.add(
    'brass',
    tube(ellipsePoints(cx, cy, cz + 0.008, rxInner, ryInner, 10, PI + 0.42, PI + 0.82), 0.090, {n: 8, steps: 10}),
    {smooth: 60, ...GOLD_POLISHED},
  )
  s.add(
    'brass',
    tube(ellipsePoints(cx, cy, cz + 0.008, rxInner, ryInner, 10, -0.82, -0.42), 0.090, {n: 8, steps: 10}),
    {smooth: 60, ...GOLD_POLISHED},
  )

  for (const deg of [8, 172, 212, 246, 294, 328]) {
    addRingClamp(s, {cx, cy, cz, rx: rxMid, ry: ryMid, ang: (deg * PI) / 180})
  }

  s.add('brass', ring(0.34, 0.072, {n: 18, m: 8}), {
    at: [-9.08, 4.98, cz],
    turn: [0, 0.14, 0],
    ...GOLD,
  })
  s.add('brass', block(0.18, 0.24, 0.18, 0.015), {
    at: [-8.84, 4.74, cz],
    turn: [0, 0, 0.65],
    ...GOLD,
  })

  // ---------------------------------------------------------------------------
  // 2. GATHERED VELVET CURTAIN inside the ring (keeps x in [-8.9, -5.9] up to y 3.6 free!)
  // ---------------------------------------------------------------------------
  s.add('velvet', gatheredRingCurtain(-1, {cx, cy, cz: -9.92}), {smooth: 40, ...VELVET})
  s.add('velvet', gatheredRingCurtain(1, {cx, cy, cz: -9.92}), {smooth: 40, ...VELVET})

  // ---------------------------------------------------------------------------
  // 3. TWO-FACED GUARDIAN MASK at z = -9.4, chin [-7.5, 4.33], width ~2.6, horn tips y = 6.6
  // ---------------------------------------------------------------------------
  const mx = -7.45, my = 5.25, mz = -9.38

  // Smooth sculpted cheeks & faces with low wear (0.1) so seams and outlines stay clean!
  s.add('enamel', halfFaceShell(-1), {at: [mx - 0.012, my, mz], smooth: 80, ...VIOLET_CLEAN})
  s.add('enamel', halfFaceShell(1), {at: [mx + 0.012, my, mz], smooth: 80, ...LACQUER_CLEAN})

  // Crisp narrow gold dividing ridge down the central seam between the two faces
  s.add(
    'brass',
    taperedScroll(
      [
        [mx, my + 0.62, mz + 0.44],
        [mx, my + 0.12, mz + 0.51],
        [mx, my - 0.48, mz + 0.46],
        [mx, my - 0.88, mz + 0.24],
      ],
      {maxR: 0.026, minR: 0.008, steps: 14},
    ),
    {smooth: 60, ...GOLD},
  )

  // Solid dark timber mounting back behind mask
  s.add('wood', block(1.85, 1.45, 0.14, 0.03), {at: [mx, my + 0.08, mz - 0.14], ...WOOD})

  // Crisp cut brow ridges & sleek tapered carved nose bridges (smooth: 0 for crisp cuts!)
  s.add(
    'enamel',
    tube(
      [
        [mx - 0.08, my + 0.28, mz + 0.46],
        [mx - 0.46, my + 0.35, mz + 0.47],
        [mx - 0.88, my + 0.20, mz + 0.33],
      ],
      0.060,
      {n: 5, steps: 6},
    ),
    VIOLET_CLEAN,
  )
  s.add(
    'enamel',
    tube(
      [
        [mx - 0.08, my + 0.26, mz + 0.48],
        [mx - 0.11, my - 0.10, mz + 0.58],
        [mx - 0.09, my - 0.36, mz + 0.55],
      ],
      0.066,
      {n: 5, steps: 5},
    ),
    VIOLET_CLEAN,
  )

  s.add(
    'enamel',
    tube(
      [
        [mx + 0.08, my + 0.24, mz + 0.46],
        [mx + 0.46, my + 0.43, mz + 0.47],
        [mx + 0.90, my + 0.33, mz + 0.32],
      ],
      0.060,
      {n: 5, steps: 6},
    ),
    LACQUER_CLEAN,
  )
  s.add(
    'enamel',
    tube(
      [
        [mx + 0.08, my + 0.24, mz + 0.48],
        [mx + 0.11, my - 0.10, mz + 0.58],
        [mx + 0.09, my - 0.36, mz + 0.55],
      ],
      0.066,
      {n: 5, steps: 5},
    ),
    LACQUER_CLEAN,
  )

  // Pointed curved jester-cap horns (NOT cat ears!) with crisp cuts (smooth: 0) & gold balls at tips
  const hornL = jesterHorn(-1)
  const hornR = jesterHorn(1)
  s.add('enamel', hornL.geo, {at: [mx, my, mz], ...VIOLET_CLEAN})
  s.add('enamel', hornR.geo, {at: [mx, my, mz], ...LACQUER_CLEAN})
  for (const [h, side] of [
    [hornL, -1],
    [hornR, 1],
  ]) {
    s.add('brass', ring(0.28, 0.034, {n: 12, m: 5}), {
      at: [mx + h.base[0], my + h.base[1], mz + h.base[2]],
      turn: [PI / 2 - 0.2, side * 0.35, 0],
      ...GOLD,
    })
    s.add('brass', ball(0.095, 2), {
      at: [mx + h.tip[0], my + h.tip[1] - 0.075, mz + h.tip[2]],
      ...GOLD,
    })
  }

  // Bolder tapering brushstroke gold scrollwork (swelling & thinning, raised 1.5–2 cm proud):
  // 1) Big curl on the violet forehead
  s.add(
    'brass',
    taperedScroll(
      [
        [mx - 0.08, my + 0.32, mz + 0.52],
        [mx - 0.26, my + 0.64, mz + 0.50],
        [mx - 0.64, my + 0.68, mz + 0.42],
        [mx - 0.84, my + 0.46, mz + 0.33],
        [mx - 0.66, my + 0.34, mz + 0.40],
      ],
      {maxR: 0.044, minR: 0.008, steps: 20},
    ),
    {smooth: 60, ...GOLD},
  )
  // 2) Big curl on the outer red cheek
  s.add(
    'brass',
    taperedScroll(
      [
        [mx + 0.56, my + 0.56, mz + 0.45],
        [mx + 0.88, my + 0.34, mz + 0.34],
        [mx + 0.92, my - 0.06, mz + 0.32],
        [mx + 0.72, my - 0.34, mz + 0.42],
        [mx + 0.54, my - 0.22, mz + 0.49],
      ],
      {maxR: 0.046, minR: 0.009, steps: 22},
    ),
    {smooth: 60, ...GOLD},
  )
  // 3) Tapering gold brushstroke line along the violet jaw
  s.add(
    'brass',
    taperedScroll(
      [
        [mx - 0.88, my - 0.02, mz + 0.32],
        [mx - 0.74, my - 0.42, mz + 0.39],
        [mx - 0.42, my - 0.72, mz + 0.40],
        [mx - 0.08, my - 0.88, mz + 0.28],
      ],
      {maxR: 0.036, minR: 0.008, steps: 16},
    ),
    {smooth: 60, ...GOLD},
  )
  // 4) Tapering gold brushstroke line along the red jaw
  s.add(
    'brass',
    taperedScroll(
      [
        [mx + 0.88, my - 0.02, mz + 0.32],
        [mx + 0.74, my - 0.42, mz + 0.39],
        [mx + 0.42, my - 0.72, mz + 0.40],
        [mx + 0.08, my - 0.88, mz + 0.28],
      ],
      {maxR: 0.036, minR: 0.008, steps: 16},
    ),
    {smooth: 60, ...GOLD},
  )

  // Aged wood cracks + prominent red cheek crack mended with a gleaming gold bow-tie wedge
  s.add(
    'wood',
    tube(
      [
        [mx - 0.56, my - 0.08, mz + 0.48],
        [mx - 0.52, my - 0.34, mz + 0.51],
        [mx - 0.44, my - 0.58, mz + 0.44],
      ],
      0.012,
      {n: 4, steps: 5},
    ),
    WOOD,
  )
  s.add(
    'wood',
    tube(
      [
        [mx + 0.46, my - 0.08, mz + 0.50],
        [mx + 0.40, my - 0.36, mz + 0.54],
        [mx + 0.32, my - 0.64, mz + 0.45],
      ],
      0.014,
      {n: 4, steps: 5},
    ),
    WOOD,
  )
  const wedgeGeo = slab(
    [
      [-0.14, -0.065],
      [-0.04, -0.03],
      [0.04, -0.03],
      [0.14, -0.065],
      [0.14, 0.065],
      [0.04, 0.03],
      [-0.04, 0.03],
      [-0.14, 0.065],
    ],
    0.032,
    0.006,
  )
  s.add('brass', wedgeGeo, {
    at: [mx + 0.40, my - 0.36, mz + 0.55],
    turn: [0.14, 0.25, -0.22],
    ...GOLD,
  })

  // DEEP BLACK ALMOND EYE HOLLOWS (~1.7x wider, 9 cm deep) with crisp rims & small 1/3 glowing eyes inside!
  const eyeHollowGeo = eyeHollowCup({rx: 0.35, ry: 0.16, depth: 0.09, segs: 22})
  // Left calm slanted hollow
  const leftEyeAt = [mx - 0.49, my + 0.11, mz + 0.38]
  const leftEyeTurn = [0.05, -0.22, -0.14]
  s.add('enamel', eyeHollowGeo, {at: leftEyeAt, turn: leftEyeTurn, ...HOLLOW_BLACK})
  s.add('steel', ring(0.35, 0.026, {n: 20, m: 5}), {
    at: [leftEyeAt[0], leftEyeAt[1], leftEyeAt[2] + 0.005],
    turn: leftEyeTurn,
    size: [1.0, 0.46, 1.0],
    ...IRON,
  })

  // Right sly slanted hollow
  const rightEyeAt = [mx + 0.49, my + 0.14, mz + 0.38]
  const rightEyeTurn = [0.05, 0.22, 0.20]
  s.add('enamel', eyeHollowGeo, {at: rightEyeAt, turn: rightEyeTurn, ...HOLLOW_BLACK})
  s.add('steel', ring(0.35, 0.026, {n: 20, m: 5}), {
    at: [rightEyeAt[0], rightEyeAt[1], rightEyeAt[2] + 0.005],
    turn: rightEyeTurn,
    size: [1.0, 0.46, 1.0],
    ...IRON,
  })

  // Small eerie glowing eyes recessed inside the deep black hollows (filling ~1/3 of each hollow!)
  const eyeL = makeLivingEye({
    at: [leftEyeAt[0] + 0.02, leftEyeAt[1] - 0.005, leftEyeAt[2] - 0.035],
    turn: leftEyeTurn,
    colorA: '#0ea8b0',
    colorB: '#98fff6',
  })
  const eyeR = makeLivingEye({
    at: [rightEyeAt[0] - 0.02, rightEyeAt[1] - 0.005, rightEyeAt[2] - 0.035],
    turn: rightEyeTurn,
    colorA: '#e03e08',
    colorB: '#ffc244',
  })
  s.own(eyeL.mesh)
  s.own(eyeR.mesh)

  // ---------------------------------------------------------------------------
  // 4. TWO FULL CARVED VIOLET HANDS gripping the ring at [-8.75, 3.96, -9.4] & [-5.76, 4.0, -9.4]
  // ---------------------------------------------------------------------------
  addGrippingHand(s, {at: [-8.75, 3.96, -9.42], side: -1, look: VIOLET_CLEAN})
  addGrippingHand(s, {at: [-5.76, 4.00, -9.42], side: 1, look: VIOLET_CLEAN})

  const group = s.finish()
  return {
    group,
    tick: t => {
      const wave = Math.sin(t * 1.4)
      eyeL.mat.uniforms.uGlow.value = 1.0 + 0.28 * wave
      eyeR.mat.uniforms.uGlow.value = 1.0 - 0.28 * wave
    },
  }
}
