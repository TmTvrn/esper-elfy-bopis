// The light that runs along a line while a wheel is on it: a short tail behind, a longer reach ahead, brighter and
// quicker as the charge builds. One ribbon, moved along; nothing is made while riding.
import * as T from 'three'
import {normals} from './ribbon.mjs'
import {lifted} from './line-paint.mjs'

const BEHIND = 10, // points of the path lit behind the wheel
  AHEAD = 30, // and ahead of it
  COUNT = BEHIND + AHEAD + 1,
  HALF = 0.34, // half width of the light, meters
  RISE = 0.11, // over the slab: just above the paint and the brass
  TIER = ['#ffe2a0', '#7ff7e2', '#ff9d4d', '#c99bff'], // by charge tier; matches the sparks of the cart
  FADE = 6 // how fast the light comes and goes, 1/s

export function createLineGlow(root, world, lines, {still = false} = {}) {
  const byId = new Map(lines.map(l => [l.id, {line: l, N: normals(l.path, l.closed)}])),
    pos = new Float32Array(COUNT * 3 * 3),
    col = new Float32Array(COUNT * 3 * 3),
    ix = []
  // three points across: dark, bright, dark, so the light has soft sides
  for (let k = 1; k < COUNT; k++)
    for (const j of [0, 1]) {
      const a = (k - 1) * 3 + j,
        b = k * 3 + j
      ix.push(a, a + 1, b, a + 1, b + 1, b)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('color', new T.BufferAttribute(col, 3).setUsage(T.DynamicDrawUsage))
  g.setIndex(ix)
  const mat = lifted(
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
        toneMapped: false,
      }),
      0.965,
    ),
    mesh = new T.Mesh(g, mat)
  mesh.name = 'ways | glow'
  mesh.frustumCulled = false
  mesh.visible = false
  mesh.renderOrder = 4
  root.add(mesh)
  const color = new T.Color(TIER[0]),
    aim = new T.Color()
  let power = 0,
    on = null,
    head = 0,
    way = 1,
    phase = 0,
    last = 0

  /** The nearest point of the path to a place, looking near where it was last. */
  function find({line}, x, z, from) {
    const P = line.path,
      n = P.length,
      span = from == null ? n : 24
    let best = 0,
      bd = Infinity
    for (let k = from == null ? 0 : from - span; k < (from == null ? n : from + span); k++) {
      const i = line.closed ? ((k % n) + n) % n : Math.max(0, Math.min(n - 1, k)),
        d = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2
      if (d < bd) {
        bd = d
        best = i
      }
    }
    return bd > 9 && from != null ? find({line}, x, z, null) : best
  }

  function frame(me, now) {
    const dt = Math.min(0.1, Math.max(0, now / 1000 - last))
    last = now / 1000
    const ride = me.ride,
      riding = !!(ride?.onLine && byId.has(ride.lineId))
    if (riding) {
      const q = byId.get(ride.lineId),
        P = q.line.path
      head = find(q, me.x, me.z, on === ride.lineId ? head : null)
      on = ride.lineId
      const a = P[Math.max(0, head - 1)],
        b = P[Math.min(P.length - 1, head + 1)]
      way = Math.sin(ride.way) * (b[0] - a[0]) + Math.cos(ride.way) * (b[1] - a[1]) < 0 ? -1 : 1
    }
    power += ((riding ? 1 : 0) - power) * (1 - Math.exp(-FADE * dt))
    mesh.visible = power > 0.02 && on != null
    if (!mesh.visible) return
    const q = byId.get(on),
      {path: P, closed, l} = q.line,
      n = P.length,
      charge = ride?.charge || 0,
      boost = ride?.boost || 0,
      strength = power * (0.34 + 0.5 * charge + 0.5 * boost)
    aim.set(TIER[Math.min(TIER.length - 1, ride?.tier || 0)])
    color.lerp(aim, 1 - Math.exp(-10 * dt))
    if (!still) phase += dt * (7 + 12 * charge + 14 * boost)
    const y = world.levels[l] + RISE
    for (let k = 0; k < COUNT; k++) {
      let i = head + way * (k - BEHIND)
      const off = !closed && (i < 0 || i >= n)
      i = closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))
      const t = k < BEHIND ? k / BEHIND : 1 - (k - BEHIND) / AHEAD,
        // beads of light that run the way you are going
        run = still ? 0.85 : 0.62 + 0.38 * Math.max(0, Math.sin((k - BEHIND) * 0.9 - phase)) ** 3 * 2,
        a = off ? 0 : strength * Math.pow(t, 1.6) * run,
        wide = HALF * (0.75 + 0.45 * charge) * (0.4 + 0.6 * t),
        [x, z] = P[i],
        [nx, nz] = q.N[i]
      for (let j = 0; j < 3; j++) {
        const o = (j - 1) * wide,
          v = (k * 3 + j) * 3,
          c = j === 1 ? a : 0
        pos[v] = x + nx * o
        pos[v + 1] = y
        pos[v + 2] = -(z + nz * o)
        col[v] = color.r * c
        col[v + 1] = color.g * c
        col[v + 2] = color.b * c
      }
    }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true
  }
  return {
    frame,
    dispose() {
      mesh.removeFromParent()
      g.dispose()
      mat.dispose()
    },
  }
}
