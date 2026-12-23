// The shopping spree as rules: ninety seconds, a cart, every shelf. Drive back through the gate to bank what you carry;
// what is still out on the cart when the horn goes is lost. Plain data, the same run twice for the same seed and inputs.
// ownsScreen: it draws its own screen, so the shift's HUD and stage stay out of it.
import {Day} from '../day/day.mjs'
import {makeRng} from '../../../../game/src/core/rng.js'
import {cartAt} from '../sim/walker.mjs'
import {SPREE} from './plan.mjs'
import {createCartLoad} from './cart-load.mjs'
import {createStore} from './store.mjs'
import {chooseBonuses} from './bonuses.mjs'

export class Spree extends Day {
  /** options: {seed, earned: extra seconds from the week, gate: {l,x,z,yaw}} */
  constructor(world, options = {}) {
    super(world, {...options, weekday: 4, clockIn: false}) // a spree is Friday evening
    this.options.mode = 'spree'
    this.ownsScreen = true
    this.earn(options.earned || 0)
    this.state = 'ready'
    this.until = SPREE.countdown
    this.beat = 4
    this.banksLit = 0
    const G = options.gate || SPREE.start,
      at = world.nav[G.l].stand(G.x, G.z, 4, null, 0.6) || [G.x, G.z],
      gate = {...G, x: at[0], z: at[1]}
    this.gate = {...gate, ...SPREE.gate}
    const x = gate.x - Math.sin(gate.yaw) * SPREE.startBack,
      z = gate.z - Math.cos(gate.yaw) * SPREE.startBack
    Object.assign(this.me, {l: gate.l, x, z, y: world.levels[gate.l], yaw: gate.yaw, pitch: -0.15, vx: 0, vz: 0})
    this.cart.held = true
    this.vehicle = 'cart'
    Object.assign(this.cart, {l: gate.l, ...cartAt(this.me), yaw: gate.yaw})
    this.pile = createCartLoad()
    this.store = createStore()
    this.banked = []
    this.lost = []
    this.dropped = []
    this.banks = 0
    this.out = false // has the cart left the gate since it was last emptied?
    this.reaching = 0 // seconds the arm has been held out
    this.next = 0
    this.combo = 0
    this.row = null
    this.sway = {side: 0, vx: 0, vz: 0, quiet: 0}
    this.bonus = null
  }
  /** The seconds the week earned, added before the start. */
  earn(seconds) {
    this.earned = Math.max(0, Math.min(SPREE.bonusMax, seconds || 0))
    this.options.length = this.left = SPREE.time + this.earned
  }
  // A spree has no orders, shifts or jobs.
  schedule() {
    super.schedule() // a day sets out its scores, damage and save here
    this.agenda = []
    this.waves = []
  }
  think() {}
  guide() {
    return {idle: true, path: null}
  }
  // not the morning, or the crew would call the roll in the middle of a run
  get phaseId() {
    return 'spree'
  }
  get phase() {
    return 'Spree'
  }
  get hour() {
    return SPREE.hour
  }
  /** The plain picture of a day, for parts that ask during a spree. */
  view() {
    const c = this.cart,
      me = this.me
    return {
      clock: this.clock(),
      phase: {id: 'spree', name: 'Spree', at: 1 - this.left / this.options.length},
      sun: 1,
      week: {day: 5, name: 'Friday', relaxed: false},
      orders: [],
      offers: [],
      cart: {
        held: true,
        l: c.l,
        x: c.x,
        z: c.z,
        place: '',
        fill: this.pile.load,
        weight: this.pile.load,
        damage: {front: 0, left: 0, right: 0, wheel: 0},
      },
      ping: {ready: 0, until: 0, line: null},
      drive: {
        vehicle: 'cart',
        speed: Math.hypot(me.vx, me.vz),
        top: 9,
        charge: me.ride?.charge || 0,
        boost: me.ride?.boost || 0,
        line: false,
        drift: 0,
      },
      smile: 100,
      writeUps: 0,
      sorries: 0,
      crew: [],
      messages: [],
      spree: this.earned,
      prompt: null,
    }
  }
  clock() {
    const t = Math.ceil(this.left)
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
  }
  /** Stock the shelves. items come from catalog.price(). Call once, before the first step. */
  fill(items) {
    const list = items.map(it => ({...it}))
    this.bonus = chooseBonuses(list, this.world, this.gate, makeRng(this.options.seed * 31 + 7))
    this.items = list
    for (const it of list) this.store.add(it)
    if (this.bonus.giant) this.store.add(this.bonus.giant)
  }
  act(name, value) {
    if (name === 'reach') {
      if (value && !this.reaching) {
        this.reaching = 1e-6
        this.next = SPREE.arm.holdAfter // a tap has already taken one
        this.combo = 0
        this.row = null
      }
      if (!value) this.reaching = 0
    } else if (name === 'use') this.takeOne(SPREE.arm.tap)
  }
  /** One hand goes out. Returns the thing taken, or null. */
  takeOne(cone) {
    if (this.state !== 'go') return null
    const it = this.store.aim(this.me, cone, this.row, q => this.pile.fits(q) && !(q.landed > this.t))
    if (!it) {
      if (this.t > (this.saidFull || 0) && this.store.aim(this.me, cone, null, q => !this.pile.fits(q))) {
        this.saidFull = this.t + 0.9
        this.tell('grab', {full: true, value: 0})
      }
      return null
    }
    this.store.remove(it)
    if (it.loose) this.dropped = this.dropped.filter(q => q !== it)
    this.pile.add(it)
    this.combo++
    this.row = it
    this.tell('grab', {key: it.key, value: it.value, item: it, combo: this.combo})
    return it
  }
  step(dt, input = {}) {
    if (this.done) return
    this.n++
    if (input.yaw != null) this.me.yaw = input.yaw
    if (input.pitch != null) this.me.pitch = input.pitch
    if (this.state === 'ready') return this.countDown(dt)
    this.t += dt
    if (this.state === 'horn') {
      if ((this.until -= dt) <= 0) {
        this.state = 'over'
        this.done = true
        this.tell('spree', {state: 'over', left: 0})
      }
      return
    }
    this.move(input, dt)
    Object.assign(this.cart, {l: this.me.l, y: this.me.y, ...cartAt(this.me), yaw: this.me.yaw + (this.me.swing || 0)})
    this.wobbleCheck(dt)
    if (this.reaching) this.sweep(dt)
    this.gateCheck()
    const before = Math.ceil(this.left)
    this.left = Math.max(0, this.left - dt)
    const now = Math.ceil(this.left)
    if (now !== before && (now === 30 || (now <= 10 && now > 0))) this.tell('spree', {state: 'go', left: now})
    if (this.left <= 0) this.horn()
  }
  /** Switches for the park's lights, which the shift reads each step. */
  lightUp(at) {
    const {dim, banks} = SPREE.lights
    if (!this.dark) {
      this.dark = true
      this.power.push({key: 'all', value: dim, now: true})
    }
    while (this.banksLit < banks.length && at >= banks[this.banksLit][0]) {
      for (const key of banks[this.banksLit++][1]) this.power.push({key, value: 1})
    }
  }
  countDown(dt) {
    this.until -= dt
    this.lightUp(SPREE.countdown - this.until)
    const n = Math.ceil(this.until - 0.6)
    if (n < this.beat && n >= 1) this.tell('spree', {state: 'ready', left: (this.beat = n)})
    if (this.until <= 0) {
      this.state = 'go'
      this.tell('spree', {state: 'go', left: this.left})
    }
  }
  /** The arm held out takes one thing after another, quicker as it goes. */
  sweep(dt) {
    this.reaching += dt
    if ((this.next -= dt) > 0) return
    const A = SPREE.arm,
      got = this.takeOne(A.sweep)
    this.next = got ? Math.max(A.fast, A.first - A.quicken * this.combo) + (got.up > A.high ? A.highExtra : 0) : 0.05
  }
  move(input, dt) {
    for (const c of this.driver.step(this.me, input, dt, {vehicle: 'cart', load: this.pile.load, damage: null})) this.hit(c)
  }
  hit(contact) {
    const S = SPREE.shed,
      force = contact.speed > S.crash ? 'crash' : contact.speed > S.knock ? 'knock' : 'brush'
    this.tell('hit', {contact, force})
    if (force === 'brush') return
    const extra = Math.ceil((contact.speed - S.knock) * 0.8)
    // A knock only shakes what stands above the rim; a crash empties the top of the basket too.
    if (force === 'crash') this.shed(2 + extra, 'crash')
    else if (this.pile.wobble) this.shed(1 + extra, 'knock')
  }
  /** Sideways force on the pile: corners taken too hard with a tall load throw the top off. */
  wobbleCheck(dt) {
    const w = this.sway,
      me = this.me,
      v = Math.hypot(w.vx, w.vz),
      side = v > 0.5 ? (((me.vx - w.vx) / dt) * w.vz - ((me.vz - w.vz) / dt) * w.vx) / v : 0
    w.side += (Math.max(-30, Math.min(30, side)) - w.side) * Math.min(1, dt * 5)
    w.vx = me.vx
    w.vz = me.vz
    const S = SPREE.shed,
      tall = this.pile.wobble
    if (tall > 0.05 && v > 2 && Math.abs(w.side) > S.turn - (S.turn - S.turnFull) * tall) this.shed(1 + Math.floor(tall * 2), 'turn')
  }
  shed(n, why) {
    if (this.t < this.sway.quiet) return
    const out = this.pile.shed(n)
    if (!out.length) return
    this.sway.quiet = this.t + SPREE.shed.pause
    const nav = this.world.nav[this.me.l],
      fallen = out.map((it, i) => {
        const a = this.rng.next() * Math.PI * 2,
          r = 0.5 + this.rng.next() * 0.9,
          at = nav.stand(this.cart.x + Math.cos(a) * r, this.cart.z + Math.sin(a) * r, 1, null, 0.12) || [this.me.x, this.me.z],
          q = {
            ...it,
            loose: true,
            l: this.me.l,
            x: at[0],
            z: at[1],
            y: this.world.levels[this.me.l],
            up: 0,
            landed: this.t + 0.6 + i * 0.05,
          }
        this.store.add(q)
        this.dropped.push(q)
        return q
      })
    this.combo = 0
    this.tell('dropped', {items: fallen, why, from: {x: this.cart.x, z: this.cart.z, y: this.me.y}})
  }
  inGate(p = this.cart) {
    const g = this.gate
    return p.l === g.l && Math.abs(p.x - g.x) < g.half && Math.abs(p.z - g.z) < g.depth
  }
  gateCheck() {
    if (!this.inGate()) this.out = true
    else if (this.out && this.pile.items.length) this.bank()
  }
  bank() {
    const items = this.pile.empty(),
      value = items.reduce((a, q) => a + q.value, 0)
    this.banked.push(...items)
    this.banks++
    this.out = false
    this.tell('spree', {state: 'bank', left: this.left, items, value, total: this.total})
  }
  get total() {
    return this.banked.reduce((a, q) => a + q.value, 0)
  }
  get carried() {
    return this.pile.items.reduce((a, q) => a + q.value, 0)
  }
  horn() {
    // Home on the horn counts: the cart or whoever pushes it.
    this.home = this.inGate() || this.inGate(this.me)
    if (this.home && this.pile.items.length) this.bank()
    else if (!this.home) this.lost = this.pile.empty()
    this.state = 'horn'
    this.until = SPREE.horn
    this.reaching = 0
    this.tell('spree', {state: 'horn', left: 0, home: this.home, lost: this.lost})
  }
  summary() {
    const L = SPREE.list,
      haul = this.banked,
      list = (this.bonus?.list || []).map(q => ({...q, got: haul.some(h => h.key === q.key)})),
      found = list.filter(q => q.got).length,
      bonus = found * L.each + (list.length && found === list.length ? L.all : 0)
    return {
      mode: 'spree',
      score: this.total + bonus,
      things: this.total,
      bonus,
      list,
      haul,
      banks: this.banks,
      lost: {count: this.lost.length, value: this.lost.reduce((a, q) => a + q.value, 0), items: this.lost},
      home: !!this.home,
      golden: haul.some(q => q.special === 'golden'),
      giant: haul.some(q => q.special === 'giant'),
      best: haul.reduce((a, q) => (q.value > (a?.value || 0) ? q : a), null),
      seconds: this.options.length,
      seed: this.options.seed,
    }
  }
}
