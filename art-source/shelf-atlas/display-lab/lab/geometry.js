// Turns recorded primitives into merged buffers: one solid buffer per bay, one textured buffer per (bay, image),
// one billboard buffer per (bay, image), labels in a shared canvas atlas, shadows in one buffer. No three.js here.
const hex = (c) => {
  let s = String(c).replace('#', '').trim()
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2]
  const parsed = /^[0-9a-fA-F]{6}$/.test(s) ? parseInt(s, 16) : NaN
  const n = Number.isNaN(parsed) ? 0x999999 : parsed
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]
}
const srgb = (v) => v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
export const lin = (c) => hex(c).map(srgb)

export class Buf {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.uv = []; this.idx = []; this.extra = {} }
  get count() { return this.pos.length / 3 }
}

// Transform a local point (box-local, pivot at box center) by rz, rx, ry, then translate.
function xf(p, t) {
  let [x, y, z] = p
  if (t.rz) { const c = Math.cos(t.rz), s = Math.sin(t.rz); [x, y] = [x * c - y * s, x * s + y * c] }
  if (t.rx) { const c = Math.cos(t.rx), s = Math.sin(t.rx); [y, z] = [y * c - z * s, y * s + z * c] }
  const c = Math.cos(t.ry), s = Math.sin(t.ry)
  return [t.x + x * c + z * s, t.y + y, t.z - x * s + z * c]
}
const FACES = { // normal, corners (u,v) -> local axis mapping
  front: { n: [0, 0, 1], c: (w, h, d) => [[-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]] },
  back: { n: [0, 0, -1], c: (w, h, d) => [[w, -h, -d], [-w, -h, -d], [-w, h, -d], [w, h, -d]] },
  right: { n: [1, 0, 0], c: (w, h, d) => [[w, -h, d], [w, -h, -d], [w, h, -d], [w, h, d]] },
  left: { n: [-1, 0, 0], c: (w, h, d) => [[-w, -h, -d], [-w, -h, d], [-w, h, d], [-w, h, -d]] },
  top: { n: [0, 1, 0], c: (w, h, d) => [[-w, h, d], [w, h, d], [w, h, -d], [-w, h, -d]] },
  bottom: { n: [0, -1, 0], c: (w, h, d) => [[-w, -h, -d], [w, -h, -d], [w, -h, d], [-w, -h, d]] },
}
// Cheap baked shading: darker near the floor (contact), slightly darker on bottoms.
const ao = (y) => 0.62 + 0.38 * Math.min(1, Math.max(0, y) / 0.55)

export function addFace(buf, t, w, h, d, face, rgb, uv) {
  const F = FACES[face], hw = w / 2, hh = h / 2, hd = d / 2, base = buf.count
  const t2 = { ...t, y: t.y + hh }
  const n = xf(F.n, { ...t2, x: 0, y: 0, z: 0 })
  const uvs = uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] : [[0, 0], [1, 0], [1, 1], [0, 1]]
  F.c(hw, hh, hd).forEach((p, i) => {
    const q = xf(p, t2); buf.pos.push(...q); buf.nor.push(...n); buf.uv.push(...uvs[i])
    const k = ao(q[1]) * (face === 'bottom' ? 0.6 : 1); buf.col.push(rgb[0] * k, rgb[1] * k, rgb[2] * k)
  })
  buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
}
export function addBox(buf, t, w, h, d, rgb, skip = []) {
  for (const f of Object.keys(FACES)) if (!skip.includes(f)) addFace(buf, t, w, h, d, f, rgb)
}
// Billboard quad: positions are card-local offsets; center/yaw go in extra attributes.
export function addBill(buf, p) {
  const base = buf.count, hw = p.w / 2, [u0, v0, u1, v1] = p.uv
  const ex = buf.extra; ex.center ??= []; ex.yaw ??= []
  const k = ao(p.y + p.h / 2)
  ;[[-hw, 0, u0, v0], [hw, 0, u1, v0], [hw, p.h, u1, v1], [-hw, p.h, u0, v1]].forEach(([x, y, u, v]) => {
    buf.pos.push(x, y, 0); buf.nor.push(0, 0, 1); buf.uv.push(u, v); buf.col.push(k, k, k)
    ex.center.push(p.x, p.y, p.z); ex.yaw.push(p.ry, p.bill * Math.PI / 180)
  })
  buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
}

// Each distant group uses the same 2048px miniature sheet. Preserve the
// original crops and all the attributes needed to swivel the billboards.
export function mergePrints(buffers, tiles) {
  const out = new Buf()
  for (const [img, buf] of buffers) {
    const [x,y,size] = tiles.get(img), pitch=size-2
    const base=out.count
    for (const name of ['pos','nor','col']) for (const value of buf[name]) out[name].push(value)
    for (const [name, values] of Object.entries(buf.extra)) {
      const target = out.extra[name] ??= []
      for (const value of values) target.push(value)
    }
    for (let i=0;i<buf.uv.length;i+=2) {
      out.uv.push((x+1+buf.uv[i]*pitch)/2048, 1-(y+1+(1-buf.uv[i+1])*pitch)/2048)
    }
    for (const index of buf.idx) out.idx.push(base+index)
  }
  return out
}
