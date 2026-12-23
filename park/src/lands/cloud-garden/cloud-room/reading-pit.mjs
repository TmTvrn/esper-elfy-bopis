// The Cloud Room's reading pit with its cushion steps, the cloud canopy and crescent moons above it, and its night lights.
import {
  along,
  PI,
  PIT,
  PEACH,
  GOLD,
  WHITE,
  put,
  y0,
  INK,
  shade,
  BUTTER,
  THREAD,
  FY,
  BLUSH,
  CREAM,
  LAV,
  pool,
  spot,
  glow,
  blob,
} from './kit.mjs'
import {sin, cos} from '../../../core/scene-context.mjs'
import {times} from '../../../core/lists.mjs'
import {randomAt} from '../../../core/random.mjs'
import * as T from 'three'
import {mixPoints} from '../../../core/points.mjs'
import {cloudQuilts} from '../../../style/land-paintings.mjs'
import {tau} from '../../../core/math.mjs'

// Faceted crescent with a folded ridge. Its tips meet at the outer arc's endpoints.
function crescent({pin, sew}, pt) {
  let prev
  for (const [bow, h, c] of [[0.86, 0, '#ffb238'], [0.49, 0.18, '#fff39b'], [0.15, 0.09, '#ffb531'], [0.15, -0.03, '#c97028']]) {
    const row = along(10, t => {
      const s = sin(PI * t)
      return pin(pt(0.26 - bow * s - 0.21 * s * s, -cos(PI * t), h * s), c, 0.67 + 0.4 * t + 0.1 * sin(t * 5 * PI))
    })
    if (prev) sew(prev, row, false)
    prev = row
  }
}

export function canopy(fabric) {
  const {x: cx, z: cz} = PIT,
    {pin, sew, cord, bead, orb, star, hem, xstitch, panel} = fabric
  // Four tiers, from a lilac field of distant puffs down to the warm central quilt.
  // Each gore's pinched boundaries lift and narrow at the piped perimeter.
  function quilt(x, y, z, rx, rz, h, n, turn, detail) {
    const m = n * (detail ? 6 : 4)
    function point(a, r, lift = 0) {
      const puff = (1 - cos((a - turn) * n)) * 0.5,
        width = r * (0.91 + 0.09 * puff * r)
      return [x + rx * width * cos(a), y + h * (0.79 * r * r + 0.21 * r * r * r * r - 0.2 * puff * r) + lift, z + rz * width * sin(a)]
    }
    let prev = Array(m).fill(pin([x, y, z], detail === 2 ? '#fff5c4' : '#f3d2f2'))
    const colors =
      detail === 2
        ? ['#fff7c6', '#ffe4ae', '#ffc4a0', '#eb9bb0', '#ffc7bd', '#e59ab0']
        : detail
          ? ['#ffe2b4', '#f7beae', '#eab0c6', '#bd86be', '#ecabc2', '#c580ae']
          : ['#e6c8f0', '#c9a0d4', '#9e6196']
    const radii = detail ? [0.24, 0.51, 0.74, 0.89, 0.97, 1] : [0.43, 0.82, 1]
    for (const [j, r] of radii.entries()) {
      const row = times(m, i => {
        const a = (i * tau) / m + turn
        return pin(point(a, r), colors[j], 0.95 - 0.12 * cos(n * a - n * turn) + 0.14 * sin(i * 73 + j * 51))
      })
      sew(prev, row)
      prev = row
    }
    const top = times(m, i => pin(point((i * tau) / m + turn, 0.93, h * 0.33), '#995485'))
    sew(prev, top)
    sew(top, Array(m).fill(pin([x, y + 1.15 * h, z], '#793861')))
    if (!detail) return
    const edge = along(m, t => point(t * tau + turn, 1))
    cord(edge, detail === 2 ? 0.043 : 0.031, PEACH, 5)
    bead([x, y - 0.026, z], 0.135, 0.092, 0.135, GOLD)
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n + turn
      cord([[x, y, z], ...radii.map(r => point(a, r, -0.008))], 0.016, '#e69777')
      if (detail === 2) {
        const seam = along(14, t => point(a, 0.12 + t * 0.86, -0.025))
        hem(seam, [0.015 * sin(a), -0.004, -0.015 * cos(a)])
        xstitch(
          along(6, t => point(a, 0.28 + t * 0.68, -0.032)),
          [0.028 * sin(a), -0.003, -0.028 * cos(a)],
          '#ffe5a3',
          0.01,
        )
        bead(point(a, 1), 0.084, 0.073, 0.084, GOLD)
        const b = a + tau / n
        cord(
          along(8, t => point(a + (b - a) * t, 1.025, 0.05 + 0.62 * (t - 0.5) ** 2)),
          0.016,
          GOLD,
        )
      } else if (i % 2 === 0) {
        hem(
          along(7, t => point(a, 0.2 + t * 0.74, -0.022)),
          [0.013 * sin(a), -0.003, -0.013 * cos(a)],
        )
      }
    }
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      quilt(-38.2 + 3.42 * i, 4.66 + 0.21 * randomAt(17 * i + j), 18.95 + 3.74 * j, 1.8, 1.97, 0.48, 5, i + j, 0)
    }
  for (const [radius, count, y, w, h] of [[3.49, 8, 3.99, 1.32, 0.86], [2.41, 7, 3.36, 1.15, 0.79]]) {
    const track = t => [cx + radius * cos(t), y + h + 0.13, cz + radius * sin(t)]
    cord(
      along(count * 6, t => track(t * tau)),
      0.028,
      '#f79352',
      5,
    )
    for (let i = 0; i < count; i++) {
      const a = (tau * i) / count + 0.13,
        b = a + tau / count
      quilt(cx + radius * cos(a), y + 0.11 * sin(3 * a), cz + radius * sin(a), w, w * 0.94, h, 6, a, 1)
      const line = along(8, t => [cx + radius * cos(a + (b - a) * t), y + 0.45 - 0.66 * sin(t * PI), cz + radius * sin(a + (b - a) * t)])
      cord(line, 0.016, GOLD)
      bead(line[4], 0.075, 0.117, 0.075, '#7dd6ac')
      // Twinkling pearl drops & ringed celestial stars suspended high from the gold swags.
      if (radius < 3 && i % 2 === 0) {
        const [sx, sy, sz] = line[4],
          dropY = sy - 0.28
        cord([[sx, sy - 0.09, sz], [sx, dropY, sz]], 0.008, GOLD, 4)
        star([sx, dropY - 0.04, sz], 0.105, 0.034, '#ffe894', (sx - cx) * 0.18, 5)
        cord(
          along(10, t => [sx + 0.135 * cos(t * tau), dropY - 0.04 + 0.035 * sin(t * tau), sz + 0.135 * sin(t * tau)]),
          0.01,
          GOLD,
          4,
        )
      } else if (i % 2 === 1) {
        const [sx, sy, sz] = line[4]
        cord([[sx, sy - 0.08, sz], [sx, sy - 0.25, sz]], 0.007, GOLD, 4)
        bead([sx, sy - 0.28, sz], 0.042, 0.058, 0.042, i % 3 ? '#fff3d6' : '#ffd2e0', 6)
      }
      cord([track(a), [cx + radius * cos(a), 5.54, cz + radius * sin(a)]], 0.014, GOLD)
    }
  }
  quilt(cx, 2.78, cz - 0.24, 2.33, 1.89, 0.87, 8, -PI / 2, 2)
  // Central boss delicate pearl-and-star drop (stays high above 2.52 m, clear of Pellune).
  cord([[cx, 2.74, cz - 0.24], [cx, 2.56, cz - 0.24]], 0.009, GOLD, 4)
  bead([cx, 2.63, cz - 0.24], 0.038, 0.044, 0.038, '#82dcb0', 6)
  star([cx, 2.52, cz - 0.24], 0.072, 0.024, '#fff2a6', 0, 5)
  // Pastel vertical ribbon streamers draping behind the central canopy hem (z 25.55, behind Pellune, y 2.15..2.92).
  {
    const rCols = ['#ff9cb2', '#ffe08a', '#8ce0be', '#cbb4f2', '#ffab84', '#6dc9c7', '#f7c5dc']
    for (let i = 0; i < 15; i++) {
      const rx = cx - 1.35 + i * 0.193,
        rz = 25.52 + 0.08 * sin(i * 1.7),
        len = 0.46 + 0.28 * randomAt(i * 11 + 3)
      const yTop = 2.92,
        yBot = yTop - len,
        col = rCols[i % rCols.length]
      const w = 0.036
      panel([[rx - w, yBot, rz], [rx + w, yBot, rz], [rx + w, yTop, rz + 0.03], [rx - w, yTop, rz + 0.03]], col, 0.84, 1.12)
      bead([rx, yBot - 0.018, rz], 0.024, 0.026, 0.024, GOLD, 5)
    }
  }
  // Two expressive sprout plushes tucked in the near hem.
  for (const s of [-1, 1]) {
    const x = cx + s * 1.09,
      z = cz - 1.77,
      y = 3.64 + 0.07 * s
    orb([x, y, z], 0.185, 0.185, 0.165, s < 0 ? '#ff86ba' : '#ffbe86', s < 0 ? '#ffc6e0' : '#ffebd2', 10)
    for (const d of [-1, 1]) {
      bead([x + 0.06 * d, y + 0.027, z - 0.148], 0.026, 0.03, 0.019, '#331c39', 6)
      bead([x + 0.06 * d + 0.008, y + 0.037, z - 0.163], 0.009, 0.009, 0.008, WHITE, 5)
      bead([x + 0.105 * d, y - 0.012, z - 0.132], 0.028, 0.018, 0.015, '#ff7b96', 6)
      cord([[x, y + 0.15, z], [x + 0.115 * d, y + 0.255, z]], 0.018, '#8fa844')
      put('round', x + 0.115 * d, y0(y + 0.245), z, 0.098, 0.05, 0.048, '#c1e466', 0, 0, d * 0.46)
    }
    cord(
      along(5, t => [x + 0.05 * (t - 0.5), y - 0.025 - 0.018 * sin(PI * t), z - 0.158]),
      0.007,
      INK,
      4,
    )
  }
  // Little sprout plushies perched on the canopy tier rims (each its own colour, face count and leaf shape), plus faceted hanging moon gems.
  {
    const SPC = [
      ['#ff86ba', '#ffc6e0'],
      ['#ffd05a', '#fff0b0'],
      ['#8ce0be', '#d8f8ea'],
      ['#b9a0f4', '#e6dcff'],
      ['#ffab84', '#ffe0c8'],
      ['#7fcfe8', '#d8f2fb'],
    ]
    function sprout(x, y, z, k, r = 0.17) {
      const [lo, hi] = SPC[k % 6]
      orb([x, y, z], r, r * 0.92, r * 0.88, lo, hi, 8)
      const f = z - r * 0.82
      const eyes = [[[-0.28, 0.12], [0.28, 0.12]], [[0, 0.1]], [[-0.34, 0.1], [0, 0.2], [0.34, 0.1]], [[-0.26, 0.16], [0.3, 0.06]]][k % 4]
      for (const [u, v] of eyes) {
        bead([x + u * r, y + v * r, f - 0.004], r * 0.2, r * 0.23, r * 0.12, '#331c39', 6)
        bead([x + u * r + r * 0.06, y + v * r + r * 0.08, f - 0.018], r * 0.07, r * 0.07, r * 0.05, WHITE, 4)
      }
      for (const s of [-1, 1]) bead([x + s * r * 0.58, y - r * 0.16, f - 0.002], r * 0.17, r * 0.1, r * 0.08, '#ff7b96', 5)
      if (k % 3 === 1)
        cord(
          along(4, t => [x + r * 0.2 * (t - 0.5), y - r * 0.2 - r * 0.07 * sin(PI * t), f - 0.01]),
          0.006,
          INK,
          4,
        )
      else bead([x, y - r * 0.17, f - 0.004], r * 0.1, r * 0.07, r * 0.06, '#7a2a4a', 5)
      const top = y + r * 0.88
      if (k % 3 === 0) {
        // paired round leaves
        for (const d of [-1, 1]) {
          cord([[x, top - 0.02, z], [x + (0.09 * d * r) / 0.17, top + r * 0.55, z]], 0.014, '#8fa844', 4)
          put(
            'round',
            x + (0.115 * d * r) / 0.17,
            y0(top + r * 0.68),
            z,
            (0.098 * r) / 0.17,
            (0.05 * r) / 0.17,
            (0.048 * r) / 0.17,
            k % 2 ? '#c1e466' : '#8fdc78',
            0,
            0,
            d * 0.46,
          )
        }
      } else if (k % 3 === 1) {
        // one big curled leaf
        cord(
          along(7, t => [x + 0.03 * sin(t * PI), top - 0.02 + 0.4 * r * t * 1.9, z]),
          0.014,
          '#8fa844',
          4,
        )
        put('round', x + 0.06, y0(top + r * 0.9), z, (0.12 * r) / 0.17, (0.06 * r) / 0.17, (0.05 * r) / 0.17, '#b0e86a', 0, 0, 0.5)
      } else {
        // bud on a curled stalk
        cord(
          along(8, t => [x + 0.09 * sin(t * PI * 1.4), top - 0.02 + r * 1.2 * t, z]),
          0.013,
          '#8fa844',
          4,
        )
        bead([x + 0.09 * sin(1.4 * PI), top + r * 1.2, z], 0.036, 0.044, 0.036, '#ffd2e0', 6)
        put('round', x - 0.07, y0(top + r * 0.55), z, 0.07, 0.035, 0.04, '#a8e060', 0, 0, 0.4)
      }
    }
    // Rim sprouts: on the south-facing edge of the upper tiers, a ring of five and four, each a different colour.
    let n = 0
    for (const [radius, count, y, w, h] of [[3.49, 8, 3.99, 1.32, 0.86], [2.41, 7, 3.36, 1.15, 0.79]]) {
      for (let i = 0; i < count; i++) {
        const a = (tau * i) / count + 0.13
        const th = -PI / 2 + (i % 2 ? 0.42 : -0.38)
        const qx = cx + radius * cos(a),
          qy = y + 0.11 * sin(3 * a),
          qz = cz + radius * sin(a)
        if (sin(a) > 0.45) continue // keep them on the south and flanks where the eye looks up at the rim
        sprout(qx + w * 0.9 * cos(th), qy + h * 0.9 + 0.1, qz + w * 0.94 * 0.9 * sin(th), n++, 0.2 + 0.05 * randomAt(n * 5))
      }
    }
    for (const [x, z] of [[-34.78, 20.9], [-31.36, 20.95], [-27.94, 20.85]])
      sprout(x, 4.62 + 0.58, z, n++, 0.22)
    // Faceted hanging moon gems on twin gold cords, clear of the pit, Pellune and the 2.2 m headroom line.
    // Three big moon lanterns at eye-catching height (2.2 m headroom kept): left, centre and right of the throne.
    for (const [mx, my, mz, r, yaw, flip] of [
      [cx - 2.12, 2.52, cz - 2.1, 0.31, -0.3, 1],
      [cx + 1.36, 2.52, cz - 2.1, 0.31, 0.3, -1],
      [cx - 0.04, 2.53, cz - 0.95, 0.32, 0, 1],
    ]) {
      for (const d of [-0.05, 0.05])
        cord([[mx + d, Math.min(my + r + 1.2, 4.0), mz], [mx + d * 0.4, my + r * 0.95, mz]], 0.008, GOLD, 4)
      bead([mx, my + r * 1.02, mz], 0.028, 0.04, 0.028, '#82dcb0', 6)
      orb([mx, my, mz], r, r, r, '#fff3c4', '#f59a8e', 8)
      cord(
        along(12, t => [mx + r * 1.01 * cos(t * tau), my, mz + r * 1.01 * sin(t * tau)]),
        0.012,
        GOLD,
        4,
      )
      bead([mx, my + r * 0.93, mz], 0.1, 0.045, 0.1, GOLD, 8)
      crescent(fabric, (u, v, w) => {
        const a = flip * (u - 0.17) * r * 0.9,
          b = (w + 1.04) * r
        return [mx + a * cos(yaw) - b * sin(yaw), my + v * r * 0.84, mz - a * sin(yaw) - b * cos(yaw)]
      })
      bead([mx, my - r - 0.04, mz], 0.03, 0.04, 0.03, GOLD, 6)
      star([mx, my - r - 0.15, mz], 0.06, 0.02, '#fff2a6', yaw, 5)
    }
  }
  // Original light anchors. Inset the warm crescent into a multi-tone glowing rose-glass orb.
  for (const [x, z, s, flip] of [[-33.6, 22, 0.9, 1], [-28, 23.2, 0.75, -1], [-30.9, 25.3, 0.8, 1]]) {
    const y = 2.44,
      r = 0.275 * s
    cord([[x, 4.4, z], [x, y + r, z]], 0.016, GOLD, 5)
    for (const [h, size, col] of [[0.028, 0.075, GOLD], [0.145, 0.08, '#82dcb0'], [0.255, 0.046, GOLD]])
      bead([x, y + r + h, z], size, size, size, col)
    orb([x, y, z], r, r, r, '#ffdd9e', '#d888a0', 12)
    bead([x, y - r - 0.035, z], 0.034, 0.045, 0.034, GOLD, 6)
    // Face each lantern into the room, with the front crescent turned toward the door.
    const yaw = (x - cx) * 0.16
    crescent(fabric, (u, v, w) => {
      const a = flip * (u - 0.17) * r * 0.82,
        b = (w + 0.98) * r
      return [x + a * cos(yaw) - b * sin(yaw), y + v * r * 0.79, z - a * sin(yaw) - b * cos(yaw)]
    })
  }
}

export function pit(fabric) {
  const {x: cx, z: cz} = PIT,
    {pin, sew, cord, hem, xstitch, bead, orb, star, oval, panel} = fabric
  const P = (x, y, z) => [cx + x, y, cz + z]
  const orbit = (rx, rz, y, n) => along(n, t => P(rx * cos(t * tau), y, rz * sin(t * tau)))
  // Quiet facets in the lilac carpet fade out at the edges of the room.
  let previous
  for (let row = 0; row <= 10; row++) {
    const line = times(15, i => {
      const x = -39.75 + (i * 13.5) / 14,
        z = 17.27 + row * 1.066
      const fade = 1 - Math.min(1, i / 2, (14 - i) / 2, row / 2, (10 - row) / 2)
      const tint = shade('#bd7fd0', 0.9 + 0.18 * randomAt(i + row * 15)).lerp(new T.Color('#c692d8'), fade)
      return pin([x, 0.003, z], tint)
    })
    if (previous) sew(previous, line, false)
    previous = line
  }
  for (const [x, z, rx, rz, n] of [
    [cx, cz, 3.21, 2.705, 12],
    [-37.1, 24.1, 0.97, 0.94, 12],
    [-36.08, 26.48, 1.53, 0.68, 12],
    [-26.9, 21.75, 0.55, 1.18, 10],
  ]) {
    oval(x, 0.006, z, rx, rz, '#71406a', '#c589bd', n)
  }
  // Quilted chamfered golden overlay & running-stitch border atop the Pogoform mat (x -35..-32.5, z 20..21.45, h 0.07).
  {
    const x0 = -35.0,
      x1 = -32.5,
      z0 = 20.0,
      z1 = 21.45,
      xm = (x0 + x1) / 2,
      zm = (z0 + z1) / 2,
      ch = 0.36
    const oct = [[x0 + ch, z0], [x1 - ch, z0], [x1, z0 + ch], [x1, z1 - ch], [x1 - ch, z1], [x0 + ch, z1], [x0, z1 - ch], [x0, z0 + ch]]
    const topRing = oct.map(([x, z], i) => pin([x, 0.076, z], '#f6c453', 0.92 + 0.1 * sin(i * 2.3)))
    const edgeRing = oct.map(([x, z]) => pin([x, 0.012, z], '#d48d36', 0.75))
    sew(Array(8).fill(pin([xm, 0.082, zm], '#ffe07d', 1.04)), topRing)
    sew(topRing, edgeRing)
    const stitchLoop = oct.map(([x, z]) => [xm + (x - xm) * 0.91, 0.081, zm + (z - zm) * 0.88])
    stitchLoop.push(stitchLoop[0])
    cord(stitchLoop, 0.009, '#d48938', 4)
    for (let i = 1; i < stitchLoop.length; i++)
      hem(
        along(i % 2 ? 8 : 14, t => mixPoints(stitchLoop[i - 1], stitchLoop[i], t)),
        [0, 0.012, 0.008],
        '#fff1b8',
      )
  }
  // Low oval mat, with a piped outer selvage and concentrically stitched game board.
  put('post', cx, y0(0.02), cz, 3.1, 0.04, 2.6, '#c295bd')
  oval(cx, 0.043, cz, 3.1, 2.6, '#aa709f', '#f4c5d8', 12)
  const rim = orbit(2.995, 2.513, 0.049, 12)
  cord(rim, 0.012, '#c58d84')
  for (let i = 1; i < rim.length; i++)
    hem(
      along(12, t => mixPoints(rim[i - 1], rim[i], t)),
      [0.006, 0.019, 0.003],
    )
  put('post', cx, y0(0.075), cz, 1.85, 0.11, 1.45, '#a66f99')
  oval(cx, 0.132, cz, 1.85, 1.45, '#ffdac4', '#bd88ab', 12)
  for (const r of [0.7, 1.25]) {
    cord(orbit(r, r * 0.82, 0.142, 36), 0.015, '#cd8a78', 4)
    hem(orbit(r, r * 0.82, 0.159, 64), [0.017, 0, 0.016])
  }
  // Eight-ray stuffed sun with two moons and quilted game counters.
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4
    const pt = (t, r, h) => P(r * cos(t), h, r * sin(t))
    const tip = pin(pt(a, 0.465, 0.16), '#f18e37')
    sew(
      [pin(pt(a - 0.4, 0.225, 0.148), '#d57837'), pin(pt(a, 0.235, 0.225), BUTTER), pin(pt(a + 0.4, 0.225, 0.148), '#d57837')],
      [tip, tip, tip],
      false,
    )
  }
  bead(P(0, 0.19, 0), 0.27, 0.055, 0.27, '#ffbf42', 16)
  bead(P(0, 0.235, 0), 0.105, 0.022, 0.105, '#ffe68a', 10)
  cord(orbit(0.235, 0.235, 0.221, 20), 0.009, '#ffec95')
  for (const s of [-1, 1]) {
    crescent(fabric, (u, v, w) => P(s * (0.92 - u * 0.26), 0.154 + w * 0.145, v * 0.33))
    const z = s < 0 ? -0.51 : -0.62,
      x = s * 0.43,
      c = s < 0 ? '#afd49c' : '#d58fc7'
    oval(cx + x, 0.14, cz + z, 0.17, 0.16, '#6a3456', '#bd85a1')
    put('post', cx + x, y0(0.19), cz + z, 0.115, 0.105, 0.115, c)
    bead(P(x, 0.242, z), 0.092, 0.012, 0.092, c)
    cord(
      along(12, t => P(x + 0.098 * cos(t * tau), 0.244, z + 0.098 * sin(t * tau))),
      0.007,
      THREAD,
      4,
    )
  }
  // Three low themed throw pillows nestled cleanly inside the pit rim (<= 0.34 m, leaving the sun-and-moons game board open).
  {
    // Scalloped cream-and-blush cloud pillow (east inner rim).
    const [kx, ky, kz] = P(1.16, 0.2, 0.56)
    oval(kx, 0.142, kz, 0.32, 0.22, '#7a4168', '#c996b5', 10)
    for (const [dx, dz, rx, ry, rz, col] of [
      [0, 0, 0.17, 0.105, 0.14, '#fff4e0'],
      [-0.14, -0.02, 0.11, 0.088, 0.11, '#ffd9e6'],
      [0.14, -0.01, 0.11, 0.088, 0.11, '#fff0d6'],
      [0, 0.06, 0.12, 0.095, 0.11, '#ffe9d2'],
    ]) {
      bead([kx + dx, ky + ry * 0.55, kz + dz], rx, ry, rz, col, 8)
    }
    bead([kx - 0.07, ky + 0.12, kz - 0.11], 0.018, 0.012, 0.012, '#ff8ca0', 5)
    bead([kx + 0.07, ky + 0.12, kz - 0.11], 0.018, 0.012, 0.012, '#ff8ca0', 5)
    // Plump butter crescent moon pillow (west inner rim).
    const [mx, my, mz] = P(-1.16, 0.21, 0.56)
    oval(mx, 0.142, mz, 0.3, 0.24, '#7a4168', '#c996b5', 10)
    crescent(fabric, (u, v, w) => [mx + (u - 0.15) * 0.28, my + 0.05 + w * 0.11, mz + v * 0.28])
    // Lavender starry mini-cushion tucked on the inner west curve.
    const [sx, sy, sz] = P(-1.26, 0.19, -0.16)
    oval(sx, 0.142, sz, 0.24, 0.22, '#7a4168', '#c996b5', 10)
    orb([sx, sy + 0.03, sz], 0.19, 0.088, 0.17, '#b596e0', '#e0cdf8', 10)
    star([sx, sy + 0.118, sz], 0.075, 0.018, '#ffe38a', 0.3, 5)
  }
  // Each stuffed sausage is bent along the ellipse. Contrasting patchwork end caps,
  // seam bands, cross-stitches and paired handles use the same local cross-section.
  const colors = ['#f587ab', '#a3cd99', '#ffce74', '#bd83c1', '#85c5ae', '#ed8a9a']
  const patches = ['#ffd6a5', '#e4c6f5', '#ff9eb8', '#a9e0c6', '#ffe794', '#c5b3ee']
  const roll = (side, i, t, u, r) => {
    const a = -1.115 + (i + t) * 0.366
    return P(side * (1.91 + 0.33 * r * cos(u)) * cos(a), 0.305 + 0.285 * r * sin(u), (1.49 + 0.33 * r * cos(u)) * sin(a))
  }
  cloudQuilts({y: FY, roll})
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const c = colors[(i + (side > 0 && i === 0 ? 3 : 0)) % 6],
        pc = patches[(i + (side > 0 ? 2 : 0)) % 6]
      const Ploop = (t, u, r = 1) => roll(side, i, t, u, r)
      const [x, , z] = Ploop(0.5, 0, 0)
      oval(x, 0.047, z, 0.44, 0.42, '#703c67', '#ce91ae')
      let prev
      for (const [t, r, k] of [
        [0, 0.46, 0.31],
        [0.057, 0.84, 0.71],
        [0.15, 0.97, 0.94],
        [0.5, 1.02, 1],
        [0.83, 0.98, 0.94],
        [0.93, 0.88, 0.79],
        [1, 0.46, 0.35],
      ]) {
        const segCol = i % 2 === 1 && (t <= 0.15 || t >= 0.83) ? pc : c
        const row = times(10, j => {
          const a = (tau * (j - 0.5)) / 10
          return pin(Ploop(t, a, r), segCol, k * (0.76 + 0.34 * sin(a) + 0.045 * cos(j * 17 + i)))
        })
        if (prev) sew(prev, row)
        prev = row
      }
      for (const seamT of [0.15, 0.83]) {
        cord(
          along(16, t => Ploop(seamT, t * tau, 0.985)),
          0.011,
          '#8d5363',
        )
        if (seamT === 0.15)
          hem(
            along(22, t => Ploop(0.16, t * tau, 1.018)),
            [0.008, 0.004, 0.012],
          )
      }
      if (i === 0 || i === 2 || i === 4) {
        const handle = [[0.31, 1], [0.31, 1.13], [0.38, 1.2], [0.65, 1.2], [0.71, 1.13], [0.71, 1]].map(([t, r]) => Ploop(t, 0.18, r))
        for (const p of [handle[0], handle[5]]) {
          bead(p, 0.046, 0.047, 0.046, '#a35b5d', 6)
          bead([p[0], p[1] + 0.012, p[2]], 0.022, 0.022, 0.022, GOLD, 5)
        }
        cord(handle, 0.025, '#faab73', 5)
      }
    }
  // Two shallow upholstered landings. Bow the leading edges to echo the rug.
  function cushion(w, start, end, base, h, col, bow) {
    function pt(t, d, y) {
      return P(t * w, base + h * y, start + (end - start) * d + bow * t * t)
    }
    let prev
    const section = [[0, 0.08], [0, 0.61], [0.09, 0.94], [0.47, 1], [0.91, 0.95], [1, 0.65], [1, 0.06], [0, 0.08]]
    for (let i = 0; i <= 12; i++) {
      const t = i / 6 - 1
      const row = section.map(([d, y]) =>
        pin(pt(t, d, y), col, (0.44 + 0.45 * y + 0.22 * sin(d * PI)) * (1 - 0.19 * t * t - 0.045 * (i % 2))),
      )
      if (i === 0 || i === 12) sew(row, Array(row.length).fill(pin(pt(t, 0.5, 0.45), col, 0.6)), false)
      if (prev) sew(prev, row, false)
      prev = row
    }
    cord(
      along(12, t => pt(t * 2 - 1, 0.09, 0.94)),
      0.011,
      '#e88e69',
    )
    hem(
      along(32, t => pt(t * 2 - 1, 0.09, 0.99)),
      [0, 0.011, 0.013],
    )
  }
  cushion(1.09, -2.13, -1.29, 0.045, 0.124, '#f28e92', 0.176)
  cushion(0.87, -1.65, -0.93, 0.133, 0.119, '#d4b2e6', 0.135)
  // Fluted peach headboard. Its rim follows the original cloud-scallop silhouette.
  const arch = t => P(1.205 * cos(t * PI), 0.65 + 1.345 * sin(t * PI), 1.58)
  const cloth = times(15, i => arch(i / 14))
  for (let i = 0; i < 14; i++) {
    const [x, y, z] = cloth[i],
      [u, v] = cloth[i + 1]
    const mid = (x + u) / 2
    let prev
    for (const [dy, depth, k] of [[0, 0, 0.37], [0.36, 0.07, 0.74], [0.86, 0.025, 1], [1, -0.04, 0.95]]) {
      const row = [x, mid, u].map((xx, j) => {
        const q = j / 2
        return pin(
          [xx, 0.145 + dy * ((1 - q) * y + v * q - 0.145), z - depth + (j === 1 ? -0.079 : 0)],
          i % 2 ? '#ffbc89' : '#ffcf9e',
          k * (j === 1 ? 1 : 0.81),
        )
      })
      if (prev) sew(prev, row, false)
      prev = row
    }
    if (i % 2 === 1)
      hem(
        along(10, t => [mid, 0.35 + t * (Math.min(y, v) - 0.44), z - 0.095]),
        [0.012, 0, 0],
        '#ffe8b0',
      )
    panel([[x, 0.145, cz + 1.83], [u, 0.145, cz + 1.83], [u, v, cz + 1.83], [x, y, cz + 1.83]], '#ed9b87')
    panel([[x, y, cz + 1.62], [u, v, cz + 1.62], [u, v, cz + 1.83], [x, y, cz + 1.83]], '#ffc99a')
  }
  cord(cloth, 0.049, PEACH, 6)
  hem(
    along(58, t => {
      const v = arch(t)
      v[2] -= 0.055
      return v
    }),
    [0, 0.015, 0],
  )
  cushion(0.92, 0.47, 1.71, 0.07, 0.371, '#ffaf85', 0.032)
  for (const dx of [-0.42, 0, 0.42]) bead(P(dx, 0.26, 0.47), 0.032, 0.032, 0.018, '#ffdc9c', 6)
  oval(cx, 0.447, cz + 0.98, 0.69, 0.38, '#7a375e', '#ed956f')
  for (const s of [-1, 1]) {
    const scroll = t => {
      const a = t * 2.82 * PI,
        r = 0.259 - 0.215 * t
      return P(s * (1.072 - r * cos(a)), 0.696 + r * sin(a), 0.748)
    }
    const path = [P(s * 0.815, 0.157, 0.748), ...along(21, scroll)]
    cord(path, 0.127, '#ffac83', 8)
    cord(
      path.map(([x, y, z]) => [x, y, z - 0.12]),
      0.017,
      '#ffd599',
      5,
    )
    bead(P(s * 1.055, 0.54, 1.17), 0.287, 0.4, 0.541, '#ffb588', 10)
    bead(P(s * 1.06, 0.69, 0.77), 0.184, 0.182, 0.13, '#ffa476')
  }
  // The little sewn satin care label remains clear of Pellune's reaching arm.
  panel([P(0.54, 0.46, 0.674), P(0.65, 0.54, 0.675), P(0.54, 0.705, 0.725), P(0.43, 0.625, 0.724)], '#ffe4a4')
  cord([P(0.54, 0.55, 0.685), P(0.56, 0.62, 0.705)], 0.008, '#d4834b', 4)
  // Warm grounded bedside cloud-cap lanterns at the original Wave 1 rim-lamp anchors.
  for (const [lx, lz] of [[cx - 1.92, cz], [cx + 1.92, cz]]) {
    put('post', lx, y0(0.575), lz, 0.13, 0.045, 0.13, '#e7b472')
    bead([lx, 0.598, lz], 0.12, 0.024, 0.12, GOLD, 10)
    orb([lx, 0.66, lz], 0.074, 0.078, 0.074, '#fff4c2', '#ffbe72', 10)
    // Sculpted billowy cloud cap + golden star finial perched above the glowing globe.
    for (const [dx, dy, dz, rx, ry, rz, col] of [
      [0, 0.722, 0, 0.115, 0.046, 0.115, WHITE],
      [-0.075, 0.715, 0.02, 0.072, 0.04, 0.072, BLUSH],
      [0.075, 0.715, -0.02, 0.072, 0.04, 0.072, CREAM],
      [0, 0.718, -0.065, 0.07, 0.038, 0.068, LAV],
    ]) {
      bead([lx + dx, dy, lz + dz], rx, ry, rz, col, 8)
    }
    star([lx, 0.785, lz], 0.042, 0.014, GOLD, 0, 5)
  }
}

// Pellune's den: the stage lights the hero plush from the canopy and a warm pool lifts the pit at night.
export function nightPit() {
  const {x: cx, z: cz} = PIT
  pool(cx, y0(0.14), cz, 2.4, 1.95, '255,185,110')
  spot([cx, y0(3.3), cz - 1.2], [cx, y0(1.2), cz + 1.4], 20, 0.5, 9, '#ffd9b0')
  glow(cx, y0(1.1), cz, 3.2, 5.5)
  spot([-29.2, y0(2.3), 28.9], [-29.2, y0(0.9), 31.4], 9, 0.62, 6, '#ffd9b0') // soft key light on the four felt cubes and front card
  for (const [x, z] of [[cx - 1.92, cz], [cx + 1.92, cz]]) {
    blob(x, y0(0.66), z, 0.076, 0.08, 0.076, '#ffe6a8', true) // glowing warm glass inside the grounded bedside cloud-cap lanterns
    glow(x, y0(0.79), z, 1.4, 2.8)
    pool(x, y0(0.04), z, 1.0, 1.0, '255,185,110')
  }
  glow(-39.55, y0(1.38), 26.3, 1.8, 3.0, '#ffd994') // warm glow for far-left star-pillow curtain alcove
  pool(-39.2, y0(0.03), 26.3, 1.1, 1.1, '255,195,120')
}
