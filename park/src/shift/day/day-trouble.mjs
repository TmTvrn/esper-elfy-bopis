// What it costs: the Smile Score, knocks and crashes and their bills, a dented cart, what you ride, and the bits of the day worth telling.
import {turn} from '../sim/walker.mjs'
import {near} from '../sim/work-terms.mjs'
import {PLAN, TROUBLE} from './day-plan.mjs'
import {DayGuests} from './day-guests.mjs'
import {clamp} from '../../core/math.mjs'

const NAMES = {
  shelf: 'a shelf',
  display: 'a display',
  prop: 'something that was not in the way yesterday',
  cart: 'a parked cart',
  wall: 'a wall',
}

const KNOCKED = ['shelf', 'display', 'prop']

export class DayTrouble extends DayGuests {
  setTrouble() {
    this.smile = PLAN.smile.start
    this.bills = [] // {what, id, cost}
    this.incidents = []
    this.damage = {front: 0, left: 0, right: 0, wheel: 0}
    this.bumped = new Map()
    this.story = []
    this.spree = 0
    this.longest = 0 // orders in a row that were right and on time
    this.fastest = null
  }
  smileBy(by, why) {
    if (this.relaxed && by < 0) by *= 0.5
    const was = this.smile
    this.smile = clamp(
      was +
        by *
          (by > 0 ? (100 - was) / PLAN.smile.climb : Math.max(PLAN.smile.least, Math.min(1, (was / PLAN.smile.soft) ** PLAN.smile.softer))),
      0,
      100,
    )
    if (Math.abs(this.smile - was) > 0.01) this.tell('smile', {score: this.smile, by: this.smile - was, why})
  }
  /** Something worth telling tonight; the heaviest three are told. */
  remember(weight, text) {
    this.story.push({weight, t: this.t, clock: this.clock(), text})
  }
  get moments() {
    const seen = new Set()
    return [...this.story, ...this.quietPride()]
      .sort((a, b) => b.weight - a.weight || b.t - a.t)
      .filter(m => !seen.has(m.text) && seen.add(m.text))
      .slice(0, 3)
      .sort((a, b) => a.t - b.t)
      .map(({clock, text}) => ({clock, text}))
  }
  /** For a day on which little went wrong: what was good about it. */
  quietPride() {
    const {stats, fastest} = this,
      say = (weight, t, clock, text) => ({weight, t, clock, text}),
      out = []
    if (this.longest > 2) out.push(say(3.5, this.t, this.clock(), `${this.longest} orders in a row, every one right and on time`))
    if (fastest)
      out.push(say(3, fastest.t, fastest.clock, `${fastest.guest}’s order, from your cuff to the shelf in ${fastest.secs} seconds`))
    if (stats.fullest > 2)
      out.push(
        say(2.5, stats.fullestAt, this.clock(stats.fullestAt), `${stats.fullest} orders on one cart, and it still went round corners`),
      )
    if (this.me.walked > 1500)
      out.push(say(1, this.t, this.clock(), `You covered ${(this.me.walked / 1000).toFixed(1)} kilometers without leaving the building`))
    return out
  }
  // ---- crashes ----
  /** The driving model touched something. The rules say what it costs, the pictures what it looks like. */
  hit(contact) {
    const {what, id} = contact,
      key = what + (id ?? ''),
      last = this.bumped.get(key),
      power = Math.abs(contact.speed) * (TROUBLE.weight[this.riding] || 1),
      force = power >= TROUBLE.crash ? 'crash' : power >= TROUBLE.knock ? 'knock' : 'brush'
    // Leaning on a wall is one touch, not sixty a second; only something harder counts again.
    if (last && this.t - last.t < TROUBLE.again && power <= last.power * 1.3) {
      if (force === 'brush') last.t = this.t
      return
    }
    this.bumped.set(key, {t: this.t, power})
    // On a break, things are there to be bumped into. People never are.
    if (this.playing && what !== 'person') return this.tell('hit', {contact, force, power, bill: 0, falls: [], rattles: force !== 'brush'})
    // What comes down is told by the list of breakable things, and each thing that falls is paid for.
    const {falls = [], rattles = false} = (KNOCKED.includes(what) && force !== 'brush' && this.world.breakables.knock?.(contact)) || {},
      [smile, bill] = (TROUBLE[what] || TROUBLE.prop)[force],
      cost = what === 'person' ? bill : Math.round(bill * Math.max(1, falls.length * 0.8))
    this.tell('hit', {contact, force, power, bill: cost, falls: falls.map(b => b.id), rattles})
    if (cost)
      this.bills.push({
        what,
        id,
        name: falls[0]?.name || NAMES[what] || (this.person(id)?.name ?? 'A guest'),
        cost,
        ...(what === 'person' && force === 'crash' && {incident: this.incidents.length + 1}),
      })
    if (smile) this.smileBy(smile, what === 'person' ? 'You ran into somebody' : `You hit ${NAMES[what] || NAMES.prop}`)
    if (what === 'person') this.hurt(contact, force)
    else if (force === 'crash')
      this.remember(what === 'wall' ? 2 : 4, `You met ${NAMES[what] || NAMES.prop} at speed. It lost, and so did you`)
    if (force !== 'brush') {
      if (this.riding !== 'cart' || power < TROUBLE.dents) return
      this.dent(contact, power)
      this.shake(contact, force)
    }
  }
  hurt({id, x, z}, force) {
    const who = this.person(id)
    if (who) this.crewBy(id, TROUBLE.mood[force], 'You ran into them')
    if (force === 'brush') return
    this.stats.bumped++
    if (who && force === 'knock')
      this.hear(id, this.rng.pick(['Ow. I am at work, you know.', 'I had soup in that hand.', 'You have a bell. It goes ding.']))
    if (force !== 'crash') return
    const name = who?.name || 'a guest',
      incident = {id: this.incidents.length + 1, who: id ?? null, name, x, z, bill: TROUBLE.person.crash[1]}
    this.incidents.push(incident)
    this.remember(9, who?.boss ? `You launched ${name}, who signs the write-ups` : `You sent ${name} flying. There is a form`)
    this.tell('incident', incident)
    this.in(6, () => this.chat('crash'))
  }
  /** Which corner took it: the push comes from the way the thing stands. */
  dent({nx = 0, nz = 0}, power) {
    const side = turn(this.me.yaw, Math.atan2(-nx, -nz)),
      part = Math.abs(side) < 0.7 ? 'front' : side > 0 ? 'right' : 'left',
      by = (power - TROUBLE.dents) * TROUBLE.dent + 0.05,
      d = this.damage
    d[part] = clamp(d[part] + by)
    this.tell('damage', {part, level: d[part]})
    if (power < TROUBLE.crash || this.rng.next() > 0.6) return
    d.wheel = clamp(d.wheel + TROUBLE.wheel)
    this.tell('damage', {part: 'wheel', level: d.wheel})
  }
  /** What rides on top comes off. */
  shake({nx = 0, nz = 0}, force) {
    for (const o of this.cart.totes)
      for (const b of o?.bag || []) if (!b.tube && this.rng.next() < TROUBLE.goods[force]) this.dentGoods(o, b)
    for (const o of this.cart.totes)
      for (const b of o?.bag.filter(b => b.loose) || []) if (force === 'crash' || this.rng.next() < TROUBLE.falls) this.fall(o, b, nx, nz)
  }
  /** The corner of a box. Whoever it is for will see it; until then a fresh one can take its place. */
  dentGoods(o, b) {
    if (b.dented) return
    b.dented = true
    this.tell('dented', {order: o, line: o.lines.find(l => l.key === b.key) || null, key: b.key})
  }
  fall(o, b, nx = 0, nz = 0) {
    if (this.rng.next() < TROUBLE.goods.fall) this.dentGoods(o, b)
    const m = this.me,
      a = this.rng.range(-0.9, 0.9),
      at = this.world.nav[m.l].stand(m.x + nx * 1.4 - nz * a, m.z + nz * 1.4 + nx * a, 2.5) || [m.x, m.z],
      line = o.lines.find(l => l.key === b.key && l.got > 0)
    o.bag.splice(o.bag.indexOf(b), 1)
    if (line) {
      line.got--
      line.state = 'open'
    }
    this.fallen.push({key: b.key, order: o, dented: b.dented, l: m.l, x: at[0], z: at[1]})
    this.tell('dropped', {line, key: b.key, l: m.l, x: at[0], z: at[1]})
  }
  /** A box on the floor beside you. */
  fallenHere() {
    return this.fallen.find(f => near(this.me, f.l, [f.x, f.z], 1.5))
  }
  pickUp(f) {
    this.fallen.splice(this.fallen.indexOf(f), 1)
    this.hand = {type: 'item', key: f.key, n: 1, p: null, bagged: true, scanned: true, right: true, warm: 0, dented: f.dented}
    if (f.order.tote >= 0) this.lit = f.order.tote
    this.tell('hand', {key: f.key})
  }
  newCart() {
    this.work(3, 'Moving the totes over', () => {
      this.damage = {front: 0, left: 0, right: 0, wheel: 0}
      this.tell('damage', {part: 'front', level: 0})
    })
  }
  // ---- what you ride ----
  /** 'foot', 'cart' while your hands are on it, or what you stand on. */
  get riding() {
    return this.cart.held ? 'cart' : this.vehicle
  }
  mount(id) {
    if (this.vehicle === id) return
    if (this.cart.held) this.park()
    this.vehicle = id // the driver tells of it
  }
  /** Weight on the cart, 0 to 1, for the driving model. */
  get load() {
    const {perLiter, full} = PLAN.weight
    let kg = 0
    for (const o of this.cart.totes) for (const b of o?.bag || []) kg += 0.5 + this.liters(b.key) * perLiter
    return clamp(kg / full)
  }
}
