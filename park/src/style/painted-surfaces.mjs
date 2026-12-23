// Painted surfaces: tiles, cloth, inlay and planks from Local Astra's twenty originals (art-source/environment/nb3/worlds and
// crew). Each file in assets/paintings/ is one original at 512 pixels, named after its scene. A painting is fitted to the one thing
// it was made for, in real size, and takes the same light, shadow and evening as the model kit.
//
//   skin('04-09',{name:'Crew kitchen · citrus tiles',level:'0',x,y,z,ang},s=>{ ... })     one mesh, one draw
//
// Inside, the frame is the kit's: x right, y up, z to the back, front = minus z. `size` is how many metres one painting covers.
//   s.panel(w,h,x,y,z,{size,ry,rx,u0,v0,shade})      a flat piece, middle at (x,y,z), facing the front
//   s.floor(w,d,x,y,z,{size,ry,u0,v0,shade})         the same lying down, facing up; w along x, d along z
//   s.disc(r,x,y,z,{size,up,n,hole,shade})           a round piece, lying down when up is true, else facing the front
//   s.sheet((u,v)=>[x,y,z],{nu,nv,U,V,u0,v0,shade})  anything curved. u runs right and v up when you look at its front;
//                                                    U and V say how many paintings fit across and up
//   s.at(x,y,z,ry,()=>{ ... })                       a turned frame inside the frame
// shade is a number or (u,v)=>number: below 1 darkens a corner or fold, above 1 (up to about 2) is the light of a lamp close by.
// Lay a painting 8 mm or more in front of what it covers, and give every free edge a frame, a hem or a strip from the kit, so
// the cut never shows.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import {sin, cos, tau} from '../core/prop-kit.mjs'
import {requestRedraw} from '../core/redraw.mjs'
const ART = import.meta.glob('../../assets/paintings/*.webp', {eager: true, query: '?inline', import: 'default'})
// how each surface takes the light: [roughness, metalness, brightness]
const FEEL = {
  friends: [0.5, 0, 1],
  '02-03': [0.95, 0, 1],
  '02-05': [0.95, 0, 1],
  '02-08': [0.42, 0.35, 1.15],
  '03-01': [0.5, 0.04, 1.1],
  '03-02': [0.62, 0.02, 1],
  '03-03': [0.8, 0.05, 1.2],
  '03-06': [0.85, 0.12, 1.25],
  '04-05': [0.4, 0.02, 1],
  '04-06': [0.28, 0.02, 1.05],
  '04-08': [0.8, 0.02, 1.2],
  '04-09': [0.3, 0.02, 1.1],
  '06-01': [0.95, 0, 1.05],
  '06-02': [0.9, 0.03, 1.15],
  '06-03': [0.5, 0.2, 1.2],
  '06-05': [0.35, 0.04, 1.1],
  '06-08': [0.4, 0.35, 1.2],
  '07-09': [0.35, 0.05, 1.15],
}
/** The picture itself, loaded, for the page to draw from. */
const shown = {}
export const picture = id =>
  (shown[id] ??= new Promise((ok, no) => {
    const i = new Image()
    i.onload = () => ok(i)
    i.onerror = no
    i.src = ART[`../../assets/paintings/${id}.webp`]
  }))
const paints = new Map()

function paint(id) {
  if (paints.has(id)) return paints.get(id)
  const url = ART[`../../assets/paintings/${id}.webp`]
  if (!url) throw Error('painted-surfaces.mjs: no painting ' + id)
  const [rough, metal] = FEEL[id] ?? [0.7, 0.02],
    map = new T.TextureLoader().load(url, requestRedraw)
  Object.assign(map, {colorSpace: T.SRGBColorSpace, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 4})
  const m = new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    roughness: rough,
    metalness: metal,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  paints.set(id, m)
  return m
}

export function skin(id, {name = id, level = '0', x = 0, y = 0, z = 0, ang = 0, both = false, group = 'props' + level}, build) {
  const pos = [],
    uv = [],
    rgb = [],
    idx = [],
    bright = FEEL[id]?.[2] ?? 1,
    stack = [{x, y, z, a: ang}]
  const put = p => {
    const f = stack.at(-1),
      c = cos(f.a),
      s = sin(f.a)
    const q = V(f.x + p[0] * c - p[2] * s, f.y + p[1], f.z + p[0] * s + p[2] * c)
    pos.push(q.x, q.y, q.z)
  }
  const S = {
    at(px, py, pz, ry, fn) {
      const f = stack.at(-1),
        c = cos(f.a),
        s = sin(f.a)
      stack.push({x: f.x + px * c - pz * s, y: f.y + py, z: f.z + px * s + pz * c, a: f.a + ry})
      fn(S)
      stack.pop()
      return S
    },
    sheet(P, {nu = 1, nv = 1, U = 1, V: W = 1, u0 = 0, v0 = 0, shade = 1} = {}) {
      const n = pos.length / 3
      for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++) {
          const u = i / nu,
            v = j / nv,
            g = (typeof shade === 'function' ? shade(u, v) : shade) * bright
          put(P(u, v))
          uv.push(u0 + u * U, v0 + v * W)
          rgb.push(g, g, g)
        }
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const a = n + j * (nu + 1) + i,
            b = a + 1,
            c = a + nu + 2,
            d = a + nu + 1
          idx.push(a, b, c, a, c, d)
        }
      return S
    },
    panel(w, h, px, py, pz, {size = 1, ry = 0, rx = 0, U = w / size, V: W = h / size, ...o} = {}) {
      const c = cos(rx),
        s = sin(rx)
      return S.at(px, py, pz, ry, () => S.sheet((u, v) => [(u - 0.5) * w, (v - 0.5) * h * c, (v - 0.5) * h * s], {U, V: W, ...o}))
    },
    floor(w, d, px, py, pz, {size = 1, ry = 0, U = w / size, V: W = d / size, ...o} = {}) {
      return S.at(px, py, pz, ry, () => S.sheet((u, v) => [(u - 0.5) * w, 0, (v - 0.5) * d], {U, V: W, ...o}))
    },
    disc(r, px, py, pz, {size = 2 * r, up = false, n = 32, hole = 0, ry = 0, u0 = 0.5, v0 = 0.5, shade = 1} = {}) {
      // a ring of quads whose painting stays flat: the picture's middle is the disc's middle
      return S.at(px, py, pz, ry, () => {
        const k = pos.length / 3,
          g = typeof shade === 'function' ? shade : () => shade
        for (let i = 0; i <= n; i++)
          for (const q of [hole, r]) {
            const a = (i * tau) / n,
              cx = q * cos(a),
              cy = q * sin(a)
            put(up ? [cx, 0, cy] : [cx, cy, 0])
            uv.push(u0 + cx / size, v0 + cy / size)
            const b = g(q / r, i / n) * bright
            rgb.push(b, b, b)
          }
        for (let i = 0; i < n; i++) {
          const a = k + 2 * i
          idx.push(a, a + 1, a + 3, a, a + 3, a + 2)
        }
      })
    },
  }
  build(S)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  let mat = paint(id)
  if (both) {
    const k = id + '|both'
    if (!paints.has(k)) {
      const m = mat.clone()
      m.side = T.DoubleSide
      paints.set(k, m)
    }
    mat = paints.get(k)
  }
  const mesh = new T.Mesh(geo, mat)
  mesh.name = 'skin ' + id + ' · ' + name
  ctx.group(group).add(mesh)
  return mesh
}
