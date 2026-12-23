// Walls, service cores, land gates and floor edges. Every land has its own arch, post, cornice and crown.
// Call wall/core/gate/edge as often as the plan likes, then finishWalls() ONCE. Nothing shows until then.
// Each part is built once, then copied into one mesh per land, level and material (at most 3 draws per land per level).
//   wall({land,level,y,h,a:[x,z],b:[x,z],kind})       dresses the right-hand face walking a->b; at most .45 m proud
//   core({land,level,y,h,box:[x,z,w,d],kind,doors,tag,crown})   doors: {S:1.8} or ['S'] or [['S',1.8]]; crown:false under another floor
//   gate({from,to,level,y,x,z,ang,w,h,depth})          front (south at ang 0) is dressed as `to`, back as `from`
//   edge({land,level,y,path,closed})                   y is the upper floor's top; closed paths face inwards, open ones to the right
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {mix, PI, sin, cos, clamp} from '../core/prop-kit.mjs'
import {star8, gear, leaf, crystal} from './walls/ornaments.mjs'
import {part, stamp, frame, pal} from './walls/stamping.mjs'
import {post, cornice, crest, trim, spandrel, head} from './walls/mouldings.mjs'

// lit cases built so far in each land, so that neighbours differ

// ------------------------------------------------------------------ gate between two lands
// One face of the gate, front at z=0 reaching to -.3; opening w x h; total width W.
function gateFace(b, c, w, h, LW, named) {
  const hw = w / 2,
    W = w + 2 * LW,
    top = h,
    {s, pts} = head(c, hw, top, 0),
    yl = h + 0.55
  // spandrel over the legs, proud frame and lit order line
  spandrel(b, pts, W / 2, 0, yl, 0.16, -0.08, [c.body, c.frame])
  trim(b, c, pts, 0.0, -0.17, 0.075, c.metal)
  const inner = head(c, hw + 0.17, top + 0.17, 0).pts
  trim(b, c, inner, 0, -0.165, 0.035, c.bronze)
  for (const k of [-1, 1]) {
    const x = k * (hw + LW * 0.58)
    b.at(x, 0, -0.04, 0, () => post(b, c, yl - 0.05, 0.34))
    b.box(LW * 0.95, 0.3, 0.34, x - k * LW * 0.02, 0.15, -0.17, {c: c.deep, bevel: 0.05})
  }
  // entablature with the land's cornice, a blank sign board and a crown
  b.box(W + 0.06, 0.6, 0.3, 0, yl + 0.3, -0.15, {c: c.mid, bevel: 0.04})
  if (!named) {
    b.box(Math.min(w * 0.8, 3.4), 0.46, 0.08, 0, yl + 0.3, -0.34, {c: c.metal, bevel: 0.02})
    b.box(Math.min(w * 0.8, 3.4) - 0.14, 0.34, 0.04, 0, yl + 0.3, -0.39, {c: c.deep})
  }
  cornice(b, c, W + 0.2, yl + 0.98, 2.6)
  crest(b, c, 0, yl + 1.33, -0.24, 0.36)
  for (const k of [-1, 1]) crest(b, c, k * (W / 2 - 0.22), yl + 1.17, -0.22, 0.19)
}

export function gate({from, to, level = '0', y = 0, x, z, ang = 0, w = 5, h = 3.6, depth = 1.4, names}) {
  const A = pal(to),
    B = pal(from),
    LW = clamp(w * 0.16, 0.7, 1.1),
    W = w + 2 * LW,
    D = Math.max(1.2, depth),
    hw = w / 2
  const nx = sin(ang),
    nz = -cos(ang),
    put = (g, pal_, off, turn = 0) => stamp(g, pal_.k + '|' + level, x + nx * off, y, z + nz * off, ang + turn)
  let tris = 0
  // the front (towards `from`, seen while walking into `to`) and the back
  tris += put(
    part(`g|${A.k}|${w}|${h}|${!!names}`, q => gateFace(q, A, w, h, LW, !!names), true, false),
    A,
    D / 2,
  )
  tris += put(
    part(`g|${B.k}|${w}|${h}|${!!names}`, q => gateFace(q, B, w, h, LW, !!names), true, false),
    B,
    -D / 2,
    PI,
  )
  // the passage: darker than both streets, ceiling lower than the arch's crown
  const shade = k => mix(k, '#06030c', 0.62)
  tris += put(
    part(
      `gp|${A.k}|${B.k}|${w}|${h}|${D}`,
      q => {
        const soffit = h * 0.93,
          yl = h + 0.55
        for (const k of [-1, 1]) {
          q.box(LW, yl, D - 0.3, k * (hw + LW / 2), yl / 2, 0, {c: [shade(A.body), shade(A.mid)]})
          for (const [y0, col] of [[0.14, shade(A.deep)], [1.05, A.bronze], [h * 0.6, A.bronze]])
            q.box(0.06, y0 < 0.5 ? 0.28 : 0.07, D - 0.3, k * (hw - 0.03), y0, 0, {c: col})
          for (const dz of [-0.22, 0.22]) {
            q.box(0.08, h * 0.62, 0.1, k * (hw - 0.03), h * 0.31, dz * D, {c: shade(A.frame), bevel: 0.02})
            q.ball(0.055, k * (hw - 0.09), h * 0.66, dz * D, {c: mix(A.glow, '#06030c', 0.2), glow: true, detail: 0})
          }
        }
        q.box(w, yl - soffit, D - 0.3, 0, (yl + soffit) / 2, 0, {c: shade(B.body)})
        for (const dz of [-0.24, 0.24]) {
          const {pts} = head(A, hw - 0.02, soffit, 0)
          trim(q, A, pts, 0, dz * D, 0.07, shade(dz < 0 ? A.metal : dz > 0 ? B.metal : '#8a6a50'))
        }
        q.box(W + 0.04, 0.2, D - 0.2, 0, yl + 0.7, 0, {c: shade(A.mid), bevel: 0.04})
        q.box(W - 0.3, 0.14, D - 0.3, 0, yl + 0.54, 0, {c: shade(A.deep)})
      },
      false,
      false,
    ),
    A,
    0,
  )
  return tris
}

// ------------------------------------------------------------------ edge of an upper floor
// One piece of fascia W long, top at y=0, face towards -z.
function fascia(b, c, W) {
  b.box(W, 0.55, 0.05, 0, -0.275, -0.025, {c: c.body})
  b.box(W, 0.09, 0.12, 0, -0.045, -0.06, {c: c.frame, bevel: 0.02})
  b.box(W, 0.05, 0.09, 0, -0.52, -0.045, {c: c.metal})
  const n = Math.round(W / 0.4),
    p = W / n
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + p * (i + 0.5),
      y = -0.3,
      z = -0.075
    switch (c.k) {
      case 'tide':
        b.slab(
          [[0, 0.16], [0.09, 0], [0.07, -0.08], [0, -0.11], [-0.07, -0.08], [-0.09, 0]],
          0.04,
          x,
          y,
          z,
          {c: i % 2 ? c.seat : '#39b8c6'},
        )
        b.bar([[x - p / 2, y - 0.14, z], [x, y - 0.18, z], [x + p / 2, y - 0.14, z]], 0.018, {c: c.metal, n: 4})
        break
      case 'star':
        b.slab(star8(0.13, 0.055), 0.04, x, y, z, {c: i % 2 ? c.metal : c.pop})
        b.box(0.04, 0.34, 0.03, x + p / 2, y, z, {c: c.bronze})
        break
      case 'pipe':
        b.cyl(0.07, p, x, y, z - 0.02, {c: c.metal, rz: PI / 2, n: 6})
        b.cyl(0.095, 0.06, x + p / 2, y, z - 0.02, {c: c.bronze, rz: PI / 2, n: 8})
        b.ball(0.03, x, y + 0.14, -0.06, {c: c.bronze, detail: 0})
        break
      case 'dig':
        b.box(p * 0.9, 0.14, 0.06, x, y, -0.06, {c: '#a3653a', bevel: 0.015})
        b.box(0.09, 0.34, 0.09, x + p / 2, y, -0.07, {c: '#6d4226'})
        if (i % 2) crystal(b, x, y - 0.04, -0.1, 0.05, 0.2, c.light, PI)
        break
      case 'yard':
        b.slab([[-p / 2, 0.14], [0, -0.14], [p / 2, 0.14]], 0.03, x, y, z, {c: i % 2 ? '#e9d3a6' : c.seat})
        b.box(p, 0.04, 0.05, x, y + 0.15, z, {c: c.metal})
        break
      case 'market':
        b.slab(
          [[-p / 2, 0.18], [p / 2, 0.18], [p / 2, -0.02], [p * 0.3, -0.11], [0, -0.14], [-p * 0.3, -0.11], [-p / 2, -0.02]],
          0.05,
          x,
          y,
          z - 0.01,
          {c: i % 2 ? '#f6e0b0' : c.seat},
        )
        break
      case 'clock':
        gear(b, x, y, z, i % 2 ? 0.11 : 0.15, 8, 0.03, i % 2 ? c.bronze : c.metal, c.deep, 0.04)
        break
      case 'collect':
        for (const s of [-1, 1]) b.box(0.025, 0.5, 0.03, x, y + 0.02, -0.065, {c: c.metal, rz: s * 0.72})
        b.ball(0.04, x, y + 0.02, -0.09, {c: c.seat, gem: true})
        break
      case 'midway':
        b.slab([[-p / 2, 0.18], [p / 2, 0.18], [0, -0.14]], 0.04, x, y, z, {c: i % 2 ? c.seat : '#e9d3a6'})
        b.ball(0.035, x, y + 0.11, -0.11, {c: c.pop, glow: true, detail: 0})
        break
      case 'paper':
        for (const s of [-1, 1]) b.box(p / 2 + 0.02, 0.3, 0.02, x + (s * p) / 4, y, -0.08, {c: s < 0 ? '#f3e2bd' : '#c9ae84', ry: s * 0.35})
        b.box(p, 0.04, 0.04, x, y - 0.17, -0.08, {c: '#e8482f'})
        break
      case 'cloud':
        b.ball(p * 0.5, x, y - 0.04 - (i % 2) * 0.04, -0.06, {c: i % 2 ? c.frame : c.light, detail: 1, s: [1, 0.75, 0.45]})
        break
      case 'orchard':
        for (const s of [-1, 0, 1])
          leaf(b, x, y + 0.2, -0.09 - Math.abs(s) * 0.01, 0.3 + (s ? 0 : 0.08), PI + s * 0.65, (i + s) % 2 ? c.leaf2 : c.leaf, 0.17)
        if (i % 3 === 0) b.ball(0.04, x + 0.05, y - 0.05, -0.12, {c: c.bloom, detail: 0})
        break
      case 'crew':
        b.box(p * 0.7, 0.22, 0.06, x, y, -0.06, {c: i % 2 ? c.light : c.metal, bevel: 0.02})
        break
      default:
        b.box(p * 0.55, 0.3, 0.03, x, y, -0.06, {c: i % 2 ? '#ffb845' : c.deep, rz: -0.55})
    }
  }
  for (const x of [-W / 4, W / 4]) {
    b.box(0.11, 0.09, 0.09, x, -0.59, -0.06, {c: c.bronze})
    b.box(0.07, 0.006, 0.05, x, -0.633, -0.06, {c: c.glow, glow: true})
  }
}

export function edge({land, level = '1', y = 0, path, closed = false}) {
  const c = pal(land),
    pile = c.k + '|' + level,
    pts = closed ? [...path, path[0]] : path
  let tris = 0
  let flip = false
  if (closed) {
    let A = 0
    for (let i = 0; i < path.length; i++) {
      const p = path[i],
        q = path[(i + 1) % path.length]
      A += p[0] * q[1] - q[0] * p[1]
    }
    flip = A > 0
  }
  const G = part(`e|${c.k}`, g => fascia(g, c, 1.6), false)
  for (let i = 1; i < pts.length; i++) {
    const F = frame(flip ? pts[i] : pts[i - 1], flip ? pts[i - 1] : pts[i])
    if (F.L < 0.05) continue
    const n = Math.max(1, Math.round(F.L / 1.6)),
      p = F.L / n
    for (let k = 0; k < n; k++) {
      const [x, z] = F.at(p * (k + 0.5))
      tris += stamp(G, pile, x, y, z, F.ang, p / 1.6)
    }
  }
  return tris
}

// Other modules may add parts in a land's own shapes. They join the same mesh, so they cost no extra draw.
export {pal, head, trim, spandrel, crest, cornice}

// Parts that stand on a crew floor lose the faces that look straight down below seat height: no eye gets under them.
function trimUnder(g) {
  if (g.under) return g
  g.under = true
  for (const k of ['solid', 'glow'])
    if (g[k]) {
      const P = g[k].attributes.position.array,
        C = g[k].attributes.color.array,
        p = [],
        c = []
      for (let i = 0; i < P.length; i += 9) {
        const ax = P[i + 3] - P[i],
          ay = P[i + 4] - P[i + 1],
          az = P[i + 5] - P[i + 2],
          bx = P[i + 6] - P[i],
          by = P[i + 7] - P[i + 1],
          bz = P[i + 8] - P[i + 2],
          nx = ay * bz - az * by,
          ny = az * bx - ax * bz,
          nz = ax * by - ay * bx,
          a = Math.hypot(nx, ny, nz)
        if (
          a < 4e-5 ||
          (ny / a < -0.95 && Math.max(P[i + 1], P[i + 4], P[i + 7]) < 0.75) ||
          (Math.abs(ny / a) < 0.2 &&
            Math.max(P[i + 1], P[i + 4], P[i + 7]) < 0.2 &&
            Math.max(P[i + 1], P[i + 4], P[i + 7]) - Math.min(P[i + 1], P[i + 4], P[i + 7]) < 0.026)
        )
          continue // undersides, and the edges of floor paint
        for (let j = 0; j < 9; j++) {
          p.push(P[i + j])
          c.push(C[i + j])
        }
      }
      const q = new T.BufferGeometry()
      q.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      q.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      q.computeVertexNormals()
      g[k] = q
    }
  g.tris = ['solid', 'glow', 'glass'].reduce((s, k) => s + (g[k] ? g[k].attributes.position.count / 3 : 0), 0)
  return g
}
// Crew pieces that hang flat on a wall also lose their backs.
const HUNG =
  /^(wel|wash|recv|mural|bk\|(notice|freezers|flow|permit|sleep|sketch|mirror|hooks|orders)|st\|(lost|ours|holes)|tide\|end|shift\|wall|mt\|parts)/
export const fit = (key, build, land, level, x, y, z, ang = 0, ground = true) => {
  const g = part(key, build, ground, HUNG.test(key))
  if ((land === 'crew' || land === 'under') && ctx.P && Math.abs(y - ctx.P.levels[level]) < 0.3) trimUnder(g)
  return stamp(g, pal(land).k + '|' + level, x, y, z, ang)
}
