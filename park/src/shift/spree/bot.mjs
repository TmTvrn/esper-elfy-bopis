// A shopper that plays through the same inputs a person has, to test the rules and to balance them.
// 'rookie' takes the first shelf it sees and goes home once; 'ace' plans by points a second and banks often.
import {turn} from '../sim/walker.mjs'
import {makeRng} from '../../../../game/src/core/rng.js'
import {SPREE} from './plan.mjs'
import {front} from './bonuses.mjs'

const SKILLS = {
  rookie: {run: false, choosy: false, tap: 1.1, bankAt: 9, slack: 9, dither: 2.5, turnRate: 3},
  ace: {run: true, choosy: true, tap: 0, bankAt: 0.85, slack: 2.5, dither: 0, turnRate: 6},
}

export function createSpreeBot(spree, skill = 'ace', seed = spree.options.seed) {
  const K = SKILLS[skill],
    rng = makeRng(seed + 99),
    {world, me, gate} = spree,
    groups = clusters(spree)
  let target = null, // {x,z,stand,y,home?}
    path = null,
    since = 0,
    still = 0,
    back = 0,
    pause = 0,
    speed = K.run ? 3.6 : 2.4,
    last = {x: me.x, z: me.z}
  const field = to => world.routes.level(world.routes.to({l: me.l, x: to[0], z: to[1]}, true), me.l, true),
    cost = (F, p) => world.routes.cost(F, me.l, p)
  const home = () => ({home: true, x: gate.x, z: gate.z, stand: [gate.x, gate.z]})

  function choose() {
    const from = field([me.x, me.z]),
      room = SPREE.cart.max - spree.pile.liters,
      back = field([gate.x, gate.z]),
      open = [],
      have = new Set([...spree.banked, ...spree.pile.items].map(it => it.key)),
      wanted = new Set(K.choosy ? spree.bonus.list.map(q => q.key).filter(k => !have.has(k)) : [])
    for (const g of groups) {
      if (g.done || !g.items.length) continue
      const d = cost(from, g.stand)
      if (!(d < 200)) continue
      const need = (d + cost(back, g.stand)) / speed + 3
      if (need + K.slack > spree.left) continue
      let liters = 0,
        value = 0,
        count = 0
      for (const it of g.items) {
        if (liters + it.liters > room) continue
        liters += it.liters
        value += it.value
        count++
      }
      for (const key of wanted) if (g.items.some(it => it.key === key)) value += SPREE.list.each * 2
      // the two prizes are worth going out of the way for
      if (K.choosy && g.items.some(it => it.special)) value += SPREE.golden.value
      if (value) open.push({g, d, score: value / (d / speed + 1.5 + count * 0.13 + liters / 300)})
    }
    if (!open.length) return home()
    if (!K.choosy) {
      open.sort((a, b) => a.d - b.d)
      return open[Math.floor(rng.next() * Math.min(12, open.length))].g
    }
    return open.reduce((a, b) => (b.score > a.score ? b : a)).g
  }
  const go = t => {
    target = t
    path = null
    still = 0
  }
  /** Points of the way ahead, fresh every half second. */
  function steerTo(dt) {
    if (!path || (since += dt) > 0.4) {
      since = 0
      const r = world.routes.from(world.routes.to({l: me.l, x: target.stand[0], z: target.stand[1]}, true), me, true)
      path = r.path
    }
    let p = target.stand
    for (const q of path)
      if (Math.hypot(q[0] - me.x, q[1] - me.z) > 1.1) {
        p = q
        break
      }
    if (Math.hypot(target.stand[0] - me.x, target.stand[1] - me.z) < 1.2) p = target.stand
    return p
  }
  /** On the rolling cart: look further ahead the faster it goes, and brake for bends and for the end. */
  function steerRide(left) {
    const v = me.ride.speed,
      p = path.find(q => Math.hypot(q[0] - me.x, q[1] - me.z) > 1 + v * 0.22) || target.stand,
      by = turn(me.ride.way, Math.atan2(p[0] - me.x, p[1] - me.z)),
      most = Math.min(Math.sqrt(Math.max(0, left - 0.9) * 12), 8 - 6 * Math.min(1, Math.abs(by) * 1.1))
    return {x: Math.max(-1, Math.min(1, by * 3)), z: v > most ? -1 : 1, yaw: me.yaw, pitch: -0.1, run: most > 4.5}
  }
  const facing = (x, z, dt) => {
    const d = turn(me.yaw, Math.atan2(x - me.x, z - me.z))
    return me.yaw + Math.sign(d) * Math.min(Math.abs(d), K.turnRate * dt)
  }

  return {
    get target() {
      return target
    },
    input(dt) {
      const idle = {x: 0, z: 0, yaw: me.yaw, pitch: me.pitch}
      if (spree.state !== 'go') return idle
      if ((pause -= dt) > 0) return idle
      const backHome = cost(field([gate.x, gate.z]), [me.x, me.z]) / speed
      if (!target?.home && (spree.left < backHome * 1.15 + K.slack || spree.pile.liters > SPREE.cart.max * K.bankAt)) {
        spree.act('reach', false)
        go(home())
      }
      if (!target) go(choose())
      if (back > 0) {
        back -= dt
        return {x: rng.next() > 0.5 ? 0.6 : -0.6, z: -1, yaw: me.yaw, pitch: 0}
      }
      const near = Math.hypot(target.stand[0] - me.x, target.stand[1] - me.z)
      if (target.home) {
        if (spree.inGate() && !spree.pile.items.length && spree.left > 8) {
          target = null
          return idle
        }
        // Waiting at the gate for the horn when there is no time to go out again.
        if (spree.inGate() && spree.left < 8) return idle
      } else if (!me.ride?.on && (near < 0.55 || (near < 1.3 && still > 0.3))) {
        const yaw = facing(target.x, target.z, dt),
          pitch = Math.atan2(target.y - me.y - SPREE.eye, Math.hypot(target.x - me.x, target.z - me.z))
        if (Math.abs(turn(yaw, Math.atan2(target.x - me.x, target.z - me.z))) < 0.3) {
          still += dt
          let enough
          if (K.tap) {
            // one at a time, looking at each
            if ((since += dt) > K.tap) {
              since = 0
              enough = !spree.takeOne(SPREE.arm.sweep) || rng.next() < 0.18
            }
          } else {
            spree.act('reach', true)
            enough =
              still > 0.5 + spree.combo * 0.2 || (still > 0.6 && !spree.store.aim(me, SPREE.arm.sweep, null, q => spree.pile.fits(q)))
          }
          if (enough) {
            spree.act('reach', false)
            target.done = true
            target = null
            pause = K.dither
          }
        }
        return {x: 0, z: 0, yaw, pitch}
      }
      const p = steerTo(dt),
        yaw = facing(p[0], p[1], dt),
        off = turn(yaw, Math.atan2(p[0] - me.x, p[1] - me.z)),
        slow = near < 1.4 ? 0.45 : 1
      const moved = Math.hypot(me.x - last.x, me.z - last.z)
      last = {x: me.x, z: me.z}
      still = moved < dt * 0.4 ? still + dt : Math.max(0, still - dt * 0.5)
      if (me.ride?.on) return steerRide(near)
      if (still > 1.4 && near >= 1.3) {
        back = 0.4
        if (!target.home) target.done = true
        target = target.home ? target : null
        path = null
        still = 0
        return idle
      }
      return {
        x: Math.sin(off) * slow,
        z: Math.max(0.15, Math.cos(off)) * slow,
        run: K.run && near > 5 && Math.abs(off) < 0.25,
        yaw,
        pitch: -0.1,
      }
    },
  }
}

/** The shelves as places to stop at: a meter or so of one face, with everything on it. */
function clusters(spree) {
  const {world, gate} = spree,
    by = new Map()
  for (const it of spree.items) {
    if (it.l !== gate.l) continue
    const key = it.special === 'giant' ? 'giant' : `${Math.floor(it.x / 1.4)}:${Math.floor(it.z / 1.4)}:${it.ang.toFixed(1)}`
    ;(by.get(key) || by.set(key, []).get(key)).push(it)
  }
  const out = []
  for (const items of by.values()) {
    items.sort((a, b) => b.value - a.value)
    const it = items[0],
      stand = it.loose ? [it.x, it.z] : front(it, world)
    if (stand) out.push({x: it.x, z: it.z, y: it.y + it.h / 2, stand, items, done: false})
  }
  return out
}

/** Play a whole run and give its summary. */
export function playSpree(spree, bot, each) {
  const dt = 1 / 60
  for (let i = 0; i < 60 * 200 && !spree.done; i++) {
    spree.step(dt, bot.input(dt))
    each?.(spree)
    spree.events.length = 0
  }
  return spree.summary()
}
