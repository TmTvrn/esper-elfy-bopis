// The Underway streets, built once before the park is finished: a working service tunnel that is still a designed place
// (guide section 15). Six colour-coded sectors, each with its own wall band, floor stripe, ceiling and shape language
// (square west works, round spring, pointed orchard); tugger and walking lanes are kerbed apart and props tell stories.
// Coordinates are x, height, north (plan metres). Groups: shellB (seen in the cutaway), lidB (ceiling, hidden in the
// cutaway) and nightB (night accents only).
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {NICHES} from './sectors-and-lanes.mjs'
import {walls, lanes} from './walls-and-lanes.mjs'
import {ceilings, racks} from './ceilings-and-pipes.mjs'
import {niche, PORTALS, portal, BOARDS, GATES, gate, board} from './niches-and-signs.mjs'
import {props, night} from './props-and-night.mjs'

// The three ground layers in site() are 520 and 300 m boxes that run straight through the Underway at 2.2 to 4 m above its
// floor, so every ceiling would read as soil. After the batches are built, split each layer around the Underway footprint.
// (A proper fix belongs in model.mjs site(); the Station slab at y 0 covers this whole hole from above.)
function carve() {
  const site = ctx.groups.Site
  if (!site) return
  const M = new T.Matrix4(),
    p = new T.Vector3(),
    q = new T.Quaternion(),
    s = new T.Vector3(),
    C = new T.Color(),
    off = new T.Vector3(0, 0, 0)
  const big = []
  for (const im of site.children) {
    if (!im.isInstancedMesh || im.name !== 'box') continue
    for (let i = 0; i < im.count; i++) {
      im.getMatrixAt(i, M)
      M.decompose(p, q, s)
      if (s.x < 200 || s.y > 1.3 || s.y < 0.4) continue
      im.getColorAt(i, C)
      big.push({im, p: p.clone(), s: s.clone(), c: C.clone()})
      M.compose(p, q, off)
      im.setMatrixAt(i, M)
    }
    im.instanceMatrix.needsUpdate = true
  }
  const [hx0, hx1, hz0, hz1] = [-71, 41, -83, 1]
  for (const {im, p: c, s: z, c: col} of big) {
    const x0 = c.x - z.x / 2,
      x1 = c.x + z.x / 2,
      z0 = c.z - z.z / 2,
      z1 = c.z + z.z / 2,
      pieces = []
    const add = (a, b, e, f) => {
      if (b - a > 0.01 && f - e > 0.01) pieces.push([(a + b) / 2, (e + f) / 2, b - a, f - e])
    }
    add(x0, hx0, z0, z1)
    add(hx1, x1, z0, z1)
    add(hx0, hx1, z0, hz0)
    add(hx0, hx1, hz1, z1)
    const m = new T.InstancedMesh(im.geometry, im.material, pieces.length)
    pieces.forEach(([px, pz, sx, sz], i) => {
      M.compose(new T.Vector3(px, c.y, pz), new T.Quaternion(), new T.Vector3(sx, z.y, sz))
      m.setMatrixAt(i, M)
      m.setColorAt(i, col)
    })
    m.name = 'box'
    site.add(m)
  }
}

export function buildUnderwayStreets() {
  const fin = ctx.finish
  ctx.finish = (...a) => {
    fin(...a)
    carve()
  }
  walls()
  lanes()
  racks()
  ceilings()
  for (const q of NICHES) niche(q)
  for (const p of PORTALS) portal(p)
  for (const g of GATES) gate(g)
  props()
  night()
  for (const [x, z, face, hx, hz, big] of BOARDS) board(x, z, face, hx, hz, big)
}
