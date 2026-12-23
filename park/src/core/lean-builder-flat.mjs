// The northern builds, drawn with fewer triangles where nobody can tell from three metres: thin rods get four sides, small
// blocks lose their cut edges, thin hoops three sides and beads eight faces.
import {addStillModel} from './place-model.mjs'

export function lean(b) {
  const {bar, chamfer, ring, ball, cyl} = b
  b.bar = (p, r, o = {}) => {
    const R = typeof r === 'number' ? r : Math.max(r(0), r(0.5))
    return bar(p, r, {
      ...o,
      n: Math.min(o.n || 6, R < 0.032 ? 4 : R < 0.06 ? 5 : 7),
      ...(o.seg && !o.closed ? {seg: Math.min(o.seg, Math.max(p.length - 1, Math.round((p.length - 1) * 2)))} : {}),
    })
  }
  b.chamfer = (w, h, d, x, y, z, o = {}) => {
    const m = Math.min(w, h, d)
    return (m < 0.13 && !o.top) || Math.max(w, h, d) < 0.22 ? b.box(w, h, d, x, y, z, {...o, bevel: 0}) : chamfer(w, h, d, x, y, z, o)
  }
  b.ring = (R, r, x, y, z, o = {}) =>
    ring(R, r, x, y, z, {
      ...o,
      m: r < 0.035 ? 3 : Math.min(o.m || 6, 5),
      n: Math.min(o.n || 18, o.arc ? 99 : R < 0.2 ? 10 : R < 0.5 ? 14 : 18),
    })
  b.ball = (r, x, y, z, o = {}) => (r < 0.07 && !o.gem ? ball(r * 1.08, x, y, z, {...o, detail: 0}) : ball(r, x, y, z, o))
  b.cyl = (r, h, x, y, z, o = {}) => cyl(r, h, x, y, z, {...o, n: Math.min(o.n || 10, r < 0.05 ? 6 : r < 0.12 ? 8 : 99)})
  return b
}
export const hero = (name, group, build, ground) => addStillModel(name, group, b => build(lean(b)), ground)
