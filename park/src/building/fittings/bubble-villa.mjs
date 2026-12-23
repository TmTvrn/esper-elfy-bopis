import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

// A dollhouse the size of a travelling case, viewed head-on across the lagoon.
// Both faces open. Keep the stepped approach and the loose red couch on the 2.1 × .7 m table.
export function bubbleVilla(x, y, z) {
  const {box, put} = ctx
  const rose = '#ff6091',
    pink = '#ff9ca1',
    plum = '#632666',
    sea = '#178488',
    gold = '#ffbc61'
  const disc = (h, w, r, d, c) => put('post', x, y + h, z, w, r, d, c)
  disc(0.23, 1.01, 0.46, 0.325, '#29315a')
  for (let i = 0; i < 26; i++) {
    const t = (tau * i) / 26
    put('post', x + cos(t), y + 0.232, z + 0.318 * sin(t), 0.027, 0.407, 0.021, '#4c4b86')
  }
  disc(0.034, 1.04, 0.067, 0.346, gold)
  disc(0.474, 1.047, 0.066, 0.348, gold)
  disc(0.514, 1.021, 0.025, 0.333, sea)
  const u = x - 0.13
  put('seed', u, y + 0.977, z, 0.505, 0.467, 0.279, rose)
  for (const s of [-1, 1]) {
    // Portholes with a rolled lip and a stripe of reflected sky.
    const window = (dx, h, v, w, r) => {
      put('seed', u + dx, y + h, z + s * v, w, r, 0.042, pink)
      put('seed', u + dx, y + h, z + s * (v + 0.02), w * 0.82, r * 0.83, 0.037, plum)
      put('round', u + dx - w * 0.28, y + h + r * 0.32, z + s * (v + 0.053), w * 0.28, r * 0.2, 0.008, '#94ffea', 0, 0, 0, true)
    }
    // A bay window above an open arch differentiates the home from a face.
    window(0, 1.15, 0.258, 0.207, 0.137)
    for (let i = -1; i <= 1; i++) box(u + 0.077 * i, y + 1.15, z + s * 0.315, 0.012, 0.216 - 0.036 * Math.abs(i), 0.014, gold)
    put('half', u, y + 0.812, z + s * 0.285, 0.314, 0.142, 0.063, pink)
    put('half', u, y + 0.812, z + s * 0.304, 0.252, 0.117, 0.035, plum)
    box(u, y + 0.748, z + s * 0.3, 0.252, 0.131, 0.043, plum)
    for (const k of [-1, 1]) box(u + 0.139 * k, y + 0.749, z + s * 0.301, 0.027, 0.128, 0.032, pink)
    box(u, y + 0.714, z + s * 0.327, 0.235, 0.047, 0.012, '#ffbd6a', 0, 0, 0, true)
    for (const k of [-1, 1]) {
      window(k * 0.311, 0.941, 0.203, 0.106, 0.103)
      window(k * 0.268, 1.191, 0.187, 0.064, 0.078)
      put('round', u + k * 0.43, y + 0.619, z + s * 0.112, 0.16, 0.132, 0.13, k * s > 0 ? '#66ddc3' : '#ff9164')
    }
    for (let i = 0; i < 5; i++)
      box(u, y + 0.55 + i * 0.035, z + s * (0.328 - i * 0.025), 0.351 - i * 0.026, 0.047, 0.043, i % 2 ? rose : pink)
  }
  for (let j = -1; j <= 1; j++) put('round', u + 0.132 * j, y + 1.413 - 0.024 * Math.abs(j), z, 0.045, 0.034, 0.042, gold)
  const red = '#dc244c',
    a = x + 0.634
  box(a, y + 0.591, z, 0.365, 0.098, 0.182, red)
  box(a, y + 0.67, z + 0.063, 0.348, 0.138, 0.063, '#fa3b53')
  for (const s of [-1, 1]) {
    box(a + s * 0.165, y + 0.649, z - 0.014, 0.053, 0.098, 0.156, red)
    box(a + s * 0.126, y + 0.543, z, 0.037, 0.034, 0.098, gold)
    box(a + s * 0.065, y + 0.641, z - 0.033, 0.12, 0.023, 0.115, '#ff5963')
  }
}
