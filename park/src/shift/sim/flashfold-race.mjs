// Order 4471, the FLASHFOLD race, on the park's floor. The rules are the gray store's own (game/src/game/order.js):
// a guest reaches the last ◆ after 12 seconds, then it is reserve; stage it, and be at the right bay within 30.
import {Order} from '../../../../game/src/game/order.js'
import {Shift} from './shift.mjs'
import {SPEED} from './walker.mjs'
const near = (m, s, r) => Math.hypot(m.x - s[0], m.z - s[1]) <= r
export class Race extends Shift {
  constructor(world, options = {}) {
    super(world, {...options, mode: '4471', length: Infinity, late: 30})
    this.race = new Order()
    this.tasks = []
    this.bins = []
    this.job = this.orders[0] && {id: 'race', type: 'race', title: 'Order 4471'}
  }
  schedule() {
    this.agenda = []
    const w = this.world,
      n = w.nav[0],
      from = w.of('stage')[0],
      F = w.routes.to({l: from.l, x: from.stand[0], z: from.stand[1]}).F[from.l]
    // The display stands on open floor of the entrance court, and the run starts as far from it as twelve seconds allow with a little to spare.
    const e = w.eye,
      room = (x, z) => n.clear[n.at(x, z)] > 1.9
    let at = null
    for (let r = e.r + 2; !at && r < e.r + 22; r += 0.5)
      for (let a = -0.5; a <= 0.5 && !at; a += 0.1) {
        const x = e.x - 14 + r * Math.sin(a),
          z = e.z - r * Math.cos(a)
        if (n.at(x, z) >= 0 && room(x, z) && room(x + 1.1, z) && room(x - 1.1, z) && w.routes.cost(F, '0', [x, z - 1.2]) < Infinity)
          at = [x, z]
      }
    at ??= n.easy(e.x, e.z - e.r - 4, 8)
    const face = (side, key, name) => ({
      key,
      name,
      maker: 'Flashfold',
      l: '0',
      x: at[0] + 0.54 * side,
      z: at[1] - 0.4,
      y: 1.25,
      w: 0.4,
      h: 0.5,
      nx: 0,
      nz: -1,
      stand: n.easy(at[0] + 0.54 * side, at[1] - 1.5, 1.2) || [at[0] + 0.54 * side, at[1] - 1.4],
      size: [260, 340, 120],
      temp: 'ambient',
      zone: '',
      race: true,
    })
    this.display = {x: at[0], z: at[1], l: '0'}
    this.target = face(1, 'race/diamond', 'Flashfold ◆ Diamond')
    this.decoy = face(-1, 'race/circle', 'Flashfold ● Circle')
    this.shelves = [this.target, this.decoy]
    this.by = new Map([...this.by, [this.target.key, this.target], [this.decoy.key, this.decoy]])
    const lane = w.addresses
      .filter(a => a.lane)
      .sort((a, b) => w.routes.cost(F, '0', a.lane.stand) - w.routes.cost(F, '0', b.lane.stand))[0]?.lane
    this.reserve = lane && {...lane, label: lane.label + ' ◆'}
    this.stop = from
    this.bay = w.of('bay')[2] || w.of('bay')[0]
    const f = n.field([this.target.stand], false),
      reach = SPEED.run * 7.5
    let best = null // on the guests' side, east of the crew doors
    for (let c = 0; c < f.length; c += 7)
      if (f[c] < reach && f[c] > reach - 1.5 && n.clear[c] > 0.7 && n.x(c) > -39) {
        const d = Math.abs(n.x(c) - this.target.x) + Math.max(0, n.z(c) - at[1]) * 3
        if (!best || d < best[0]) best = [d, c]
      }
    const s = best ? [n.x(best[1]), n.z(best[1])] : this.target.stand
    Object.assign(this.me, {l: '0', x: s[0], z: s[1], y: w.levels[0], yaw: Math.atan2(this.target.x - s[0], this.target.z - s[1])})
    this.shopperFrom = n.stand(at[0] + 13, at[1] - 5, 6) || [at[0] + 8, at[1] - 3]
    const o = {
      no: 4471,
      guest: 'Order 4471',
      code: '471',
      temp: 'ambient',
      lines: [{key: this.target.key, ask: this.target.key, qty: 1, got: 0, from: 'shelf'}],
      made: 0,
      due: 12,
      state: 'waiting',
      tote: -1,
      bay: null,
      parts: [],
    }
    this.orders.push(o)
  }
  get phase() {
    return 'Order 4471'
  }
  get hour() {
    return 11
  }
  clock() {
    return `${Math.floor(this.t / 60)}:${String(Math.floor(this.t % 60)).padStart(2, '0')}`
  }
  jobs() {
    return [{id: 'race', type: 'race', title: 'Order 4471', score: 0}]
  }
  think() {
    this.job = {id: 'race', type: 'race', title: 'Order 4471'}
  }
  shorts() {}
  step(dt, input) {
    if (this.done) return
    const won = this.race.shopperWon
    super.step(dt, input)
    this.race.tick(dt)
    {
      const m = this.me,
        D = this.display,
        x = m.x - D.x,
        z = m.z - D.z,
        a = 1.45,
        b = 0.66
      if (m.l === D.l && Math.abs(x) < a && Math.abs(z) < b) {
        if (a - Math.abs(x) < b - Math.abs(z)) m.x = D.x + Math.sign(x || 1) * a
        else m.z = D.z + Math.sign(z || -1) * b
      }
    } // the stand is solid
    if (this.race.shopperWon && !won) {
      this.say('A guest took the last ◆. Reserve has one', 'warn')
      this.g = null
      this.orders[0].due = Infinity
    }
    const c = this.cars[0]
    if (c && this.race.phase === 'bay') c.at = this.t - this.race.pickupElapsed
  }
  want() {
    const p = this.race.phase,
      o = this.orders[0],
      line = {order: o, line: o.lines[0]}
    if (p === 'shelf')
      return {
        text: 'Get the ◆ Flashfold before the guest does',
        where: 'Entrance',
        verb: 'Scan',
        tip: 'The ◆ is on the right of the stand.',
        at: this.target,
        line,
        act: () => {
          const d = this.off(this.decoy) < this.off(this.target),
            r = this.race.scan(d ? 'decoy' : 'shelf')
          if (r === 'wrong') {
            this.stats.slips++
            this.say('That is the ● Circle. You need ◆', 'bad')
          } else if (r === 'correct') this.taken()
        },
      }
    if (p === 'reserve')
      return {
        text: 'Get the ◆ from reserve ' + this.reserve.label,
        where: 'Stock control',
        verb: 'Scan',
        at: this.reserve,
        line,
        act: () => {
          if (this.race.scan('reserve') === 'correct') this.taken()
        },
      }
    if (p === 'stage')
      return {
        text: 'Scan it at the staging shelf',
        where: 'Staging',
        verb: 'Scan',
        tip: 'Scan the shelf edge. The label prints by itself.',
        at: this.stop,
        act: () => {
          if (this.race.scan('stage') !== 'correct') return
          o.state = 'walking'
          o.bay = this.bay
          this.hand = {type: 'order', order: o}
          const c = {order: o, bay: this.bay, at: this.t, state: 'in', hue: 3}
          o.car = c
          this.cars.push(c)
          this.say(`Bay ${this.bay.tag}. Thirty seconds`, 'car')
        },
      }
    if (p === 'bay')
      return {
        text: `Take it to bay ${this.bay.tag}`,
        where: 'Drive up',
        verb: 'Hand it over',
        tip: 'Only bay 3 will do.',
        at: this.bay,
        act: () => {
          if (this.race.scan('bay') !== 'complete') return
          this.hand = null
          o.state = 'done'
          o.lines[0].got = 1
          this.stats[this.race.pickupElapsed <= 30 ? 'onTime' : 'late']++
          const c = o.car
          c.state = 'out'
          c.left = this.t
          this.say('Order 4471 is out of the door', 'good')
          this.ended = this.t
        },
      }
    return {text: 'Done', idle: true}
  }
  taken() {
    const l = this.orders[0].lines[0]
    this.hand = {type: 'item', key: this.target.key, n: 1, order: this.orders[0], line: l}
    this.orders[0].state = 'carted'
    this.orders[0].due = Infinity
    this.say('Flashfold ◆', 'scan')
  }
  act(what, value) {
    if (what === 'cart') return
    if (what === 'use' && this.race.phase === 'bay' && !near(this.me, this.bay.stand, 1.35)) {
      const b = this.world.of('bay').find(b => near(this.me, b.stand, 1.35))
      if (b) {
        this.race.scan('wrongBay')
        this.stats.slips++
        this.say(`This is bay ${b.tag}. The order goes to bay ${this.bay.tag}`, 'bad')
        return
      }
    }
    super.act(what, value)
    if (this.ended && !this.done) this.done = true
  }
  summary() {
    return {
      mode: '4471',
      seconds: +this.race.elapsed.toFixed(1),
      slips: this.race.mistakes,
      reserve: this.race.shopperWon,
      pickup: +this.race.pickupElapsed.toFixed(1),
      onTime: this.race.pickupElapsed <= 30,
      metres: Math.round(this.me.walked),
      handed: 1,
      orders: 1,
    }
  }
}
