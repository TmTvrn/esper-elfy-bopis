// The products as they are drawn. The shelves know every pack by name (ctx.stock), so the thing marked on the shelf, in the hand,
// in the tote and on the bench is the park's own pack at its own size. A product nobody has drawn gets a plain printed one.
import * as T from 'three'
const SKIP = /^(lid|slab|roof|spring|shafts|night|doors|horizon|people|walkers|shift)/
const PAINT = [
  ['#1f8f8a', '#fff3d2'],
  ['#d9506d', '#fff0c8'],
  ['#6a4bb0', '#ffe08a'],
  ['#e07b2f', '#fff7e0'],
  ['#3b6fd0', '#fdf0cf'],
  ['#3f9a56', '#fff3c4'],
  ['#8d3f86', '#ffdf9a'],
]
const sum = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

export class Goods {
  constructor(scene, ctx, world) {
    this.by = new Map()
    const S = (this.shelf = ctx.stock)
    for (const a of world.addresses) {
      const units = []
      this.by.set(a.key, {a, units})
      if (!a.packs?.length) continue
      const m = S.hold(a.key),
        [w, h, d] = m.userData.size
      m.dispose()
      // The nearest front one goes last, so a hand takes it first.
      for (const q of a.packs.toReversed()) units.push({a, w, h, d, x: q.x, y: q.y, z: q.z, turn: q.ang, id: q.id, on: true})
      a.w = w
      a.h = h
      a.y = units.at(-1).y - world.levels[a.l] + h / 2
    }
  }
  /** For the builders: products that something drawn hides from the place to stand, as [name, shelf, level, x, z, what]. */
  hidden(scene, ctx, world) {
    const names = new Map(Object.entries(ctx.groups).map(([k, g]) => [g, k])),
      name = o => {
        for (let q = o; q; q = q.parent) if (names.get(q)) return names.get(q)
        return o.name || '?'
      },
      all = [],
      out = []
    scene.traverseVisible(o => {
      if (!o.isMesh || o.isSkinnedMesh || o.name === 'packs' || SKIP.test(name(o))) return
      const m = [o.material].flat()[0]
      if (!m.transparent && m.side !== T.BackSide) all.push(o)
    })
    for (const {a, units} of this.by.values()) {
      const u = units.findLast(u => u.on)
      if (!u || a.loose) continue
      const from = new T.Vector3(a.stand[0], world.levels[a.l] + 1.62, -a.stand[1]),
        hit = [0.5, 0.92].map(k => {
          const to = new T.Vector3(u.x, u.y + u.h * k, -u.z),
            d = from.distanceTo(to),
            r = new T.Raycaster(from, to.sub(from).normalize(), 0.05, d - 0.14).intersectObjects(all, false)[0]
          return r && name(r.object) + ' at ' + r.distance.toFixed(2) + ' of ' + d.toFixed(2)
        })
      if (hit[0] && hit[1]) out.push([a.name, a.fixture, a.l, +u.x.toFixed(1), +u.z.toFixed(1), hit[1]])
    }
    return out
  }
  /** Products with nothing drawn at their place, for the builders. */
  get blank() {
    return [...this.by.values()].filter(p => !p.units.length).map(p => p.a)
  }
  /** The unit a hand reaches for next: the last one still showing. */
  next(k) {
    const L = this.by.get(k)?.units || []
    return L.findLast(u => u.on) || L[0]
  }
  /** Show `n` of `full` fronts on the shelf. */
  stock(k, n, full) {
    const p = this.by.get(k)
    if (!p) return
    const all = p.units.length,
      want = n <= 0 ? 0 : Math.max(1, Math.min(all, all - (full - n)))
    p.units.forEach((u, i) => {
      const on = i < want
      if (on !== u.on) this.show(u, on)
    })
  }
  /** The open bin in stock control shows what the reserve holds; the front place empties last. */
  lane(c, n) {
    if (!c) return
    this.lanes ??= new Map()
    this.lanes.set(c.key, c)
    c.spots.forEach((s, i) => this.shelf[i < n ? 'put' : 'take'](`lane:${c.key}:${i}`))
  }
  show(u, on) {
    u.on = on
    this.shelf[on ? 'put' : 'take'](u.id)
  }
  restore() {
    for (const c of this.lanes?.values() || []) this.lane(c, 99)
    for (const p of this.by.values()) for (const u of p.units) if (!u.on) this.show(u, true)
  }
  /** A copy to hold: feet on 0, front towards +z, real size. `size` is [width,height,depth]. */
  copy(k) {
    const p = this.by.get(k),
      u = p?.units[0]
    if (!u) return this.pack(p?.a || {key: k, name: k, size: [150, 200, 80]})
    const m = this.shelf.hold(k),
      g = new T.Group()
    m.userData.shared = true
    g.add(m)
    g.size = [u.w, u.h, u.d]
    return g
  }
  /** A printed pack for a product that has no model yet. */
  pack(a) {
    if (/^race\//.test(a.key)) a = {...a, race: true}
    const s = a.size.map(v => v / 1000),
      k = Math.min(1, 0.5 / Math.max(...s)),
      [w, h, d] = s.map(v => Math.max(0.03, v * k)),
      i = sum(a.key),
      [bg, fg] = a.race ? [/diamond/.test(a.key) ? '#ff5f92' : '#2fae9c', '#fff3d2'] : PAINT[i % PAINT.length],
      g = new T.Group()
    const c = document.createElement('canvas')
    c.width = 256
    c.height = Math.round(Math.min(512, Math.max(96, (256 * h) / w)))
    const x = c.getContext('2d'),
      H = c.height
    x.fillStyle = bg
    x.fillRect(0, 0, 256, H)
    x.fillStyle = fg
    x.globalAlpha = 0.16
    for (let r = 0; r < 12; r++) {
      x.beginPath()
      x.moveTo(128, H * 0.4)
      x.arc(128, H * 0.4, 400, r * 0.5236, r * 0.5236 + 0.26)
      x.fill()
    }
    x.globalAlpha = 1
    x.beginPath()
    x.arc(128, H * 0.36, Math.min(74, H * 0.24), 0, 7)
    x.fill()
    x.fillStyle = bg
    const n = 3 + (i % 4),
      R = Math.min(48, H * 0.16)
    x.beginPath()
    if (a.race) {
      if (/circle/.test(a.key)) x.arc(128, H * 0.36, R * 0.8, 0, 7)
      else {
        x.moveTo(128, H * 0.36 - R)
        x.lineTo(128 + R * 0.8, H * 0.36)
        x.lineTo(128, H * 0.36 + R)
        x.lineTo(128 - R * 0.8, H * 0.36)
      }
    } else
      for (let j = 0; j < n * 2; j++) {
        const q = (j / n) * Math.PI,
          r = j % 2 ? R * 0.45 : R
        x.lineTo(128 + r * Math.sin(q), H * 0.36 - r * Math.cos(q))
      }
    x.fill()
    x.fillStyle = fg
    x.fillRect(0, H * 0.66, 256, H * 0.27)
    x.fillStyle = '#231d40'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    const words = a.name.replace(/[·•◆●]/g, '').split(/\s+/),
      lines =
        words.length > 2 || a.name.length > 13
          ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')]
          : [words.join(' ')]
    let f = Math.min(((H * 0.2) / lines.length) * 1.1, 44)
    x.font = `800 ${f}px system-ui`
    f *= Math.min(1, 236 / Math.max(...lines.map(l => x.measureText(l).width)))
    x.font = `800 ${f}px system-ui`
    lines.forEach((l, j) => x.fillText(l, 128, H * 0.795 + (j - (lines.length - 1) / 2) * f * 1.05))
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    const side = new T.MeshStandardMaterial({color: bg, roughness: 0.6}),
      face = new T.MeshStandardMaterial({map: t, roughness: 0.55})
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), [side, side, side, side, face, face])
    m.position.y = h / 2
    m.userData.own = true
    g.add(m)
    g.size = [w, h, d]
    return g
  }
}

/** Free what a copy owns: its cut-out shape and its own paint, never the park's. */
export function drop(g) {
  g.removeFromParent()
  g.traverse(o => {
    if (!o.isMesh) return
    const u = o.userData
    if (u.shared) return o.dispose?.()
    o.geometry.dispose()
    if (!u.own || Array.isArray(o.material))
      for (const m of [o.material].flat()) {
        m.map?.dispose()
        m.dispose()
      }
  })
}
