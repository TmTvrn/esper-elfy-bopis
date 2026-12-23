// The garden field-kit table of the High Orchard: botanical cases, the stocked props on the tabletop and the ledges by the stone courses.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {FY, add, scrollPlant, BRASS, DKGREEN, BEAD} from './stillgrove-kit.mjs'
import {tau} from '../../core/math.mjs'

// One lit batch for all ridged alien leaf blades, split-rind lantern husks and closed ribbed pods,
// paired with one unlit emissive batch for the faceted golden-amber inner seed cores.
export function buildFieldKits() {
  const {beam, put, box} = ctx,
    positions = [],
    colors = [],
    glowPos = [],
    glowCol = []
  let hueShift = 0,
    satShift = 0
  function pushFace(arrP, arrC, a, b, c, tint) {
    const col = new T.Color(tint)
    if (hueShift) col.offsetHSL(hueShift, satShift, 0)
    for (const [x, y, z] of [a, b, c]) {
      arrP.push(x, y, -z)
      arrC.push(col.r, col.g, col.b)
    }
  }
  const face = (a, b, c, tint) => pushFace(positions, colors, a, b, c, tint)
  const gface = (a, b, c, tint) => pushFace(glowPos, glowCol, a, b, c, tint)

  // Deep emerald-to-olive-to-sunlit-sage 4-stop palettes: [base, shade, lit, ridge].
  const greens = [
    ['#1f6a45', '#2f8a57', '#52ad66', '#8cd37a'],
    ['#2a7a4a', '#3f9a58', '#68be66', '#a6e27a'],
    ['#3f8a3f', '#5fa84a', '#8acb5a', '#c1ec78'],
    ['#1f6760', '#2f8878', '#4fae8a', '#86d4a4'],
  ]
  // Sculpted midrib-ridged alien leaf blade: raised central spine keel arches over bevelled margins
  // with 4-tone color graduation from dark bough base to sunlit olive-sage ridge.
  function leaf(x, y, z, a, L, drop, tone) {
    const point = (u, v, h) => [x + L * (u * cos(a) - v * sin(a)), y + h * L - u * drop, z + L * (u * sin(a) + v * cos(a))]
    const [base, shade, lit, ridge] = greens[tone]
    const root = point(0, 0, 0),
      m1 = point(0.28, 0, 0.21),
      m2 = point(0.56, 0, 0.25),
      m3 = point(0.81, 0, 0.13),
      tip = point(1, 0, -0.05)
    for (const side of [-1, 1]) {
      const e1 = point(0.26, 0.24 * side, 0.08),
        e2 = point(0.54, 0.27 * side, 0.065),
        e3 = point(0.79, 0.16 * side, 0.008)
      face(root, e1, m1, side > 0 ? shade : base)
      face(m1, e1, e2, side > 0 ? lit : shade)
      face(m1, e2, m2, side > 0 ? ridge : lit)
      face(m2, e2, e3, side > 0 ? lit : shade)
      face(m2, e3, m3, side > 0 ? ridge : lit)
      face(m3, e3, tip, side > 0 ? lit : shade)
    }
  }
  // Main lateral bough leaf clusters (maintaining full >= 3.4 m headroom above floor).
  for (let j = 0; j < 4; j++)
    for (const side of [-1, 1]) {
      const z = 37.6 + 2.7 * j,
        x = 30 + side * 2.69
      for (let n = 0; n < 3; n++) {
        const u = x + side * (n - 1) * 0.71,
          h = 17.62 - n * 0.36,
          v = z + 0.42 * (n - 1)
        beam([x, 17.32, z], [u, h, v], 0.074, DKGREEN)
        for (let k = 0; k < 5; k++) {
          const m = 100 * j + 10 * n + k + side
          leaf(
            u,
            h,
            v,
            (k * tau) / 5 + j * 0.71 + n,
            1.3 + randomAt(m) * 0.75,
            0.3 + 0.82 * randomAt(m + 32),
            [0, 2, 3, 1, 2][(k + j + n) % 5],
          )
        }
      }
      // Upper skylight-framing leaf sprays arching cleanly along the skylight flanks while leaving
      // the central glass strip (x 29.0..31.0) open to the sky and mullions.
      const hx = 30 + side * 1.78,
        hy = 17.96
      beam([x, 17.42, z], [hx, hy, z], 0.055, '#255442')
      for (let k = 0; k < 4; k++) {
        const m = 300 * j + 17 * k + (side > 0 ? 5 : 1)
        const ang = (side > 0 ? Math.PI : 0) + (k - 1.5) * 0.62 + randomAt(m) * 0.22
        leaf(hx, hy, z + (k - 1.5) * 0.34, ang, 0.98 + randomAt(m + 7) * 0.54, 0.22 + 0.36 * randomAt(m + 19), [1, 2, 0, 2][(k + j) % 4])
      }
    }

  // Sculpted 6-fluted faceted golden-amber almond seed core in the shared unlit emissive batch.
  function seedCore(x, y, z, s, angle) {
    const top = [x, y + s * 0.54, z],
      bot = [x, y - s * 0.76, z]
    const ring = (r, h, t) => [x + s * r * cos(angle + t), y + s * h, z + s * r * sin(angle + t)]
    const hiC = ['#fff18d', '#ffe154', '#ffd034', '#f9b522', '#ffd845', '#ffea74']
    const midC = ['#ffe462', '#ffca2f', '#f6a61c', '#ea8d16', '#f9b826', '#ffd94a']
    const loC = ['#f7b528', '#eb9319', '#d97814', '#e48617', '#f2a31e', '#ffca3b']
    for (let k = 0; k < 6; k++) {
      const t0 = (k * tau) / 6,
        t1 = ((k + 1) * tau) / 6
      const u0 = ring(0.24, 0.22, t0),
        u1 = ring(0.24, 0.22, t1)
      const m0 = ring(0.36, -0.12, t0),
        m1 = ring(0.36, -0.12, t1)
      const l0 = ring(0.22, -0.46, t0),
        l1 = ring(0.22, -0.46, t1)
      gface(top, u0, u1, hiC[k])
      gface(u0, m0, m1, midC[k])
      gface(u0, m1, u1, hiC[k])
      gface(m0, l0, l1, loC[k])
      gface(m0, l1, m1, midC[k])
      gface(l0, bot, l1, loC[(k + 1) % 6])
    }
    put('seed', x, y - s * 0.8, z, 0.042 * s, 0.052 * s, 0.042 * s, '#fff5b8', 0, 0, 0, true)
  }

  // Sculpted copper calyx collar + twisted vine tendrils anchoring cleanly to the bough stem.
  function calyxAndTendril(x, y, z, s, angle, join, bough) {
    const stem = [x, y + s * 0.92, z]
    const mid = [(join[0] + bough[0]) * 0.5, Math.max(join[1], bough[1]) - 0.06, (join[2] + bough[2]) * 0.5]
    beam(stem, join, 0.042, '#9c4e24')
    beam(join, mid, 0.047, '#854320')
    beam(mid, bough, 0.052, '#6e3a1e')
    // Stepped copper calyx bell + gleaming brass collar ring + 3 bronze sepal spurs.
    put('flute', x, y + s * 0.84, z, s * 0.25, s * 0.24, s * 0.25, '#8f4522', Math.PI, angle, 0)
    put('post', x, y + s * 0.95, z, s * 0.16, s * 0.055, s * 0.16, BRASS)
    put('post', x, y + s * 0.74, z, s * 0.28, s * 0.048, s * 0.28, '#c86634')
    for (let k = 0; k < 3; k++) {
      const a = angle + (tau * k) / 3
      beam(
        [x + s * 0.18 * cos(a), y + s * 0.78, z + s * 0.18 * sin(a)],
        [x + s * 0.42 * cos(a), y + s * 0.56, z + s * 0.42 * sin(a)],
        0.028 * s,
        '#b35428',
      )
    }
    // Twisted vine tendril curling neatly from the stem junction without dropping into the aisle.
    const dir = x > 30 ? 1 : -1
    const t0 = [join[0], join[1] - 0.04, join[2]]
    const t1 = [t0[0] + dir * 0.16 * s, t0[1] - 0.08 * s, t0[2] + 0.18 * s]
    const t2 = [t1[0] - dir * 0.06 * s, t1[1] + 0.14 * s, t1[2] + 0.16 * s]
    const t3 = [t2[0] - dir * 0.18 * s, t2[1] + 0.1 * s, t2[2] - 0.06 * s]
    beam(t0, t1, 0.018, '#607638')
    beam(t1, t2, 0.015, '#728940')
    beam(t2, t3, 0.012, '#859a4a')
  }

  // Seven hero split-rind lantern fruits. Each is its own design: a different size, tilt and husk hue (peach, coral,
  // terracotta, ochre) hanging on its own vine, framing the glowing faceted seed. All are raised to y >= 16.0 so none crosses the
  // Ravine Club sign (x 34.7, y 14.5-15.6), the shelf sprouts or the aisle sightline down to the far wall.
  for (const [x, y, z, s, angle, hue, sat] of [
    [33.2, 16.8, 46.3, 0.6, 0, 0, 0],
    [32.0, 16.45, 43.9, 0.44, 0.3, 0.035, 0.05],
    [27.95, 16.5, 46.2, 0.56, -0.5, -0.012, 0],
    [32.7, 16.55, 41.1, 0.44, 0.1, -0.02, 0.04],
    [28.2, 16.4, 43.3, 0.44, -0.4, 0.05, 0.06],
    [28.85, 16.6, 39.7, 0.4, -0.6, 0.02, 0],
    [32.55, 16.55, 38.6, 0.38, 0.5, -0.03, 0.03],
  ]) {
    hueShift = hue
    satShift = sat
    const join = [x + (x > 30 ? 0.16 : -0.16), y + s + 0.28, z - 0.12]
    const bough = [x > 30 ? 32.68 : 27.52, 17.39, z - 0.14]
    calyxAndTendril(x, y, z, s, angle, join, bough)
    seedCore(x, y, z, s * 1.12, angle)
    const crown = [x, y + s * 0.82, z]
    for (let k = 0; k < 3; k++) {
      const a = angle + (tau * k) / 3
      const point = (r, h, t) => [x + s * r * cos(a + t), y + s * h, z + s * r * sin(a + t)]
      const shoulder = point(0.62, 0.62, 0),
        spine = point(0.9, 0.28, 0),
        tip = point(1.12, -0.54, 0)
      const innerMid = point(0.58, 0.14, 0),
        fold = point(0.72, -0.32, 0),
        base = point(0.2, -1.08, 0)
      for (const side of [-1, 1]) {
        const eTop = point(0.54, 0.54, 0.78 * side),
          eMid = point(0.84, 0.12, 0.72 * side),
          eLow = point(0.66, -0.44, 0.5 * side)
        // Outer sunlit coral/peach/terracotta facets
        face(crown, shoulder, eTop, side > 0 ? '#ffb070' : '#ee7a3c')
        face(shoulder, spine, eTop, side > 0 ? '#ff9c58' : '#e2662f')
        face(eTop, spine, eMid, side > 0 ? '#fa8444' : '#d65a2a')
        face(spine, tip, eMid, side > 0 ? '#e86432' : '#f78e4a')
        face(eMid, tip, eLow, side > 0 ? '#c64d22' : '#e06431')
        face(tip, eLow, base, side > 0 ? '#a93e1c' : '#c9501f')
        // Recessed warm mahogany inner husk cavity + golden rim catchlight
        face(crown, eTop, innerMid, side > 0 ? '#8d3319' : '#6f2512')
        face(innerMid, eTop, eMid, '#a23e1e')
        face(innerMid, eMid, fold, side > 0 ? '#7b2b15' : '#93361a')
        face(fold, eMid, eLow, '#b84d25')
        face(fold, eLow, base, side > 0 ? '#832f17' : '#6c2411')
      }
    }
  }
  hueShift = 0
  satShift = 0

  // Five closed faceted ribbed lantern buds, small and set well down the aisle so they read as depth and rhythm (y >= 16.8 m).
  for (const [x, y, z, s, angle] of [
    [31.2, 16.95, 41.9, 0.3, 0.2],
    [29.0, 16.85, 44.6, 0.3, 0.4],
    [27.6, 17.0, 41.5, 0.28, -0.3],
    [32.0, 16.95, 39.3, 0.26, 0.1],
    [29.4, 16.9, 38.6, 0.26, -0.2],
  ]) {
    const stem = [x, y + s * 0.88, z],
      bough = [x > 30 ? 32.45 : 27.65, 17.45, z - 0.12]
    beam(stem, bough, 0.028, '#8f4a22')
    put('flute', x, y + s * 0.82, z, s * 0.22, s * 0.22, s * 0.22, '#884220', Math.PI, angle)
    put('post', x, y + s * 0.9, z, s * 0.14, s * 0.045, s * 0.14, BRASS)
    const top = [x, y + s * 0.78, z],
      bot = [x, y - s * 0.86, z]
    const pt = (r, h, t) => [x + s * r * cos(angle + t), y + s * h, z + s * r * sin(angle + t)]
    const cols = ['#f78d4e', '#e46b31', '#cb5224', '#b3411b', '#d85e2a', '#f07c3d']
    for (let k = 0; k < 6; k++) {
      const t0 = (k * tau) / 6,
        t1 = ((k + 1) * tau) / 6
      const u0 = pt(0.36, 0.4, t0),
        u1 = pt(0.36, 0.4, t1)
      const m0 = pt(0.52, -0.02, t0),
        m1 = pt(0.52, -0.02, t1)
      const l0 = pt(0.34, -0.52, t0 + 0.26),
        l1 = pt(0.34, -0.52, t1 + 0.26)
      face(top, u0, u1, cols[k])
      face(u0, m0, m1, cols[(k + 1) % 6])
      face(u0, m1, u1, cols[k])
      face(m0, l0, m1, cols[(k + 2) % 6])
      face(m1, l0, l1, cols[(k + 3) % 6])
      face(l0, bot, l1, cols[(k + 4) % 6])
    }
  }

  // Potted sprout toys along the upper stone shelves (the creature-toy row from the reference): each pot and sprout pair
  // has its own pot hue, stalk colour and bead colours, spaced clear of the two hanging planters.
  {
    const potC = ['#c8643a', '#e0894a', '#b5503a', '#d9a04a'],
      stalk = ['#6abac9', '#edb432', '#ea6fa0', '#8fb23a', '#ff8a3c', '#b58cf0']
    let n = 0
    for (const [z0, z1] of [[37.9, 40.7], [46.4, 49.3]])
      for (let z = z0 + 0.25; z < z1 - 0.1; z += 0.42, n++) {
        if (Math.abs(z - 39.9) < 0.3 || Math.abs(z - 47.8) < 0.3) continue
        const yy = FY + 3.0
        box(34.84, yy + 0.075, z, 0.26, 0.15, 0.26, potC[n % 4])
        box(34.84, yy + 0.155, z, 0.3, 0.03, 0.3, '#6a3a24')
        sprout(34.84, yy + 0.17, z, 0.3 + 0.06 * randomAt(n + 4), stalk[n % 6], n % 3 !== 2)
      }
  }

  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  add(
    'garden2',
    new T.Mesh(geometry, new T.MeshStandardMaterial({vertexColors: true, side: T.DoubleSide, flatShading: true, roughness: 0.86})),
  )

  const glowGeo = new T.BufferGeometry()
  glowGeo.setAttribute('position', new T.Float32BufferAttribute(glowPos, 3))
  glowGeo.setAttribute('color', new T.Float32BufferAttribute(glowCol, 3))
  add('garden2', new T.Mesh(glowGeo, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})))

  // --- Warm timber field-kit table joinery on A4/I (footprint strictly preserved: x 30.30..31.20, z 42.88..48.88) ---
  const top = FY + 1,
    tx = 30.75
  // Chamfered honey-oak tabletop border rails, lower walnut reveal & brass corner brackets.
  for (const tz of [48.888, 42.872]) {
    box(tx, top - 0.038, tz, 0.932, 0.064, 0.032, '#d49552')
    box(tx, top - 0.003, tz, 0.936, 0.014, 0.036, '#ebba77')
    box(tx, top - 0.078, tz, 0.89, 0.022, 0.024, '#603824')
  }
  for (const sx of [30.292, 31.208]) {
    box(sx, top - 0.038, 45.88, 0.03, 0.064, 6.02, '#c78846')
    box(sx, top - 0.003, 45.88, 0.034, 0.014, 6.03, '#e4b16e')
    box(sx, top - 0.078, 45.88, 0.022, 0.022, 5.96, '#603824')
  }
  // Lower shelf warm timber edge band along both sides and ends.
  for (const tz of [48.83, 42.93]) box(tx, FY + 0.38, tz, 0.82, 0.042, 0.026, '#b3773f')
  for (const sx of [30.35, 31.15]) box(sx, FY + 0.38, 45.88, 0.026, 0.042, 5.88, '#a36b38')
  // Corner joinery: brass L-plates, tenon collars, angled oak knee braces & brass foot sabots.
  for (const sx of [30.36, 31.14]) {
    const dx = sx < tx ? 1 : -1
    for (const tz of [42.94, 48.82]) {
      const dz = tz < 45.88 ? 1 : -1
      // Brass tabletop corner guard + dowel pins
      box(sx - dx * 0.064, top - 0.036, tz - dz * 0.064, 0.055, 0.07, 0.055, BRASS)
      put('post', sx - dx * 0.068, top - 0.025, tz - dz * 0.018, 0.009, 0.018, 0.009, '#ffe49e', 0, 0, Math.PI / 2)
      // Upper mortise collar & brass leg sabot at floor
      box(sx, FY + 0.865, tz, 0.094, 0.045, 0.094, '#b97c43')
      box(sx, FY + 0.38, tz, 0.094, 0.048, 0.094, '#a86d39')
      box(sx, FY + 0.048, tz, 0.092, 0.092, 0.092, BRASS)
      box(sx, FY + 0.008, tz, 0.098, 0.016, 0.098, '#6a4a24')
      // Angled under-apron timber knee braces
      beam([sx, FY + 0.73, tz], [sx + dx * 0.16, FY + 0.89, tz], 0.019, '#965e32')
      beam([sx, FY + 0.73, tz], [sx, FY + 0.89, tz + dz * 0.18], 0.019, '#965e32')
    }
    // Mid-span timber support legs at z 45.88 under the 6 m table
    box(sx, FY + 0.45, 45.88, 0.076, 0.9, 0.076, '#9b6a5d')
    box(sx, FY + 0.048, 45.88, 0.09, 0.092, 0.09, BRASS)
    box(sx, FY + 0.38, 45.88, 0.092, 0.048, 0.092, '#a86d39')
  }
  // Subtle timber cross-stretchers & brass tie rod beneath the lower shelf at both ends.
  for (const tz of [48.82, 42.94]) {
    box(tx, FY + 0.22, tz, 0.72, 0.038, 0.044, '#a96f3b')
    beam([30.38, FY + 0.185, tz], [31.12, FY + 0.185, tz], 0.01, BRASS)
  }

  // --- Richly detailed botanical field-kit cases (around the three garden kit cartons at x 30.453) ---
  const x = 30.453
  for (const z of [47.738, 48.158, 48.578]) {
    // Warm amber-ochre lid, dark gasket seam & recessed cream inventory tag on top
    box(x, top + 0.348, z, 0.307, 0.106, 0.405, '#efa532')
    box(x, top + 0.398, z, 0.292, 0.014, 0.388, '#f8bd4f')
    box(x, top + 0.285, z, 0.312, 0.031, 0.409, '#55312a')
    box(x, top + 0.407, z, 0.105, 0.006, 0.135, '#f7ebd0')
    box(x, top + 0.411, z, 0.042, 0.004, 0.048, '#548c4c')
    // Sculpted brass clasp escutcheon, keyhole latch & toggle bar on the north face
    box(x, top + 0.282, z + 0.21, 0.086, 0.108, 0.02, BRASS)
    box(x, top + 0.284, z + 0.218, 0.066, 0.086, 0.014, '#ffe5aa')
    put('stone', x, top + 0.28, z + 0.228, 0.018, 0.018, 0.012, '#6e3e26')
    box(x, top + 0.326, z + 0.224, 0.044, 0.014, 0.012, '#c9912e')
    // Saddle-leather harness straps wrapping lid & flanks + stitched tan stripe & brass buckles
    for (const dz of [-0.115, 0.115]) {
      box(x, top + 0.404, z + dz, 0.314, 0.012, 0.032, '#6c3822')
      box(x, top + 0.409, z + dz, 0.308, 0.006, 0.014, '#9a5834')
      for (const dir of [-1, 1]) {
        box(x + dir * 0.156, top + 0.275, z + dz, 0.012, 0.255, 0.032, '#6c3822')
        box(x + dir * 0.161, top + 0.285, z + dz, 0.014, 0.042, 0.042, BRASS)
        box(x + dir * 0.164, top + 0.285, z + dz, 0.01, 0.02, 0.022, '#582f1e')
      }
    }
    // Four brass corner bumper guards on lid corners
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) box(x + dx * 0.148, top + 0.394, z + dz * 0.196, 0.028, 0.028, 0.028, BRASS)
    // Contoured leather lift handle with brass D-ring anchor loops
    for (const dir of [-1, 1]) {
      box(x + dir * 0.085, top + 0.432, z, 0.028, 0.068, 0.044, '#5e3022')
      box(x + dir * 0.085, top + 0.412, z, 0.038, 0.024, 0.054, BRASS)
      box(x + dir * 0.156, top + 0.286, z, 0.018, 0.098, 0.056, BRASS)
    }
    box(x, top + 0.468, z, 0.198, 0.03, 0.044, '#552d20')
    box(x, top + 0.476, z, 0.128, 0.018, 0.048, '#85482e')
  }

  // Sculpted multi-lobed alien botanical sprouts (used in the foreground tray and wall ledges).
  function sprout(u, h, v, r, color, beads) {
    const p = (dx, dy) => [u + dx * r, h + dy * r, v + dx * r * 0.38]
    beam(p(0, 0), p(0, 0.84), r * 0.13, color)
    put('round', ...p(0, 0.04), r * 0.18, r * 0.08, r * 0.18, '#6a4632')
    for (const d of [-1, 0, 1]) {
      const end = p(0.45 * d, d ? 0.76 : 1.02)
      beam(p(0, 0.32), p(0.22 * d, 0.66), r * 0.125, color)
      beam(p(0.22 * d, 0.66), end, r * 0.115, color)
      put('round', ...end, r * 0.165, r * 0.165, r * 0.165, beads ? BEAD[d + 1] : color)
      if (!beads) put('seed', end[0], end[1] + r * 0.05, end[2], r * 0.07, r * 0.07, r * 0.07, '#ffe0a3')
    }
  }
  // Foreground botanical specimen tray (x 30.65..31.15, z 48.48..48.83): birch/sandstone rim, soil bed, pebbles & twin sprouts.
  box(30.9, top + 0.017, 48.655, 0.5, 0.034, 0.349, '#b5745b')
  box(30.9, top + 0.034, 48.655, 0.45, 0.008, 0.302, '#8d523e')
  for (const dir of [-1, 1]) {
    box(30.9 + dir * 0.24, top + 0.042, 48.655, 0.026, 0.076, 0.358, '#fce0b6')
    box(30.9, top + 0.042, 48.655 + dir * 0.168, 0.496, 0.076, 0.024, '#edb984')
    box(30.9 + dir * 0.24, top + 0.08, 48.655, 0.028, 0.01, 0.36, '#fff0d4')
    sprout(30.9 + dir * 0.108, top + 0.035, 48.652, 0.148, dir > 0 ? '#ed7343' : '#90a642', false)
  }
  for (const [dx, dz, c] of [[-0.15, 0.08, '#e6d4b3'], [0.02, -0.07, '#d7bc92'], [0.16, 0.07, '#859a3e'], [-0.04, 0.09, '#df7b4d']])
    put('stone', 30.9 + dx, top + 0.044, 48.655 + dz, 0.024, 0.016, 0.022, c)

  // --- Stocked botanical field-kit props on the open east half of the tabletop (x 30.70..31.10, z 47.36..48.44) ---
  // 1. Accordion-folded botanical trail map with colored river, grove contours & brass compass star.
  {
    const mx = 30.92,
      mz = 48.14
    box(mx - 0.072, top + 0.01, mz, 0.082, 0.008, 0.275, '#f4e5c0', 0, 0.06, 0.05)
    box(mx, top + 0.013, mz, 0.086, 0.008, 0.275, '#e7d2a3', 0, 0.06, -0.06)
    box(mx + 0.074, top + 0.011, mz, 0.082, 0.008, 0.275, '#f1dfb5', 0, 0.06, 0.04)
    // Printed map markings: winding cobalt creek, sage orchard patches, coral camp mark & compass pin
    beam([mx - 0.08, top + 0.018, mz - 0.09], [mx - 0.01, top + 0.02, mz - 0.02], 0.008, '#3a7fe0')
    beam([mx - 0.01, top + 0.02, mz - 0.02], [mx + 0.06, top + 0.018, mz + 0.07], 0.008, '#3a7fe0')
    box(mx + 0.055, top + 0.017, mz - 0.055, 0.055, 0.005, 0.065, '#68a852', 0, 0.2, 0)
    box(mx - 0.055, top + 0.017, mz + 0.055, 0.048, 0.005, 0.055, '#88b84c', 0, -0.15, 0)
    put('tri', mx + 0.02, top + 0.019, mz + 0.015, 0.028, 0.024, 0.008, '#e06238', Math.PI / 2, 0, 0)
    put('post', mx - 0.07, top + 0.019, mz - 0.095, 0.016, 0.004, 0.016, BRASS)
  }
  // 2. Turned-walnut & brass botanical magnifying lens resting across the north-west map corner.
  {
    const lx = 30.84,
      lz = 48.32
    put('band', lx, top + 0.026, lz, 0.062, 0.062, 0.16, BRASS, Math.PI / 2)
    put('post', lx, top + 0.022, lz, 0.056, 0.007, 0.056, '#c6f5ee', 0, 0, 0, true)
    beam([lx - 0.052, top + 0.022, lz + 0.038], [lx - 0.145, top + 0.02, lz + 0.105], 0.015, '#5a3120')
    beam([lx - 0.046, top + 0.022, lz + 0.034], [lx - 0.07, top + 0.022, lz + 0.051], 0.019, BRASS)
    put('seed', lx - 0.148, top + 0.02, lz + 0.108, 0.016, 0.016, 0.016, BRASS)
  }
  // 3. Oak field vial rack with three cork-stoppered botanical specimen vials.
  {
    const vx = 30.97,
      vz = 47.74
    box(vx, top + 0.012, vz, 0.115, 0.022, 0.225, '#8b522e')
    box(vx, top + 0.076, vz, 0.105, 0.014, 0.215, '#a6673d')
    for (const dz of [-0.098, 0.098]) box(vx, top + 0.046, vz + dz, 0.095, 0.066, 0.018, '#784426')
    for (const [i, c] of ['#ffb845', '#ff7252', '#6ad87b'].entries()) {
      const pz = vz + (i - 1) * 0.062
      put('post', vx, top + 0.068, pz, 0.02, 0.095, 0.02, '#bcece6')
      put('seed', vx, top + 0.052, pz, 0.014, 0.024, 0.014, c, 0, 0, 0, true)
      put('post', vx, top + 0.122, pz, 0.016, 0.022, 0.016, '#c9935c')
    }
  }
  // 4. Clothbound botanical field journal with brass corner clips, leather clasp & brass pencil.
  {
    const jx = 30.8,
      jz = 47.5
    box(jx, top + 0.015, jz, 0.162, 0.028, 0.215, '#245847', 0, 0.14, 0)
    box(jx + 0.005, top + 0.015, jz, 0.148, 0.02, 0.198, '#f5ebd0', 0, 0.14, 0)
    box(jx + 0.076, top + 0.018, jz, 0.024, 0.014, 0.044, '#6c3822', 0, 0.14, 0)
    box(jx + 0.084, top + 0.022, jz, 0.012, 0.012, 0.02, BRASS, 0, 0.14, 0)
    box(jx - 0.068, top + 0.03, jz - 0.085, 0.026, 0.006, 0.026, BRASS, 0, 0.14, 0)
    box(jx - 0.068, top + 0.03, jz + 0.085, 0.026, 0.006, 0.026, BRASS, 0, 0.14, 0)
    beam([jx - 0.095, top + 0.01, jz - 0.07], [jx - 0.078, top + 0.01, jz + 0.08], 0.007, BRASS)
  }
  // 5. Open brass pocket specimen tin cradling a glowing seed kernel and tiny pressed leaves.
  {
    const tx2 = 31.02,
      tz2 = 47.44
    box(tx2, top + 0.016, tz2, 0.118, 0.03, 0.128, BRASS, 0, -0.18, 0)
    box(tx2, top + 0.028, tz2, 0.102, 0.008, 0.112, '#1d4436', 0, -0.18, 0)
    box(tx2 + 0.055, top + 0.066, tz2 - 0.02, 0.01, 0.092, 0.124, '#c99733', 0, -0.18, -0.38)
    put('seed', tx2, top + 0.04, tz2, 0.022, 0.016, 0.026, '#ffe058', 0, 0, 0, true)
    for (const d of [-1, 1]) put('stone', tx2 + d * 0.028, top + 0.036, tz2 + 0.022, 0.022, 0.008, 0.014, '#8eb942', 0, d * 0.6, 0)
  }

  // --- Narrow botanical display ledges in front of the east stone courses ---
  for (const z of [40.13, 46.61]) {
    // the z 42.17 ledge stood directly in front of the Ravine Club sign, so it is gone
    box(34.46, FY + 2.22, z, 0.48, 0.073, 1.68, '#efca96')
    box(34.44, FY + 2.256, z, 0.5, 0.016, 1.7, '#fae0b6')
    box(34.48, FY + 2.174, z, 0.42, 0.024, 1.64, '#9e704b')
    for (const dz of [-0.66, 0, 0.66]) {
      box(34.56, FY + 2.1, z + dz, 0.28, 0.12, 0.09, '#c8ab83')
      box(34.62, FY + 2.01, z + dz, 0.18, 0.08, 0.08, '#a88a64')
    }
    for (let j = 0; j < 3; j++) {
      const v = z + (j - 1) * 0.48
      box(34.45, FY + 2.272, v, 0.26, 0.032, 0.34, '#9d4a26')
      box(34.45, FY + 2.362, v, 0.31, 0.175, 0.39, '#c86538')
      box(34.45, FY + 2.452, v, 0.345, 0.048, 0.424, '#f18a4a')
      box(34.45, FY + 2.474, v, 0.28, 0.01, 0.36, '#4d2f20')
      if (j === 1) scrollPlant(34.45, FY + 2.46, v, 0.46, '#c2dc46', '#8eb934', false, 1.4)
      else sprout(34.45, FY + 2.46, v, 0.38, j ? '#edb432' : '#6abac9', true)
    }
  }
  // Framed blush-pink botanical relief tablet on the north ledge beside the foreground scroll plant (echoing 06.png).
  {
    const px = 34.48,
      py = FY + 2.54,
      pz = 47.34
    box(px, py, pz, 0.07, 0.44, 0.42, '#f2bab9', 0, 0, -0.1)
    box(px - 0.028, py, pz, 0.03, 0.34, 0.32, '#d48d92', 0, 0, -0.1)
    for (const dz of [-0.075, 0.075]) put('half', px - 0.042, py - 0.08, pz + dz, 0.14, 0.22, 0.03, '#fae0dc', 0, Math.PI / 2, 0)
  }
}
