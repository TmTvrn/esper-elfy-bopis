// Everyone and everything that comes and goes during a shift: guests and their cars, packed parcels, crew, spills and deliveries.
// Each picture asks for what it needs by key with put(); what nobody asked for is taken away again.
import * as T from 'three'
import {TOTES} from '../work-tools.mjs'
import {V, CREAM, CORAL, INK, mat, plate, piece, person, parcel, ease, box, free} from './stage-kit.mjs'

export class ComingsAndGoings {
  constructor(root, world, goods, models) {
    this.root = root
    this.world = world
    this.goods = goods
    this.models = models
    this.things = new Map()
  }
  /** A few words over someone's head. */
  speak(who, text) {
    if (who.said === text) return
    who.said = text
    if (who.words) {
      who.remove(who.words)
      who.words.geometry.dispose()
      who.words.material.map.dispose()
      who.words.material.dispose()
      who.words = null
    }
    if (!text) return
    const w = (who.words = plate(text, Math.min(1.7, 0.32 + text.length * 0.062), 0.24, {bg: CREAM, fg: INK}))
    w.position.y = 2.12
    who.add(w)
  }
  /** A guest's own vehicle, cut from the fleet in the guest lot, or a hover pod if the lot is empty. */
  vehicle(i) {
    const g = new T.Group(),
      src = this.models[i % Math.max(1, this.models.length)]
    if (src)
      for (const q of src.parts) {
        const m = new T.Mesh(q.geometry, q.material)
        m.userData.shared = true
        g.add(m)
      }
    else {
      const hull = new T.Mesh(new T.SphereGeometry(1, 28, 16), mat(TOTES[i % 4], {roughness: 0.3}))
      hull.scale.set(0.98, 0.55, 1.75)
      hull.position.y = 0.72
      g.add(hull)
    }
    return g
  }
  spill() {
    const g = new T.Group(),
      s = new T.Shape(),
      n = 28
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2,
        r = 0.62 + 0.14 * Math.sin(a * 3 + 1) + 0.09 * Math.sin(a * 5)
      s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a) * 0.8)
    }
    const p = new T.Mesh(
      new T.ShapeGeometry(s).rotateX(-Math.PI / 2),
      mat('#7bd6e0', {roughness: 0.05, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5}),
    )
    p.position.y = 0.02
    g.add(p)
    const c = new T.Mesh(new T.ConeGeometry(0.17, 0.55, 18), mat(CORAL))
    c.position.set(0.75, 0.3, -0.35)
    const b = new T.Mesh(new T.CylinderGeometry(0.115, 0.135, 0.09, 18), mat(CREAM))
    b.position.set(0.75, 0.3, -0.35)
    g.add(c, b)
    return g
  }
  cartons(k) {
    const g = new T.Group()
    g.boxes = k.cartons.map((c, i) => {
      const b = new T.Group(),
        m = mat('#cfa06a', {roughness: 0.9})
      b.add(
        box(0.52, 0.4, 0.42, m, 0, 0.2, 0),
        box(0.09, 0.004, 0.424, mat('#f3dfb0'), 0, 0.402, 0),
        box(0.09, 0.11, 0.004, mat('#f3dfb0'), 0, 0.345, 0.212),
      )
      if (c.damaged) {
        b.children[0].rotation.z = 0.06
        b.add(box(0.2, 0.17, 0.2, mat('#6b4d2f'), 0.2, 0.11, 0.16))
      }
      const n = plate(this.world.addresses.find(a => a.key === c.key).name, 0.24, 0.13)
      n.position.set(-0.1, 0.17, 0.213)
      b.add(n)
      b.position.set(((i % 2) - 0.5) * 0.6, Math.floor(i / 2) * 0.42, 0)
      g.add(b)
      return b
    })
    return g
  }
  put(key, make) {
    let q = this.things.get(key)
    if (!q) {
      q = make()
      this.root.add(q)
      this.things.set(key, q)
    }
    q.seen = true
    return q
  }
  /** taking: the key of the product the player is about to take. */
  frame(s, taking, eye, t, move) {
    const lv = this.world.levels
    for (const q of this.things.values()) q.seen = false
    // At a day at work the guests, their cars and the windows are guests/'s to draw.
    if (s.options?.mode !== 'day') this.guests(s, lv, eye, t, move)
    this.parcels(s, lv)
    this.race(s, lv, move, taking)
    this.queue(s, lv)
    this.crew(s, lv, eye, t, move)
    this.watch(s, eye, t, move)
    this.tasks(s, lv, eye)
    for (const [k, q] of this.things)
      if (!q.seen) {
        this.root.remove(q)
        free(q)
        this.things.delete(k)
      }
  }
  guests(s, lv, eye, t, move) {
    for (const c of s.cars)
      if (c.state !== 'gone') {
        const b = c.bay,
          o = c.order,
          out = c.state === 'out',
          gone = out ? s.t - c.left : 0,
          since = s.t - c.at,
          here = s.me.l === b.l
        const who = this.put('guest' + o.no, () => person(o.no + c.hue))
        let gx,
          gz,
          face,
          step = 0
        if (b.kind === 'counter') {
          // on foot: up to the far side of the counter, and away with the bag
          const by = b.beside,
            gate = by
              ? [b.stand[0] + b.nx * 6 - b.nz * 1.2, b.stand[1] + b.nz * 6 + b.nx * 1.2]
              : [b.x - b.nx * 8 + b.nz * 2, b.z - b.nz * 8],
            at = by ? [b.stand[0] - b.nz * 1.2, b.stand[1] + b.nx * 1.2] : [b.x - b.nx * 1.55, b.z - b.nz * 1.55],
            e = out ? Math.min(1, Math.max(0, gone - 0.7) / 4) : 1 - Math.min(1, since / 4)
          gx = at[0] + (gate[0] - at[0]) * e
          gz = at[1] + (gate[1] - at[1]) * e
          const moving = move && e > 0 && e < 1,
            D = Math.hypot(gate[0] - at[0], gate[1] - at[1])
          face = moving
            ? Math.atan2((gate[0] - at[0]) * (out ? 1 : -1), -(gate[1] - at[1]) * (out ? 1 : -1))
            : by
              ? Math.atan2(b.stand[0] - at[0], at[1] - b.stand[1])
              : Math.atan2(b.nx, -b.nz)
          step = moving ? e * D : 0
          who.visible = here && (move ? e < 1 : !out)
        } else {
          const dx = b.car[0] - b.stand[0],
            dz = b.car[1] - b.stand[1],
            side = Math.abs(dx) >= Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz)]
          const p = this.put('car' + o.no, () => this.vehicle(o.no)),
            e = out ? Math.max(0, gone - 2.6) / 3 : Math.max(0, 1 - since / 2.6),
            off = move ? 18 * Math.min(1, e) ** 2 : 0
          p.visible = here && !(out && e >= 1)
          p.position.copy(V(b.car[0] + side[0] * off, lv[b.l] + 0.02 * Math.sin(t * 2 + c.hue) * move, b.car[1] + side[1] * off))
          p.rotation.y = Math.atan2(-side[0], side[1])
          // The guest gets out and waits on the kerb side.
          gx = b.stand[0] + side[0] * 0.85 - side[1] * 1.15
          gz = b.stand[1] + side[1] * 0.85 - side[0] * 1.15
          face = Math.atan2(b.stand[0] - gx, -(b.stand[1] - gz))
          who.visible = here && (out ? gone < 2.6 : since > 2.4)
          if (since < 3 && !out) who.scale.setScalar(Math.max(0.01, ease((since - 2.4) / 0.4)))
        }
        // They see you coming, wave, tap a foot when it takes long, and thank you by what was in the bag.
        const near = Math.hypot(eye.x - gx, eye.z - gz),
          bag = s.hand?.order === o && near < 8,
          fed = !step && !out && since > 70
        if (bag && !who.met) who.met = t
        const hello = who.met != null && t - who.met < 2.4,
          item = s.by.get(o.lines.find(l => l.got)?.key)?.name || 'bag',
          mood = out
            ? c.left - c.at <= s.options.late
              ? `My ${item}! Thank you`
              : `At last. My ${item}`
            : hello
              ? `Hi! ${o.code}?`
              : fed && near < 9 && !bag
                ? 'Is mine nearly here?'
                : ''
        who.pose(out ? 'carry' : hello ? 'wave' : fed ? 'look' : 'stand')
        this.speak(who, mood)
        const hop =
          move &&
          (out && gone < 1.1
            ? 0.09 * Math.abs(Math.sin(gone * 8.6))
            : hello
              ? 0.03 * Math.abs(Math.sin((t - who.met) * 7))
              : fed
                ? 0.016 * Math.max(0, Math.sin(t * 9))
                : 0)
        who.walk(step, step ? 1 : 0)
        who.position.copy(V(gx, lv[b.l] + (hop || 0), gz))
        who.rotation.y = face
        if (who.words) who.words.rotation.y = Math.atan2(eye.x - gx, gz - eye.z) - face
      }
  }
  parcels(s, lv) {
    // What is packed waits on its staging shelf with the guest's name on it.
    for (const o of s.orders)
      if (o.parts)
        o.parts.forEach((p, i) => {
          if (p.at !== 'shelf') return
          const S = s.stage(p.temp),
            n = (this.slots ??= new Map()),
            key = 'parcel' + o.no + p.temp
          if (!n.has(key)) {
            const used = new Set([...n].filter(([k, v]) => v.t === p.temp && this.things.has(k)).map(([, v]) => v.i))
            let i = 0
            while (used.has(i)) i++
            n.set(key, {t: p.temp, i})
          }
          const j = n.get(key).i % 6,
            q = this.put(key, () => parcel(p.temp, o)),
            u = ((j % 3) - 1) * 0.44,
            nx = S.nx || 0,
            nz = S.nz || 0
          q.visible = s.me.l === S.l
          q.position.copy(V(S.x + nx * 0.13 - nz * u, lv[S.l] + (S.top || 0.92) + Math.floor(j / 3) * 0.245, S.z + nz * 0.13 + nx * u))
          q.rotation.y = Math.atan2(nx, -nz)
        })
  }
  /** The FLASHFOLD stand, its boxes and the other guest who wants the last one. */
  race(s, lv, move, taking) {
    if (s.display) {
      const D = s.display,
        p = this.put('stand', () => piece('flash_stand'))
      p.position.copy(V(D.x, lv[D.l], D.z))
      p.visible = s.me.l === D.l
      for (const a of s.shelves) {
        const taken = a === s.target && s.race.phase !== 'shelf'
        const q = this.put(a.key, () => this.goods.pack(a))
        q.position.copy(V(a.x, lv[a.l] + 1.03, a.z + 0.1))
        q.visible = s.me.l === a.l && !taken && taking !== a.key
      }
      // The guest who wants the last one: twelve seconds from the door to the shelf, then off with it.
      const w = this.put('shopper', () => person(4)),
        F = s.shopperFrom,
        at = [s.target.x + 0.1, s.target.z - 0.62],
        k = Math.min(1, s.race.elapsed / 12),
        won = s.race.shopperWon,
        b = won ? Math.min(1, (s.race.elapsed - 12.6) / 9) : 0,
        e = won && b > 0 ? 1 - b : k
      w.pose(won ? 'carry' : 'stand')
      const D2 = Math.hypot(at[0] - F[0], at[1] - F[1]),
        lead = s.race.phase !== 'shelf' && !won
      if (lead) w.stop ??= e
      const f = lead ? w.stop : e
      w.walk(f * D2, move && !lead && f > 0 && f < 1 ? 1 : 0)
      w.position.copy(V(F[0] + (at[0] - F[0]) * f, lv[D.l], F[1] + (at[1] - F[1]) * f))
      w.rotation.y = f >= 1 ? Math.PI : Math.atan2((at[0] - F[0]) * (b > 0 ? -1 : 1), -(at[1] - F[1]) * (b > 0 ? -1 : 1))
      w.visible = s.me.l === D.l && b < 1
    }
  }
  queue(s, lv) {
    // The queue at a till that waits for you.
    for (const k of s.tasks)
      if (k.state === 'open' && k.type === 'chore' && k.site.word === 'scan' && /till$/i.test(k.site.note || '')) {
        const S = k.site,
          gone = s.toy?.kind === 'belt' ? Math.floor(s.toy.got / 5) : 0
        for (let i = gone; i < 4; i++) {
          const p = this.put('queue' + i, () => person(i * 3 + 2, i % 2 ? 'carry' : 'stand')),
            j = i - gone
          p.position.copy(V(S.x - S.nx * 1.35 - S.nz * 0.85 * j, lv[S.l], S.z - S.nz * 1.35 + S.nx * 0.85 * j))
          p.rotation.y = j ? Math.atan2(S.nz, S.nx) : Math.atan2(S.nx, -S.nz)
          p.visible = s.me.l === S.l
        }
      }
  }
  crew(s, lv, eye, t, move) {
    // The first face of the day: a crew host beyond the clock-in machine, who waves you in.
    // (A day at work has its own crew standing there.)
    if (!s.race && s.options.mode !== 'day' && (!s.clocked || s.t < 60)) {
      const S = s.site,
        h = (this.host ??= (() => {
          const dx = S.x - s.me.x,
            dz = S.z - s.me.z,
            k = Math.hypot(dx, dz) || 1,
            a = dx / k,
            b = dz / k,
            q = this.world.nav[S.l].stand(S.x + a * 0.15 + b * 1.05, S.z + b * 0.15 - a * 1.05, 0.8)
          return {at: q}
        })())
      if (h.at) {
        const p = this.put('host', () => person(5, 'wave', 'host')),
          near = Math.hypot(eye.x - h.at[0], eye.z - h.at[1]),
          hi = !s.clocked || s.t < 4
        p.pose(hi ? 'wave' : 'stand')
        this.speak(p, !s.clocked ? 'Morning!' : s.t < 4 ? 'Have a good one' : '')
        p.position.copy(V(h.at[0], lv[S.l] + (hi ? 0.02 * Math.abs(Math.sin(t * 4)) * move : 0), h.at[1]))
        p.rotation.y = Math.atan2(eye.x - h.at[0], -(eye.z - h.at[1]))
        if (p.words) p.words.rotation.y = Math.atan2(eye.x - h.at[0], h.at[1] - eye.z) - p.rotation.y
        p.visible = s.me.l === S.l && near > 0.7
      }
    }
    // After closing one cleaner keeps a small pool of light.
    if (s.cleaning) {
      const d = s.cleaning,
        p = this.put('cleaner', () => person(3, 'mop', 'cleaner'))
      p.position.copy(V(d.stand[0], lv[d.l], d.stand[1]))
      p.rotation.y = 0.4 + 0.25 * Math.sin(t * 0.5) * move
      p.visible = s.me.l === d.l
    }
  }
  tasks(s, lv, eye) {
    for (const k of s.tasks)
      if (k.state === 'open' && (k.type === 'spill' || k.type === 'guest' || k.type === 'delivery')) {
        const p = this.put('task' + k.id, () =>
            k.type === 'spill' ? this.spill() : k.type === 'guest' ? person(k.id + 2, 'look') : this.cartons(k),
          ),
          S = k.site
        p.visible = S.l === s.me.l
        if (k.type === 'delivery') {
          p.position.copy(V(S.x + (S.nx || 0) * 0.05 - (S.nz || 0) * 1.1, lv[S.l], S.z + (S.nz || 0) * 0.3 + (S.nx || 0) * 1.1))
          p.rotation.y = Math.atan2(S.nx || 0, -(S.nz || 0))
          p.boxes.forEach((b, i) => (b.visible = i >= k.step))
        } else {
          // Beside the place to stand, so nobody is stood in.
          const nav = this.world.nav[S.l],
            o = (k.spot ??= nav.stand(S.x + 1, S.z, 1.6, (x, z) => Math.hypot(x - S.stand[0], z - S.stand[1]) > 0.85) || [S.x + 1, S.z])
          p.position.copy(V(k.type === 'spill' ? S.x : o[0], lv[S.l], k.type === 'spill' ? S.z : o[1]))
          if (k.type === 'guest') p.rotation.y = Math.atan2(eye.x - o[0], -(eye.z - o[1]))
        }
      }
  }
  /** In the dark theatre somebody looks over the shelf at whoever stands still long enough. Once, and it never blocks the way. */
  watch(s, eye, t, move) {
    const o = s.late,
      a = o && s.by.get(o.lines[0].key)
    if (!a || s.me.l !== a.l || this.seenIt) {
      if (this.peep) this.peep.visible = false
      return
    }
    const d = Math.hypot(a.x - eye.x, a.z - eye.z),
      slow = Math.hypot(s.me.vx, s.me.vz) < 0.4
    this.wait = d < 4.5 && slow ? (this.wait ?? t) : null
    if (this.wait == null || t - this.wait < 4) return
    const p = (this.peep ??= (() => {
        const g = piece('peeper')
        this.root.add(g)
        return g
      })()),
      f = t - this.wait - 4,
      top = this.world.levels[a.l] + (a.top || 2.2),
      y = move ? ease(f / 1.4) - ease((f - 5) / 0.4) : 1
    p.visible = true
    p.position.copy(V(a.x - a.nx * 0.45 + a.nz * 0.9, top - 0.34 + 0.5 * y, a.z - a.nz * 0.45 - a.nx * 0.9))
    p.rotation.y = Math.atan2(eye.x - p.position.x, -eye.z - p.position.z)
    p.scale.y = move && Math.abs((f % 2.7) - 1.9) < 0.07 ? 0.1 : 1
    if (f > 6) this.seenIt = true
  }
}
