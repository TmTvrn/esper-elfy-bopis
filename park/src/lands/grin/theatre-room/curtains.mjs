// Grin Theatre — crimson velvet curtains, top swags with gold braid and fringe,
// dark calm back curtain with soft pool of light, moth holes + sewn patch + dusty hem,
// and the big gold tassel on the right.
import {Set3, T, block, turned, tube} from '../../../style/pbr/kit.mjs'
import {GOLD, VELVET, PLEAT} from './looks.mjs'
import {drapeSheet, swagSheet, fringeStrip, tasselSkirt, curtainFoldZ} from './curtains/cloth.mjs'

export const ready = true

// Shared material palettes (kept minimal to stay well within the 10-mesh budget)
const BACK_VELVET = {...VELVET, a: '#5a1010', b: '#180308', c: '#a4302c', k: [0.6]}
const DUSTY_HEM = {...VELVET, a: '#8c3b40', b: '#3c181c', c: '#d89a8e', wear: 0.75}
const GOLD_CORD = {a: '#e2a846', b: '#6b4214', c: '#f6d27a'}

/** Add a turned gold tassel (knob + skirt of threads) hanging at `at`. */
function addTassel(s, {at, scale = 1, cordTop = null, seed = 0}) {
  const [x, y, z] = at
  // Hanging rope from cordTop down to the tassel top
  if (cordTop) {
    const mid = [
      (cordTop[0] + x) * 0.5 + 0.03 * scale,
      (cordTop[1] + y) * 0.5,
      (cordTop[2] + z) * 0.5 + 0.02 * scale,
    ]
    s.add('rope', tube([cordTop, mid, [x, y + 0.16 * scale, z]], 0.024 * scale, {n: 6, steps: 10}), GOLD_CORD)
  }
  // Turned brass knob + collar + top cap
  const knob = turned(
    [
      [0.01, -0.02 * scale],
      [0.088 * scale, -0.02 * scale],
      [0.095 * scale, 0.015 * scale],
      [0.068 * scale, 0.055 * scale],
      [0.105 * scale, 0.115 * scale],
      [0.095 * scale, 0.165 * scale],
      [0.052 * scale, 0.195 * scale],
      [0.032 * scale, 0.23 * scale],
      [0.0, 0.24 * scale],
    ],
    14,
  )
  s.add('brass', knob, {at: [x, y, z], ...GOLD})

  // Thick skirt of hanging 3-sided threads
  const skirt = tasselSkirt({
    count: scale > 0.7 ? 72 : 28,
    topR: 0.075 * scale,
    botR: 0.155 * scale,
    len: 0.52 * scale,
    rad: 0.0085 * scale,
    seed,
  })
  s.add('rope', skirt, {at: [x, y - 0.01 * scale, z], ...GOLD_CORD})
}

/** Add a swag with velvet folds, gold braid along its lower edge, and dense 3-sided fringe. */
function addSwag(s, opts) {
  const {geo, bottomCurve} = swagSheet(opts)
  s.add('velvet', geo, VELVET)
  // Braided gold trim along bottom swoop
  s.add('rope', tube(bottomCurve, 0.034, {n: 6, steps: 24}), GOLD_CORD)
  // Fringe of thick hanging 3-sided threads (~60 per meter)
  const fringe = fringeStrip(bottomCurve, {
    perMeter: 60,
    len: opts.fringeLen ?? 0.16,
    rad: 0.0055,
    seed: opts.seed ?? 0,
  })
  s.add('rope', fringe, GOLD_CORD)
}

/** Add three ragged moth holes' loose threads + a hand-sewn patch with big cream-gold stitches. */
function addMothWear(s, holes, {x0, x1, y0, y1, z0, amp, folds, seed}) {
  const sampleZ = (x, y) => {
    const u = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)))
    const v = Math.max(0, Math.min(1, (y - y0) / (y1 - y0)))
    return z0 + curtainFoldZ(u, v, {amp, folds, seed}) + 0.016
  }

  // Loose frayed threads hanging across and from the bottom of each ragged moth hole
  for (const h of holes) {
    const threads = 5
    for (let i = 0; i < threads; i++) {
      const f = (i + 0.5) / threads - 0.5
      const tx = h.x + f * h.rx * 1.35
      const tyTop = h.y + h.ry * (0.7 - Math.abs(f) * 0.6)
      const tyBot = tyTop - h.ry * (0.95 + 0.45 * Math.sin(i * 2.3 + h.seed))
      const zt = sampleZ(tx, tyTop)
      const zb = sampleZ(tx, tyBot)
      const pts = [
        [tx, tyTop, zt],
        [tx + 0.018 * Math.sin(i * 3.1 + h.seed), (tyTop + tyBot) * 0.5, (zt + zb) * 0.5 + 0.015],
        [tx + 0.012 * Math.cos(i * 2.7), tyBot, zb + 0.012],
      ]
      s.add('velvet', tube(pts, 0.0045, {n: 4, steps: 5}), DUSTY_HEM)
    }
  }

  // Hand-sewn slightly crooked velvet patch just below the moth holes
  const px = -3.38, py = 2.08, pw = 0.26, ph = 0.24
  const pz = sampleZ(px, py) + 0.012
  s.add('velvet', block(pw, ph, 0.014, 0.004), {
    at: [px, py, pz],
    turn: [0, 0.06, -0.09],
    ...VELVET,
  })

  // Big visible whip-stitches all around the patch perimeter
  const cos = Math.cos(-0.09), sin = Math.sin(-0.09)
  const localToWorld = (lx, ly) => [
    px + lx * cos - ly * sin,
    py + lx * sin + ly * cos,
    sampleZ(px + lx * cos - ly * sin, py + lx * sin + ly * cos) + 0.022,
  ]
  const addStitch = (xA, yA, xB, yB) => {
    const a = localToWorld(xA, yA), b = localToWorld(xB, yB)
    const mid = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, Math.max(a[2], b[2]) + 0.008]
    s.add('cloth', tube([a, mid, b], 0.0048, {n: 4, steps: 3}), PLEAT)
  }
  const hw = pw * 0.5, hh = ph * 0.5, st = 0.024
  for (let i = -2; i <= 2; i++) {
    const ox = i * 0.052
    addStitch(ox - 0.008, hh - st, ox + 0.008, hh + st)
    addStitch(ox - 0.008, -hh + st, ox + 0.008, -hh - st)
  }
  for (let i = -2; i <= 2; i++) {
    const oy = i * 0.048
    addStitch(-hw + st, oy - 0.008, -hw - st, oy + 0.008)
    addStitch(hw - st, oy - 0.008, hw + st, oy + 0.008)
  }
}

/** Soft warm radial pool of light lying on the calm back curtain behind the star. */
function makeBackLightPool() {
  const geo = new T.PlaneGeometry(5.6, 5.2, 1, 1)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {},
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        vec2 p = (vUv - vec2(0.5, 0.44)) * vec2(1.9, 1.75);
        float d = dot(p, p);
        float glow = exp(-d * 2.6) * smoothstep(1.0, 0.15, sqrt(d));
        vec3 col = mix(vec3(0.42, 0.12, 0.06), vec3(0.95, 0.52, 0.22), glow);
        gl_FragColor = vec4(col * glow * 0.38, glow * 0.38);
      }
    `,
  })
  const m = new T.Mesh(geo, mat)
  m.position.set(0.35, 2.75, -12.24)
  return m
}

export function build() {
  const s = new Set3('curtains')

  const hemH = 0.15 // paler dusty look kept strictly to the lowest 0.15 m

  // 1. Back curtain behind the star (z = -12.4, y = 0.65..8.4, x = -5.6..7.0)
  // Darker (#5a1010) and almost calm so her pale head stands out; extends behind upper swags to seal sky gaps.
  const backY0 = 0.65, backY1 = 8.4
  const backSplit = backY0 + hemH
  const backSplitV = (backSplit - backY0) / (backY1 - backY0)
  s.add(
    'velvet',
    drapeSheet({
      x0: -5.6,
      x1: 7.0,
      y0: backSplit,
      y1: backY1,
      z0: -12.4,
      cols: 42,
      rows: 12,
      amp: 0.065,
      seed: 0.4,
      calm: true,
      thick: 0.02,
      vMin: backSplitV,
      vMax: 1,
    }),
    BACK_VELVET,
  )
  s.add(
    'velvet',
    drapeSheet({
      x0: -5.6,
      x1: 7.0,
      y0: backY0,
      y1: backSplit,
      z0: -12.4,
      cols: 42,
      rows: 1,
      amp: 0.065,
      seed: 0.4,
      calm: true,
      thick: 0.022,
      vMin: 0,
      vMax: backSplitV,
    }),
    DUSTY_HEM,
  )
  s.own(makeBackLightPool())

  // 2. Inner left curtain behind the left teeth (z = -12.02, x = -4.65..-3.2, y = 0.65..6.8)
  // Keeps mouth opening x in [-3.2, 4.0] completely free in front of z = -12.
  // Features deep vertical folds, three ragged moth holes near [-3.2, 2.5], loose threads, sewn patch, and 0.15m dusty hem.
  const mothHoles = [
    {x: -3.40, y: 2.48, rx: 0.14, ry: 0.19, seed: 1.1},
    {x: -3.62, y: 2.68, rx: 0.075, ry: 0.095, seed: 3.4},
    {x: -3.28, y: 2.74, rx: 0.06, ry: 0.075, seed: 5.7},
  ]
  const inY0 = 0.65, inY1 = 6.8, inSplit = inY0 + hemH
  const inSplitV = (inSplit - inY0) / (inY1 - inY0)
  const inOpts = {x0: -4.65, x1: -3.2, y0: inY0, y1: inY1, z0: -12.02, amp: 0.15, folds: 6, seed: 1.9}
  s.add(
    'velvet',
    drapeSheet({
      ...inOpts,
      y0: inSplit,
      y1: inY1,
      cols: 34,
      rows: 22,
      thick: 0.022,
      holes: mothHoles,
      vMin: inSplitV,
      vMax: 1,
    }),
    VELVET,
  )
  s.add(
    'velvet',
    drapeSheet({
      ...inOpts,
      y0: inY0,
      y1: inSplit,
      cols: 34,
      rows: 1,
      thick: 0.024,
      vMin: 0,
      vMax: inSplitV,
    }),
    DUSTY_HEM,
  )
  addMothWear(s, mothHoles, inOpts)

  // 3. Left outer side curtain (z = -10.6, x = -6.3..-4.0, y = 0.65..7.6)
  // 9 deep uneven vertical folds (0.16 m deep) over plain VELVET, dusty only in lowest 0.15 m.
  const sideY0 = 0.65, sideY1 = 7.6, sideSplit = sideY0 + hemH
  const sideSplitV = (sideSplit - sideY0) / (sideY1 - sideY0)
  s.add(
    'velvet',
    drapeSheet({
      x0: -6.3,
      x1: -4.0,
      y0: sideSplit,
      y1: sideY1,
      z0: -10.6,
      cols: 54,
      rows: 12,
      amp: 0.16,
      folds: 9,
      seed: 0.8,
      thick: 0.024,
      flare: -0.18,
      vMin: sideSplitV,
      vMax: 1,
    }),
    VELVET,
  )
  s.add(
    'velvet',
    drapeSheet({
      x0: -6.3,
      x1: -4.0,
      y0: sideY0,
      y1: sideSplit,
      z0: -10.6,
      cols: 54,
      rows: 1,
      amp: 0.16,
      folds: 9,
      seed: 0.8,
      thick: 0.026,
      flare: -0.18,
      vMin: 0,
      vMax: sideSplitV,
    }),
    DUSTY_HEM,
  )

  // 4. Right outer side curtain (z = -10.6, x = 5.0..8.0, y = 0.65..7.8)
  // 10 deep uneven vertical folds (0.17 m deep) over plain VELVET, dusty only in lowest 0.15 m.
  const rSideY1 = 7.8
  const rSideSplitV = (sideSplit - sideY0) / (rSideY1 - sideY0)
  s.add(
    'velvet',
    drapeSheet({
      x0: 5.0,
      x1: 8.0,
      y0: sideSplit,
      y1: rSideY1,
      z0: -10.6,
      cols: 60,
      rows: 12,
      amp: 0.17,
      folds: 10,
      seed: 2.7,
      thick: 0.024,
      flare: 0.22,
      vMin: rSideSplitV,
      vMax: 1,
    }),
    VELVET,
  )
  s.add(
    'velvet',
    drapeSheet({
      x0: 5.0,
      x1: 8.0,
      y0: sideY0,
      y1: sideSplit,
      z0: -10.6,
      cols: 60,
      rows: 1,
      amp: 0.17,
      folds: 10,
      seed: 2.7,
      thick: 0.026,
      flare: 0.22,
      vMin: 0,
      vMax: rSideSplitV,
    }),
    DUSTY_HEM,
  )

  // 5. Top swags at z = -9.9 with gold braid and dense 3-sided fringe (~60/m)
  // Left main swag: lowest point at [-2.65, 6.55]
  addSwag(s, {
    p0: [-3.95, 8.35, -9.9],
    p1: [-1.25, 8.28, -9.9],
    sag: 1.78,
    topSag: 0.36,
    folds: 6,
    foldDepth: 0.14,
    fringeLen: 0.18,
    seed: 0.3,
  })
  // Center valance swag behind the three-eyed crown
  addSwag(s, {
    p0: [-1.25, 8.28, -10.05],
    p1: [1.75, 8.18, -10.05],
    sag: 1.25,
    topSag: 0.24,
    folds: 5,
    foldDepth: 0.12,
    fringeLen: 0.16,
    seed: 1.5,
  })
  // Right-center swag 1
  addSwag(s, {
    p0: [1.75, 8.18, -9.9],
    p1: [3.80, 8.08, -9.9],
    sag: 1.22,
    topSag: 0.24,
    folds: 6,
    foldDepth: 0.13,
    fringeLen: 0.16,
    seed: 2.4,
  })
  // Right-center swag 2
  addSwag(s, {
    p0: [3.80, 8.08, -9.9],
    p1: [5.25, 7.95, -9.55],
    sag: 1.15,
    topSag: 0.22,
    folds: 5,
    foldDepth: 0.13,
    fringeLen: 0.16,
    seed: 3.8,
  })

  // Big sweeping upper-right swag under the gears down to the right edge (4 heavy deep folds + full fringe)
  // Sweeps right through [5.5, 5.55, -8.62] so the big tassel rope hangs directly from its gathered end!
  addSwag(s, {
    p0: [4.60, 8.05, -9.05],
    p1: [7.45, 5.85, -8.50],
    sag: 2.45,
    topSag: 0.16,
    folds: 4,
    foldDepth: 0.18,
    cols: 26,
    rows: 14,
    fringeLen: 0.21,
    seed: 5.1,
  })

  // Torn crimson velvet curtain end (cascade) hanging directly below the upper-right swag behind the tassel rope
  s.add(
    'velvet',
    drapeSheet({
      x0: 4.95,
      x1: 6.18,
      y0: 4.10,
      y1: 6.20,
      z0: -8.72,
      cols: 22,
      rows: 8,
      amp: 0.14,
      folds: 4,
      seed: 4.4,
      thick: 0.022,
      bottomFn: u =>
        4.10 +
        0.55 * u +
        0.18 * Math.sin(u * 13.0 + 1.2) +
        0.09 * Math.cos(u * 23.0 - 0.5),
    }),
    VELVET,
  )

  // Small gold cord tassels at the top middle (2x larger so they read clearly) and right swag joints
  addTassel(s, {at: [-1.36, 7.22, -9.68], scale: 0.66, cordTop: [-1.25, 8.24, -9.82], seed: 1.2})
  addTassel(s, {at: [-1.04, 7.38, -9.64], scale: 0.58, cordTop: [-1.25, 8.24, -9.82], seed: 2.6})
  addTassel(s, {at: [3.78, 7.12, -9.72], scale: 0.44, cordTop: [3.80, 8.04, -9.85], seed: 4.1})
  addTassel(s, {at: [5.18, 6.92, -9.35], scale: 0.48, cordTop: [5.22, 7.92, -9.50], seed: 5.5})

  // 6. The big tassel at the right: [5.6, 3.3, -8.6] anchored directly into the gathered end of the upper-right swag
  s.add(
    'brass',
    turned(
      [
        [0.02, -0.05],
        [0.085, -0.03],
        [0.10, 0.02],
        [0.07, 0.06],
        [0.0, 0.07],
      ],
      12,
    ),
    {at: [5.5, 5.55, -8.62], ...GOLD},
  )
  addTassel(s, {
    at: [5.6, 3.3, -8.6],
    scale: 1.25,
    cordTop: [5.5, 5.55, -8.62],
    seed: 0.9,
  })

  return {group: s.finish()}
}
