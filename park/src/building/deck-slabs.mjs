// The floor slabs of every level, cut round the stairs and wells.
import * as T from 'three'
import {cutRects} from '../core/rectangles.mjs'
import {ctx} from '../core/scene-context.mjs'
import {default as P} from '../../data/layout.json'

export function deck(l) {
  const {pad, group} = ctx
  // Split only at actual orthogonal cuts, then cut the circular eye analytically.
  // Keep stairs in the gross plate take-off, but replace the flat landing with treads here.
  const h = P.levels[l],
    holes = [...P.holes[l], ...(P.wells?.[l] || [])]
  if (l === 'G') holes.push(P.items.find(i => i.k === 'stairs' && i.tag === 'Grin' && i.l === '0').b)
  P.floors[l].forEach(([x, z, w, d]) => {
    let parts = [[x, z, w, d]]
    for (let [a, b, u, v] of holes) {
      let res = []
      for (let [i, j, r, s] of parts) {
        let X = i + r,
          Z = j + s
        if (a >= X || b >= Z || a + u <= i || b + v <= j) {
          res.push([i, j, r, s])
          continue
        }
        if (j < b) res.push([i, j, r, b - j])
        if (Z > b + v) res.push([i, b + v, r, Z - b - v])
        let p = Math.max(b, j),
          q = Math.min(Z, b + v)
        if (i < a) res.push([i, p, a - i, q - p])
        if (X > a + u) res.push([a + u, p, X - a - u, q - p])
      }
      parts = res
    }
    for (let [i, j, r, s] of parts) {
      const g = group('slab' + l)
      // Cut in pieces of 6 m at most: an edge face 84 m long and .36 tall, running past the eye, is drawn through walls by
      // a software renderer.
      const cut = new T.BoxGeometry(r, s, 0.36, Math.ceil(r / 6), Math.ceil(s / 6), 1).translate(i + r / 2, j + s / 2, 0.18)
      // Triangles through the eye are clipped using a world-space circular mask below.
      let m = new T.MeshStandardMaterial({color: l === 'B' ? '#617485' : '#dfc9aa', side: T.DoubleSide})
      if (l === '1' || l === '2') {
        m.onBeforeCompile = s => {
          s.vertexShader =
            'varying vec2 slabXZ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nslabXZ=position.xy;')
          s.fragmentShader =
            'varying vec2 slabXZ;\n' +
            s.fragmentShader.replace(
              '#include <clipping_planes_fragment>',
              '#include <clipping_planes_fragment>\nif(distance(slabXZ,vec2(0.,28.))<14.2)discard;',
            )
        }
      }
      const mesh = new T.Mesh(cut, m)
      mesh.rotation.x = -Math.PI / 2
      mesh.position.y = h - 0.36
      mesh.name = 'floor'
      g.add(mesh)
      // Only the solid part of the slab can hide stock. Leave the full square
      // around the shader-cut atrium unoccluded, including the curved edges.
      mesh.userData.slab = l === '1' || l === '2' ? cutRects([[i, j, r, s]], [[-14.2, 13.8, 28.4, 28.4]]) : [[i, j, r, s]]
    }
  })
}
