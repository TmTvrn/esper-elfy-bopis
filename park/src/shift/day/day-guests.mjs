// Guests and the crew: cars that will not wait, the runners, who does you a favour and who does not, and what is said at the window.
import {CREW, PLAN, TROUBLE} from './day-plan.mjs'
import {MESSAGES} from '../crew-life/lines-messages.mjs'
import {GIFTS} from '../guests/gifts.mjs'
import {REGULARS} from '../guests/regulars.mjs'
import {DayBench} from './day-bench.mjs'
import {ended, ready} from './day-orders.mjs'

const DOING = {ottaline: 'Counting bins', pim: 'On the floor', pell: 'Up a ladder', gutter: 'Picking', desk: 'Packing'}
const MOOD_AT = ['tapping', 'cross', 'leaving']
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export class DayGuests extends DayBench {
  setGuests(week) {
    this.messages = []
    this.gifts = []
    this.sorries = PLAN.sorries
    this.mood = {...week.crew}
    this.crew = CREW.map(c => ({...c, here: this.plan.crew.includes(c.id), doing: ''}))
    this.runners = this.plan.runners.map(id => this.runner(id))
    this.coverAt = this.callAt = this.remarkAt = this.streak = 0
    this.heard = new Set()
    this.gateAt = -9
  }
  runner(id) {
    return {id, name: this.person(id).name, state: 'idle', order: null, from: 0, until: 0}
  }
  person(id) {
    return this.crew.find(c => c.id === id)
  }
  // ---- cars ----
  tickCars() {
    const {car, comes} = PLAN
    for (const o of this.orders) {
      if (ended(o) || o.bay) continue
      if (!o.said && this.t >= o.comes - comes.near) {
        o.said = true
        this.tell('nearby', {order: o, seconds: Math.max(0, o.comes - this.t)})
      }
      if (this.t >= o.comes && this.t - this.gateAt >= PLAN.car.apart && this.t - this.askedAt >= PLAN.breath) this.arrive(o)
    }
    for (const c of this.cars) {
      if (c.state === 'in') {
        const was = c.mood
        c.mood = this.moodOf(c)
        if (c.mood > was) this.tell('waiting', {order: c.order, mood: c.mood})
        if (this.waited(c) > car.gone && !this.inHand(c.order)) this.drivesOff(c)
        else this.helpUnasked(c)
      } else if (c.state === 'out' && this.t - c.left > 6) c.state = 'gone'
    }
  }
  /** Seconds waited, less what "five more minutes" bought. */
  waited(c) {
    return (this.t - c.at) / this.ease - c.bought
  }
  moodOf(c) {
    const w = this.waited(c)
    return MOOD_AT.filter(k => w >= PLAN.car[k]).length
  }
  arrive(o) {
    const taken = new Set(this.cars.filter(c => c.state !== 'gone').map(c => c.bay)),
      free = this.world.of('bay').filter(b => !taken.has(b))
    if (!free.length) return
    this.gateAt = this.t
    const c = {order: o, bay: this.rng.pick(free), at: this.t, state: 'in', hue: this.cars.length, mood: 0, bought: 0, who: null}
    o.bay = c.bay
    o.car = c
    this.cars.push(c)
    this.tell('arrived', {order: o, bay: c.bay})
  }
  inHand(o) {
    return this.hand?.type === 'order' && [this.hand.order, ...this.hand.more].includes(o)
  }
  drivesOff(c) {
    const o = c.order
    c.state = 'out'
    c.left = this.t
    this.lose(o, 'left', `${o.guest} waited, and waited, and left without it`)
  }
  /** How much of a wait or a lost guest is yours: all of it for your own orders, and for every bag on the day you are the runner. */
  onYou(o) {
    return !o.theirs || this.plan.running ? 1 : PLAN.smile.waitedForThem
  }
  lose(o, why, story, cost = PLAN.smile.lost) {
    this.away(o)
    o.state = 'missed'
    this.stats.missed++
    this.smileBy(cost * this.onYou(o), why === 'left' ? 'A guest drove off' : 'An order never made it')
    this.remember(o.theirs ? 5 : 7, story)
    this.tell('lost', {order: o, why})
    if (why === 'left') this.remark('late')
  }
  sorry(no) {
    const c = this.cars
      .filter(c => c.state === 'in' && (no == null || c.order.no === +no))
      .sort((a, b) => this.waited(b) - this.waited(a))[0]
    if (!c) return this.say('Nobody is waiting', 'info')
    if (!this.sorries) return this.say('No more sorries today. They have heard them all', 'warn')
    this.sorries--
    c.bought += PLAN.car.sorry
    c.order.sorry = true
    c.mood = this.moodOf(c)
    this.tell('sorry', {order: c.order, left: this.sorries})
  }
  // ---- runners ----
  tickRunners() {
    const {runner} = PLAN
    for (const r of this.runners) {
      if (r.until > this.t) continue
      if (r.state === 'out') {
        const o = r.order
        r.state = 'back'
        r.until = this.t + runner.back
        r.order = null
        if (!ended(o)) this.handOver(o, r.id)
        this.tell('runner', {who: r.id, order: o, state: 'back'})
      } else if (r.state === 'back') {
        r.state = 'idle'
        if (r.leaves) this.sendHome(r)
        else if (r.once) this.runners = this.runners.filter(q => q !== r)
      }
      if (r.state !== 'idle' || r.off > this.t || r.once) continue
      const o = this.orders
        .filter(
          o =>
            ready(o) &&
            o.car?.state === 'in' &&
            !o.car.who &&
            o.parts.every(p => p.at === 'shelf') &&
            this.t - Math.max(o.car.at, o.stagedAt) > runner.notice,
        )
        .sort((a, b) => this.waited(b.car) - this.waited(a.car))[0]
      if (o) this.sendOut(r, o)
    }
    for (const c of this.crew) c.doing = this.doing(c)
  }
  sendOut(r, o) {
    r.state = 'out'
    r.order = o
    r.from = this.t
    r.until = this.t + PLAN.runner.out
    o.car.who = 'runner'
    o.state = 'walking'
    for (const p of o.parts) p.at = 'gone'
    this.tell('runner', {who: r.id, order: o, state: 'out'})
  }
  leave(id) {
    const r = this.runners.find(q => q.id === id)
    if (!r) return
    r.leaves = true
    if (r.state === 'idle') this.sendHome(r)
  }
  sendHome(r) {
    this.runners = this.runners.filter(q => q !== r)
    this.person(r.id).here = false
  }
  doing(c) {
    if (!c.here) return 'Not in today'
    const r = this.runners.find(r => r.id === c.id)
    if (!r) return c.boss ? 'Watching the score' : DOING[c.id]
    if (r.off > this.t) return 'Taking a minute'
    return r.state === 'out' ? `On the way to bay ${r.order.bay.tag}` : r.state === 'back' ? 'Walking back' : 'Ready for a car'
  }
  // ---- help ----
  anyCrew(test = () => true) {
    const list = this.crew.filter(c => c.here && !c.boss && test(c))
    return list.length ? this.rng.pick(list).id : null
  }
  /** Who likes you best among those with their hands free. */
  friend() {
    return this.crew
      .filter(c => c.here && !c.boss && !this.runners.some(r => r.id === c.id))
      .sort((a, b) => this.mood[b.id] - this.mood[a.id])[0]
  }
  /** Somebody who likes you sees a car you will not reach, and goes. */
  helpUnasked(c) {
    const o = c.order,
      {again, least, late} = PLAN.cover
    if (c.who || !ready(o) || this.t < this.coverAt || PLAN.car.gone - this.waited(c) > late) return
    const f = this.friend()
    if (!f || this.mood[f.id] < least) return
    this.coverAt = this.t + again
    this.lend(f, o)
    this.hear(f.id, `Bay ${o.bay.tag} is mine. You owe me nothing. Maybe a doughnut.`)
    this.remember(4, `${f.name} covered a car for you without being asked`)
  }
  lend(f, o) {
    const r = {...this.runner(f.id), once: true}
    this.runners.push(r)
    this.sendOut(r, o)
  }
  callRunner(no) {
    const waiting = this.orders
        .filter(o => ready(o) && o.car?.state === 'in' && !o.car.who && (no == null || o.no === +no))
        .sort((a, b) => this.waited(b.car) - this.waited(a.car))[0],
      f = this.friend()
    if (!waiting) return this.say('No bag is waiting for a runner', 'info')
    if (this.t < this.callAt || !f) return this.say('Nobody has their hands free', 'warn')
    this.callAt = this.t + PLAN.call.again
    if (this.mood[f.id] < PLAN.call.least) {
      this.crewBy(f.id, -0.03, 'You asked again')
      return this.hear(f.id, this.rng.pick(['Now you need me.', 'Ask someone you have not run over.', 'I am very busy. Look how busy.']))
    }
    this.crewBy(f.id, -0.07, 'You asked for help')
    this.lend(f, waiting)
    this.tell('runner', {who: f.id, order: waiting, state: 'called'})
    this.hear(f.id, `On it. Bay ${waiting.bay.tag}.`)
  }
  crewBy(id, by, why) {
    if (!id || !(id in this.mood)) return
    this.mood[id] = clamp(this.mood[id] + by)
    this.tell('crew', {who: id, mood: this.mood[id], why})
  }
  // ---- words ----
  /** reply: [{id, label, mood?, smile?, then?, does?}] what it changes, what they say back, what it sets off. */
  hear(from, text, reply) {
    const m = {from, name: this.person(from)?.name || from, text, t: this.t, ...(reply && {reply, id: ++this.said})}
    this.messages.unshift(m)
    this.messages.length = Math.min(12, this.messages.length)
    this.tell('message', m)
  }
  /** One of the crew's own lines for this moment, never the same twice a day. */
  chat(moment) {
    const list = MESSAGES[moment].filter(m => this.person(m.from).here && !this.heard.has(m))
    if (!list.length) return
    const m = this.rng.pick(list)
    this.heard.add(m)
    this.hear(m.from, m.text, m.reply)
  }
  /** A remark on how it goes, not too often. */
  remark(moment) {
    if (this.t < this.remarkAt) return
    this.remarkAt = this.t + PLAN.chat.again
    this.in(3, () => this.chat(moment))
  }
  /** A favor somebody asks for. It costs you now and pays back later. */
  favour(who, text, does) {
    if (!this.person(who).here) return
    this.hear(who, text, [
      {
        id: 'yes',
        label: 'Sure',
        mood: 0.16,
        does,
        then: does === 'cover' ? 'You are the best. One minute.' : 'It is on your cuff. Thank you.',
      },
      {id: 'no', label: 'Not now', mood: -0.05, then: 'Right. No. Fine.'},
    ])
  }
  reply(value) {
    const m = this.messages.find(m => m.reply && (value?.message == null || m.id === value.message)),
      r = m?.reply.find(r => r.id === (value?.id ?? value)) || m?.reply[value]
    if (!r) return
    delete m.reply
    if (r.mood) this.crewBy(m.from, r.mood, r.label)
    if (r.smile) this.smileBy(r.smile, r.label)
    if (r.then) this.in(1.4, () => this.hear(m.from, r.then))
    if (r.does === 'cover') {
      const q = this.runners.find(r => r.id === m.from) || this.runners[0]
      if (q) q.off = this.t + 60
    } else if (r.does === 'order') {
      const o = this.offer()
      if (o) o.until += 60
    }
  }
  /** What nobody answered is answered by silence. */
  tickWords() {
    for (const m of this.messages) if (m.reply && this.t - m.t > PLAN.chat.answer) delete m.reply
  }
  // ---- the window ----
  /** What is wrong with the bag, compared with what was asked for. */
  judge(o) {
    const wrong = [],
      bag = o.bag.map(b => ({...b})),
      say = (key, why) => wrong.push({key, name: this.name(key), why})
    for (const l of o.lines) {
      if (l.dropped) continue
      for (let n = 0; n < l.qty; n++) {
        const i = bag.findIndex(b => b.key === l.key)
        if (i < 0) say(l.key, 'short')
        else if (bag.splice(i, 1)[0].melted) say(l.key, 'melted')
      }
    }
    // Something else in its place is a wrong thing; something on top is an extra one.
    for (const b of bag) {
      const gap = wrong.find(w => w.why === 'short')
      if (gap) Object.assign(gap, {why: 'wrong', got: this.name(b.key)})
      else say(b.key, 'extra')
    }
    return wrong
  }
  handOver(o, by) {
    const c = o.car,
      S = PLAN.smile,
      wrong = this.judge(o),
      waited = this.waited(c),
      onTime = waited <= PLAN.car.onTime && !o.sorry,
      late = c.mood >= 2 ? S.cross : onTime ? 0 : S.slow,
      share = !o.theirs ? 1 : by === 'you' ? S.theirs : 0, // what the others do from start to end is their score, not yours
      blame = by === 'you' ? 1 : share // the wrong bag is all yours, whoever packed it
    c.state = 'out'
    c.left = this.t
    o.state = 'done'
    o.handed = this.t
    o.wrong = wrong
    for (const p of o.parts) p.at = 'gone'
    const dented = this.showDents(o, blame)
    for (const b of o.bag) b.melted || b.refused ? this.ledger.spoil(b.key, 1) : this.ledger.handOver(b.key, 1)
    o.bag = []
    const bad = Math.max(
        S.mostWrong,
        wrong.reduce((n, w) => n + S[w.why], 0),
      ),
      mood = clamp(c.mood + (wrong.length > 1 ? 2 : wrong.length), 0, 3),
      perfect = !wrong.length && !dented.length && onTime
    this.stats[onTime ? 'onTime' : 'late']++
    this.stats.wrong += wrong.length
    if (!o.theirs) this.stats.mine++
    const tip = +(
      o.theirs
        ? by === 'you' && perfect
          ? PLAN.pay.carried
          : 0
        : (this.pay(o) + (perfect ? PLAN.pay.perfect + PLAN.pay.together * o.together : 0)) * (wrong.length ? 0.5 : 1)
    ).toFixed(1)
    this.spree += tip
    if (bad + late < 0)
      this.smileBy(bad * blame + late * (by === 'you' ? this.onYou(o) : share), wrong.length ? this.complaint(wrong[0]) : 'A long wait')
    else
      this.smileBy(
        (S.handed + (o.flash ? S.flash : 0) + S.together * o.together + (o.stagedAt <= o.due ? S.prompt : 0)) * share,
        o.flash ? 'A flash order, on time' : 'On time and right',
      )
    this.tell('handed', {order: o, by, onTime, mood, wrong, dented, tip})
    this.tellTale(o, by, wrong, waited)
    if (!o.theirs) this.streak = perfect ? this.streak + 1 : 0
    this.longest = Math.max(this.longest, this.streak)
    if (this.streak && this.streak % PLAN.chat.praise === 0 && !o.theirs) this.remark('praise')
    else if (!perfect && c.mood && share) this.remark('late')
    if (by === 'you') this.thank(o, mood)
  }
  /** Dented things at the window: taken with a sigh, or not taken. [{key, name, refused}] */
  showDents(o, share) {
    const list = o.bag
      .filter(b => b.dented && !b.melted)
      .map(b => {
        b.refused = this.rng.next() < TROUBLE.refuses
        return {key: b.key, name: this.name(b.key), refused: b.refused}
      })
    for (const d of list)
      this.smileBy(
        PLAN.smile[d.refused ? 'refused' : 'dented'] * share,
        d.refused ? `${d.name}, dented and sent back` : `${d.name}, a little square`,
      )
    this.stats.dented += list.length
    if (list.some(d => d.refused)) this.remember(4, `${o.guest} looked at the dent, then at you, and gave it back`)
    return list
  }
  complaint(w) {
    return {
      wrong: `${w.got} is not ${w.name}`,
      short: `No ${w.name} in the bag`,
      melted: `${w.name}, melted`,
      extra: `Nobody ordered ${w.name}`,
    }[w.why]
  }
  tellTale(o, by, wrong, waited) {
    const w = wrong[0]
    if (w?.why === 'melted') this.remember(6, `${o.guest} ordered ${w.name} and got soup`)
    else if (w?.why === 'wrong') this.remember(6, `${o.guest} asked for ${w.name} and got ${w.got}`)
    else if (w?.why === 'short') this.remember(4, `${o.guest} drove home without ${w.name}`)
    else if (o.flash && by === 'you' && waited < 30)
      this.remember(5, `A flash order for ${o.guest}, in the car ${Math.max(1, Math.round(waited))} seconds after they pulled in`)
    else if (by === 'you' && PLAN.car.gone - waited < 20) this.remember(5, `${o.guest} had the engine running when you reached the window`)
  }
  /** Now and then somebody happy has brought you something. The regulars bring their own. */
  thank(o, mood) {
    const known = REGULARS.find(r => r.name === o.guest)
    if (mood || this.gifts.length >= 2 || this.rng.next() > (known ? 0.4 : 0.1)) return
    const had = [...this.week.gifts, ...this.gifts],
      g = this.rng.pick(GIFTS.filter(g => !had.includes(g.id) && (!known || known.gifts.includes(g.id))))
    if (!g) return
    this.gifts.push(g.id)
    this.remember(3, `${o.guest} gave you a present: ${g.name}`)
    this.tell('gift', {from: o.guest, id: g.id, name: g.name})
  }
  /** Whoever is at the window reads the code on the bag. Not everybody does. */
  offerBag(car, o) {
    const c = car.order
    if (o === c) {
      this.dropBag(o)
      return this.handOver(o, 'you')
    }
    this.stats.slips++
    if (this.rng.next() < PLAN.noticesWrongBag) {
      car.bought -= 12
      this.smileBy(PLAN.smile.wrongBag, 'The wrong bag at the window')
      return this.tell('refuse', {order: c, shown: o.code})
    }
    // Off it goes, to the wrong home. The bag they came for stays on its shelf, and the other guest will find none.
    this.dropBag(o)
    ;[o.bag, c.bag] = [c.bag, o.bag]
    this.tell('swapped', {order: c, with: o})
    const at = o.parts
    o.parts = c.parts
    c.parts = at
    if (o.tote < 0 && c.tote >= 0) {
      this.cart.totes[c.tote] = o
      o.tote = c.tote
      c.tote = -1
    }
    const state = o.state
    o.state = c.state
    c.state = state
    if (this.hand?.order === c) this.hand.order = o
    this.handOver(c, 'you')
  }
  dropBag(o) {
    const all = [this.hand.order, ...this.hand.more].filter(q => q !== o)
    this.hand = all.length ? {type: 'order', order: all[0], n: all[0].parts.length, more: all.slice(1)} : null
  }
}
