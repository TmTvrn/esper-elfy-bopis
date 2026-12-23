// One shift as crew. Plain data, 60 steps a second, the same result every time for the same seed and inputs.
// step(dt,input) moves time. act(name,value) is what the player's hands do. guide() says what to do next and where.
import {makeRng} from '../../../../game/src/core/rng.js'
import {Ledger} from './stock-ledger.mjs'
import {walk, cartAt, turn} from './walker.mjs'
import {DEFAULTS, LEVEL, over, near} from './work-terms.mjs'
import {HandActions} from './hand-actions.mjs'

export class Shift extends HandActions {
  constructor(world, options = {}) {
    super()
    const o = (this.options = {...DEFAULTS, ...options})
    this.world = world
    this.rng = makeRng(o.seed)
    this.ledger = this.openLedger(world.addresses, o)
    this.by = new Map(world.addresses.map(a => [a.key, a]))
    const s = world.of('start')[0] || world.of('carts')[0]
    this.me = {l: s.l, x: s.stand[0], z: s.stand[1], y: world.levels[s.l], yaw: s.yaw || 0, pitch: 0, vx: 0, vz: 0, walked: 0, ramp: null}
    // The day starts a few steps from the clock-in machine, to one side of it, with the hall in view.
    this.site = s
    this.clocked = o.mode === '4471' || !world.of('start').length || !o.clockIn
    if (!this.clocked) {
      const nx = s.stand[0] - s.x,
        nz = s.stand[1] - s.z,
        k = Math.hypot(nx, nz) || 1,
        q = world.nav[s.l].easy(s.x + (nx / k) * 3.5 - (nz / k) * o.side, s.z + (nz / k) * 3.5 + (nx / k) * o.side, 1)
      if (q) {
        this.me.x = q[0]
        this.me.z = q[1]
      }
      this.me.yaw = Math.atan2(s.x - this.me.x, s.z - this.me.z) - Math.sign(o.side) * 0.24
    }
    const c = world.of('carts').slice()
      .sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0]
    this.cart = {l: c.l, x: c.x, z: c.z, stand: c.stand, yaw: Math.PI, held: false, totes: [null, null, null, null]}
    this.t = 0
    this.n = 0
    this.orders = []
    this.cars = []
    this.tasks = []
    this.events = []
    this.done = false
    this.hand = null
    this.choice = null
    this.busy = null
    this.ride = null
    this.job = null
    this.pinned = null
    this.line = null
    this.bins = world.of('bin').map((b, i) => ({...b, fill: 0.15 + 0.55 * this.rng.next(), rate: 0.0006 + 0.0005 * this.rng.next()}))
    this.power = []
    this.lights = new Map()
    this.mess = 0
    this.no = 4473
    this.stats = {
      onTime: 0,
      late: 0,
      missed: 0,
      lines: 0,
      right: 0,
      slips: 0,
      scans: 0,
      refills: 0,
      cleaned: 0,
      helped: 0,
      cartons: 0,
      trips: 0,
      power: 0,
    }
    this.schedule()
    this.think()
  }
  openLedger(addresses, options) {
    return new Ledger(addresses, options)
  }
  /** Nothing runs before this: no clock, no orders. */
  clockIn() {
    this.clocked = true
    this.say('Good morning', 'morning')
    if (this.options.mode === 'practice') return void this.order(this.options.pickFrom === 'mixed' ? 3 : 2, true)
    for (const k of this.dusk || []) this.light(k, 1, this.site.stand)
  }
  say(text, tone = 'info', extra) {
    this.events.push({text, tone, ...extra})
  }
  // ---- time ----
  get phase() {
    if (this.options.mode === 'practice') return 'Practice'
    const p = this.t / this.options.length
    return p < 0.1 ? 'Opening' : p < 0.34 ? 'Morning' : p < 0.57 ? 'Afternoon' : p < 0.78 ? 'Rush' : p < 0.87 ? 'Evening' : 'Closing'
  }
  /** Time of day, 0 to 24. The shift is one working day: in before sunrise, out after dark. */
  get hour() {
    return this.options.mode === 'practice' ? 10 : 5.5 + 16 * Math.min(1, this.t / this.options.length)
  }
  clock(t = this.t) {
    if (this.options.mode === 'practice') return 'No clock'
    const m = Math.floor(5.5 * 60 + (t / this.options.length) * 16 * 60),
      h = Math.floor(m / 60)
    return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')}`
  }
  get closing() {
    return this.t > this.options.length * 0.89
  }
  step(dt, input = {}) {
    if (this.done) return
    this.n++
    if (!this.clocked) {
      if (input.yaw != null) this.me.yaw = input.yaw
      if (input.pitch != null) this.me.pitch = input.pitch
      walk(this.world, this.me, input, dt, false)
      return
    }
    this.t += dt
    while (this.agenda.length && this.agenda[0][0] <= this.t) this.agenda.shift()[1]()
    this.body(dt, input)
    // guests pull in when they said they would
    if (this.options.mode === 'practice') {
      const o = this.orders[0]
      if (o?.state === 'staged' && o.due === Infinity) o.due = this.t + 1
    }
    for (const o of this.orders)
      if (!o.bay && this.t >= o.due && !over(o)) {
        if (o === this.ghost) {
          // held for a while, then it goes back on the shelf
          if (o.state === 'staged' && this.t - o.due > 60 && !o.unclaimed) {
            o.unclaimed = true
            this.task({
              type: 'unclaimed',
              site: this.stage(o.parts[0].temp),
              order: o,
              step: 0,
              title: `${o.guest} never came. Put ${o.code} back into stock`,
            })
          }
          continue
        }
        this.arrive(o)
      }
    for (const c of this.cars) {
      if (c.state === 'in' && this.options.mode === 'shift' && this.t - c.at > this.options.patience) {
        c.state = 'out'
        c.left = this.t
        this.miss(c.order)
      }
      if (c.state === 'out' && this.t - c.left > 6) c.state = 'gone'
    }
    for (const b of this.bins) {
      b.fill = Math.min(1.3, b.fill + b.rate * dt)
      if (b.fill > 0.8 && !b.task && !this.closing && this.options.mode === 'shift') {
        if (this.tasks.some(t => t.type === 'bin' && t.state === 'open')) {
          b.fill = 0
          continue
        } // the rest of the crew have this one
        b.task = true
        this.task({
          type: 'bin',
          site: b,
          bin: b,
          step: 0,
          title: `Empty the bin ${b.tag && !/^\d*$/.test(b.tag) ? 'by ' + b.tag : 'on ' + LEVEL[b.l]}`,
        })
      }
      if (b.fill >= 1) this.mess += dt
    }
    for (const t of this.tasks)
      if (t.state === 'open') {
        if (t.type === 'spill') this.mess += dt
        // Nobody works alone. What you leave long enough, someone else on the crew does.
        if (
          this.t - t.made >
            (t.type === 'delivery'
              ? 200
              : t.type === 'power'
                ? t.why === 'open'
                  ? t.site === this.world.of('power')[0]
                    ? 60
                    : 70
                  : t.why === 'close'
                    ? 45
                    : 80
                : 130) &&
          !t.step &&
          this.job?.task !== t
        )
          this.other(t)
      }
    if (this.inboundAt && this.t > this.inboundAt) {
      this.inboundAt = 0
      const n = this.ledger.putAway()
      if (n) this.say(`${n} units put away in stock control`, 'good')
    }
    if (this.n % 30 === 0) {
      this.surge()
      this.shorts()
      this.think()
    }
    // Nobody is sent away at the last minute: the shift runs on a little while a guest still waits for a bag.
    const open = this.orders.some(o => !over(o) && o !== this.ghost)
    if (this.t >= this.options.length && open && this.options.mode === 'shift' && !this.extra) {
      this.extra = true
      this.say('The doors are closed. See the last guests off', 'order')
    }
    if (this.t >= this.options.length + (open ? this.options.overtime : 0)) {
      this.done = true
      for (const o of this.orders)
        if (!over(o)) {
          if (o === this.ghost) this.back(o)
          else this.miss(o, true)
        }
      this.say('Shift over', 'end')
    }
  }
  /** One step of the player: looking, riding a lift, the small play of a job, waiting, or walking, with the cart in front. */
  body(dt, input) {
    if (input.yaw != null) this.me.yaw = input.yaw
    if (input.pitch != null) this.me.pitch = input.pitch
    if (this.ride) {
      if (this.t >= this.ride.until) {
        const {link, to} = this.ride,
          s = link.stops[to],
          f = link.face[to]
        Object.assign(this.me, {l: to, x: s[0], z: s[1], y: this.world.levels[to], vx: 0, vz: 0, yaw: Math.atan2(-f[0], -f[1])})
        this.ride = null
        this.say(LEVEL[to], 'arrive')
      }
    } else if (this.toy) {
      const q = this.toy
      this.me.vx = this.me.vz = 0
      // Side to side, by key, stick or a swing of the view, is one stroke each way.
      const d = turn(q.yaw, this.me.yaw)
      q.yaw = this.me.yaw
      q.swing = Math.sign(d) === Math.sign(q.swing) ? q.swing + d : d
      const way = Math.abs(input.x || 0) > 0.4 ? Math.sign(input.x) : Math.abs(q.swing) > 0.16 ? Math.sign(q.swing) : 0
      if (q.kind === 'strokes' && way && way !== q.way) {
        q.way = way
        this.tap()
      }
      q.away = input.z || (q.kind !== 'strokes' && input.x) ? (q.away || 0) + dt : 0
      if (this.toy && q.away > 0.5) this.toy = null
    } else if (this.busy) {
      this.me.vx = this.me.vz = 0
      if ((input.x || input.z) && this.t - this.busy.from > 0.35) this.busy = null
      else if (this.t >= this.busy.until) {
        const f = this.busy.then
        this.busy = null
        f()
        this.think()
      }
    } else if (!this.choice || input.x || input.z) {
      this.move(input, dt)
      if (this.choice && !this.hand && !near(this.me, this.choice.at.l, this.choice.at.stand, 2.4)) this.choice = null
    }
    if (this.cart.held) {
      const c = cartAt(this.me)
      Object.assign(this.cart, {l: this.me.l, x: c.x, z: c.z, yaw: this.me.yaw + (this.me.swing || 0), y: this.me.y})
    }
  }
  /** One step of the feet. A day at work rides as well: day/day.mjs has its own. */
  move(input, dt) {
    walk(this.world, this.me, input, dt, this.cart.held)
  }
  arrive(o) {
    const free = this.world.of(o.counter ? 'counter' : 'bay')
      .filter(b => !this.cars.some(c => c.bay === b && (c.state === 'in' || (c.state === 'out' && this.t - c.left < 3))))
    if (!free.length) return
    // Two who come together get bays side by side.
    const last = this.cars.at(-1),
      beside = last?.state === 'in' && this.t - last.at < 20 ? last.bay : null
    const c = {
      order: o,
      bay:
        beside && !o.counter
          ? free.sort((a, b) => Math.hypot(a.x - beside.x, a.z - beside.z) - Math.hypot(b.x - beside.x, b.z - beside.z))[0]
          : this.rng.pick(free),
      at: this.t,
      state: 'in',
      hue: this.cars.length,
    }
    o.bay = c.bay
    o.car = c
    this.cars.push(c)
    this.say(`${o.guest} is ${o.counter ? 'at the counter' : 'in bay ' + c.bay.tag}`, 'car', {order: o})
  }
  miss(o, quiet) {
    for (const l of o.lines) {
      if (l.got) {
        this.ledger.toReserve(l.key, l.got)
        l.back = l.got
        l.got = 0
      }
      const open = l.qty - (l.back || 0) - (this.hand?.line === l ? this.hand.n : 0)
      if (open > 0 && !l.dropped) this.ledger.release(l.key, open)
    }
    if (this.hand?.more?.includes(o)) this.hand.more = this.hand.more.filter(q => q !== o)
    if (this.hand?.order === o) {
      const more = this.hand.more || []
      if (this.hand.key && this.hand.type === 'item') {
        this.ledger.toReserve(this.hand.key, this.hand.n)
      }
      this.hand = null
      this.choice = null
      if (more.length) this.carry(more[0], more.slice(1))
    }
    if (o.tote >= 0) this.cart.totes[o.tote] = null
    o.state = 'missed'
    this.stats.missed++
    this.line = null
    if (!quiet) this.say(`${o.guest} could not wait and left`, 'bad', {order: o})
    this.think()
  }
  /** Nobody came for it: every unit goes home to stock control. */
  back(o) {
    for (const l of o.lines) {
      if (l.got) this.ledger.toReserve(l.key, l.got)
      const open = l.qty - l.got - (this.hand?.line === l ? this.hand.n : 0)
      if (open > 0 && !l.dropped) this.ledger.release(l.key, open)
      l.back = l.got
    }
    if (this.hand?.order === o) {
      if (this.hand.type === 'item') this.ledger.toReserve(this.hand.key, this.hand.n)
      this.hand = null
      this.choice = null
    }
    if (o.tote >= 0) this.cart.totes[o.tote] = null
    o.state = 'returned'
  }
  // ---- the end ----
  summary() {
    const s = this.stats,
      due = this.orders.filter(o => ['done', 'missed'].includes(o.state) && !(o === this.ghost)),
      pct = (a, b) => (b ? Math.round((100 * a) / b) : 100)
    const lines = due.flatMap(o => o.lines),
      right = due
        .filter(o => o.state === 'done')
        .flatMap(o => o.lines)
        .filter(l => !l.slip && l.got >= l.qty)
    const shelves = this.world.addresses,
      full = shelves.filter(a => this.ledger.shelf(a.key) > 0)
    const sources = this.bins.length + 1
    const clean = Math.max(0, Math.round(100 * (1 - this.mess / (sources * Math.max(1, this.t))))),
      score = Math.round(
        0.45 * pct(s.onTime, due.length) +
          0.25 * pct(right.length, lines.length) +
          0.15 * clean +
          0.15 * Math.min(100, 14 * (s.refills + s.helped + s.cleaned + (s.chores || 0) + (s.returns || 0) + s.power + s.cartons / 4)),
      )
    return {
      score,
      orders: due.length,
      handed: s.onTime + s.late,
      onTime: pct(s.onTime, due.length),
      rightItems: pct(right.length, lines.length),
      shelvesFilled: pct(full.length, shelves.length),
      refills: s.refills,
      clean: Math.max(0, Math.round(100 * (1 - this.mess / (sources * Math.max(1, this.t))))),
      metres: Math.round(this.me.walked),
      helped: s.helped,
      cartons: s.cartons,
      mode: this.options.mode,
      seconds: Math.round(this.t),
      power: s.power,
      chores: s.chores || 0,
      returns: s.returns || 0,
      slips: s.slips,
      missed: s.missed,
    }
  }
}
