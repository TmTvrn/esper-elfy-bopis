// Orders: what is on offer, what you put on the cart, what the computer believes is on the shelf, and what is really in the totes.
import {Shift} from '../sim/shift.mjs'
import {Ledger} from '../sim/stock-ledger.mjs'
import {LETTERS, near} from '../sim/work-terms.mjs'
import {OTHERS, REGULARS} from '../guests/regulars.mjs'
import {PLAN, WEEK} from './day-plan.mjs'
import {nameShelves} from './shelf-signs.mjs'

const TEMPS = ['frozen', 'chilled', 'ambient'],
  LONGEST = 1000
export const liters = a => (a.size[0] * a.size[1] * a.size[2]) / 1e6
/** S goes anywhere, M fills a tote quickly, L rides on top. */
export const sizeOf = a => {
  const v = liters(a),
    {small, big, long} = PLAN.sizes
  return v >= big || Math.max(...a.size) / LONGEST > long ? 'L' : v < small ? 'S' : 'M'
}
const FIRST = new Set(WEEK.flatMap(d => d.first || [])) // never missing, or the lesson is lost
export const ready = o => o.state === 'staged',
  ended = o => o.state === 'done' || o.state === 'missed'

export class DayOrders extends Shift {
  /** The shelves hold a little more than their front row, and a few hold nothing although the computer says so. */
  openLedger(addresses, options) {
    const {extra, ghosts} = PLAN.stock,
      stocked = addresses.map(a => ({...a, behind: a.behind + this.rng.int(0, extra)})),
      ledger = new Ledger(stocked, options)
    this.believed = new Map(stocked.map(a => [a.key, a.facings + a.behind]))
    for (const a of addresses)
      if (this.rng.next() < ghosts && !FIRST.has(a.key)) {
        const r = ledger.of(a.key)
        r.front = r.behind = 0
        r.opened = ledger.total(r)
      }
    return ledger
  }
  setOrders() {
    this.offers = []
    this.lit = 0
    this.chosen = null // the line the player picked on the cuff
    this.fallen = [] // boxes on the floor: {key, order, l, x, z}
    this.signs = nameShelves(this.world)
    this.guests = this.names()
  }
  /** Today's guests: every second one is somebody you will come to know. */
  names() {
    const mix = list =>
        list
          .map(name => [this.rng.next(), name])
          .sort((a, b) => a[0] - b[0])
          .map(q => q[1]),
      known = mix(REGULARS.map(r => r.name)),
      others = mix(OTHERS)
    return others.flatMap((name, i) => (known[i] ? [name, known[i]] : [name]))
  }
  name(key) {
    return this.by.get(key).name
  }
  // ---- what is asked for ----
  /** Units open orders still want from the shelf. */
  claimed(key) {
    let n = 0
    for (const o of [...this.orders, ...this.offers])
      if (!ended(o)) for (const l of o.lines) if (l.key === key && !l.dropped) n += l.qty - l.got
    return n
  }
  code() {
    const used = new Set([...this.orders, ...this.offers].map(o => o.code))
    let code
    do code = [0, 0, 0].map(() => LETTERS[this.rng.int(0, LETTERS.length - 1)]).join('')
    while (used.has(code))
    return code
  }
  /** Things that lie close together, from what the computer believes is there. */
  choose({levels, count, cold, small, by}) {
    const {rng} = this,
      free = this.world.addresses.filter(
        a => levels.includes(a.l) && this.believed.get(a.key) > this.claimed(a.key) && (!small || sizeOf(a) !== 'L'),
      )
    if (!free.length) return []
    const frosty =
        rng.next() < cold ? this.world.addresses.filter(a => a.temp !== 'ambient' && this.believed.get(a.key) > this.claimed(a.key)) : [],
      close = by && free.filter(a => a.l === by.l && Math.hypot(a.x - by.x, a.z - by.z) < 24),
      first = rng.pick(frosty.length ? frosty : close?.length > 3 ? close : free),
      out = [first],
      around = this.world.addresses.filter(
        a =>
          a !== first &&
          a.l === first.l &&
          this.believed.get(a.key) > this.claimed(a.key) &&
          (!small || sizeOf(a) !== 'L') &&
          Math.hypot(a.x - first.x, a.z - first.z) < 26,
      )
    while (out.length < count && around.length) out.push(...around.splice(rng.int(0, around.length - 1), 1))
    return out
  }
  make(addresses, more = {}) {
    const lines = addresses.map(a => ({
      key: a.key,
      ask: a.key,
      qty: !more.flash && sizeOf(a) === 'S' && this.rng.next() < 0.22 && this.believed.get(a.key) - this.claimed(a.key) > 1 ? 2 : 1,
      got: 0,
      from: 'shelf',
      state: 'open',
      dropped: false,
    }))
    return {
      no: this.no++,
      guest: this.guests[(this.no - 1) % this.guests.length],
      code: this.code(),
      temp: TEMPS.find(t => addresses.some(a => a.temp === t)),
      lines,
      made: this.t,
      due: Infinity,
      comes: Infinity,
      state: 'waiting',
      tote: -1,
      bay: null,
      parts: [],
      bag: [], // what is really in it: {key, warm, loose, scanned}
      melt: 0,
      flash: false,
      theirs: false,
      ...more,
    }
  }
  units(o) {
    return o.lines.reduce((n, l) => n + (l.dropped ? 0 : l.qty), 0)
  }
  pay(o) {
    const {order, perUnit, flash} = PLAN.pay
    return +((order + perUnit * this.units(o)) * (o.flash ? flash : 1)).toFixed(1)
  }
  /** Monday begins with an order made for learning: the second thing on it has a neighbor that looks much the same. */
  firstOrder() {
    const keys = !this.lastOffer && this.plan.first
    if (!keys || keys.some(k => this.ledger.shelf(k) < 1)) return null
    return keys.map(k => this.by.get(k))
  }
  /** A new order comes to the cuff. Two in a row often lie in the same corner of the park, so taking both is tempting. */
  offer(flash = false) {
    const {plan, rng} = this,
      by = this.lastOffer && rng.next() < 0.55 ? this.by.get(this.lastOffer) : null,
      [least, most] = plan.lines,
      list =
        this.firstOrder() ||
        this.choose({
          levels: plan.levels[this.phaseId] || '012',
          count: flash ? rng.int(1, 2) : rng.int(least, most),
          cold: flash ? 0 : plan.cold,
          small: flash,
          by,
        })
    if (!list.length) return null
    const o = this.make(list, {flash}),
      p = PLAN.promise,
      far = Math.max(...list.map(a => this.far(a))),
      secs = (p.base + p.perMeter * 2 * far + p.perUnit * this.units(o)) * plan.slack * this.ease * (flash ? p.flash : 1)
    this.promise(o, Math.max(flash ? p.leastFlash : p.least, secs))
    o.state = 'offered'
    o.until = this.t + (flash ? PLAN.offer.flashOpen : PLAN.offer.open) * this.ease
    this.lastOffer = list[0].key
    this.offers.push(o)
    if (this.offers.length > PLAN.offer.most) this.letGo(this.offers.find(q => !q.flash) || this.offers[0])
    this.tell(flash ? 'flash' : 'offer', {order: o})
    return o
  }
  promise(o, secs) {
    const {from, to} = PLAN.comes
    o.due = this.t + secs
    o.comes = o.due + this.rng.range(from, to)
  }
  take(no) {
    const o = this.offers.find(q => q.no === +no) || (no == null ? this.offers[0] : null)
    if (!o) return
    const i = this.cart.totes.indexOf(null)
    if (i < 0) return this.say('Four totes, all full. Give one back, or say no', 'warn')
    this.offers.splice(this.offers.indexOf(o), 1)
    if (this.cart.totes.every(q => !q)) this.lit = i
    o.tote = i
    o.state = 'carted'
    o.taken = this.t
    this.cart.totes[i] = o
    this.orders.push(o)
    this.atWork = true
    this.stats.taken++
    if (this.trip.length > this.stats.fullest) {
      this.stats.fullest = this.trip.length
      this.stats.fullestAt = this.t
    }
    this.tell('taken', {order: o, tote: i})
  }
  // ---- the line you are on ----
  source(line) {
    const a = this.by.get(line.key)
    return line.from === 'reserve' && a.lane ? a.lane : a
  }
  open(o) {
    return o.lines.filter(l => l.got < l.qty && !l.dropped)
  }
  /** The chosen line, else the nearest open one. Nearest as the crow flies: the way is yours to know. */
  now() {
    const c = this.chosen
    if (c && c.order.state === 'carted' && c.line.got < c.line.qty && !c.line.dropped) return c
    this.chosen = null
    let best = null,
      least = Infinity
    for (const order of this.cart.totes)
      if (order?.state === 'carted')
        for (const line of order.lines) {
          if (line.got >= line.qty || line.dropped || line.state === 'out') continue
          const s = this.source(line),
            d = Math.hypot(s.x - this.me.x, s.z - this.me.z) + (s.l === this.me.l ? 0 : 60) + (line.from === 'reserve' ? 40 : 0)
          if (d < least) {
            least = d
            best = {order, line}
          }
        }
    return best
  }
  pickLine({no, key}) {
    const order = this.orders.find(o => o.no === no),
      line = order?.lines.find(l => l.key === key)
    if (line) this.chosen = {order, line}
  }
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
    o.bag.push({key: h.key, warm: h.warm || 0, scanned: h.scanned, ...how})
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
  /** The guest is told, so it costs little. A melted thing is thrown away and may be picked again. */
  leaveOut(o, line) {
    const soup = o.bag.find(b => b.key === line.key && b.melted)
    if (soup) {
      o.bag.splice(o.bag.indexOf(soup), 1)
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
  // ---- frozen things ----
  warmest(o) {
    return Math.max(0, ...o.bag.map(b => (this.by.get(b.key).temp === 'ambient' ? 0 : b.warm)))
  }
  warm(dt) {
    const {warm} = PLAN
    if (this.hand?.type === 'item' && warm[this.by.get(this.hand.key).temp]) this.hand.warm += dt / warm[this.by.get(this.hand.key).temp]
    for (const o of this.cart.totes) {
      if (!o || o.temp === 'ambient') continue
      const slow = o.state === 'packed' ? warm.packed : 1,
        was = o.melt
      for (const b of o.bag) {
        const secs = warm[this.by.get(b.key).temp]
        if (secs) b.warm = Math.min(1, b.warm + (dt * slow) / secs)
        if (b.warm >= 1) b.melted = true
      }
      o.melt = this.warmest(o)
      for (const at of [0.4, 0.75, 1]) if (was < at && o.melt >= at) this.tell('soft', {order: o, melt: at})
    }
  }
  // ---- the bench and the staging shelves ----
  /** The order the bench takes next: a finished one before one with gaps, the most urgent first. */
  toPack() {
    return this.cart.totes
      .filter(o => o?.state === 'carted' && o.bag.length)
      .sort((a, b) => !!this.open(a).length - !!this.open(b).length || a.due - b.due)[0]
  }
  packNext() {
    const o = this.toPack(),
      gaps = this.open(o),
      begin = () => {
        this.toy = {
          kind: 'pack',
          order: o,
          label: `Packing for ${o.guest}`,
          got: 1,
          need: PLAN.hands.pack,
          beat: -1,
          from: this.t,
          yaw: this.me.yaw,
          swing: 0,
          way: 0,
          then: () => this.pack(o),
        }
        this.me.vx = this.me.vz = 0
        this.tell('packing', {order: o})
      }
    if (!gaps.length) return begin()
    const many = gaps.length > 1 ? `${gaps.length} things` : this.name(gaps[0].key)
    this.ask({
      title: `${o.guest} is still missing ${many}`,
      options: [
        {id: 'wait', label: 'Not yet', then() {}},
        {id: 'pack', label: 'Pack it as it is', then: begin},
      ],
    })
  }
  pack(o) {
    o.state = 'packed'
    o.parts = TEMPS.filter(t => o.bag.some(b => this.by.get(b.key).temp === t)).map(temp => ({temp, at: 'cart'}))
    this.tell('packed', {order: o})
  }
  /** Bags on the cart that belong on this staging shelf. */
  toStage(temp) {
    return this.cart.totes.filter(o => o?.state === 'packed' && o.parts.some(p => p.at === 'cart' && p.temp === temp))
  }
  stageHere(temp) {
    for (const o of this.toStage(temp)) {
      for (const p of o.parts) if (p.temp === temp) p.at = 'shelf'
      if (o.parts.every(p => p.at !== 'cart')) {
        this.cart.totes[o.tote] = null
        o.tote = -1
        o.state = 'staged'
        o.stagedAt = this.t
        this.howFast(o)
      }
      this.tell('staged', {order: o, temp})
    }
  }
  howFast(o) {
    const secs = Math.round(this.t - o.taken)
    if (secs < (this.fastest?.secs ?? 75)) this.fastest = {t: this.t, clock: this.clock(), guest: o.guest, secs}
  }
  /** An order the others picked and packed: right, complete, and on the shelf. */
  fromTheOthers() {
    const {ledger, rng} = this,
      stock = this.world.addresses.filter(a => a.temp === 'ambient' && a.lane && ledger.of(a.key).reserve > 1),
      n = Math.min(stock.length, rng.int(1, 3)),
      list = []
    while (list.length < n) list.push(...stock.splice(rng.int(0, stock.length - 1), 1))
    if (!list.length) return
    const o = this.make(list, {theirs: true, state: 'staged', temp: 'ambient', parts: [{temp: 'ambient', at: 'shelf'}]})
    for (const l of o.lines) {
      l.qty = 1
      l.got = ledger.fromReserve(l.key, 1)
      l.state = 'got'
      o.bag.push({key: l.key, warm: 0, scanned: true})
    }
    o.stagedAt = this.t
    o.due = this.t + 20
    o.comes = this.t + PLAN.comes.near + rng.range(-6, 10)
    this.orders.push(o)
  }
}
