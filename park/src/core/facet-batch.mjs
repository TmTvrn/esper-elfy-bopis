// Collects flat facets with painted corners into one shape. Points are [x,height,north]; north is mirrored into WebGL here.
import * as T from 'three'
import {cachedColor} from './colors.mjs'

// How a quad a,b,c,d paints its two triangles (a,b,c) and (a,c,d). The versions differ only in the colors a caller may leave out.
export function facetBatch() {
  const pos = [],
    rgb = []
  const vertex = ([x, y, z], color) => {
    const c = cachedColor(color)
    pos.push(x, y, -z)
    rgb.push(c.r, c.g, c.b)
  }
  const tri = (a, b, c, p, q = p, r = p) => {
    vertex(a, p)
    vertex(b, q)
    vertex(c, r)
  }
  const both = (a, b, c, d, p, q, r, s) => {
    tri(a, b, c, p, q, r)
    tri(a, c, d, p, r, s)
  }
  return {
    vertex,
    tri,
    quad: (a, b, c, d, p, q = p, r = p, s = p) => both(a, b, c, d, p, q, r, s), // a corner without a color takes that of a
    quadAcross: (a, b, c, d, p, q = p, r = p, s = q) => both(a, b, c, d, p, q, r, s), // d takes that of b
    quadAlong: (a, b, c, d, p, q = p, r = q, s = p) => both(a, b, c, d, p, q, r, s), // c takes that of b, d that of a: a shade from one side to the other
    /** The shape so far; the batch is empty afterwards. */
    finish() {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
      pos.length = rgb.length = 0
      return g
    },
  }
}
