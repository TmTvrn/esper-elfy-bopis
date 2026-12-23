// Freight Basin: the boarding pontoons and the freight waiting on the quay.
import {
  tint,
  GOLD,
  BRONZE,
  TIM,
  sculptTube,
  SUN,
  turn,
  jewel,
  beam,
  slab,
  CORAL,
  box,
  INK,
  PLUM,
  shade,
  put,
  TEAL,
  sign,
  CREAM,
  band,
  ropeCoil,
  QY,
  BLUE,
  barrel,
  lanternBollard,
  MINT,
  cleat,
} from './freight-basin-kit.mjs'
import {cos, sin, V} from '../core/scene-context.mjs'
import * as T from 'three'
import {crew, pallet, parcel} from './freight-basin-fittings.mjs'
import {badge} from './freight-basin-boats.mjs'
import {wake} from './freight-basin-water.mjs'
import {tau} from '../core/math.mjs'

export function boarding() {
  // Follow the existing living bridges without replacing their geometry. Each
  // timber-and-coral deck plate rests on the crest of the tentacle with double brass rails and side lanterns.
  for (const [k, lx, qz, zs] of [[0, 7, 86.2, 4.30668], [1, -1.5, 98, 6.07626]]) {
    const hx = -132 + (zs + 1.2) * cos(0.015) + 0.9 * sin(0.015),
      hz = 96 - lx,
      hy = 2.4 - 0.9 * cos(0.015) + (zs + 1.2) * sin(0.015)
    const pts = [
      [hx - 1, hy - 0.015, hz],
      [hx, hy, hz],
      [hx + 1.8, hy - 0.05, hz + (k ? 0.2 : -0.2)],
      [(hx - 114.6) / 2, 1.08 - 0.12 * k, (hz + qz) / 2],
      [-116.2, 0.56, qz + 0.1],
      [-114.6, 0.22, qz],
      [-113.2, 0.12, qz - 0.08],
    ]
    const curve = new T.CatmullRomCurve3(pts.map(p => V(...p)))
    function deck(t, d = 0, h = 0) {
      const v = curve.getPointAt(t)
      return [v.x, v.y + 0.475 * (1 - 0.35 * t) + 0.008 + h, -v.z + d]
    }
    for (let i = 0; i < 36; i++) {
      const t = 0.03 + (i * 0.97) / 36,
        b = t + 0.97 / 36
      const cA = i % 2 ? '#ff86a0' : '#ff7392',
        cB = i % 2 ? '#ffad99' : '#f5688c'
      tint([deck(t, -0.76), deck(b, -0.76), deck(b, 0.76), deck(t, 0.76)], [cA, cB, cA, '#e85d84'])
      for (const d of [-1, 1]) {
        tint([deck(t, 0.7 * d), deck(b, 0.7 * d), deck(b, 0.77 * d), deck(t, 0.77 * d)], GOLD)
        // Timber-and-bronze beveled side skirt along each edge of the coral gangplank.
        tint(
          [deck(t, 0.77 * d, 0), deck(b, 0.77 * d, 0), deck(b, 0.79 * d, -0.14), deck(t, 0.79 * d, -0.14)],
          [BRONZE, TIM[1], TIM[0], TIM[0]],
        )
      }
      tint([deck(t, -0.59, 0.008), deck(t + 0.0045, -0.59, 0.008), deck(t + 0.0045, 0.59, 0.008), deck(t, 0.59, 0.008)], '#a9325a')
    }
    // Continuous lower brass mid-rail completing the double brass handrail along both gangways.
    for (const d of [-0.81, 0.81]) {
      const midPts = pts.slice(1, 6).map(([px, py, pz]) => [px, py + 0.66, pz + d])
      sculptTube(midPts, 0.042, (s, idx, ny) => (ny > 0 ? SUN : GOLD), 5, true)
    }
    for (const i of [1, 2, 3, 5]) {
      const [px, py, pz] = pts[i]
      for (const d of [-0.81, 0.81]) {
        const p = pz + d
        turn(px, py, p, [[0.22, 0.075, BRONZE], [0.405, 0.142, GOLD], [0.54, 0.1, SUN], [0.56, 0, GOLD]], 6)
        turn(px, py, p, [[0.62, 0.092, BRONZE], [0.66, 0.106, GOLD], [0.7, 0.092, BRONZE]], 6)
        // Ornate brass side lantern gallery + glowing faceted mint crystal on every stanchion.
        turn(px, py, p, [[0.97, 0.094, BRONZE], [1.06, 0.148, GOLD], [1.11, 0.155, SUN], [1.13, 0.11, BRONZE]], 7)
        jewel(px, py + 1.195, p, 0.136, 0.162, '#57ffe4')
        for (let m = 0; m < 4; m++) {
          const ma = (m * tau) / 4 + tau / 8
          beam([px + 0.12 * cos(ma), py + 1.09, p + 0.12 * sin(ma)], [px + 0.1 * cos(ma), py + 1.31, p + 0.1 * sin(ma)], 0.015, BRONZE)
        }
        turn(px, py + 1.31, p, [[0, 0.12, GOLD], [0.045, 0.075, SUN], [0.08, 0, BRONZE]], 6)
      }
    }
    for (const d of [-1, 1]) {
      const z = qz + d * 0.81
      turn(-114.6, 0.015, z, [[0, 0.235, BRONZE], [0.18, 0.2, GOLD], [0.24, 0.13, SUN], [0.55, 0.114, BRONZE]], 6)
      beam([-114.6, 1.27, z], [-113.27, 1.133, z - 0.08], 0.054, GOLD)
      beam([-114.6, 0.86, z], [-113.27, 0.74, z - 0.08], 0.04, GOLD)
      beam([-113.27, 1.133, z - 0.08], [-113.27, 0.06, z - 0.08], 0.064, BRONZE)
      turn(-113.27, 0, z - 0.08, [[0, 0.19, BRONZE], [0.165, 0.158, GOLD], [0.198, 0.075, SUN]], 6)
      turn(-113.27, 1.13, z - 0.08, [[0, 0.09, BRONZE], [0.055, 0.108, GOLD], [0.105, 0.065, SUN], [0.13, 0, GOLD]], 6)
    }
    // Riveted brass docking threshold shoe + coral ramp + 3 golden directional boarding triangles on the quay.
    slab('x', -113.2, -112.53, qz - 0.08, 1.52, 0.438, 0.025, 0.055, CORAL)
    box(-113.18, 0.44, qz - 0.08, 0.12, 0.04, 1.56, GOLD)
    for (let j = 0; j < 3; j++) {
      const tz = qz - 0.44 + j * 0.36,
        tx = -112.42
      tint([[tx + 0.22, 0.024, tz - 0.12], [tx + 0.22, 0.024, tz + 0.12], [tx - 0.06, 0.024, tz]], [GOLD, GOLD, SUN])
    }
    if (!k) {
      const t = 0.731
      tint(
        [
          deck(t - 0.018, -0.17, 0.012),
          deck(t + 0.014, -0.119, 0.012),
          deck(t + 0.046, 0.307, 0.012),
          deck(t + 0.021, 0.477, 0.012),
          deck(t - 0.015, 0.246, 0.012),
        ],
        '#8d2e55',
      )
      crew(...deck(t, 0.16, 0.019), Math.PI - 0.24, 'courier', 0.91)
      crew(...deck(0.048, -0.538, 0.009), -0.48, 'steward', 0.674)
    }
  }
}

export function freight() {
  // Overhanging right-side alien palm/fern canopy framing the top-right viewport corner,
  // with 9 multi-segment serrated petrol-blue fronds, lime-gold veins & 5 hanging golden teardrop lanterns.
  const root = [-111.7, 4.35, 86.0]
  turn(-111.55, 2.2, 86.18, [[0, 0.34, INK], [0.8, 0.29, PLUM], [1.7, 0.25, '#6b4464'], [2.25, 0.28, BRONZE]], 7)
  const fronds = [
    [1.75, 1.98, 3.62, 0.36],
    [1.92, 2.28, 3.2, 0.44],
    [2.1, 2.18, 3.52, 0.42],
    [2.28, 2.08, 3.06, 0.45],
    [2.46, 1.88, 3.46, 0.4],
    [2.62, 1.58, 3.82, 0.34],
    [1.82, 1.76, 4.22, 0.34],
    [2.18, 1.92, 4.1, 0.38],
    [2.52, 1.66, 4.26, 0.34],
  ]
  for (let i = 0; i < fronds.length; i++) {
    const [a, L, tipY, hw] = fronds[i]
    const p = (r, h, w = 0) => [root[0] + r * cos(a) - w * sin(a), h, root[2] + r * sin(a) + w * cos(a)]
    const p0 = p(0.05, root[1]),
      p1 = p(L * 0.38, root[1] + 0.14),
      p2 = p(L * 0.72, (root[1] + tipY) * 0.54),
      tip = p(L, tipY)
    for (const v of [-1, 1]) {
      const e1 = p(L * 0.36, root[1] - 0.02, v * hw * 0.88),
        e2 = p(L * 0.68, (root[1] + tipY) * 0.48, v * hw),
        e3 = p(L * 0.86, tipY + 0.24, v * hw * 0.48)
      const cBase = v === 1 ? '#0e7f84' : '#0b5e70',
        cMid = v === 1 ? '#1a9b8e' : '#0e6f7b',
        cTip = '#133f58'
      tint([p0, p1, e1], ['#1ea590', cMid, cBase])
      tint([p1, p2, e2, e1], [cMid, '#0f8286', cBase, '#0b4d63'])
      tint([p2, tip, e3, e2], ['#0d7780', cTip, '#0a485f', cBase])
      // Luminous lime-yellow midrib spine & angled lateral leaf veins.
      tint([p0, p1, p(L * 0.38, root[1] + 0.12, v * 0.032)], ['#d8f668', '#aef970', '#57c894'])
      tint([p1, p2, p(L * 0.72, (root[1] + tipY) * 0.52, v * 0.028)], ['#e0f86c', '#b8fb72', '#5fd096'])
      tint([p2, tip, p(L * 0.72, (root[1] + tipY) * 0.52, v * 0.022)], ['#c8f56a', '#89e88c', '#50b890'])
      tint([p1, e1, p(L * 0.41, root[1] + 0.02, v * hw * 0.82)], ['#d9f56a', '#ffdf68', '#7cc98a'])
      tint([p2, e2, p(L * 0.71, (root[1] + tipY) * 0.46, v * hw * 0.92)], ['#c9f268', '#ffd75e', '#58b288'])
    }
  }
  // Five staggered glowing golden teardrop seed-lanterns dangling from the overhanging canopy.
  const lanterns = [
    [1.92, 1.42, 3.18, 0.125, 0.26],
    [2.12, 1.48, 2.92, 0.135, 0.28],
    [2.3, 1.22, 3.44, 0.118, 0.24],
    [2.48, 1.34, 3.12, 0.122, 0.25],
    [2.05, 1.02, 3.58, 0.112, 0.22],
  ]
  for (const [a, r, h, jr, jh] of lanterns) {
    const u = root[0] + r * cos(a),
      w = root[2] + r * sin(a)
    beam([u, root[1] - 0.08, w], [u, h + jh * 0.85, w], 0.014, BRONZE)
    turn(u, h + jh * 0.78, w, [[0, 0.072, BRONZE], [0.04, 0.082, GOLD], [0.08, 0.035, SUN]], 6)
    jewel(u, h, w, jr, jh, '#ffd344', true)
  }
  // Painted hand-off box and the last few inches of the transfer. The lifting
  // curl belongs to the load, and tucks into the open bow behind the pontoon.
  const x = -127,
    z = 83.64
  for (const d of [-1, 1]) {
    box(x + d * 1.06, 0.116, z, 0.107, 0.012, 1.55, GOLD)
    box(x, 0.116, z + d * 0.74, 2.1, 0.012, 0.092, GOLD)
  }
  shade(x, 0.126, z, 1.01, 0.619)
  sculptTube(
    [
      [-131.92, 1.74, 84.46],
      [-130.12, 2.32, 84.29],
      [-129.33, 1.94, 83.66],
      [-128.51, 0.766, 83.63],
      [-127.93, 0.413, 83.63],
      [-126.3, 0.414, 83.64],
      [-126.054, 0.499, 83.64],
    ],
    s => 0.29 * (1 - 0.16 * s),
    (s, k, ny) => (ny > 0 ? '#ff86a4' : '#d4537b'),
    7,
    true,
  )
  for (let i = 0; i < 6; i++) put('stone', -130.28 + i * 0.263, 2.018 - i * i * 0.049, 83.999 - 0.131 * i, 0.112, 0.135, 0.111, '#ffc5a3')
  pallet(x, 0.681, z, ['#ff801e', TEAL], 0, 3)
  crew(-125.29, 0.119, 82.927, 2.37, 'marshal', 1.07)
  // Low 4-wheeled brass-and-plum harbor parcel cart queued on Berth 6 pontoon with two strapped turquoise hardcases.
  {
    const cx = -129.8,
      cz = 83.45,
      cy = 0.1
    shade(cx, cy + 0.01, cz, 1.15, 0.65, '#352447')
    box(cx, cy + 0.22, cz, 1.95, 0.1, 1.02, '#5e4378')
    box(cx, cy + 0.27, cz, 2.02, 0.04, 1.08, GOLD)
    for (const dx of [-0.72, 0.72])
      for (const dz of [-0.48, 0.48]) {
        put('post', cx + dx, cy + 0.11, cz + dz, 0.12, 0.09, 0.12, INK, Math.PI / 2)
        put('post', cx + dx, cy + 0.11, cz + dz, 0.06, 0.11, 0.06, GOLD, Math.PI / 2)
      }
    parcel(cx - 0.44, cy + 0.29, cz, 0.82, 0.46, 0.82, TEAL)
    parcel(cx + 0.44, cy + 0.29, cz, 0.82, 0.42, 0.82, '#19b5c4')
  }
  // Berth plate sits on the pontoon fascia below the skiff's boarding lip, plus corner amber beacon bollard.
  box(-120.45, -0.168, 83.5, 0.089, 0.418, 1.461, GOLD)
  for (const dy of [-0.16, 0.16]) for (const dz of [-0.66, 0.66]) put('round', -120.4, -0.168 + dy, 83.5 + dz, 0.03, 0.03, 0.03, SUN)
  sign('Berth 6', -120.396, -0.168, 83.5, 1.376, 0.356, INK, Math.PI / 2, SUN)
  turn(-120.72, 0.1, 84.52, [[0, 0.15, INK], [0.18, 0.13, PLUM], [0.26, 0.16, GOLD], [0.32, 0.11, BRONZE]], 7)
  jewel(-120.72, 0.52, 84.52, 0.13, 0.15, SUN, true)
  // A compact roller gantry above the collection bay on the freight side.
  for (const u of [-146.87, -140.6]) {
    box(u, 2.258, 77.75, 0.234, 4.586, 0.26, PLUM)
    box(u, 0.337, 77.75, 0.414, 0.862, 0.432, GOLD)
    beam([u, 3.28, 77.75], [u + (u < -144 ? 1 : -1), 4.37, 77.75], 0.093, BRONZE)
    box(u, 4.757, 77.75, 0.323, 0.177, 0.426, GOLD)
    jewel(u, 4.968, 77.75, 0.124, 0.192, CORAL)
  }
  box(-143.735, 4.558, 77.75, 6.678, 0.386, 0.352, PLUM)
  for (const h of [4.36, 4.727]) box(-143.735, h, 77.75, 6.824, 0.078, 0.49, GOLD)
  for (let i = 0; i < 9; i++) {
    const u = -146.347 + i * 0.652
    slab('z', 77.74, 79.318, u, 0.648, 4.644, 3.94, 0.082, i % 2 ? CORAL : CREAM)
    box(u, 3.86, 79.318, 0.648, 0.2, 0.081, i % 2 ? CORAL : CREAM)
  }
  const ax = -142.21
  box(ax, 4.17, 77.75, 0.72, 0.383, 0.478, TEAL)
  for (const d of [-1, 1]) beam([ax + d * 0.193, 4.1, 77.75], [ax + d * 0.59, 2.698, 77.75], 0.032, INK)
  box(ax, 2.65, 77.75, 1.317, 0.127, 0.637, BRONZE)
  parcel(ax, 2.044, 77.75, 1.192, 0.583, 0.608, TEAL)
  // Boarding trim and chamfered plum-lavender stone flags along the east quay.
  for (let i = 0; i < 28; i++) {
    const tz = 84.515 + i
    box(-113.116, 0.011, tz, 1.688, 0.015, 0.948, i % 3 === 1 ? '#ae8494' : i % 2 ? '#92708f' : '#815e80')
    box(-114, 0.028, tz, 0.092, 0.016, 0.976, GOLD)
    tint([[-113.94, 0.021, tz - 0.48], [-112.28, 0.021, tz - 0.48], [-112.28, 0.021, tz - 0.45], [-113.94, 0.021, tz - 0.45]], '#4c3661')
  }
  // Stout plum-and-brass quay bollards; pile 84.5 doubles as Quib's mooring bollard with wound line & chunky coil.
  for (const az of [84.5, 87.5, 96.5, 99.5]) {
    shade(-114.3, 0.012, az, 0.36, 0.36, '#332347')
    turn(
      -114.3,
      0,
      az,
      [
        [-0.43, 0.195, INK],
        [0.04, 0.27, BRONZE],
        [0.12, 0.255, GOLD],
        [0.18, 0.235, INK],
        [0.24, 0.215, BRONZE],
        [0.28, 0.22, GOLD],
        [0.56, 0.208, PLUM],
        [0.59, 0.265, BRONZE],
        [0.67, 0.268, SUN],
        [0.77, 0.148, PLUM],
        [0.8, 0, PLUM],
      ],
      9,
    )
    band(-114.3, 0.295, az, 0.228, 0.03, SUN)
  }
  // Three braided turns wrapped snugly around the near bollard + chunky spiral mooring coil beside its foot.
  for (let w = 0; w < 3; w++) {
    const wp = [],
      wy = 0.31 + w * 0.072
    for (let j = 0; j <= 12; j++) {
      const a = (j * tau) / 12
      wp.push([-114.3 + 0.235 * cos(a), wy + 0.018 * sin(a), 84.5 + 0.235 * sin(a)])
    }
    sculptTube(wp, 0.036, (s, k, ny) => (ny > 0 ? '#ffdc7a' : '#bf762c'), 5, true)
  }
  ropeCoil(-114.05, 0.018, 84.68, 0.37, 3.5, 0.042)
  // Quay-side brass horn cleats along the east coping edge (clear of both gangway mouths).
  cleat(-114.0, QY + 0.02, 85.15, Math.PI / 2)
  cleat(-114.0, QY + 0.02, 91.2, Math.PI / 2)
  // Two compact teal scan/wayfinding posts beside the gangway landings.
  for (const az of [88.49, 100.55]) {
    const u = -113.637
    shade(u, 0.027, az, 0.35, 0.32)
    turn(
      u,
      0,
      az,
      [
        [0.03, 0.285, BRONZE],
        [0.14, 0.23, GOLD],
        [0.195, 0.19, INK],
        [0.665, 0.15, PLUM],
        [0.715, 0.225, GOLD],
        [1.11, 0.215, BLUE],
        [1.19, 0.255, GOLD],
        [1.235, 0.208, SUN],
        [1.27, 0, BRONZE],
      ],
      8,
    )
    box(u + 0.176, 0.91, az, 0.13, 0.395, 0.52, TEAL)
    box(u + 0.246, 0.91, az, 0.042, 0.345, 0.46, '#113f63')
    box(u + 0.176, 1.125, az, 0.15, 0.045, 0.55, GOLD)
    badge((u, h, v) => [u, h, v], u + 0.272, 0.916, az, 0.185, '#92ffea')
    jewel(u + 0.08, 1.29, az, 0.055, 0.065, SUN, true)
  }
  // Quay-side stacked crates, banded barrels, coiled line & brass lantern bollard tucked clear of the walking lane.
  parcel(-112.42, 0.015, 90.35, 0.78, 0.54, 0.78, '#15a8b8')
  parcel(-112.4, 0.57, 90.38, 0.56, 0.38, 0.56, '#ff8224')
  barrel(-112.32, 0.015, 91.38, 0.29, 0.7, '#8d503d', GOLD, '#cb9264')
  barrel(-112.26, 0.015, 92.04, 0.26, 0.64, '#754238', BRONZE, '#bd845a')
  ropeCoil(-112.82, 0.018, 91.85, 0.24, 2.5, 0.032)
  lanternBollard(-112.58, 0.015, 93.4, MINT)
  barrel(-112.48, 0.015, 103.9, 0.28, 0.68, '#8d503d', GOLD, '#cb9264')
  parcel(-112.45, 0.015, 104.8, 0.76, 0.52, 0.76, CORAL)
  for (const [u, v, c] of [[-116.2, 85.4, MINT], [-116, 106.6, CORAL], [-147.8, 108.6, MINT]])
    wake(u, v, 0.875, 0.862)
}
