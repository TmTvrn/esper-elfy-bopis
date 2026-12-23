// Prop kit. A model is built once from primitives with colours in its vertices, then instanced wherever the plan asks for it.
// Coordinates are park metres: x east, y up, z north. `ang` turns the front of a prop: 0 faces south, Math.PI/2 faces east,
// Math.PI faces north, -Math.PI/2 faces west. Inside a model the front looks along -z (south) and +x is to the right as seen from behind.
import * as T from 'three'
import {towardLight} from './ten-steps.mjs'
import {ctx, V} from './scene-context.mjs'
export const PI = Math.PI,
  tau = PI * 2,
  sin = Math.sin,
  cos = Math.cos,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const SOUTH = 0,
  EAST = PI / 2,
  NORTH = PI,
  WEST = -PI / 2
const models = new Map(),
  placed = new Map()
export const solid = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.58, metalness: 0.06, flatShading: true})
export const lit = new T.MeshBasicMaterial({vertexColors: true})
export const glass = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.12,
  metalness: 0.1,
  transparent: true,
  opacity: 0.34,
  depthWrite: false,
  side: T.DoubleSide,
})
const hex = new Map(),
  rgb = c => {
    if (!hex.has(c)) hex.set(c, new T.Color(c))
    return hex.get(c)
  }
export const mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
// Light and shade of a color. As bright as a mix with white or black, but turned a little toward the sun or toward the night.
const turned = new Map(),
  turn = (c, end, t) => {
    const key = `${c?.getHexString ? c.getHexString() : c} ${end} ${t}`
    if (!turned.has(key)) turned.set(key, towardLight('#' + new T.Color(c).getHexString(), mix(c, end, t), t))
    return turned.get(key)
  }
export const sunlit = (c, t) => turn(c, '#ffffff', t)
export const shaded = (c, t) => turn(c, '#000000', t)

// The builder. Every call takes an options object: c colour, or [bottom, top] for a vertical fade; glow or glass to pick the
// material; rx ry rz turn (radians, in that order about the primitive's own centre); s or [sx,sy,sz] scale.
export function builder() {
  // positions and colours go straight into typed arrays that double when full
  const sheet = () => ({P: new Float32Array(1024), C: new Float32Array(1024), n: 0})
  const parts = {solid: sheet(), glow: sheet(), glass: sheet()},
    m = new T.Matrix4(),
    q = new T.Quaternion(),
    p = new T.Vector3(),
    turn = new T.Euler(),
    at0 = new T.Vector3(),
    size = new T.Vector3()
  const room = (a, n) => {
    if (n <= a.P.length) return
    const len = Math.max(n, 2 * a.P.length)
    for (const k of ['P', 'C']) {
      const x = new Float32Array(len)
      x.set(a[k])
      a[k] = x
    }
  }
  let stack = [new T.Matrix4()]
  function add(geo, x, y, z, o = {}) {
    const s = Array.isArray(o.s) ? o.s : null,
      k = s ? 1 : o.s || 1
    // Model space is x right, y up, z back (north). WebGL looks the other way along z, so z is mirrored once, here.
    q.setFromEuler(turn.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'))
    m.compose(at0.set(x, y, -z), q, s ? size.set(...s) : size.set(k, k, k)).premultiply(stack.at(-1))
    const pos = geo.attributes.position,
      ix = geo.index?.array,
      count = ix ? ix.length : pos.count,
      out = parts[o.glow ? 'glow' : o.glass ? 'glass' : 'solid']
    room(out, out.n + 3 * count)
    const {P, C} = out,
      fade = Array.isArray(o.c),
      a = rgb(fade ? o.c[0] : o.c || '#ffffff'),
      b2 = fade ? rgb(o.c[1]) : a
    let lo = Infinity,
      hi = -Infinity
    if (fade) {
      for (let i = 0; i < count; i++) {
        const v = pos.getY(ix ? ix[i] : i)
        lo = Math.min(lo, v)
        hi = Math.max(hi, v)
      }
    }
    for (let i = 0, n = out.n; i < count; i++, n += 3) {
      const v = ix ? ix[i] : i,
        t = fade ? (pos.getY(v) - lo) / (hi - lo || 1) : 0
      p.fromBufferAttribute(pos, v).applyMatrix4(m)
      P[n] = p.x
      P[n + 1] = p.y
      P[n + 2] = p.z
      C[n] = a.r + (b2.r - a.r) * t
      C[n + 1] = a.g + (b2.g - a.g) * t
      C[n + 2] = a.b + (b2.b - a.b) * t
    }
    out.n += 3 * count
    return b
  }
  // Long, thin things are cut into six-metre lengths: a face thirty metres long and a finger wide breaks up into stray dots when it is seen edge-on.
  const lengths = (L, thin) => ((L > 8 && thin < 0.15) || (L > 12 && thin < 0.5) ? Math.ceil(L / 6) : 1)
  const bevelBox = (w, h, d, r) => {
    const s = new T.Shape(),
      x = w / 2,
      y = h / 2,
      n = lengths(w, Math.min(h, d)),
      along = (y, k) => {
        for (let i = 1; i < n; i++) s.lineTo(k * (-x + (w * i) / n), y)
      }
    s.moveTo(-x + r, -y)
    along(-y, 1)
    s.lineTo(x - r, -y)
    s.lineTo(x, -y + r)
    s.lineTo(x, y - r)
    s.lineTo(x - r, y)
    along(y, -1)
    s.lineTo(-x + r, y)
    s.lineTo(-x, y - r)
    s.lineTo(-x, -y + r)
    s.closePath()
    const g = new T.ExtrudeGeometry(s, {
      depth: Math.max(0.001, d - 2 * r),
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: 0,
      bevelSegments: 1,
      steps: lengths(d, Math.min(w, h)),
    })
    g.translate(0, 0, -(d - 2 * r) / 2)
    return g
  }
  // All twelve edges cut flat: 24 corner points, 44 triangles.
  const chamferBox = (w, h, d, r, tx, tz) => {
    const X = w / 2,
      Y = h / 2,
      Z = d / 2,
      P = []
    const at = (sx, sy, sz, f) =>
      new T.Vector3(
        sx * (X - (f === 0 ? 0 : r)) * (sy > 0 ? tx : 1),
        sy * (Y - (f === 1 ? 0 : r)),
        sz * (Z - (f === 2 ? 0 : r)) * (sy > 0 ? tz : 1),
      )
    const tri = (a, c, e) => {
      const n = new T.Vector3().subVectors(c, a).cross(new T.Vector3().subVectors(e, a)),
        mid = new T.Vector3().add(a).add(c).add(e)
      for (const v of n.dot(mid) >= 0 ? [a, c, e] : [a, e, c]) P.push(v.x, v.y, v.z)
    }
    const quad = (a, c, e, f) => {
      tri(a, c, e)
      tri(a, e, f)
    }
    for (const s of [-1, 1]) {
      quad(at(s, -1, -1, 0), at(s, 1, -1, 0), at(s, 1, 1, 0), at(s, -1, 1, 0))
      quad(at(-1, s, -1, 1), at(1, s, -1, 1), at(1, s, 1, 1), at(-1, s, 1, 1))
      quad(at(-1, -1, s, 2), at(1, -1, s, 2), at(1, 1, s, 2), at(-1, 1, s, 2))
      for (const t of [-1, 1]) {
        quad(at(s, t, -1, 0), at(s, t, 1, 0), at(s, t, 1, 1), at(s, t, -1, 1))
        quad(at(s, -1, t, 0), at(s, 1, t, 0), at(s, 1, t, 2), at(s, -1, t, 2))
        quad(at(-1, s, t, 1), at(1, s, t, 1), at(1, s, t, 2), at(-1, s, t, 2))
        for (const u of [-1, 1]) tri(at(s, t, u, 0), at(s, t, u, 1), at(s, t, u, 2))
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3))
    return g
  }
  // Straight bar with mitred joints, so every corner is exactly where its point is. k extra rings per leg for a tapering radius.
  const mitred = (P, r, n, seg, closed) => {
    P = P.filter((p, i) => !i || p.distanceTo(P[i - 1]) > 1e-5)
    if (closed && P.length > 2 && P[0].distanceTo(P.at(-1)) < 1e-5) P.pop()
    const N = P.length,
      legs = closed ? N : N - 1,
      d = [],
      k = Math.max(1, Math.round((seg || legs) / legs)),
      out = []
    for (let i = 0; i < legs; i++) d.push(P[(i + 1) % N].clone().sub(P[i]).normalize())
    const rad = t => (typeof r === 'number' ? r : r(t)),
      many = P.map((p, i) => Math.max(k, lengths(p.distanceTo(P[(i + 1) % N]), 2 * rad(0))))
    const across = v => new T.Vector3(...(Math.abs(v.y) < 0.9 ? [0, 1, 0] : [1, 0, 0])).cross(v).normalize()
    // ring of unit offsets round the leg's direction
    const ring = (v, u) => {
      const w = new T.Vector3().crossVectors(v, u)
      return Array.from({length: n + 1}, (_, j) =>
        u.clone().multiplyScalar(cos((tau * j) / n)).addScaledVector(w, sin((tau * j) / n)),
      )
    }
    // slide a ring along its leg onto the plane through p with normal m
    const onto = (o, v, p, m) =>
      o.map(q => {
        const at = p.clone().add(q)
        return q.clone().addScaledVector(v, p.clone().sub(at).dot(m) / v.dot(m))
      })
    const mitre = (a, c) => {
      const m = a.clone().add(c).normalize()
      return m.lengthSq() < 0.5 || a.dot(m) < 0.3 ? null : m
    }
    let off = ring(d[0], across(d[0]))
    if (closed) {
      const m = mitre(d[legs - 1], d[0])
      if (m) off = onto(off, d[0], new T.Vector3(), m)
    }
    for (let i = 0; i < legs; i++) {
      const a = P[i],
        c = P[(i + 1) % N],
        next = closed ? d[(i + 1) % legs] : d[i + 1],
        m = next && mitre(d[i], next)
      // unit offsets perpendicular to this leg, taken from where the last joint left them
      const flat = off.map(q => q.clone().addScaledVector(d[i], -q.dot(d[i])))
      const end = m ? onto(flat, d[i], new T.Vector3(), m) : flat
      for (let s = 0, k = many[i]; s < k; s++) {
        const t0 = (i + s / k) / legs,
          t1 = (i + (s + 1) / k) / legs,
          p0 = a.clone().lerp(c, s / k),
          p1 = a.clone().lerp(c, (s + 1) / k)
        const A = (s ? flat : off).map(q => p0.clone().addScaledVector(q, rad(t0))),
          B = (s === k - 1 ? end : flat).map(q => p1.clone().addScaledVector(q, rad(t1)))
        for (let j = 0; j < n; j++) for (const v of [A[j], A[j + 1], B[j + 1], A[j], B[j + 1], B[j]]) out.push(v.x, v.y, v.z)
      }
      // a turn too tight to mitre gets a fresh ring instead
      if (next) off = m ? end : ring(next, across(next))
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(out, 3))
    return g
  }
  const b = {
    // Box with every edge chamfered by r. top:[sx,sz] tapers the upper face.
    chamfer: (w, h, d, x, y, z, o = {}) =>
      add(chamferBox(w, h, d, Math.min(o.r ?? 0.02, w * 0.3, h * 0.3, d * 0.3), ...(o.top || [1, 1])), x, y, z, o),
    // Box by size and centre. bevel in metres takes the hard corner off anything a hand or a cart touches.
    box: (w, h, d, x, y, z, o = {}) =>
      add(
        o.bevel
          ? bevelBox(w, h, d, o.bevel)
          : new T.BoxGeometry(w, h, d, lengths(w, Math.min(h, d)), lengths(h, Math.min(w, d)), lengths(d, Math.min(w, h))),
        x,
        y,
        z,
        o,
      ),
    // Turned shape from [radius,height] pairs, foot first. n sides; arc in radians for part turns.
    lathe: (prof, x, y, z, o = {}) =>
      add(
        new T.LatheGeometry(
          prof.map(([r, h]) => new T.Vector2(Math.max(r, 1e-4), h)),
          o.n || 12,
          0,
          o.arc || tau,
        ),
        x,
        y,
        z,
        {...o},
      ),
    ball: (r, x, y, z, o = {}) =>
      add(
        o.gem
          ? new T.OctahedronGeometry(r, 0)
          : o.n
            ? new T.SphereGeometry(r, o.n, Math.max(4, o.n >> 1))
            : new T.IcosahedronGeometry(r, o.detail ?? 1),
        x,
        y,
        z,
        o,
      ),
    cyl: (r, h, x, y, z, o = {}) => add(new T.CylinderGeometry(o.r2 ?? r, r, h, o.n || 10, lengths(h, r * 2), !!o.open), x, y, z, o),
    ring: (R, r, x, y, z, o = {}) => add(new T.TorusGeometry(R, r, o.m || 6, o.n || 18, o.arc || tau), x, y, z, o),
    // Flat outline [[x,y]...] pulled depth metres front to back, centred on z.
    slab: (pts, depth, x, y, z, o = {}) => {
      const s = new T.Shape()
      pts.forEach(([a, c], i) => (i ? s.lineTo(a, c) : s.moveTo(a, c)))
      s.closePath()
      const e = o.bevel
        ? {depth, bevelEnabled: true, bevelThickness: o.bevel, bevelSize: o.bevel, bevelSegments: 1}
        : {depth, bevelEnabled: false}
      const g = new T.ExtrudeGeometry(s, e)
      g.translate(0, 0, -depth / 2)
      return add(g, x, y, z, o)
    },
    // Round bar through points [x,y,z]; r may be a number or t=>radius. smooth bends it.
    bar: (pts, r, o = {}) => {
      const P = pts.map(([x, y, z]) => new T.Vector3(x, y, -z))
      if (o.smooth === false) return add(mitred(P, r, o.n || 6, o.seg, !!o.closed), 0, 0, 0, o)
      const curve = new T.CatmullRomCurve3(P, !!o.closed),
        n = o.seg || Math.max(2, (pts.length - 1) * 4),
        R = typeof r === 'number' ? r : Math.max(r(0), r(0.5), r(1)),
        g = new T.TubeGeometry(curve, n, R, o.n || 6, !!o.closed)
      if (typeof r !== 'number') {
        const a = g.attributes.position,
          k = (o.n || 6) + 1,
          c = new T.Vector3(),
          v = new T.Vector3()
        for (let i = 0; i <= n; i++) {
          curve.getPointAt(i / n, c)
          for (let j = 0; j < k; j++) {
            v.fromBufferAttribute(a, i * k + j).sub(c).multiplyScalar(r(i / n) / R).add(c)
            a.setXYZ(i * k + j, v.x, v.y, v.z)
          }
        }
      }
      return add(g, 0, 0, 0, o)
    },
    // Everything drawn inside fn is moved, turned (ry) and scaled together.
    at: (x, y, z, ry, fn, s = 1) => {
      const M = new T.Matrix4().compose(
        new T.Vector3(x, y, -z),
        new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)),
        Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s),
      )
      stack.push(stack.at(-1).clone().multiply(M))
      fn(b)
      stack.pop()
      return b
    },
    around: (n, fn, from = 0, arc = tau) => {
      for (let i = 0; i < n; i++) {
        const a = from + (arc * i) / n
        b.at(0, 0, 0, a, () => fn(i, a))
      }
      return b
    },
    tri: (...pts) => {
      const g = new T.BufferGeometry(),
        o = Array.isArray(pts.at(-1)) ? {} : pts.pop()
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          pts.flatMap(([x, y, z]) => [x, y, -z]),
          3,
        ),
      )
      return add(g, 0, 0, 0, o)
    },
  }
  b.done = (ground = true) => {
    const out = {}
    let tris = 0
    for (const [k, a] of Object.entries(parts)) {
      if (!a.n) continue
      const P = a.P.slice(0, a.n),
        C = a.C.slice(0, a.n)
      // Cheap contact shade: anything standing on the floor darkens over its last 35 cm.
      if (k === 'solid' && ground)
        for (let i = 0; i < P.length; i += 3) {
          const f = 0.66 + 0.34 * clamp(P[i + 1] / 0.35)
          C[i] *= f
          C[i + 1] *= f
          C[i + 2] *= f
        }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.BufferAttribute(P, 3))
      g.setAttribute('color', new T.BufferAttribute(C, 3))
      g.setAttribute('normal', new T.BufferAttribute(faceNormals(P), 3))
      out[k] = g
      tris += P.length / 9
    }
    out.tris = tris
    return out
  }
  return b
}

// what computeVertexNormals gives for loose triangles, without its object for every corner
function faceNormals(P) {
  const N = new Float32Array(P.length)
  for (let i = 0; i < P.length; i += 9) {
    const bx = P[i + 3],
      by = P[i + 4],
      bz = P[i + 5],
      cx = P[i + 6] - bx,
      cy = P[i + 7] - by,
      cz = P[i + 8] - bz,
      ax = P[i] - bx,
      ay = P[i + 1] - by,
      az = P[i + 2] - bz
    let x = cy * az - cz * ay,
      y = cz * ax - cx * az,
      z = cx * ay - cy * ax
    const l = Math.sqrt(x * x + y * y + z * z) || 1
    x /= l
    y /= l
    z /= l
    for (let k = i; k < i + 9; k += 3) {
      N[k] = x
      N[k + 1] = y
      N[k + 2] = z
    }
  }
  return N
}

// A lamp you never look into: prof is the shade's outside from the rim up ([radius,height] pairs), inside it a painted lining
// that darkens towards the rim, and the light itself as a small disc at height up, facing down.
export function shade(b, x, y, z, prof, c, glow, o = {}) {
  const [R, h] = prof[0],
    top = prof.at(-1),
    up = o.up ?? h + (top[1] - h) * 0.8,
    n = o.n || 8,
    t = {n, rx: o.rx, ry: o.ry, rz: o.rz, s: o.s},
    r = o.r || R * 0.4
  b.lathe(prof, x, y, z, {...t, c})
  b.lathe([[r, up], [R * 0.96, h]], x, y, z, {...t, glow: true, c: [mix(glow, o.lining || '#4a1f1c', 0.86), mix(glow, '#a8562a', 0.55)]})
  b.lathe([[0, up], [r, up]], x, y, z, {...t, glow: true, c: glow})
}

// define('bin_tide', b=>{...}) once; place('bin_tide','0',x,y,z,ang) as often as the plan likes.
export function define(name, build, opt = {}) {
  if (models.has(name)) console.warn('Prop defined twice:', name)
  else models.set(name, {build, opt, geo: null})
}
export const defined = () => [...models.keys()]

// A second name for the same model.
export function alias(name, of) {
  if (!models.has(name)) models.set(name, models.get(of))
}

export function geometry(name) {
  const m = models.get(name)
  if (!m) throw Error('No prop ' + name)
  if (!m.geo) {
    if (m.opt.make) m.geo = m.opt.make()
    else {
      const b = builder()
      m.build(b)
      m.geo = b.done(m.opt.ground !== false)
    }
  }
  return m.geo
}

export function place(name, level, x, y, z, ang = 0, s = 1, tint = '#ffffff') {
  if (!models.has(name)) throw Error('No prop ' + name)
  const k = name + '|' + level
  if (!placed.has(k)) placed.set(k, [])
  placed.get(k).push([x, y, z, ang, s, tint])
}

// Call once, after everything is placed. One draw per model, material and level.
export function finishProps() {
  const o = new T.Object3D(),
    mats = {solid, glow: lit, glass}
  for (const [k, rows] of placed) {
    const [name, level] = k.split('|'),
      geo = geometry(name),
      group = ctx.group('props' + level)
    for (const kind of ['solid', 'glow', 'glass'])
      if (geo[kind]) {
        const im = new T.InstancedMesh(geo[kind], mats[kind], rows.length)
        im.name = name
        rows.forEach(([x, y, z, a, s, t], i) => {
          o.position.copy(V(x, y, z))
          o.rotation.set(0, a, 0)
          if (Array.isArray(s)) o.scale.set(...s)
          else o.scale.setScalar(s)
          o.updateMatrix()
          im.setMatrixAt(i, o.matrix)
          im.setColorAt(i, rgb(t))
        })
        group.add(im)
        if (kind !== 'glass') ctx.instances.push(im)
      }
  }
  placed.clear()
}
