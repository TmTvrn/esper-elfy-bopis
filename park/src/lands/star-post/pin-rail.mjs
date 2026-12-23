// Star Post south end: maker pin and sticker rail, the water-bottle spot and the card tower by the queue.
import {turn, shadow, deep, amber, shine, GOLD, W, PI, INK, compass, face, PLUM, CREAM, CAP, Y, candyJar} from './star-post-shapes.mjs'
import {sundry} from './dispatch-clerk.mjs'

export function buildPinRail({metal, put, sign, glass}) {
  // The little enamel pins use the same silhouettes at their original
  // dimensions. Fourteen facets per boss and forty quads per cut brass jump ring.
  function stud(x, y, z, d, r, h, c) {
    turn(
      metal,
      (t, u, v) => [x + d * t, y + u * r, z + v * h],
      [[-1, 0], [0, 1, c], [1, 0, c]],
      7,
    )
  }
  function loop(x, y, z, r, c, tilt = 0) {
    turn(
      metal,
      (t, u, v) => [x + t, y + u + v * tilt, z + v],
      [[0, r * 0.88], [r * 0.052, r, c], [0, r * 1.1, c], [-r * 0.052, r, c], [0, r * 0.88, c]],
      10,
    )
  }
  // ---------------- S1/I: maker pin, keychain, blind-box and sticker rail ----------------
  const IX = -10.0
  shadow(metal, IX, 10, 0.92, 2.04, 0.09)
  for (const z of [9.04, 10.96]) {
    put('box', IX, (0.8 + 1.95) / 2, z, 0.08, 1.15, 0.08, deep)
    put('box', IX, (0.8 + 1.95) / 2, z, 0.095, 1.15, 0.03, amber)
    put('stone', IX, 2.16, z, 0.042, 0.042, 0.042, shine, 0, 0, 0, true)
  }
  put('box', IX, 1.76, 10, 0.12, 0.055, 2.02, deep)
  put('box', IX, 1.8, 10, 0.135, 0.018, 2.04, GOLD, 0, 0, 0, true)
  // Brass-and-navy cornice capping the Maker pins / Stickers header.
  put('box', IX, 2.16, 10, 0.16, 0.042, 1.62, amber)
  put('box', IX, 2.185, 10, 0.14, 0.016, 1.64, shine, 0, 0, 0, true)
  sign('Maker pins', IX - 0.07, 1.98, 10, 1.5, 0.33, '#2a1550', W, '#fff0a6')
  sign('Stickers', IX + 0.07, 1.98, 10, 1.5, 0.33, '#2a1550', PI / 2, '#fff0a6')
  // Central framed brass 4-point star medallion on both faces (matches MAKER PINS centrepiece in 07.png).
  for (const s of [-1, 1]) {
    put('box', IX + s * 0.2, 1.36, 10, 0.035, 0.68, 0.46, deep)
    put('box', IX + s * 0.215, 1.36, 10, 0.018, 0.72, 0.5, amber)
    put('box', IX + s * 0.222, 1.36, 10, 0.012, 0.62, 0.4, INK)
    compass(metal, face(IX + s * 0.232, 1.36, 10, s < 0 ? W : PI / 2), 0.19, 0.24, 0.025)
  }
  // Color-coded collector blind-box cubbies underneath (strictly inside S1/I footprint x -10.45..-9.55, z 9..11).
  put('box', IX, 0.49, 10, 0.44, 0.82, 1.94, deep)
  put('box', IX, 0.115, 10, 0.46, 0.07, 1.98, PLUM)
  put('box', IX, 0.15, 10, 0.475, 0.02, 2.0, GOLD, 0, 0, 0, true)
  put('box', IX, 0.91, 10, 0.48, 0.045, 2.0, amber)
  const BINS = ['#18b5a8', '#ff5c8a', '#8a4cf0', '#ffb436']
  for (const s of [-1, 1])
    for (let bIdx = 0; bIdx < 4; bIdx++) {
      const bz = 9.28 + bIdx * 0.48,
        col = BINS[(bIdx + (s > 0 ? 2 : 0)) % 4]
      put('box', IX + s * 0.225, 0.42, bz, 0.06, 0.34, 0.38, col)
      put('box', IX + s * 0.255, 0.51, bz, 0.014, 0.07, 0.2, CREAM, 0, 0, 0, true)
      put('box', IX + s * 0.26, 0.41, bz, 0.014, 0.02, 0.12, GOLD)
      // Upper cubby row of tiny packed collectible blind-box cubes.
      for (let q = 0; q < 2; q++) {
        const qz = bz + (q - 0.5) * 0.18
        put('box', IX + s * 0.22, 0.73, qz, 0.11, 0.16, 0.15, CAP[(bIdx + q) % 6][q * 2])
        put('box', IX + s * 0.278, 0.73, qz, 0.01, 0.05, 0.09, GOLD, 0, 0, 0, true)
      }
    }
  const CARD = ['#f6ecff', '#ffeadf', '#e3fbf1', '#fff7d0']
  let c = 0
  for (const s of [-1, 1])
    for (const [z0, z1] of [[9.08, 9.74], [10.26, 10.92]]) {
      const xb = IX + s * 0.2
      put('box', xb, 1.36, (z0 + z1) / 2, 0.03, 0.74, z1 - z0, '#4a2c6a') // pegboard wing
      put('box', xb + s * 0.016, 1.0, (z0 + z1) / 2, 0.045, 0.032, z1 - z0 + 0.04, GOLD, 0, 0, 0, true) // lit lower lip
      for (const [row, y] of [[0, 1.58], [1, 1.33]])
        for (let i = 0; i < 4; i++) {
          const z = z0 + 0.09 + i * 0.16,
            k = c++
          put('box', xb + s * 0.02, y, z, 0.012, 0.21, 0.14, CARD[k % 4])
          // Six distinct collectible enamel pins & keychains: eyeball, ringed planet, crescent, alien blob, mini rocket, golden star.
          const px = xb + s * 0.03,
            m = k % 6
          if (m === 0) {
            put('post', px, y + 0.02, z, 0.05, 0.01, 0.05, '#ffffff', 0, 0, PI / 2, true)
            put('post', px + s * 0.006, y + 0.02, z, 0.022, 0.01, 0.022, INK, 0, 0, PI / 2)
          } else if (m === 1) {
            put('post', px, y + 0.02, z, 0.04, 0.01, 0.04, '#ff7aa8', 0, 0, PI / 2, true)
            loop(px + s * 0.006, y + 0.02, z, 0.055, '#27d6c7', 0.4)
          } else if (m === 2) {
            put('post', px, y + 0.02, z, 0.05, 0.01, 0.05, '#ffd23a', 0, 0, PI / 2, true)
            put('post', px + s * 0.006, y + 0.03, z + 0.02, 0.04, 0.01, 0.04, CARD[k % 4], 0, 0, PI / 2)
          } else if (m === 3) {
            stud(px, y + 0.02, z, 0.012, 0.045, 0.05, '#7fe030')
            for (const e of [-0.015, 0.015]) put('post', px + s * 0.008, y + 0.04, z + e, 0.01, 0.01, 0.01, INK, 0, 0, PI / 2)
          } else if (m === 4) {
            put('spire', px, y + 0.035, z, 0.026, 0.065, 0.026, '#ff5478', 0, 0, 0, true)
            put('box', px, y - 0.015, z, 0.014, 0.03, 0.042, '#44d8f2', 0, 0, 0, true)
          } else {
            compass(metal, face(px + s * 0.004, y + 0.02, z, s < 0 ? W : PI / 2), 0.052, 0.052, 0.01)
          }
          // Tiny brass keychain ring & colorful dangling charm dot.
          loop(px, y - 0.055, z, 0.016, GOLD)
          put('post', px, y - 0.078, z, 0.015, 0.01, 0.015, CAP[k % 6][k % 4], 0, 0, PI / 2, true)
        }
      // Sticker sheets + tiny blind-box cubes perched along the brass rail.
      for (let i = 0; i < 2; i++) {
        const z = z0 + 0.17 + i * 0.32
        put('box', xb + s * 0.02, 1.1, z, 0.012, 0.15, 0.26, ['#ffe6b0', '#d6fbe6', '#e8d8ff', '#ffd9e6'][(c + i) % 4], 0, 0, 0, true)
        for (let j = 0; j < 6; j++)
          stud(xb + s * 0.03, 1.1 + (j % 2 ? 0.04 : -0.04), z - 0.09 + (j >> 1) * 0.09, 0.01, 0.025, 0.025, CAP[(c + j) % 6][j % 4])
      }
    }

  // ---------------- Separate SipZip water-bottle spot (reusable bottles, kept apart from cold storage) ----------------
  // South side beside till 10's exit leg, west of the Site rock (x -10.3..-7.1, z up to 2.07) and clear of the Pay exit (x -20..-14).
  const SX = -11.6,
    SZ = 1.35

  // ---------------- Quick-grab tower (S1/E): west face dressed for the queue ----------------
  // fittings.mjs faces the tower's stock east, toward the capsule wall, so from the till lanes it read as a bare orange frame.
  // A plum back panel and three lit ledges on its west face carry impulse stories grouped strictly one category per row
  // (row 0 pink sweets, row 1 teal mints, row 2 gold chews/blind-boxes). Decor only: zero stock, run size or footprint changes (x -10.3..-9.7, z 2.5..3.5).
  {
    const TX = -10.3,
      TZ = 3.0
    shadow(metal, TX + 0.3, TZ, 0.66, 1.06, 0.08)
    put('box', TX - 0.02, Y + 0.95, TZ, 0.03, 1.22, 0.9, '#3b2554') // back panel inside the frame posts
    for (const s of [-1, 1]) put('box', TX - 0.032, Y + 0.95, TZ + s * 0.45, 0.022, 1.26, 0.028, amber) // crisp brass side trim
    put('box', TX - 0.03, Y + 1.58, TZ, 0.016, 0.05, 0.92, GOLD, 0, 0, 0, true) // lit top edge
    sign('Stamps and cards', TX - 0.045, Y + 1.74, TZ, 0.86, 0.2, '#2a1550', W, '#fff0a6')
    compass(metal, face(TX - 0.05, Y + 1.9, TZ, W), 0.085, 0.085, 0.016)
    const ROWS = [['#ff7aa8', '#ffe0ee'], ['#2fe0c8', '#d8fff6'], ['#ffb03a', '#fff0c8']]
    ROWS.forEach(([c1, c2], r) => {
      const yl = Y + 0.52 + r * 0.4
      put('box', TX - 0.12, yl, TZ, 0.2, 0.04, 0.86, '#241040') // ledge
      put('box', TX - 0.225, yl + 0.005, TZ, 0.016, 0.03, 0.86, GOLD, 0, 0, 0, true) // lit front lip
      {
        for (const s of [-1, 1]) sundry(metal, face(TX - 0.12, yl + 0.02, TZ + s * 0.2, W), [1, 2, 4][r], r * 3 + s)
        return
      }
      for (let i = 0; i < 4; i++) {
        const z = TZ + (i - 1.5) * 0.2
        if (r === 0 && i % 2 === 1) {
          // Sweets row: miniature translucent pink candy jar paired with sweet packs.
          candyJar(metal, glass, TX - 0.12, yl + 0.02, z, 0.068, 0.24, ['#ff6fa3', '#ffd4e6', '#ff9ec0', '#ffffff'], i + r)
        } else if (r === 1 && i % 2 === 0) {
          // Mints row: sleek stacked teal mint tins & glowing mint-drop cylinder.
          put('box', TX - 0.12, yl + 0.075, z, 0.11, 0.11, 0.15, c1)
          put('box', TX - 0.12, yl + 0.135, z, 0.115, 0.018, 0.155, shine, 0, 0, 0, true)
          put('post', TX - 0.12, yl + 0.21, z, 0.052, 0.13, 0.052, c2, 0, 0, 0, true)
          put('post', TX - 0.12, yl + 0.28, z, 0.056, 0.018, 0.056, GOLD)
        } else if (r === 2 && i % 2 === 1) {
          // Chews & trinkets row: collectible golden blind-box cube with raised star emblem.
          put('box', TX - 0.12, yl + 0.12, z, 0.14, 0.18, 0.16, c1)
          put('box', TX - 0.195, yl + 0.12, z, 0.012, 0.14, 0.12, INK)
          compass(metal, face(TX - 0.205, yl + 0.12, z, W), 0.045, 0.045, 0.01)
          put('box', TX - 0.12, yl + 0.215, z, 0.148, 0.02, 0.168, c2, 0, 0, 0, true)
        } else {
          put('box', TX - 0.11, yl + 0.14, z, 0.07, 0.24, 0.17, i % 2 ? c2 : c1, 0, 0, 0.06) // pack leaning on the panel
          put('box', TX - 0.148, yl + 0.17, z, 0.012, 0.06, 0.14, INK) // label window
          put('box', TX - 0.15, yl + 0.09, z, 0.012, 0.03, 0.12, i % 2 ? c1 : c2, 0, 0, 0, true) // category stripe
        }
      }
    })
  }
}
