// What the player's hands do: act(name,value), scanning, packing, staging, handing over, and the small play of the floor jobs.
import {dir} from './walker.mjs'
import {LEVEL, takes, CLASS, near, PLAY, CALL, ARM} from './work-terms.mjs'
import {NextJob} from './next-job.mjs'

export class HandActions extends NextJob {
  /** Angle between the player's gaze and the edge of a product, radians. Zero or less is dead on it. */
  off(a, range = 2.7) {
    const m = this.me
    if (a.l !== m.l) return 9
    const [sx, sz] = dir(m.yaw),
      cp = Math.cos(m.pitch),
      x = a.x - m.x,
      y = a.y - this.options.eye,
      z = a.z - m.z,
      d = Math.hypot(x, y, z)
    return d > range
      ? 9
      : Math.acos(Math.min(1, (x * sx * cp + y * Math.sin(m.pitch) + z * sz * cp) / d)) - Math.atan2(Math.max(a.w, a.h) / 2, d)
  }
  aimed() {
    let best = null,
      ba = 0.42
    for (const a of this.world.addresses) {
      const o = this.off(a)
      if (o < ba) {
        ba = o
        best = a
      }
    }
    return best
  }
  act(what, value) {
    if (this.done || this.ride || this.busy) return
    if (this.toy) return what === 'choose' || what === 'use' ? this.tap(value, what === 'use') : undefined
    if (what === 'choose') return this.choose(value)
    if (what === 'cart') return this.cart.held ? this.park(true) : this.grab()
    if (what !== 'use') return
    if (this.choice) {
      this.say(this.choice.hint || 'Choose one first', 'warn')
      return
    }
    const g = this.guide(),
      me = this.me
    if (g.act && near(me, g.at.l, g.at.stand, ARM(g, this.cart.held))) {
      g.act()
      this.g = null
      this.think()
      return
    }
    if (g.link && near(me, me.l, g.link.stops[me.l], CALL(this.cart.held)) && !(this.cart.held && g.link.kind === 'stair'))
      return this.board(g.link, g.link.out)
    // Off the line: ride any lift, or pick up a cart you walked away from.
    const p =
      !me.ramp &&
      this.world.links.find(
        p => p.stops[me.l] && near(me, me.l, p.stops[me.l], CALL(this.cart.held)) && !(this.cart.held && p.kind === 'stair'),
      )
    if (p) {
      const to = Object.keys(p.stops).filter(l => l !== me.l)
      if (to.length === 1) return this.board(p, to[0])
      this.choice = {
        title: p.kind === 'lift' ? 'Which floor?' : 'Which way?',
        at: {l: me.l, stand: p.stops[me.l]},
        options: to.map(l => ({id: l, label: LEVEL[l]})),
        on: l => {
          this.choice = null
          this.board(p, l)
        },
      }
      return
    }
    if (!this.cart.held && !this.hand && near(me, this.cart.l, [this.cart.x, this.cart.z], 1.6)) return this.grab()
    if (this.elsewhere?.()) return // a bin, a bench, a fountain
    if (g.at)
      this.say(g.at.l === me.l ? 'Follow the line on the floor' : `That is on ${LEVEL[g.at.l]}. Follow the line to the lift`, 'warn')
  }
  board(link, to) {
    this.ride = {link, from: this.me.l, to, at: this.t, until: this.t + takes(this.world, link, this.me.l, to)}
    this.say(`${link.kind === 'lift' ? 'Lift' : 'Stairs'} to ${LEVEL[to]}`, 'ride')
  }
  /** Start the small play of a job, or just take the time it needs. */
  play(word, label, secs, then) {
    const kind = PLAY[word]
    if (!kind) return this.work(secs, label, then)
    this.toy = {
      kind,
      label,
      then,
      got: 0,
      need: kind === 'pack' ? secs : kind === 'strokes' ? 5 : kind === 'belt' ? 20 : 3,
      beat: -1,
      from: this.t,
      yaw: this.me.yaw,
      swing: 0,
      way: 0,
      right: kind === 'nudge' ? 0 : kind === 'sort' ? this.rng.int(0, 2) : null,
      set: [false, false, false],
    }
    this.me.vx = this.me.vz = 0
  }
  /** Where the pointer of the ring is, 0 to 1; the lit part is from .68 to .94. */
  get dial() {
    return this.toy ? ((this.t - this.toy.from) * (this.toy.kind === 'belt' ? 1.25 : 0.62)) % 1 : 0
  }
  tap(v, used) {
    const q = this.toy
    v = v == null ? null : +v
    if (q.kind === 'belt') {
      // four guests, five things each; one scan for each thing that crosses the light
      const n = Math.floor((this.t - q.from) / 0.8),
        d = this.dial
      if (n === q.beat) return
      q.beat = n
      if (d < 0.52 || d > 0.9) {
        this.say('Wait for the light', 'tap')
        return
      }
      q.got++
      this.stats.scans++
      this.say('', 'beep')
      if (q.got % 5 === 0 && q.got < q.need) this.say(`Guest ${q.got / 5} is done. Next, please`, 'good')
    } else if (q.kind === 'ring') q.got += this.dial >= 0.68 && this.dial <= 0.94 ? 1 : 0.34
    else if (q.kind === 'nudge') {
      const i = used || v == null ? q.set.indexOf(false) : v
      if (!(i >= 0 && i < 3) || q.set[i]) return
      q.set[i] = true
      q.got++
      q.right = q.set.indexOf(false)
    } else if (q.kind === 'sort') {
      if (used || v == null) {
        this.say('Press 1, 2 or 3 for the crate', 'warn')
        return
      }
      if (v !== q.right) {
        this.slip('Other crate. Look at the shape')
        return
      }
      q.got++
      q.right = (q.right + this.rng.int(1, 2)) % 3
    } else q.got++
    if (q.kind !== 'belt') this.say('', 'tap')
    if (q.got >= q.need - 0.01) {
      this.toy = null
      q.then()
      this.think()
    }
  }
  work(s, label, then) {
    this.busy = {label, from: this.t, until: this.t + s, then}
    this.me.vx = this.me.vz = 0
  }
  grab() {
    const c = this.cart
    if (this.hand) {
      this.say('Your hands are full', 'warn')
      return
    }
    if (!near(this.me, c.l, [c.x, c.z], 2)) {
      this.say('Your cart is not here', 'warn')
      return
    }
    c.held = true
    c.stand = null
    if (!this.trip.length) this.stats.trips++
    this.packing = false
    this.load()
    this.think()
  }
  park(said) {
    if (!this.cart.held) return
    this.cart.held = false
    this.cart.stand = [this.me.x, this.me.z]
    if (said) this.say('Cart parked', 'info')
  }
  slip(text, line) {
    this.stats.slips++
    if (line) line.slip = true
    this.say(text, 'bad')
  }
  scan(p, s, reserve) {
    const {order, line} = p,
      L = this.ledger
    this.stats.scans++
    if (!reserve) {
      const a = this.aimed(),
        t = this.by.get(line.key)
      if (a && a !== t && this.off(t) > 0.3) {
        this.stats.slips++
        this.say(`That is ${a.name}. Look for ${this.by.get(line.key).name}`, 'bad')
        return
      }
    }
    const need = line.qty - line.got,
      n = reserve ? L.fromReserve(line.key, need) : L.fromShelf(line.key, need)
    if (n) {
      L.release(line.key, n)
      this.hand = {type: 'item', key: line.key, n, order, line}
      this.say(`${this.by.get(line.key).name}${n > 1 ? ' × ' + n : ''}`, 'scan')
      this.choice = {
        title: 'Which tote?',
        hint: `Press ${order.tote + 1} for tote ${order.tote + 1}`,
        at: s,
        right: order.tote,
        options: this.cart.totes.map((o, i) => ({id: i, label: o ? o.guest : 'empty', off: !o})),
        on: i => this.tote(i),
      }
      return
    }
    const res = L.of(line.key).reserve > 0,
      opts = []
    if (reserve && this.options.pickFrom === 'mixed' && L.shelf(line.key) > 0) opts.push({id: 'shelf', label: 'Take it from the shelf'})
    if (res && !reserve) opts.push({id: 'reserve', label: `Get it from reserve ${this.by.get(line.key).lane.label}`})
    if (this.offer(line)) opts.push({id: 'swap', label: `Offer ${this.by.get(this.offer(line)).name}`})
    opts.push({id: 'drop', label: 'Refund it'})
    this.say(reserve ? 'Reserve is empty too' : 'The shelf is empty', 'warn')
    this.choice = {
      title: `No ${this.by.get(line.key).name} ${reserve ? 'in reserve' : 'on the shelf'}`,
      at: s,
      options: opts,
      right: opts[0].id,
      on: id => {
        this.choice = null
        if (id === 'reserve' || id === 'shelf') {
          line.from = id
          this.line = id === 'shelf' ? null : p
        } else if (id === 'drop') this.drop(line)
        else {
          const sub = this.offer(line)
          if (this.rng.next() < 0.8) {
            L.release(line.key, line.qty - line.got)
            L.commit(sub, line.qty - line.got)
            line.key = sub
            line.from = this.options.pickFrom === 'mixed' ? 'shelf' : this.options.pickFrom
            line.swapped = true
            this.say(`${order.guest} says yes to ${this.by.get(sub).name}`, 'good')
          } else if (res && !reserve) {
            line.from = 'reserve'
            this.say(`${order.guest} would rather wait. Try reserve`, 'warn')
          } else {
            this.say(`${order.guest} said no thanks`, 'warn')
            this.drop(line)
          }
        }
      },
    }
  }
  drop(line) {
    this.ledger.release(line.key, line.qty - line.got)
    line.dropped = true
    line.slip = true
    this.line = null
  }
  offer(line) {
    const a = this.by.get(line.key),
      b = this.world.addresses.find(
        b =>
          b.key !== a.key &&
          b.zone === a.zone &&
          b.l === a.l &&
          b.temp === a.temp &&
          this.ledger.shelf(b.key) > 0 &&
          this.ledger.free(b.key) >= line.qty,
      )
    return b?.key
  }
  tote(i) {
    const {order, line, n} = this.hand,
      o = this.cart.totes[i]
    if (o !== order) {
      this.slip(
        o ? `Tote ${i + 1} is ${o.guest}’s. This is for ${order.guest}` : `Tote ${i + 1} is empty. This is for ${order.guest}`,
        line,
      )
      return
    }
    line.got += n
    this.hand = null
    this.choice = null
    if (line.got >= line.qty) this.line = null
    this.say(`In tote ${i + 1}`, 'good')
  }
  /** Each temperature has its own shelf. The order is ready once every part is on one. */
  shelve(o, part) {
    part.at = 'shelf'
    if (o.parts.some(p => p.at === 'cart')) {
      this.say(`${CLASS[part.temp]} part is on its shelf`, 'good')
      return
    }
    const total = o.lines.filter(l => l.got).length
    this.cart.totes[o.tote] = null
    o.tote = -1
    if (!total) {
      o.state = 'missed'
      this.stats.missed++
      this.say(`Nothing left to hand over. ${o.guest} was refunded`, 'warn')
    } else {
      o.state = 'staged'
      this.say(`${o.guest} is ready in ${o.parts.map(p => CLASS[p.temp]).join(' and ')}`, 'good')
    }
    if (this.trip.length) return
    this.packing = false
    if (this.began) this.lap = Math.max(this.t - this.began, (this.lap || 0) * 0.8)
    // Ready is ready: the message goes out and those guests pull in while you are still at the shelves.
    let i = 0
    for (const q of this.orders) if (q.state === 'staged' && !q.bay && q !== this.ghost) q.due = Math.min(q.due, this.t + 1.5 + i++ * 0.4)
  }
  collect(o, part) {
    this.park()
    part.at = 'hand'
    const n = o.parts.filter(p => p.at === 'hand').length
    this.hand = {type: 'order', order: o, n}
    if (n < o.parts.length) this.say(`${n} of ${o.parts.length} parts. The ${o.parts.find(p => p.at === 'shelf').temp} one is next`, 'scan')
    else if (o.bay) {
      o.state = 'walking'
      // Guests who wait for a bag from the same shelf are served on the same walk, three bags at most.
      for (const q of this.orders)
        if (!q.bay && !q.counter && q !== this.ghost && q.state === 'staged' && q.due - this.t < 25) this.arrive(q)
      const more = o.counter
        ? []
        : this.orders
            .filter(
              q =>
                q !== o &&
                q.bay &&
                !q.counter &&
                q.state === 'staged' &&
                q.parts.length === 1 &&
                q.parts[0].at === 'shelf' &&
                q.parts[0].temp === part.temp,
            )
            .slice(0, 3 - n)
      for (const q of more) {
        q.parts[0].at = 'hand'
        q.state = 'walking'
      }
      this.hand.more = more
      if (more.length) this.next(o.bay)
      const all = [this.hand.order, ...this.hand.more]
      this.say(o.counter ? `Counter, ${o.guest}` : all.map(q => `Bay ${q.bay.tag}, ${q.guest}`).join(' · '), 'info')
    }
  }
  /** Of the bags in the arms, the one for the nearest bay comes first. */
  next() {
    const all = [this.hand.order, ...this.hand.more].sort((a, b) => this.near2(a.bay) - this.near2(b.bay)),
      o = all.shift()
    this.carry(o, all)
  }
  carry(o, more) {
    this.hand = {type: 'order', order: o, n: o.parts.length, more}
    this.job = {id: 'o' + o.no, type: 'handoff', order: o}
    this.pinned = null
    this.g = null
  }

  code(o) {
    const wrong = o.tried || this.options.mode === 'practice' ? false : this.rng.next() < 0.18,
      shown = wrong
        ? this.rng.pick(
            this.orders
              .filter(q => q !== o)
              .map(q => q.code)
              .concat('KVT'),
          )
        : o.code
    this.choice = {
      title: `${o.guest} shows ${shown}. Your label says ${o.code}`,
      at: o.bay,
      right: wrong ? 'no' : 'yes',
      code: [shown, o.code],
      options: [{id: 'yes', label: 'They match. Hand it over'}, {id: 'no', label: 'They do not match'}],
      on: id => {
        this.choice = null
        if (id === 'no') {
          o.tried = true
          this.say(wrong ? `Good catch. ${o.guest} opens the right order` : 'Look again. The codes are the same', wrong ? 'good' : 'bad')
          if (!wrong) this.stats.slips++
          return
        }
        if (wrong) {
          for (const l of o.lines) l.slip = true
          this.stats.slips++
          this.say('Those codes were different', 'bad')
        }
        const more = this.hand.more || []
        this.hand = null
        o.state = 'done'
        o.handed = this.t
        const c = o.car
        c.state = 'out'
        c.left = this.t
        const ok = this.t - c.at <= this.options.late
        this.stats[ok ? 'onTime' : 'late']++
        for (const l of o.lines) if (l.got) this.ledger.handOver(l.key, l.got)
        this.say(ok ? `${o.guest} has the order, on time` : `${o.guest} has the order. A bit late`, ok ? 'good' : 'warn', {order: o})
        this.job = null
        if (more.length) {
          this.hand = {order: more[0], more: more.slice(1)}
          this.next()
        }
        if (this.options.mode === 'practice') this.done = true
      },
    }
  }
  direct(k) {
    const {want, site} = k,
      tell = d => {
        const up = this.world.levels[d.l] - this.world.levels[site.l],
          x = d.x - site.x,
          z = d.z - site.z
        const way =
          Math.abs(z) > Math.abs(x) * 2
            ? z > 0
              ? 'north'
              : 'south'
            : Math.abs(x) > Math.abs(z) * 2
              ? x > 0
                ? 'east'
                : 'west'
              : (z > 0 ? 'north ' : 'south ') + (x > 0 ? 'east' : 'west')
        return (d.l === site.l ? 'This floor, ' : `${up > 0 ? 'Up' : 'Down'} to ${LEVEL[d.l]}, `) + way
      }
    const right = tell(want),
      pool = [...new Set(this.world.of('department').map(tell))].filter(s => s !== right),
      opts = [right]
    while (opts.length < 3 && pool.length) opts.push(...pool.splice(this.rng.int(0, pool.length - 1), 1))
    const at = this.rng.int(0, opts.length - 1)
    ;[opts[0], opts[at]] = [opts[at], opts[0]]
    this.choice = {
      title: `“Where is ${want.name}?”`,
      at: site,
      right: at,
      options: opts.map((label, id) => ({id, label})),
      on: id => {
        this.choice = null
        if (id === at) {
          this.stats.helped++
          this.finish(k, 'The guest is on the way')
        } else {
          this.stats.slips++
          this.finish(k, `${want.name} is the other way: ${right.toLowerCase()}`, 'bad')
        }
      },
    }
  }
  carton(k, c) {
    const a = this.by.get(c.key)
    this.choice = {
      title: `${c.n} × ${a.name}. ${c.damaged ? 'One corner is crushed and wet' : 'Box is clean and sealed'}`,
      at: k.site,
      right: c.damaged ? 'aside' : 'ok',
      damaged: c.damaged,
      options: [{id: 'ok', label: 'Accept'}, {id: 'aside', label: 'Set aside'}],
      on: id => {
        this.choice = null
        const good = id === 'ok'
        this.ledger.receive(c.key, c.n, good)
        c.state = id
        if (good === c.damaged) {
          this.stats.slips++
          this.say(good ? 'That one was damaged' : 'That one was fine', 'bad')
        } else {
          this.stats.cartons++
          this.say(good ? 'Accepted' : 'Set aside for returns', 'good')
        }
        if (++k.step >= k.cartons.length) {
          this.inboundAt = this.t + 25
          this.finish(k, 'Delivery scanned. It goes to reserve next')
        }
      },
    }
  }
  choose(id) {
    const c = this.choice
    if (!c) return
    const o = c.options.find((o, i) => o.id === id || (i === id && !c.options.some(q => q.id === id)))
    if (!o || (o.off && !this.hand)) return
    c.on(o.id)
    this.g = null
    this.think()
  }
}
