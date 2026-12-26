// Big Tick Pendulum: monumental brass & enamel swinging pendulum clockwork tower with ornate escapement & glowing gears.
import {Set3, T, PI, TAU, block, turned, slab, tube, ring, ball} from '../../../style/pbr/kit.mjs'
import {
  BRASS,
  POLISHED_BRASS,
  AGED_BRASS,
  COPPER,
  PLINTH_STONE,
  TEAL_ENAMEL,
  CORAL_ENAMEL,
  PLUM_ENAMEL,
  IVORY_ENAMEL,
  INK_ENAMEL,
  AMBER_CRYSTAL,
  EMERALD_CRYSTAL,
  RUBY_CRYSTAL,
  LAMP_WARM,
  LAMP_AMBER,
} from './looks.mjs'
import {addGear, addEscapement, addClockFace} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('pendulum')

  // Positioned heroically in the west-south focal zone, angled gently toward the room center & camera
  const bx = -6.05,
    bz = 1.45,
    yaw = 1.22 // faces roughly +x / -z toward camera at [0, 1.57, 0]

  const m = new T.Matrix4().compose(new T.Vector3(bx, 0, bz), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0, 'YXZ')), new T.Vector3(1, 1, 1))
  const root = s.part('bigTickRoot', [bx, 0, bz])
  root.rotation.y = yaw

  // ---- 1. Stepped octagonal plum & brass plinth ----
  s.add('stone', turned([[0, 0], [1.28, 0], [1.24, 0.16], [1.08, 0.2], [1.04, 0.38], [0.92, 0.42], [0, 0.42]], 8), {
    matrix: m,
    smooth: 0,
    ...PLINTH_STONE,
  })
  s.add('brass', ring(1.16, 0.036, {n: 22, m: 6}), {at: [0, 0.17, 0], turn: [PI / 2, 0, 0], matrix: m, smooth: 40, ...POLISHED_BRASS})
  s.add('brass', ring(0.98, 0.034, {n: 22, m: 6}), {at: [0, 0.4, 0], turn: [PI / 2, 0, 0], matrix: m, smooth: 40, ...POLISHED_BRASS})

  // Brass corner bollards & jewel finials around front of plinth
  for (let i = 0; i < 6; i++) {
    const a = ((i - 2.5) * PI) / 4.2
    const rx = Math.sin(a) * 1.12,
      rz = Math.cos(a) * 1.12
    s.add('brass', turned([[0, 0], [0.055, 0], [0.04, 0.12], [0.035, 0.62], [0.06, 0.68], [0, 0.72]], 8), {
      at: [rx, 0.16, rz],
      matrix: m,
      smooth: 40,
      ...BRASS,
    })
    s.add('crystal', ball(0.045, 1), {at: [rx, 0.92, rz], matrix: m, smooth: 0, ...(i % 2 ? RUBY_CRYSTAL : AMBER_CRYSTAL)})
  }

  // ---- 2. Twin fluted brass & teal-enamel tower columns ----
  for (const side of [-1, 1]) {
    const cx = side * 0.82
    // Column base pedestal
    s.add('enamel', block(0.32, 0.44, 0.34, 0.025), {at: [cx, 0.62, 0], matrix: m, ...PLUM_ENAMEL})
    s.add('brass', block(0.36, 0.07, 0.38, 0.012), {at: [cx, 0.86, 0], matrix: m, ...POLISHED_BRASS})
    // Main fluted shaft
    s.add('enamel', turned([[0, 0], [0.13, 0], [0.115, 2.55], [0.14, 2.65], [0, 2.65]], 12), {
      at: [cx, 0.88, 0],
      matrix: m,
      smooth: 35,
      ...TEAL_ENAMEL,
    })
    // Decorative brass band collars along shaft
    for (const cy of [1.45, 2.2, 2.95, 3.45]) {
      s.add('brass', ring(0.135, 0.026, {n: 14, m: 6}), {at: [cx, cy, 0], turn: [PI / 2, 0, 0], matrix: m, smooth: 40, ...POLISHED_BRASS})
    }
    // Column capital
    s.add('brass', turned([[0, 0], [0.14, 0], [0.22, 0.16], [0.24, 0.24], [0, 0.24]], 10), {
      at: [cx, 3.48, 0],
      matrix: m,
      smooth: 35,
      ...BRASS,
    })
    // Side finial spire
    s.add('brass', turned([[0, 0], [0.1, 0], [0.06, 0.26], [0.08, 0.34], [0.02, 0.54], [0, 0.58]], 10), {
      at: [cx, 3.72, 0],
      matrix: m,
      smooth: 40,
      ...POLISHED_BRASS,
    })
    s.add('lamp', ball(0.065, 1), {at: [cx, 4.32, 0], matrix: m, smooth: 50, ...LAMP_AMBER})
  }

  // ---- 3. Ornate sunburst escapement arch & clockwork crown ----
  s.add('brass', ring(0.84, 0.075, {n: 22, m: 6, arc: PI}), {at: [0, 3.55, 0], matrix: m, smooth: 45, ...POLISHED_BRASS})
  s.add('enamel', ring(0.73, 0.042, {n: 20, m: 6, arc: PI}), {at: [0, 3.55, 0], matrix: m, smooth: 45, ...TEAL_ENAMEL})
  // Bridge cross-beam carrying the pendulum axle
  s.add('brass', block(1.88, 0.14, 0.26, 0.02), {at: [0, 3.58, 0], matrix: m, ...AGED_BRASS})
  s.add('enamel', block(1.74, 0.08, 0.28, 0.015), {at: [0, 3.58, 0], matrix: m, ...PLUM_ENAMEL})

  // Crown clock dial mounted above the arch
  addClockFace(s, {R: 0.44, depth: 0.1, at: [0, 3.92, 0.12], into: 'bigTickRoot', hourAng: 0.55, minAng: 2.35})
  // Sunburst brass rays radiating behind the crown dial
  for (let i = 0; i < 11; i++) {
    const a = -PI * 0.15 + (i * PI * 1.3) / 10
    const ray = slab([[-0.032, 0], [0, 0.32], [0.032, 0]], 0.028, 0.004)
    ray.translate(0, 0.44, 0.04)
    ray.rotateZ(a - PI / 2)
    s.add('brass', ray, {at: [0, 3.92, 0], matrix: m, ...POLISHED_BRASS})
  }

  // Glowing crystal back-lantern inside the arch behind the gear train
  s.add('lamp', ball(0.24, 2), {at: [0, 3.55, -0.14], matrix: m, smooth: 50, ...LAMP_WARM})

  // ---- 4. Animated upper escapement & meshing gears ----
  const gearMain = s.part('bigTickGearMain', [0, 3.58, -0.02])
  root.add(gearMain)
  addEscapement(s, 'brass', POLISHED_BRASS, {R: 0.54, teeth: 16, depth: 0.04, into: 'bigTickGearMain'})

  const gearL = s.part('bigTickGearL', [-0.52, 3.16, -0.04])
  root.add(gearL)
  addGear(s, 'brass', COPPER, {R: 0.28, teeth: 12, depth: 0.038, spokes: 4, into: 'bigTickGearL'})

  const gearR = s.part('bigTickGearR', [0.52, 3.16, -0.04])
  root.add(gearR)
  addGear(s, 'brass', BRASS, {R: 0.28, teeth: 12, depth: 0.038, spokes: 4, into: 'bigTickGearR'})

  // ---- 5. Monumental Swinging Pendulum Arm & Awake Sun-Bob ----
  const arm = s.part('bigTickArm', [0, 3.58, 0.06])
  root.add(arm)

  // Dual brass lyre rods descending to bob at y = -2.35
  for (const sx of [-0.075, 0.075]) {
    s.add('brass', tube([[sx * 0.6, 0, 0], [sx, -1.1, 0], [sx * 1.4, -2.0, 0]], 0.022, {n: 8, steps: 8}), {
      into: 'bigTickArm',
      smooth: 40,
      ...POLISHED_BRASS,
    })
  }
  // Center decorative brass rod & collar rings
  s.add('brass', tube([[0, 0, 0], [0, -2.1, 0]], 0.028, {n: 8, straight: true}), {into: 'bigTickArm', smooth: 40, ...BRASS})
  for (const ry of [-0.65, -1.35, -1.85]) {
    s.add('brass', block(0.24, 0.055, 0.06, 0.01), {at: [0, ry, 0], into: 'bigTickArm', ...POLISHED_BRASS})
  }

  // Monumental Sun-Bob (y = -2.38, R = 0.52)
  const bobY = -2.38
  // Outer scalloped brass bezel
  s.add('brass', ring(0.52, 0.065, {n: 28, m: 8}), {at: [0, bobY, 0], into: 'bigTickArm', smooth: 45, ...POLISHED_BRASS})
  // 12 radial sunburst teeth around the bob
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    const tooth = slab([[-0.045, 0], [0, 0.16], [0.045, 0]], 0.035, 0.005)
    tooth.translate(0, 0.54, -0.017)
    tooth.rotateZ(a)
    s.add('brass', tooth, {at: [0, bobY, 0], into: 'bigTickArm', ...POLISHED_BRASS})
  }
  // Deep teal enamel lens disc
  const disc = turned([[0, -0.09], [0.44, -0.09], [0.49, -0.04], [0.49, 0.04], [0.44, 0.09], [0, 0.09]], 24)
  disc.rotateX(PI / 2)
  s.add('enamel', disc, {at: [0, bobY, 0], into: 'bigTickArm', smooth: 40, ...TEAL_ENAMEL})

  // Glowing amber crystal core & awake mechanical crescent-eye face on front of bob
  s.add('brass', ring(0.3, 0.03, {n: 20, m: 6}), {at: [0, bobY, 0.095], into: 'bigTickArm', smooth: 45, ...POLISHED_BRASS})
  s.add('lamp', ball(0.24, 2), {at: [0, bobY, 0.07], size: [1, 1, 0.45], into: 'bigTickArm', smooth: 60, ...LAMP_WARM})
  // Stylized awake clockwork eye-iris in center of bob
  s.add('enamel', ring(0.11, 0.022, {n: 16, m: 6}), {at: [0, bobY, 0.175], into: 'bigTickArm', smooth: 40, ...INK_ENAMEL})
  s.add('crystal', ball(0.065, 1), {at: [0, bobY, 0.175], into: 'bigTickArm', smooth: 0, ...EMERALD_CRYSTAL})
  // Lower brass teardrop finial under the bob
  s.add('brass', turned([[0, 0], [0.07, 0.09], [0.09, 0.18], [0.03, 0.3], [0, 0.34]], 10), {
    at: [0, bobY - 0.82, 0],
    into: 'bigTickArm',
    smooth: 40,
    ...POLISHED_BRASS,
  })

  // Also add a warm ivory ring on the back of the bob so reverse views look equally detailed
  s.add('enamel', ring(0.28, 0.025, {n: 18, m: 6}), {at: [0, bobY, -0.095], into: 'bigTickArm', smooth: 40, ...IVORY_ENAMEL})
  s.add('crystal', ball(0.14, 1), {at: [0, bobY, -0.1], size: [1, 1, 0.45], into: 'bigTickArm', smooth: 0, ...AMBER_CRYSTAL})

  const group = s.finish()

  const tick = t => {
    const swing = 0.17 * Math.sin(t * 1.15)
    arm.rotation.z = swing
    gearMain.rotation.z = t * 0.32 + 0.06 * Math.sin(t * 2.3)
    gearL.rotation.z = -t * 0.64
    gearR.rotation.z = -t * 0.64 + 0.25
  }

  return {group, tick}
}
