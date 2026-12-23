// Drifting Terrace: planting clusters, surface roots and three small creatures.
import {randomAt} from '../../../core/random.mjs'
import {cos, sin} from '../../../core/scene-context.mjs'
import {PI, FY} from './palette.mjs'
import * as T from 'three'
import {tau} from '../../../core/math.mjs'

export function plantTerrace({
  shade,
  tri,
  cushion,
  starBloom,
  local,
  rod,
  line,
  gem,
  sun,
  tuft,
  tree,
  loft,
  blade,
  eye,
  ink,
  rose,
  chip,
  gold,
  glow,
  xyz,
  rgb,
  add,
}) {
  // ---- planting clusters, grounded roots, three small designed creatures --------------------------------------
  // Local clusters replace the long straight rows: each patch has one big, one mid and one small plant, a painted moss pad and a
  // different mix, so the terraces read as planted by hand.
  function patch(x, y, z, sd, mix) {
    const o = (i, d) => [x + (randomAt(sd * 5 + i) - 0.5) * d * 1.6, y, z + (randomAt(sd * 7 + i + 3) - 0.5) * d]
    shade([x, y + 0.006, z], 0.34, 0.22, '#4a2a3c')
    for (let i = 0; i < 9; i++) {
      const a = randomAt(sd + i) * tau,
        r = 0.05 + 0.11 * randomAt(sd * 3 + i)
      tri(
        [x, y + 0.012, z],
        [x + cos(a) * (0.2 + r), y + 0.012, z + sin(a) * (0.14 + r)],
        [x + cos(a + 0.9) * (0.2 + r), y + 0.012, z + sin(a + 0.9) * (0.14 + r)],
        i % 2 ? '#3f8a3a' : '#8fc23c',
        '#2d7a55',
        '#c6e04a',
        0.9,
      )
    }
    ;[...mix].forEach((k, i) => {
      const [px, , pz] = o(i, 0.28),
        r = [0.17, 0.12, 0.09, 0.07][i % 4] * (1 + 0.25 * randomAt(sd + i * 9))
      if (k === 'c') cushion(px, y, pz, r)
      else if (k === 's') starBloom(px, y, pz, r * 1.15)
      else if (k === 'f') {
        // coral tuning-fork stalks of unequal height
        shade([px, y + 0.006, pz], r * 0.7, r * 0.5, '#48263b')
        for (let j = 0; j < 3; j++) {
          const f = local([px + (j - 1) * r * 0.55, y, pz + (j % 2 ? 0.04 : -0.04)], 0.8 + j * 0.4),
            hh = r * (1.5 + 0.7 * ((j + 1) % 3)),
            tint = ['#ff5a6e', '#ff8a5c', '#ff4f90'][j]
          rod(f(0, 0), f(0, hh), 0.016, tint, 0.024, 4)
          for (const q of [-1, 1]) {
            line([f(0, hh * 0.62), f(q * r * 0.38, hh * 0.78), f(q * r * 0.38, hh * 1.28)], 0.022, tint, 4)
            gem(f(q * r * 0.38, hh * 1.3), 0.028, 0.036, 0.028, '#ffb08a', 4, sun)
          }
        }
      } else if (k === 'p') tuft(px, y, pz, r * 1.3, 0)
      else if (k === 'm') tuft(px, y, pz, r * 1.5, 1)
      else tuft(px, y, pz, r * 1.4, 3)
    })
  }
  for (const [x, y, z, mix] of [
    [7.9, 0.5, 48.82, 'cmsf'],
    [9.45, 0.5, 48.98, 'sfpc'],
    [10.45, 0.5, 48.9, 'fmc'],
    [12.62, 0.5, 48.64, 'cpsf'],
    [8.95, 1.0, 49.95, 'pcsm'],
    [12.35, 1.0, 50.3, 'fcsp'],
    [13.0, 1.0, 49.55, 'mcs'],
    [9.65, 1.0, 49.62, 'sfm'],
    [8.95, 1.5, 51.4, 'cmfs'],
    [10.1, 1.5, 51.6, 'psfc'],
    [12.2, 1.5, 51.62, 'cfsm'],
    [7.95, 1.5, 51.55, 'mpsc'],
    [12.95, 1.5, 51.1, 'fpsc'],
  ])
    patch(x, y, z, Math.round(x * 17 + z * 3), mix)
  // Surface roots: long tapered runs over the top bed that dive into little loam mounds with moss and a painted shadow each.
  {
    const roots = [[0.5, 1.7, 0.3], [1.4, 1.5, -0.2], [2.3, 1.3, 0.1], [3.3, 1.9, 0.25], [4.1, 1.4, -0.1], [5.2, 1.7, 0.2], [5.9, 1.2, 0]]
    roots.forEach(([a, len, bend], i) => {
      const pt = (t, h) => tree(len * t * cos(a + bend * t), h, len * t * 0.74 * sin(a + bend * t))
      const e = pt(1, 0),
        w = [e[0], e[2]]
      if (w[0] < 9.4 || w[0] > 13.3 || w[1] < 50.62 || w[1] > 51.78) return
      const k = [0, 0.34, 0.62, 0.84, 1],
        hs = [0.36, 0.17, 0.1, 0.05, 0.012],
        rs = [0.17, 0.12, 0.085, 0.055, 0.03]
      loft(
        k.map((t, j) => [pt(t, hs[j] + 0.04), rs[j], rs[j] * 0.7, '#b8573b']),
        6,
        0.3,
        ['#6f2d3e', '#e87c4b', '#a0433b', '#ff9d62'],
      )
      shade(pt(1, 0.045), 0.28, 0.2, '#43203a')
      loft(
        [
          [0, 0.17, '#4a2a2c'],
          [0.06, 0.15, '#6a3d33'],
          [0.1, 0.07, '#7b8f35'],
          [0.115, 0, '#c6e04a'],
        ].map(([h, r, c]) => [pt(1, h + 0.045), r, r * 0.85, c]),
        7,
      )
      for (let j = 0; j < 3; j++) blade(pt(1, 0.14), a + j * 2.1, 0.1, 0.07 + 0.03 * j, 0.035, '#3f8a3a', '#d7f04c', 0.02)
    })
  }
  // Fanlet: a squat teal hopper with a fan crest, stalk eyes and a curled tail. Sits on the middle terrace near the pool.
  function fanlet(p, a, r) {
    const f = local(p, a),
      at = (x, y, z = 0) => f(x * r, y * r, z * r)
    shade(at(0, 0.003), r * 1.1, r * 0.8)
    for (const s of [-1, 1]) {
      gem(at(0.5 * s, 0.1, 0.28), 0.26 * r, 0.14 * r, 0.34 * r, '#ff8a3d', 6, '#ffd166')
      gem(at(0.55 * s, 0.1, -0.34), 0.2 * r, 0.12 * r, 0.26 * r, '#ff8a3d', 5, '#ffd166')
    }
    gem(at(0, 0.75), r * 0.8, r * 0.7, r * 0.7, '#2fb6b0', 9, '#8ff3d0')
    gem(at(0, 0.55, 0.35), r * 0.5, r * 0.4, r * 0.4, '#ffe3a1', 7, '#fff6d0')
    for (let i = 0; i < 5; i++) {
      const q = -0.9 + i * 0.45
      blade(
        at(q * 0.35, 1.25),
        a + PI / 2,
        r * 0.15,
        r * (0.7 - 0.14 * Math.abs(q) * 1.1),
        r * 0.2,
        i % 2 ? '#ff5a8f' : '#ffb454',
        '#fff2a5',
        r * 0.12,
      )
    }
    for (const s of [-1, 1]) {
      line([at(0.3 * s, 1.35, 0.1), at(0.45 * s, 1.7, 0.12)], r * 0.05, '#2fb6b0', 4)
      eye(f, 0.45 * s * r, 1.75 * r, 0.12 * r, r * 0.19)
    }
    gem(at(0, 0.82, 0.69), r * 0.2, r * 0.1, r * 0.06, ink, 5, '#5a2040')
    line([at(0, 0.5, -0.6), at(0, 0.2, -1.1), at(0, 0.65, -1.4), at(0, 0.55, -1.6)], r * 0.1, '#2fb6b0', 4)
    gem(at(0, 0.55, -1.65), r * 0.13, r * 0.16, r * 0.13, rose, 5, sun)
  }
  fanlet([12.45, 1.001, 49.95], 0.55, 0.2)
  fanlet([9.35, 0.501, 48.78], 1.2, 0.14)
  // Pip, a saffron puffball with one enormous eye, leaf cap and two petal arms holding a glowing bead up to the tree.
  {
    const r = 0.2,
      f = local([10.05, 1.501, 51.32], 1.0),
      at = (x, y, z = 0) => f(x * r, y * r, z * r)
    shade(at(0, 0.003), r * 1.3, r * 0.9)
    gem(at(0, 0.95), r, r * 0.95, r * 0.92, '#ffb62e', 10, '#fff0a1')
    gem(at(0, 0.4), r * 0.8, r * 0.3, r * 0.75, '#d9772a', 8, '#ffb62e')
    eye(f, 0, 1.0 * r, 0.8 * r, 0.4 * r, '#fffbe6', '#3a1d6e')
    for (let i = 0; i < 4; i++)
      blade(at(0, 1.8), i * 1.57, r * 0.7, r * (0.35 + ((0.12 * i) % 2)), r * 0.28, i % 2 ? '#1f9d6b' : '#59c64a', '#d7f04c', r * 0.12)
    for (const s of [-1, 1]) {
      line([at(0.85 * s, 0.9), at(1.2 * s, 1.25, 0.2), at(s > 0 ? 0.8 : 1.35, s > 0 ? 1.9 : 1.0, 0.45)], r * 0.14, '#ffb62e', 4)
      blade(at(s > 0 ? 0.8 : 1.35, s > 0 ? 1.9 : 1.0, 0.45), 1.2, r * 0.55, r * 0.3, r * 0.22, '#ff6fa8', '#ffd0e6', r * 0.1)
    }
    gem(at(0.8, 2.05, 0.5), r * 0.2, r * 0.2, r * 0.2, '#ff9a1a', 6, sun)
    chip(at(0.8, 2.1, 0.5), r * 0.1, r * 0.1, r * 0.1, sun, 0, 0, true)
    for (const s of [-1, 1]) gem(at(0.35 * s, 0.08, 0.3), r * 0.3, r * 0.15, r * 0.4, '#7a3a22', 5, '#c96a3a')
  }
  // Petal wisps: three drifting seed-lights with folded petal wings, spread over the canopy mouth at different heights.
  for (const [x, y, z, a, r] of [[10.2, 3.35, 50.1, 0.5, 0.13], [12.4, 3.8, 50.4, 2.2, 0.11], [11.3, 4.35, 50.0, 1.1, 0.12]]) {
    const f = local([x, y, z], a),
      at = (u, h, d = 0) => f(u * r, h * r, d * r)
    gem(at(0, 0), r * 0.8, r * 0.9, r * 0.8, '#ffe27a', 7, '#fffbe0')
    chip(at(0, 0), r * 0.5, r * 0.6, r * 0.5, sun, 0, 0, true)
    for (const s of [-1, 1])
      blade(at(0.4 * s, 0.2), a + (s > 0 ? 0 : PI), r * 2.4, r * 1.9, r * 0.9, s > 0 ? '#ff5fa0' : '#8f6bff', '#ffd0f0', r * 0.8)
    line([at(0, -0.8), at(-0.2, -2), at(0.2, -3.2), at(0, -4.2)], r * 0.12, gold, 3)
    glow(x, FY + y, z, 0.45)
  }

  // One vertex-colour draw for all the small carved details (terraces, pools, lanterns, tree, flora & Seed Duty nursery), with no extra lights.
  const carved = new T.BufferGeometry()
  carved.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  carved.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  const grove = new T.Mesh(carved, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
  grove.name = 'Drifting Terrace · copper grove'
  add('landscape2', grove)
}
