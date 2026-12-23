// Kit of the Bolt Crew workshop: its colours, the three merged sheets everything is drawn into (opaque enamel, tinted
// glass, added light) and the small toy frame the playsets are built in. The cool underside of each face gives way to a
// hot upper edge; no light or shadow passes.
import * as T from 'three'
import {canvasMaterials} from '../../core/canvas-material.mjs'
import {thin} from '../../core/thin-mesh.mjs'
import {ctx, cos, sin} from '../../core/scene-context.mjs'

export const PI = Math.PI
export const C = {
  bl: '#1f4fb0',
  bd: '#163a86',
  yel: '#f4b81f',
  lime: '#8fd12e',
  org: '#f27b21',
  vio: '#8b4fc9',
  sil: '#c3cad2',
  sild: '#8c96a1',
  chr: '#2b2f36',
  chr2: '#3c424b',
  ivo: '#f4ead0',
  navy: '#13224d',
  navy2: '#0c1736',
  teal: '#1f7f92',
  red: '#d23a35',
  brz: '#b9824a',
  glass: '#bfe2ee',
  blk: '#17181c',
  pink: '#e83e9c',
  cyan: '#3fd0e0',
  olive: '#4c6a3f',
  wall: '#2a3340',
}
export const FLOOR = 0.08
export const TOP = 0.78
// Bake the workshop into indexed faceted enamel and a separate sheet of tinted glass.
// In each face the cool underside gives way to a hot upper edge. No light or shadow passes.
export const gold = '#ffb628',
  sun = '#fff083',
  ink = '#201733',
  mint = '#6effe5',
  steel = '#d4e1fc',
  fire = '#ff531c',
  pear = '#c6fa20',
  berry = '#de46fc',
  neonPink = '#ff3ec8'
let enamel, glass, glow

// The three sheets one build draws into: opaque enamel, tinted glass and added light.
export function openSheets() {
  enamel = batch()
  glass = batch()
  glow = batch()
}

export function closeSheets() {
  enamel.finish()
  glass.finish(0.19)
  glow.finish(0.44, true)
  enamel = glass = glow = null
}

function batch() {
  const xyz = [],
    rgb = [],
    idx = [],
    cache = new Map()
  function vertex(p, c, k = 1) {
    if (!cache.has(c)) cache.set(c, new T.Color(c))
    const t = cache.get(c),
      bounce = Math.max(0, 1 - k)
    xyz.push(...p)
    rgb.push(t.r * k * 1.04, t.g * k + 0.009 * bounce, t.b * (0.16 + 0.84 * k) + 0.035 * bounce)
    return xyz.length / 3 - 1
  }
  function face(points, colors) {
    const start = xyz.length / 3
    points.forEach((v, i) => vertex(v, colors[i] || colors[0]))
    for (let i = 2; i < points.length; i++) idx.push(start, start + i - 1, start + i)
  }
  const p = new T.Vector3(),
    n = new T.Vector3(),
    m = new T.Matrix4(),
    sc = new T.Vector3()
  function solid(g, x, y, z, w, h, d, q, col, lit) {
    const {position, normal} = g.attributes,
      base = xyz.length / 3
    m.compose(p.set(x, y, -z), q, sc.set(w, h, d))
    const half = 0.5 * (Math.abs(m.elements[1]) + Math.abs(m.elements[5]) + Math.abs(m.elements[9])) || 1
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(m)
      n.fromBufferAttribute(normal, i).applyQuaternion(q)
      const shade = 0.77 + 0.31 * n.y - 0.08 * n.x + 0.18 * n.z + 0.21 * Math.max(-1, Math.min(1, (p.y - y) / half))
      vertex(p, col, lit ? 1 : shade)
    }
    if (g.index) for (const j of g.index.array) idx.push(base + j)
    else for (let j = 0; j < position.count; j++) idx.push(base + j)
  }
  function finish(opacity = 1, additive = false) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    g.setIndex(idx)
    const o = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        transparent: opacity < 1 || additive,
        opacity,
        depthWrite: opacity === 1 && !additive,
        blending: additive ? T.AdditiveBlending : T.NormalBlending,
      }),
    )
    o.name = additive ? 'Sparks and light shafts' : opacity < 1 ? 'Hood and beam' : 'Gantry, benches and cast'
    o.material.forceSinglePass = true
    if (opacity === 1 && !additive) thin(o)
    ctx.groups.workshop0.add(o)
  }
  return {solid, face, finish}
}
const shapes = {
  box: new T.BoxGeometry(),
  post: new T.CylinderGeometry(1, 1, 1, 8),
  rod: new T.CylinderGeometry(1, 1, 1, 5),
  stone: new T.IcosahedronGeometry(1),
  round: new T.DodecahedronGeometry(1),
  seed: new T.OctahedronGeometry(1),
  dome: new T.SphereGeometry(1, 9, 4, 0, 2 * PI, 0, PI / 2),
  band: new T.TorusGeometry(1, 0.092, 4, 10),
  flute: new T.CylinderGeometry(0.66, 1, 1, 8),
  tip: new T.CylinderGeometry(0.53, 1, 1, 6),
  gem: new T.ConeGeometry(1, 1, 5),
}
const up = new T.Vector3(0, 1, 0)

// ---- a toy frame: local lx runs to the viewer's right, ly up, lz towards the viewer. th is the plan heading of lz (0 = east).
export function frame(nx, y0, nz, th = 0, scale = 1) {
  const ry = th + PI / 2,
    qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ry),
    c = cos(th),
    s = sin(th)
  const P = (lx, lz) => [nx + scale * (-lx * s + lz * c), nz + scale * (lx * c + lz * s)]
  const Q = (rx, ry2, rz) => qY.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx, ry2, rz)))
  const put = (k, lx, ly, lz, w, h, d, col, rx = 0, ry2 = 0, rz = 0, lit = false) => {
    const [X, Z] = P(lx, lz),
      q = Q(rx, ry2, rz)
    ly *= scale
    w *= scale
    h *= scale
    d *= scale
    if (k === 'glass') glass.solid(shapes.box, X, y0 + ly, Z, w, h, d, q, col, true)
    else if (k === 'glow') glow.solid(shapes.box, X, y0 + ly, Z, w, h, d, q, col, true)
    else if (k === 'glowSeed') glow.solid(shapes.seed, X, y0 + ly, Z, w, h, d, q, col, true)
    else if (k === 'glowGem') glow.solid(shapes.gem, X, y0 + ly, Z, w, h, d, q, col, true)
    else if (shapes[k]) enamel.solid(k === 'post' && w < 0.015 ? shapes.rod : shapes[k], X, y0 + ly, Z, w, h, d, q, col, lit)
    else ctx.put(k, X, y0 + ly, Z, w, h, d, col, q, 0, 0, lit)
  }
  const box = (lx, ly, lz, w, h, d, col, rx, ry2, rz, lit) => put('box', lx, ly, lz, w, h, d, col, rx, ry2, rz, lit)
  // cylinder: r radius, len length along axis (y up, z towards the viewer, x across)
  const cyl = (lx, ly, lz, r, len, axis, col, lit = false) =>
    axis === 'y'
      ? put('post', lx, ly, lz, r, len, r, col, 0, 0, 0, lit)
      : axis === 'z'
        ? put('post', lx, ly, lz, r, len, r, col, PI / 2, 0, 0, lit)
        : put('post', lx, ly, lz, r, len, r, col, 0, 0, PI / 2, lit)
  const ball = (lx, ly, lz, a, b, d, col, lit = false, kind = 'round') => put(kind, lx, ly, lz, a, b, d, col, 0, 0, 0, lit)
  const beam = (a, b, r, col, lit = false, k = 'rod') => {
    const [x1, z1] = P(a[0], a[2]),
      [x2, z2] = P(b[0], b[2]),
      v = new T.Vector3(x2 - x1, (b[1] - a[1]) * scale, z1 - z2),
      h = v.length()
    enamel.solid(
      shapes[k],
      (x1 + x2) / 2,
      y0 + (scale * (a[1] + b[1])) / 2,
      (z1 + z2) / 2,
      r * scale,
      h,
      r * scale,
      new T.Quaternion().setFromUnitVectors(up, v.normalize()),
      col,
      lit,
    )
  }
  const face = (points, colors, clear = false) =>
    (clear === 'glow' ? glow : clear ? glass : enamel).face(
      points.map(([x, y, z]) => {
        const [X, Z] = P(x, z)
        return [X, y * scale + y0, -Z]
      }),
      colors,
    )
  const shadow = (x, y, z, w, d, col = '#544762') =>
    face(
      Array.from({length: 8}, (_, i) => [x + w * cos((i * PI) / 4), y, z + d * sin((i * PI) / 4)]),
      [col],
    )
  const sign = (str, lx, ly, lz, w, h, bg, fg) => {
    const [X, Z] = P(lx, lz)
    ctx.sign(str, X, y0 + ly * scale, Z, w * scale, h * scale, bg, PI / 2 + th, fg)
  }
  const plate = (key, cw, ch, draw, lx, ly, lz, w, h, rx = 0, ry2 = 0, rz = 0) => {
    const [X, Z] = P(lx, lz),
      o = new T.Mesh(new T.PlaneGeometry(w, h), canvasMat(key, cw, ch, draw))
    o.position.set(X, y0 + ly * scale, -Z)
    o.scale.setScalar(scale)
    o.quaternion.copy(Q(rx, ry2, rz))
    ctx.groups.workshop0.add(o)
  }
  return {put, box, cyl, ball, beam, sign, plate, P, face, shadow}
}
const canvasMat = canvasMaterials()
