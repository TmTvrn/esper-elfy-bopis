// Shafts of light in dust, steam and spray. One additive mesh per pocket.
// The shaded cross section fades at both ends so it can sit just short of
// walls, counters and walking height. Dimensions are in plan metres.
import * as T from 'three'
import {V, ctx} from '../core/scene-context.mjs'

export function lightShafts() {
  const material = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    fog: false,
  })
  material.forceSinglePass = true
  function pocket(level, label, rays) {
    const positions = [],
      colors = [],
      indices = []
    for (const [from, to, neck, foot, tint, alpha] of rays) {
      const a = V(...from),
        b = V(...to),
        axis = b.clone().sub(a).normalize(),
        c = new T.Color(tint)
      const across = new T.Vector3(0, 0, 1).cross(axis).normalize()
      const cross = axis.clone().cross(across)
      // Two crossed ribbons hold their volume even from the side aisle.
      for (const right of [across, cross]) {
        let prev
        for (const [t, energy] of [[0, 0], [0.08, 1], [0.48, 0.61], [0.8, 0.25], [1, 0]]) {
          const center = a.clone().lerp(b, t),
            radius = neck + (foot - neck) * t
          const row = positions.length / 3
          for (const [s, falloff] of [[-1, 0], [-0.46, 0.47], [0, 1], [0.46, 0.47], [1, 0]]) {
            const p = center.clone().addScaledVector(right, radius * s)
            positions.push(p.x, p.y, p.z)
            colors.push(c.r, c.g, c.b, alpha * energy * falloff)
          }
          if (prev !== undefined)
            for (let i = 0; i < 4; i++) indices.push(prev + i, row + i, prev + i + 1, row + i, row + i + 1, prev + i + 1)
          prev = row
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
    geo.setIndex(indices)
    const mesh = new T.Mesh(geo, material)
    mesh.name = 'Light shafts · ' + label
    ctx.group('shafts' + level).add(mesh)
  }
  pocket('0', 'Sluice spray', [
    [[-37.9, 5.48, 24.9], [-34.7, 0.68, 26.4], 0.25, 1.2, '#c0ff62', 0.24],
    [[-37.22, 5.45, 25.1], [-34.05, 1.17, 26.7], 0.06, 0.26, '#f9ff9d', 0.19],
    [[-30.5, 5.35, 30.1], [-33.5, 1, 31.8], 0.47, 1.28, '#53f4fc', 0.2],
    [[-37.8, 5.32, 35.9], [-34.4, 0.55, 38.7], 0.23, 1.8, '#94ff6e', 0.24],
  ])
  pocket('0', 'Fossil dust', [
    ...[-15.87, -12.92, -9.99].map((x, i) => [
      [x, 5.49, 61.45],
      [x + 1.95, 0.64, 63.17],
      0.28,
      1.46,
      ['#ff97a4', '#ffda83', '#97dfff'][i],
      0.24,
    ]),
    [[-7.64, 5.52, 63.5], [-9.23, 1.4, 65.6], 0.16, 1.16, '#ffce78', 0.22],
  ])
  pocket('0', 'Canyon pit lights', [
    [[25.1, 5.27, 77.4], [25.35, 0.32, 78.24], 0.21, 1.92, '#c4ff8b', 0.19],
    [[29, 5.27, 77.4], [28.85, 0.32, 78.24], 0.21, 1.92, '#ff9f63', 0.23],
    [[35.15, 5.27, 77.4], [35.15, 0.32, 78.3], 0.21, 1.92, '#80dfff', 0.2],
  ])
  pocket('1', 'Canteen steam', [
    [[-16.97, 8.28, 10.92], [-16.97, 6.92, 10.92], 0.51, 1.08, '#ffc35a', 0.25],
    [[-17.42, 8.24, 10.92], [-17.75, 6.92, 10.96], 0.08, 0.21, '#ffed92', 0.16],
  ])
  pocket('1', 'Vault crown', [
    [[9.9, 11.4, 53.3], [7.65, 7.1, 53.75], 0.16, 1.12, '#64ffd6', 0.22],
    [[10.1, 11.4, 53.3], [12.35, 7.1, 53.75], 0.16, 1.12, '#ffc06a', 0.22],
  ])
  pocket('2', 'Orchard skylight', [
    // Land west of the Tuggle standing and cart cameras.
    [[30.5, 18.4, 40.2], [32.7, 12.24, 44.2], 0.65, 1.45, '#ffe893', 0.19],
    [[29.85, 18.4, 40.7], [33.55, 12.24, 44.7], 0.1, 0.37, '#fff4b6', 0.21],
    [[28.95, 18.4, 40.35], [32.65, 12.24, 44.35], 0.18, 0.9, '#abffdd', 0.14],
  ])
}
