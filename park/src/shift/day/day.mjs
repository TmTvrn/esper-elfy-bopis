// One working day, as rules. It grew out of the shift: the ledger, the shelves, the packing and the walking are the same.
// What is new is in this folder: who works today, orders you choose, cars that will not wait, and what it all costs.
import {Shift} from '../sim/shift.mjs'
import {createDriver} from '../drive/index.mjs'
import {viewOf} from './view.mjs'

export class Day extends Shift {
  constructor(world, options = {}) {
    super(world, {...options, mode: 'day'})
    this.vehicle = this.cart.held ? 'cart' : 'foot'
    this.driver = createDriver(world)
    this.driver.reset(this.me, this.vehicle)
    this.load = 0 // how full and heavy the cart is, 0..1
    this.damage = null // {front, left, right, wheel}, 0..1 each
    this.bodies = null // (l, x, z, r) => people near there
  }
  /** Something happened. Every part hears of it. */
  tell(kind, data = {}) {
    this.events.push({kind, t: this.t, ...data})
  }
  /** One step of the feet, or of what they stand on. */
  move(input, dt) {
    const {load, damage, bodies} = this,
      vehicle = this.cart.held ? 'cart' : this.vehicle === 'cart' ? 'foot' : this.vehicle
    const contacts = this.driver.step(this.me, input, dt, {vehicle, load, damage, bodies, lines: this.world.lines})
    for (const [kind, data] of this.driver.news()) this.tell(kind, data)
    for (const c of contacts) this.hit(c)
  }
  /** The driving model touched something. The rules say what it costs, the pictures what it looks like. */
  hit(contact) {
    this.tell('hit', {contact, force: contact.speed > 7 ? 'crash' : contact.speed > 4 ? 'knock' : 'brush'})
  }
  view() {
    return viewOf(this)
  }
}
