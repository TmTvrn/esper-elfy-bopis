// The Tanglefin hovering over the apron, unloading.
import {pose, limb, taper, ramp, flush, nightRim, surf} from './tanglefin-kit.mjs'
import {hull} from './tanglefin-hull.mjs'
import {sin, cos, ctx, V} from '../core/scene-context.mjs'
import {crate, barrel, carry, PINKS, suckers, shadow, glowTex} from './tanglefin-cargo.mjs'
import * as T from 'three'
import {ANCHOR} from '../core/anchors.mjs'

// ---- pose 1: hover-unload over the apron --------------------------------------------------------
// Plan seat: the viaduct crosses the apron at y 10.6-11.8 (train envelope to y 15.5), so the hull centre rides at y 23 and its
// bottom stays above 17.5. The bow faces west-south-west so the tentacles come down on the open side of the track
// (x < -97), beside the swept envelope rather than across it; two front hoist/guide tentacles reach underneath the viaduct
// (y <= 8.6, clear of the 9.6 m envelope soffit) to grip the hanging pallet over the hover pad at ANCHOR.hover (-91, 70).
export function hover() {
  const base = ANCHOR.hover,
    yaw = 3.4
  const P = pose('tanglefinHover', base, yaw, -0.03, 0.025)
  hull(P, {finDroop: -0.28, look: [0.5, -0.6, -0.2]})
  const mouth = (rr, ang) => P.W([11.4 + rr * sin(0.3) * cos(ang), -1.3 + rr * cos(0.3) * cos(ang), rr * sin(ang)])
  // pallets: three held in the air, one being set down flush on the apron (y 0.04), and three stacked in the clear west pocket
  // Keep the three lifted cases west of the track bend. The left case
  // clears the south screen and the right one stays above the tote return.
  const hold = [
    {
      c: [-97.1, 15.1, 53.55],
      yaw: -0.67,
      sz: [4.1, 2.95, 2.96],
      col: '#ff713d',
      arc: [[-101.8, 18.25, 62.55], [-99.5, 18.63, 56.5], [-97.6, 18.39, 54.2]],
    },
    {c: [-103.8, 12.98, 61.36], yaw: -0.89, sz: [4.3, 3.1, 3.16], col: '#06c6c6', arc: [[-103, 18.2, 65.56], [-104.31, 17.38, 62.4]]},
    {c: [-106.9, 15.49, 72.05], yaw: -0.79, sz: [3.81, 2.72, 2.94], col: '#ffb424', arc: [[-104.85, 19.52, 69.38], [-106.8, 19.24, 71.5]]},
  ]
  // runner bottom is c[1] - sz[1]/2 - 0.42; set c[1] = 1.66 so runners sit flush on apron TOP.A = 0.04 (lid top = 2.97)
  const set = {c: [-105.6, 1.66, 66.4], yaw: -0.2, sz: [3.2, 2.4, 2.2], col: '#ffb037'}
  for (const h of hold) crate(h.c, h.yaw, h.sz, h.col)
  crate(set.c, set.yaw, set.sz, set.col)
  // grounded west-apron stacks & stencil-banded freight barrels clear of dock.mjs pods (z <= 63.5) and gate house (x <= -109)
  crate([-106.8, 1.56, 73.6], 0.1, [3, 2.2, 2.2], '#b98a52')
  crate([-106.8, 4.24, 73.6], 0.2, [2.6, 2.1, 2], '#3d8f9e')
  crate([-103.8, 1.46, 74.2], -0.25, [2.4, 2, 2], '#e08a3e')
  barrel(-104.9, 0.04, 71.1, '#e69335', 0.3)
  barrel(-103.8, 0.04, 71.5, '#15a4a4', -0.4)
  barrel(-104.3, 0.04, 70.3, '#e85a72', 0.9)
  barrel(-106.1, 0.04, 71.1, '#2d8a78', 0.2, true)
  hold.forEach((h, i) => carry(P, mouth(2.14, [1.96, 3.07, 4.25][i]), h, i))
  // two front tentacles gripping and setting down the west-apron crate (`set`, lid top y = 2.97) with flush tip contact
  {
    const sc = cos(set.yaw),
      ss = sin(set.yaw),
      spt = (lx, ly, lz) => [set.c[0] + lx * sc - lz * ss, set.c[1] + ly, set.c[2] + lx * ss + lz * sc]
    const r0 = mouth(1.5, 0.5),
      r1 = mouth(2.2, -2.5)
    const mid0 = [(r0[0] + set.c[0]) / 2 + 0.6, (r0[1] + set.c[1]) / 2 + 1.2, (r0[2] + set.c[2]) / 2 - 0.6]
    const mid1 = [(r1[0] + set.c[0]) / 2 + 0.4, (r1[1] + set.c[1]) / 2 + 1.0, (r1[2] + set.c[2]) / 2 + 0.8]
    const pts0 = [
      r0,
      [r0[0] * 0.68 + mid0[0] * 0.32, r0[1] * 0.68 + mid0[1] * 0.32, r0[2] * 0.68 + mid0[2] * 0.32],
      mid0,
      spt(2.05, 1.8, -0.65),
      spt(1.86, 0.45, -0.55),
      spt(1.76, 1.36, -1.24),
      spt(1.12, 1.48, -0.75),
      spt(0.55, 1.46, -0.35),
    ]
    const pts1 = [
      r1,
      [r1[0] * 0.68 + mid1[0] * 0.32, r1[1] * 0.68 + mid1[1] * 0.32, r1[2] * 0.68 + mid1[2] * 0.32],
      mid1,
      spt(-0.15, 2.0, 1.55),
      spt(-0.4, 0.5, 1.36),
      spt(-1.3, 1.38, 1.32),
      spt(-0.95, 1.48, 0.72),
      spt(-0.45, 1.46, 0.3),
    ]
    limb(P.M, pts0, taper(0.52, 0.52), ramp(PINKS[0][0], PINKS[0][1]), {seg: 8}, 0.15)
    limb(P.M, pts1, taper(0.5, 0.52), ramp(PINKS[1][0], PINKS[1][1]), {seg: 8}, 0.15)
    suckers(pts0, [0.25, 0.42, 0.58, 0.74], taper(0.52, 0.52))
    suckers(pts1, [0.25, 0.42, 0.58, 0.74], taper(0.5, 0.52))
  }
  // two front tentacles reaching cleanly beneath the viaduct (x <= -98.2 while y > 9.2, then y <= 8.6 under the 9.6 m soffit)
  // to hoist and steady dock.mjs's hanging pallet on the hover pad NW slot (-92.45, y 2.6..4.0, 71.4; sling apex y = 8.0)
  {
    const px = ANCHOR.hover[0] - 1.45,
      pz = ANCHOR.hover[2] + 1.4
    const rH = mouth(1.8, -1.9),
      rG = mouth(2.1, -2.35)
    // hoist tentacle coiling directly around the four coral sling straps at (-92.45, 8.0, 71.4)
    limb(
      P.M,
      [
        rH,
        [-101.0, 16.6, 69.5],
        [-99.6, 12.2, 70.6],
        [-98.2, 8.65, 71.35],
        [-95.2, 8.15, 71.5],
        [px - 0.4, 8.05, pz + 0.05],
        [px, 8.0, pz - 0.22],
        [px + 0.23, 7.82, pz],
        [px, 7.64, pz + 0.22],
        [px - 0.19, 7.52, pz],
      ],
      taper(0.46, 0.55),
      ramp(PINKS[2][0], PINKS[2][1], 1.1),
      {seg: 8},
      0.14,
    )
    // guide tentacle steadying the coral spreader bar (y = 4.70) with tip sucker resting flush on pallet wrap top (y = 4.00)
    limb(
      P.M,
      [
        rG,
        [-101.4, 15.6, 69.2],
        [-100.1, 10.6, 70.3],
        [-98.2, 7.2, 71.1],
        [-95.4, 5.75, 71.45],
        [px - 1.0, 4.95, pz + 0.15],
        [px - 0.57, 4.68, pz - 0.18],
        [px - 0.33, 4.24, pz - 0.28],
        [px - 0.07, 4.13, pz - 0.14],
      ],
      taper(0.42, 0.55),
      ramp(PINKS[3][0], PINKS[3][1], 1.1),
      {seg: 8},
      0.13,
    )
  }
  // Keep open sky between the lifting arms. Two free feelers on each side
  // frame the racks; another pair approaches from above the set-down case.
  for (const [i, pts] of [
    [[-105.4, 19, 62.9], [-106.7, 18.5, 59.55], [-106.95, 16.82, 58.24], [-106.22, 16.12, 58.53]],
    [[-105.6, 18.3, 67.76], [-109.8, 16.35, 68.48], [-110.5, 12.7, 69.8], [-109.3, 11.91, 70.75]],
    [[-103.96, 18.27, 69.15], [-104.2, 15.44, 71.18], [-102.58, 14.19, 71.52], [-102.35, 14.7, 71.88]],
    [[-104.1, 19.22, 69.92], [-105.81, 17.9, 74.48], [-105.9, 14.3, 76], [-106.58, 13.5, 75.3]],
  ].entries()) {
    limb(P.M, [mouth(2.8, 1.1 + i * 1.7), ...pts], taper(0.8, 0.66), ramp(PINKS[i][0], PINKS[i][1], 0.85), {seg: 7, step: 0.55})
  }
  // Rose filaments sweep out of the stern knuckle in distinct staggered arcs.
  for (let i = 0; i < 6; i++) {
    const j = i / 5
    const pts = [
      [-14.32, 0.25, 0],
      [-16.52, 0.35 + 0.48 * sin(i * 1.7), j * 2 - 0.37],
      [-18.82, -0.21 + i * 0.14, j * 4 - 0.74],
      [-20.75 + 0.96 * sin(i * 1.6), -2.4 + 0.97 * cos(i * 2.1), j * 6.01 - 1.26],
    ]
    limb(P.M, pts.map(P.W), taper(0.33, 0.68), ramp('#e33276', '#ffa6b7', 1), {seg: 7, step: 0.48}, 0.245)
  }
  flush(P)
  // crisp painted apron drop shadows under the hover carrier, lifted crates, grounded stacks & barrels
  const sg = ctx.group(P.name)
  shadow(sg, P.o[0] + 3 * cos(yaw), P.o[2] + 3 * sin(yaw), 17.5, 8.8, yaw, 0.08, 0.56)
  for (const h of hold) shadow(sg, h.c[0], h.c[2], 2.7, 2.2, h.yaw, 0.075, 0.34)
  shadow(sg, set.c[0], set.c[2], 2.9, 2.3, set.yaw, 0.075, 0.58)
  shadow(sg, -106.8, 73.6, 2.6, 2.1, 0.1, 0.075, 0.54)
  shadow(sg, -103.8, 74.2, 2.2, 2.0, -0.25, 0.075, 0.52)
  shadow(sg, -104.4, 71.0, 1.65, 1.55, 0.2, 0.075, 0.52)
  shadow(sg, -106.1, 71.1, 1.15, 0.85, 0.2, 0.075, 0.52)
  // night: warm belly lamps and a work-light cone onto the apron
  const n = ctx.group('nightTanglefin')
  nightRim(P, n)
  const spr = new T.SpriteMaterial({map: glowTex(), blending: T.AdditiveBlending, transparent: true, depthWrite: false})
  for (const [x, y, s] of [[-5, 0.9, 6], [-0.6, 0.9, 7], [4, 0.3, 6], [1.5, -4.8, 7]])
    for (const side of y < -3 ? [1] : [-1, 1]) {
      const w = P.W([x, y, side * (surf(x, y)?.z || 0) * 1.1]),
        sp = new T.Sprite(spr)
      sp.position.copy(V(...w))
      sp.scale.set(s, s, 1)
      n.add(sp)
    }
  const c0 = P.W([1.5, -4.8, 0]),
    cone = new T.Mesh(
      new T.CylinderGeometry(1.8, 7.5, c0[1] - 0.1, 24, 1, true),
      new T.MeshBasicMaterial({
        color: '#ffc27a',
        transparent: true,
        opacity: 0.1,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    )
  cone.position.copy(V(c0[0], (c0[1] - 0.1) / 2, c0[2]))
  n.add(cone)
  const lamp = new T.PointLight('#ffb35c', 260, 46, 2)
  lamp.position.copy(V(c0[0] + 3, c0[1] - 3, c0[2] + 2))
  n.add(lamp)
}
