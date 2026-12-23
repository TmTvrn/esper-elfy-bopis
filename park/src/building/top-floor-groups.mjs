// Puts built geometry into the top floor's groups (trail0 to trail2) on level 2, and repaints brass parts in the metal of the land
// they stand in.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {solid, lit, glass} from '../core/prop-kit.mjs'
import {LANDS} from '../core/lands.mjs'

// The modules paint every metal part in brass. Here it becomes the metal of the land it stands in; round the spring it stays brass.
const line = c => new T.Color(c),
  BRASS = [line('#8d5a2b'), line('#e8ae48')],
  OWN = Object.fromEntries(['cloud', 'paper', 'orchard'].map(k => [k, LANDS[k].metal.map(line).reverse()]))
const landAt = (x, z) =>
  Math.hypot(x, z - 28) < 17.2 ? null : x > -9.1 && x < 22 && z < 12.7 ? 'paper' : x < (z < 17 ? -9.1 : -13.7) ? 'cloud' : 'orchard'

function metals(g) {
  const P = g.attributes.position.array,
    C = g.attributes.color.array,
    [a, b] = BRASS,
    d = [b.r - a.r, b.g - a.g, b.b - a.b],
    q = d[0] ** 2 + d[1] ** 2 + d[2] ** 2
  for (let i = 0; i < P.length; i += 3) {
    const v = [C[i] - a.r, C[i + 1] - a.g, C[i + 2] - a.b],
      t = (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / q
    if (t < -0.01 || t > 1.01 || Math.hypot(v[0] - t * d[0], v[1] - t * d[1], v[2] - t * d[2]) > 0.004) continue
    const k = landAt(P[i], -P[i + 2])
    if (!k) continue
    const [e, f] = OWN[k]
    C[i] = e.r + (f.r - e.r) * t
    C[i + 1] = e.g + (f.g - e.g) * t
    C[i + 2] = e.b + (f.b - e.b) * t
  }
}

export function addTopFloorMeshes(b, name, level = '2', ground = false) {
  const g = b.done(ground)
  for (const [k, m] of [['solid', solid], ['glow', lit], ['glass', glass]])
    if (g[k]) {
      if (k === 'solid' && level === '2') metals(g[k])
      const o = new T.Mesh(g[k], m)
      o.name = name
      ctx.group('trail' + level).add(o)
    }
}
export const addTrailRocks = (g, name) => ctx.group('trail2').add(g.mesh(solid, name))

// Where the Weaver stands: x, north, heading. The turn-of-the-tide act over it uses the same spot.
export const WEAVER = [-21.95, 12.98, 2.45]
