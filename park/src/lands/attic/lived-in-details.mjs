// Small signs of who uses the Attic: a folding table on Paper Lane, slippers and a book by a nap pod, a mended quilt, scuffed boards.
import {mix, PI, sin} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
const F = 12.08,
  GOLD = '#e8ae48'

export function buildLivedInDetails() {
  const b = builder()
  // the folder's table between the paper houses: a kite half made, a finished pod, a glue pot, a stack of sheets, three-lens glasses, scraps on the floor
  b.at(-4.65, F, 5.15, PI, () => {
    b.chamfer(0.86, 0.05, 0.6, 0, 0.78, 0, {c: ['#5a2b2e', '#a5583c'], r: 0.02})
    for (const x of [-0.34, 0.34])
      for (const z of [-0.22, 0.22])
        b.bar([[x, 0.76, z], [x * 1.12, 0, z * 1.1]], 0.024, {c: '#4a2430', n: 5, seg: 2})
    for (let i = 0; i < 7; i++)
      b.box(0.24, 0.008, 0.2, -0.26, 0.81 + i * 0.009, 0.1, {c: ['#f7ead0', '#e8583c', '#f2c867', '#3f74c8'][i % 4], ry: 0.12 * sin(i * 3)})
    const p = [[0, 0.82, -0.02], [0.2, 0.83, 0.06], [0.06, 0.96, 0.05], [-0.12, 0.9, 0.08]]
    for (const [i, j, k, c] of [[0, 1, 2, '#e8583c'], [0, 2, 3, '#ff8a62'], [0, 3, 1, '#c8442e']]) {
      b.tri(p[i], p[j], p[k], {c})
      b.tri(p[i], p[k], p[j], {c})
    }
    for (let i = 0; i < 5; i++) {
      const q = (6.2832 * i) / 5,
        w = (6.2832 * (i + 1)) / 5,
        a = [0.02 + 0.055 * Math.cos(q), 0.9, 0.2 + 0.055 * Math.sin(q)],
        c = [0.02 + 0.055 * Math.cos(w), 0.9, 0.2 + 0.055 * Math.sin(w)]
      b.tri([0.02, 0.81, 0.2], a, c, {c: '#8fd6d0'})
      b.tri(a, [0.02, 1.02, 0.2], c, {c: '#c3efe8'})
      b.tri(
        [0.02 + 0.03 * Math.cos(q), 0.93, 0.2 + 0.03 * Math.sin(q)],
        [0.02 + 0.16 * Math.cos(q), 1.03, 0.2 + 0.16 * Math.sin(q)],
        [0.02, 1.05, 0.2],
        {c: '#5fb3ae'},
      )
    }
    b.lathe([[0.05, 0], [0.06, 0.07], [0.045, 0.1], [0.05, 0.11]], 0.3, 0.805, 0.12, {n: 9, c: ['#2f4f9c', '#7fa4e6']})
    b.bar([[0.3, 0.86, 0.12], [0.35, 1.0, 0.16]], 0.008, {c: '#a5583c', n: 4, seg: 2})
    for (let i = 0; i < 3; i++) b.ring(0.032, 0.006, -0.06 + i * 0.07, 0.83, -0.2, {c: GOLD, n: 10, rx: 1.3})
    b.bar([[0.17, 0.83, -0.2], [0.27, 0.82, -0.1]], 0.005, {c: GOLD, n: 4, seg: 2})
    for (let i = 0; i < 14; i++)
      b.box(0.05 + 0.04 * randomAt2Offset(i, 2), 0.004, 0.04, -0.7 + 1.4 * randomAt2Offset(i, 3), 0.012, -0.5 + 1 * randomAt2Offset(i, 4), {
        c: ['#f7ead0', '#e8583c', '#f2c867', '#3f74c8'][i % 4],
        ry: i,
      })
  })
  // two strips of tape mend the front of a paper house
  for (const [dy, r] of [[1.18, 0.35], [1.34, -0.4]])
    b.box(0.42, 0.055, 0.006, -7.38, F + dy, 5.863, {c: dy > 1.2 ? '#7fd0c8' : '#ff9ab0', rz: r})
  // slippers left outside a nap pod, with a cup and a book face down on a cushion
  b.at(-23.75, F, 6.15, -2.2, () => {
    for (const s of [-1, 1]) {
      b.chamfer(0.1, 0.035, 0.24, s * 0.09, 0.02, 0.02 * s, {c: '#ff9ec4', r: 0.015})
      b.ball(0.06, s * 0.09, 0.055, -0.05 + 0.02 * s, {c: '#ffd0e2', s: [1, 0.75, 1.1]})
      for (const q of [-1, 1])
        b.bar([[s * 0.09 + q * 0.02, 0.09, -0.08], [s * 0.09 + q * 0.05, 0.17, -0.09]], 0.009, {c: '#ff7fb4', n: 4, seg: 2})
    }
    b.ball(0.24, 0.62, 0.09, 0.1, {c: '#7f8fe0', s: [1.2, 0.42, 1]})
    for (const s of [-1, 1])
      b.box(0.14, 0.012, 0.2, 0.62 + s * 0.065, 0.215, 0.1, {c: s > 0 ? '#f2c867' : '#e0a53a', rz: -s * 0.35, ry: 0.2})
    b.lathe([[0.045, 0], [0.055, 0.09], [0.05, 0.1]], 0.36, 0.012, 0.28, {n: 9, c: ['#4fb8b0', '#bff0e6']})
    b.ring(0.03, 0.007, 0.42, 0.06, 0.28, {c: '#bff0e6', n: 8})
  })
  // the quilt floor is rubbed thin before the bench: a patch, sewn with big stitches
  b.at(-22.6, F, 19.0, 0.14, () => {
    const n = 4,
      w = 1.24
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++)
        b.box(w / n - 0.012, 0.01, 0.84 / 3 - 0.012, ((i - 1.5) * w) / n, 0.014, (j - 1) * 0.28, {
          c: ['#f2b8d8', '#9fb4f0', '#ffe0a0', '#b9e6d8', '#c8a8f0'][(i * 2 + j * 3) % 5],
        })
    for (let i = 0; i < 14; i++)
      for (const s of [-1, 1]) {
        b.box(0.05, 0.014, 0.014, (i - 6.5) * 0.092, 0.018, s * 0.42, {c: '#fff6dc', ry: 0.5})
        if (i < 9) b.box(0.014, 0.014, 0.05, s * 0.62, 0.018, (i - 4) * 0.092, {c: '#fff6dc', ry: 0.5})
      }
  })
  // boards worn pale where people stand at the brass scopes
  for (const z of [32.7, 35])
    for (let i = 0; i < 4; i++)
      b.box(0.2, 0.006, 0.62 - 0.13 * Math.abs(i - 1.5), 38.28 + i * 0.245, F + 0.031, z, {
        c: mix('#a5764f', '#f0d6a8', 0.62 - 0.1 * Math.abs(i - 1.5)),
      })
  // The back boards of the front windows carry a paper-cut night valley, so the garden seat has something to look at under the sky strip.
  for (const [cx, seed] of [[-30.75, 1], [-26.3, 2]]) {
    for (let j = 0; j < 4; j++) {
      const n = 9,
        w = 3.7,
        top = []
      for (let i = 0; i <= n; i++)
        top.push([w * (i / n - 0.5), 14.05 - j * 0.42 + 0.3 * sin(i * 1.35 + seed * 2.1 + j * 1.7) + 0.12 * (i % 2)])
      b.slab([[w / 2, 12.1], ...top.reverse(), [-w / 2, 12.1]], 0.04, cx, 0, -0.37 + j * 0.09, {
        c: [['#5d4aa0', '#a48be0'], ['#7a4f98', '#d98cc0'], ['#2f7f86', '#6fd0bd'], ['#23586a', '#3f9f9a']][j],
      })
    }
    if (seed === 1) b.ball(0.21, cx + 0.95, 14.3, -0.36, {c: '#ffe3a6', n: 10, s: [1, 1, 0.15], glow: true})
    for (let i = 0; i < 9; i++)
      b.ball(0.035, cx - 1.6 + i * 0.4, 14.05 + 0.42 * randomAt2Offset(seed, i), -0.36, {c: '#fff0c0', gem: true, glow: true})
    for (let i = 0; i < 4; i++) {
      const x = cx - 1.3 + i * 0.85,
        y = 12.62 + 0.12 * randomAt2Offset(i, seed)
      b.chamfer(0.26, 0.3, 0.05, x, y, -0.03, {c: '#f0c890', r: 0.02})
      b.tri([x + 0.19, y + 0.15, 0], [x - 0.19, y + 0.15, 0], [x, y + 0.42, 0], {c: '#c8506e'})
      b.box(0.08, 0.1, 0.02, x, y, 0.005, {c: '#ffd98c', glow: true})
    }
  }
  addTopFloorMeshes(b, 'lived in')
}
