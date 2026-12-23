// The next sensible thing and where it is. Nobody is shown this unless they play relaxed; the tests and the bot live by it.
import {PLAN} from './day-plan.mjs'
import {ready} from './day-orders.mjs'
import {DayHands} from './day-hands.mjs'
import {nextTidy} from './day-tidy.mjs'

export class DayNext extends DayHands {
  /** {text, verb, where, at: {l, x, y, z, stand}} or {text, idle} */
  want() {
    const {cart} = this
    if (!this.clocked) return {text: 'Clock in', verb: 'Clock in', where: 'Crew hall', reach: 2.9, at: {...this.site, y: 1.45}}
    if (this.choice) return {text: this.choice.title, choose: true}
    if (this.hand?.type === 'order') return this.nextWithBags()
    if (this.hand?.leftover) return nextTidy(this)
    if (this.hand?.type === 'item')
      return this.cartNear
        ? {text: `Put it in tote ${this.lit + 1}`, verb: 'Put it in', at: this.spot(this.me)}
        : {text: 'Bring it to your cart', at: this.cartSpot()}
    const car = this.yours()[0]
    if (car && (this.urgent(car) || !this.busyOnShelves())) {
      const at = this.stage(car.order.parts.find(p => p.at === 'shelf').temp)
      return {text: `${car.order.guest} is waiting in bay ${car.bay.tag}`, verb: 'Take a bag', where: 'Staging', at, order: car.order}
    }
    if (!this.trip.length)
      return this.offers.length
        ? {text: 'Take an order on your cuff', idle: true, offer: this.offers[0].no}
        : nextTidy(this) || {text: 'All caught up. Look around', idle: true}
    if (!cart.held && !this.cartNear) return {text: 'Go back to your cart', verb: 'Take the cart', at: this.cartSpot()}
    if (!cart.held) return {text: 'Take the cart', verb: 'Take the cart', at: this.cartSpot()}
    const line = this.nextStop()
    if (line) return line
    return {text: 'All caught up', idle: true}
  }
  busyOnShelves() {
    return this.trip.length > 0
  }
  /** Cars no runner has or is about to have, longest waiting first. */
  yours() {
    const free = this.runners.filter(r => r.state === 'idle' && !(r.off > this.t)).length
    return this.cars
      .filter(c => c.state === 'in' && !c.who && ready(c.order) && c.order.parts.some(p => p.at === 'shelf'))
      .sort((a, b) => this.waited(b) - this.waited(a))
      .slice(free)
  }
  urgent(c) {
    const s = this.stage(c.order.parts[0].temp),
      away = Math.hypot(s.x - this.me.x, s.z - this.me.z) / 5 + (this.me.l === '0' ? 0 : 20)
    return this.waited(c) > PLAN.car.onTime + (c.order.theirs ? 20 : 0) - away
  }
  nextWithBags() {
    const all = [this.hand.order, ...this.hand.more],
      half = all.flatMap(o => o.parts.filter(p => p.at === 'shelf'))[0]
    if (half) return {text: `The ${half.temp} part goes with it`, verb: 'Take a bag', where: 'Staging', at: this.stage(half.temp)}
    const o = all.filter(o => o.car?.state === 'in').sort((a, b) => this.waited(b.car) - this.waited(a.car))[0]
    if (o) return {text: `${o.code} to bay ${o.bay.tag}`, verb: 'Hand it over', where: 'Drive up', at: o.bay, order: o}
    return {text: 'Nobody is here for this yet. Put it back', verb: 'Put it back', where: 'Staging', at: this.stage(all[0].parts[0].temp)}
  }
  /** With the cart: shelves first, then the bench, then staging; a packed bag is staged before the next trip. */
  nextStop() {
    const packed = this.trip.find(o => o.state === 'packed')
    if (packed) {
      const p = packed.parts.find(p => p.at === 'cart')
      return {text: `Put ${packed.code} with the ${p.temp} bags`, verb: 'Put on the shelf', where: 'Staging', at: this.stage(p.temp)}
    }
    const p = this.now()
    if (p) {
      const at = this.source(p.line),
        a = this.by.get(p.line.key)
      return {text: a.name, verb: 'Take', where: this.placeOfLine(p.line).landName, at, line: p}
    }
    const o = this.trip.find(o => o.state === 'carted')
    if (o) return {text: `Pack ${o.guest}’s order`, verb: 'Pack', where: 'Packing bench', at: this.closest('bench')}
  }
  /** Where the cuff says a line is. */
  placeOfLine(line) {
    const a = this.by.get(line.key)
    if (line.from === 'reserve' && a.lane) return {land: 'crew', landName: 'Stock control', level: a.lane.l, shelf: a.lane.label}
    const s = this.signs.get(line.key)
    return {land: s.land, landName: s.landName, level: a.l, shelf: s.sign}
  }
  spot(m) {
    return {l: m.l, x: m.x, z: m.z, y: 1, stand: [m.x, m.z]}
  }
  cartSpot() {
    const c = this.cart,
      stand = c.stand || this.world.nav[c.l].stand(c.x, c.z, 1.8) || [c.x, c.z]
    return {l: c.l, x: c.x, z: c.z, y: 1.1, stand}
  }
  /** For the line on the floor of a relaxed day: {l, x, z, stand, name}, or null when there is nothing to do. */
  target() {
    const w = this.want()
    return w.at ? {l: w.at.l, x: w.at.x, z: w.at.z, stand: w.at.stand, name: w.text} : null
  }
  /** The old guide line and marker ask this. A day shows the shelf for a ping only, and the way only when relaxed. */
  guide() {
    if (this.relaxed && this.lineOn) return super.guide()
    const p = this.pinged
    if (p && this.t < p.until) return {text: '', at: this.source(p.line), line: {order: p.order, line: p.line}}
    return NOTHING
  }
  // The shift's own list of jobs is not used: you decide.
  jobs() {
    return []
  }
  think() {}
  pin() {}
}
const NOTHING = {text: '', idle: true}
