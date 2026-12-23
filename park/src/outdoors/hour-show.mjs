// What RAIL and the car park do when the Turn of the Tide reaches them: moon lamps light in a row, the departure
// flaps turn over, the row posts nod and their kites jump. Four instanced meshes, posed only while the wave is new.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
import {since} from '../motion/turn-of-the-tide.mjs'
import {solid, lit} from '../core/prop-kit.mjs'

const M = new T.Matrix4(),
  Q = new T.Quaternion(),
  S = new T.Vector3(),
  E = new T.Euler(),
  C = new T.Color(),
  GLOW = new T.Color('#fff3b0'),
  ONE = new T.Vector3(1, 1, 1)
const paint = (g, c) => {
  const n = g.attributes.position.count,
    a = new Float32Array(n * 3)
  C.set(c)
  for (let i = 0; i < n; i++) C.toArray(a, i * 3)
  g.setAttribute('color', new T.BufferAttribute(a, 3))
  return g
}

function herd(name, geo, mat, spots, tint) {
  const m = new T.InstancedMesh(geo, mat, spots.length)
  m.name = name
  m.userData.moving = m.userData.rig = m.userData.plan = true
  m.frustumCulled = false
  spots.forEach(([x, y, z], i) => {
    m.setMatrixAt(i, M.compose(V(x, y, z), Q.identity(), ONE))
    if (tint) m.setColorAt(i, C.set(tint(i)))
  })
  ctx.group('Site').add(m)
  return m
}
// seconds into an act of `len` seconds, or -1
const act = (x, z, len) => {
  const a = since(x, z)
  return a >= 0 && a < len ? a : -1
}

export function moonRow(spots, [x, z]) {
  const lamps = herd('Moon lamps', paint(new T.IcosahedronGeometry(0.17, 1), '#ffffff'), lit, spots, () => '#8f86b8')
  let on = false
  every(() => {
    const a = act(x, z, 13)
    if (a < 0 && !on) return
    on = a >= 0
    spots.forEach(([u, y, v], i) => {
      const k = a < 0 ? 0 : Math.min(1, Math.max(0, (a - i * 0.45) / 0.3)) * Math.min(1, (13 - a) / 1.5),
        s = 1 + 0.55 * k * (1 + 0.2 * Math.sin(a * 6 - i))
      lamps.setMatrixAt(i, M.compose(V(u, y, v), Q.identity(), S.setScalar(s)))
      lamps.setColorAt(i, C.set('#8f86b8').lerp(GLOW, k))
    })
    lamps.instanceMatrix.needsUpdate = lamps.instanceColor.needsUpdate = true
  })
}

/** A row of split flaps above the departure board; `spots` are their hinges, turned to face `ang`. */
export function flaps(spots, ang) {
  const g = paint(new T.BoxGeometry(0.17, 0.25, 0.035), '#2c2348').toNonIndexed(),
    face = paint(new T.BoxGeometry(0.13, 0.05, 0.045), '#ffe7ae').toNonIndexed()
  const pos = [...g.attributes.position.array, ...face.attributes.position.array],
    col = [...g.attributes.color.array, ...face.attributes.color.array]
  const G = new T.BufferGeometry()
  G.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  G.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  G.computeVertexNormals()
  const m = herd('Departure flaps', G, solid, spots),
    [x, , z] = spots[0]
  const pose = a => {
    spots.forEach(([u, y, v], i) => {
      const k = a < 0 ? 0 : Math.min(1, Math.max(0, (a - i * 0.18) / 7)),
        turn = k * Math.PI * 2 * 5
      m.setMatrixAt(i, M.compose(V(u, y, v), Q.setFromEuler(E.set(turn, -ang, 0, 'YXZ')), ONE))
    })
    m.instanceMatrix.needsUpdate = true
  }
  pose(-1)
  let on = false
  every(() => {
    const a = act(x, z, 10)
    if (a < 0 && !on) return
    on = a >= 0
    pose(a)
  })
}

/** The bay posts: each cap nods and the kite tied to it jumps. */
export function totems(spots, colours) {
  const cap = paint(new T.ConeGeometry(0.24, 0.3, 6), '#ffffff')
  const k = new T.BufferGeometry(),
    p = [],
    c = []
  const tri = (a, b, d, v) => {
    for (const q of [a, b, d, d, b, a]) {
      p.push(...q)
      c.push(v, v, v)
    }
  }
  tri([0, 0.5, 0], [-0.36, 0, 0], [0, -0.6, 0], 1)
  tri([0, 0.5, 0], [0, -0.6, 0], [0.36, 0, 0], 0.72)
  for (let i = 0; i < 4; i++) {
    const y = -0.75 - i * 0.3,
      s = i % 2 ? 0.09 : -0.09
    tri([s, y, 0], [s - 0.13, y - 0.09, 0], [s + 0.13, y + 0.09, 0], 0.9)
  }
  k.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  k.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  k.computeVertexNormals()
  const caps = herd('Row post caps', cap, solid, spots, i => colours[i])
  const kites = herd('Lot kites', k, solid, spots, i => colours[i])
  let on = true
  const moving = spots.map(() => -1) // seconds since the hour reached each post, -1 when it stands still
  every(() => {
    let any = false
    for (let i = 0; i < spots.length; i++) if ((moving[i] = act(spots[i][0], spots[i][2], 12)) >= 0) any = true
    if (!on && !any) return
    on = any
    spots.forEach(([x, y, z], i) => {
      const a = moving[i],
        d = a < 0 ? 0 : Math.min(1, a * 2) * (1 - a / 12)
      caps.setMatrixAt(i, M.compose(V(x, y, z), Q.setFromEuler(E.set(0, 0, Math.sin(a * 5) * 0.55 * d)), ONE))
      const hop = Math.abs(Math.sin(a * 3.2 + i)) * 1.5 * d
      kites.setMatrixAt(
        i,
        M.compose(
          V(x + 0.45 + 0.12 * Math.sin(i), y + 1.25 + hop, z),
          Q.setFromEuler(E.set(0, 0.3 * Math.sin(i * 2.1), -0.3 + Math.sin(a * 6.4 + i) * 0.5 * d)),
          ONE,
        ),
      )
    })
    caps.instanceMatrix.needsUpdate = kites.instanceMatrix.needsUpdate = true
  })
}
