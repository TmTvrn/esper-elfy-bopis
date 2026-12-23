// One working day, as rules. It grew out of the shift: the ledger, the shelves, the walking and the bench are the same.
// Each file in this folder is a step on top of the one before: day-orders, day-picking, day-bench, day-guests, day-trouble, day-hands, day-next, and this.
// Every number is in day-plan.mjs. A day runs without a page and ends the same for the same seed and inputs.
//
// What a hand can do, day.act(name, value):
//   use                E: the one thing that can be done here. day.here() -> {verb, text} is that thing, or null
//   choose i           1 to 4 (i is 0 to 3, or an option's id): answers day.choice {title, options: [{id, label}]};
//                      with a pack in the hand, puts it in that tote; else lights that tote
//   tote i             the same without a question
//   take key?          takes the pack looked at (use does this too)
//   scan               scans the pack in the hand, or the one looked at. Takes a moment. Right packs light their tote
//   putBack            the pack in the hand goes back on its shelf
//   cart               takes or parks the cart; steps off whatever you ride
//   mount id, dismount 'scooter', 'hoverboard', 'radbug'
//   offer no           takes an offered order; refuse no: says no to it, or gives back one that is on the cart
//   drop {no, key}     leaves a line out, or throws a melted thing away so it can be picked again; drop no: gives the order back
//   swap {no, key}     offers the guest something like it
//   reserve {no, key}  that line comes from stock control
//   line {no, key}     the line you are on: for the ping and the top of the cuff
//   ping               shows the shelf of that line for four seconds
//   sorry no?          five more minutes for that car, or the one that waits longest
//   runner no?         asks a colleague to take a bag out
//   reply id           answers the newest message that asks something, by the reply's id or place; or {message, id}
//   bell               ding
//   back               back from the break, or no break at all
//   clockIn {cart: 0..3}?  the day begins; it waits for this, or for E at the machine
//   excuse {id, delta} what was said about an incident: its bill times delta. Also after the day is done
//   clockOut           leaves the office: day.done. The office is the last phase; no clock runs in it, summary() is ready, E does the same
//   settings {relaxed, pace}
//
// What other parts may set or call: day.spots.push({l, x, z, r?, verb, text?, when?(day), use(day), first?}) adds a thing E does somewhere;
// day.playing = true while a break activity runs; day.hit(contact); day.smileBy(n, why); day.crewBy(id, n, why); day.remember(weight, text)
// (weight 1 to 10, the top three are told tonight); day.hear(from, text);
// day.standing.push({id, l, x, z, r}) for people who block the way; day.save.get(key), day.save.set(key, value).
import {createDriver} from '../drive/index.mjs'
import {near} from '../sim/work-terms.mjs'
import {leaveThings, tidying} from './day-tidy.mjs'
import {DayNext} from './day-next.mjs'
import {CHATTER, EARNED, PHASES, PLAN, SUN, WEEK} from './day-plan.mjs'
import {ended, liters} from './day-orders.mjs'
import {keepDay, keptOf, resumeDay} from './keep.mjs'
import {openSave} from './save.mjs'
import {STEPS, weekAfter, writeUpsAfter} from './week.mjs'
import {viewOf} from './view.mjs'

const CLOCK_IN = {id: 'clockin', name: 'Clock in', secs: 0, from: 7.5, to: 7.5}
const ASKS = new Set(['offer', 'flash', 'arrived', 'empty'])
const OFFICE = {id: 'office', name: 'The office', secs: 0, from: 18, to: 18}

export class Day extends DayNext {
  constructor(world, options = {}) {
    super(world, {eye: 1.62, ...options, mode: 'day', late: PLAN.car.onTime})
    this.driver = createDriver(world)
    this.driver.reset(this.me, this.riding)
    this.bodies = null // (l, x, z, r) => [{id, x, z, r, vx, vz, down}], the people who walk about near there
    this.solids = null // (l, x, z, r) => [{id, what: 'car', x, z, hx, hz, yaw, vx, vz, touched(speed)}], boxes that move, near there
    this.kept = null // {phase, clock}: where this day goes on if the page is closed now
    this.resume()
  }
  /** Called by the shift before anything else exists: the day is set out here. */
  schedule() {
    const {options} = this
    this.save = options.save || openSave()
    const week = (this.week = this.save.week)
    this.weekday = options.weekday ?? week.day
    this.plan = WEEK[this.weekday]
    this.vehicle = 'foot'
    this.agenda = []
    this.spots = []
    this.leftovers = [] // at the bench at closing, to be brought home
    this.keys = new Set(week.keys)
    this.tools = new Set(week.tools)
    this.standing = []
    this.askedAt = -9
    this.freeAt = 0
    this.world.breakables.reset()
    this.pingAt = this.pingFrom = this.said = 0
    this.pinged = null
    this.lineOn = false
    this.playing = false
    this.atWork = true
    this.closed = false // work is over, the office is open
    this.set({relaxed: false, pace: 1, ...this.save.get('settings'), ...(options.relaxed != null && {relaxed: options.relaxed})})
    this.stats = {
      onTime: 0,
      late: 0,
      missed: 0,
      mine: 0,
      taken: 0,
      wrong: 0,
      slips: 0,
      scans: 0,
      trips: 0,
      empty: 0,
      gaveBack: 0,
      tidied: 0,
      dented: 0,
      bumped: 0,
      power: 0,
    }
    this.bins = []
    this.setTrouble()
    this.setOrders()
    this.setGuests(week)
    this.phaseAt = -1
    this.phaseFrom = 0
  }
  set({relaxed, pace} = {}) {
    if (relaxed != null) this.relaxed = !!relaxed
    if (pace) this.pace = Math.min(1.5, Math.max(0.5, pace))
    this.ease = this.relaxed ? 1.7 : 1 // promises and patience are this much longer
    this.lineOn = this.relaxed
  }
  liters(key) {
    return liters(this.by.get(key))
  }
  /** Something happened. Every part hears of it. */
  tell(kind, data = {}) {
    this.events.push({kind, t: this.t, ...data})
    if (ASKS.has(kind) || (kind === 'message' && data.reply)) this.askedAt = this.t
  }
  /** Words with nothing else to them. The lift and the bench still speak the shift's way, for its sounds. */
  say(text, tone = 'info', extra) {
    if (tone === 'ride' || tone === 'arrive' || tone === 'tap') return super.say(text, tone, extra)
    this.tell('say', {text, tone, ...extra})
  }
  /** A day that was left goes on where its last part began. One picked from the menu for fun is not kept. */
  get keeps() {
    return this.options.weekday == null
  }
  resume() {
    const kept = this.keeps && keptOf(this.save)
    if (!kept) return
    try {
      resumeDay(this, kept)
    } catch (error) {
      // The park has changed under it, or the note is damaged: the day begins again, the week stays.
      console.warn('The kept day could not go on:', error.message)
      this.save.today = null
      return
    }
    this.kept = {phase: kept.phase, clock: kept.clock}
    this.tell('clockIn')
    for (const r of this.runners) if (r.state === 'out') this.tell('runner', {who: r.id, order: r.order, state: 'out'})
    this.beginPhase()
  }
  keep() {
    if (!this.keeps) return
    const today = this.phaseAt > 0 ? keepDay(this) : null // the morning has nothing to lose yet
    this.save.today = today
    this.kept = today && {phase: today.phase, clock: today.clock}
  }
  /** Start the day again: what was kept of it goes. */
  forget() {
    if (this.keeps) this.save.today = null
    this.kept = null
  }
  // ---- time ----
  get phaseNow() {
    return this.closed ? OFFICE : PHASES[this.phaseAt] || CLOCK_IN
  }
  get phaseId() {
    return this.phaseNow.id
  }
  get phase() {
    return this.phaseNow.name
  }
  /** Hours, 0 to 24. While the break lasts, what is promised counts from when it ends. */
  hourAt(t) {
    let i = Math.max(0, this.phaseAt),
      s = t - this.phaseFrom
    if (this.phaseAt < 0) return CLOCK_IN.from
    if (PHASES[i].id === 'break' && t > this.t) i++
    while (i < PHASES.length - 1 && s > PHASES[i].secs) {
      s -= PHASES[i].secs
      if (PHASES[++i].id === 'break') i++
    }
    const p = PHASES[i]
    return p.from + ((p.to - p.from) * s) / p.secs
  }
  get hour() {
    return this.hourAt(this.t)
  }
  /** The hour the light shows: sunny from the first minute, golden in the rush, dusk when the gates shut. */
  get sun() {
    const h = this.hour,
      i = SUN.findIndex(k => k[0] >= h)
    if (i < 1) return SUN.at(i)[1]
    const [a, b] = [SUN[i - 1], SUN[i]]
    return a[1] + ((b[1] - a[1]) * (h - a[0])) / (b[0] - a[0])
  }
  clock(t = this.t) {
    const m = Math.max(0, Math.floor(this.hourAt(t) * 60 + 0.01)),
      h = Math.floor(m / 60)
    return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')}`
  }
  /** The carts in the row differ only in where they stand; the one you pick is yours. */
  clockIn({cart} = {}) {
    const c = this.world.of('carts')[cart]
    if (c && !this.clocked) Object.assign(this.cart, {l: c.l, x: c.x, z: c.z, stand: c.stand})
    this.clocked = true
    this.tell('clockIn')
    this.nextPhase()
  }
  nextPhase() {
    const was = this.phaseId,
      lasted = this.t - this.phaseFrom
    if (was === 'break') this.afterBreak(lasted)
    this.phaseAt++
    this.phaseFrom = this.t
    this.keep()
    this.beginPhase()
  }
  /** What this part of the day has in store. */
  beginPhase() {
    const {id, name} = this.phaseNow,
      {plan} = this,
      list = (what, f) => (plan[what][id] || []).forEach(s => this.in(s, f))
    this.tell('phase', {id, name})
    list('offers', () => this.whenCalm(() => this.offer()))
    list('flash', () => this.whenCalm(() => this.offer(true)))
    list('theirs', () => this.fromTheOthers(this.t < 9))
    for (const [phase, s, who, text, favour] of plan.notes)
      if (phase === id)
        this.in(s, () => (favour ? this.whenCalm(() => this.favour(who, text, favour)) : this.person(who).here && this.hear(who, text)))
    for (const [phase, s, moment] of CHATTER) if (phase === id) this.in(s, () => this.whenCalm(() => this.chat(moment)))
    if (plan.second?.phase === id) this.in(0, () => this.runners.push(this.runner(plan.second.id)))
    if (plan.leaves?.phase === id) this.in(plan.leaves.at, () => this.leave(plan.leaves.id))
    if (id === 'break') this.breakBegins()
    if (id === 'closing') this.in(6, () => leaveThings(this))
  }
  /** When the gates shut, as far as anybody can tell now. */
  get shutAt() {
    return (
      this.t + PHASES.slice(Math.max(0, this.phaseAt)).reduce((n, p) => n + (p.id === 'break' ? 0 : p.secs), 0) - (this.t - this.phaseFrom)
    )
  }
  /** What asks something of you waits until the last thing that did has had a moment, but not past its phase. */
  whenCalm(f, phase = this.phaseAt) {
    if (this.phaseAt !== phase) return
    const wait = this.askedAt + PLAN.breath - this.t
    if (wait > 0) this.in(wait, () => this.whenCalm(f, phase))
    else f()
  }
  in(s, f) {
    const at = this.t + s,
      i = this.agenda.findIndex(q => q[0] > at)
    this.agenda.splice(i < 0 ? this.agenda.length : i, 0, [at, f])
  }
  /** Everything with a clock on it stands still for the break; the others see to the cars that are here. */
  breakBegins() {
    this.atWork = false
    for (const o of this.offers.slice()) this.letGo(o, true)
    for (const c of this.cars) if (c.state === 'in' && !c.who && c.order.state === 'staged') this.lend(this.person(this.anyCrew()), c.order)
  }
  afterBreak(lasted) {
    for (const o of this.orders)
      if (!ended(o)) {
        o.due += lasted
        o.comes += lasted
      }
    for (const c of this.cars) if (c.state === 'in') c.at += lasted
    this.gateAt = this.t // the first car does not pull in with the bell
    this.lateAt = this.t + PLAN.lateBack.every
    this.lateCost = 0
    const {me} = this
    if (!this.playing && (this.cartNear || me.x < -36)) this.atWork = true
  }
  comeBack() {
    this.playing = false
    this.atWork = true
    if (this.phaseId === 'break') this.nextPhase()
  }
  /** Nobody took it. Somebody else has to, if there is anybody. */
  letGo(o, kindly) {
    this.offers.splice(this.offers.indexOf(o), 1)
    o.state = 'missed'
    const picker = this.person('gutter').here
    // One that came for a free tote is an extra: nobody minds when you leave it.
    if (o.spare) kindly = true
    if (!kindly) this.smileBy(PLAN.smile.ignored * (picker ? 0.7 : 1), picker ? 'Gutter took what you left' : 'An order nobody took')
    else if (!this.trip.length && this.phaseId !== 'break') this.smileBy(PLAN.smile.idle, 'Empty cart, and you said no')
    if (!kindly && picker) this.crewBy('gutter', -0.02, 'They took what you left')
    this.tell('passed', {order: o, who: picker ? 'gutter' : null})
  }
  // ---- sixty steps a second ----
  step(dt, input = {}) {
    if (this.done) return
    this.n++
    // No clock runs before the machine is stamped, or in the office after closing.
    if (!this.clocked || this.closed) return this.body(dt, input)
    const d = dt * this.pace
    this.t += d
    while (this.agenda.length && this.agenda[0][0] <= this.t) this.agenda.shift()[1]()
    this.body(dt, input)
    this.world.breakables.step?.(d, this.me)
    const c = this.choice
    if (c && !near(this.me, c.at.l, c.at.stand, 2.6)) this.choice = null
    this.tickRunners()
    this.tickWords()
    if (this.phaseId !== 'break') this.work60(d)
    this.whenFree()
    const at = this.t - this.phaseFrom
    if (this.phaseId === 'closing' && at > PLAN.closing.least && !this.openWork() && !tidying(this)) this.closeUp()
    else if (at >= this.phaseNow.secs) {
      if (this.phaseId === 'closing') this.lastMinutes()
      else this.nextPhase()
    }
  }
  /** Whoever is done early gets the next one early, and a free tote draws one too. That is what knowing the way is worth. */
  whenFree() {
    const {wait, tote, lastCall} = PLAN.free,
      {running} = this.plan,
      shut = this.phaseId === 'break' || (this.phaseId === 'closing' && this.t - this.phaseFrom > lastCall),
      full = running
        ? this.orders.some(o => !ended(o))
        : this.offers.length || this.yours().length || (!this.trip.length && this.hand) || !this.cart.totes.includes(null)
    if (shut || full) this.freeAt = this.t
    if (this.t - this.freeAt < (this.trip.length ? tote : wait)) return
    this.freeAt = this.t
    const spare = this.trip.length > 0
    this.whenCalm(() => {
      if (running) return this.fromTheOthers(true)
      const o = this.offer()
      if (o) o.spare = spare
    })
  }
  /** The part of a step that rests during the break. */
  work60(d) {
    this.warm(d)
    this.tickCars()
    for (const o of this.offers.slice()) if (this.t > o.until) this.letGo(o)
    if (!this.atWork && this.phaseId === 'rush') this.lateBack()
    this.nextShopper ??= this.t + 5
    if (this.t > this.nextShopper) this.shopper()
  }
  lateBack() {
    if (!this.playing && this.cartNear) this.atWork = true
    if (this.t < this.lateAt || this.lateCost >= PLAN.lateBack.most) return
    if (!this.lateCost) this.hear('brightly', 'The break was the bit before this.')
    this.lateAt += PLAN.lateBack.every
    this.lateCost++
    this.smileBy(PLAN.smile.lateBack, 'Late back from the break')
  }
  /** Guests shop too. The till tells the computer; a pocket does not. */
  shopper() {
    this.nextShopper = this.t + PLAN.stock.shopper * this.rng.range(0.6, 1.4)
    const a = this.rng.pick(this.world.addresses)
    if (this.ledger.shelf(a.key) < 1 || (Math.hypot(a.x - this.me.x, a.z - this.me.z) < 6 && a.l === this.me.l)) return
    this.ledger.sell(a.key)
    if (this.rng.next() > PLAN.stock.thief) this.believed.set(a.key, Math.max(0, this.believed.get(a.key) - 1))
  }
  /** One step of the feet, or of what they stand on. */
  move(input, dt) {
    const {load, damage, riding: vehicle} = this,
      bodies = (l, x, z, r) => [
        ...(this.bodies?.(l, x, z, r) || []),
        ...this.standing.filter(b => b.l === l && Math.hypot(b.x - x, b.z - z) < r + b.r),
      ]
    const contacts = this.driver.step(this.me, input, dt, {vehicle, load, damage, bodies, solids: this.solids, lines: this.world.lines})
    for (const [kind, data] of this.driver.news()) this.tell(kind, data)
    for (const c of contacts) this.hit(c)
  }
  // ---- the end ----
  openWork() {
    return this.orders.some(o => !ended(o)) || this.offers.length > 0
  }
  lastMinutes() {
    const over = this.t - this.phaseFrom - this.phaseNow.secs
    if (!this.openWork() || over > PLAN.closing.overtime) return this.closeUp()
    if (this.overtime) return
    this.overtime = true
    this.say('The gates are shut. See the last guests off', 'order')
  }
  /** Work is over and counted. The talk in the office is all that is left of the day. */
  closeUp() {
    if (this.closed) return
    for (const o of this.orders) {
      // What is on the staging shelf is safe there until morning. What nobody finished is not.
      if (ended(o)) continue
      if (o.state === 'staged' && o.car?.state !== 'in') this.night(o)
      else this.lose(o, 'late', `${o.guest}’s order was still here when the lights went out`, PLAN.smile.unfinished)
    }
    // Boxes that fell off the cart and were never picked up, from orders long handed over.
    for (const f of this.fallen.splice(0)) this.ledger.toReserve(f.key, 1)
    for (const a of this.leftovers.splice(0)) this.ledger.toReserve(a.key, 1)
    if (this.hand?.type === 'item') this.putBack()
    this.hand = null
    this.agenda = []
    this.closed = true
    this.best = this.options.weekday == null ? this.save.keepBest(this.plan.id, Math.round(this.smile)) : null
    this.fileDay()
    this.tell('phase', {id: OFFICE.id, name: OFFICE.name})
  }
  clockOut() {
    if (this.closed) this.done = true
  }
  /** Writes the day into the week. A day picked from the menu for fun is not kept. */
  fileDay() {
    this.result = {...this.count(), best: this.best}
    if (this.options.weekday == null) this.save.week = weekAfter(this.week, this.result)
  }
  /** What was said in the office about an incident: its bill times delta. */
  excuse({id, delta}) {
    const i = this.incidents.find(i => i.id === id)
    if (!i) return
    i.bill = Math.round(i.bill * delta)
    const b = this.bills.find(b => b.incident === id)
    if (b) b.cost = i.bill
    if (this.closed) this.fileDay()
  }
  night(o) {
    this.away(o)
    o.state = 'returned'
  }
  /** The day in numbers and words, for the office and for the week. */
  count() {
    const s = this.stats,
      score = Math.round(this.smile),
      good = score >= PLAN.writeUp.over,
      after = writeUpsAfter(this.week.writeUps, {score, incidents: this.incidents.length, relaxed: this.relaxed}),
      earned = EARNED[this.weekday],
      bill = Math.round(this.bills.reduce((n, b) => n + b.cost, 0))
    return {
      mode: 'day',
      weekday: this.weekday,
      name: this.plan.name,
      relaxed: this.relaxed,
      score,
      good,
      orders: s.onTime + s.late + s.missed,
      handed: s.onTime + s.late,
      onTime: s.onTime,
      late: s.late,
      lost: s.missed,
      yours: s.mine,
      wrong: s.wrong,
      scans: s.scans,
      bumped: s.bumped,
      spree: +Math.max(0, this.spree + (good ? PLAN.pay.goodDay : 0) - bill / PLAN.pay.billPerSecond).toFixed(1),
      bills: this.bills.map(b => ({...b})),
      bill,
      incidents: this.incidents.map(i => ({...i})),
      moments: this.moments,
      gifts: this.gifts.slice(),
      moods: {...this.mood},
      earned: earned && !this.week.keys.includes(earned.id) && !this.week.tools.includes(earned.id) ? earned : null,
      writeUps: after.now,
      writeUp: after.step ? {step: after.step, name: STEPS[after.step], why: after.why} : null,
      cleared: after.now < this.week.writeUps,
      letGo: after.step >= PLAN.writeUp.last,
      metres: Math.round(this.me.walked),
      seconds: Math.round(this.t),
    }
  }
  summary() {
    return this.result || this.count()
  }
  view() {
    return viewOf(this)
  }
}
