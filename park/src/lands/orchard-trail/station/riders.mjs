// Orchard station: the commuters and station attendant on the platform.
import {addScaled} from '../../../core/points.mjs'
import {cos, sin} from '../../../core/scene-context.mjs'
import {tau} from '../../../core/math.mjs'

export function seatStationRiders({
  orb,
  gem,
  box,
  lamp,
  loft,
  hoop,
  tri,
  cream,
  line,
  yellow,
  rod,
  shade,
  ink,
  sub,
  gold,
  brass,
  teal,
  aqua,
  mul,
  leaf,
}) {
  // ---- INDIVIDUALLY CRAFTED ALIEN COMMUTERS & STATION ATTENDANT ----
  function eye(x, y, z, r) {
    orb(x, y, z, r, r * 1.12, r * 0.87, '#fff3d7', '#a85448', '#ffffee', 7)
    gem(x - r * 0.41, y + 0.004, z - r * 0.57, r * 0.79, r * 0.88, r * 0.66, '#20162c')
    gem(x - r * 0.8, y + r * 0.3, z - r * 0.96, r * 0.225, r * 0.235, r * 0.202, '#ffffee')
  }
  // 1. Yolk on the window ledge, waving cheerfully to Chrysalis from inside the central pier.
  {
    const x = -7.34,
      z = 58.168
    box(x, 13.255, z, 0.79, 0.105, 0.29, '#6c284f')
    lamp(x, 13.21, z - 0.14, 0.79, 0.028, 0.025, '#ffbc3e')
    // Speckled cracked eggshell cup with jagged rim teeth.
    loft(x, z, [[13.31, 0.124, 0.104, '#b56442'], [13.397, 0.204, 0.148, '#fff0b4'], [13.531, 0.226, 0.158, '#fff6cb']], 12)
    for (let i = 0; i < 5; i++) gem(x - 0.14 + i * 0.07, 13.41 + 0.04 * (i % 2), z - 0.142, 0.024, 0.024, 0.018, '#c87246')
    const eggs = hoop(x, 13.531, z, 0.226, 0.158, 12)
    eggs.forEach((p, i) => tri(p, eggs[(i + 1) % 12], addScaled(p, [0, 0.048 + (i % 2) * 0.044, 0]), cream))
    orb(x, 13.603, z, 0.194, 0.204, 0.145, '#fc8918', '#9a3221', '#fff564')
    orb(x - 0.036, 13.806, z - 0.031, 0.248, 0.18, 0.176, '#fd9c20', '#d4511a', '#fff488')
    for (const s of [-1, 1]) {
      eye(x - 0.11 + s * 0.105, 13.844, z - 0.162 + s * 0.041, 0.064)
      gem(x - 0.07 + s * 0.11, 13.362, z - 0.124, 0.078, 0.049, 0.084, '#ff9c17')
      const hand = [x + s * 0.298, 13.728 + 0.152 * s, z - 0.098]
      line([[x + s * 0.128, 13.584, z], [x + s * 0.238, 13.634, z - 0.057], hand], [0.069, 0.058, 0.042], yellow)
      gem(...hand, 0.066, 0.077, 0.064, '#ffb21a')
      for (let i = -1; i <= 1; i++) rod(hand, addScaled(hand, [0.062 * i, 0.088 - 0.021 * i * i, -0.036]), 0.018, '#ffc431', 5)
    }
    gem(x - 0.114, 13.743, z - 0.192, 0.106, 0.075, 0.04, '#711d2d')
    gem(x - 0.122, 13.715, z - 0.216, 0.066, 0.029, 0.025, '#fa4c67')
    line([[x - 0.041, 13.969, z], [x - 0.085, 14.036, z - 0.032], [x - 0.192, 14.058, z - 0.019]], [0.036, 0.023, 0.004], yellow)
  }
  // 2. Chrysalis facing Yolk near doorway 1, in pale celadon seed-shell mantle with amber wing diamonds & laced boots.
  {
    const x = -7.645,
      z = 56.966
    shade(x, 12.04, z, 0.36, 0.27)
    for (const s of [-1, 1]) {
      const a = x + s * 0.083
      line([[a, 12.103, z], [a, 12.308, z], [a, 12.817, z]], [0.078, 0.049, 0.073], ['#2a162c', '#2c2130', '#52404d', '#231928'])
      orb(a, 12.122, z + 0.05, 0.088, 0.089, 0.14, '#281932', '#d86416', '#46344a')
      // Bright tangerine boot sole accents matching 04.png.
      box(a, 12.055, z + 0.05, 0.15, 0.03, 0.24, '#ff6d1c')
      for (let i = 0; i < 4; i++)
        for (const k of [-1, 1])
          rod([a + 0.044 * k, 12.27 + i * 0.122, z - 0.044], [a - 0.048 * k, 12.392 + i * 0.122, z - 0.044], 0.006, cream, 3)
    }
    loft(
      x,
      z,
      [
        [12.648, 0.108, 0.108, '#7f942f'],
        [12.951, 0.216, 0.202, '#b8ce55'],
        [
          13.29,
          0.298,
          0.27,
          [
            '#c7f08c',
            '#9eb960',
            '#7dbb7a',
            '#97c687',
            '#b2d864',
            '#689962',
            '#6c9d5e',
            '#a8be52',
            '#7fbe74',
            '#b3dd80',
            '#d8f2b0',
            '#daefa4',
          ],
        ],
        [13.618, 0.212, 0.202, '#c2eeb0'],
        [13.694, 0.124, 0.138, '#5b945f'],
      ],
      12,
    )
    // Luminous golden-amber wing-scale diamond pattern along Chrysalis's translucent celadon wrap.
    for (let r = 0; r < 4; r++)
      for (let c = -1; c <= 1; c++) {
        const ang = -2.55 + c * 0.28 + (r % 2) * 0.12
        const py = 13.44 - r * 0.135,
          rad = 0.285 - 0.028 * Math.abs(r - 1.5)
        gem(x + rad * cos(ang), py, z + rad * sin(ang), 0.032, 0.054, 0.026, r % 2 ? '#ffad2e' : '#f2d868')
      }
    // Beaded golden pip garland sweeping around the seed-shell cloak hem.
    for (let i = 0; i < 18; i++) {
      const t = (i * tau) / 18
      gem(x + 0.298 * cos(t), 13.198 + 0.064 * sin(t), z + 0.27 * sin(t), 0.02, 0.022, 0.022, '#ffd23d')
    }
    for (let j = 0; j < 5; j++) gem(x - 0.282 + 0.019 * j, 13.424 - 0.101 * j, z - 0.058 - 0.041 * j, 0.042, 0.063, 0.032, '#f2d876')
    // Dark charcoal hooded collar with bold tangerine inner lining.
    loft(
      x,
      z,
      [
        [13.526, 0.24, 0.244, '#ffb12b'],
        [13.557, 0.252, 0.252, '#291b32'],
        [13.74, 0.172, 0.202, '#1a1829'],
        [13.852, 0.236, 0.226, '#482938', 0, -0.079],
        [13.875, 0.232, 0.229, '#ff7c15', 0, -0.081],
        [13.904, 0.222, 0.212, '#ffbf32', 0, -0.082],
      ],
      10,
    )
    loft(
      x,
      z,
      [
        [13.73, 0.081, 0.098, '#517348', -0.044, 0.13],
        [13.88, 0.163, 0.158, '#92be65', -0.037, 0.107],
        [14.05, 0.166, 0.166, '#c4dc77', -0.034, 0.082],
        [14.165, 0.069, 0.071, '#e5fcaf', -0.029, 0.042],
      ],
      10,
    )
    for (const s of [-1, 1]) {
      const a = x + s * 0.128 - 0.073
      orb(a, 13.937, z + 0.158, 0.067, 0.092, 0.084, '#392c2c', '#261a27', '#775833')
      gem(a - 0.038, 13.985, z + 0.125, 0.022, 0.015, 0.019, cream)
      line(
        [
          [x + s * 0.055, 14.111, z + 0.05],
          [x + s * 0.082, 14.205, z - 0.087],
          [x + s * 0.135, 14.22, z - 0.24],
          [x + s * 0.172, 14.122, z - 0.355],
          [x + s * 0.195, 13.978, z - 0.335],
        ],
        [0.023, 0.022, 0.018, 0.013, 0.005],
        ['#e9ff8f', '#c5da74', '#719955', '#ffffb0'],
      )
    }
  }
  // 3. Indigo three-eyed station attendant in brass-piped plum uniform pointing along platform with green glass paddle.
  {
    const x = -6.505,
      z = 56.387
    shade(x, 12.042, z, 0.36, 0.24)
    for (const s of [-1, 1]) {
      const a = x + s * 0.124
      rod([a, 12.108, z], [a, 12.395, z], 0.073, ink)
      orb(a, 12.105, z - 0.028, 0.108, 0.069, 0.142, '#352139', '#25182c', '#54344f')
      const hand = s < 0 ? [x - 0.385, 12.405, z - 0.126] : [x + 0.432, 12.812, z - 0.15]
      const b = [x + s * 0.315, 12.528 + s * 0.098, z - 0.082]
      line([[x + s * 0.174, 12.632, z], b, hand], [0.11, 0.082, 0.066], ['#491d44', '#9a2747', '#831b4e', '#631e4e'])
      // Golden braided shoulder epaulettes & brass cuff rings.
      gem(x + s * 0.205, 12.67, z, 0.075, 0.042, 0.085, '#ffc53c')
      rod(addScaled(hand, sub(b, hand), 0.21), addScaled(hand, sub(b, hand), 0.31), 0.076, '#f8b32e')
      gem(...hand, 0.084, 0.087, 0.073, '#455abb')
      if (s > 0) rod(hand, addScaled(hand, [0.118, 0.06, -0.052]), 0.029, '#7c92f2')
      else {
        const pad = addScaled(hand, [-0.098, -0.198, -0.042])
        rod(hand, pad, 0.027, gold)
        rod(addScaled(pad, [0.024, 0, 0.038]), addScaled(pad, [-0.024, 0, -0.038]), 0.145, brass, 12)
        rod(addScaled(pad, [-0.024, 0, -0.038]), addScaled(pad, [-0.031, 0, -0.05]), 0.118, '#7cff4a', 12)
        gem(...addScaled(pad, [-0.046, 0.028, -0.06]), 0.03, 0.068, 0.026, '#dcffa0')
      }
    }
    loft(
      x,
      z,
      [
        [12.248, 0.224, 0.17, '#311631'],
        [12.283, 0.236, 0.174, '#b5394c'],
        [12.408, 0.196, 0.156, '#77173c'],
        [12.453, 0.195, 0.156, gold],
        [12.63, 0.234, 0.154, '#972856'],
        [12.682, 0.15, 0.134, '#ffbe36'],
      ],
      10,
    )
    for (let i = 0; i < 3; i++) gem(x - 0.07, 12.384 + i * 0.101, z - 0.154, 0.024, 0.024, 0.018, gold)
    gem(x + 0.01, 12.452, z - 0.162, 0.048, 0.044, 0.026, '#ffe168')
    rod([x - 0.182, 12.648, z - 0.115], [x + 0.17, 12.306, z - 0.162], 0.024, gold, 5)
    orb(x, 12.856, z, 0.268, 0.215, 0.206, '#4859b3', '#222252', '#849eff')
    for (const s of [-1, 1]) gem(x + s * 0.252, 12.848, z, 0.114, 0.064, 0.086, '#754bcc')
    for (let j = -1; j <= 1; j++) eye(x - 0.047 + j * 0.116, 12.888 + 0.04 * (1 - j * j), z - 0.172 + 0.03 * j * j - 0.021 * j, 0.065)
    line([[x - 0.084, 12.769, z - 0.194], [x - 0.027, 12.76, z - 0.199], [x + 0.029, 12.782, z - 0.196]], 0.012, ink, 4)
    loft(
      x,
      z,
      [
        [13.004, 0.232, 0.206, ink],
        [13.049, 0.265, 0.258, '#391d3a', 0, -0.038],
        [13.063, 0.26, 0.254, gold, 0, -0.041],
        [13.104, 0.256, 0.218, '#b04123'],
        [13.214, 0.292, 0.236, '#ff9f1f'],
        [13.266, 0.21, 0.15, '#ffe166'],
      ],
      12,
    )
    gem(x - 0.063, 13.152, z - 0.24, 0.058, 0.082, 0.044, '#fff070')
  }
  // 4. Powered-chair cobalt traveler and 5. tall curled-antenna guest alongside the center car pier.
  {
    const x = -0.514,
      z = 56.832
    shade(x, 12.04, z, 0.43, 0.45)
    for (const s of [-1, 1]) {
      const wheel = (a, b, r, c) => rod([x + s * a, 12.346, z], [x + s * b, 12.346, z], r, c, 12)
      wheel(0.232, 0.332, 0.312, ink)
      wheel(0.331, 0.348, 0.268, gold)
      wheel(0.348, 0.364, 0.236, teal)
      wheel(0.364, 0.378, 0.208, aqua)
      wheel(0.378, 0.384, 0.186, '#30335f')
      gem(x + s * 0.39, 12.343, z, 0.038, 0.086, 0.086, '#ff8448')
      orb(x + s * 0.15, 12.164, z + 0.386, 0.074, 0.126, 0.124, ink, ink, '#5e577c')
      box(x + s * 0.23, 12.56, z + 0.04, 0.055, 0.045, 0.42, '#ffbb3c')
    }
    box(x, 12.404, z, 0.434, 0.168, 0.596, mul)
    box(x, 12.611, z - 0.236, 0.446, 0.433, 0.115, '#b34162')
    orb(x, 12.706, z, 0.276, 0.256, 0.255, '#174ab3', '#161b59', '#2594eb')
    // Bright golden travel scarf around the cobalt commuter's neck.
    loft(x, z, [[12.86, 0.225, 0.21, '#e67e22'], [12.91, 0.232, 0.215, '#ffcf48']], 10)
    orb(x, 12.976, z + 0.056, 0.264, 0.178, 0.173, '#1286bf', '#232565', '#64e4f0')
    for (let j = -1; j <= 1; j++) eye(x + j * 0.126, 13.088, z + 0.036, 0.06)
    line([[x - 0.255, 12.77, z], [x - 0.324, 12.598, z + 0.151], [x - 0.31, 12.627, z + 0.293]], 0.069, '#1255b0')
    rod([x - 0.292, 12.54, z + 0.321], [x - 0.292, 12.705, z + 0.321], 0.026, gold)
    gem(x - 0.292, 12.725, z + 0.321, 0.035, 0.035, 0.035, aqua)
  }
  {
    const x = 0.53,
      z = 57.01
    shade(x, 12.04, z, 0.26, 0.3)
    for (const s of [-1, 1]) {
      const a = x + 0.105 * s,
        b = z + 0.147 * s
      line([[a, 12.08, b], [a, 12.521, z + 0.056], [a, 12.864, z]], [0.046, 0.061, 0.043], ink)
      gem(a, 12.106, b + 0.051, 0.078, 0.065, 0.122, gold)
      line([[a, 13.386, z], [x + s * 0.224, 13.125, z + 0.046], [a, 13.207, z + 0.21]], [0.065, 0.05, 0.045], '#f28791')
      line(
        [
          [a, 13.766, z],
          [a, 13.902, z - 0.11],
          [a, 13.891, z - 0.267],
          [a, 13.776, z - 0.318],
          [a, 13.72, z - 0.244],
          [a, 13.795, z - 0.209],
        ],
        0.017,
        '#ffd5a8',
        5,
      )
    }
    // Layered petal-hemmed coral & saffron travel robe.
    loft(
      x,
      z,
      [
        [12.58, 0.245, 0.205, '#ffb83d'],
        [12.654, 0.246, 0.215, '#c52663'],
        [13.18, 0.116, 0.112, '#f45e80'],
        [13.39, 0.164, 0.154, '#fabe87'],
      ],
      8,
    )
    rod([x, 13.28, z], [x, 13.605, z + 0.036], 0.058, '#fca4a4')
    orb(x, 13.629, z + 0.059, 0.158, 0.188, 0.164, '#ff8f99', '#982065', '#ffd8a8')
    eye(x - 0.111, 13.65, z + 0.131, 0.05)
    // Small wrapped botanical parcel carried toward the boarding door.
    box(x + 0.04, 13.18, z + 0.24, 0.16, 0.14, 0.16, '#ffcf66')
    box(x + 0.04, 13.18, z + 0.24, 0.17, 0.03, 0.17, '#e83f6f')
  }
  // 6. Distant leaf-crested hiker walking east toward the bright sky terrace with a souvenir sprout tucked in their pack.
  {
    const x = 8.15,
      z = 55.35
    shade(x, 12.04, z, 0.28, 0.24)
    for (const s of [-1, 1]) {
      const lz = z + s * 0.095,
        step = s * 0.11
      line([[x + step, 12.08, lz], [x + step * 0.4, 12.44, lz], [x, 12.78, lz]], [0.052, 0.058, 0.055], '#3b2b2e')
      orb(x + step + 0.04, 12.09, lz, 0.11, 0.062, 0.072, '#5e3424', '#2c1922', '#945430')
      // Arms: left holds a glowing tiny sprout pot; right swings in stride.
      const hand = s > 0 ? [x + 0.14, 12.88, z + 0.24] : [x - 0.12, 12.72, z - 0.24]
      line([[x, 13.16, z + s * 0.16], [x + 0.04 * s, 12.96, z + s * 0.24], hand], [0.064, 0.052, 0.042], '#6b8f38')
      if (s > 0) {
        rod(hand, addScaled(hand, [0.02, 0.18, 0.04]), 0.012, '#a4e64c', 4)
        leaf(addScaled(hand, [0.02, 0.12, 0.03]), addScaled(hand, [0.12, 0.22, 0.1]), 0.045, 1, 0.02)
        gem(...addScaled(hand, [0.02, 0.21, 0.04]), 0.034, 0.044, 0.034, '#e8ff7a')
      }
    }
    // Moss-green explorer tunic & ochre mantle.
    loft(
      x,
      z,
      [[12.66, 0.21, 0.22, '#7d5328'], [12.72, 0.22, 0.23, '#5c8734'], [13.06, 0.175, 0.185, '#89b03c'], [13.25, 0.14, 0.15, '#d9952b']],
      8,
    )
    // Woven terracotta-and-brass explorer backpack with a glowing souvenir sprout tucked inside.
    box(x - 0.2, 12.98, z, 0.19, 0.36, 0.28, '#b55d2c')
    box(x - 0.22, 12.98, z, 0.21, 0.05, 0.29, '#f2b338')
    box(x - 0.22, 13.14, z, 0.18, 0.07, 0.24, '#7a3a22')
    rod([x - 0.2, 13.16, z], [x - 0.26, 13.44, z + 0.03], 0.014, '#a9e84a', 4)
    for (const s of [-1, 1]) leaf([x - 0.23, 13.31, z + 0.015], [x - 0.3, 13.44, z + 0.03 + s * 0.13], 0.055, 1, 0.03)
    gem(x - 0.27, 13.46, z + 0.03, 0.042, 0.054, 0.042, '#fff275')
    // Leaf-crested alien hiker head.
    orb(x + 0.02, 13.42, z, 0.145, 0.165, 0.145, '#98c948', '#4a7330', '#e9ff8a', 8)
    for (let i = 0; i < 5; i++) {
      const t = (i * tau) / 5
      leaf([x + 0.02, 13.52, z], [x + 0.02 + 0.18 * cos(t), 13.68 + 0.04 * (i % 2), z + 0.18 * sin(t)], 0.062, 1, 0.03)
    }
  }
}
