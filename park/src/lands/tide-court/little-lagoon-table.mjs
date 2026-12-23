// The Little Lagoon play table in the Agate Lagoon (S7, level 0, room [-35.5, 42, 9.5, 10], ceiling 4.7 m), in the line of
// sight out of the Goo Sluice: x -31.75..-28.8, z 43.5..45.1. The tide shelf (rim 0.85 m, open knee space, wheelchair side)
// spills into the lagoon (rim 0.60 m); a ripple panel hangs above at 3.6 m. Night layer: group night0.
// Presentation only: no stock or schedule rows, and the art meshes block nothing.
// Original alien forms only: no Earth animals, no humans, no real marks. The Tidekeeper is the park's own central character.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {F, PEARL, X0, X1, SZ0, SZ1, LZ0, LZ1, WHI} from './little-lagoon-layout.mjs'
import {buildAgateArch} from './agate-arch.mjs'
import {buildLagoonBeachRelief} from './lagoon-beach-relief.mjs'
import {buildLagoonTableAndWater} from './lagoon-table-and-water.mjs'
import {buildTidekeeperIsland} from './tidekeeper-island.mjs'
import {buildLagoonBoatsAndToys} from './lagoon-boats-and-toys.mjs'
import {buildRipplePanel} from './ripple-panel.mjs'
import {tau} from '../../core/math.mjs'

// tide shelf z range (near side, wheelchair side)
// lagoon block z range
// working heights: rim tops
// water surfaces
// Tidekeeper island

export function buildLittleLagoon() {
  const {put: rawPut, box, pad, beam, tube, sign, group} = ctx
  // Sizes below are diameters for round/seed/stone (the unit meshes are radius 1) and for the width and depth of flute/post.
  const put = (k, x, y, z, w, h, d, ...r) =>
    k === 'round' || k === 'seed' || k === 'stone'
      ? rawPut(k, x, y, z, w / 2, h / 2, d / 2, ...r)
      : k === 'flute' || k === 'post'
        ? rawPut(k, x, y, z, w / 2, h, d / 2, ...r)
        : rawPut(k, x, y, z, w, h, d, ...r)
  const g = group('lagoon0')
  // Faceted cut stone, foliage, painted contact shadows, hull bevels and inlays share one vertex-coloured batch.
  // Each triangle receives a fixed value so the thin veins stay visible in shade.
  const vertices = [],
    colours = []
  function face(a, b, c, ink, value = 1) {
    const col = new T.Color(ink).multiplyScalar(value)
    for (const [x, y, z] of [a, b, c]) {
      vertices.push(x, y, -z)
      colours.push(col.r, col.g, col.b)
    }
  }
  const quad = (a, b, c, d, ink, v = 1) => {
    face(a, b, c, ink, v)
    face(a, c, d, ink, v * 0.9)
  }
  // Flat floor disc/ellipse helper for crisp painted contact shadows (strictly flush on floor, zero physical obstruction).
  function shadowDisc(cx, cz, rx, rz, y, ink, segs = 16) {
    const c = [cx, y, cz]
    for (let i = 0; i < segs; i++) {
      const a0 = (i * tau) / segs,
        a1 = ((i + 1) * tau) / segs
      face(c, [cx + rx * cos(a0), y, cz + rz * sin(a0)], [cx + rx * cos(a1), y, cz + rz * sin(a1)], ink, 1)
    }
  }
  const {spray} = buildAgateArch({quad, beam, face, put})
  buildLagoonBeachRelief({box, face, quad, put, beam, spray})
  // Glazed sky reflections inside the Villa's existing rolled window lips.
  for (const s of [-1, 1]) {
    for (const [dx, h, v, w, r] of [
      [0, 1.15, 0.258, 0.207, 0.137],
      [-0.311, 0.941, 0.203, 0.106, 0.103],
      [0.311, 0.941, 0.203, 0.106, 0.103],
      [-0.268, 1.191, 0.187, 0.064, 0.078],
      [0.268, 1.191, 0.187, 0.064, 0.078],
    ])
      put('round', -33.08 + dx, F + h, 43.35 + s * (v + 0.052), w * 1.46, r * 1.44, 0.015, dx ? '#2458bf' : '#139fc7')
    const x = -32.316 + s * 0.08
    put('round', x, F + 0.699, 43.39, 0.19, 0.19, 0.101, '#fa2845')
    put('round', x, F + 0.716, 43.335, 0.031, 0.031, 0.014, '#ff9397')
    put('round', x, F + 0.647, 43.31, 0.169, 0.057, 0.151, '#ff485a')
    put('round', -32.316 + s * 0.183, F + 0.649, 43.317, 0.074, 0.158, 0.209, '#df2340')
  }
  // Crisp painted floor contact shadows (flat at F+.0015..0028: grounding Villa, stepping stones & table legs, zero knee-space obstruction).
  shadowDisc(-32.95, 43.35, 1.22, 0.49, F + 0.0016, '#114f5e', 20)
  shadowDisc(-32.95, 43.35, 1.11, 0.41, F + 0.0024, '#093542', 20)
  // Soft ambient occlusion footprint under the table overhang & tight dark contact shadows under the two end frames and lagoon plinth.
  quad(
    [X0 - 0.06, F + 0.0016, SZ0 + 0.02],
    [X1 + 0.06, F + 0.0016, SZ0 + 0.02],
    [X1 + 0.06, F + 0.0016, LZ1 + 0.08],
    [X0 - 0.06, F + 0.0016, LZ1 + 0.08],
    '#104d5d',
    1,
  )
  quad(
    [X0 - 0.02, F + 0.0024, LZ0 - 0.04],
    [X1 + 0.02, F + 0.0024, LZ0 - 0.04],
    [X1 + 0.02, F + 0.0024, LZ1 + 0.05],
    [X0 - 0.02, F + 0.0024, LZ1 + 0.05],
    '#093542',
    1,
  )
  for (const lx of [X0 + 0.05, X1 - 0.15]) {
    quad(
      [lx - 0.09, F + 0.002, SZ0 - 0.03],
      [lx + 0.19, F + 0.002, SZ0 - 0.03],
      [lx + 0.19, F + 0.002, SZ1 + 0.03],
      [lx - 0.09, F + 0.002, SZ1 + 0.03],
      '#0d4250',
      1,
    )
    quad(
      [lx - 0.035, F + 0.0028, SZ0 + 0.005],
      [lx + 0.135, F + 0.0028, SZ0 + 0.005],
      [lx + 0.135, F + 0.0028, SZ1 - 0.005],
      [lx - 0.035, F + 0.0028, SZ1 - 0.005],
      '#072c38',
      1,
    )
  }
  // Broken arcs tessellated directly into the dry floor and the water.
  function ripple(x, y, z, r, width, c, phase = 0) {
    const p = (i, d) => [x + d * cos((i * tau) / 24 + phase), y, z + d * sin((i * tau) / 24 + phase)]
    for (let i = 0; i < 24; i++) if (i % 8 !== 0) quad(p(i, r), p(i + 1, r), p(i + 1, r + width), p(i, r + width), c)
  }
  for (const [i, [x, z, r]] of [
    [-31.47, 42.18, 0.094],
    [-31.17, 42.39, 0.142],
    [-30.72, 42.69, 0.155],
    [-30.25, 42.99, 0.14],
    [-29.94, 43.31, 0.083],
  ].entries()) {
    shadowDisc(x + 0.016, z + 0.016, r * 1.12, r * 1.12, F + 0.0026, '#0b3f4e', 14)
    ripple(x, F + 0.008, z, r * 1.7, 0.021, '#78ebea', i * 0.31)
    ripple(x, F + 0.009, z, r * 2.45, 0.018, '#5ee0ff', i * 0.31 + 0.9)
    ripple(x, F + 0.0095, z, r * 3.2, 0.013, i % 2 ? '#ff9ad0' : '#b69cff', i * 0.31 + 1.7)
    put('post', x, F + 0.006, z, r * 2.04, 0.012, r * 2.04, '#dfd3b2')
    put('post', x, F + 0.0125, z, r * 1.9, 0.005, r * 1.9, '#fff4d8')
    put('post', x, F + 0.0155, z, r * 1.65, 0.002, r * 1.65, '#fff9e8', 0, 0, 0, true)
  }
  for (const [x, z, r] of [[-31.32, 43.84, 0.118], [-30.52, 43.78, 0.066], [-30.2, 43.92, 0.075], [-29.03, 43.85, 0.062]]) {
    put('round', x, WHI + 0.026, z, r * 1.8, 0.083, r * 1.8, PEARL)
    for (const k of [1.23, 1.65]) ripple(x, WHI + 0.012, z, r * k, 0.009, '#edfffa', k)
  }
  const {FOAM, FOAM2, FOAM3, lagoonBounds, shelfBounds, foamStrip} = buildLagoonTableAndWater({pad, put, box, quad, ripple})
  buildTidekeeperIsland({put, beam, box, tube})
  buildLagoonBoatsAndToys({put, face, quad, beam, ripple, shelfBounds, lagoonBounds, foamStrip, FOAM, FOAM2, FOAM3})
  buildRipplePanel({vertices, colours, g, beam, put, sign, box, group})
}
