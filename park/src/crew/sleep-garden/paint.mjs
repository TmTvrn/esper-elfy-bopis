// Painter of the sleep garden: merged folded-surface and glow batches, plus its rosettes, seed lanterns,
// parasol canopies and shade trees. All heights are measured from the finished carpet.
import * as T from 'three'
import {Y, TAU} from '../campus-kit.mjs'
import {cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'

export function createSleepPainter({put, box}) {
  // batch per visibility group, plus one merged additive glow batch for halos and sunbeams.
  const paint = new Map(),
    batches = new Map()
  const glow = {xyz: [], rgb: []}
  let layer = 'crew1'
  const paintInto = name => {
    layer = name
  }
  function vertex([x, h, z], c) {
    if (!batches.has(layer)) batches.set(layer, {xyz: [], rgb: []})
    const b = batches.get(layer)
    if (!paint.has(c)) paint.set(c, new T.Color(c))
    const {r, g, b: blue} = paint.get(c)
    b.xyz.push(x, Y + h, -z)
    b.rgb.push(r, g, blue)
  }
  function gVertex([x, h, z], c) {
    if (!paint.has(c)) paint.set(c, new T.Color(c))
    const {r, g, b: blue} = paint.get(c)
    glow.xyz.push(x, Y + h, -z)
    glow.rgb.push(r, g, blue)
  }
  function tri(a, b, c, u, v = u, w = u) {
    vertex(a, u)
    vertex(b, v)
    vertex(c, w)
  }
  function quad(a, b, c, d, u, v = u, w = v, t = w) {
    tri(a, b, c, u, v, w)
    tri(a, c, d, u, w, t)
  }
  function gTri(a, b, c, u, v = u, w = u) {
    gVertex(a, u)
    gVertex(b, v)
    gVertex(c, w)
  }
  function gQuad(a, b, c, d, u, v = u, w = v, t = w) {
    gTri(a, b, c, u, v, w)
    gTri(a, c, d, u, w, t)
  }
  const polar = (x, h, z, r, a) => [x + r * cos(a), h, z + r * sin(a)]
  const o = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, lit = false) => put('round', x, Y + y, z, w, h, d, c, rx, ry, rz, lit)
  const block = (x, y, z, w, h, d, c, ry = 0, lit = false) => box(x, Y + y, z, w, h, d, c, 0, ry, 0, lit)
  // Soft additive halo aura (3 orthogonal radial fans fading cleanly to #000000 at rim)
  // + optional downward light cone fading to #000000.
  function halo(x, h, z, rx, ry, core = '#ffaa55', coneH = 0, coneR = 0, coneCol = '#ff9445') {
    const n = 10,
      K = '#000000',
      c = [x, h, z]
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n,
        b = (TAU * (i + 1)) / n
      gTri(c, [x + rx * cos(a), h + ry * sin(a), z], [x + rx * cos(b), h + ry * sin(b), z], core, K, K)
      gTri(c, [x, h + ry * sin(a), z + rx * cos(a)], [x, h + ry * sin(b), z + rx * cos(b)], core, K, K)
      gTri(c, [x + rx * cos(a), h, z + rx * sin(a)], [x + rx * cos(b), h, z + rx * sin(b)], core, K, K)
      if (coneH > 0) {
        const t0 = polar(x, h - 0.04, z, rx * 0.22, a),
          t1 = polar(x, h - 0.04, z, rx * 0.22, b)
        const b0 = polar(x, h - coneH, z, coneR, a),
          b1 = polar(x, h - coneH, z, coneR, b)
        gQuad(t0, t1, b1, b0, coneCol, coneCol, K, K)
      }
    }
  }
  // Soft additive floor glow disc fading cleanly from center to black rim.
  function glowPool(x, h, z, rx, rz, core = '#ff9442', n = 10) {
    const p = i => [x + rx * cos((TAU * i) / n), h, z + rz * sin((TAU * i) / n)]
    for (let i = 0; i < n; i++) gTri([x, h, z], p(i), p(i + 1), core, '#000000', '#000000')
  }
  // Delicate curling steam ribbon for hot mugs.
  function steam(x, h, z, s = 1, seed = 0) {
    for (let k = 0; k < 2; k++) {
      const ph = seed + k * 2.1,
        w = 0.028 * s
      for (let j = 0; j < 4; j++) {
        const t0 = j / 4,
          t1 = (j + 1) / 4
        const c0 = t0 < 0.5 ? '#d8e8ff' : '#5a6880',
          c1 = t1 > 0.8 ? '#000000' : '#7088a8'
        const x0 = x + sin(t0 * 5 + ph) * 0.045 * s,
          z0 = z + cos(t0 * 4 + ph) * 0.035 * s,
          y0 = h + t0 * 0.32 * s
        const x1 = x + sin(t1 * 5 + ph) * 0.045 * s,
          z1 = z + cos(t1 * 4 + ph) * 0.035 * s,
          y1 = h + t1 * 0.32 * s
        gQuad([x0 - w, y0, z0], [x0 + w, y0, z0 + w * 0.6], [x1 + w, y1, z1 + w * 0.6], [x1 - w, y1, z1], c0, c0, c1, c1)
      }
    }
  }
  // Tapered, bent stems. Keep a continuous cross section through each elbow.
  function stem(path, colors, sides = 5, twist = 0) {
    let prev, axis
    for (let j = 0; j < path.length; j++) {
      const [x, y, z, r] = path[j]
      const f = new T.Vector3(...path[Math.min(j + 1, path.length - 1)]).sub(new T.Vector3(...path[Math.max(j - 1, 0)])).normalize()
      axis ??= Math.abs(f.x) < 0.85 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1)
      const side = f.clone().cross(axis).normalize()
      axis = side.clone().cross(f)
      const ring = Array.from({length: sides}, (_, i) => {
        const a = (TAU * i) / sides + twist * j,
          rr = r * (twist && i % 2 ? 0.82 : 1)
        return new T.Vector3(x, y, z).addScaledVector(axis, rr * cos(a)).addScaledVector(side, rr * sin(a)).toArray()
      })
      if (prev)
        for (let i = 0; i < sides; i++) {
          const k = (i + 1) % sides
          quad(prev[i], prev[k], ring[k], ring[i], colors[i % colors.length], colors[(i + 1) % colors.length])
        }
      prev = ring
    }
  }
  function disc(x, h, z, rx, rz, c, rim = c, n = 12) {
    const p = i => [x + rx * cos((TAU * i) / n), h, z + rz * sin((TAU * i) / n)]
    for (let i = 0; i < n; i++) tri([x, h, z], p(i), p(i + 1), c, rim, rim)
  }
  // Sculpted multi-tiered agave / succulent rosette: crisp keeled diamond blades.
  function rosette(x, h, z, r, hue = 0, seed = 0) {
    const pals = [
      ['#123146', '#1e6b6b', '#44a68e', '#9ce2a6'],
      ['#1a3949', '#2b7b6c', '#63bc7e', '#cde98b'],
      ['#172d4a', '#255d78', '#4aa1a0', '#99e0cb'],
    ][hue % 3]
    const rings = [[8, 1.0, 0.42, 0.26], [7, 0.68, 0.78, 0.2], [5, 0.38, 1.08, 0.14]]
    rings.forEach(([n, rad, elev, w], tier) => {
      for (let i = 0; i < n; i++) {
        const a = seed + (TAU * i) / n + tier * 0.45
        const base = polar(x, h + 0.02 * tier, z, r * 0.14, a)
        const mid = polar(x, h + r * elev * 0.55, z, r * rad * 0.56, a)
        const tip = polar(x, h + r * elev, z, r * rad, a)
        const l = polar(x, h + r * elev * 0.42, z, r * rad * 0.52, a - w)
        const rr = polar(x, h + r * elev * 0.42, z, r * rad * 0.52, a + w)
        tri(base, l, mid, pals[0], pals[1], pals[2])
        tri(base, mid, rr, pals[0], pals[2], pals[1])
        tri(l, tip, mid, pals[1], pals[3], pals[2])
        tri(mid, tip, rr, pals[2], pals[3], pals[1])
      }
    })
  }
  // Broad folded sprays, paired fiddleheads and glowing coral buds.
  function spray(x, h, z, r, seed, bright = false) {
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4 + seed,
        l = r * (i < 6 ? 1 : 0.58),
        tip = polar(x, h + r * (i < 6 ? 0.58 : 0.94) + randomAt(i + seed) * 0.19 * r, z, l, a)
      const mid = polar(x, h + r * (i < 6 ? 0.25 : 0.45), z, l * 0.53, a)
      for (let s of [-1, 1]) {
        const edge = polar(x, mid[1] + r * 0.24, z, l * 0.91, a + s * 0.39)
        const c = bright ? (s > 0 ? '#94cd62' : '#449968') : s > 0 ? '#57b595' : '#258581'
        tri([x, h, z], mid, edge, '#142b47', '#135657', c)
        tri(mid, edge, tip, '#164f60', c, bright ? '#e7ed83' : '#b8e99c')
      }
    }
    if (seed % 2 === 0)
      for (let i = 0; i < 3; i++) {
        const [u, v, w] = polar(x, h + r * (1.12 + 0.36 * randomAt(i + seed)), z, r * 0.5, seed + i * 2)
        stem([[x, h, z, 0.014], [u, v, w, 0.008]], ['#ee9860', '#b95861'], 3)
        put('stone', u, Y + v, w, 0.048, 0.074, 0.048, i === 1 ? '#ffba70' : '#ff8478', 0, i, 0, true)
      }
  }
  function curl(x, h, z, r, dir) {
    const points = [[x, h, z, 0.18 * r], [x + dir * 0.06 * r, h + 0.82 * r, z, 0.15 * r]]
    for (let i = 0; i <= 18; i++) {
      const a = i * 0.52 - 0.26,
        d = r * (0.64 - i * 0.028)
      points.push([x + dir * (d * cos(a) - 0.55 * r), h + r * 1.34 + d * sin(a), z + d * sin(a) * 0.32, r * (0.15 - i * 0.005)])
    }
    stem(points, ['#73a83d', '#d5f750', '#fff07c', '#6dbe45', '#1e7054'], 6, 0.16)
  }
  // Glowing teardrop seed lantern: curved coral stem, 2-tier brass bell cap, 5 papaya-orange
  // overlapping husk petals, luminous cream-gold faceted seed core, and warm additive halo cone.
  function drop(x, h, z, s, top, open, withCone = true) {
    const mid = [(top[0] + x) / 2 + 0.12 * s, (top[1] + h + 0.29 * s) / 2 + 0.14 * s, (top[2] + z) / 2 - 0.08 * s]
    stem(
      [
        [top[0], top[1], top[2], 0.042 * s],
        [mid[0], mid[1], mid[2], 0.028 * s],
        [x + 0.04 * s, h + 0.44 * s, z - 0.03 * s, 0.021 * s],
        [x, h + 0.33 * s, z, 0.018 * s],
      ],
      ['#8f3b4d', '#ff9564', '#d1545f'],
    )
    const p = (a, y, r) => polar(x, h + y * s, z, r * s, a)
    // 2-tier sculpted brass bell cap with golden collar bead
    for (let i = 0; i < 8; i++) {
      const a = (TAU * i) / 8,
        b = a + TAU / 8
      quad(p(a, 0.41, 0.034), p(b, 0.41, 0.034), p(b, 0.34, 0.068), p(a, 0.34, 0.068), '#9c5032', '#d88c3e', '#ffcf6b', '#b46338')
      quad(p(a, 0.34, 0.068), p(b, 0.34, 0.068), p(b, 0.255, 0.118), p(a, 0.255, 0.118), '#b55d35', '#f2ae4b', '#ffe689', '#c7733a')
      quad(p(a, 0.255, 0.118), p(b, 0.255, 0.118), p(b, 0.23, 0.102), p(a, 0.23, 0.102), '#7a3a2f', '#b86939', '#d98e46', '#7a3a2f')
      // Multi-ring luminous cream-gold teardrop seed core
      tri(p(a, 0.26, 0), p(a, 0.06, 0.145), p(b, 0.06, 0.145), '#ffd15c', i % 2 ? '#ffffdc' : '#fff18c', '#fffff0')
      quad(
        p(a, 0.06, 0.145),
        p(b, 0.06, 0.145),
        p(b, -0.11, 0.175),
        p(a, -0.11, 0.175),
        i % 2 ? '#ffffe0' : '#fff296',
        '#fffff4',
        '#ffea72',
        '#ffd652',
      )
      tri(p(a, -0.39, 0), p(b, -0.11, 0.175), p(a, -0.11, 0.175), '#ffaa38', '#fff7a8', i % 2 ? '#ffffd4' : '#ffe364')
    }
    // 5 broad curved overlapping papaya-orange / coral-rose husk petals
    const np = 5
    for (let i = 0; i < np; i++) {
      const a = (i * TAU) / np + 0.22,
        flare = 0.24 + open * 0.14
      const tip = p(a, -0.24 - 0.06 * open, flare + 0.08)
      const shoulder = p(a, 0.085, 0.255 + 0.03 * open)
      const innerRidge = p(a, 0.05, 0.21)
      for (const side of [-1, 1]) {
        const b = a + side * 0.68,
          edgeHi = p(b, 0.13, 0.175),
          edgeLo = p(b, -0.06, 0.215 + 0.04 * open)
        const cOut = side > 0 ? '#ff8652' : '#e54f4b',
          cMid = side > 0 ? '#ffb866' : '#f76b4c'
        tri(p(a, 0.26, 0.065), edgeHi, shoulder, '#c94f47', cOut, '#ffbe69')
        quad(edgeHi, edgeLo, innerRidge, shoulder, cOut, '#d94b4d', '#ffcf6d', cMid)
        tri(edgeLo, tip, innerRidge, '#e2524c', '#ffde72', '#ffab44')
      }
    }
    // Soft warm peach/amber additive halo + subtle downward glow cone
    halo(x, h - 0.06 * s, z, 0.46 * s, 0.52 * s, '#ff9e4a', withCone ? 1.55 * s : 0, withCone ? 0.95 * s : 0, '#ff8c3e')
  }
  // Deeply pleated scalloped parasol canopy: bold ridges/valleys, luminous chartreuse-gold
  // scalloped curled hems, jade/emerald/petrol gradients, and warm coral/amber inner bounce.
  function fan(x, h, z, r, phase, shade, warmUnder = false) {
    const n = 32
    const p = (i, t) => {
      const a = phase + (TAU * i) / n,
        ridge = i % 2 === 0,
        notch = ridge ? 0 : 0.088
      const rr = r * [0.04, 0.46, 0.82, 1 - notch, 0.985 - notch][t] * (1 + 0.058 * sin(3 * a + phase))
      const pleat = (ridge ? 0.042 : -0.038) * [0, 0.55, 1, 0.85, 0.45][t]
      const dome = [0.02, 0.04, -0.105, -0.295, -0.355][t] + sin(a + phase) * 0.075 + pleat - notch * (t >= 3 ? -0.26 : 0.22)
      return [x + rr * cos(a), h + r * dome, z + rr * sin(a) * 0.84]
    }
    for (let i = 0; i < n; i++) {
      const ridge = i % 2 === 0
      const pal = ridge ? ['#d8f17c', '#66bd6b', '#227d62', '#9bd856', '#f8f078'] : ['#96cc5e', '#287759', '#124958', '#4c964d', '#cce96a']
      if (shade) {
        pal[0] = ridge ? '#72bd82' : '#469272'
        pal[1] = ridge ? '#38836b' : '#1e5964'
        pal[2] = ridge ? '#19515c' : '#10344d'
        pal[3] = ridge ? '#66a852' : '#377850'
        pal[4] = ridge ? '#d9e66f' : '#9ec95e'
      }
      const coreCol = warmUnder ? '#f2b274' : pal[0]
      tri([x, h - 0.05, z], p(i, 0), p(i + 1, 0), coreCol, pal[0], pal[0])
      for (let j = 0; j < 4; j++) {
        const a = p(i, j),
          b = p(i + 1, j),
          c = p(i + 1, j + 1),
          d = p(i, j + 1)
        const cA = warmUnder && j === 0 ? '#e9a66b' : pal[j]
        const cB = warmUnder && j === 0 ? '#c88864' : pal[j]
        quad(a, b, c, d, cA, cB, pal[j + 1], pal[j + 1])
      }
    }
  }
  const bark = ['#4f2a38', '#9e4c38', '#e6955d', '#c26a42', '#3e2234', '#743a36', '#b85e3e', '#5d2f38']
  function shadeTree(x, z, near) {
    const y = near ? 0 : 0.42
    // Flared gnarled root buttresses anchoring the central tree into the soil mound
    if (!near) {
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5 + 0.35
        stem(
          [
            [x + cos(a) * 0.18, y + 0.72, z + sin(a) * 0.18, 0.22],
            [x + cos(a + 0.15) * 0.54, y + 0.32, z + sin(a + 0.15) * 0.54, 0.17],
            [x + cos(a + 0.28) * 0.95, y + 0.08, z + sin(a + 0.28) * 0.95, 0.11],
            [x + cos(a + 0.32) * 1.22, y - 0.02, z + sin(a + 0.32) * 1.22, 0.05],
          ],
          ['#4a2736', '#a5503a', '#e08f58', '#6e3836'],
          6,
          0.12,
        )
      }
    }
    // Muscular twisted fluted warm-bark trunk
    stem(
      [
        [x, y, z, near ? 0.27 : 0.56],
        [x + 0.08, y + 0.5, z, 0.34],
        [x + 0.03, 1.58, z - 0.04, near ? 0.26 : 0.28],
        [x + 0.23, 2.35, z - 0.04, near ? 0.27 : 0.31],
        [x + 0.06, 3.14, z, 0.17],
        [x, 3.68, z, 0.09],
      ],
      bark,
      14,
      0.36,
    )
    // Turquoise-cyan water-caustic ripple bands bouncing up the foreground pond-side trunk
    if (near) {
      const bands = [[0.68, 0.265, 0.2], [1.05, 0.255, 0.55], [1.42, 0.26, 0.1], [1.82, 0.268, 0.45], [2.18, 0.262, 0.25]]
      bands.forEach(([bh, br, ph], bi) => {
        for (let k = 0; k < 6; k++) {
          const a0 = -0.35 + k * 0.38,
            a1 = a0 + 0.38
          const h0 = bh + 0.06 * sin(k * 1.7 + ph),
            h1 = bh + 0.06 * sin((k + 1) * 1.7 + ph)
          const cx = x + 0.05 * (bh / 2),
            cz = z - 0.02 * (bh / 2),
            rr = br + 0.014
          const p0 = [cx + rr * cos(a0), h0, cz + rr * sin(a0)],
            p1 = [cx + rr * cos(a1), h1, cz + rr * sin(a1)]
          const q0 = [cx + rr * cos(a0), h0 + 0.045, cz + rr * sin(a0)],
            q1 = [cx + rr * cos(a1), h1 + 0.045, cz + rr * sin(a1)]
          quad(p0, p1, q1, q0, '#39b8b4', '#7ef6df', '#55d8c8', '#2a8a8e')
          gQuad(p0, p1, q1, q0, '#000000', '#38a8a4', '#26787a', '#000000')
        }
      })
    }
    const ends = near
      ? [[0.92, -0.12, 3.84, 1.06], [-0.24, -0.76, 3.92, 1.04], [0.24, 0.76, 4.24, 1.08], [0.78, 0.58, 3.62, 0.78]]
      : [
          [1.52, 0.56, 3.92, 1.24],
          [-1.34, -0.78, 3.91, 1.14],
          [0.19, -1.14, 3.84, 1.14],
          [-0.28, 1.04, 4.46, 1.48],
          [0.64, 0.18, 4.58, 1.32],
          [1.92, 1.15, 3.52, 0.98],
        ]
    ends.forEach(([u, v, h, r], i) => {
      stem(
        [
          [x + 0.08, 1.76 + 0.13 * i, z, near ? 0.15 : 0.18],
          [x + 0.12 + 0.26 * u, 2.58 + 0.09 * i, z + 0.26 * v, 0.19],
          [x + u * 0.84, h - 0.62, z + 0.85 * v, 0.11],
          [x + u, h, z + v, 0.055],
        ],
        bark,
        8,
        0.22,
      )
      fan(x + u, h, z + v, r, 0.95 * i + 0.15, near || i === 2, !near && (i === 0 || i === 3 || i === 5))
    })
    if (near) {
      // Showpiece foreground teardrop lantern beside the pond-side trunk
      drop(-64.64, 2.28, 13.68, 1.22, [-64.44, 2.92, 13.54], 0.68, true)
    } else {
      // Staggered seed lanterns + warm coral under-canopy mushroom glow + curly left canopy tips
      drop(-58.11, 2.45, 13.23, 1.08, [-58.01, 3.46, 12.68], 0.52, true)
      drop(-60.52, 2.94, 11.16, 0.94, [-60.3, 3.4, 11.5], 0.82, true)
      drop(-59.12, 2.16, 10.84, 0.74, [-59.08, 3.38, 11.24], 0.24, true)
      drop(-60.15, 2.52, 10.06, 0.66, [-60.02, 3.26, 10.42], 0.44, false)
      // Warm backlit coral parasol-cap under the far-left bough (matching 07.png)
      for (let i = 0; i < 14; i++) {
        const a = (TAU * i) / 14,
          b = a + TAU / 14,
          ux = -57.45,
          uh = 3.34,
          uz = 13.52
        tri(
          [ux, uh - 0.12, uz],
          polar(ux, uh + 0.04, uz, 0.48, a),
          polar(ux, uh + 0.04, uz, 0.48, b),
          '#ffe58e',
          i % 2 ? '#ff7f5e' : '#d94f56',
          '#ff9e66',
        )
      }
      halo(-57.45, 3.26, 13.52, 0.52, 0.32, '#ff8a52', 0, 0)
      // Iconic spiraling chartreuse frond curls at the outer left canopy rim
      curl(-57.02, 2.95, 13.78, 0.28, 1)
      curl(-57.58, 3.02, 14.28, 0.24, -1)
    }
  }
  return {
    batches,
    glow,
    paintInto,
    tri,
    quad,
    gQuad,
    polar,
    o,
    block,
    halo,
    glowPool,
    steam,
    stem,
    disc,
    rosette,
    spray,
    curl,
    drop,
    shadeTree,
  }
}
