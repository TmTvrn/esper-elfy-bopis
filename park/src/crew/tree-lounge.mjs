// The quiet lounge round the central tree: skylight, ring seat, curved banquettes and side table.
import {randomAt} from '../core/random.mjs'
import {Y, TAU, INK} from './campus-kit.mjs'
import {cos, sin} from '../core/scene-context.mjs'

export function buildTreeLounge({
  well,
  hx,
  hz,
  block,
  gQuad,
  polar,
  disc,
  shadeTree,
  put,
  rosette,
  spray,
  quad,
  curl,
  tri,
  stem,
  o,
  steam,
  halo,
}) {
  // ---- quiet lounge ----
  // Recessed coffered warm timber skylight well + diagonal translucent golden-peach sunbeams.
  well(hx, hz, 4.4, 4.4, '#b8714d', false)
  for (const s of [-1, 1]) {
    block(hx + s * 2.2, 4.725, hz, 0.09, 0.045, 4.46, '#ffc578', 0, true)
    block(hx, 4.725, hz + s * 2.2, 4.46, 0.045, 0.09, '#ffc578', 0, true)
    block(hx + s * 2.32, 4.88, hz, 0.16, 0.24, 4.68, '#9c573c')
    block(hx, 4.88, hz + s * 2.32, 4.68, 0.24, 0.16, '#9c573c')
  }
  for (let i = -3; i <= 3; i++) {
    block(hx + i * 0.59, 5.018, hz, 0.044, 0.064, 4.38, '#ffe798', 0, true)
    block(hx, 5.018, hz + i * 0.59, 4.38, 0.064, 0.044, '#ffdf8e', 0, true)
  }
  // Delicate slanting polygonal skylight sunbeams pouring through breaks in the canopy
  for (const [tx, tz, bx, bz, w] of [[-58.4, 12.5, -60.6, 10.6, 0.48], [-59.9, 11.6, -61.9, 9.9, 0.42], [-58.1, 11.1, -59.8, 9.1, 0.36]]) {
    for (const [ox, oz] of [[w, w * 0.4], [-w * 0.3, w]]) {
      const K = '#000000',
        C = '#ffd48c'
      gQuad([tx - ox, 4.85, tz - oz], [tx, 4.85, tz], [bx, 0.04, bz], [bx - ox * 1.5, 0.04, bz - oz * 1.5], K, C, K, K)
      gQuad([tx, 4.85, tz], [tx + ox, 4.85, tz + oz], [bx + ox * 1.5, 0.04, bz + oz * 1.5], [bx, 0.04, bz], C, K, K, K)
    }
  }
  // Organic scalloped leaf-shaped golden-peach dappled sunlight patches across the purple carpet
  for (let i = 0; i < 42; i++) {
    const a = i * 2.38,
      r = 2.36 + randomAt(i) * 1.05
    const [x, y, z] = polar(hx, 0.013 + i * 0.00005, hz, r, a)
    const rx = 0.075 + 0.11 * randomAt(i + 31),
      rz = 0.065 + 0.095 * randomAt(i + 17)
    disc(x, y, z, rx, rz, '#eba87e', '#7d557c', 7)
  }
  shadeTree(hx, hz, false)
  disc(hx, 0.009, hz, 2.55, 2.54, '#251b3e', '#453460', 24)
  put('post', hx, Y + 0.25, hz, 1.5, 0.5, 1.5, '#513044')
  disc(hx, 0.507, hz, 1.5, 1.5, '#331832', '#49313c', 24)
  // Chunky sculpted agave rosettes & colorful buds encircling the flared central tree roots
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.48,
      rr = 0.88 + 0.22 * (i % 2)
    rosette(hx + rr * cos(a), 0.51, hz + rr * sin(a), 0.38 + 0.08 * (i % 2), i % 3, a)
  }
  // Continuous honey-timber seat sections over teal-and-gold glazed aprons + warm under-lip glow.
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10
    for (let j = 0; j < 2; j++)
      spray(hx + 1.12 * cos(a + j * 0.31), 0.49, hz + 1.12 * sin(a + j * 0.31), 0.42 + 0.14 * randomAt(i + 3 * j), 2 * i + j, i % 3 === 0)
    if (i === 2 || i === 3 || i === 7) continue
    for (let k = 0; k < 4; k++) {
      const b = a + (k - 2) * 0.153
      const p = (r, y, t) => polar(hx, y, hz, r, b + t * 0.151)
      quad(p(1.41, 0.538, 0), p(1.41, 0.538, 1), p(2.18, 0.538, 1), p(2.18, 0.538, 0), '#854336', '#ad5230', '#ffc26e', '#e89048')
      quad(p(2.18, 0.538, 0), p(2.18, 0.538, 1), p(2.18, 0.446, 1), p(2.18, 0.446, 0), '#ffb05a', '#ec9652', '#91463a', '#783536')
      quad(p(2.08, 0.443, 0), p(2.08, 0.443, 1), p(2.08, 0.113, 1), p(2.08, 0.113, 0), '#193646', '#124052', '#3d997b', '#206f69')
      quad(
        p(2.092, 0.405, 0.45),
        p(2.092, 0.29, 0.82),
        p(2.092, 0.16, 0.45),
        p(2.092, 0.29, 0.07),
        '#ffd472',
        '#ea994e',
        '#cf7647',
        '#efa95e',
      )
      quad(p(2.12, 0.16, 0), p(2.12, 0.16, 1), p(2.12, 0.037, 1), p(2.12, 0.037, 0), '#b5633c', '#c8713d', '#4a283b', '#421f37')
      // Soft warm amber bounce beneath overhanging seat lip
      gQuad(p(2.08, 0.43, 0), p(2.08, 0.43, 1), p(2.38, 0.02, 1), p(2.38, 0.02, 0), '#ff9d45', '#ff9d45', '#000000', '#000000')
      if (k === 0 || k === 3) block(...p(1.88, 0.261, k === 0 ? 0 : 1), 0.107, 0.52, 0.63, '#be6940', b + Math.PI / 2)
    }
  }
  curl(-58.86, 0.48, 13.21, 0.68, 1)
  curl(-60.46, 0.5, 11.8, 0.42, -1)
  curl(-58.35, 0.5, 11.8, 0.5, -1)

  // Plush pleated plum-and-brass curved banquettes, continuous brass piping, stitched cushions,
  // cozy patterned geometric quilt throw with golden tassels, and tucked side table + lamp + mug.
  const couch = (a, h, r = 3.4) => polar(hx, h, hz, r, a)
  // M16 (#151) backrest inset (k===8) & M16F (#158) moss boucle seat cushion field (k===9,10) across both twin arcs:
  // UVs aligned to stitched cushion breaks via physical arc length (2 pleated channels = 1 tile, 8 exact repeats
  // per 16-channel banquette) with verified inward backrest / upward seat normals and 0 net tri delta.
  const inset = {xyz: [], uv: [], rgb: []},
    seat = {xyz: [], uv: [], rgb: []}
  const uvV = (b, [x, h, z], u, v, s) => {
    b.xyz.push(x, Y + h, -z)
    b.uv.push(u, v)
    b.rgb.push(s, s, s)
  }
  const uvQuad = (b, p0, u0, v0, s0, p1, u1, v1, s1, p2, u2, v2, s2, p3, u3, v3, s3) => {
    uvV(b, p0, u0, v0, s0)
    uvV(b, p1, u1, v1, s1)
    uvV(b, p2, u2, v2, s2)
    uvV(b, p0, u0, v0, s0)
    uvV(b, p2, u2, v2, s2)
    uvV(b, p3, u3, v3, s3)
  }
  for (const start of [1.525, -0.025]) {
    // Subtle dark plum contact shadow apron directly beneath each banquette
    for (let j = 0; j < 16; j++) {
      const a = start + j * 0.0645,
        b = a + 0.0641
      quad(
        couch(a, 0.008, 2.88),
        couch(b, 0.008, 2.88),
        couch(b, 0.008, 3.94),
        couch(a, 0.008, 3.94),
        '#261c3d',
        '#261c3d',
        '#392a57',
        '#392a57',
      )
    }
    for (let j = 0; j < 16; j++) {
      const a = start + j * 0.0645,
        b = a + 0.0641
      const puff = j % 2 === 0 ? 0.026 : -0.014
      const P = (r, h, t) => {
        const midBoost = t > 0.15 && t < 0.85 ? puff : 0
        return couch(a + (b - a) * t, h, r + midBoost)
      }
      const hi = j % 2 === 0 ? '#8c7cc0' : '#7363a6',
        mid = j % 2 === 0 ? '#594a8d' : '#443974',
        lo = j % 2 === 0 ? '#3a2f63' : '#2e2552'
      const profile = [
        [3.83, 0.13, '#35203a'],
        [3.84, 0.18, '#d68448'],
        [3.85, 0.22, '#ffcb7a'],
        [3.86, 0.78, mid],
        [3.83, 0.87, hi],
        [3.77, 0.892, '#ffd180'],
        [3.73, 0.884, '#f0a456'],
        [3.67, 0.845, '#6b5b9e'],
        [3.6, 0.492, lo],
        [3.16, 0.515, hi],
        [2.99, 0.488, '#8674b5'],
        [2.955, 0.395, '#4b417d'],
        [2.955, 0.21, '#32284a'],
        [2.96, 0.155, '#d9864c'],
        [3.83, 0.13, '#3a1f36'],
      ]
      for (let k = 1; k < profile.length; k++) {
        const [r, h, c] = profile[k - 1],
          [u, y, d] = profile[k]
        if (k === 8 || k === 9 || k === 10) {
          // k===8: inner backrest (M16 embroidered leaves); k===9,10: horizontal seat cushion + bullnose (M16F moss boucle).
          // Right-handed +U increases viewer-right (-angle); 2 channels = 1.0 repeat so integer wraps land on stitched cords.
          const A0 = P(r, h, 0),
            Am = P(r, h, 0.5),
            A1 = P(r, h, 1)
          const B0 = P(u, y, 0),
            Bm = P(u, y, 0.5),
            B1 = P(u, y, 1)
          const dL = Math.hypot((Am[0] + Bm[0] - A0[0] - B0[0]) * 0.5, (Am[2] + Bm[2] - A0[2] - B0[2]) * 0.5)
          const dR = Math.hypot((A1[0] + B1[0] - Am[0] - Bm[0]) * 0.5, (A1[2] + B1[2] - Am[2] - Bm[2]) * 0.5)
          const u0 = (16 - j) * 0.5,
            u1 = (15 - j) * 0.5,
            um = u0 - 0.5 * (dL / (dL + dR))
          const buf = k === 8 ? inset : seat
          const [v0, v1, s0, s1] =
            k === 8
              ? [0.88, 0.12, j % 2 === 0 ? 1 : 0.94, j % 2 === 0 ? 0.78 : 0.73]
              : k === 9
                ? [1.4053, 0.3947, j % 2 === 0 ? 0.72 : 0.67, j % 2 === 0 ? 0.98 : 0.91]
                : [0.3947, 0, j % 2 === 0 ? 0.98 : 0.91, j % 2 === 0 ? 0.88 : 0.82]
          uvQuad(buf, A0, u0, v0, s0, Am, um, v0, s0, Bm, um, v1, s1, B0, u0, v1, s1)
          uvQuad(buf, Am, um, v0, s0, A1, u1, v0, s0, B1, u1, v1, s1, Bm, um, v1, s1)
        } else {
          // Split each pleated channel into two half-segments for puffy curved vertical ribs
          quad(P(r, h, 0), P(r, h, 0.5), P(u, y, 0.5), P(u, y, 0), c, c, d, d)
          quad(P(r, h, 0.5), P(r, h, 1), P(u, y, 1), P(u, y, 0.5), c, c, d, d)
        }
        if (j === 0 || j === 15) {
          const t = j === 0 ? 0 : 1
          tri(P(3.69, 0.4, t), P(r, h, t), P(u, y, t), '#443564', c, d)
        }
      }
      // Tapering timber feet with burnished brass foot ferrules
      if (j % 4 === 0 || j === 15)
        for (const r of [3.12, 3.7]) {
          block(...P(r, 0.1, 0.5), 0.12, 0.16, 0.13, '#87453c', a)
          block(...P(r, 0.022, 0.5), 0.105, 0.044, 0.11, '#f2b25c', a)
        }
      // Crisp stitched channel seam cords between pleats
      const line = [
        P(3.862, 0.23, 0),
        P(3.862, 0.78, 0),
        P(3.815, 0.872, 0),
        P(3.671, 0.85, 0),
        P(3.6, 0.508, 0),
        P(3.12, 0.522, 0),
        P(2.965, 0.478, 0),
      ]
      stem(
        line.map(p => [...p, 0.0085]),
        ['#a885b8', '#47356e'],
        3,
      )
      // Cozy patterned woven quilt throw draped over the foreground banquette end with golden tassels
      if (start > 1 && j >= 11) {
        const stripe = ['#f6d497', '#7d5ca3', '#fea673', '#d85c6b', '#4d3d7e'][j - 11]
        const accent = ['#d9785a', '#f8dc9e', '#5d4685', '#f9d594', '#f49f6e'][j - 11]
        const hem = [[3.24, 0.536], [3.55, 0.565], [3.66, 0.895], [3.792, 0.936], [3.888, 0.828], [3.896, 0.55], [3.896, 0.34]]
        for (let k = 1; k < hem.length; k++) {
          const [r, h] = hem[k - 1],
            [u, y] = hem[k]
          const c0 = k === 3 || k === 5 ? accent : stripe
          quad(P(r, h, 0), P(r, h, 1), P(u, y, 1), P(u, y, 0), c0, c0, k === 6 ? '#7c4666' : stripe, stripe)
        }
        for (let l = 0; l < 4; l++) {
          const [x, h, z] = P(3.9, 0.285, 0.12 + l * 0.25)
          put('flute', x, Y + h, z, 0.025, 0.12, 0.025, l % 2 ? '#ffd076' : '#f29356')
        }
      }
    }
  }
  // Plush embroidered pillows along both curved banquettes
  for (const [a, c, rim] of [
    [0.02, '#ed9561', '#ffcf8c'],
    [0.5, '#ff8b66', '#ffc686'],
    [0.68, '#9c96dc', '#d2c9f7'],
    [1.575, '#ff9566', '#ffd18c'],
    [1.7, '#e76c6e', '#ffaa85'],
  ]) {
    const [x, y, z] = couch(a, 0.705, 3.485)
    o(x, y, z, 0.35, 0.28, 0.19, c, 0.24, a + Math.PI / 2, 0.17)
    // Embroidered pale-gold three-leaf sprout emblem on each cushion face
    for (let k = -1; k <= 1; k++)
      o(...couch(a + k * 0.023, 0.726 - 0.026 * Math.abs(k), 3.314), 0.038, 0.075, 0.018, rim, 0, a + Math.PI / 2, -0.64 * k, true)
  }
  // Stitched book pocket with illustrated moon comic, ribbon marker, and steaming lidded mug in molded well.
  {
    const a = 1.97
    block(...couch(a, 0.597, 3.89), 0.43, 0.39, 0.055, '#352b6e', a + Math.PI / 2)
    block(...couch(a, 0.485, 3.93), 0.5, 0.27, 0.048, '#755d9c', a + Math.PI / 2)
    block(...couch(a + 0.032, 0.52, 3.96), 0.049, 0.24, 0.016, '#fa7959', a + Math.PI / 2)
    for (const [k, r, c] of [[0, 0.064, '#ffd873'], [0.01, 0.054, '#352b6e']])
      o(...couch(a + k, 0.688, 3.927 + k), r, r, 0.009, c, 0, a + Math.PI / 2, 0, true)
    // Tiny peeking pink creature ear-dots + stars on comic cover
    o(...couch(a - 0.022, 0.635, 3.925), 0.036, 0.032, 0.01, '#ff86a4', 0, a + Math.PI / 2, 0, true)
    o(...couch(a + 0.028, 0.71, 3.926), 0.014, 0.014, 0.01, '#fff2b2', 0, a + Math.PI / 2, 0, true)
    // Molded wooden cup well + lavender-and-ivory lidded mug with rising curls of steam
    const [x, , z] = couch(1.838, 0.66, 3.69)
    for (const [h, r, d, c] of [
      [0.879, 0.158, 0.04, '#f29d55'],
      [0.902, 0.118, 0.012, INK],
      [0.99, 0.084, 0.18, '#ffcf8a'],
      [1.082, 0.093, 0.032, '#9962b0'],
      [1.124, 0.024, 0.078, '#e9988d'],
    ])
      put('post', x, Y + h, z, r, d, r, c)
    steam(x, 1.18, z, 0.85, 1.2)
  }
  // Compact round walnut-and-brass side table tucked neatly in the couch crescent gap (clear of aisles)
  // holding a tiny glowing peach-glass mushroom lamp and a steaming turquoise ceramic mug!
  {
    const [tx, , tz] = couch(1.22, 0, 3.3)
    disc(tx, 0.008, tz, 0.34, 0.34, '#251b3e', '#42315f', 12)
    // 3 slender splayed walnut legs with brass feet
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3 + 0.4
      stem(
        [[tx + cos(a) * 0.12, 0.51, tz + sin(a) * 0.12, 0.024], [tx + cos(a) * 0.21, 0.05, tz + sin(a) * 0.21, 0.018]],
        ['#6d3a34', '#b86d42', '#e6a05c'],
        5,
      )
      put('post', tx + cos(a) * 0.21, Y + 0.025, tz + sin(a) * 0.21, 0.024, 0.05, 0.024, '#f4ba5e')
    }
    // Beveled round walnut top with golden-brass rim band
    put('post', tx, Y + 0.535, tz, 0.27, 0.042, 0.27, '#b96c40')
    put('post', tx, Y + 0.532, tz, 0.285, 0.024, 0.285, '#f4ba5e')
    // Tiny glowing peach-glass mushroom lamp on the side table
    const lx = tx - 0.08,
      lz = tz - 0.06
    put('post', lx, Y + 0.575, lz, 0.065, 0.04, 0.065, '#e5a14c')
    put('post', lx, Y + 0.67, lz, 0.022, 0.16, 0.022, '#ffd174')
    for (let i = 0; i < 10; i++) {
      const a = (TAU * i) / 10,
        b = a + TAU / 10
      tri([lx, 0.84, lz], polar(lx, 0.74, lz, 0.14, a), polar(lx, 0.74, lz, 0.14, b), '#fff6c4', i % 2 ? '#ffb868' : '#ff9957', '#ffd484')
      tri([lx, 0.72, lz], polar(lx, 0.74, lz, 0.14, b), polar(lx, 0.74, lz, 0.14, a), '#ffe594', '#ffab5c', '#ffd07a')
    }
    halo(lx, 0.77, lz, 0.3, 0.28, '#ffaa56', 0.52, 0.36, '#ff9445')
    // Steaming turquoise ceramic tea mug + tiny coaster
    const mx = tx + 0.11,
      mz = tz + 0.08
    put('post', mx, Y + 0.562, mz, 0.07, 0.012, 0.07, '#f2b86a')
    put('post', mx, Y + 0.62, mz, 0.052, 0.11, 0.052, '#3eb5a8')
    put('post', mx, Y + 0.675, mz, 0.046, 0.012, 0.046, '#ffe8b8', 0, 0, 0, true)
    o(mx + 0.052, 0.62, mz, 0.022, 0.038, 0.012, '#2c8f88')
    steam(mx, 0.7, mz, 0.95, 3.4)
  }

  return {couch, inset, seat}
}
