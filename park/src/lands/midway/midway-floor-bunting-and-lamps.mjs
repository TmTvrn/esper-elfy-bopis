// The confetti carpet and star ring, the bunting strings and the night lamps of the Midway.
import * as T from 'three'
import {V} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {lightPoolMaterial} from '../../core/light-pool.mjs'

export function buildMidwayFloor(kit) {
  const {put, FL, LIME, PINK, YEL, AQUA, VIO, CORAL} = kit
  // =====================================================================================================
  put('box', 38.0, FL + 0.006, 27.0, 3.9, 0.012, 4.4, '#2b1c55')
  for (let i = 0; i < 46; i++) {
    const x = 36.15 + randomAt(i) * 3.6,
      z = 24.9 + randomAt(i + 90) * 4.2,
      c = [CORAL, YEL, AQUA, PINK, LIME, VIO][i % 6]
    put('box', x, FL + 0.014, z, 0.1 + 0.08 * randomAt(i + 3), 0.006, 0.1 + 0.08 * randomAt(i + 7), c, 0, randomAt(i + 5) * 3, 0)
  }
  put('box', 38.0, FL + 0.016, 24.92, 3.9, 0.012, 0.06, YEL, 0, 0, 0, true)
  put('box', 38.0, FL + 0.016, 29.08, 3.9, 0.012, 0.06, YEL, 0, 0, 0, true)

  // =====================================================================================================
}

export function buildBunting(kit) {
  const {put, beam, LIME, PINK, YEL, AQUA, VIO, CORAL, tri, PI} = kit
  // BUNTING: two strings hung from the ceiling (y 11.3): a triangular-flag line and a festoon of lit bulbs. Overhead only, 2.4 m clear of every aisle.
  // =====================================================================================================
  function bunt(a, b, sag, nflag, flags = true) {
    const N = 28,
      pts = []
    for (let i = 0; i <= N; i++) {
      const t = i / N
      pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t])
    }
    for (let i = 0; i < N; i++) beam(pts[i], pts[i + 1], 0.01, '#3a2850')
    for (const p of [a, b]) beam([p[0], 11.3, p[2]], p, 0.008, '#6a5a8a')
    const cols = [CORAL, YEL, AQUA, VIO, LIME, PINK]
    for (let k = 0; k < nflag; k++) {
      const t = (k + 0.5) / nflag,
        i = Math.min(N - 1, Math.floor(t * N)),
        fr = t * N - i
      const p = [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * fr,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * fr,
        pts[i][2] + (pts[i + 1][2] - pts[i][2]) * fr,
      ]
      const ang = Math.atan2(b[2] - a[2], b[0] - a[0])
      if (flags) put('tri', p[0], p[1], p[2], 0.3, 0.38, 0.02, cols[k % 6], 0, ang, PI)
      else put('seed', p[0], p[1] - 0.06, p[2], 0.06, 0.07, 0.06, k % 2 ? '#ffe3a0' : '#ffbd5c', 0, 0, 0, true)
    }
  }
  bunt([26.6, 9.5, 26.0], [38.2, 9.45, 26.0], 0.4, 30)
  bunt([27.4, 9.2, 24.5], [38.2, 9.1, 31.6], 0.5, 28, false)

  // =====================================================================================================
}

export function buildMidwayNightLamps(kit) {
  const {group, FL, lamp, PI} = kit
  // NIGHT (guide section 12): warm pool at the stage front, coral and teal under the Pulse tree, cabinets glow in pink and teal, a lilac pool in the ring.
  // Shown with the Night button only (group night1).
  // =====================================================================================================
  {
    const pm = {}

    const disc = new T.CircleGeometry(1, 24)
    const N = group('night1')
    const pool = (x, z, r, rgb, y = FL) => {
      const m = new T.Mesh(disc, lightPoolMaterial(rgb))
      m.position.copy(V(x, y + 0.03, z))
      m.rotation.x = -PI / 2
      m.scale.setScalar(r)
      N.add(m)
    }
    const lamp = (x, y, z, col, pw, range) => {
      const l = new T.PointLight(col, pw, range, 2)
      l.position.copy(V(x, y, z))
      N.add(l)
    }
    // stage: front pool on the floor, a warm spot over the bandleader, cool and warm side lights
    pool(31.4, 30.3, 3.0, '255,190,100')
    pool(28.9, 30.6, 1.8, '255,95,184')
    pool(33.9, 30.6, 1.8, '42,200,255')
    lamp(31.4, 9.0, 31.0, '#ffcf8a', 14, 9)
    lamp(28.6, 8.6, 32.4, '#ff9cd0', 7, 6)
    lamp(34.2, 8.6, 32.4, '#8fd8ff', 7, 6)
    // cabinets: the carpet is lit in teal, violet and amber
    pool(37.6, 25.8, 1.8, '80,230,200')
    pool(37.6, 27.0, 1.8, '190,110,255')
    pool(37.4, 28.3, 1.8, '255,170,60')
    lamp(37.8, 8.2, 27.0, '#c9a0ff', 9, 6)
    // greeter ring
    pool(30.4, 26.9, 2.4, '255,200,120')
    pool(30.4, 26.9, 1.5, '255,110,190')
    lamp(30.4, 8.2, 26.9, '#ffe2b8', 10, 6)
    // lobby edge, performer stage-door sconces and the blade sign
    pool(27.6, 29.2, 2.0, '255,190,110')
    pool(26.74, 34.2, 1.5, '255,185,95')
    lamp(27.9, 8.6, 32.6, '#ffd9a0', 6, 5)
    lamp(26.74, 8.2, 34.3, '#ffcf80', 6, 4.5)
  }
  group('midway1')
}
