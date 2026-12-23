// What to do next: which jobs are open, which one comes first, and guide(), the instruction and the way there.
import {RAMP, rampAngle, rampY} from './work-floor.mjs'
import {CREW, LEVEL, CLASS, ORDER} from './work-terms.mjs'
import {ShiftSchedule} from './shift-schedule.mjs'

export class NextJob extends ShiftSchedule {
  picking() {
    return !this.cart.totes.some(o => o && o.state === 'packed') && !this.packing
  }
  get trip() {
    return this.cart.totes.filter(Boolean)
  }
  load() {
    for (const o of this.orders.filter(o => o.state === 'waiting').sort((a, b) => a.due - b.due)) {
      const i = this.cart.totes.indexOf(null)
      if (i < 0) return
      o.tote = i
      o.state = 'carted'
      this.cart.totes[i] = o
      this.say(`Tote ${i + 1} is for ${o.guest}`, 'order', {order: o})
    }
  }
  jobs() {
    if (!this.clocked) return [{id: 'clock', type: 'clock', title: 'Clock in', score: 0}]
    const out = [],
      me = this.me,
      t = this.trip,
      wait = this.orders.filter(o => o.state === 'waiting')
    if (t.length || wait.length) {
      const all = t.length ? t : wait,
        due = Math.min(...all.map(o => o.due))
      out.push({
        id: 'trip',
        type: 'trip',
        title: t.length
          ? `Orders on the cart: ${t.map(o => o.guest).join(', ')}`
          : `${wait.length} order${wait.length > 1 ? 's' : ''} to pick`,
        score: t.length ? 1 : 2,
        due,
      })
    }
    for (const o of this.orders)
      if (o.bay && (o.state === 'staged' || o.state === 'walking')) {
        const w = this.t - o.car.at,
          busy = t.length && this.picking() && this.job?.id === 'trip' && this.line
        out.push({
          id: 'o' + o.no,
          type: 'handoff',
          order: o,
          title: o.counter ? `Take ${o.guest}’s order to the counter` : `Walk ${o.guest}’s order to bay ${o.bay.tag}`,
          score: ((busy && w < 40) || (t.some(o => o.state === 'packed') && w < 60) ? 1.5 : 0) - w / 1000,
          due: o.car.at + this.options.late,
        })
      }
    // With guests' orders pressing, only a job right at hand is worth a stop.
    const calm = ![...t, ...wait].some(o => o.due - this.t < 100)
    const base = {chore: 2.5, spill: 2.1, guest: 2.1, return: 2.45, unclaimed: 2.2, power: 2.3, delivery: 2.4, refill: 2.35, bin: 2.7}
    for (const k of this.tasks)
      if (k.state === 'open') {
        const s = this.placeOf(k),
          d = s.l === me.l ? Math.hypot(s.x - me.x, s.z - me.z) : 99
        // Straight across a wall is not on the way.
        const beside =
          d < 11 &&
          (this.job?.id === 't' + k.id ||
            (k.beside = k.beside?.at === this.n - (this.n % 30) ? k.beside : {at: this.n - (this.n % 30), d: this.walkTo(s)}).d < 13)
        let score = base[k.type]
        if (k.step) score = -1
        else if (k.type === 'power' && (this.t < 30 || k.why === 'all' || (k.why === 'cut' && d < 60))) score = 0.4
        else if (
          ((beside && d < (calm ? 11 : 3.5)) || this.job?.id === 't' + k.id) &&
          ['spill', 'guest', 'power', 'chore'].includes(k.type) &&
          !this.hand
        )
          score = 0.5 // on the way; once started, stay with it
        out.push({id: 't' + k.id, type: k.type, task: k, title: k.title, score: score + Math.min(d, 99) / 2000})
      }
    return out.sort((a, b) => a.score - b.score)
  }
  placeOf(k) {
    if (k.type === 'refill') return k.step ? this.by.get(k.key) : this.by.get(k.key).lane
    if (k.type === 'unclaimed') {
      const p = k.order.parts.find(p => p.at === 'shelf')
      return p ? this.stage(p.temp) : this.by.get(k.order.lines[0].key).lane || this.closest('bench')
    }
    if (k.type === 'bin') return k.step ? this.world.of('compactor')[0] : k.site
    return k.site
  }
  think() {
    if (this.hand || this.choice || this.busy || this.ride) return
    const list = this.jobs()
    let j
    if (this.pinned) {
      j = list.find(q => q.id === this.pinned)
      if (!j) this.pinned = null
    }
    const was = this.job && list.find(q => q.id === this.job.id)
    if (!j) {
      j = list[0]
      if (was && j && was.score - j.score < 0.45) j = was
    }
    if (j?.id !== this.job?.id) this.line = null
    this.job = j || null
  }
  pin(id) {
    if (this.hand || this.busy) {
      this.say('Finish what is in your hands first', 'warn')
      return
    }
    this.pinned = id
    this.choice = null
    this.think()
  }
  /** Metres on foot, walls and lifts counted. A spot behind the wall beside you is far. */
  walkTo(s) {
    const w = this.world.routes.from(this.world.routes.to({l: s.l, x: s.stand[0], z: s.stand[1]}, this.cart.held), this.me, this.cart.held)
    const p = w.path?.[0]
    return w.dist < Infinity && (!p || Math.hypot(p[0] - this.me.x, p[1] - this.me.z) < 1) ? w.dist : 400
  }
  nextLine() {
    if (this.line && this.line.order.state === 'carted' && this.line.line.got < this.line.line.qty && !this.line.line.dropped)
      return this.line
    let best = null,
      bd = 1e9
    for (const order of this.trip)
      if (order.state === 'carted')
        for (const line of order.lines)
          if (line.got < line.qty && !line.dropped) {
            // Stock control is on the way back to the bench, so what comes from there waits until the shelves are done.
            const a = this.source(line),
              d = this.walkTo(a) + (a.l === this.me.l ? 0 : 25) + (line.from === 'reserve' ? 200 : 0)
            if (d < bd) {
              bd = d
              best = {order, line}
            }
          }
    return (this.line = best)
  }
  source(line) {
    const a = this.by.get(line.key)
    return line.from === 'reserve' && a.lane ? a.lane : a
  }
  /** The one next thing: {text, verb, at:{l,x,y,z,stand}, act}. */
  want() {
    const j = this.job,
      C = this.cart,
      name = k => this.by.get(k).name
    if (!j) {
      const o = this.orders.find(o => o.state === 'staged' && !o.bay)
      const due = o || this.orders.find(o => o.state === 'staged' || o.state === 'walking')
      return {
        text: due
          ? `${due.guest} is on the way`
          : this.t < 20 && this.options.mode === 'shift'
            ? this.stats.power
              ? 'The lights are coming up'
              : 'Good morning'
            : 'All caught up. Walk the floor.',
        idle: true,
        wait: !!o,
      }
    }
    if (j.type === 'clock')
      return {
        text: 'Clock in',
        where: 'Crew hall',
        verb: 'Clock in',
        reach: 2.9,
        at: {...this.site, y: 1.45},
        act: () => {
          this.job = null
          this.clockIn()
        },
      }
    if (j.type === 'trip') {
      if (!C.held) {
        const st = this.world.nav[C.l].stand(C.x - Math.sin(C.yaw) * 0.8, C.z - Math.cos(C.yaw) * 0.8, 1.8) || C.stand || [C.x, C.z]
        return {
          text: this.trip.length ? 'Go back to your cart' : 'Take a pick cart',
          verb: 'Take the cart',
          at: {l: C.l, x: C.x, z: C.z, y: 1.1, stand: C.stand || st},
          act: () => this.grab(),
        }
      }
      if (!this.trip.length)
        return {
          text: 'Load the waiting orders',
          verb: 'Load',
          at: {l: this.me.l, x: this.me.x, z: this.me.z, y: 1, stand: [this.me.x, this.me.z]},
          act: () => this.load(),
        }
      if (this.hand?.type === 'item') {
        const o = this.hand.order
        return {text: `Put it in tote ${o.tote + 1} for ${o.guest}`, choose: true}
      }
      const p = this.nextLine()
      if (p) {
        const a = this.by.get(p.line.key),
          s = this.source(p.line),
          n = p.line.qty - p.line.got,
          res = s !== a
        const mixed = this.options.pickFrom === 'mixed',
          why = res
            ? mixed
              ? 'Online orders come from stock control.'
              : ''
            : mixed
              ? a.lane
                ? 'Stock control has the fewest of this. Take it from the shelf.'
                : 'Stock control has none. Take it from the shelf.'
              : ''
        return {
          text: `Pick ${n > 1 ? n + ' × ' : ''}${a.name}`,
          why,
          where: res ? `Stock control, lane ${s.label}` : this.world.rooms[a.zone]?.name || 'Pantry Row',
          verb: 'Scan',
          at: s,
          line: p,
          act: () => this.scan(p, s, res),
        }
      }
      const pack = this.trip.find(o => o.state === 'carted')
      if (pack) {
        const b = this.closest('bench')
        this.packing = true
        return {
          text: !pack.lines.some(l => l.got && this.by.get(l.key).temp !== 'ambient')
            ? `Pack and label ${pack.guest}’s order`
            : `Pack ${pack.guest}’s order with ice and label it`,
          where: 'Packing bench',
          verb: 'Pack',
          at: b,
          act: () =>
            this.play('pack', 'Packing', Math.min(4, pack.lines.filter(l => l.got).length) + 2, () => {
              pack.state = 'packed'
              pack.parts = ORDER.filter(t => pack.lines.some(l => l.got && this.by.get(l.key).temp === t)).map(temp => ({temp, at: 'cart'}))
              if (!pack.parts.length) pack.parts = [{temp: 'ambient', at: 'cart'}]
              this.say(`Label ${pack.code} printed for ${pack.guest}`, 'good')
            }),
        }
      }
      const st = this.trip.find(o => o.state === 'packed'),
        part = st.parts.find(p => p.at === 'cart'),
        s = this.stage(part.temp)
      return {
        text: `Stage ${st.guest}’s ${st.parts.length > 1 ? part.temp + ' part' : 'order'} in ${CLASS[part.temp]}`,
        where: 'Staging',
        verb: 'Put on the shelf',
        at: s,
        act: () => this.shelve(st, part),
      }
    }
    if (j.type === 'handoff') {
      const o = j.order
      const part = o.parts.find(p => p.at === 'shelf'),
        to = o.counter ? 'at the counter' : `in bay ${o.bay.tag}`
      if (part)
        return {
          text: `Take ${o.guest}’s ${o.parts.length > 1 ? part.temp + ' part' : 'order'} ${o.code} from ${CLASS[part.temp]}`,
          where: 'Staging',
          verb: 'Take the order',
          at: this.stage(part.temp),
          act: () => this.collect(o, part),
        }
      return {
        text: `Walk it to ${o.guest} ${to}`,
        where: o.counter ? 'Guest care' : 'Drive up',
        verb: 'Check the code',
        at: o.bay,
        act: () => this.code(o),
      }
    }
    const k = j.task,
      at = this.placeOf(k)
    if (k.type === 'refill')
      return k.step
        ? {
            text: `Fill the shelf with ${name(k.key)}`,
            where: this.world.rooms[at.zone]?.name,
            verb: 'Fill the shelf',
            at,
            act: () =>
              this.work(1.6, 'Filling', () => {
                this.ledger.toShelf(k.key, this.hand.n)
                this.hand = null
                this.stats.refills++
                this.finish(k, `${name(k.key)} is full again`)
              }),
          }
        : {
            text: `Get a box of ${name(k.key)} from reserve ${at.label}`,
            where: 'Stock control',
            verb: 'Take the box',
            at,
            act: () =>
              this.work(0.8, 'Taking the box', () => {
                const r = this.ledger.of(k.key),
                  n = this.ledger.fromReserve(k.key, Math.min(r.cap - r.front - r.behind, r.reserve))
                if (!n) return this.finish(k, 'Nothing left in reserve', 'warn')
                this.park()
                this.hand = {type: 'box', key: k.key, n, task: k}
                k.step = 1
              }),
          }
    if (k.type === 'unclaimed') {
      const o = k.order,
        part = o.parts.find(p => p.at === 'shelf')
      if (part)
        return {
          text: `Take ${o.guest}’s unclaimed order from ${CLASS[part.temp]}`,
          where: 'Staging',
          verb: 'Take the order',
          at,
          act: () => {
            k.step = 1
            this.collect(o, part)
          },
        }
      return {
        text: `Put ${o.guest}’s order back into stock`,
        where: 'Stock control',
        verb: 'Put it back',
        at,
        act: () =>
          this.work(1.8, 'Putting it back', () => {
            this.back(o)
            this.hand = null
            this.stats.returns = (this.stats.returns || 0) + 1
            this.finish(k, 'Back in stock')
          }),
      }
    }
    if (k.type === 'power' && k.why === 'all')
      return {
        text: k.title,
        where: 'Power',
        verb: 'Pull the lever',
        at,
        act: () =>
          this.work(0.9, 'Pulling the lever', () => {
            this.wake()
            this.stats.power++
            this.finish(k, 'The park is waking up')
          }),
      }
    if (k.type === 'power')
      return {
        text: k.title,
        where: k.why === 'cut' ? 'Power' : LEVEL[at.l],
        verb: k.why === 'close' ? 'Lights down' : 'Lights on',
        at,
        act: () =>
          this.work(0.7, k.title, () => {
            this.light(at.key, k.why === 'close' ? 0.25 : 1, at.stand)
            if (k.why === 'cut') this.out = null
            this.stats.power++
            this.finish(
              k,
              k.why === 'open' ? `${at.name} is awake` : k.why === 'cut' ? `${at.name} has light again` : `${at.name} is closed`,
            )
          }),
      }
    if (k.type === 'bin')
      return k.step
        ? {
            text: 'Take the bag to the compactor',
            where: 'Waste bay',
            verb: 'Drop the bag in',
            at,
            act: () =>
              this.work(1, 'Compacting', () => {
                this.hand = null
                this.stats.cleaned++
                this.finish(k, 'Waste bay done')
              }),
          }
        : {
            text: k.title,
            verb: 'Change the bag',
            at,
            act: () =>
              this.work(1.5, 'Changing the bag', () => {
                this.park()
                k.bin.fill = 0
                k.bin.task = false
                k.step = 1
                this.hand = {type: 'bag', task: k}
              }),
          }
    if (k.type === 'spill')
      return {
        text: k.title,
        verb: 'Mop',
        at,
        act: () =>
          this.play('mop', 'Mopping', 2.6, () => {
            this.stats.cleaned++
            this.finish(k, 'Floor is dry')
          }),
      }
    if (k.type === 'chore')
      return {
        text: k.title,
        where: this.world.rooms[at.room]?.name,
        verb: k.verb,
        at,
        act: () =>
          this.play(/(till|checkout)$/i.test(k.site.note || '') && k.site.word === 'scan' ? 'till' : k.site.word, k.title, k.secs, () => {
            this.stats.chores = (this.stats.chores || 0) + 1
            k.site.fix?.()
            this.finish(k, 'Done')
          }),
      }
    if (k.type === 'return')
      return {
        text: k.title,
        where: 'Packing bench',
        verb: 'Look it over',
        at,
        act: () => {
          this.choice = {
            title: `${name(k.key)}. ${k.opened ? 'The seal is torn and a piece is missing' : 'Still sealed, box is clean'}`,
            at,
            right: k.opened ? 'aside' : 'back',
            options: [{id: 'back', label: 'Back into stock'}, {id: 'aside', label: 'Set aside'}],
            on: id => {
              this.choice = null
              const good = id === 'back'
              this.ledger.receive(k.key, 1, good)
              if (good === k.opened) this.slip(good ? 'That one was opened' : 'That one was fine to sell')
              if (good) this.inboundAt = this.t + 25
              this.stats.returns = (this.stats.returns || 0) + 1
              this.finish(k, good ? 'It goes back to reserve' : 'Set aside', good === k.opened ? 'warn' : 'good')
            },
          }
        },
      }
    if (k.type === 'guest') return {text: k.title, verb: 'Talk', at, act: () => this.direct(k)}
    if (k.type === 'delivery') {
      const c = k.cartons[k.step]
      return {
        text: `Scan carton ${k.step + 1} of ${k.cartons.length}`,
        where: 'Air freight',
        verb: 'Scan the carton',
        at,
        act: () => this.carton(k, c),
      }
    }
  }
  closest(kind) {
    return this.world.of(kind).slice()
      .sort((a, b) => this.near2(a) - this.near2(b))[0]
  }
  near2(a) {
    return Math.hypot(a.x - this.me.x, a.z - this.me.z) + (a.l === this.me.l ? 0 : 80)
  }
  stage(temp) {
    return this.world.of('stage').find(s => s.temp === temp) || this.world.of('stage')[0]
  }
  finish(k, text, tone = 'good') {
    k.state = 'done'
    this.job = null
    this.pinned = null
    this.say(text, tone)
    this.think()
  }
  /** Instruction, plus the way there: the line on this level and any lift to take. Cached for a quarter second. */
  guide() {
    const w = this.want(),
      me = this.me
    if (this.choice || w.idle || w.choose) return {...w, choice: this.choice}
    const key = [w.at.l, ...w.at.stand, this.cart.held, me.l, !!me.ramp].join()
    if (this.g && this.g.key === key && this.clocked && this.t - this.g.t < 0.25 && !this.g.stale) return {...w, ...this.g.way}
    let way
    if (me.ramp) {
      const end =
        this.world.landings.slice()
          .sort((a, b) => Math.abs(a.s - me.ramp.s) - Math.abs(b.s - me.ramp.s))
          .find(l => l.l === w.at.l) || this.world.landings.slice().sort((a, b) => Math.abs(a.s - me.ramp.s) - Math.abs(b.s - me.ramp.s))[0]
      const path = [],
        n = Math.ceil(Math.abs(end.s - me.ramp.s) / 0.5),
        e = this.world.eye
      for (let i = 0; i <= Math.min(n, 60); i++) {
        const s = me.ramp.s + ((end.s - me.ramp.s) * i) / (n || 1),
          a = rampAngle(s)
        path.push([e.x + RAMP.mid * Math.cos(a), e.z + RAMP.mid * Math.sin(a), rampY(s)])
      }
      path.push([end.x, end.z, this.world.levels[end.l]])
      way = {path, dist: Math.abs(end.s - me.ramp.s), ramp: end}
    } else {
      const r = this.world.routes.to({l: w.at.l, x: w.at.stand[0], z: w.at.stand[1]}, this.cart.held)
      way = this.world.routes.from(r, me, this.cart.held)
      if (!way.path.length || way.dist === Infinity) way.lost = true
    }
    this.g = {key, t: this.t, way}
    return {...w, ...way}
  }
  /** Another crew member does a job the player left. It counts for the park, not for the player. */
  other(t) {
    t.state = 'other'
    const who = this.rng.pick(CREW)
    if (t.type === 'bin') {
      t.bin.fill = 0
      t.bin.task = false
    }
    if (t.type === 'power' && t.why === 'all') this.wake()
    else if (t.type === 'power') {
      this.light(t.site.key, t.why === 'close' ? 0.25 : 1, t.site.stand)
      this.out = null
    }
    if (t.type === 'unclaimed') this.back(t.order)
    if (t.type === 'delivery') {
      for (const c of t.cartons) this.ledger.receive(c.key, c.n, !c.damaged)
      this.inboundAt = this.t + 25
    }
    if (t.type === 'refill') {
      const r = this.ledger.of(t.key),
        n = this.ledger.fromReserve(t.key, Math.min(Math.max(0, r.cap - r.front - r.behind), Math.max(0, r.reserve - r.committed)))
      if (n) this.ledger.toShelf(t.key, n)
    }
    this.say(`${who}: ${t.title}. Done`, 'crew')
  }
}
