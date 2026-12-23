// The curb: guests' cars, the guest at the window, the runner taking bags out and the presents. A visit (visit.mjs) is
// one guest from arriving to driving off; the runners have their own file. Reads the day, never changes it, except to
// say that the cart has hit somebody.
import * as T from 'three'
import {createVisit} from './visit.mjs'
import {createRunners} from './runners.mjs'
import {createDust} from './car-view.mjs'
import {createEmotes} from './balloons.mjs'
import {createSayer} from './say.mjs'
import {gift as giftById} from './gifts.mjs'

const LOOK = 0.25 // seconds between looks at the day's picture
const HIT = {reach: 0.75, knock: 3.2, again: 4} // meters, m/s that knocks somebody over, seconds before the next

export function createGuestsPart(kit) {
  let root = null,
    dust,
    emotes,
    runners,
    say,
    visits = new Map(), // the rules' car -> its visit
    made = 0,
    looked = 0,
    waits = new Map(), // order no -> {mood, left}
    hitAt = new Map(),
    now = 0
  const people = [] // who the cars must stop for
  const floor = () => kit.world.levels['0']
  const sound = (name, options) => kit.parts.sound?.play?.(name, options)
  const visitOf = order => [...visits.values()].find(v => v.order === order || v.order.no === (order?.no ?? order))

  /** The cars near a spot, for the driving model: nobody walks or rides through them. */
  function solids(l, x, z, r) {
    if (l !== '0') return []
    const near = []
    for (const v of visits.values()) {
      const b = v.solid()
      if (b && Math.hypot(b.x - x, b.z - z) < r + Math.hypot(b.hx, b.hz)) near.push(b)
    }
    return near
  }

  function begin(day) {
    end()
    if (day) day.solids = solids
    root = new T.Group()
    root.name = 'guests'
    kit.scene.add(root)
    dust = createDust(root)
    emotes = createEmotes(root)
    const pick = createSayer()
    say = (who, moment, code) => pick(who, moment, code)
    runners = createRunners({parent: root, world: kit.world, still: kit.still, say: (who, text) => who.say(text)})
    made = 0
  }
  function end(day) {
    if (day?.solids === solids) day.solids = null
    if (!root) return
    for (const v of visits.values()) v.free()
    visits.clear()
    runners.free()
    emotes.clear()
    dust.free()
    root.removeFromParent()
    root = null
    waits.clear()
    hitAt.clear()
  }

  /** Every car the rules have pulled in gets a visit; cars from the north and the south take turns by which end is nearer. */
  function meet(day) {
    for (const c of day.cars || []) {
      if (visits.has(c) || c.state === 'gone' || c.bay.kind !== 'bay') continue
      if (c.state !== 'in') continue
      const z = c.bay.car?.[1] ?? c.bay.z
      visits.set(
        c,
        createVisit(c, {
          parent: root,
          floor: floor(),
          lot: kit.lot,
          still: kit.still,
          id: made++,
          from: z > 15 ? 1 : -1,
          say,
          emotes,
          sound,
          people,
        }),
      )
    }
  }
  function waiting(day) {
    waits.clear()
    for (const o of day.view().orders || []) if (o.car) waits.set(o.no, o.car)
    // until the rules keep moods, the wait itself says how they feel
    for (const [c, v] of visits)
      if (c.state === 'in' && !waits.has(v.order.no)) {
        const s = day.t - c.at
        waits.set(v.order.no, {mood: s > 150 ? 3 : s > 100 ? 2 : s > 60 ? 1 : 0, left: Math.max(0, 150 - s)})
      }
  }

  /** The cart (or the hover scooter) against somebody standing at the curb. */
  function collide(day, me) {
    if (me.l !== '0') return
    const speed = Math.hypot(me.vx, me.vz)
    if (speed < 1) return
    const targets = []
    for (const v of visits.values()) if (v.at && !v.down) targets.push({key: v, at: v.at, group: v.guest.group, visit: v})
    for (const r of runners.places()) if (!r.r.down) targets.push({key: r.r, at: r, group: r.r.who.group, runner: r.r})
    for (const q of targets) {
      const dx = q.at.x - me.x,
        dz = q.at.z - me.z,
        d = Math.hypot(dx, dz)
      if (d > HIT.reach || (me.vx * dx + me.vz * dz) / (d || 1) < 0.8 || now - (hitAt.get(q.key) ?? -99) < HIT.again) continue
      hitAt.set(q.key, now)
      const name = q.visit ? q.visit.order.guest : 'your runner'
      day.hit({what: 'person', id: 'curb:' + name, l: '0', x: q.at.x, z: q.at.z, nx: -dx / (d || 1), nz: -dz / (d || 1), speed, at: {name}})
      if (speed >= HIT.knock) {
        const p = q.group.position,
          home = {x: p.x, z: p.z, yaw: q.group.rotation.y},
          set = down => (q.visit ? ((q.visit.down = down), (q.group.visible = !down)) : runners.hide(q.runner, down))
        const flown = kit.parts.crash?.tumble?.(q.group, {x: me.vx, z: me.vz}, {home: () => home, done: () => set(false)})
        if (flown) set(true)
      }
      q.visit?.bumped()
    }
  }

  return {
    name: 'guests',
    begin,
    end,
    event(e, day) {
      if (!root || !e.kind) return
      const v = e.order != null ? visitOf(e.order) : null
      if (e.kind === 'runner') {
        if (e.state === 'out') runners.start(e.who, e.order)
      } else if (e.kind === 'handed') {
        meet(day)
        const to = v || visitOf(e.order)
        if (!to) return
        const by = e.by
        runners.delivered(by)
        to.handed(e, out => {
          if (by !== 'you' && runners.bagFrom(by, out)) return out
          const me = day.me
          return out.set(me.x + Math.sin(kit.head.yaw) * 0.55, me.y + kit.eyeHeight - 0.55, -(me.z + Math.cos(kit.head.yaw) * 0.55))
        })
      } else if (e.kind === 'gift') {
        const g = giftById(e.id)
        const to = [...visits.values()].reverse().find(q => q.order.guest === e.from)
        if (g) to?.gift(g)
      } else if (e.kind === 'refuse') v?.refuse()
      else if (e.kind === 'sorry') v?.sorry()
      else if (e.kind === 'lost') v?.leave()
    },
    frame(day, eye, dt, clock) {
      if (!root) return
      now += dt
      meet(day)
      if ((looked -= dt) <= 0) {
        looked = LOOK
        waiting(day)
      }
      const me = day.me,
        here = me.l === '0' ? {x: eye.x, y: eye.y, z: eye.z} : null
      people.length = 0
      if (here) people.push(here)
      for (const r of runners.places()) people.push(r)
      const cars = [...visits.values()].map(v => v.car.model)
      for (const [c, v] of visits) {
        v.frame(dt, dust, cars, here, waits.get(v.order.no))
        if (v.down) v.guest.group.visible = false
        if (v.stage === 'gone') {
          v.free()
          visits.delete(c)
        }
      }
      runners.frame(dt, day.runners, day.t, here)
      collide(day, me)
      dust.step(dt)
      emotes.step(dt)
    },
  }
}
