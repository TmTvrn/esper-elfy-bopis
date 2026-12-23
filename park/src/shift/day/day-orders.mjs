// Orders: what the computer believes is on the shelves, what guests ask for, what is on offer and what you take.
import {Shift} from '../sim/shift.mjs'
import {Ledger} from '../sim/stock-ledger.mjs'
import {LETTERS} from '../sim/work-terms.mjs'
import {OTHERS, REGULARS} from '../guests/regulars.mjs'
import {PLAN, WEEK} from './day-plan.mjs'
import {nameShelves} from './shelf-signs.mjs'

export const TEMPS = ['frozen', 'chilled', 'ambient'],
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
      together: 0, // how many others were on the cart with it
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
      secs =
        (p.base + p.perMeter * 2 * far + p.perUnit * this.units(o) + p.perOrder * this.trip.length) *
        plan.slack *
        this.ease *
        (flash ? p.flash : 1)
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
    // Nobody sets off for a park that is shut.
    o.comes = Math.max(this.t + PLAN.comes.near, Math.min(o.due + this.rng.range(from, to), this.shutAt + PLAN.comes.lastIn))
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
    for (const q of this.trip) q.together = Math.max(q.together, this.trip.length - 1)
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
}
