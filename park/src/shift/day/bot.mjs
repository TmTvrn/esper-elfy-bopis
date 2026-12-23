// A worker that plays a day through the same inputs a person has: a direction to walk, a way to look, and act().
// How good it is can be set, so the tests can ask what a careless day is worth. It drives the tests and a day that plays by itself.
import {makeRng} from '../../../../game/src/core/rng.js'
import {turn} from '../sim/walker.mjs'
import {PLAN} from './day-plan.mjs'

// way: how often it knows the way at once, and again after every wrong shelf; scan: how often it scans; care: how rarely it takes the neighbor or misreads a code;
// greed: orders on one trip; think: seconds before each thing it does; cars: seconds a guest may wait before it drops everything;
// kind: does favors and says sorry; counts: says no to what it cannot finish in time, and carries two bags
export const SKILLS = {
  careful: {way: 0.92, scan: 0.5, care: 0.99, greed: 3, think: 0.35, cars: 50, kind: true, counts: true},
  ordinary: {way: 0.7, scan: 0.25, care: 0.9, greed: 2, think: 0.7, cars: 55, kind: true, counts: false},
  greedy: {way: 1, scan: 0.5, care: 0.99, greed: 4, think: 0.35, cars: 50, kind: true, counts: true},
  careless: {way: 0.45, scan: 0, care: 0.45, greed: 4, think: 0.8, cars: 95, kind: false, counts: false},
  // The same pair of hands, with and without the park in its head.
  knows: {way: 1},
  wanders: {way: 0.3},
}

export class DayBot {
  constructor(day, skill = 'ordinary') {
    this.day = day
    this.skill = {...SKILLS.ordinary, ...(typeof skill === 'string' ? SKILLS[skill] : skill)}
    this.rng = makeRng(day.options.seed * 31 + 7)
    this.wait = 0
  }
  chance(p) {
    return this.rng.next() < p
  }
  /** One step: {x, z, yaw, pitch, run}. Standing on a rolling cart with nothing to do, it brakes. */
  input(dt) {
    const {ride} = this.day.me,
      way = this.next(dt)
    return ride.on && !way.x && !way.z ? {...way, z: -1} : way
  }
  next(dt) {
    const d = this.day,
      {me} = d,
      idle = {x: 0, z: 0, yaw: me.yaw, pitch: me.pitch}
    this.wait -= dt
    this.cuff()
    if (d.ride || d.busy) return idle
    if (d.toy) {
      if (this.pause(0.3)) d.act('use')
      return idle
    }
    if (d.choice) {
      if (this.pause()) this.answer(d.choice)
      return idle
    }
    if (d.phaseId === 'break') {
      if (d.t - d.phaseFrom > 25) d.act('back')
      return idle
    }
    const goal = this.goal()
    if (!goal?.at) return idle
    return this.go(goal, dt) || idle
  }
  /** True once the thinking time is over; starts the next one. */
  pause(secs = this.skill.think) {
    if (this.wait > 0) return false
    this.wait = secs
    return true
  }
  // ---- what it does on the cuff while it walks ----
  cuff() {
    const d = this.day
    if (!d.clocked || d.n % 45) return
    const free = d.cart.totes.filter(o => !o).length,
      fresh = !d.cart.totes.some(o => o && (o.state === 'packed' || d.open(o).length < o.lines.length)),
      m = d.messages.find(m => m.reply)
    if (m && d.t - m.t > 3) d.act('reply', this.skill.kind ? 0 : m.reply.length - 1)
    for (const o of d.offers.slice()) {
      const room = 4 - d.cart.totes.filter(o => !o).length < this.skill.greed
      if (o.flash ? free > 0 && this.skill.care > 0.6 : room && (fresh || this.skill.greed > 3) && (!this.skill.counts || this.canDo(o)))
        d.act('offer', o.no)
    }
    if (d.phaseId === 'break') return
    const car = d.yours()[0]
    if (!car || d.waited(car) < 40) return
    if (d.t > d.callAt && this.skill.kind && d.mood[d.friend()?.id] > PLAN.call.least + 0.05) d.act('runner', car.order.no)
    else if (d.waited(car) > PLAN.car.tapping + 30 && d.sorries && this.skill.kind) d.act('sorry', car.order.no)
  }
  /** Time enough for this one after everything that is on the cart already? */
  canDo(o) {
    const d = this.day,
      all = [...d.trip, o],
      lines = all.reduce((n, q) => n + d.open(q).length, 0),
      far = Math.max(...o.lines.map(l => d.far(d.by.get(l.key))))
    return o.due - d.t > 35 + lines * 11 + (far * 2) / 5
  }
  // ---- what next ----
  goal() {
    const d = this.day,
      h = d.hand,
      car = d.clocked && d.yours()[0]
    if (h?.type === 'item' && !h.leftover && d.cartNear) {
      this.stow(h)
      return null
    }
    // Two bags on one walk, when a second guest is here for one from the same shelf.
    if (this.skill.counts && car && h?.type === 'order' && !h.more.length) {
      const at = car.order.parts.length === 1 && d.stage(car.order.parts[0].temp)
      if (at && at.l === d.me.l && Math.hypot(at.stand[0] - d.me.x, at.stand[1] - d.me.z) < 3) return {key: 'two' + car.order.no, at}
    }
    // A car nobody has: go when it has waited long enough, sooner with an empty cart, later for an order the others picked.
    if (car && !h && d.waited(car) > this.skill.cars + (car.order.theirs && d.trip.length ? 30 : 0)) {
      const p = car.order.parts.find(p => p.at === 'shelf')
      return {key: 'bag' + car.order.no, at: d.stage(p.temp)}
    }
    // Who counts takes a finished order to the bench before its guest is here, and gets the rest later.
    if (this.skill.counts && !h && d.cart.held && !d.trip.some(o => o.state === 'packed')) {
      const o = d.toPack()
      if (o && !d.open(o).length && o.due - d.t < 60) return {key: 'pack' + o.no, at: d.closest('bench')}
    }
    const w = d.want()
    if (w.idle || w.choose || (w.tidy && !this.skill.kind)) return null
    const key = w.verb + (w.line ? w.line.line.key + w.line.line.from + w.line.line.got : w.at.l + w.at.x.toFixed(1) + w.at.z.toFixed(1))
    return {key, at: w.at, line: w.line}
  }
  /** With a pack in the hand: scan it or trust it, and into a tote. */
  stow(h) {
    const d = this.day
    if (!this.pause()) return
    if (!h.scanned && !h.checked) {
      h.checked = true
      if (this.chance(this.skill.scan)) return d.act('scan')
    }
    // The sign gets read this time.
    if (h.scanned && !h.right) {
      this.key = null
      this.read = true
      return d.act('putBack')
    }
    const line = d.now()
    if (!h.scanned && line && this.chance(this.skill.care)) d.act('tote', line.order.tote)
    else d.act('use')
    // No room for it: back on the shelf, and the guest is told.
    if (d.hand !== h) return
    d.act('putBack')
    if (line) d.act('drop', {no: line.order.no, key: line.line.key})
  }
  answer(c) {
    const d = this.day,
      {care} = this.skill,
      has = id => c.options.some(o => o.id === id)
    if (has('wait')) {
      const o = d.toPack()
      return d.act('choose', o && d.open(o).some(l => l.state !== 'out') && this.chance(care) ? 'wait' : 'pack')
    }
    if (/^Which floor/.test(c.title)) return d.act('choose', has(this.out) ? this.out : c.options[0].id)
    if (/^No /.test(c.title)) return d.act('choose', c.options[0].id)
    // bags: the one that belongs to the guest who waits longest, unless the letters swim
    const cars = d.cars.filter(k => k.state === 'in').sort((a, b) => d.waited(b) - d.waited(a)),
      here = cars.find(k => k.bay.l === d.me.l && Math.hypot(k.bay.stand[0] - d.me.x, k.bay.stand[1] - d.me.z) < 2),
      mine = c.options.find(o => o.id === here?.order.no) || cars.map(k => c.options.find(o => o.id === k.order.no)).find(Boolean)
    d.act('choose', mine && this.chance(0.5 + care * 0.5) ? mine.id : this.rng.pick(c.options).id)
  }
  // ---- walking ----
  go(goal, dt) {
    const d = this.day
    if (goal.key !== this.key) {
      this.key = goal.key
      this.tries = 0
      this.path = null
      this.aim = goal.at
      // It takes the neighbor when it does not read the sign.
      const read = this.read
      this.read = false
      if (goal.line && !goal.at.label && !read && !this.chance(this.skill.care)) {
        const near = d.world.addresses.filter(a => a.l === goal.at.l && a !== goal.at && Math.hypot(a.x - goal.at.x, a.z - goal.at.z) < 1.4)
        if (near.length) this.aim = this.rng.pick(near)
      }
      this.detour = goal.line && !this.chance(this.skill.way) ? this.astray(goal.at) : null
    }
    const there = this.walk(this.detour || goal.at, dt, goal)
    if (there !== true) return there
    if (!this.detour) return this.reach(goal, dt)
    this.detour = this.chance(this.skill.way) ? null : this.astray(goal.at)
    this.path = null
    return null
  }
  /** Somewhere it is not: another shelf on the way or a little past it. */
  astray(at) {
    const far = a => Math.hypot(a.x - at.x, a.z - at.z),
      list = this.day.world.addresses.filter(a => a.l === at.l && far(a) > 8 && far(a) < 28)
    return list.length ? this.rng.pick(list) : null
  }
  /** True when there; otherwise the input that leads there. */
  walk(at, dt, goal) {
    const d = this.day,
      {me} = d,
      cart = d.cart.held,
      here = at.l === me.l && !me.ramp,
      close = here ? Math.hypot(at.stand[0] - me.x, at.stand[1] - me.z) : 9
    if (here) {
      const arm = goal.line ? (cart ? 1.3 : 0.9) : 1.2
      this.stuck = me.vx ** 2 + me.vz ** 2 < 0.2 ? (this.stuck || 0) + 1 : 0
      if (close < 0.5 || (close < arm + 0.4 && this.stuck > 10) || (close < arm && !goal.line)) return true
    }
    if (!this.path || d.n - this.pathAt > 18 || this.pathL !== me.l || this.pathCart !== cart) {
      const {routes, nav} = d.world,
        route = wide => routes.from(routes.to({l: at.l, x: at.stand[0], z: at.stand[1]}, wide), me, wide)
      let way = route(cart)
      // Hands drive where the route grid sees no room for a cart: then it goes as on foot, or steps back onto open floor.
      if (!way.path.length && cart) way = route(false)
      if (!way.path.length) {
        const out = nav[me.l].stand(me.x, me.z, 4)
        if (out) way = {path: [out]}
      }
      this.path = way.path
      this.link = way.link
      this.pathAt = d.n
      this.pathL = me.l
      this.pathCart = cart
    }
    if (!here && this.link) {
      const s = this.link.stops[me.l]
      if (Math.hypot(s[0] - me.x, s[1] - me.z) < (cart ? 1.8 : 1.1)) {
        this.out = this.link.out
        // Eyes off a shelf that stands beside the lift, or E takes a pack from it.
        if (!d.here() || d.here().verb === 'Take' || d.here().verb === 'Look') return {x: 0, z: 0, yaw: me.yaw, pitch: -1.2}
        if (this.pause()) d.act('use')
        if (d.ride) this.path = null
        return null
      }
    }
    // Wedged in a corner: roll back out of it, further each time it is the same corner, and look for the way again.
    const {spot} = this
    if (!spot || Math.hypot(spot.x - me.x, spot.z - me.z) > 0.8) this.spot = {x: me.x, z: me.z, steps: 0}
    else if (++spot.steps > 70 && !(this.back > d.n)) {
      const {corner} = this,
        again = corner && Math.hypot(corner.x - me.x, corner.z - me.z) < 5
      this.corner = {x: me.x, z: me.z, times: again ? corner.times + 1 : 1}
      this.back = d.n + 45 * Math.min(4, this.corner.times)
      this.spot = null
    }
    if (this.back > d.n) {
      this.path = null
      // Something behind as well: turn on the spot, then push out whichever way it now faces.
      const {times} = this.corner
      if (times % 2 === 0) return {x: 0, z: this.back - d.n > 60 ? 0 : 1, yaw: me.yaw + (this.back - d.n > 60 ? 0.05 : 0), pitch: 0}
      return {x: 0, z: -1, yaw: me.yaw, pitch: 0}
    }
    if (me.ride.on)
      return this.steer(here ? close : this.link ? Math.hypot(this.link.stops[me.l][0] - me.x, this.link.stops[me.l][1] - me.z) : 9)
    const p = this.path.find(q => Math.hypot(q[0] - me.x, q[1] - me.z) > (cart ? 1.1 : 0.8)) || this.path.at(-1)
    if (!p) return null
    const yaw = Math.atan2(p[0] - me.x, p[1] - me.z),
      by = turn(me.yaw, yaw),
      y = me.yaw + Math.sign(by) * Math.min(Math.abs(by), 7 * dt),
      off = turn(y, yaw),
      push = close < 1.2 ? 0.45 : 1
    return {x: Math.sin(off) * push, z: Math.cos(off) * push, yaw: y, pitch: 0, run: close > 3 && Math.abs(by) < 0.6}
  }
  /** On the rolling cart: look further ahead the faster it goes, and brake for bends and for the end. */
  steer(left) {
    const {me} = this.day,
      v = me.ride.speed,
      p = this.path.find(q => Math.hypot(q[0] - me.x, q[1] - me.z) > 1 + v * 0.22) || this.path.at(-1)
    if (!p) return {x: 0, z: -1, yaw: me.yaw, pitch: 0}
    const by = turn(me.ride.way, Math.atan2(p[0] - me.x, p[1] - me.z)),
      most = Math.min(Math.sqrt(Math.max(0, left - 0.9) * 15), 9 - 6.4 * Math.min(1, Math.abs(by) * 1.1))
    return {x: Math.max(-1, Math.min(1, by * 3)), z: v > most ? -1 : 1, yaw: me.yaw, pitch: 0, run: most > 5}
  }
  /** At the spot: look at the thing, then E. */
  reach(goal, dt) {
    const d = this.day,
      {me} = d,
      a = goal.line ? this.aim : goal.at,
      x = a.x - me.x,
      z = a.z - me.z,
      flat = Math.hypot(x, z),
      yaw = flat > 0.05 ? Math.atan2(x, z) : me.yaw,
      pitch = goal.line ? Math.atan2(a.y - d.options.eye, flat || 1) : 0,
      by = turn(me.yaw, yaw),
      look = {x: 0, z: 0, yaw: me.yaw + Math.sign(by) * Math.min(Math.abs(by), 6 * dt), pitch}
    if (Math.abs(by) > 0.03 || !this.pause()) return look
    this.tries++
    // Something is in the way of this one: tell the guest, and go on.
    if (this.tries > 6 && goal.line) d.act('drop', {no: goal.line.order.no, key: goal.line.line.key})
    else if (this.tries > 6) this.key = null
    else d.act('use')
    return look
  }
}

/** Plays the day to its end. each(day) is called after every step. */
export function playDay(day, skill, {each, limit = 60 * 1500} = {}) {
  const bot = new DayBot(day, skill),
    dt = 1 / 60
  while (!day.done && day.n < limit) {
    if (day.closed) day.act('clockOut')
    day.step(dt, bot.input(dt))
    each?.(day)
    day.events.length = 0
  }
  return day.summary()
}
