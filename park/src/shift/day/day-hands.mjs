// What E does here, and everything else a hand can do. here() is asked for the prompt and by act('use'), so the two never disagree.
import {LEVEL, near} from '../sim/work-terms.mjs'
import {PLAN} from './day-plan.mjs'
import {ready} from './day-orders.mjs'
import {tidyHere} from './day-tidy.mjs'
import {DayTrouble} from './day-trouble.mjs'

const PACKING = ['Fold', 'Tape', 'Label']

export class DayHands extends DayTrouble {
  /** {verb, text, then} for E at this spot, or null. Worked out once a step. */
  here() {
    if (this.hereAt !== this.n) {
      this.hereAt = this.n
      this.hereIs = this.done || this.ride || this.busy || this.me.ramp ? null : this.lookAround()
    }
    return this.hereIs
  }
  lookAround() {
    if (this.closed) return {verb: 'Clock out', text: 'and go home', then: () => this.clockOut()}
    const {me, hand, cart, world} = this,
      at = (s, r) => near(me, s.l, s.stand, r)
    if (this.toy) return {verb: PACKING[Math.min(2, this.toy.got | 0)], text: this.toy.label, then: () => this.tap()}
    if (this.choice) return null // 1 to 4 answers it
    if (!this.clocked) return at(this.site, 2.9) ? {verb: 'Clock in', text: 'and put your cuff on', then: () => this.clockIn()} : null
    const spot = this.spots.find(s => near(me, s.l, [s.x, s.z], s.r || 1.4) && (!s.when || s.when(this)))
    if (spot?.first) return this.at(spot)
    if (hand?.type === 'order') return this.withBags(at)
    if (hand?.leftover) return tidyHere(this)
    if (hand?.type === 'item') return this.withPack()
    if (this.cartNear) {
      const shelf = world.of('stage').find(s => at(s, 2.1) && this.toStage(s.temp).length)
      if (shelf)
        return {
          verb: 'Put on the shelf',
          text: this.toStage(shelf.temp)
            .map(o => o.code)
            .join(', '),
          then: () => this.stageHere(shelf.temp),
        }
      if (world.of('bench').some(b => at(b, 2.2)) && this.toPack())
        return {verb: 'Pack', text: `for ${this.toPack().guest}`, then: () => this.packNext()}
      const bag = this.cart.totes.find(o => o?.state === 'packed' && o.car?.state === 'in' && !o.car.who)
      if (bag) return {verb: 'Take the bag', text: `${bag.code}, bay ${bag.bay.tag} is waiting`, then: () => this.takeBag(bag)}
    }
    const shelf = world.of('stage').find(s => at(s, 1.9) && this.bagsOn(s.temp).length)
    const myCart = !cart.held && near(me, cart.l, [cart.x, cart.z], 2.2) && {verb: 'Take the cart', text: '', then: () => this.grab()}
    // A bag nobody is here for does not come between you and the cart you parked beside its shelf.
    if (shelf && myCart && !this.bagsOn(shelf.temp).some(o => o.car?.state === 'in' && !o.car.who)) return myCart
    if (shelf) return {verb: 'Take a bag', text: `from ${shelf.temp}`, then: () => this.whichBag(shelf.temp)}
    const left = tidyHere(this)
    if (left) return left
    const box = this.fallenHere()
    if (box) return {verb: 'Pick it up', text: this.name(box.key), then: () => this.pickUp(box)}
    if (this.trip.some(o => o.state === 'carted')) {
      const p = this.looking()
      // The sign, not the name: reading it is your job.
      if (p)
        return this.left(p)
          ? {verb: 'Take', text: `from ${this.signOf(p)}`, then: () => this.takePack(p)}
          : {verb: 'Look', text: `${this.signOf(p)} is bare`, then: () => this.takePack(p)}
    }
    if (spot) return this.at(spot)
    const link = this.linkHere()
    if (link) return {verb: 'Ride', text: link.kind === 'lift' ? 'the lift' : 'the stairs', then: () => this.rideWhere(link)}
    if (myCart) return myCart
    if (cart.held && Object.values(this.damage).some(v => v > 0.15) && world.of('carts').some(s => at(s, 2.2)))
      return {verb: 'Swap the cart', text: 'for a straight one', then: () => this.newCart()}
    if (this.phaseId === 'closing' && at(this.site, 2.4) && !this.openWork())
      return {verb: 'Close up', text: 'and see the office', then: () => this.closeUp()}
    return null
  }
  at(s) {
    return {verb: s.verb, text: s.text || '', then: () => s.use(this)}
  }
  signOf(p) {
    return p.reserve ? `bin ${p.place.label}` : `shelf ${this.signs.get(p.a.key).sign}`
  }
  withPack() {
    const h = this.hand,
      wrong = h.scanned && !h.right
    if (h.p && (wrong || !this.cartNear) && near(this.me, h.p.place.l, h.p.place.stand, 2.2))
      return {verb: 'Put it back', text: '', then: () => this.putBack()}
    if (!this.cartNear) return null
    const o = this.cart.totes[this.lit]
    if (o?.state === 'carted') return {verb: 'Put it in', text: `tote ${this.lit + 1}, ${o.guest}`, then: () => this.putIn()}
    return {verb: 'Put it back', text: '', then: () => this.putBack()}
  }
  // ---- bags ----
  bagsOn(temp) {
    return this.orders.filter(
      o => (ready(o) || (o.state === 'walking' && this.inHand(o))) && o.parts.some(p => p.at === 'shelf' && p.temp === temp),
    )
  }
  /** Codes only. The cuff says which one goes to which bay. */
  whichBag(temp) {
    const list = this.bagsOn(temp).sort((a, b) => (a.code < b.code ? -1 : 1))
    if (list.length === 1) return this.takeBag(list[0], temp)
    // The cuff and the shelf have the same codes; a guest who is here is never pushed off the list.
    const show = list.slice()
      .sort((a, b) => !!b.bay - !!a.bay || a.comes - b.comes)
      .slice(0, 4)
      .sort((a, b) => (a.code < b.code ? -1 : 1))
    this.ask({title: 'Which bag?', options: show.map(o => ({id: o.no, label: o.code, then: () => this.takeBag(o, temp)}))})
  }
  takeBag(o, temp) {
    if (this.cart.held) this.park()
    for (const p of o.parts) if (p.at === 'cart' || (p.at === 'shelf' && p.temp === temp)) p.at = 'hand'
    if (o.tote >= 0) {
      this.cart.totes[o.tote] = null
      o.tote = -1
    }
    o.state = 'walking'
    if (!this.inHand(o)) {
      const more = this.hand ? [this.hand.order, ...this.hand.more] : []
      this.hand = {type: 'order', order: o, n: o.parts.length, more}
    }
    this.tell('bag', {order: o})
  }
  withBags(at) {
    const all = [this.hand.order, ...this.hand.more],
      car = this.cars.find(c => c.state === 'in' && at(c.bay, 1.9) && c.who !== 'runner')
    if (car)
      return {
        verb: 'Hand it over',
        text: all.map(o => o.code).join(' or '),
        then: () => {
          if (all.length === 1) return this.offerBag(car, all[0])
          this.ask({
            title: `${car.order.guest} shows ${car.order.code}`,
            options: all.map(o => ({id: o.no, label: o.code, then: () => this.offerBag(car, o)})),
          })
        },
      }
    const shelf = this.world.of('stage').find(s => at(s, 1.9))
    if (!shelf) return null
    const missing = all.some(o => o.parts.some(p => p.at === 'shelf' && p.temp === shelf.temp)),
      others = all.length < PLAN.hands.bags && this.bagsOn(shelf.temp).some(o => !all.includes(o))
    if (missing || others) return {verb: 'Take another', text: `from ${shelf.temp}`, then: () => this.whichBag(shelf.temp)}
    return {verb: 'Put it back', text: '', then: () => this.shelveBags()}
  }
  shelveBags() {
    for (const o of [this.hand.order, ...this.hand.more]) {
      for (const p of o.parts) if (p.at === 'hand') p.at = 'shelf'
      o.state = 'staged'
    }
    this.hand = null
  }
  // ---- lifts ----
  linkHere() {
    const {me, cart} = this
    if (this.vehicle !== 'foot') return null
    return this.world.links.find(
      k =>
        k.stops[me.l] &&
        near(me, me.l, k.stops[me.l], cart.held ? 2.1 : 1.35) &&
        !(cart.held && k.kind === 'stair') &&
        this.inSight(k.stops[me.l]),
    )
  }
  /** Nothing solid between you and the spot: a lift is not called through a wall or a locked door. */
  inSight([x, z]) {
    const {me} = this,
      g = this.world.grids[me.l],
      far = Math.hypot(x - me.x, z - me.z)
    // the last half meter is the lift's own sill
    for (let t = 0.1; t < far - 0.5; t += 0.1) if (!g.free(me.x + ((x - me.x) * t) / far, me.z + ((z - me.z) * t) / far)) return false
    return true
  }
  rideWhere(link) {
    const to = Object.keys(link.stops)
      .filter(l => l !== this.me.l)
      .sort((a, b) => this.world.levels[a] - this.world.levels[b])
    if (to.length === 1) return this.board(link, to[0])
    this.ask({title: 'Which floor?', options: to.map(l => ({id: l, label: LEVEL[l], then: () => this.board(link, l)}))})
  }
  /** The crew lift is shared. Somebody who likes you holds the door; somebody who does not lets it close. */
  board(link, to) {
    super.board(link, to)
    if (!link.crew || !this.ride) return
    const {wait, held, shut, again} = PLAN.lift,
      id = this.t >= (this.liftAt || 0) && this.anyCrew(),
      mood = id ? this.mood[id] : 0.5
    if (mood > 0.7) {
      this.ride.until -= held
      this.hear(id, 'Held it for you.')
    } else if (!this.relaxed) this.ride.until += this.rng.range(0, wait)
    if (mood < 0.35) {
      this.ride.until += shut
      this.hear(id, 'Oh. Were you coming?')
    }
    if (mood > 0.7 || mood < 0.35) this.liftAt = this.t + again
  }
  // ---- everything a hand can do; the list is at the top of day.mjs ----
  act(what, value) {
    if (what === 'excuse') return this.excuse(value)
    if (this.done) return
    if (what === 'settings') return this.set(value)
    if (this.closed) return what === 'clockOut' || what === 'use' ? this.clockOut() : undefined
    if (what === 'clockIn') return this.clocked ? undefined : this.clockIn(value)
    const now = {
      offer: () => this.take(value),
      refuse: () => this.giveBack(+value),
      drop: () => (value?.key ? this.withLine(value, (o, l) => this.leaveOut(o, l)) : this.giveBack(+(value?.no ?? value))),
      swap: () => this.withLine(value, (o, l) => this.swap(o, l)),
      reserve: () => this.withLine(value, (o, l) => this.fromReserve(l)),
      line: () => this.pickLine(value),
      ping: () => this.ping(),
      sorry: () => this.sorry(value),
      runner: () => this.callRunner(value),
      reply: () => this.reply(value),
      bell: () => this.tell('bell'),
      back: () => this.comeBack(),
    }[what]
    if (now) return this.clocked || what === 'bell' ? now() : undefined
    if (this.ride || this.busy) return
    this.hereAt = -1
    if (what === 'use') {
      const h = this.here()
      return h ? h.then() : this.choice ? undefined : this.elsewhere?.()
    }
    if (this.toy) return
    if (what === 'choose') return this.number(value)
    if (!this.clocked) return
    if (what === 'take') return this.takeByHand(value)
    if (what === 'scan') return this.scan()
    if (what === 'tote') return this.number(value)
    if (what === 'putBack') return this.hand?.type === 'item' ? this.putBack() : undefined
    if (what === 'mount') return this.mount(value)
    if (what === 'dismount') return this.mount('foot')
    if (what === 'cart') return this.vehicle !== 'foot' ? this.mount('foot') : this.cart.held ? this.park() : this.grab()
  }
  /** 1 to 4: answer the question; else put what you hold in that tote; else light the tote. */
  number(i) {
    if (this.choice) return this.answer(i)
    if (this.hand?.type === 'item') return this.putIn(i)
    if (this.cart.totes[i]) this.lit = i
  }
  answer(id) {
    const c = this.choice,
      o = c.options.find(o => o.id === id) || c.options[id]
    if (o) c.on(o.id)
  }
  withLine({no, key}, then) {
    const o = this.orders.find(o => o.no === no && o.state === 'carted'),
      l = o?.lines.find(l => l.key === key)
    if (l) then(o, l)
  }
  fromReserve(line) {
    if (!this.by.get(line.key).lane) return this.say('Stock control has none', 'warn')
    line.from = 'reserve'
    line.state = 'open'
  }
  /** What a hand reaches for: `key` if it is within reach, else what is looked at. */
  takeByHand(key) {
    if (this.hand) return
    const p = this.looking()
    if (p && (!key || p.a.key === key)) this.takePack(p)
  }
  grab() {
    const c = this.cart
    if (this.hand?.type === 'order') return this.say('Your hands are full of bags', 'warn')
    if (this.vehicle !== 'foot' || !near(this.me, c.l, [c.x, c.z], 2.4)) return
    c.held = true
    c.stand = null
    this.atWork = true
    this.stats.trips++
  }
  park() {
    if (!this.cart.held) return
    this.cart.held = false
    this.cart.stand = [this.me.x, this.me.z]
  }
  ping() {
    if (this.t < this.pingAt) return
    const line = this.now()
    if (!line) return this.say('Nothing to look for', 'info')
    this.pinged = {...line, until: this.t + PLAN.ping.shows}
    this.pingAt = this.t + (this.relaxed ? PLAN.ping.relaxed + PLAN.ping.shows : PLAN.ping.again)
    this.pingFrom = this.t
    this.tell('ping', {line: line.line, order: line.order, until: this.pinged.until})
  }
}
