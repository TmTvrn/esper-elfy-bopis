// Picking: the pack you look at, the scan you may skip, the tote it goes in, and the shelf that turns out to be bare.
import {near} from '../sim/work-terms.mjs'
import {DayOrders, liters, sizeOf} from './day-orders.mjs'
import {PLAN} from './day-plan.mjs'

export class DayPicking extends DayOrders {
  /** The cart is under your hands, or right beside you. */
  get cartNear() {
    const c = this.cart
    return c.held || near(this.me, c.l, [c.x, c.z], 2.6)
  }
  // ---- picking ----
  /** How far the gaze is from a place, smaller is better: inside its edges the middle counts, outside them the edge. */
  gaze(place) {
    const m = this.me,
      x = place.x - m.x,
      y = place.y - this.options.eye,
      z = place.z - m.z,
      far = Math.hypot(x, y, z)
    if (far > 2.7) return 9
    const level = Math.cos(m.pitch),
      along = (x * Math.sin(m.yaw) * level + y * Math.sin(m.pitch) + z * Math.cos(m.yaw) * level) / far,
      angle = Math.acos(Math.min(1, along)),
      half = Math.atan2(Math.max(place.w, place.h) / 2, far)
    return angle < half ? 0.1 * angle : angle - half + 0.1 * half
  }
  /** What the player looks at within reach: a shelf, or a bin in stock control. */
  looking() {
    const m = this.me
    let best = null,
      least = 0.22
    const consider = (place, a, reserve) => {
      if (!place || place.l !== m.l || Math.abs(place.x - m.x) > 2.7 || Math.abs(place.z - m.z) > 2.7) return
      const off = this.gaze(place)
      if (off < least) {
        least = off
        best = {a, place, reserve}
      }
    }
    for (const a of this.world.addresses) {
      consider(a, a, false)
      consider(a.lane, a, true)
    }
    return best
  }
  left(p) {
    return p.reserve ? this.ledger.of(p.a.key).reserve : this.ledger.shelf(p.a.key)
  }
  takePack(p) {
    if (!this.left(p)) return this.foundEmpty(p)
    const key = p.a.key,
      big = sizeOf(p.a) === 'L',
      grab = () => {
        if (!(p.reserve ? this.ledger.fromReserve(key, 1) : this.ledger.fromShelf(key, 1))) return
        this.hand = {type: 'item', key, n: 1, p, scanned: false, right: null, warm: 0}
        this.tell('hand', {key})
      }
    if (big) this.work(PLAN.hands.big, 'Heave', grab)
    else grab()
  }
  putBack() {
    const {key, p, bagged} = this.hand
    this.ledger[p?.reserve || bagged ? 'toReserve' : 'toShelf'](key, 1)
    this.hand = null
    this.tell('putBack', {key})
  }
  /** Optional, and it takes a moment: says what a pack is, and lights its tote. */
  scan() {
    const item = this.hand?.type === 'item' ? this.hand : null,
      p = item ? null : !this.hand && this.looking(),
      key = item?.key || (p && this.left(p) && p.a.key)
    if (!key) return
    this.work(PLAN.hands.scan, 'Scanning', () => {
      const wants = o => o?.state === 'carted' && o.lines.some(l => l.key === key && l.got < l.qty && !l.dropped),
        lit = this.cart.totes[this.lit],
        o = wants(lit) ? lit : this.cart.totes.filter(wants).sort((a, b) => a.due - b.due)[0]
      this.stats.scans++
      if (item && this.hand === item) {
        item.scanned = true
        item.right = !!o
      }
      if (o) this.lit = o.tote
      this.tell('scanned', {key, right: !!o, tote: o ? o.tote : -1})
      if (!o) this.say(`That is ${this.name(key)}. Nobody asked for it`, 'warn')
    })
  }
  room(o, a) {
    if (sizeOf(a) === 'L') return false
    const used = o.bag.reduce((n, b) => n + (b.loose || b.tube ? 0 : liters(this.by.get(b.key))), 0)
    return used + liters(a) <= PLAN.tote * this.toteRoom(o.tote)
  }
  /** A crushed corner holds less. */
  toteRoom(i) {
    const d = this.damage
    return 1 - 0.5 * Math.max(i < 2 ? d.front : 0, i % 2 ? d.right : d.left)
  }
  get loose() {
    return this.cart.totes.reduce((n, o) => n + (o ? o.bag.filter(b => b.loose).length : 0), 0)
  }
  /** Into tote i, right or not. Unless it was scanned, the cuff believes it is what you were sent for. */
  putIn(i = this.lit) {
    const h = this.hand,
      o = this.cart.totes[i],
      a = this.by.get(h.key)
    if (!o || o.state !== 'carted') return this.say(o ? `Tote ${i + 1} is packed already` : `Tote ${i + 1} is empty`, 'warn')
    if (!this.cartNear) return this.say('Your cart is not here', 'warn')
    const loose = !this.room(o, a)
    if (loose && this.loose >= PLAN.loose) return this.say('The cart is full. Take some of it to the bench first', 'warn')
    this.lit = i
    this.enter(o, {loose})
  }
  /** The pack in the hand becomes part of an order. */
  enter(o, how) {
    const h = this.hand,
      right = o.lines.find(l => l.key === h.key && l.got < l.qty && !l.dropped),
      line = right || (h.scanned ? null : this.mistaken(o, h.p))
    o.bag.push({key: h.key, warm: h.warm || 0, scanned: h.scanned, ...(h.dented && {dented: true}), ...how})
    this.hand = null
    if (line) {
      line.got++
      if (line.got >= line.qty) line.state = 'got'
    }
    if (h.p && !h.p.reserve && h.scanned) this.believed.set(h.key, Math.max(0, this.believed.get(h.key) - 1))
    if (!right) this.stats.slips++
    this.tell('picked', {order: o, line, key: h.key, right: !!right, scanned: h.scanned, tote: o.tote, loose: !!how.loose})
    return line
  }
  /** Whether the parcel tube would take what is in the hand. */
  tubeable() {
    const h = this.hand,
      a = h?.type === 'item' && this.by.get(h.key),
      o = this.cart.totes[this.lit]
    if (!a) return {ok: false, why: 'Nothing in your hands'}
    if (o?.state !== 'carted') return {ok: false, why: 'No order for it'}
    if (sizeOf(a) !== 'S') return {ok: false, why: 'Too big for the tube'}
    if (a.temp !== 'ambient') return {ok: false, why: 'Nothing cold in the tube'}
    return {ok: true}
  }
  /** Sends it ahead to the bench for the order of the lit tote: no room on the cart, no walk back to it. */
  tube() {
    const can = this.tubeable()
    if (!can.ok) return can
    const order = this.cart.totes[this.lit],
      line = this.enter(order, {tube: true})
    this.tell('tube', {line, order, state: 'sent'})
    this.in(PLAN.tube.secs, () => this.tell('tube', {line, order, state: 'there'}))
    return {ok: true, line}
  }
  /** The line somebody would think this pack is for: the one whose place is right beside it. */
  mistaken(o, p) {
    if (!p) return null
    let best = null,
      least = 2.2
    for (const l of this.open(o)) {
      const s = this.source(l),
        d = s.l === p.place.l ? Math.hypot(s.x - p.place.x, s.z - p.place.z) : 9
      if (d < least) {
        least = d
        best = l
      }
    }
    return best
  }
  foundEmpty(p) {
    const {a, reserve} = p
    if (!reserve) this.believed.set(a.key, 0)
    const hits = this.cart.totes.flatMap(order =>
      order?.state === 'carted'
        ? this.open(order)
            .filter(l => l.key === a.key)
            .map(line => ({order, line}))
        : [],
    )
    if (!hits.length) return this.say('Nothing there', 'warn')
    const {order, line} = hits[0],
      back = !reserve && a.lane && this.ledger.of(a.key).reserve > 0,
      other = this.instead(line)
    for (const h of hits) h.line.state = 'out'
    this.stats.empty++
    this.tell('empty', {order, line})
    const each = (what, f) => ({...what, then: () => hits.forEach(h => f(h.line, h.order))})
    const options = [
      back &&
        each({id: 'reserve', label: `Fetch it from stock control, ${a.lane.label}`}, l => {
          l.from = 'reserve'
          l.state = 'open'
        }),
      other && !line.asked && each({id: 'swap', label: `Offer ${this.name(other)}`}, (l, o) => this.swap(o, l)),
      each({id: 'drop', label: 'Leave it out'}, (l, o) => this.leaveOut(o, l)),
    ].filter(Boolean)
    this.ask({title: `No ${a.name} here`, options, at: {l: p.place.l, stand: [this.me.x, this.me.z]}})
  }
  /** A question with answers on 1 to 4. Walking away leaves it unanswered. */
  ask({title, options, at, code}) {
    this.choice = {
      title,
      code,
      at: at || {l: this.me.l, stand: [this.me.x, this.me.z]},
      right: options[0].id,
      options,
      on: id => {
        const o = options.find(q => q.id === id)
        this.choice = null
        o.then()
      },
    }
  }
  /** Something like it that the computer believes is there. */
  instead(line) {
    const a = this.by.get(line.key)
    return this.world.addresses
      .filter(b => b.key !== a.key && b.l === a.l && b.temp === a.temp && this.believed.get(b.key) > this.claimed(b.key))
      .sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]?.key
  }
  swap(o, line) {
    const other = !line.asked && this.instead(line)
    if (!other) return this.say('Nothing like it nearby', 'warn')
    line.asked = true
    if (this.rng.next() < PLAN.swapYes) {
      line.key = other
      line.from = 'shelf'
      line.state = 'swapped'
      this.chosen = {order: o, line}
      this.hear(o.guest, `${this.name(other)}? Go on then.`)
    } else {
      line.state = 'out'
      this.hear(o.guest, `${this.name(other)}? No. No, thank you.`)
    }
  }
  /** The guest is told, so it costs little. A melted or dented thing is taken out and may be picked again. */
  leaveOut(o, line) {
    const spoiled = o.bag.find(b => b.key === line.key && (b.melted || b.dented))
    if (spoiled) {
      o.bag.splice(o.bag.indexOf(spoiled), 1)
      this.ledger.spoil(line.key, 1)
      line.got--
      line.state = 'open'
      o.melt = this.warmest(o)
      return
    }
    line.dropped = true
    line.state = 'dropped'
    if (this.chosen?.line === line) this.chosen = null
    this.smileBy(PLAN.smile.out, 'Left out')
  }
  /** Give an order back. Others put the things away. */
  giveBack(no) {
    const o = this.offers.find(q => q.no === no)
    if (o) return this.letGo(o, true)
    const q = this.orders.find(q => q.no === no && q.state === 'carted')
    if (!q) return
    this.smileBy(PLAN.smile.gaveBack, 'Gave an order back')
    this.crewBy(this.anyCrew(), -0.03, 'Your order landed on them')
    this.away(q)
    q.state = 'missed'
    this.stats.gaveBack++
    this.tell('lost', {order: q, why: 'refused'})
  }
  /** Everything in an order goes back to stock control, and its tote is free. */
  away(o) {
    for (const b of o.bag) b.melted ? this.ledger.spoil(b.key, 1) : this.ledger.toReserve(b.key, 1)
    for (const f of this.fallen) if (f.order === o) this.ledger.toReserve(f.key, 1)
    this.fallen = this.fallen.filter(f => f.order !== o)
    o.bag = []
    if (this.hand?.type === 'order') this.dropBag(o)
    if (o.tote >= 0) this.cart.totes[o.tote] = null
    o.tote = -1
    for (const p of o.parts) p.at = 'gone'
  }
}
