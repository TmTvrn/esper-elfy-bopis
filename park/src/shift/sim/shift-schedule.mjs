// What a shift has in store: the day's agenda of orders, deliveries, spills and floor jobs, and the lights land by land.
// Shift is built up in steps, each a class on top of the one before: this, next-job, hand-actions, shift.
import {CREW, CREWSIDE, GUESTS, LETTERS, over, WORK} from './work-terms.mjs'

export class ShiftSchedule {
  /** The all-lands lever: the park comes up land by land, nearest first. One land stays dark, and somebody has to go. */
  wake() {
    const b = this.lever,
      up = this.world.of('power')
        .filter(p => p !== this.spare)
        .sort(
          (p, q) => Math.hypot(p.x - b.x, p.z - b.z) + (p.l === b.l ? 0 : 30) - Math.hypot(q.x - b.x, q.z - b.z) - (q.l === b.l ? 0 : 30),
        )
    up.forEach((p, i) => this.agenda.push([this.t + 0.5 + i * 0.8, () => this.flip(p, 1)]))
    this.agenda.sort((a, b) => a[0] - b[0])
  }
  // ---- the day ----
  schedule() {
    if (this.options.mode === 'practice') {
      this.agenda = []
      this.waves = []
      return this.clocked ? void this.order(this.options.pickFrom === 'mixed' ? 3 : 2, true) : undefined
    }
    const T = this.options.length / 720,
      q = (this.agenda = []),
      at = (t, f) => q.push([t * T, f])
    // Before the doors open only the crew side has light. The first land is the player's, the rest of the crew do theirs.
    const lands = this.world.of('power'),
      near = lands.slice().sort((a, b) => this.far(a) - this.far(b)),
      mine = near[0],
      spare = near.slice(1)
        .filter(s => s.l !== 'G')
        .at(this.rng.int(0, 1))
    this.light('all', 0, null, true)
    for (const [k, r] of Object.entries(this.world.rooms)) if (CREWSIDE.test(r.p) || r.level === 'B') this.light(k, 1, null, true)
    this.light('underB', 1, null, true)
    this.spare = spare
    const lever = (this.lever = this.world.of('task').find(s => s.word === 'power' && s.land === 'all'))
    if (lever) {
      if (!this.clocked) {
        this.dusk = Object.entries(this.world.rooms)
          .filter(([, r]) => r.level === '0' && CREWSIDE.test(r.p))
          .map(([k]) => k)
          .concat('crew0')
        for (const k of this.dusk) this.light(k, 0.55, null, true)
      }
      at(0.6, () => this.task({type: 'power', site: lever, why: 'all', step: 0, title: 'Wake the park'}))
    } else {
      if (mine) at(1, () => this.switchOn(mine, 'open'))
      near.filter(s => s !== mine && s !== spare).forEach((s, i) => at(16 + i * 9, () => this.flip(s, 1, true)))
    }
    if (spare) at(58, () => this.switchOn(spare, 'open'))
    // Orders come in waves from one part of the park, so one walk fills several totes. The next one waits until the cart is free.
    const wave = (from, n, temp = '') => ({from: from * T, n, temp})
    this.waves = [
      wave(8, 2),
      wave(70, 3),
      wave(140, 3),
      wave(210, 3),
      wave(290, 3, 'chilled'),
      wave(370, 3),
      wave(440, 3, 'frozen'),
      wave(500, 3),
      wave(560, 2),
    ]
    const odd = this.options.rare ?? (this.rng.next() * 3) | 0,
      grin = lands.find(s => s.l === 'G') // two rare evenings, never both
    at(292, () => this.change())
    at(425, () => this.change())
    for (const t of [350, 510]) at(t, () => this.returned())
    if (odd === 1 && spare) at(280, () => this.cut(this.rng.pick(near.filter(s => s.l !== 'G'))))
    if (odd === 2 && grin) at(556, () => this.lastOrder(grin))
    // Closing. Lands go down to their cases behind the last guests, then out. The player closes one of them.
    const last = near.slice().reverse()
      .filter(s => s !== mine)
    last.forEach((s, i) => at(636 + i * 7, () => (s === spare ? this.switchOn(s, 'close') : this.flip(s, 0.25, true))))
    if (mine) at(690, () => this.flip(mine, 0.25, true))
    at(704, () => {
      for (const s of near) if (s !== mine) this.flip(s, 0)
      const c = this.world.of('department').find(d => d.l === '0')
      if (c) {
        this.light(c.tag, 1)
        this.cleaning = c
      }
    })
    for (const t of [130, 385]) at(t, () => this.delivery())
    for (const t of [210, 370, 540]) at(t, () => this.spill())
    for (const t of [150, 320, 480]) at(t, () => this.lost())
    for (let t = 80; t < 600; t += 48) at(t, () => this.chore())
    for (let t = 20; t < 700; t += 11) at(t, () => this.shopper())
    q.sort((a, b) => a[0] - b[0])
  }
  // ---- lights ----
  light(key, value, from, now) {
    this.lights.set(key, value)
    this.power.push({key, value, from, now})
  }
  flip(s, v, said) {
    if (this.lights.get(s.key) === v) return
    this.light(s.key, v, s.stand)
    if (said) this.say(`${this.rng.pick(CREW)} ${v === 1 ? 'opens' : 'closes'} ${s.name}`, 'crew')
  }
  switchOn(s, why) {
    this.task({
      type: 'power',
      site: s,
      why,
      step: 0,
      title: why === 'open' ? `Open ${s.name}` : why === 'close' ? `Close ${s.name}` : `Reset the lights in ${s.name}`,
    })
  }
  cut(s) {
    this.light(s.key, 0, null, true)
    this.out = s
    this.say(`The lights are out in ${s.name}`, 'warn')
    this.switchOn(s, 'cut')
  }
  /** One last order, from a theatre that has already gone dark. */
  lastOrder(s) {
    if ((this.lap || 0) > 170 || this.orders.filter(o => o.state === 'carted' || o.state === 'waiting').length > 1) {
      this.flip(s, 0)
      return
    }
    this.flip(s, 0)
    this.order(1, false, '', 'G')
    const o = this.orders.at(-1)
    if (!o || this.by.get(o.lines[0].key).l !== 'G') return
    o.due = Math.min(this.t + 110, this.options.length - 40)
    o.late = true
    this.late = o
    this.say('The last order is in the Grin Theatre. Your flashlight is on', 'warn')
  }
  /** Units on the shelf that no open order is counting on. */
  loose(a) {
    let n = this.ledger.shelf(a.key)
    for (const o of this.orders)
      if (o.state === 'waiting' || o.state === 'carted') for (const l of o.lines) if (l.key === a.key && !l.dropped) n -= l.qty - l.got
    return n
  }
  /** The next wave, once the cart is free for it. */
  surge() {
    const w = this.waves?.[0],
      busy = this.orders.filter(o => o.state === 'waiting' || o.state === 'carted').length
    if (!w || this.t < w.from || busy) return
    this.waves.shift()
    if (this.late && !over(this.late)) return
    const from = this.orders.length,
      near = this.waves.length % 3 !== 0
    // One place to start from. Far lands come up now and then, and then with a full cart.
    const {rng, ledger} = this,
      free = this.world.addresses.filter(
        a => a.l !== 'G' && ledger.free(a.key) > 0 && this.loose(a) > 0 && a.zone !== this.zone && (!w.temp || a.temp === w.temp),
      ),
      ok = near ? free.filter(a => this.far(a) < 101) : free,
      a = rng.pick(ok.length ? ok : free)
    // Never one that this pair of hands cannot finish: the last walks say how quick they are.
    if (!a || this.t + Math.max(95 + this.far(a) * 0.8, (this.lap || 0) * (0.5 + this.far(a) / 180) + 50) > this.options.length) return
    this.began = this.t
    this.zone = a.zone
    const n = (this.lap || 0) > (this.t > this.options.length * 0.6 ? 135 : 175) ? 2 : w.n
    for (let i = 0; i < n; i++)
      this.order(rng.pick(this.options.pickFrom === 'mixed' ? [3, 3, 3, 4] : [2, 2, 3, 3]), false, i ? '' : w.temp, null, a)
    // They share the walk, so each may take as long as the whole cart needs. Guests come one after another.
    const mine = this.orders.slice(from),
      units = mine.reduce((s, o) => s + o.lines.reduce((s, l) => s + l.qty, 0), 0)
    mine.forEach(
      (o, i) =>
        (o.due = Math.min(
          this.t + Math.max(95 + 12 * units + this.far(a), (this.lap || 0) * 1.25) + i * 5,
          this.options.length - 20 + i * 5,
        )),
    )
  }
  // ---- orders and jobs ----
  order(want, easy, temp, only, by) {
    const {rng, world, ledger} = this,
      open = this.orders.filter(o => !over(o) && o.state !== 'staged' && !o.bay)
    // The other pickers take what this player has no room for.
    if (!only && !by && (open.length >= 3 || (this.cars.filter(c => c.state === 'in').length >= 2 && open.length >= 2))) {
      this.say(`${rng.pick(CREW)} takes the next order`, 'crew')
      return
    }
    const free = world.addresses.filter(a => ledger.free(a.key) > 0 && (this.options.mode !== 'practice' || ledger.shelf(a.key) > 1)),
      cold = temp ? free.filter(a => a.temp === temp) : [],
      all = cold.length ? cold : free,
      deck = only || (easy || rng.next() < 0.62 ? '0' : rng.pick(['1', '1', '2', 'G'])),
      close = r => all.filter(a => a.l === by.l && Math.hypot(a.x - by.x, a.z - by.z) < r && this.loose(a) > 0),
      some = by ? (close(14).length > 4 ? close(14) : close(26)) : all.filter(a => a.l === deck),
      ok = some.length ? some : all
    if (!ok.length) return
    const first = easy ? ok.slice().sort((a, b) => this.far(a) - this.far(b))[rng.int(0, Math.min(18, ok.length - 1))] : rng.pick(ok)
    const n = want || rng.pick(temp ? [2, 3, 3] : [1, 2, 2, 2, 3, 3, 4]),
      lines = [{key: first.key, qty: rng.next() < 0.18 && ledger.free(first.key) > 1 && (!by || this.loose(first) > 1) ? 2 : 1}]
    const more = (temp ? free.filter(a => !by || this.loose(a) > 0) : ok).filter(
      a =>
        a.l === first.l &&
        (a.temp === first.temp || (temp && a.temp === 'ambient')) &&
        a.key !== first.key &&
        Math.hypot(a.x - first.x, a.z - first.z) < (by ? 26 : 45),
    )
    if (temp && n > 1) {
      const near = more
        .filter(a => a.temp !== first.temp)
        .sort((a, b) => Math.hypot(a.x - first.x, a.z - first.z) - Math.hypot(b.x - first.x, b.z - first.z))
        .slice(0, 8)
      if (near.length) lines.push({key: rng.pick(near).key, qty: 1})
    }
    while (lines.length < n && more.length) {
      const [a] = more.splice(rng.int(0, more.length - 1), 1)
      if (!lines.some(l => l.key === a.key)) lines.push({key: a.key, qty: 1})
    }
    for (const l of lines) {
      l.ask = l.key
      l.got = 0
      l.slip = false
      l.from = this.options.pickFrom
    }
    if (this.options.pickFrom === 'mixed') this.split(lines)
    for (const l of lines) ledger.commit(l.key, l.qty)
    const units = lines.reduce((s, l) => s + l.qty, 0),
      lead = 125 + 26 * units + this.far(first) * 0.85
    const used = new Set(this.orders.map(o => o.code))
    let code
    do code = [0, 0, 0].map(() => LETTERS[rng.int(0, LETTERS.length - 1)]).join('')
    while (used.has(code))
    const o = {
      no: this.no++,
      guest: GUESTS[this.orders.length % GUESTS.length],
      code,
      temp: first.temp,
      lines,
      made: this.t,
      due: this.options.mode === 'practice' ? Infinity : Math.min(this.t + lead, this.options.length - 70),
      state: 'waiting',
      tote: -1,
      bay: null,
      parts: [],
    }
    if (this.options.mode === 'shift' && !only) {
      // most guests drive up, some collect at the counter, and once in a while nobody comes
      if (world.of('counter').length && this.orders.length % 9 === 4) o.counter = true
      else if (!this.ghost && this.orders.length >= 3 && this.t < this.options.length * 0.5 && rng.next() < 0.4) this.ghost = o
    }
    this.orders.push(o)
    this.say(
      `New order. ${o.guest}, ${units} item${units > 1 ? 's' : ''}${o.due < Infinity ? `, due ${this.clock(o.due)}` : ''}`,
      'order',
      {order: o},
    )
    // Join the trip under way only if nobody on it is in a hurry.
    if (this.cart.held && this.picking() && !this.trip.some(q => q.due - this.t < 125)) this.load()
  }
  /** Units in stock control that no open order is counting on. */
  stocked(key) {
    let n = this.by.get(key).lane ? this.ledger.of(key).reserve : 0
    for (const o of this.orders)
      if (o.state === 'waiting' || o.state === 'carted')
        for (const l of o.lines) if (l.key === key && l.from === 'reserve' && !l.dropped) n -= l.qty - l.got
    return n
  }
  /** Orders come from stock control. The line it holds least of comes from the public shelf, so every order walks the park. */
  split(lines) {
    const left = l => this.stocked(l.key) - l.qty,
      fits = lines.filter(l => this.loose(this.by.get(l.key)) >= l.qty),
      shelf = (fits.length ? fits : lines).slice().sort((a, b) => left(a) - left(b))[0]
    for (const l of lines) l.from = l !== shelf && left(l) >= 0 ? 'reserve' : 'shelf'
  }
  /** A guest changes their mind: one more thing, or one thing less. Only while there is time to act on it. */
  change() {
    const {rng, ledger} = this,
      o = this.orders.find(
        o =>
          !o.changed &&
          o.state === 'carted' &&
          o.lines.some(l => l.got < l.qty && l.from !== 'reserve' && this.by.get(l.key).l === this.me.l),
      )
    if (!o || o.due - this.t < 70) return
    o.changed = true
    const drop =
      o.lines.length > 1 &&
      o.lines.find(
        l =>
          !l.got &&
          !l.dropped &&
          this.line?.line !== l &&
          this.hand?.line !== l &&
          (this.options.pickFrom !== 'mixed' || l.from === 'reserve'),
      )
    if (drop && rng.next() < 0.35) {
      ledger.release(drop.key, drop.qty)
      o.lines.splice(o.lines.indexOf(drop), 1)
      this.say(`${o.guest} no longer wants ${this.by.get(drop.key).name}`, 'order', {order: o})
    } else {
      const f = this.by.get(o.lines[0].key),
        a = this.world.addresses
          .filter(a => a.l === f.l && a.temp === o.temp && ledger.free(a.key) > 0 && !o.lines.some(l => l.key === a.key))
          .sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z))[0]
      if (!a || o.lines.length > 3) return
      ledger.commit(a.key, 1)
      o.lines.push({
        key: a.key,
        ask: a.key,
        qty: 1,
        got: 0,
        slip: false,
        from: this.options.pickFrom === 'mixed' ? (this.stocked(a.key) > 0 ? 'reserve' : 'shelf') : this.options.pickFrom,
      })
      o.due = Math.min(o.due + 30, this.options.length - 70)
      this.say(`${o.guest} adds ${a.name}`, 'order', {order: o})
    }
    this.g = null
  }
  returned() {
    const b = this.world.of('bench')[0],
      a = this.rng.pick(this.world.addresses.filter(a => a.temp === 'ambient'))
    if (!b || !a) return
    this.task({type: 'return', site: b, key: a.key, opened: this.rng.next() < 0.5, step: 0, title: `Check a returned ${a.name}`})
  }
  /** Metres to push a cart from the packing bench, lifts counted. One field per level, kept for the shift. */
  far(a) {
    const b = this.world.of('bench')[0],
      r = (this.base ??= this.world.routes.to({l: b.l, x: b.stand[0], z: b.stand[1]}, true))
    const d = this.world.routes.cost(this.world.routes.level(r, a.l, true), a.l, a.stand)
    return d < Infinity ? d : 150
  }
  shopper() {
    const rows = this.world.addresses.filter(a => this.ledger.shelf(a.key) > 0),
      a = rows.length && this.rng.pick(rows)
    // Never sell the last unit an order is counting on.
    if (a && this.ledger.free(a.key) > 0 && this.loose(a) > 0) {
      this.ledger.sell(a.key)
      this.shorts()
    }
  }
  shorts() {
    if (this.t < 90 || this.closing || this.options.mode !== 'shift') return
    const open = this.tasks.filter(t => t.type === 'refill')
    if (open.length >= 2) return
    const a = this.world.addresses.find(a => {
      const r = this.ledger.of(a.key)
      return (
        a.lane &&
        r.front + r.behind === 0 &&
        r.reserve - Math.max(0, r.committed) > 0 &&
        !open.some(t => t.key === a.key) &&
        !this.orders.some(o => o.lines.some(l => l.key === a.key && l.got < l.qty))
      )
    })
    if (a) this.task({type: 'refill', key: a.key, step: 0, title: `Refill ${a.name}`})
  }
  delivery() {
    const s = this.world.of('receive')[0]
    if (!s) return
    const low = this.world.addresses
        .filter(a => a.lane)
        .sort((a, b) => this.ledger.of(a.key).reserve - this.ledger.of(b.key).reserve)
        .slice(0, 40),
      cartons = []
    for (let i = 0; i < 4; i++) {
      const [a] = low.splice(this.rng.int(0, low.length - 1), 1)
      cartons.push({key: a.key, n: this.rng.int(2, 4), damaged: false})
    }
    cartons[this.rng.int(0, 3)].damaged = true
    this.task({type: 'delivery', site: s, cartons, step: 0, title: 'Scan the delivery'})
  }
  spill() {
    const d = this.world.of('department').filter(d => d.l === '0'),
      s = d.length && this.rng.pick(d)
    if (s) this.task({type: 'spill', site: {...s, x: s.stand[0], z: s.stand[1], y: 0.05}, step: 0, title: `Mop a spill by ${s.name}`})
  }
  /** A floor job the land builders wrote into the plan. */
  chore() {
    if (this.tasks.filter(t => t.type === 'chore' && t.state === 'open').length >= 2) return
    const done = new Set(this.tasks.filter(t => t.type === 'chore').map(t => t.site)),
      me = this.me
    const list = this.world.of('task')
      .filter(s => !done.has(s) && s !== this.lever && (!s.open || s.open()))
      .sort((a, b) => this.near2(a) - this.near2(b))
    if (!list.length) return
    // Every second job is a real gap or a crooked pack on a shelf nearby.
    const shelf = list.filter(s => s.fix && s.l === me.l),
      L = (this.turnabout = !this.turnabout) && shelf.length ? shelf : list
    const site = L[this.rng.int(0, Math.min(5, L.length - 1))],
      w = WORK[site.word] || []
    this.task({type: 'chore', site, step: 0, title: site.note || w[0] || 'Lend a hand', verb: w[0] || 'Do it', secs: w[1] || 2})
  }
  lost() {
    const d = this.world.of('department'),
      here = this.rng.pick(d.filter(d => d.l === '0'))
    if (!here) return
    const want = this.rng.pick(d.filter(q => q !== here))
    this.task({
      type: 'guest',
      site: {...here, y: 1.4, x: here.stand[0], z: here.stand[1]},
      want,
      step: 0,
      title: `Help a lost guest by ${here.name}`,
    })
  }
  task(t) {
    t.made = this.t
    t.id = this.tid = (this.tid || 0) + 1
    t.state = 'open'
    this.tasks.push(t)
    this.say(t.title, 'task', {task: t})
  }
}
