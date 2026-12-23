// Route finding. One distance field per goal on a 25 cm grid; following it downhill is cheap enough to do every frame.
// Levels join at lifts, stairs and the spring ramp.
import {CELL} from './floor-grid.mjs'
const STEP = 2,
  S = CELL * STEP,
  BODY = 0.3,
  EASY = 0.62
export const WIDE = 0.42 // room for a cart
class Heap {
  constructor() {
    this.k = []
    this.v = []
  }
  push(k, v) {
    const K = this.k,
      V = this.v
    let i = K.length
    K.push(k)
    V.push(v)
    while (i) {
      const p = (i - 1) >> 1
      if (K[p] <= k) break
      K[i] = K[p]
      V[i] = V[p]
      i = p
    }
    K[i] = k
    V[i] = v
  }
  pop() {
    const K = this.k,
      V = this.v,
      v = V[0]
    this.top = K[0]
    const k = K.pop(),
      w = V.pop(),
      n = K.length
    if (n) {
      let i = 0
      for (;;) {
        let c = 2 * i + 1
        if (c >= n) break
        if (c + 1 < n && K[c + 1] < K[c]) c++
        if (K[c] >= k) break
        K[i] = K[c]
        V[i] = V[c]
        i = c
      }
      K[i] = k
      V[i] = w
    }
    return v
  }
  get size() {
    return this.k.length
  }
}
export class LevelNav {
  constructor(grid) {
    this.grid = grid
    const w = (this.w = Math.floor(grid.w / STEP)),
      h = (this.h = Math.floor(grid.h / STEP))
    // Clearance by a two-pass chamfer transform on the fine grid.
    const W = grid.w,
      H = grid.h,
      c = new Float32Array(W * H)
    for (let i = 0; i < c.length; i++) c[i] = grid.open[i] ? 1e3 : 0
    const D = Math.SQRT2
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const k = j * W + i
        if (!c[k]) continue
        let v = c[k]
        if (!i || !j || i === W - 1 || j === H - 1) v = 1
        if (i) v = Math.min(v, c[k - 1] + 1)
        if (j) v = Math.min(v, c[k - W] + 1)
        if (i && j) v = Math.min(v, c[k - W - 1] + D)
        if (i < W - 1 && j) v = Math.min(v, c[k - W + 1] + D)
        c[k] = v
      }
    for (let j = H - 1; j >= 0; j--)
      for (let i = W - 1; i >= 0; i--) {
        const k = j * W + i
        if (!c[k]) continue
        let v = c[k]
        if (i < W - 1) v = Math.min(v, c[k + 1] + 1)
        if (j < H - 1) v = Math.min(v, c[k + W] + 1)
        if (i < W - 1 && j < H - 1) v = Math.min(v, c[k + W + 1] + D)
        if (i && j < H - 1) v = Math.min(v, c[k + W - 1] + D)
        c[k] = v
      }
    this.clear = new Float32Array(w * h)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const k = j * STEP * W + i * STEP
        this.clear[j * w + i] = (Math.min(c[k], c[k + 1], c[k + W], c[k + W + 1]) - 0.5) * CELL
      }
    Object.assign(this, this.region(BODY))
    this.wide = this.region(WIDE)
  }
  x(c) {
    return this.grid.x0 + ((c % this.w) + 0.5) * S
  }
  z(c) {
    return this.grid.z0 + (Math.floor(c / this.w) + 0.5) * S
  }
  at(x, z) {
    const i = Math.floor((x - this.grid.x0) / S),
      j = Math.floor((z - this.grid.z0) / S)
    return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i
  }
  /** Label connected floor for a body that needs `least` clearance. `main` is the largest piece. */
  region(least) {
    const {w, h} = this,
      part = new Int32Array(w * h),
      queue = new Int32Array(w * h),
      sizes = [0],
      ok = c => this.clear[c] >= least
    for (let s = 0; s < part.length; s++) {
      if (part[s] || !ok(s)) continue
      const id = sizes.length
      let a = 0,
        b = 0
      queue[b++] = s
      part[s] = id
      while (a < b) {
        const c = queue[a++],
          i = c % w
        for (const n of [i ? c - 1 : -1, i < w - 1 ? c + 1 : -1, c - w, c + w])
          if (n >= 0 && n < part.length && !part[n] && ok(n)) {
            part[n] = id
            queue[b++] = n
          }
      }
      sizes.push(b)
    }
    return {part, sizes, main: sizes.indexOf(Math.max(...sizes))}
  }
  /** Nearest place to stand within `reach` of a point, on walkable floor joined to the rest of the level. */
  stand(x, z, reach = 1.6, test, least = BODY) {
    let best = null,
      bd = reach + 0.5
    const {part, main} = least >= WIDE ? this.wide : this
    const n = Math.ceil(reach / S),
      i0 = Math.floor((x - this.grid.x0) / S),
      j0 = Math.floor((z - this.grid.z0) / S)
    for (let j = Math.max(0, j0 - n); j <= Math.min(this.h - 1, j0 + n); j++)
      for (let i = Math.max(0, i0 - n); i <= Math.min(this.w - 1, i0 + n); i++) {
        const c = j * this.w + i
        if (part[c] !== main || this.clear[c] < least) continue
        const X = this.x(c),
          Z = this.z(c)
        if (test && !test(X, Z)) continue
        const d = Math.hypot(X - x, Z - z) + Math.max(0, EASY - this.clear[c]) * 1.6
        if (d < bd) {
          bd = d
          best = [X, Z]
        }
      }
    return best
  }
  /** The same, with room for a cart if there is any within reach. */
  easy(x, z, reach, test) {
    return this.stand(x, z, reach, test, WIDE) || this.stand(x, z, reach, test)
  }
  /** Distance to go from every cell. sources: [[x,z,cost]] */
  field(sources, cart) {
    const {w} = this,
      least = cart ? WIDE : BODY,
      ok = c => c >= 0 && this.clear[c] >= least,
      F = new Float64Array(this.part.length).fill(Infinity),
      heap = new Heap()
    for (const [x, z, cost = 0] of sources) {
      let c = this.at(x, z)
      if (!ok(c)) {
        const s = this.stand(x, z, 2.5, null, least)
        if (!s) continue
        c = this.at(...s)
      }
      if (cost < F[c]) {
        F[c] = cost
        heap.push(cost, c)
      }
    }
    const N = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, Math.SQRT2],
      [1, -1, Math.SQRT2],
      [-1, 1, Math.SQRT2],
      [-1, -1, Math.SQRT2],
    ]
    while (heap.size) {
      const c = heap.pop(),
        f = heap.top
      if (f > F[c]) continue
      const i = c % w
      for (const [a, b, l] of N) {
        if (i + a < 0 || i + a >= w) continue
        const n = c + a + b * w
        if (!ok(n)) continue
        if (a && b && (!ok(c + a) || !ok(c + b * w))) continue
        const tight = Math.max(0, EASY - this.clear[n])
        const g = f + l * S * (1 + 4 * tight)
        if (g < F[n] - 1e-6) {
          F[n] = g
          heap.push(g, n)
        }
      }
    }
    return F
  }
  /** Walk downhill. Returns points every 25 cm, at most `max` metres. */
  trace(F, x, z, max = 60) {
    let c = this.at(x, z)
    if (c < 0 || F[c] === Infinity) {
      const s = this.stand(x, z, 3, (X, Z) => F[this.at(X, Z)] < Infinity)
      if (!s) return []
      c = this.at(...s)
    }
    const out = [[this.x(c), this.z(c)]],
      w = this.w
    for (let k = 0; k < max / S; k++) {
      let best = c,
        bf = F[c],
        i = c % w
      for (let b = -1; b <= 1; b++)
        for (let a = -1; a <= 1; a++) {
          if (i + a < 0 || i + a >= w) continue
          const n = c + a + b * w
          if (n < 0 || n >= F.length || !(F[n] < bf)) continue
          if (a && b && (F[c + a] === Infinity || F[c + b * w] === Infinity)) continue
          bf = F[n]
          best = n
        }
      if (best === c) break
      c = best
      out.push([this.x(c), this.z(c)])
    }
    return out
  }
}

/** Pull a cell path tight without cutting corners closer than the walker needs. */
export function smooth(nav, path) {
  if (path.length < 3) return path
  const see = (a, b) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2)
    for (let i = 1; i < n; i++) {
      const t = i / n,
        c = nav.at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
      if (c < 0 || nav.clear[c] < 0.4) return false
    }
    return true
  }
  const out = [path[0]]
  let i = 0
  while (i < path.length - 1) {
    let j = Math.min(path.length - 1, i + 48)
    while (j > i + 1 && !see(path[i], path[j])) j--
    out.push(path[j])
    i = j
  }
  return out
}
export class Routes {
  constructor(world) {
    this.world = world
    this.cache = new Map()
    this.keep = 14 // places whose distance fields are remembered, about 2 MB each
  }
  /** Everything needed to guide someone to `goal` {l,x,z} from any level. */
  to(goal, cart) {
    const key = [goal.l, goal.x.toFixed(2), goal.z.toFixed(2), !!cart].join()
    let r = this.cache.get(key)
    if (!r) {
      r = {goal, F: {[goal.l]: this.world.nav[goal.l].field([[goal.x, goal.z]], cart)}}
      this.cache.set(key, r)
      if (this.cache.size > this.keep) this.cache.delete(this.cache.keys().next().value)
    } else {
      this.cache.delete(key)
      this.cache.set(key, r)
    }
    return r
  }
  cost(F, l, s) {
    const n = this.world.nav[l]
    let c = n.at(s[0], s[1])
    if (c < 0 || F[c] === Infinity) {
      const q = n.stand(s[0], s[1], 1.5, (X, Z) => F[n.at(X, Z)] < Infinity)
      if (!q) return Infinity
      c = n.at(...q)
    }
    return F[c]
  }
  /** Fill in the field for a level other than the goal's, through the best lift or stair. */
  level(r, l, cart, deep = true) {
    const name = t => (t === r.goal.l ? t : t + (cart ? 'c' : '')),
      key = name(l)
    if (r.F[key]) return r.F[key]
    const {links, nav} = this.world,
      use = links.filter(p => !cart || p.kind !== 'stair')
    // Two rides at most: solve each level that touches the goal level first.
    if (deep && !use.some(p => p.stops[l] && p.stops[r.goal.l]))
      for (const t of Object.keys(nav)) if (t !== l && use.some(p => p.stops[t] && p.stops[r.goal.l])) this.level(r, t, cart, false)
    const src = []
    for (const p of use)
      if (p.stops[l])
        for (const t of Object.keys(p.stops)) {
          const G = t !== l && r.F[name(t)]
          if (!G) continue
          const c = this.cost(G, t, p.stops[t]) + p.cost(l, t)
          if (c < Infinity) src.push([...p.stops[l], c])
        }
    return (r.F[key] = nav[l].field(src, cart))
  }
  /** {path, dist, link}: the line to draw on this level, metres left, and the lift to take if it ends at one. */
  from(r, at, cart) {
    const F = this.level(r, at.l, cart),
      n = this.world.nav[at.l]
    const path = n.trace(F, at.x, at.z, 400),
      c = path.length ? n.at(...path[0]) : -1
    const dist = c < 0 ? Infinity : F[c]
    let link = null
    if (at.l !== r.goal.l && path.length) {
      const [x, z] = path[path.length - 1]
      let bd = 2
      for (const p of this.world.links) {
        const s = p.stops[at.l]
        if (!s || (cart && p.kind === 'stair')) continue
        const d = Math.hypot(s[0] - x, s[1] - z)
        if (d < bd) {
          bd = d
          link = p
        }
      }
      if (link) {
        // where to get out
        let best = Infinity
        for (const t of Object.keys(link.stops)) {
          if (t === at.l) continue
          const G = r.F[t === r.goal.l ? t : t + (cart ? 'c' : '')]
          if (!G) continue
          const v = this.cost(G, t, link.stops[t]) + link.cost(at.l, t)
          if (v < best) {
            best = v
            link = {...link, out: t, cost: link.cost}
          }
        }
      }
    }
    return {path, dist, link}
  }
}
