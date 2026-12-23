// The Mutation Station wall display: a rainbow lettered panel with swappable heads and characters.
import {INK, PI, tint} from './figure-frame.mjs'

// ================================================================================================================
// MUTATION STATION (Studio 83, keep-preferred): "Strong keep. Explore six to ten characters, each with several replacement heads."
// Black card, a wordmark built from monster letters, a clear tray with a big orange one-eyed A, a blue crest head and a pink
// spring body part. The display below is a rainbow-panel wall: letter wordmark, a ledge of eight swappable characters, a rack
// of spare heads, and the hero A on a floor pedestal with its own spare parts.
// ================================================================================================================
const FONT = {
  M: ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X'],
  U: ['X...X', 'X...X', 'X...X', 'X...X', '.XXX.'],
  T: ['XXXXX', '..X..', '..X..', '..X..', '..X..'],
  A: ['.XXX.', 'X...X', 'XXXXX', 'X...X', 'X...X'],
  I: ['XXXXX', '..X..', '..X..', '..X..', 'XXXXX'],
  O: ['.XXX.', 'X...X', 'X...X', 'X...X', '.XXX.'],
  N: ['X...X', 'XX..X', 'X.X.X', 'X..XX', 'X...X'],
  S: ['.XXXX', 'X....', '.XXX.', '....X', 'XXXX.'],
}
// Per-letter monster material: [colour, bubbly?, accent]
const MAT = {
  M: ['#6a3fb0', false, '#e8d8b0'],
  U: ['#9ee14a', false, '#d8ff9a'],
  T1: ['#ef6a6a', false, '#fff0e0'],
  A: ['#ff8a2a', true, '#2f5fe0'],
  T2: ['#e6d6aa', false, '#fff6dc'],
  I: ['#9ee14a', false, '#d8ff9a'],
  O: ['#2f6fe0', true, '#9fc0ff'],
  N: ['#ef6a6a', false, '#fff0e0'],
  S: ['#2f6fe0', true, '#9fc0ff'],
}

// A replacement head, authored with its socket at the local origin (y up).
function head(f, x, y, z, kind, col, acc, sc = 1) {
  const {B, R, S, L, C, K} = f,
    p = (dx, dy, dz) => [x + dx * sc, y + dy * sc, z + dz * sc]
  if (kind === 'crest') {
    for (const [dz, h, t] of [[-0.07, 0.1, -0.2], [0, 0.14, 0], [0.07, 0.1, 0.2]])
      K('round', x, y + h * sc * 0.5 + 0.0, z + dz * sc, 0.035 * sc, h * sc * 0.6, 0.04 * sc, col, 0, 0, t)
  } else if (kind === 'horns') {
    for (const dz of [-1, 1]) {
      L([x, y, z + dz * 0.05 * sc], [x - 0.01 * sc, y + 0.09 * sc, z + dz * 0.1 * sc], 0.016 * sc, acc)
      S(x - 0.01 * sc, y + 0.095 * sc, z + dz * 0.1 * sc, 0.018 * sc, acc)
    }
  } else if (kind === 'spring') {
    for (let i = 0; i < 4; i++) K('round', x, y + (0.02 + i * 0.035) * sc, z, 0.05 * sc, 0.015 * sc, 0.05 * sc, col)
  } else if (kind === 'stalk') {
    L([x, y, z], [x, y + 0.1 * sc, z], 0.008 * sc, acc)
    S(x, y + 0.115 * sc, z, 0.025 * sc, col)
    S(x - 0.015 * sc, y + 0.12 * sc, z, 0.01 * sc, INK)
  } else if (kind === 'fin') {
    K('tri', x, y, z, 0.1 * sc, 0.12 * sc, 0.012 * sc, col, 0, 0, 0)
    K('tri', x - 0.01 * sc, y + 0.02 * sc, z - 0.05 * sc, 0.05 * sc, 0.08 * sc, 0.012 * sc, acc, 0, 0, 0)
  } else if (kind === 'bubbles') {
    for (const [dx, dy, dz, r] of [[0, 0.03, 0, 0.04], [0.0, 0.075, 0.04, 0.028], [0.0, 0.06, -0.04, 0.025]])
      S(x + dx * sc, y + dy * sc, z + dz * sc, r * sc, col)
  }
}

// A little swappable character: body shape, big eye, feet, current head.
function critter(f, x, y, z, body, col, eye, hk, hcol, hacc, sc = 1) {
  const {B, R, S, L, C, K} = f
  for (const dz of [-1, 1]) R(x, y + 0.02 * sc, z + dz * 0.045 * sc, 0.05 * sc, 0.025 * sc, 0.04 * sc, col) // feet
  if (body === 'tri') {
    K('tri', x, y + 0.04 * sc, z, 0.15 * sc, 0.2 * sc, 0.11 * sc, col, 0, PI / 2, 0)
    B(x - 0.03 * sc, y + 0.07 * sc, z, 0.06 * sc, 0.09 * sc, 0.05 * sc, '#14131a')
  } // A-shaped body with its dark arch
  else if (body === 'dome') K('dome', x, y + 0.03 * sc, z, 0.095 * sc, 0.2 * sc, 0.095 * sc, col)
  else if (body === 'flute') K('flute', x, y + 0.13 * sc, z, 0.085 * sc, 0.2 * sc, 0.085 * sc, col)
  else if (body === 'box') B(x, y + 0.14 * sc, z, 0.1 * sc, 0.2 * sc, 0.12 * sc, col)
  else R(x, y + 0.13 * sc, z, 0.09 * sc, 0.1 * sc, 0.09 * sc, col)
  const ey = y + 0.14 * sc
  S(x - 0.07 * sc, ey, z, 0.034 * sc, '#f4f8e0')
  S(x - 0.098 * sc, ey, z, 0.02 * sc, eye, true)
  S(x - 0.112 * sc, ey, z, 0.01 * sc, INK)
  K('dome', x - 0.07 * sc, ey + 0.012 * sc, z, 0.037 * sc, 0.03 * sc, 0.037 * sc, '#e88a2a', 0, 0, 0) // lid
  for (let i = 0; i < 4; i++) S(x - 0.05 * sc, y + 0.05 * sc + 0.05 * sc * (i % 2), z + (i - 1.5) * 0.04 * sc, 0.012 * sc, tint(col, 0.35)) // nubbly skin
  head(f, x, y + 0.26 * sc, z, hk, hcol, hacc, sc)
}

export function mutation(f) {
  const {B, R, S, L, C, K, plate} = f
  const black = '#14131a',
    tray = '#1d1b26'
  // black card panel with a rainbow header band and the monster-letter wordmark
  B(-0.03, 1.45, 0, 0.06, 2.2, 3.0, black)
  const rainbow = ['#7a3fd0', '#2f6fe0', '#2fb86a', '#f4d24a', '#ff8a2a', '#ef4040']
  rainbow.forEach((c, i) => B(-0.07, 2.5 - i * 0.0, -1.25 + i * 0.5, 0.025, 0.07, 0.5, c, true))
  const px = 0.058
  const row = (word, y0, mats) => {
    const n = word.length,
      pitch = 0.36,
      z0 = (-(n - 1) * pitch) / 2
    for (let k = 0; k < n; k++) {
      const g = FONT[word[k]],
        [col, bub, acc] = MAT[mats[k]],
        zc = -(z0 + k * pitch) // lz+ is the viewer's left at a west-facing wall
      for (let r = 0; r < 5; r++)
        for (let c = 0; c < 5; c++)
          if (g[r][c] === 'X') {
            const z = zc - (c - 2) * px,
              y = y0 + (4 - r) * px
            if (bub) R(-0.075, y, z, 0.03, px * 0.56, px * 0.56, col)
            else B(-0.07, y, z, 0.03, px * 0.94, px * 0.94, col)
          }
      if (mats[k] === 'A') {
        S(-0.1, y0 + 2.6 * px, zc, 0.028, '#8fe030', true)
        S(-0.12, y0 + 2.6 * px, zc, 0.012, INK)
        for (const dz of [-1, 0, 1]) R(-0.075, y0 + 5.4 * px, zc + dz * 0.05, 0.02, 0.04, 0.02, acc)
      } // the one green eye and blue crest
      if (mats[k] === 'M') {
        for (const dz of [-1, 1]) K('spire', -0.075, y0 + 5.6 * px, zc + dz * 2 * px, 0.015, 0.06, 0.015, acc)
      }
      if (mats[k] === 'U' || mats[k] === 'I') {
        for (let r = 0; r < 5; r++) S(-0.09, y0 + r * px + 0.01, zc, 0.004, '#ffe040', true)
      } // glowing vial veins
    }
  }
  row('MUTATION', 2.12, ['M', 'U', 'T1', 'A', 'T2', 'I', 'O', 'N'])
  row('STATION', 1.74, ['S', 'T1', 'A', 'T2', 'I', 'O', 'N'])
  // ledge with the eight swappable characters, a row of spare heads on pegs along its front, and a rainbow lip
  B(-0.27, 1.12, 0, 0.54, 0.05, 2.9, tray)
  B(-0.555, 1.1, 0, 0.03, 0.14, 2.9, black)
  rainbow.forEach((c, i) => B(-0.572, 1.155, -1.2 + i * 0.48, 0.012, 0.035, 0.48, c, true))
  const bodies = [
    ['tri', '#ff8a2a', '#8fe030', 'crest', '#2f5fe0', '#e8d8b0'],
    ['dome', '#6a3fb0', '#ffd24a', 'horns', '#e8d8b0', '#e8d8b0'],
    ['flute', '#9ee14a', '#e8408a', 'spring', '#ef6a6a', '#ef6a6a'],
    ['box', '#ef6a6a', '#40c0ff', 'stalk', '#ffd24a', '#ffd24a'],
    ['round', '#2f6fe0', '#ff8a2a', 'bubbles', '#9fe0ff', '#9fe0ff'],
    ['tri', '#e6d6aa', '#40d0a0', 'fin', '#6a3fb0', '#2fb86a'],
    ['dome', '#ff6aa8', '#8fe030', 'crest', '#ffd24a', '#ffd24a'],
    ['flute', '#40c0b0', '#ff6a40', 'horns', '#ffffff', '#ffffff'],
  ]
  bodies.forEach((b, i) => critter(f, -0.17, 1.145, -1.2 + i * 0.34, b[0], b[1], b[2], b[3], b[4], b[5], 0.95))
  const kinds = ['crest', 'horns', 'spring', 'stalk', 'fin', 'bubbles']
  for (let i = 0; i < 12; i++) {
    const z = -1.3 + i * 0.236,
      k = kinds[i % 6]
    C(-0.46, 1.145, z, 0.02, 0.02, '#2a2836')
    head(
      f,
      -0.46,
      1.165,
      z,
      k,
      ['#2f5fe0', '#e8d8b0', '#ef6a6a', '#ffd24a', '#6a3fb0', '#9fe0ff'][i % 6],
      ['#e8d8b0', '#2fb86a', '#ffffff', '#ef6a6a', '#ff8a2a', '#ffffff'][(i + 2) % 6],
      0.8,
    )
  }
  // hero tray on the floor: big orange A, a spare blue crest cap and a pink spring body part, each in its own clear well
  B(-0.38, 0.17, 0, 0.7, 0.34, 0.74, black)
  B(-0.74, 0.16, 0, 0.02, 0.3, 0.74, tray)
  rainbow.forEach((c, i) => B(-0.745, 0.3 - i * 0.045, 0, 0.012, 0.03, 0.7, c, true))
  B(-0.38, 0.35, 0, 0.62, 0.02, 0.66, '#1d1b26')
  critter(f, -0.42, 0.36, 0, 'tri', '#ff8a2a', '#8fe030', 'crest', '#2f5fe0', '#e8d8b0', 1.7)
  for (const z of [-1, 1]) {
    B(-0.38, 0.17, z * 0.62, 0.5, 0.34, 0.46, black)
    B(-0.38, 0.35, z * 0.62, 0.44, 0.02, 0.4, tray)
  }
  // the blue crest cap in a well, the pink spring in the other
  K('dome', -0.38, 0.36, 0.62, 0.15, 0.1, 0.1, '#2f5fe0')
  for (const dz of [-1, 0, 1]) R(-0.38, 0.46, 0.62 + dz * 0.07, 0.04, 0.07, 0.045, '#2f5fe0')
  B(-0.4, 0.41, 0.62, 0.05, 0.02, 0.05, tray)
  for (let i = 0; i < 5; i++) K('round', -0.38, 0.38 + i * 0.04, -0.62, 0.1, 0.02, 0.1, '#ef6a6a')
  B(-0.38, 0.58, -0.62, 0.04, 0.04, 0.04, '#f09090')
  plate('MUTATION STATION', -0.76, 0.2, 0, 1.1, 0.16, black, '#ffd24a')
  plate('SWAP THE HEADS', -0.575, 1.07, 0, 1.2, 0.08, '#2a2836', '#ffffff')
}
