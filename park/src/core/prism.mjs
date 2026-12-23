import * as T from 'three'

// Unit prisms for roof and crest silhouettes: a profile in x/y, extruded one metre along z and centred.
export function prism(pts) {
  const sh = new T.Shape()
  pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)))
  sh.closePath()
  const g = new T.ExtrudeGeometry(sh, {depth: 1, bevelEnabled: false})
  g.translate(0, 0, -0.5)
  return g
}
