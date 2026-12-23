// Shelves full of products. The room fittings hand each run its frame: every face is drawn as a printed pack, and runs named
// in data/shelf-fill.json get boards, a price rail and display duplicates. The packs are batched at ctx.finish(), after every room module
// has drawn and moved to its place in the present plan. A duplicate that would poke into another module's display is left
// out: data/shelf-fill-skip.json lists them, and tools/bakes/shelf-fill-skip.mjs measures them again after a display changes. One BatchedMesh
// per level: each pack is an instance, its print is chosen by the atlas cell carried in the alpha of the instance colour.
import * as T from 'three'
import {ctx, V} from '../core/scene-context.mjs'
import DATA from '../../data/shelf-fill.json'
import atlasUrl from '../../assets/shelf-fill-atlas.webp?inline'
import {allergenRow} from './allergen-friends.mjs'
import SKIP from '../../data/shelf-fill-skip.json'
import {packGeometry, SHAPES, ROUND, STACKS, HANGS, FIGURED, FIGURE} from './pack-shapes.mjs'
import {assign} from '../core/relocation.mjs'
import {drawFixtures} from './pantry-shelves.mjs'
import {MINIS} from '../../assets/shelf-figures.bin.mjs'
import {bay, strip, card, buildLight} from './shelf-light.mjs'
import {requestRedraw} from '../core/redraw.mjs'

const P = DATA.products
// Islands whose front is already a display: stock goes on the far side only.
const FAR = new Set(['L6/I'])
// Islands whose back is a panel of its own: no boards there.
const NEAR = new Set(['G1/I'])
/** Empty facings the player restocks: {level,run,deck,x,y,z,ang,product,need,ids}. x,y,z are park metres, ang turns the front (three.js y). */
const gaps = []
/** Packs left turned or pushed back, for facing up: {level,run,deck,x,y,z,ang,product,id}. */
const untidy = []
/** Where the lines without a plan run stand: product -> {fixture,level,x,y,z,ang,w,h,d}, the front pack of one facing. */
const places = {}
const fillStats = {packs: 0, clipped: 0, byRun: {}, levels: {}}
const meshes = {},
  queue = [],
  home = new Map(),
  deptSpots = {}
// Every pack that stands on a shelf, by id and by product; a facing is one front place with what is behind and on it.
const byId = new Map(),
  byProduct = new Map(),
  facings = new Map()
/** Every pack that is drawn, display copies too: {mesh, inst, level, x, y, z}. What falls over looks its packs up here. */
const every = []
let shared, geo
const hash = s => {
  let h = 2166136261
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const roll = s => (hash(s) % 100003) / 100003
// A windowed pack shows its own character, or its real picture with nothing in front of it.
const form = (key, shape) => (FIGURED.has(shape) ? shape + '~' + (P[key].print ? 'art' : (FIGURE[key] ?? 'art')) : shape)
const pools = {}
for (const [k, p] of Object.entries(P)) if (p.shape !== 'card') (pools[p.dept] ??= []).push(k)

export const dressed = tag => (DATA.blocks[tag] ? DATA.depts[tag.split('/')[0]] : null)

/** Product shown on a face whose key is not a product id: a cast, study or trial face takes one of the room's lines. */
function productFor(f, dept) {
  const [cat, id] = [f.key.split('/')[0], f.key.slice(f.key.indexOf('/') + 1)]
  if (cat === 'stock' && P[id]) return id
  const own = (DATA.blocks[dept + '/W'] || []).map(b => b[2])
  const pool = own.length ? [...new Set(own)] : pools[dept] || pools.A4
  return pool[hash(f.key) % pool.length]
}

function add(run, key, shape, w, h, d, u, y, v, o = {}) {
  const [x, yy, z] = run.where(u, y, v)
  queue.push({level: run.l, run: run.tag, product: key, shape, w, h, d, x, y: yy, z, ang: run.ang + (o.turn || 0), own: ctx.own, ...o})
  return queue[queue.length - 1]
}

/** Draw one sellable or reserved face (same envelope as before) as printed packs. */
export function facePacks(run, f) {
  const {tag, p, fam, T: depth} = run
  const key = productFor(f, p),
    W = f.w / f.cols,
    J = f.h / f.rows,
    d = f.d ?? 0.04
  const flat = d <= 0.035
  let shape = flat ? 'card' : P[key].shape
  if (shape === 'card' && !flat) shape = 'carton'
  for (let m = 0; m < Math.max(1, f.n); m++) {
    const u = f.x - f.w / 2 + ((m % f.cols) + 0.5) * W,
      v0 = f.y + (Math.floor(m / f.cols) + 0.02) * J
    const w = W * 0.956,
      h = J * 0.96,
      dz = flat ? 0.014 : ROUND.has(shape) ? Math.min(d * 0.965, w) : d * 0.965
    const vf = flat ? 0.014 : 0.51 * d
    add(run, key, shape, w, h, dz, u, v0, vf, {
      sale: true,
      id: tag + ':f' + Math.round(f.x * 1000) + '.' + Math.round(f.y * 1000) + ':' + m,
    })
    if (fam === 'peg' || fam === 'rail')
      run.part(u, v0 + h + 0.012, (vf + dz / 2 + depth - 0.03) / 2, 0.01, 0.01, depth - 0.03 - vf - dz / 2, '#231d40')
  }
}

/** Boards, lips, price rail, tickets and the duplicate packs of one run. */
export function dress(run) {
  const {tag, p, T: depth, L, faces, fam, wall, high, part} = run
  const blocks = DATA.blocks[tag],
    C = DATA.depts[p]
  const island = tag.endsWith('/I') && depth >= 0.85
  const decks = [...new Set(blocks.map(b => b[0]))].sort((a, b) => a - b).map(v => v / 1000)
  // planks stop short of any face that stands through them
  const spans = y => {
    const cut = faces
      .filter(f => !/^(atlas|brief)\//.test(f.key) && f.y < y - 0.025 && f.y + f.h > y + 0.02)
      .map(f => [f.x - f.w / 2 - 0.01, f.x + f.w / 2 + 0.01])
      .sort((a, b) => a[0] - b[0])
    const out = []
    let x = 0.04
    for (const [a, b] of cut) {
      if (a - x > 0.06) out.push([x, a])
      x = Math.max(x, b)
    }
    if (L - 0.04 - x > 0.06) out.push([x, L - 0.04])
    return out
  }
  const vmax = island ? depth / 2 - 0.015 : depth - (wall ? 0.085 : 0.05)
  const plank = (y, a, b, mirror) => {
    const u = (a + b) / 2,
      len = b - a,
      V_ = v => (mirror ? depth - v : v)
    const dp = island ? depth / 2 - 0.01 : depth - 0.05
    part(u, y - 0.012, V_(0.004 + dp / 2), len, 0.022, dp, C.board)
    part(u, y - 0.004, V_(-0.004), len, 0.02, 0.012, C.lip)
    part(u, y - 0.033, V_(-0.001), len, 0.034, 0.008, C.rail)
    if (y > 0.3) glowStrip(a, b, y - 0.05, V_(-0.003))
  }
  const glowStrip = (a, b, y, v) =>
    strip(run.l, [run.where(a, y - 0.014, v), run.where(b, y - 0.014, v), run.where(b, y, v), run.where(a, y, v)], p)
  const panel = (a, b, y0, y1, v) => bay(run.l, [run.where(a, y0, v), run.where(b, y0, v), run.where(b, y1, v), run.where(a, y1, v)], p)
  const backed = ['wall', 'ledge', 'cubby', 'peg', 'cold'].includes(fam) || (wall && (fam === 'glass' || fam === 'rail'))
  const ticket = (u, y, mirror, h) => {
    const v = mirror ? depth + 0.008 : -0.008
    part(u, y - 0.033, v, 0.082, 0.03, 0.004, '#fffaf0')
    part(u - 0.014, y - 0.033, v + (mirror ? 0.003 : -0.003), 0.036, 0.012, 0.002, '#2a2346')
    part(u + 0.026, y - 0.033, v + (mirror ? 0.003 : -0.003), 0.014, 0.014, 0.002, ['#e3394f', '#2c9c8c', '#e8892b'][h % 3])
  }
  const far = FAR.has(tag),
    sides = far ? [true] : island && !NEAR.has(tag) ? [false, true] : [false]
  // the lagoon gondola's figures stand at the front only, so its back boards run the whole length
  decks.forEach(y => {
    for (const m of sides) for (const [a, b] of m && tag === 'S7/I' ? [[0.04, L - 0.04]] : spans(y)) plank(y, a, b, m)
  })
  // faces that do not sit on a deck get their own short shelf
  for (const f of faces) {
    if (/^(atlas|brief)\//.test(f.key) || fam === 'peg' || fam === 'rail') continue
    if (!decks.some(y => Math.abs(y - f.y) < 0.03))
      part(f.x, f.y - 0.012, depth / 2 - (island ? depth / 4 : 0), f.w + 0.03, 0.022, island ? depth / 2 - 0.02 : depth - 0.06, C.board)
    if (f.n > 0) ticket(f.x, Math.max(0.06, f.y), false, hash(f.key))
  }
  const pick = (deptSpots[p] ??= [])
  const top = y => {
    const i = decks.indexOf(y)
    return i < decks.length - 1 ? decks[i + 1] - 0.034 : Math.max(y + 0.3, high - 0.135)
  }
  // every bay gets a pale back that is brightest under the strip above it; islands get one down their spine
  decks.forEach((y, i) => {
    const last = i === decks.length - 1,
      hi = last && !backed ? Math.min(top(y), y + 0.36) : top(y)
    if (backed) for (const [a, b] of spans(y)) panel(a, b, y - 0.002, hi, depth - (fam === 'ledge' ? 0.073 : 0.043))
    else if (island)
      for (const m of sides)
        for (const [a, b] of m && tag === 'S7/I' ? [[0.04, L - 0.04]] : spans(y))
          panel(a, b, y - 0.002, hi, depth / 2 + (m ? 0.004 : -0.004))
    if (last && backed) glowStrip(0.05, L - 0.05, hi, 0.012)
  })
  if (tag === 'L5/I' && decks.includes(1.15)) parade(run, 1.15)
  blocks.forEach((bk, bi) => {
    const [dm, xm, key, n, deepest, wm, hm, dmm, face = 0] = bk
    // an island's rows may be for one side only: 1 the pick face, 2 the back
    const use = sides.filter(m => !face || m === (face === 2))
    const y = dm / 1000,
      prod = P[key],
      shape = prod.shape
    const w = wm / 1000,
      h = Math.min(hm / 1000, top(y) - y),
      room = vmax - 0.022
    let d = Math.min(dmm / 1000, room)
    if (ROUND.has(shape)) d = Math.min(d, w)
    if (shape === 'card' || shape === 'garment') d = Math.min(d, 0.05)
    const span = n * w + (n - 1) * 0.015,
      left = xm / 1000 - span / 2
    const behind = deepest > 1 && 2 * d + 0.035 <= room && shape !== 'card' && shape !== 'garment'
    const stack = STACKS.has(shape) && 2 * h + 0.008 <= top(y) - y ? 2 : 1
    const hangs = (fam === 'peg' || fam === 'rail') && HANGS.has(shape) && d < 0.12
    if (n >= 3 && use.length) pick.push({tag, bi, score: roll(tag + ':' + bi + ':spot')})
    for (let i = 0; i < n; i++) {
      const u = left + i * (w + 0.015) + w / 2
      for (const mirror of use) {
        const vf = v => (mirror ? depth - v : v),
          o = {block: bi, slot: i, mirror, deck: y, turn: mirror ? Math.PI : 0}
        for (let s = 0; s < stack; s++) {
          const id = tag + ':' + bi + ':' + i + ':' + s + (mirror ? 'm' : ''),
            r = roll(id)
          const front = {...o, stack: s, id}
          let v = 0.022 + d / 2
          if (r < 0.036 && s === stack - 1) front.gap = true
          else if (r < 0.066) {
            front.turn += (roll(id + 't') - 0.5) * 0.7
            front.messy = true
            v += 0.012
          } else if (r < 0.096 && vmax - v - d / 2 > 0.07) {
            v += 0.045
            front.messy = true
          }
          add(run, key, shape, w * (shape === 'wheel' ? 0.96 : 1), h, d, u, y + s * (h + 0.004), vf(v), front)
          if (behind && !mirror && s === 0)
            add(run, key, 'back', w * 0.93, h * 0.95, d * 0.9, u, y, vf(0.022 + d * 1.5 + 0.012), {...o, ghost: true, id: id + 'b'})
        }
        if (hangs) part(u, y + h * 0.95, vf((0.022 + d + depth - 0.04) / 2), 0.008, 0.008, Math.abs(depth - 0.062 - d), '#231d40')
      }
      if (fam === 'cubby' && i === 0) part(left - 0.012, (y + top(y)) / 2, depth / 2, 0.014, top(y) - y, depth - 0.1, C.board)
    }
    for (const m of use) ticket(xm / 1000, y, m, hash(key))
  })
}

// The figures the Pond Pals sets hold, stood out as display copies along the gondola's bare top deck, far side.
// Not stock: they are not offered by where(). A few front places are empty, one taken here and there.
function parade(run, y) {
  const {tag, T: depth} = run
  for (let i = 0; i < 15; i++)
    for (let row = 0; row < 2; row++) {
      if (!row && [2, 7, 12].includes(i)) continue
      const m = MINIS[(i >> 2) % 2],
        id = tag + ':fig:' + i + ':' + row
      add(
        run,
        ['pond-dewdrop_minnow', 'pond-drip_harpist'][(i >> 2) % 2],
        'fig_' + m.slug,
        m.w,
        m.h,
        m.d,
        0.2 + i * 0.268,
        y,
        depth - (0.03 + m.d / 2 + row * (m.d + 0.02)),
        {turn: Math.PI, id, display: true},
      )
    }
}

/** A baked figure as a pack shape: unit box, its own colours. */
function figureShape({data, q, nv, nt, w, h, d}) {
  const raw = Uint8Array.from(atob(data), c => c.charCodeAt(0)),
    P = new Int16Array(raw.buffer, 0, nv * 3),
    I = new Uint16Array(raw.buffer, nv * 6, nt * 3),
    C = raw.subarray(nv * 6 + nt * 6)
  const pos = new Float32Array(nt * 9),
    paint = new Float32Array(nt * 12),
    c = new T.Color()
  for (let t = 0; t < nt; t++) {
    c.setRGB(C[t * 3] / 255, C[t * 3 + 1] / 255, C[t * 3 + 2] / 255, T.SRGBColorSpace)
    for (let k = 0; k < 3; k++) {
      const v = I[t * 3 + k] * 3
      pos.set([(P[v] * q) / w, (P[v + 1] * q) / h, (P[v + 2] * q) / d], t * 9 + k * 3)
      paint.set([c.r, c.g, c.b, 2], t * 12 + k * 4)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('front', new T.BufferAttribute(new Float32Array(nt * 6), 2))
  g.setAttribute('paint', new T.BufferAttribute(paint, 4))
  g.computeVertexNormals()
  return g
}

// ---- batching, at ctx.finish() ----------------------------------------------------------------------------------------
function packBox(q) {
  const c = Math.abs(Math.cos(q.ang)),
    s = Math.abs(Math.sin(q.ang)),
    ex = (c * q.w + s * q.d) / 2 - 0.009,
    ez = (s * q.w + c * q.d) / 2 - 0.009
  return new T.Box3(new T.Vector3(q.x - ex, q.y + 0.006, -q.z - ez), new T.Vector3(q.x + ex, q.y + q.h - 0.008, -q.z + ez))
}

// Every opaque triangle already in the scene is an obstacle. A duplicate that one passes through is left out.
function clip(world) {
  const S = 0.6,
    cells = new Map(),
    K = (i, j, k) => i + ',' + j + ',' + k
  const each = (b, fn) => {
    for (let i = Math.floor(b.min.x / S); i <= Math.floor(b.max.x / S); i++)
      for (let j = Math.floor(b.min.y / S); j <= Math.floor(b.max.y / S); j++)
        for (let k = Math.floor(b.min.z / S); k <= Math.floor(b.max.z / S); k++) fn(K(i, j, k))
  }
  for (const q of queue)
    if (!q.sale) {
      q.box = packBox(q)
      each(q.box, k => {
        ;(cells.get(k) || cells.set(k, []).get(k)).push(q)
      })
    }
  const bb = new T.Box3(),
    tb = new T.Box3(),
    tri = new T.Triangle(),
    M = new T.Matrix4(),
    W = new T.Matrix4(),
    found = new Set()
  const near = b => {
    found.clear()
    if (b.max.x - b.min.x > 30 || b.max.z - b.min.z > 30) {
      for (const list of cells.values()) for (const q of list) if (q.box.intersectsBox(b)) found.add(q)
    } else
      each(b, k => {
        for (const q of cells.get(k) || []) if (q.box.intersectsBox(b)) found.add(q)
      })
    return found
  }
  world.updateMatrixWorld(true)
  world.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.material.transparent || o.userData.noClip) return
    for (let a = o; a; a = a.parent) if (!a.visible || /^(people|night|lid)/.test(a.name)) return
    const g = o.geometry,
      pos = g.attributes.position,
      ix = g.index,
      n = (ix ? ix.count : pos.count) / 3
    g.boundingBox || g.computeBoundingBox()
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
      if (o.isInstancedMesh) {
        o.getMatrixAt(i, M)
        W.multiplyMatrices(o.matrixWorld, M)
      } else W.copy(o.matrixWorld)
      bb.copy(g.boundingBox).applyMatrix4(W)
      if (!near(bb).size) continue
      const cand = [...found]
      for (let t = 0; t < n; t++) {
        const a = ix ? ix.getX(3 * t) : 3 * t,
          b = ix ? ix.getX(3 * t + 1) : 3 * t + 1,
          c = ix ? ix.getX(3 * t + 2) : 3 * t + 2
        tri.a.fromBufferAttribute(pos, a).applyMatrix4(W)
        tri.b.fromBufferAttribute(pos, b).applyMatrix4(W)
        tri.c.fromBufferAttribute(pos, c).applyMatrix4(W)
        tb.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
        for (const q of cand) if (!q.hit && q.box.intersectsBox(tb) && q.box.intersectsTriangle(tri)) q.hit = o.parent.name + '/' + o.name
      }
    }
  })
}
// What is in the food, in the same small figures the burger board uses. Only where the product's own
// name says so: a cookie, a cream, a milk, a mousse, toasted twists, a drizzle made with ghee. The rest carry no mark.
const CONTAINS = {
  cookies: ['gluten', 'milk', 'egg'],
  'car-ghost': ['milk', 'egg'],
  'night-petalfast-kiosk': ['milk', 'egg'],
  'car-milk-0': ['milk'],
  'car-milk-1': ['milk'],
  'car-milk-2': ['milk'],
  'car-milk-3': ['milk'],
  'night-moonmilk-night-shakes': ['milk'],
  'express-braid': ['gluten'],
  'express-sun': ['milk'],
}

/** Print the marks into the label band of each food pack's own picture, so they cost no extra draw. */
function marked(image) {
  const c = document.createElement('canvas')
  c.width = image.width
  c.height = image.height
  const g = c.getContext('2d'),
    size = image.width / DATA.grid
  g.drawImage(image, 0, 0)
  for (const [key, list] of Object.entries(CONTAINS)) {
    const p = P[key]
    if (!p) continue
    // the cell is the front squeezed square, so the marks are squeezed the same way; they sit just above the name
    const a = Math.max(0.5, Math.min(2.2, p.w / p.h)),
      lines = p.name.split(' ').length < 2 || (a > 1.25 && p.name.length < 16) ? 1 : 2
    const r = size * 0.068,
      step = 2.4 * r,
      wide = step * list.length + r * 0.4
    g.save()
    g.translate(
      (p.cell % DATA.grid) * size + size / 2,
      Math.floor(p.cell / DATA.grid) * size + size * (lines < 2 ? 0.705 : 0.615) - r * 1.15,
    )
    g.scale(Math.min(1, 1 / a), Math.min(1, a))
    g.fillStyle = '#fffaf0'
    g.beginPath()
    g.roundRect(-wide / 2, -r * 1.3, wide, r * 2.6, r * 1.2)
    g.fill()
    allergenRow(g, list, (-step * list.length) / 2 + r * 0.2, 0, r)
    g.restore()
  }
  return c
}

function material() {
  const atlas = new T.TextureLoader().load(atlasUrl, t => {
    t.image = marked(t.image)
    t.needsUpdate = true
    requestRedraw()
  })
  atlas.colorSpace = T.SRGBColorSpace
  atlas.anisotropy = 8
  const mat = new T.MeshStandardMaterial({roughness: 0.82, flatShading: true, side: T.DoubleSide})
  const n = DATA.grid,
    cell = Math.floor(4096 / n) / 4096
  mat.onBeforeCompile = s => {
    s.uniforms.fillAtlas = {value: atlas}
    s.vertexShader =
      'attribute vec4 paint;\nattribute vec2 front;\nvarying vec4 vPaint;\nvarying vec2 vPack;\n' +
      s.vertexShader.replace(
        '#include <color_vertex>',
        `#include <color_vertex>
      { float c=floor(vColor.a+.5); vec2 f=clamp(front,.012,.988); vPaint=paint;
        vPack=vec2((mod(c,${n}.)+f.x)*${cell}, 1.-(floor(c/${n}.)+1.-f.y)*${cell}); }`,
      )
    s.fragmentShader =
      'uniform sampler2D fillAtlas;\nvarying vec4 vPaint;\nvarying vec2 vPack;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `if(vPaint.a<.5) diffuseColor.rgb=vColor.rgb*vPaint.r;
      else if(vPaint.a<1.5) diffuseColor.rgb=gl_FrontFacing?texture2D(fillAtlas,vPack).rgb:vColor.rgb*.8; // plain card behind a print
      else if(vPaint.a<2.5) diffuseColor.rgb=vPaint.rgb;
      else diffuseColor.rgb=mix(vColor.rgb,vec3(1.),.5);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*(vPaint.a>.5&&vPaint.a<1.5?.48:.27);`,
        )
  }
  mat.customProgramCacheKey = () => 'park-fill'
  return mat
}
const UP = new T.Vector3(0, 1, 0),
  FLAT = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2)

function matrixOf(q, M = new T.Matrix4()) {
  const turn = new T.Quaternion().setFromAxisAngle(UP, q.ang),
    at = V(q.x, q.y, q.z)
  if (q.lie) {
    at.add(new T.Vector3(0, q.d / 2, q.h / 2).applyQuaternion(turn))
    turn.multiply(FLAT)
  }
  return M.compose(at, turn, new T.Vector3(q.w, q.h, q.d))
}

/** The light quads and cards drawn in the old plan follow their rooms too. */
function moveQuads(list) {
  const p = new T.Vector3()
  const els = list.map((o, i) => {
    const [x, y, z] = o.p.reduce((a, q) => a.map((v, k) => v + q[k] / 4), [0, 0, 0])
    return {o, l: o.level, x, y, z, sec: 0, seq: i, fixed: o.own}
  })
  for (const {o, r} of assign(els)) {
    if (!r || r.still) continue
    if (r.drop) {
      o.gone = true
      continue
    }
    o.p = o.p.map(([x, y, z]) => {
      p.set(x, y, -z).applyMatrix4(r.m)
      return [p.x, p.y, -p.z]
    })
    o.level = r.to
  }
}

// A shop in use: about every 12 m of shelf a guest has just been there. One pack turned, one left lying, one brought
// over from another land with a card asking for it to be taken home. Nothing goes on the floor.
function alive(live) {
  const shelves = new Map(),
    slot = q => q.run + ':' + q.block + ':' + q.slot + ':' + q.mirror,
    stacked = new Set(live.filter(q => q.stack === 1).map(slot))
  for (const q of live) {
    if (q.sale || q.ghost || q.display || q.gap || q.messy) continue
    if (q.stack === 0 && stacked.has(slot(q))) continue
    const k = q.run + ':' + q.deck + ':' + q.mirror
    ;(shelves.get(k) || shelves.set(k, []).get(k)).push(q)
  }
  let along = 0,
    next = 5,
    n = 0
  const was = ctx.plan
  ctx.plan = true
  for (const k of [...shelves.keys()].sort())
    for (const q of shelves.get(k)) {
      along += q.w + 0.015
      if (along < next) continue
      const kind = n % 3
      if (kind === 0) {
        q.turn += 1.05
        q.ang += 1.05
        q.d = Math.min(q.d, q.w)
        q.messy = true
      } else if (kind === 1) {
        if (q.h > 0.3 || q.d > 0.3 || ['jar', 'bottle', 'can', 'drum', 'tin', 'capsule', 'bucket', 'tube', 'hex'].includes(q.shape))
          continue
        q.lie = true
        q.messy = true
      } else {
        const land = q.run.split('/')[0]
        const pool = Object.entries(P).filter(
          ([k, p]) =>
            p.dept !== land &&
            ['carton', 'gamebox', 'tin', 'headerbag', 'jar'].includes(p.shape) &&
            p.w / 1000 <= q.w &&
            p.h / 1000 <= q.h &&
            p.h > 90,
        )
        // never the last but one of its own line: a picker must still find it
        if (!pool.length || live.filter(o => o.product === q.product && !o.gap && !o.ghost && !o.display).length < 3) continue
        const [key, p] = pool[hash(q.id) % pool.length]
        Object.assign(q, {
          product: key,
          shape: p.shape,
          w: p.w / 1000,
          h: p.h / 1000,
          d: Math.min(q.d, p.d / 1000),
          display: true,
          returned: true,
        })
        card(
          q.level,
          {
            x: q.x + Math.sin(q.ang) * (q.d / 2 + 0.04),
            y: q.y - 0.034,
            z: q.z - Math.cos(q.ang) * (q.d / 2 + 0.04),
            ang: q.ang,
            w: 0.19,
            h: 0.05,
          },
          [['please take me home', 0.8, '#7a1840']],
          '#fff08a',
        )
        q.ang += 0.3
      }
      ;(fillStats.spots ??= []).push([
        ['turned', 'lying', 'returned'][kind],
        q.level,
        q.run,
        +q.x.toFixed(2),
        +q.y.toFixed(2),
        +q.z.toFixed(2),
        +q.ang.toFixed(2),
      ])
      n++
      next = along + 12
    }
  ctx.plan = was
  fillStats.shelfMetres = Math.round(along)
  fillStats.visits = n
}

// The runs are drawn where the old plan had them. Every pack follows its room, as the shelf under it does.
function follow() {
  const p = new T.Vector3()
  for (const {q, r} of assign(
    queue.filter(q => !q.plan).map((q, i) => ({q, l: q.level, x: q.x, y: q.y, z: q.z, sec: 0, seq: i, fixed: q.own})),
  )) {
    if (!r || r.still) continue
    if (r.drop) {
      q.hit = 'room'
      continue
    }
    const m = r.m.elements
    p.set(q.x, q.y, -q.z).applyMatrix4(r.m)
    q.x = p.x
    q.y = p.y
    q.z = -p.z
    q.ang += Math.atan2(m[8], m[0])
    q.level = r.to
  }
}

function build() {
  follow()
  if (/[?&]fill=clip\b/.test(globalThis.location?.search || '')) {
    let world = Object.values(ctx.groups)[0]
    while (world.parent) world = world.parent
    clip(world)
    ctx.stock.hits = queue.filter(q => q.hit && q.hit !== 'room').map(q => q.id)
    ctx.stock.why = Object.fromEntries(queue.filter(q => q.hit).map(q => [q.id, q.hit]))
  } else {
    const skip = new Set(SKIP)
    for (const q of queue) if (q.id && skip.has(q.id)) q.hit = 'display'
  }
  // one or two nearly empty spots per department
  const empty = new Map()
  for (const [p, list] of Object.entries(deptSpots)) {
    list.sort((a, b) => a.score - b.score)
    for (const s of list.slice(0, list.length > 6 ? 2 : 1)) empty.set(s.tag + ':' + s.bi, roll(s.tag + ':keep' + s.bi))
  }
  for (const q of queue) {
    if (q.sale || q.mirror) continue
    const k = q.run + ':' + q.block
    if (!empty.has(k)) continue
    const n = DATA.blocks[q.run][q.block][3],
      keep = Math.floor(empty.get(k) * n)
    if (q.slot !== keep) {
      if (q.ghost) q.hit = 'empty'
      else {
        q.gap = true
        q.sparse = true
      }
    }
  }
  const live = queue.filter(q => !q.hit)
  alive(live)
  for (const q of queue)
    if (q.hit && q.hit !== 'empty' && !q.ghost) {
      fillStats.clipped++
      const r = (fillStats.byRun[q.run] ??= {})
      r[q.hit] = (r[q.hit] || 0) + 1
    }
  shared = material()
  geo = Object.fromEntries([
    ...[
      ...new Set([
        ...SHAPES.filter(s => !FIGURED.has(s)),
        'brick',
        ...Object.keys(P).map(k => form(k, P[k].shape)),
        ...queue.filter(q => FIGURED.has(q.shape)).map(q => form(q.product, q.shape)),
      ]),
    ].map(s => [s, packGeometry(s)]),
    ...MINIS.map(m => ['fig_' + m.slug, figureShape(m)]),
  ])
  for (const l of [...new Set(live.map(q => q.level))])
    meshes[l] = batch(
      live.filter(q => q.level === l),
      l,
    )
  fillStats.light = buildLight(moveQuads)
  queue.length = 0
}
// Packs farther than 16 m from the eye are drawn as plain printed boxes; they change back when it comes near.
const FARTHER = 16

function thin(mesh, list, brick) {
  const eye = new T.Vector3(),
    last = new T.Vector3(1e9, 0, 0),
    base = mesh.onBeforeRender
  mesh.userData.drawn = {triangles: 0, full: 0}
  mesh.onBeforeRender = function (renderer, scene, camera, ...rest) {
    if (camera.isPerspectiveCamera && camera.position.y < 500) {
      mesh.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
      if (eye.distanceToSquared(last) > 1) {
        last.copy(eye)
        const d = mesh.userData.drawn
        d.triangles = d.full = 0
        for (const o of list) {
          const near = eye.distanceToSquared(o.at) < FARTHER * FARTHER
          if (near !== o.near) {
            o.near = near
            mesh.setGeometryIdAt(o.id, near ? o.geo : brick)
          }
          if (mesh.getVisibleAt(o.id)) {
            d.triangles += near ? o.tris : 12
            d.full += near ? 1 : 0
          }
        }
      }
    }
    return base.call(this, renderer, scene, camera, ...rest)
  }
}

function record(q, mesh, inst, where, gap) {
  let id = q.id || q.run + ':' + q.product + ':' + inst
  while (byId.has(id)) id += "'"
  const f = q.facing || (q.block === undefined ? id : q.run + ':' + q.block + ':' + q.slot + (q.mirror ? 'm' : ''))
  const r = {id, product: q.product, mesh, inst, where, gap, row: q.ghost ? 1 : q.row || 0, stack: q.stack || 0, facing: f}
  byId.set(id, r)
  ;(byProduct.get(q.product) || byProduct.set(q.product, []).get(q.product)).push(r)
  ;(facings.get(f) || facings.set(f, []).get(f)).push(r)
}
const bare = product => product.replace(/^stock\//, '')

/** The visible packs of a product, front row first and the top of a stack before what carries it. With near {level,x,z},
 *  each row is sorted by distance from there. Accepts 'stock/<id>' or '<id>'. */
function where(product, near) {
  const d = r => (near ? (r.where.level === String(near.level) ? 0 : 1000) + Math.hypot(r.where.x - near.x, r.where.z - near.z) : 0)
  return (byProduct.get(bare(product)) || [])
    .filter(r => r.mesh.getVisibleAt(r.inst))
    .sort((a, b) => a.row - b.row || d(a) - d(b) || b.stack - a.stack)
    .map(({id, where: {level, run, deck, x, y, z, ang}}) => ({level, run, deck: deck ?? y, x, y, z, ang, id}))
}

/** Take one pack off the shelf. A facing with nothing left joins `gaps`. False if it is not there. */
function take(id) {
  const r = byId.get(id)
  if (!r || !r.mesh.getVisibleAt(r.inst)) return false
  r.mesh.setVisibleAt(r.inst, false)
  const all = facings.get(r.facing)
  if (all.some(o => o.mesh.getVisibleAt(o.inst))) return true
  const out = all.filter(o => !o.gap?.ids.includes(o.inst)),
    front = all.find(o => !o.row && !o.stack) || r
  if (out.length) {
    const gap = Object.defineProperty({...front.where, need: out.length, ids: out.map(o => o.inst), taken: true}, 'mesh', {value: r.mesh})
    for (const o of out) o.gap = gap
    gaps.push(gap)
  }
  return true
}

/** Set a taken pack back in its place. */
function put(id) {
  const r = byId.get(id)
  if (!r || r.mesh.getVisibleAt(r.inst)) return false
  r.mesh.setVisibleAt(r.inst, true)
  const gap = r.gap,
    i = gap ? gap.ids.indexOf(r.inst) : -1
  if (i >= 0) {
    gap.ids.splice(i, 1)
    gap.need = gap.ids.length
    if (!gap.need && gap.taken) gaps.splice(gaps.indexOf(gap), 1)
  }
  return true
}

/** One pack of a product as its own small mesh, for a hand or a tote: origin at the middle of its base, front +z. */
function hold(product) {
  const key = bare(product),
    p = P[key]
  if (!p || !shared) return null
  const list = byProduct.get(key) || [],
    depth = r => {
      const m = new T.Matrix4()
      r.mesh.getMatrixAt(r.inst, m)
      return m.elements.slice(8, 11).reduce((a, v) => a + v * v, 0)
    }
  const r = list.find(r => depth(r) > 0.0016) || list[0],
    M = new T.Matrix4()
  let size
  if (r) {
    const s = new T.Vector3()
    r.mesh.getMatrixAt(r.inst, M).decompose(new T.Vector3(), new T.Quaternion(), s)
    size = s
  } else size = new T.Vector3(p.w / 1000, p.h / 1000, p.d / 1000)
  const geo = packGeometry(form(key, p.shape)),
    mesh = new T.BatchedMesh(1, geo.attributes.position.count, 0, shared),
    i = mesh.addInstance(mesh.addGeometry(geo))
  geo.dispose()
  mesh.setMatrixAt(i, M.makeScale(size.x, size.y, size.z))
  const col = new T.Color(p.col[0])
  mesh.setColorAt(i, new T.Vector4(col.r, col.g, col.b, p.cell))
  mesh.name = 'held pack'
  mesh.sortObjects = mesh.frustumCulled = mesh.perObjectFrustumCulled = false
  mesh.userData.noClip = true
  mesh.userData.product = key
  mesh.userData.size = [size.x, size.y, size.z]
  return mesh
}

/** One BatchedMesh for a list of queued packs on one level. */
function batch(list, l) {
  const verts = Object.values(geo).reduce((a, g) => a + g.attributes.position.count, 0)
  const col = new T.Color(),
    c4 = new T.Vector4(),
    spot = new Map()
  const mesh = new T.BatchedMesh(list.length, verts, 0, shared),
    ids = {}
  for (const s in geo) ids[s] = mesh.addGeometry(geo[s])
  mesh.name = 'packs'
  mesh.sortObjects = mesh.frustumCulled = mesh.perObjectFrustumCulled = false
  mesh.userData.settled = true
  mesh.userData.noClip = true
  let tris = 0
  const lod = []
  for (const q of list) {
    const shape = form(q.product, q.shape),
      id = mesh.addInstance(ids[shape]),
      p = P[q.product]
    mesh.setMatrixAt(id, matrixOf(q))
    lod.push({id, geo: ids[shape], tris: geo[shape].attributes.position.count / 3, near: true, at: V(q.x, q.y + q.h / 2, q.z)})
    col.set(p.col[0])
    mesh.setColorAt(id, c4.set(col.r, col.g, col.b, p.cell))
    const where = {
      level: l,
      run: q.run,
      deck: q.deck,
      x: +q.x.toFixed(3),
      y: +q.y.toFixed(3),
      z: +q.z.toFixed(3),
      ang: +q.ang.toFixed(3),
      product: q.product,
    }
    let gap = null
    if (q.gap) {
      mesh.setVisibleAt(id, false)
      const k = q.run + ':' + q.block + (q.mirror ? 'm' : '')
      gap = spot.get(k)
      if (!gap) {
        gap = Object.defineProperty({...where, need: 0, ids: []}, 'mesh', {value: mesh})
        spot.set(k, gap)
        gaps.push(gap)
      }
      gap.need++
      gap.ids.push(id)
    } else {
      tris += geo[shape].attributes.position.count / 3
      fillStats.packs++
    }
    every.push({mesh, inst: id, level: l, x: q.x, y: q.y, z: q.z})
    if (!q.display) record(q, mesh, id, where, gap)
    if (q.messy) {
      untidy.push({...where, id})
      home.set(l + ':' + id, {...q, lie: false, ang: q.ang - (q.turn - (q.mirror ? Math.PI : 0))})
    }
  }
  thin(mesh, lod, ids.brick)
  ctx.group('fit' + l).add(mesh)
  const n = (fillStats.levels[l] ??= {instances: 0, triangles: 0})
  n.instances += list.length
  n.triangles += tris
  return mesh
}
let packs = 0

/** Real cartons on somebody else's shelf. Each item {level,x,y,z,ang,w,h,d,product} in present-plan park metres:
 *  x,z the middle of the pack's base, y its absolute height, ang the three.js turn of its front (0 faces south, PI/2 east),
 *  w,h,d metres (left out: the product's own size). Optional: run, id, facing (packs that stand one behind another), row.
 *  Returns the ids, null where the product is unknown. They work with where(), take() and put() like any other. */
export function shelfPacks(list) {
  const made = list.map(o => {
    const key = bare(o.product),
      p = P[key]
    if (!p) return null
    const q = {
      level: String(o.level),
      run: o.run || 'shelf',
      product: key,
      shape: p.shape,
      w: o.w ?? p.w / 1000,
      h: o.h ?? p.h / 1000,
      d: o.d ?? p.d / 1000,
      x: o.x,
      y: o.y,
      z: o.z,
      ang: o.ang || 0,
      id: o.id || 'shelf:' + packs++,
      facing: o.facing,
      row: o.row || 0,
      plan: o.plan ?? true,
      sale: true,
      display: o.display,
    }
    return q
  })
  const good = made.filter(Boolean)
  if (!shared) queue.push(...good)
  else
    for (const l of [...new Set(good.map(q => q.level))])
      batch(
        good.filter(q => q.level === l),
        l,
      )
  return made.map(q => (q ? q.id : null))
}

/** Put n packs back into a gap (default: all it needs). Returns how many are still missing. */
function restock(gap, n = gap.need) {
  for (const id of gap.ids.splice(0, n)) gap.mesh.setVisibleAt(id, true)
  gap.need = gap.ids.length
  return gap.need
}

/** Turn an untidy pack back square. */
function faceUp(item) {
  const q = home.get(item.level + ':' + item.id)
  if (q) {
    meshes[item.level].setMatrixAt(item.id, matrixOf(q))
    home.delete(item.level + ':' + item.id)
    untidy.splice(untidy.indexOf(item), 1)
  }
}

/** Called at the end of fit(): batch the packs once every other module has drawn. */
export function stockShelves() {
  drawFixtures(ctx, shelfPacks, places)
  const finish = ctx.finish
  ctx.finish = () => {
    ctx.finish = finish
    finish()
    build()
  }
  ctx.stock = {gaps, untidy, restock, faceUp, where, take, put, hold, shelfPacks, places, every, stats: fillStats, meshes}
}
