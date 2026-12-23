// The skyline: roofs, shopfront crests and the rock brow that ties them into one mountain.
import * as T from 'three'
import {randomAt} from '../core/random.mjs'
import {cutRects} from '../core/rectangles.mjs'
import {C} from '../core/planting.mjs'
import {GAG} from './service-colors.mjs'
import {prism} from '../core/prism.mjs'
import {tau} from '../core/math.mjs'
import {V, ctx} from '../core/scene-context.mjs'
import {default as D} from '../../data/modelled-rooms.json'
const {cos, sin} = Math

const DIP = -0.06
// Keep every added mass out of the swept train envelope (2.251 m) with a 0.5 m margin and 4.6 m of car height.
let railPts

function railClear(x, y, z, r) {
  railPts ??= D.track.filter((_, i) => i % 3 === 0)
  for (const [u, v, t] of railPts) if (Math.hypot(x - u, z - v) < 2.75 + r && y - r < t + 4.6 && y + r > t - 1.4) return false
  return true
}
// ---- Skyline, brow and ground (architecture pass) ----
// Three lands, three shape languages (guide §9): the west works are square and stepped, the spring court
// is round, the east orchard side is pointed. The rock brow is the mountain's own strata carried across
// the front and up the east parapet to the north-east spur, so the building sits inside one landform (§3).
export const STRATA = ['#3a2c52', '#4a3866', '#5b4677', '#6f5888', '#86709a', '#9d88ac', '#b7a2b8']
const LAND = cx => (cx < -14 ? 'square' : cx > 14 ? 'pointed' : 'round')
let glassMat

export function glass(b, y, h, grp) {
  const [x, z, w, d] = b
  glassMat ??= new T.MeshBasicMaterial({color: '#9eeee4', transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide})
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), glassMat)
  m.position.copy(V(x + w / 2, y + h / 2, z + d / 2))
  ctx.group(grp).add(m)
  return m
}

// Shopfront crest above each public fascia, in the shape language of its land. Height stays under the deck above.
export function crest(k, r, y, edge, accent) {
  if (['WORK', 'CREW', 'HUSH', 'CAFE', 'PLAY', 'PERF'].includes(r.p) || r.level === 'G' || r.level === 'B') return
  const [x, z, w] = r.b,
    top = y + r.h,
    next = r.level === '2' ? 19.67 : D.levels[r.level] + 6,
    gap = next - 0.36 - top - 0.3
  if (gap < 0.45) return
  const h = Math.min(gap, 1.7),
    cx = x + w / 2,
    kind = LAND(cx),
    W = Math.min(w * 0.46, 5)
  const {put, box} = ctx
  if (kind === 'square') {
    box(cx, top + h / 2, z + 0.2, W * 0.5, h, 0.18, edge)
    for (const s of [-1, 1]) {
      box(cx + s * W * 0.42, top + h * 0.32, z + 0.2, W * 0.34, h * 0.64, 0.18, edge)
      box(cx + s * W * 0.68, top + h * 0.15, z + 0.2, W * 0.18, h * 0.3, 0.18, edge)
    }
    box(cx, top + h - 0.06, z + 0.08, W * 0.5, 0.07, 0.05, accent, 0, 0, 0, true)
  } else if (kind === 'round') {
    put('half', cx, top, z + 0.2, W * 1.15, h, 0.18, edge)
    put('seed', cx, top + h * 0.62, z + 0.07, 0.18, 0.18, 0.06, accent, 0, 0, 0, true)
  } else {
    put('tri', cx, top, z + 0.2, W, h, 0.18, edge)
    put('spire', cx, top + h + 0.25, z + 0.2, 0.14, 0.5, 0.14, accent, 0, 0, 0, true)
  }
}

// A stratified rock run along a wall from a to b, projecting along out. Varied strata thickness,
// a recessed layer under a projecting ledge (overhang shadow), and big, medium and small pieces.
export function brow(a, b, out, y0, y1, h0, h1, seed, pal = STRATA, jewel = false) {
  const {box, put} = ctx
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
    ux = (b[0] - a[0]) / L,
    uz = (b[1] - a[1]) / L,
    ang = Math.atan2(uz, ux)
  const layers = [1.1, 0.5, 1.5, 0.7, 1.2, 0.45, 0.9],
    reach = [0.7, 0.15, 1.7, 0.9, 2.3, 0.5, 1.1],
    sum = layers.reduce((p, q) => p + q)
  for (let s = 0, k = 0; s < L - 0.01; k++) {
    const r = randomAt(seed + k),
      len = Math.min(r < 0.3 ? 7 + 5 * r : r < 0.75 ? 2.6 + 2 * r : 1 + r, L - s),
      m = s + len / 2,
      t = m / L
    let y = y0 + (y1 - y0) * t
    const H = (h0 + (h1 - h0) * t) * (r < 0.12 ? 1.6 : 0.8 + 0.4 * randomAt(seed + k * 5))
    for (let j = 0; j < layers.length; j++) {
      const th = (H * layers[j]) / sum,
        proj = (reach[j] * (0.6 + 0.8 * randomAt(k * 13 + j + seed)) * H) / 6
      const cx = a[0] + ux * m + out[0] * (proj / 2 - 0.4),
        cz = a[1] + uz * m + out[1] * (proj / 2 - 0.4)
      if (railClear(cx, y + th / 2, cz, Math.max(len, proj) / 2))
        box(
          cx,
          y + th / 2,
          cz,
          len * (0.9 + 0.12 * randomAt(k + j * 3)),
          th,
          proj + 0.8,
          j === layers.length - 1 && r > 0.5 ? '#eab98d' : pal[j],
          0,
          ang,
          DIP * 0.6,
        )
      y += th
      if (jewel && j === layers.length - 1) {
        // Warm cliff garden on the crown: gem spires, blossoms and hanging lime vines (facade brow only).
        const GEM = ['#ff5aa8', '#2fe0d0', '#ffbb3a', '#b667ff', '#ff7a4a'],
          top = y,
          ox = out[0] * (proj / 2),
          oz = out[1] * (proj / 2)
        for (let g = 0; g < 3; g++) {
          const f = (g - 1) * 0.28 * len,
            gx = cx + ux * f + out[0] * 0.2,
            gz = cz + uz * f + out[1] * 0.2
          if (!railClear(gx, top + 1, gz, 0.8)) continue
          put(
            'spire',
            gx,
            top + 0.1 + 0.45 * randomAt(k * 7 + g),
            gz,
            0.22 + ((0.1 * g) % 2),
            0.9 + 0.6 * randomAt(k + g * 3),
            0.22,
            GEM[(k + g) % 5],
            0,
            r * 2 + g,
            0,
            true,
          )
          put('seed', gx + 0.4, top + 0.15, gz - 0.1 * g, 0.34, 0.3, 0.3, GEM[(k + g + 2) % 5], 0, 0, 0, true)
        }
        for (let v = 0; v < 3; v++) {
          const vx = cx + ux * (v - 1) * 0.3 * len + ox * 1.9,
            vz = cz + uz * (v - 1) * 0.3 * len + oz * 1.9,
            L = 1.2 + 1.4 * randomAt(k * 3 + v)
          if (railClear(vx, top - L / 2, vz, 0.5))
            ctx.beam([vx, top - 0.1, vz], [vx, top - L, vz], 0.07, ['#6fd23c', '#2fa85a', '#b6e83a'][(k + v) % 3])
        }
      }
    }
    // Small chips sit on the projecting ledge; a few hanging roots soften the lip (§3 draped edges).
    if (r > 0.45)
      put(
        'stone',
        a[0] + ux * (s + len * 0.3) + out[0] * H * 0.35,
        y0 + (y1 - y0) * t + H * 0.62,
        a[1] + uz * (s + len * 0.3) + out[1] * H * 0.35,
        0.5 + r,
        0.45,
        0.6,
        STRATA[5],
        0,
        r * 3,
        0,
      )
    if (r < 0.3)
      for (let v = 0; v < 3; v++)
        ctx.beam(
          [a[0] + ux * (m + v - 1) + out[0] * H * 0.4, y0 + (y1 - y0) * t + H * 0.42, a[1] + uz * (m + v - 1) + out[1] * H * 0.4],
          [
            a[0] + ux * (m + v - 1) + out[0] * H * 0.42,
            y0 + (y1 - y0) * t + H * 0.42 - 1.2 - v * 0.6,
            a[1] + uz * (m + v - 1) + out[1] * H * 0.42,
          ],
          0.06,
          '#2f6b52',
        )
    s += len
  }
}

function ring(y, r0, r1, c, name) {
  const m = new T.Mesh(new T.RingGeometry(r0, r1, 64), new T.MeshStandardMaterial({color: c, roughness: 0.9, side: T.DoubleSide}))
  m.rotation.x = -Math.PI / 2
  m.position.copy(V(0, y, 28))
  m.name = name
  ctx.group(name).add(m)
}

export function skyline() {
  const {box, put, pad, beam, group} = ctx
  // Street paving changes at each land border (§11): grated slate in the works, warm stone round the spring,
  // terracotta on the orchard side, a brass threshold at each border and a kerb ring around the spring court.
  for (const l of ['0', '1', '2']) {
    const y = D.levels[l],
      top = D.floors[l][0][3],
      holes = D.holes[l].slice()
    if (l === '0') holes.push(D.rooms.S3.b)
    continue
    group('pave' + l)
    for (const [x0, x1, c] of [[-40, -14.5, '#8f8aa0'], [14.5, 40, '#d49a80']])
      for (const [x, z, w, d] of cutRects([[x0, 0, x1 - x0, top]], holes)) {
        pad([x, z, w, d], y + 0.004, 0.018, c)
        if (x0 < 0) for (let g = x + 0.75; g < x + w; g += 1.5) pad([g, z, 0.09, d], y + 0.022, 0.006, '#6d6880')
        else for (let g = z + 1; g < z + d; g += 2.2) box(x + w / 2, y + 0.025, g, w, 0.006, 0.09, '#b97b66')
      }
    for (const xb of [-14.95, 14.05]) for (const r of cutRects([[xb, 0, 0.9, top]], holes)) pad(r, y + 0.006, 0.024, C[6])
    ring(y + 0.03, 14.25, 15.05, '#c9a35d', 'pave' + l)
  }
  group('roof')
  const R = 20.01
  // The atrium's glass eye: a low drum and sixteen panes, with a seed lantern at the pupil.
  // An open kerb, so the atrium looks up through the glass.
  {
    const k = new T.Mesh(
      new T.CylinderGeometry(13, 13, 1.6, 48, 1, true),
      new T.MeshStandardMaterial({color: C[1], roughness: 0.8, flatShading: true, side: T.DoubleSide}),
    )
    k.position.copy(V(0, R + 0.8, 28))
    group('roof').add(k)
  }
  {
    const m = new T.Mesh(
      new T.SphereGeometry(12, 16, 5, 0, Math.PI * 2, 0, Math.PI / 2),
      new T.MeshStandardMaterial({
        color: '#8fe4e8',
        emissive: '#2a5a78',
        roughness: 0.15,
        metalness: 0.2,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        flatShading: true,
        side: T.DoubleSide,
      }),
    )
    m.scale.y = 0.4
    m.position.copy(V(0, R + 1.6, 28))
    m.name = 'Glass eye'
    group('roof').add(m)
    for (let i = 0; i < 16; i++) {
      const a = (tau * i) / 16
      for (let j = 0; j < 4; j++) {
        const P = k => {
          const t = (k * Math.PI) / 8
          return [12.05 * cos(t) * cos(a), R + 1.6 + 4.85 * sin(t), 28 + 12.05 * cos(t) * sin(a)]
        }
        beam(P(j), P(j + 1), 0.11, C[6])
      }
    }
    for (const t of [0.02, Math.PI / 8, Math.PI / 4])
      for (let i = 0; i < 16; i++) {
        const P = k => [12.1 * cos(t) * cos((tau * k) / 16), R + 1.6 + 4.86 * sin(t), 28 + 12.1 * cos(t) * sin((tau * k) / 16)]
        beam(P(i), P(i + 1), 0.13, C[6])
      }
  }
  put('post', 0, R + 6.7, 28, 2, 1.6, 2, C[3])
  put('spire', 0, R + 8.3, 28, 2.4, 1.7, 2.4, C[1])
  // Five seed pods stay dark; only the sixth berth is lit.
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6,
      lit = i == 5
    put('seed', 3 * cos(a), R + 6.3, 28 + 3 * sin(a), 0.9, 0.8, 0.9, lit ? C[6] : C[7], 0, 0, 0, lit)
  }
  // The skylight becomes a pitched glass lantern: a lit landmark from outside and a bright volume inside.
  {
    const g = new T.Mesh(
      prism([[-0.5, 0], [0.5, 0], [0, 1]]),
      new T.MeshBasicMaterial({color: '#c7fff3', transparent: true, opacity: 0.28, depthWrite: false, side: T.DoubleSide}),
    )
    g.scale.set(7.4, 4.2, 10.4)
    g.position.copy(V(29.5, R, 42))
    group('roof').add(g)
    for (let i = 0; i < 5; i++) {
      const z = 37 + i * 2.5
      beam([25.8, R, z], [29.5, R + 4.2, z], 0.09, C[6])
      beam([33.2, R, z], [29.5, R + 4.2, z], 0.09, C[6])
    }
    beam([29.5, R + 4.2, 36.8], [29.5, R + 4.2, 47.2], 0.13, C[6])
    put('spire', 29.5, R + 5.2, 42, 0.5, 2, 0.5, C[6], 0, 0, 0, true)
  }
  // Receiving yard: a cantilevered canopy over the apron and a pair of goo tanks (round, but service grey).
  group('shell0')
  for (const [x, z] of [[-60, 10], [-64, 10]]) {
    put('post', x, 12.01 + 2.2, z, 1.6, 4.4, 1.6, GAG[2])
    put('dome', x, 16.4, z, 1.6, 0.7, 1.6, GAG[3])
    box(x, 13.2, z, 3.5, 0.18, 3.5, C[6])
  }
}
