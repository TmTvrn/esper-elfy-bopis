// The shared kit for packaged goods: a turned local frame to draw a display in, cached canvas and image packs,
// bubble lettering and the glossy enamel batch.
import {ctx, cos, sin, V} from '../core/scene-context.mjs'
import * as T from 'three'
import {requestRedraw} from '../core/redraw.mjs'
import {tau} from '../core/math.mjs'
import {colorTexture} from '../core/textures.mjs'

export const PI = Math.PI,
  INK = '#231d40',
  IVORY = '#fff2cd',
  PLUM = '#9b4964',
  TEAL = '#36ae97',
  ORANGE = '#ff964d'
export const Y1 = ctx.D.levels['1'] + 0.08

// A frame places geometry authored around a local origin (front faces -x, back +x, lz across) at plan (nx, nz) turned
// phi radians anticlockwise seen from above: phi 0 faces west, PI/2 south, PI east, -PI/2 north.
export function frame(nx, nz, phi) {
  const c = cos(phi),
    s = sin(phi),
    qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), phi)
  const P = (lx, lz) => [nx + lx * c - lz * s, nz + lx * s + lz * c]
  const put = (kind, x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0, lit = false) => {
    const [X, Z] = P(x, z)
    const ql = rx?.isQuaternion ? rx : new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    ctx.put(kind, X, y, Z, w, h, d, col, qY.clone().multiply(ql), 0, 0, lit)
  }
  const box = (x, y, z, w, h, d, col, rx, ry, rz, lit) => put('box', x, y, z, w, h, d, col, rx, ry, rz, lit)
  const beam = (a, b, r, col, lit = false) => {
    const [x1, z1] = P(a[0], a[2]),
      [x2, z2] = P(b[0], b[2])
    ctx.beam([x1, a[1], z1], [x2, b[1], z2], r, col, lit)
  }
  const sign = (str, x, y, z, w, h, col, angle, fg) => {
    const [X, Z] = P(x, z)
    ctx.sign(str, X, y, Z, w, h, col, angle + phi, fg)
  }
  const col = (x, y, z, r, h, c, lit = false) => put('post', x, y + h / 2, z, r, h, r, c, 0, 0, 0, lit) // y is the bottom
  const discX = (x, y, z, r, t, c, lit = false) => put('post', x, y, z, r, t, r, c, 0, 0, PI / 2, lit) // disc facing the front
  const ball = (x, y, z, rx, ry, rz, c, lit = false, kind = 'round') => put(kind, x, y, z, rx, ry, rz, c, 0, 0, 0, lit)
  const mesh = (o, x, y, z) => {
    const [X, Z] = P(x, z)
    o.position.copy(V(X, y, Z))
    o.rotation.y += phi
    ctx.groups.details1.add(o)
  }
  // A flat canvas plate for logos that need more than one colour (sign() draws a single-colour word).
  const plate = (key, cw, ch, draw, x, y, z, w, h, angle = W) => {
    const [X, Z] = P(x, z),
      o = new T.Mesh(new T.PlaneGeometry(w, h), canvasMat(key, cw, ch, draw))
    o.position.copy(V(X, y, Z))
    o.rotation.y = angle + phi
    ctx.groups.details1.add(o)
  }
  // A flat image face (transparent PNG, ?inline data URI, natural aspect) on a pack, facing the authored front like plate().
  const face = (url, x, y, z, w, h) => {
    const [X, Z] = P(x, z),
      o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: colorTexture(url), transparent: true, alphaTest: 0.02}))
    o.position.copy(V(X, y, Z))
    o.rotation.y = W + phi
    ctx.groups.details1.add(o)
  }
  // a smooth tube through local points [x, y, z]
  const tubeP = (pts, r, c, lit = false, smooth = true) =>
    ctx.tube(
      pts.map(([x, y, z]) => {
        const [X, Z] = P(x, z)
        return [X, y, Z]
      }),
      r,
      c,
      lit,
      smooth,
    )
  // an Archimedean spiral of local points around (cx, cy, cz): flat on a top face ('up') or standing on the front ('front')
  const spiral = (cx, cy, cz, rMax, turns, plane, rMin = 0.006) =>
    Array.from({length: Math.ceil(turns * 9) + 1}, (_, i, n) => {
      const t = i / Math.ceil(turns * 9),
        th = t * turns * tau,
        r = rMin + (rMax - rMin) * t
      return plane === 'up' ? [cx + cos(th) * r, cy, cz + sin(th) * r] : [cx, cy + sin(th) * r, cz + cos(th) * r]
    })
  return {put, box, beam, sign, col, discX, ball, mesh, plate, face, tubeP, spiral, P}
}
export const W = -PI / 2
// Image faces load asynchronously, so ask the viewer for another frame when one arrives.
// ---- canvas plates: logos with a different colour per letter, cached like sign() does ---------------------------------
const mats = new Map()

export function canvasMat(key, cw, ch, draw) {
  if (!mats.has(key)) {
    const cv = document.createElement('canvas')
    cv.width = cw
    cv.height = ch
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    mats.set(key, new T.MeshBasicMaterial({map: t}))
    draw(cv.getContext('2d'), cw, ch, t)
  }
  return mats.get(key)
}

// Decode each supplied pack face straight into its shared shelf atlas.
export function packPrint(a, map, url, x, y, w, h) {
  const image = new Image()
  image.onload = () => {
    a.drawImage(image, x, y, w, h)
    map.needsUpdate = true
    requestRedraw()
  }
  image.src = url
}

// Bubble lettering: each letter its own colour, a soft glow and a pale rim so it reads as gel. Fits the canvas width.
export function bubble(a, str, cols, cw, ch, glow = 16, font = '"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif') {
  let px = ch * 0.82
  a.font = `900 ${px}px ${font}`
  const wd = [...str].map(c => a.measureText(c).width),
    tot = wd.reduce((u, v) => u + v, 0)
  if (tot > cw * 0.92) {
    px *= (cw * 0.92) / tot
    a.font = `900 ${px}px ${font}`
    for (let i = 0; i < wd.length; i++) wd[i] = a.measureText(str[i]).width
  }
  let x = (cw - wd.reduce((u, v) => u + v, 0)) / 2
  a.textBaseline = 'middle'
  a.textAlign = 'left'
  a.lineJoin = 'round'
  ;[...str].forEach((c, i) => {
    a.shadowColor = cols[i % cols.length]
    a.shadowBlur = glow
    a.fillStyle = cols[i % cols.length]
    a.strokeStyle = 'rgba(255,255,255,.7)'
    a.lineWidth = px * 0.045
    a.strokeText(c, x, ch * 0.54)
    a.fillText(c, x, ch * 0.54)
    a.shadowBlur = 0
    a.fillStyle = 'rgba(255,255,255,.32)'
    a.fillText(c, x - px * 0.012, ch * 0.54 - px * 0.028)
    x += wd[i]
  })
  a.shadowBlur = 0
}
// Pantry Row enamel work. Local u runs west along the displays, d projects towards the cart lane.
// The glass colours include the lit edges and reflected teal / warm highlights, so even the tiny
// stock can share one opaque batch without sorting nested transparent shells or adding lights.
const enamel = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})

export function enamelShop(X, B, Z, rot = 0) {
  const pos = [],
    rgb = [],
    indices = [],
    pigments = new Map()
  function vertex([u, y, d], paint, strength = 1) {
    if (!pigments.has(paint)) pigments.set(paint, new T.Color(paint))
    const c = pigments.get(paint)
    rgb.push(c.r * strength, c.g * strength, c.b * strength)
    pos.push(-u, y, -d)
    return pos.length / 3 - 1
  }
  function join(a, b) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      if (a[i] !== a[j]) indices.push(a[i], a[j], b[i])
      if (b[i] !== b[j]) indices.push(b[i], a[j], b[j])
    }
  }
  // Sections of a turned piece: [height, radius, rim colour, optional offset along u].
  function lathe(u, y, d, sections, n = 10, depth = 1, sheen = 0) {
    let prev
    for (const [h, r, c, shift = 0] of sections) {
      const row =
        r === 0
          ? Array(n).fill(vertex([u + shift, y + h, d], c))
          : Array.from({length: n}, (_, i) => {
              const a = (tau * i) / n
              const v = vertex([u + shift + r * sin(a), y + h, d + r * depth * cos(a)], c, 0.77 + 0.23 * cos(a + 0.95))
              if (sheen && (i === n - 1 || i === 2)) for (let k = v * 3; k < v * 3 + 3; k++) rgb[k] += sheen * (i === 2 ? 0.32 : 1)
              return v
            })
      if (prev) join(prev, row)
      prev = row
    }
  }
  // Swept polygonal ribbon or hose. Cross sections follow the spine in u/y and may taper to points.
  function hose(path, col, n = 7, depth = 1) {
    let prev
    for (let j = 0; j < path.length; j++) {
      const [u, y, d, r, c = col] = path[j],
        a = path[Math.max(j - 1, 0)],
        b = path[Math.min(j + 1, path.length - 1)]
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0])
      const row =
        r === 0
          ? Array(n).fill(vertex([u, y, d], c))
          : Array.from({length: n}, (_, i) => {
              const t = (tau * i) / n,
                q = r * sin(t),
                k = 0.35 + 0.65 * Math.max(0, cos(t - 0.85))
              const v = vertex([u - q * sin(ang), y + q * cos(ang), d + depth * r * cos(t)], c, k)
              if (i === 1 || i === n - 1) {
                const l = i === 1 ? 0.24 : 0.06
                rgb[3 * v] += l * 0.7
                rgb[3 * v + 1] += l
                rgb[3 * v + 2] += l
              }
              return v
            })
      if (prev) join(prev, row)
      prev = row
    }
  }
  function gem(u, y, d, rx, ry, rd, c, rim = c, n = 10) {
    let prev
    for (const [r, h, color] of [[0, -1, rim], [1, 0, rim], [0.8, 0.65, c], [0, 1, c]]) {
      const row =
        r === 0
          ? Array(n).fill(vertex([u, y, d + h * rd], color))
          : Array.from({length: n}, (_, i) => {
              const t = (tau * i) / n
              return vertex([u + r * rx * sin(t), y + r * ry * cos(t), d + h * rd], color, 0.72 + 0.27 * cos(t + 0.65))
            })
      if (prev) join(prev, row)
      prev = row
    }
  }
  function star(u, y, d, r, c, points = 5, inner = 0.35, ratio = 1) {
    const center = vertex([u, y, d + 0.002], c)
    const row = Array.from({length: points * 2}, (_, i) => {
      const a = (i * PI) / points,
        b = i % 2 ? r * inner : r
      return vertex([u + b * sin(a), y + b * cos(a) * ratio, d], c)
    })
    join(row, Array(row.length).fill(center))
  }
  function finish(name) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    g.setIndex(indices)
    const o = new T.Mesh(g, enamel)
    o.position.copy(V(X, B, Z))
    if (rot) o.rotation.y = rot
    o.name = name
    ctx.groups.details1.add(o)
  }
  return {lathe, hose, gem, star, finish}
}
export const BRASS = '#ffb335',
  COPPER = '#ad4933',
  ICE = '#e9fffc'
