// Display Lab builder API. Plain data, no three.js. A display module calls these; the result is a list of primitives.
// Units: meters. Local frame of a bay: x right, y up (0 = floor), z toward the aisle. The display FRONT faces +Z.
// Bay limits: x in [-3, 3], z in [-2.6, 1.6], y in [0, 2.7] (header signs up to 3.0). Shoppers stand at z > 1.6.
import { ITEMS } from './items.js'

const atlas = new URL('../../', import.meta.url)
export function assetUrl(file) {
  return new URL(/^(pack-study|display-lab)\//.test(file) ? file : 'research/photos/' + file, atlas)
}

export const BAY = { minX: -3, maxX: 3, minZ: -2.6, maxZ: 1.6, maxY: 3.0 }
// Keep stacked lids and angled packages on their physical supports.
export const canTurn = p => !p.mounted && p.kind === 'pack' && p.face === 'front' &&
  !p.rx && Math.abs(p.rz) < Math.PI / 180
const DEG = Math.PI / 180

export function createApi(id, items = ITEMS) {
  const prims = [], errors = [], used = new Set()
  const stack = [{ x: 0, y: 0, z: 0, ry: 0 }]
  const top = () => stack[stack.length - 1]
  // Compose the current transform (yaw only) with a local point.
  const place = (o) => {
    const t = top(), c = Math.cos(t.ry), s = Math.sin(t.ry), x = o.x || 0, z = o.z || 0
    return { ...o, x: t.x + x * c + z * s, y: t.y + (o.y || 0), z: t.z - x * s + z * c, ry: t.ry + (o.ry || 0) * DEG, rx: (o.rx || 0) * DEG, rz: (o.rz || 0) * DEG }
  }
  const check = (img, where) => {
    if (!items[img]) { errors.push(`${where}: unknown image "${img}"`); return null }
    used.add(img); return items[img]
  }
  // crop in pixels [x, y, w, h] of the source image, or omitted for the whole image. Returns {uv:[u0,v0,u1,v1], aspect: h/w}.
  const cropOf = (item, crop) => {
    const W = item.w || 1, H = item.h || 1
    const [cx, cy, cw, ch] = crop || [0, 0, W, H]
    return { uv: [cx / W, 1 - (cy + ch) / H, (cx + cw) / W, 1 - cy / H], aspect: ch / cw }
  }
  const api = {
    id, items, deg: DEG,
    /** Untextured box. y is the BOTTOM. {x,y,z,w,h,d,color:'#rrggbb',ry,rx,rz (degrees)} */
    box(o) { prims.push({ kind: 'box', color: '#9a948a', ...place(o) }); return api },
    /** A real package: box with the photo crop on its front (+Z) face. h defaults to w * crop aspect.
     *  {img, crop:[px,py,pw,ph], x,y,z,w,h,d, side:'#rrggbb' (sides/top color), face:'front'|'top', back:true (repeat art on back), ry,rx} */
    pack(o) {
      const it = check(o.img, 'pack'); if (!it) return api
      const { uv, aspect } = cropOf(it, o.crop)
      const w = o.w || 0.2, face = o.face || 'front'
      const h = o.h ?? (face === 'top' ? (o.hh ?? 0.08) : w * aspect), d = o.d ?? (face === 'top' ? w * aspect : 0.06)
      prims.push({ kind: 'pack', side: '#b8b0a2', ...place(o), w, h, d, face, uv }); return api
    },
    /** Flat image card (peg card, header, sign, silhouette). y is the BOTTOM edge. h defaults to w * crop aspect.
     *  {img, crop, x,y,z,w,h, ry, rx, bill: maxYawDegrees (0 = fixed; >0 turns toward the viewer about vertical axis, clamped)} */
    card(o) {
      const it = check(o.img, 'card'); if (!it) return api
      const { uv, aspect } = cropOf(it, o.crop)
      const w = o.w || 0.2, h = o.h ?? w * aspect
      prims.push({ kind: 'card', bill: 0, ...place(o), w, h, uv }); return api
    },
    /** Printed text sign / shelf ticket. {text, x,y,z,w,h, bg:'#fff', fg:'#222', ry, rx, bold} */
    label(o) { prims.push({ kind: 'label', bg: '#f4f0e6', fg: '#2a2724', h: 0.06, w: 0.3, ...place(o) }); return api },
    /** Soft contact shadow on the floor or a shelf top. {x,y,z,w,d,strength 0..1} */
    shadow(o) { prims.push({ kind: 'shadow', strength: 0.5, y: 0.002, ...place(o) }); return api },
    /** Nest a transform: api.at({x,y,z,ry}, () => { ... }). Yaw only (degrees). */
    at(t, fn) { const p = place(t); stack.push({ x: p.x, y: p.y, z: p.z, ry: p.ry }); try { fn() } finally { stack.pop() } return api },
    /** Seeded random for repeatable jitter. */
    rand: mulberry(parseInt(id, 10) * 9973 + 7),
    /** Crop aspect helper: h/w of an image or crop. */
    aspect(img, crop) { const it = items[img]; return it ? cropOf(it, crop).aspect : 1 },
  }
  return { api, prims, errors, used }
}

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

/** Runs one display module and returns {meta, prims, errors, used}. */
export function runDisplay(mod, id) {
  const ctx = createApi(id)
  try { mod.build(ctx.api) } catch (e) { ctx.errors.push('build threw: ' + (e.stack || e)) }
  return { meta: { id, title: mod.title || 'Display ' + id, note: mod.note || '' }, ...ctx }
}
