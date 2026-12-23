// Front walk: the paving, its bent brass edging, joints and curbs.
import {ctx, sin, cos} from '../../core/scene-context.mjs'
import * as T from 'three'
import {requestRedraw} from '../../core/redraw.mjs'
import l00PavingBaseUrl from '../../../assets/materials/entrance-paving/l00-paving-base-512.webp?inline'
import l00PavingNormUrl from '../../../assets/materials/entrance-paving/l00-paving-normal-512.png?inline'
import l00PavingRoughUrl from '../../../assets/materials/entrance-paving/l00-paving-roughness-512.webp?inline'
import l00BorderBaseUrl from '../../../assets/materials/entrance-paving/l00-border-base-512x64.webp?inline'
import l00BorderNormUrl from '../../../assets/materials/entrance-paving/l00-border-normal-512x64.png?inline'
import l00BorderRoughUrl from '../../../assets/materials/entrance-paving/l00-border-roughness-512x64.webp?inline'
import l00RailBaseUrl from '../../../assets/materials/entrance-paving/l00-rail-base-512x32.webp?inline'
import l00RailNormUrl from '../../../assets/materials/entrance-paving/l00-rail-normal-512x32.png?inline'
import l00RailRoughUrl from '../../../assets/materials/entrance-paving/l00-rail-roughness-512x32.webp?inline'
import {addScaled} from '../../core/points.mjs'
import {gold, honey, light, bronze, deep, teal, pearl, diff, up, seams} from './palette.mjs'

export function layFrontWalkPaving({tone, quad, site, tri, cutBox, shadowPos, shadowColor, rgb}) {
  // A flush ceramic path running inside the arch (z in [-15, 0]); the outer promenade segment (z in [-36, -15]) uses L00 paving, border, and rail.
  // The new plan carries the L00 paving all the way to the doors instead, through the geode of park/geode.mjs.
  const cut = !!ctx.P.streets
  if (!cut)
    for (let j = 14; j < 24; j++) {
      const z = -36 + j * 1.5
      for (let i = 0; i < 10; i++) {
        const x = -8 + 1.6 * i,
          p = (u, v) => [x + u * 0.8, -0.003, z + v * 1.5]
        const c = tone('#efaa82', (0.98 + 0.035 * sin(33 * i + 9 * j)) * (j > 13 ? 1 - (j - 13) * 0.032 : 1))
        quad(p(0, 0), p(2, 0), p(2, 1), p(0, 1), c, tone(c, 0.955), c, tone(c, 1.028))
      }
    }
  // Subtle warm-plum stone mortar joints framing the inner avenue tiles.
  if (!cut)
    for (let j = 15; j < 24; j += 2) {
      const z = -36 + j * 1.5
      quad(
        [-8, -0.001, z - 0.018],
        [8, -0.001, z - 0.018],
        [8, -0.001, z + 0.018],
        [-8, -0.001, z + 0.018],
        '#cf8668',
        '#d89274',
        '#d89274',
        '#cf8668',
      )
    }
  {
    // L01: Outer arrival promenade segment (planZ in [-36, -15], 21 m long) in direct Three.js world coordinates (worldZ = -planZ, scale = +1).
    const loader = new T.TextureLoader()
    const l00Tex = (url, srgb, wrapT) => {
      const t = loader.load(url, requestRedraw)
      t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace
      t.wrapS = T.RepeatWrapping
      t.wrapT = wrapT
      t.anisotropy = 4
      return t
    }
    const buildL00 = (pos, uv, idx, mat, name) => {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      g.computeVertexNormals()
      const m = new T.Mesh(g, mat)
      m.name = name
      site.add(m)
    }
    const z0 = -36,
      zPave = cut ? -0.15 : -15,
      z1 = cut ? -9.6 : -15,
      xIn = 7.64,
      xOut = 7.89 // border and rail stop where the fire lane begins
    // 1. Basalt paving field (2.0 m x 2.0 m, UV = (worldX/2, -worldZ/2), +G north, flipY=true).
    const pPos = [-xIn, -0.003, -z0, xIn, -0.003, -z0, xIn, -0.003, -zPave, -xIn, -0.003, -zPave]
    const pUv = [-xIn / 2, z0 / 2, xIn / 2, z0 / 2, xIn / 2, zPave / 2, -xIn / 2, zPave / 2]
    buildL00(
      pPos,
      pUv,
      [0, 1, 2, 0, 2, 3],
      new T.MeshStandardMaterial({
        map: l00Tex(l00PavingBaseUrl, true, T.RepeatWrapping),
        normalMap: l00Tex(l00PavingNormUrl, false, T.RepeatWrapping),
        normalScale: new T.Vector2(0.85, 0.85),
        roughnessMap: l00Tex(l00PavingRoughUrl, false, T.RepeatWrapping),
        roughness: 1,
        metalness: 0,
      }),
      'Arrival · L00 basalt paving',
    )
    // 2. Flush 0.25 m basalt border curb strips (repeat U = arc/2, clamp V = inward/0.25) inside the independent gold curb.
    const uArc = (z1 - z0) / 2
    const bPos = [
      // West border (planX -7.89 -> -7.64, V=0 outer curb edge -> V=1 inner paving seam)
      -xOut,
      -0.0025,
      -z0,
      -xIn,
      -0.0025,
      -z0,
      -xIn,
      -0.0025,
      -z1,
      -xOut,
      -0.0025,
      -z1,
      // East border (planX +7.64 -> +7.89, V=1 inner paving seam -> V=0 outer curb edge)
      xIn,
      -0.0025,
      -z0,
      xOut,
      -0.0025,
      -z0,
      xOut,
      -0.0025,
      -z1,
      xIn,
      -0.0025,
      -z1,
    ]
    const bUv = [0, 0, 0, 1, uArc, 1, uArc, 0, 0, 1, 0, 0, uArc, 0, uArc, 1]
    buildL00(
      bPos,
      bUv,
      [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7],
      new T.MeshStandardMaterial({
        map: l00Tex(l00BorderBaseUrl, true, T.ClampToEdgeWrapping),
        normalMap: l00Tex(l00BorderNormUrl, false, T.ClampToEdgeWrapping),
        normalScale: new T.Vector2(0.85, 0.85),
        roughnessMap: l00Tex(l00BorderRoughUrl, false, T.ClampToEdgeWrapping),
        roughness: 1,
        metalness: 0,
      }),
      'Arrival · L00 basalt border',
    )
    // 3. 0.125 m tall oxidized-teal & brass curb rail fascia (repeat U = arc/2, clamp V = up/0.125) on inner riser behind independent gold curb.
    const rx = 8.025,
      ry0 = 0.005,
      ry1 = 0.13
    const rPos = [
      // West rail facing +X (inward toward promenade)
      -rx,
      ry0,
      -z0,
      -rx,
      ry0,
      -z1,
      -rx,
      ry1,
      -z1,
      -rx,
      ry1,
      -z0,
      // East rail facing -X (inward toward promenade)
      rx,
      ry0,
      -z1,
      rx,
      ry0,
      -z0,
      rx,
      ry1,
      -z0,
      rx,
      ry1,
      -z1,
    ]
    const rUv = [0, 0, uArc, 0, uArc, 1, 0, 1, uArc, 0, 0, 0, 0, 1, uArc, 1]
    buildL00(
      rPos,
      rUv,
      [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7],
      new T.MeshStandardMaterial({
        map: l00Tex(l00RailBaseUrl, true, T.ClampToEdgeWrapping),
        normalMap: l00Tex(l00RailNormUrl, false, T.ClampToEdgeWrapping),
        normalScale: new T.Vector2(0.85, 0.85),
        roughnessMap: l00Tex(l00RailRoughUrl, false, T.ClampToEdgeWrapping),
        roughness: 1,
        metalness: 0.18,
      }),
      'Arrival · L00 curb rail',
    )
  }
  const route = new T.CatmullRomCurve3(
    [[0, 28], [-3, 19], [-3, 12], [-3, 1], [-3, -14], [-2, -26], [10, -34], [21, -40]].map(([x, z]) => new T.Vector3(x, 0, z)),
  )
  let last
  for (let i = 0; i <= 112; i++) {
    const t = (3 + (4 * i) / 112) / 7,
      {x, z} = route.getPoint(t),
      n = route.getTangent(t)
    const h = Math.min(0.044, Math.max(0, (x - 7.5) * 0.022))
    const p = (d, a = 0, v = 0) => [x + d * n.z + n.x * a, 0.006 + h + v, z - d * n.x + n.z * a]
    const row = [-0.585, -0.525, -0.435, 0, 0.435, 0.525, 0.585].map(u => p(u))
    if (last && x > 7.5) {
      // Keep the continuation over the dock water supported, with a warm outer rim.
      const q = p(-1.36),
        b = p(1.36),
        m = addScaled(last[0], diff(last[0], last[3]), 1.407),
        e = addScaled(last[6], diff(last[6], last[3]), 1.407)
      quad(...[q, b, e, m].map(a => addScaled(a, up, -0.009)), '#e9a07b')
      for (const [a, f] of [[q, m], [b, e]])
        quad(a, f, addScaled(f, up, -0.22), addScaled(a, up, -0.22), gold, honey, bronze, bronze)
    }
    if (last)
      for (let j = 0; j < 6; j++) {
        const c = [honey, deep, '#1ed9d7', '#28efdf', deep, gold][j]
        quad(last[j], row[j], row[j + 1], last[j + 1], c, c, tone(c, 1 + 0.072 * cos(i)), tone(c, 0.94))
      }
    if (i % 8 === 5 && i < 88) {
      // Recessed indigo halo + beveled gold shell-shaped wayfinding stud.
      for (const s of seams) {
        tri(p(0, -0.21, 0.003), p(0.2 * s, 0.12, 0.003), p(0, 0.22, 0.003), deep, deep, teal)
        tri(p(0, -0.16, 0.008), p(0.165 * s, 0.095, 0.008), p(0, 0.13, 0.032), honey, s < 0 ? gold : light, pearl)
      }
      tri(p(-0.165, 0.095, 0.008), p(0, 0.19, 0.008), p(0.165, 0.095, 0.008), gold, honey, light)
    }
    last = row
  }
  // Sculpted stone & gold-trimmed promenade curb bordering the left planter and right spring lawn.
  for (const s of seams)
    for (let j = 0; j < 25; j++) {
      let z = -35.46 + j * 1.055
      cutBox([s * 7.97, 0.026, z], 0.16, 0.085, 1.035, j % 3 ? gold : honey)
      cutBox([s * 8.16, 0.055, z], 0.26, 0.125, 1.02, j % 2 ? '#8c6282' : '#6a4a6e')
    }
  // Soft diagonal cast from the elevated track, still transparent over the inlay.
  for (const [a, b, u, v] of [[-0.69, -0.43, 0, 0.31], [-0.43, 0.43, 0.31, 0.31], [0.43, 0.69, 0.31, 0]]) {
    for (const [x, t, o] of [[-8, a, u], [8, a, u], [8, b, v], [-8, a, u], [8, b, v], [-8, b, v]]) {
      shadowPos.push(x, 0.011, -23.6 - 0.32 * x + t)
      shadowColor.push(...rgb('#36184f'), o)
    }
  }
  return {cut}
}
