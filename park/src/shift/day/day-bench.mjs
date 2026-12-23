// After the shelves: what melts on the way, packing at the bench, the staging shelves, and what the others bring there.
import {TEMPS, ready} from './day-orders.mjs'
import {DayPicking} from './day-picking.mjs'
import {PLAN} from './day-plan.mjs'

export class DayBench extends DayPicking {
  // ---- frozen things ----
  warmest(o) {
    return Math.max(0, ...o.bag.map(b => (this.by.get(b.key).temp === 'ambient' ? 0 : b.warm)))
  }
  warm(dt) {
    const {warm} = PLAN
    if (this.hand?.type === 'item' && warm[this.by.get(this.hand.key).temp]) this.hand.warm += dt / warm[this.by.get(this.hand.key).temp]
    for (const o of this.cart.totes) {
      if (!o || o.temp === 'ambient') continue
      const slow = o.state === 'packed' ? warm.packed : 1,
        was = o.melt
      for (const b of o.bag) {
        const secs = warm[this.by.get(b.key).temp]
        if (secs) b.warm = Math.min(1, b.warm + (dt * slow) / secs)
        if (b.warm >= 1) b.melted = true
      }
      o.melt = this.warmest(o)
      for (const at of [0.4, 0.75, 1]) if (was < at && o.melt >= at) this.tell('soft', {order: o, melt: at})
    }
  }
  // ---- the bench and the staging shelves ----
  /** The order the bench takes next: a finished one before one with gaps, the most urgent first. */
  toPack() {
    return this.cart.totes
      .filter(o => o?.state === 'carted' && o.bag.length)
      .sort((a, b) => !!this.open(a).length - !!this.open(b).length || a.due - b.due)[0]
  }
  packNext() {
    const o = this.toPack(),
      gaps = this.open(o),
      begin = () => {
        this.toy = {
          kind: 'pack',
          order: o,
          label: `Packing for ${o.guest}`,
          got: 1,
          need: PLAN.hands.pack,
          beat: -1,
          from: this.t,
          yaw: this.me.yaw,
          swing: 0,
          way: 0,
          then: () => this.pack(o),
        }
        this.me.vx = this.me.vz = 0
        this.tell('packing', {order: o})
      }
    if (!gaps.length) return begin()
    const many = gaps.length > 1 ? `${gaps.length} things` : this.name(gaps[0].key)
    this.ask({
      title: `${o.guest} is still missing ${many}`,
      options: [
        {id: 'wait', label: 'Not yet', then() {}},
        {id: 'pack', label: 'Pack it as it is', then: begin},
      ],
    })
  }
  pack(o) {
    o.state = 'packed'
    o.parts = TEMPS.filter(t => o.bag.some(b => this.by.get(b.key).temp === t)).map(temp => ({temp, at: 'cart'}))
    this.tell('packed', {order: o})
  }
  /** Bags on the cart that belong on this staging shelf. */
  toStage(temp) {
    return this.cart.totes.filter(o => o?.state === 'packed' && o.parts.some(p => p.at === 'cart' && p.temp === temp))
  }
  stageHere(temp) {
    for (const o of this.toStage(temp)) {
      for (const p of o.parts) if (p.temp === temp) p.at = 'shelf'
      if (o.parts.every(p => p.at !== 'cart')) {
        this.cart.totes[o.tote] = null
        o.tote = -1
        o.state = 'staged'
        o.stagedAt = this.t
        this.howFast(o)
      }
      this.tell('staged', {order: o, temp})
    }
  }
  howFast(o) {
    const secs = Math.round(this.t - o.taken)
    if (secs < (this.fastest?.secs ?? 75)) this.fastest = {t: this.t, clock: this.clock(), guest: o.guest, secs}
  }
  /** An order the others picked and packed: right, complete, and on the shelf. */
  fromTheOthers(soon) {
    const {ledger, rng} = this,
      stock = this.world.addresses.filter(a => a.temp === 'ambient' && a.lane && ledger.of(a.key).reserve > 1),
      n = Math.min(stock.length, rng.int(1, 3)),
      list = []
    while (list.length < n) list.push(...stock.splice(rng.int(0, stock.length - 1), 1))
    if (!list.length) return
    const o = this.make(list, {theirs: true, state: 'staged', temp: 'ambient', parts: [{temp: 'ambient', at: 'shelf'}]})
    for (const l of o.lines) {
      l.qty = 1
      l.got = ledger.fromReserve(l.key, 1)
      l.state = 'got'
      o.bag.push({key: l.key, warm: 0, scanned: true})
    }
    o.stagedAt = this.t
    o.due = this.t + 20
    const {soon: now, near, ahead, each} = PLAN.comes,
      queue = this.orders.filter(q => ready(q) && !q.bay).length,
      // The first morning guests come one after the other; later the shelf is always full.
      wait = soon ? now : !this.plan.running ? near : this.phaseId === 'morning' ? Math.min(ahead, now + each * queue) : ahead
    o.comes = this.t + wait + rng.range(-6, 10)
    this.orders.push(o)
  }
}
