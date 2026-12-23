// The fixed parts of the Listening Room: warm floor and soffit, the north wall gallery, and the warm light, moths and drum pup.
import * as T from 'three'
import {V, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {lightPoolMaterial} from '../../core/light-pool.mjs'

export function buildRoomShell(kit) {
  const {put, FL, tau, GX, GZ, pt, face, join, radial, turned, pool, WOOD, PI} = kit
  for (let i = 0; i < 20; i++) {
    const x = -18.79 + i * 0.58,
      y = FL + 0.012
    for (let z = 60.2, j = 0; z < 79.8; j++) {
      const t = Math.min(79.8, z + (j ? 3.5 + randomAt(i + j) * 1.3 : 1 + 3 * randomAt(i)))
      const c = WOOD[(i * 3 + j * 4 + (i >> 2)) % 5]
      const row = (u, k) => [
        pt([x, y, u], '#652e38', k),
        pt([x + 0.009, y, u], '#f5ac70', k),
        pt([x + 0.023, y, u], c, k),
        pt([x + 0.45, y, u], c, k * 0.89),
        pt([x + 0.577, y, u], c, k * 0.76),
        pt([x + 0.58, y, u], '#6e3844', k),
      ]
      const k = 0.68 + 0.29 * randomAt(i + j * 4)
      join(row(z, 0.67 * k), row(z + 0.012, k), false)
      join(row(z + 0.012, k), row(t, k * 0.76), false)
      for (let s = 0; s < 5; s++) {
        const xx = x + 0.06 + 0.44 * randomAt(27 * i + 13 * j + s),
          p = z + 0.11 * (t - z) * s
        face(
          pt([xx, y + 0.002, p], '#622d39', 1, 0),
          pt([xx + 0.012, y + 0.002, p + 0.17 * (t - z)], '#763337', 1, 0.28),
          pt([xx + 0.015, y + 0.002, p + 0.48 * (t - z)], '#ffbd83', 1, 0),
        )
      }
      z = t
    }
  }
  for (const [x, z, r] of [
    [-11.88, 66.9, 0.53],
    [-11.45, 68.45, 0.49],
    [-10.8, 67.6, 0.46],
    [-9.5, 68.2, 0.55],
    [-8.28, 69, 0.32],
    [-9.2, 71.8, 0.52],
    [-16.1, 68.35, 0.49],
    [-15.6, 71.7, 0.46],
    [-12.3, 74.6, 0.58],
    [-10.4, 76, 0.64],
    [-8.55, 73.2, 0.49],
    [-14.3, 63.5, 0.46],
  ]) {
    const y = FL + 0.017
    pool(x, y, z, 2.1 * r, 1.94 * r, '#ffb449', 0.64)
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10
      const petal = (s, w, opacity) => pt(radial(x, y + 0.001, z, r * s, a + w), '#ffe595', 1, opacity)
      face(petal(0.15, 0, 0.42), petal(0.58, -0.24, 0.78), petal(0.96, -0.13, 0.58), petal(0.98, 0.11, 0.58))
      face(petal(0.15, 0, 0.42), petal(0.98, 0.11, 0.58), petal(0.58, 0.24, 0.78))
    }
  }
  for (const [x, z, w, d] of [
    [GX, GZ, 2.55, 2.45],
    [-10.5, 65, 1.62, 0.98],
    [-9.7, 70, 1.22, 1.02],
    [-8.2, 70, 0.96, 0.78],
    [-13, 70, 2.55, 1.58],
    [-15.7, 76.8, 1.6, 1.3],
    [-11, 73.6, 1.72, 1.72],
    [-17.0, 62.35, 1.2, 1.1],
    [-13.4, 62.35, 1.2, 1.1],
    [-9.8, 62.35, 1.2, 1.1],
  ]) {
    pool(x, FL + 0.019, z, w, d, '#220f32', 0.87)
  }
  // ---- Walnut soffit at the entrance.
  put('box', -13, 8.7, 60.75, 11.6, 0.3, 0.9, '#8c5a3a')
  put('box', -13, 8.52, 60.75, 11.6, 0.03, 0.88, '#ffbd5c', 0, 0, 0, true)
  for (let i = 0; i < 14; i++)
    put('stone', -18.5 + i * 0.85, 8.43, 60.75 + (i % 2 ? 0.18 : -0.18), 0.065, 0.07, 0.065, '#ffe3a0', 0, 0, 0, true)
  // The amber resonator hangs below the converging strips, its fluted
  // sound holes opening onto a luminous disc just behind the pierced face.
  turned(GX, 0, GZ, 48, [
    [0, 8.972, '#ffd84d'],
    [2.06, 8.972, '#ffc434'],
    [2.13, 8.932, '#ff943d'],
    [2.21, 8.985, '#a64042'],
    [2.26, 9.08, '#6a2846'],
    [2.28, 9.18, '#431c36'],
  ])
  turned(GX, 0, GZ, 48, [[2.07, 8.93, '#ffba44', 0.022], [2.16, 8.958, '#d45a36', 0.028], [2.22, 9.02, '#7c2c44', 0.018]])
  for (const [ri, ro, n, y] of [[0.24, 0.7, 22, 8.848], [0.77, 1.34, 38, 8.888], [1.42, 2.08, 56, 8.928]]) {
    turned(GX, y, GZ, n, [
      [ri - 0.08, 0.052, '#621f36'],
      [ri - 0.042, -0.028, '#ff9e2b'],
      [ri, -0.002, '#ffdf6e'],
      [ri + 0.014, 0.024, '#862e1b'],
    ])
    for (let i = 0; i < n; i++) {
      const k = 0.86 + 0.15 * sin(i * 0.72)
      const edge = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]]
      const ring = (hole, depth) =>
        edge.map(([u, v], j) => {
          const t = (j * PI) / 4 - (3 * PI) / 4
          if (hole) {
            u = 0.5 + cos(t) * 0.42
            v = 0.5 + sin(t) * 0.31
          }
          return pt(
            radial(GX, y + depth, GZ, ri + u * (ro - ri), ((i + v) * tau) / n),
            depth ? '#ffb020' : hole ? '#9c3b1c' : j < 3 ? '#cc6026' : '#ffa844',
            k,
          )
        })
      const rim = ring(true, 0)
      join(ring(false, 0), rim)
      join(rim, ring(true, 0.032))
    }
  }
  turned(GX, 0, GZ, 24, [[0, 8.818, '#fff6bc'], [0.13, 8.828, '#ffad38'], [0.21, 8.856, '#96381c'], [0.24, 8.882, '#5f2030']])
  pool(GX, 8.812, GZ, 2.15, 2.15, '#ffbc3b', 0.34, 24)
  // Pleated absorbers fold out to the former batten line, with amber footlights and rising warm cove wash.
  for (let i = 0; i < 20; i++) {
    const z = 64.1 + i * 0.7,
      h = 8.58 + 0.38 * randomAt(i)
    const peak = pt([-18.4, h, z - 0.06], '#ff9d58'),
      foot = pt([-18.4, 6.24, z + 0.04], '#ffc24e')
    for (const s of [-1, 1]) {
      const base = pt([-18.76, 6.17, z + s * 0.35], '#6e243a')
      const tip = pt([-18.76, h - 0.33 + s * 0.14, z + s * 0.35], s === 1 ? '#782a38' : '#eb7c36')
      const mid = pt([-18.44, 7.14, z], s === 1 ? '#783344' : '#c85932')
      face(base, tip, peak, mid)
      face(base, mid, foot)
      face(tip, peak, pt([-18.8, h + 0.05, z], '#4e213c'))
    }
    // Soft vertical amber backlight wash rising up each pleat
    face(
      pt([-18.42, 6.26, z - 0.16], '#ffb842', 1, 0.58),
      pt([-18.42, 6.26, z + 0.16], '#ffb842', 1, 0.58),
      pt([-18.42, 7.55, z + 0.24], '#ff8832', 1, 0),
      pt([-18.42, 7.55, z - 0.24], '#ff8832', 1, 0),
    )
    pool(-18.32, FL + 0.018, z, 0.64, 0.48, '#ffa438', 0.88)
    put('box', -18.54, 6.22, z, 0.14, 0.055, 0.16, '#5a2a3e')
    put('stone', -18.48, 6.27, z, 0.082, 0.038, 0.11, '#ffe272', 0, 0, 0, true)
  }
  put('box', -18.61, 6.15, 70.775, 0.39, 0.16, 14.05, '#622845')
  // Layered strips of punched felt follow the rails north. Each cell has a
  // tapered octagonal aperture with 3D cutout depth and a glowing coral-gold hem.
  for (const [idx, X] of [-18.19, -16.84, -15.87, -13.24, -12.36, -10.71, -9.84, -8.98, -7.69].entries()) {
    const indigo = idx % 3 === 0
    for (let j = 0; j < 32; j++) {
      const z = 62.9 + j * 0.5
      if (Math.hypot(X - GX, Math.max(0, Math.abs(z + 0.25 - GZ) - 0.25)) < 2.38) continue
      const p = (u, v, c, off = 0, dx = 0) => {
        const Z = z + 0.5 * u,
          t = Z * 1.66 + idx * 0.72
        // Lift the scallops into a shallow pocket above the suspended turntable.
        const relief = Math.max(0, Math.min(1, (1.68 - Math.abs(Z - 68.7)) * 2, (1.86 - Math.abs(X + 10)) * 2))
        const low = (8.63 + 0.18 * sin(t) + 0.065 * cos(2 * t) + 0.055 * sin(Z * 0.91)) * (1 - relief) + 9.12 * relief
        return pt([X + dx + 0.2 * sin(t * 0.53) + v * 0.095, low + (9.18 - low) * v + off, Z], c, 0.85 + 0.14 * cos(t))
      }
      const shade = indigo ? '#5c4c96' : '#a63a64',
        top = indigo ? '#312154' : '#521b42',
        holeIn = indigo ? '#20143c' : '#38102d'
      const border = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]]
      const ring = border.map(([u, v]) => p(u, v, v === 1 ? top : shade))
      const hole = border.map((_, k) => {
        const a = (k * PI) / 4 - (3 * PI) / 4
        return p(0.5 + 0.275 * cos(a) * (1 - 0.42 * sin(a)), 0.49 + 0.315 * sin(a), k < 3 ? shade : top)
      })
      const holeBack = border.map((_, k) => {
        const a = (k * PI) / 4 - (3 * PI) / 4
        return p(0.5 + 0.275 * cos(a) * (1 - 0.42 * sin(a)), 0.49 + 0.315 * sin(a), holeIn, 0, 0.048)
      })
      join(ring, hole)
      join(hole, holeBack)
      // Sequenced cells sit inside the punched felt. Leave the tail of each wave dark.
      if (z >= 66.9 && z < 72.4 && idx !== 2 && (idx < 4 || z >= 70.4)) {
        const step = (j + idx * 2) % 10
        if (step < 7) {
          const hue = ['#ff9633', '#ff692a', '#ffc02a', '#355aff', '#46baff', '#18e2cf', '#7fff91'][step]
          const lens = (r, d) =>
            holeBack.map((_, k) => {
              const a = (k * PI) / 4 - (3 * PI) / 4
              return p(
                0.5 + r * 0.275 * cos(a) * (1 - 0.42 * sin(a)),
                0.49 + r * 0.315 * sin(a),
                r === 1 ? hue : k < 4 ? '#fff9a9' : hue,
                0,
                d,
              )
            })
          const rim = lens(0.74, 0.025)
          join(lens(1, 0.048), rim)
          for (let k = 1; k < 7; k++) face(rim[0], rim[k], rim[k + 1])
        }
      }
      // Two-plane faceted peach-to-gold piping along the undulating lower crest
      face(p(0, 0, '#f6766a'), p(1, 0, '#f6766a'), p(1, 0, '#ffb876', -0.018, 0.012), p(0, 0, '#ffb876', -0.018, 0.012))
      face(
        p(0, 0, '#ffb876', -0.018, 0.012),
        p(1, 0, '#ffb876', -0.018, 0.012),
        p(1, 0, '#ffe098', -0.026, 0.042),
        p(0, 0, '#ffe098', -0.026, 0.042),
      )
    }
  }
  // Warm recessed brass ceiling spotlights with soft halo rings between the wave baffles
  for (const x of [-17.24, -11.76, -8.24])
    for (let z = 64; z < 78.8; z += 2.45) {
      put('post', x, 8.986, z, 0.124, 0.064, 0.124, '#8b4836')
      put('band', x, 8.952, z, 0.108, 0.108, 0.12, '#e29b4a', PI / 2)
      put('post', x, 8.944, z, 0.088, 0.02, 0.088, '#ffe39b', 0, 0, 0, true)
      pool(x, 8.938, z, 0.38, 0.38, '#ffd06e', 0.32, 12)
    }

  // =====================================================================================================
  // Listening shells at the front glass: three ribbed cocoons open to the entrance, one per hero product.
}

export function buildNorthWallGallery(kit) {
  const {put, Y1, tau, AQUA, pt, face, PI} = kit
  // North Wall Acoustic Gallery (above L2/W, y 8.24..9.08, z 79.76):
  //   Glowcurl wheel echo (Studio #113, carved copper-gold resonator medallion) flanked by a warm backlit
  //   Acoustic Frequency Equalizer panel and a graduated brass Chime-Pipe rack. Clear of all L2/W shelving.
  // =====================================================================================================
  {
    const x = -14.4,
      y = Y1 + 2.66,
      z = 79.78
    put('post', x, y, z, 0.51, 0.09, 0.51, '#53263d', PI / 2)
    put('band', x, y, z - 0.05, 0.49, 0.49, 0.26, '#e49c42', 0, 0, 0)
    put('post', x, y, z - 0.03, 0.45, 0.07, 0.45, '#6e4126', PI / 2)
    put('post', x, y, z - 0.06, 0.41, 0.04, 0.41, '#3d1e2b', PI / 2)
    for (let k = 0; k < 14; k++) {
      const a = (k * tau) / 14
      put('round', x + cos(a) * 0.34, y + sin(a) * 0.34, z - 0.1, 0.068, 0.056, 0.032, '#3fb8b2', 0, 0, a)
    }
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12 + 0.2
      put('round', x + cos(a) * 0.22, y + sin(a) * 0.22, z - 0.11, 0.042, 0.052, 0.032, '#a8c43a', 0, 0, a)
    }
    for (let k = 0; k < 10; k++) {
      const a = (k * tau) / 10
      put('spire', x + cos(a) * 0.08, y + sin(a) * 0.08, z - 0.12, 0.022, 0.11, 0.022, '#f0be4a', 0, 0, a - PI / 2)
    }
    put('seed', x, y, z - 0.12, 0.058, 0.058, 0.034, '#ffe47e', 0, 0, 0, true)
    face(
      pt([x - 0.64, y - 0.64, z - 0.01], '#ffaa38', 1, 0),
      pt([x + 0.64, y - 0.64, z - 0.01], '#ffaa38', 1, 0),
      pt([x + 0.64, y + 0.64, z - 0.01], '#ffd468', 1, 0.35),
      pt([x - 0.64, y + 0.64, z - 0.01], '#ffd468', 1, 0.35),
    )
    // Framed Acoustic Frequency Equalizer display (right of Glowcurl wheel)
    const ex = -12.55,
      ey = Y1 + 2.58,
      ez = 79.76
    put('box', ex, ey, ez, 1.58, 0.64, 0.06, '#321d46')
    put('box', ex, ey, ez - 0.025, 1.46, 0.52, 0.025, '#19122c')
    for (const dy of [-0.3, 0.3]) put('box', ex, ey + dy, ez - 0.035, 1.6, 0.042, 0.045, '#d99342')
    for (const dx of [-0.78, 0.78]) put('box', ex + dx, ey, ez - 0.035, 0.042, 0.64, 0.045, '#d99342')
    const eqH = [0.16, 0.38, 0.26, 0.44, 0.22, 0.14, 0.34, 0.46, 0.28, 0.19, 0.41, 0.31, 0.18, 0.29]
    eqH.forEach((hh, i) => {
      const bx = ex - 0.62 + i * 0.095
      put(
        'box',
        bx,
        ey - 0.22 + hh / 2,
        ez - 0.046,
        0.056,
        hh,
        0.018,
        i % 5 === 2 ? AQUA : i % 4 === 0 ? '#ffb842' : '#ffe86e',
        0,
        0,
        0,
        true,
      )
    })
    put('box', ex, ey - 0.23, ez - 0.046, 1.38, 0.018, 0.016, '#ff9e4a', 0, 0, 0, true)
    // Backlit Brass Chime-Pipe acoustic rack (left of Glowcurl wheel)
    const cx = -16.45,
      cy = Y1 + 2.58,
      cz = 79.76
    put('box', cx, cy, cz, 1.38, 0.62, 0.06, '#3a1d44')
    put('box', cx, cy, cz - 0.024, 1.26, 0.5, 0.02, '#241232')
    for (const dy of [-0.29, 0.29]) put('box', cx, cy + dy, cz - 0.035, 1.4, 0.038, 0.045, '#c87b3e')
    for (let i = 0; i < 9; i++) {
      const px = cx - 0.52 + i * 0.13,
        ph = 0.22 + 0.24 * (0.5 + 0.5 * sin(i * 0.9 + 0.4))
      put('post', px, cy + 0.22 - ph / 2, cz - 0.052, 0.024, ph, 0.024, i % 3 === 0 ? '#48c4ba' : i % 2 ? '#f0b24a' : '#d9783e')
      put('seed', px, cy + 0.22 - ph, cz - 0.052, 0.028, 0.02, 0.028, '#ffe694', 0, 0, 0, true)
    }
    face(
      pt([cx - 0.66, cy - 0.28, cz - 0.038], '#ff9c38', 1, 0.32),
      pt([cx + 0.66, cy - 0.28, cz - 0.038], '#ff9c38', 1, 0.32),
      pt([cx + 0.66, cy + 0.28, cz - 0.038], '#ffd878', 1, 0.14),
      pt([cx - 0.66, cy + 0.28, cz - 0.038], '#ffd878', 1, 0.14),
    )
  }

  // =====================================================================================================
}

export function buildRoomLight(kit) {
  const {put, group, beam, frame, G1, Y1, FL, LIME, YEL, AQUA, CORAL, GX, GZ, baked, lightWash, turned, wire, gold, pool, PI} = kit
  //   Over the Pulse Garden : three glowing amber ceiling rings round the medallion, a golden floor wash on the rug.
  //   Hum-moths             : seven ceiling mobiles on threads (z 64.4 to 75.4, 8.3 to 8.9 m up, above head and cart height), each its own colour, antennae and wing cut.
  //   Drum-pup              : a three-eyed headphone pup minding the west end of the Rift plinth counter.
  // =====================================================================================================
  {
    group('sound1')
    const WG = '#ffc44a'
    for (const [r, y, c] of [[1.15, 9.1, '#ffd36a'], [1.85, 9.12, WG], [2.55, 9.14, '#ff9f3a']])
      put('band', GX, y, GZ, r * 2, r * 2, 0.1, c, PI / 2, 0, 0, true)
    pool(GX, FL + 0.03, GZ, 3.6, 3.6, '#ffc25a', 0.3, 28)
    pool(GX, FL + 0.035, GZ, 2.2, 2.2, '#ff8f5a', 0.22, 24)
    pool(-10.5, FL + 0.03, 66.2, 1.2, 0.9, '#ffd06e', 0.3, 16)
    const MC = [
      ['#ff6c4a', '#b33828', '#ffd0b0'],
      ['#4de0bc', '#1e7c72', '#d8fff4'],
      ['#ffd43a', '#c8841c', '#fff6b0'],
      ['#b88aff', '#6a3fc0', '#e8d8ff'],
      ['#ff5fb8', '#a8206c', '#ffc0e4'],
      ['#47e4ff', '#1a7bb0', '#d4f6ff'],
      ['#d2eb36', '#7c9a18', '#f6ffb0'],
    ]
    const moths = [
      [-12.3, 64.4, 8.55],
      [-16.6, 65.2, 8.85],
      [-11.4, 69.5, 8.4],
      [-9.0, 67.6, 8.7],
      [-13.1, 73.6, 8.5],
      [-16.4, 71.3, 8.8],
      [-9.9, 75.4, 8.35],
    ]
    moths.forEach(([x, z, y], i) => {
      const [c, lo, hi] = MC[i],
        ang = i * 1.37
      beam([x, 9.2, z], [x, y + 0.09, z], 0.004, '#f2d9a0')
      put('post', x, y + 0.085, z, 0.03, 0.012, 0.03, '#e8a846')
      turned(x, y, z, 8, [[0, -0.075, lo], [0.065, -0.03, c], [0.075, 0.025, c], [0.04, 0.075, hi], [0, 0.085, hi]], ang)
      // two wing pairs, a different cut for each moth (rounded, pointed, notched)
      const wl = 0.16 + 0.03 * (i % 3),
        ww = 0.1 + 0.025 * (i % 2)
      for (const s of [-1, 1]) {
        put('stone', x + s * 0.12 * cos(ang), y + 0.03, z + s * 0.12 * sin(ang), wl, 0.012, ww, i % 2 ? hi : c, 0, -ang, s * 0.55)
        put('stone', x + s * 0.1 * cos(ang), y - 0.02, z + s * 0.1 * sin(ang), wl * 0.7, 0.012, ww * 0.7, lo, 0, -ang, s * 0.9)
      }
      // one glass eye on the near face, a pair of fork antennae in brass
      const ex = x + 0.07 * sin(ang),
        ez = z - 0.07 * cos(ang)
      put('round', ex, y + 0.03, ez, 0.028, 0.03, 0.02, '#1b0e26')
      put('stone', ex + 0.004 * sin(ang), y + 0.04, ez - 0.012 * cos(ang), 0.008, 0.008, 0.008, '#fffbe0', 0, 0, 0, true)
      const fk = d => [x + d * cos(ang), y + 0.085 + Math.abs(d) * 0.6, z + d * sin(ang)]
      wire([[x, y + 0.08, z], fk(-0.03), fk(-0.06)], 0.006, gold)
      wire([[x, y + 0.08, z], fk(0.03), fk(0.06)], 0.006, gold)
      put('seed', ...fk(-0.06), 0.016, 0.016, 0.016, i % 2 ? AQUA : CORAL, 0, 0, 0, true)
      put('seed', ...fk(0.06), 0.016, 0.016, 0.016, i % 2 ? CORAL : AQUA, 0, 0, 0, true)
      pool(x, y + 0.03, z, 0.0001, 0.0001, '#ffd06e', 0, 3)
    })
    // Drum-pup: a rose faceted body with three eyes, an aqua headphone arc and a mallet in each stub hand
    {
      const f = frame(-10.5, Y1, 65.0, -PI / 2),
        u = -0.76,
        v = 0.22,
        h = 0.592
      turned(...f.at(u, h + 0.03, v), 10, [
        [0, -0.03, '#7a1e5a'],
        [0.1, 0, '#ff5fb8'],
        [0.115, 0.07, '#ff5fb8'],
        [0.09, 0.15, '#ffa3d6'],
        [0.04, 0.19, '#ffd0ea'],
        [0, 0.2, '#ffd0ea'],
      ])
      for (const [du, dh, r] of [[-0.045, 0.12, 0.03], [0.045, 0.12, 0.03], [0, 0.17, 0.024]]) {
        f.part('round', u + du, h + 0.03 + dh, v + 0.1 - dh * 0.25, r, r * 1.1, 0.02, '#1b0e26')
        f.part('stone', u + du + 0.006, h + 0.03 + dh + 0.01, v + 0.12 - dh * 0.25, 0.009, 0.009, 0.009, '#fffbe0', 0, 0, true)
      }
      wire(
        [
          f.at(u - 0.1, h + 0.11, v),
          f.at(u - 0.09, h + 0.2, v),
          f.at(u, h + 0.25, v),
          f.at(u + 0.09, h + 0.2, v),
          f.at(u + 0.1, h + 0.11, v),
        ],
        0.011,
        ['#2ce6ff', '#1a9bd0', '#bff6ff', '#1a9bd0'],
      )
      for (const s of [-1, 1]) {
        f.part('seed', u + s * 0.11, h + 0.11, v, 0.05, 0.06, 0.05, AQUA, 0, 0, true)
        f.part('seed', u + s * 0.12, h + 0.04, v + 0.08, 0.04, 0.04, 0.04, '#ff9fcf')
        wire([f.at(u + s * 0.13, h + 0.04, v + 0.1), f.at(u + s * 0.15, h + 0.1, v + 0.2)], 0.006, gold)
        f.part('seed', u + s * 0.15, h + 0.1, v + 0.2, 0.03, 0.03, 0.03, s < 0 ? LIME : YEL, 0, 0, true)
      }
      f.part('stone', u, h + 0.01, v + 0.12, 0.1, 0.03, 0.05, '#7a1e5a') // little feet
    }
  }
  // Publish two batches. Alpha is per vertex, so all the soft-edged washes
  // share a single transparent draw. Pack the linear colours as UNORM8.
  for (const [name, vertices, transparent] of [
    ['Listening Room · carving', baked, false],
    ['Listening Room · light pools', lightWash, true],
  ]) {
    const g = new T.BufferGeometry(),
      xyz = new Float32Array(vertices.length * 3),
      rgba = new Uint8Array(vertices.length * 4)
    vertices.forEach(([x, y, z, r, g, b, a], i) => {
      xyz.set([x, y, -z], i * 3)
      rgba.set(
        [r, g, b, a].map(k => Math.min(255, Math.round(k * 255))),
        i * 4,
      )
    })
    g.setAttribute('position', new T.BufferAttribute(xyz, 3))
    g.setAttribute('color', new T.BufferAttribute(rgba, 4, true))
    const m = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, transparent, depthWrite: !transparent})
    m.forceSinglePass = true
    const mesh = new T.Mesh(g, m)
    mesh.name = name
    G1.add(mesh)
  }

  // ---- Night lamps for the two displays above (group night1).
  {
    const mk = rgb => {
      const cv = document.createElement('canvas')
      cv.width = cv.height = 128
      const a = cv.getContext('2d'),
        g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
      g.addColorStop(0, `rgba(${rgb},0.8)`)
      g.addColorStop(0.5, `rgba(${rgb},0.3)`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      a.fillStyle = g
      a.fillRect(0, 0, 128, 128)
      const t = new T.CanvasTexture(cv)
      t.colorSpace = T.SRGBColorSpace
      return new T.MeshBasicMaterial({
        map: t,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    }
    const N = group('night1'),
      disc = new T.CircleGeometry(1, 24)
    const pool = (x, z, r, rgb) => {
      const m = new T.Mesh(disc, mk(rgb))
      m.position.copy(V(x, FL + 0.03, z))
      m.rotation.x = -PI / 2
      m.scale.setScalar(r)
      N.add(m)
    }
    pool(-11.0, 73.6, 2.4, '110,130,255')
    pool(-11.0, 73.6, 1.5, '200,255,40')
    pool(-8.55, 71.7, 1.7, '60,255,60')
    const l = new T.PointLight('#a8b8ff', 7, 6, 2)
    l.position.copy(V(-11.0, FL + 1.6, 72.8))
    N.add(l)
    const l2 = new T.PointLight('#8aff7a', 4, 4, 2)
    l2.position.copy(V(-9.0, FL + 1.3, 71.7))
    N.add(l2)
  }
  group('sound1')

  // ---- Night (guide section 12): warm pools under the shells and stations, coral and teal under the Pulse Garden, a glow along each bloom pad,
  // three soft lamps. Shown with the Night button only (group night1).
  {
    const pm = {}

    const disc = new T.CircleGeometry(1, 24)
    const N = group('night1')
    const pool = (x, z, r, rgb) => {
      const m = new T.Mesh(disc, lightPoolMaterial(rgb))
      m.position.copy(V(x, FL + 0.03, z))
      m.rotation.x = -PI / 2
      m.scale.setScalar(r)
      N.add(m)
    }
    const lamp = (x, y, z, col, pw, range) => {
      const l = new T.PointLight(col, pw, range, 2)
      l.position.copy(V(x, y, z))
      N.add(l)
    }
    pool(GX, GZ, 3.4, '255,120,90')
    pool(GX, GZ, 2.2, '110,230,230')
    for (const [x, rgb] of [[-17.0, '255,95,184'], [-13.4, '182,255,31'], [-9.8, '42,107,255']])
      pool(x, 61.5, 1.9, rgb)
    for (const [x, z] of [[-15.2, 60.9], [-16.0, 63.2], [-16.8, 65.5], [-17.1, 67.8], [-16.8, 70.1], [-16.4, 72.4], [-16.3, 74.7]])
      pool(x, z, 0.8, '255,200,140')
    pool(-10.5, 63.4, 1.8, '182,255,31')
    pool(-9.7, 68.6, 1.7, '80,140,255')
    pool(-15.7, 75.6, 2.0, '255,110,190')
    pool(-10.9, 76.4, 2.4, '170,120,255')
    pool(-10.9, 76.4, 1.4, '60,230,200')
    pool(-8.2, 68.9, 1.3, '80,140,255')
    lamp(-10.9, 8.3, 75.6, '#c8b0ff', 8, 6)
    lamp(-13, 8.4, 63.5, '#ffbd6a', 9, 8)
    lamp(-13, 8.4, 73, '#ffbd6a', 9, 8)
    lamp(GX, FL + 2.0, GZ, '#ff8a6a', 7, 6)
    lamp(-15.7, 8.3, 75.2, '#ffc0e0', 8, 6)
  }
  group('sound1')

  // =====================================================================================================
}
