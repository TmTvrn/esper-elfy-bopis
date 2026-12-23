// What falls over, and who. The rules decide what a hit costs and what comes down (knock.mjs); this part only shows it, and
// nothing in it is ever read back by them. For other parts:
//   shake(0..1)              shakes the view; bodies(l, x, z, r) who can be hit near a spot
//   tumble(figure, push)     sends anybody flying (people.mjs)
//   mess(), tidy(id, share)  what lies about, and clearing it: pieces fly home as it goes
import {loadEngine, createPile} from './pile.mjs'
import {createCensus} from './census.mjs'
import {createFalling} from './falling.mjs'
import {createFolding, createSight} from './folding.mjs'
import {createCartDamage} from './cart-damage.mjs'
import {createPeople} from './people.mjs'
import {keepClear} from './near-eye.mjs'
import {createStars} from './stars.mjs'
import {createCameraShake} from './camera-shake.mjs'

export const CRASH = {
  read: 2.5, // milliseconds a frame, at least, spent on finding out what belongs to what, until that is done ...
  share: 0.12, // ... and this share of a slow frame, so that it takes as long on any machine
  hurry: 60, // milliseconds a frame when something has been hit before it is done
  ahead: 9, // meters: what is nearer than this is made ready to fall
  slow: 0.28, // the pace of the pile right after the biggest hits
  back: 1.6, // how fast it gets back to normal, a second
}

export function createCrashPart(kit) {
  const list = kit.world.breakables,
    levels = kit.world.levels,
    shake = createCameraShake(kit),
    waiting = new Map()
  let pile = null,
    census = null,
    falling = null,
    people = null,
    stars = null,
    damage = null,
    me = {x: 0, z: 0},
    floor = '0', // where you are
    today = 0, // counts the days begun and ended: an engine that comes in late belongs to one that is over
    pace = 1,
    heard = 0

  const sound = (name, o) => kit.parts?.sound?.play?.(name, o)
  /** The engine comes in the background. Until then a hit counts, and is seen as soon as it can be. */
  function start() {
    const mine = ++today
    census = createCensus({scene: kit.scene, ctx: kit.ctx, list, levels})
    loadEngine()
      .then(R => {
        if (mine !== today) return
        pile = createPile(R, {levels, grids: kit.world.grids, breakables: list})
        const {scene, ctx, still} = kit,
          folding = createFolding()
        falling = createFalling({
          scene,
          ctx,
          pile,
          census,
          levels,
          folding,
          still,
          unhide: createSight(kit.park?.()?.visible?.look, levels),
        })
        stars = createStars(scene)
        people = createPeople({scene, ctx, levels, folding, pile, stars, sound, still, me: () => me})
        damage = createCartDamage({kit, pile, stars})
        pile.onLand = land
      })
      .catch(error => console.error('Things will not fall over today:', error))
  }
  // A dozen packs land in one frame; a few of them are enough to hear.
  function land(body, speed) {
    const t = body.tag
    if (!t || heard > 5 || t.what === 'crumb') return
    heard++
    if (t.doll) {
      t.doll.land(speed)
      return sound('land', {x: body.p1.x, z: -body.p1.z, l: floor, speed, size: 'M', who: t.doll.name})
    }
    const at = {x: body.p1.x, z: -body.p1.z, l: t.b?.l ?? floor, speed, size: t.size}
    if (t.last && body.born) sound('lastLand', at)
    else if (t.what === 'frame') {
      sound('land', at)
      shake.hit(Math.min(0.5, (speed * t.b.mass) / 900), t.b)
    } else sound(t.what === 'ball' ? 'bounce' : 'land', at)
  }

  function follow(day, dt) {
    for (const b of list.fallen) {
      if (falling.down.has(b) && !falling.down.get(b).shaking) {
        if (b.cleared) falling.clear(b, 1 - b.cleared)
        continue
      }
      const left = (waiting.get(b) ?? b.blow.delay) - dt * pace
      if (left > 0) {
        waiting.set(b, left)
        continue
      }
      waiting.delete(b)
      falling.fall(b, list, b.blow)
      sound(b.what === 'shelf' ? 'topple' : b.how === 'bursts' ? 'pyramid' : b.how === 'floats' ? 'balloon' : 'creak', {
        x: b.x,
        z: b.z,
        l: b.l,
        speed: b.blow.speed,
      })
    }
    for (const [b, s] of falling.down) if (!b.down && !s.shaking) falling.clear(b, 0)
  }
  // Works one thing out ahead of the cart in each frame, so that the hit itself has nothing left to do.
  function ahead(day) {
    const me = day.me,
      v = Math.hypot(me.vx, me.vz)
    if (v < 1.5) return
    const near = list.near(me.l, me.x + (me.vx / v) * 3.5, me.z + (me.vz / v) * 3.5, CRASH.ahead - 4)
    near.sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))
    const next = near.find(b => !b.down && !falling.ready(b))
    if (next) falling.prepare(next)
    else pile.around(me.l, me.x + (me.vx / v) * 3.5, me.z + (me.vz / v) * 3.5, 6)
  }

  return {
    name: 'crash',
    shake: shake.kick,
    get pile() {
      return pile
    },
    get census() {
      return census
    },
    get falling() {
      return falling
    },
    get people() {
      return people
    },
    mess: () => list.mess(),
    tidy: (id, share) => list.tidy(id, share),
    bodies: (l, x, z, r) => people?.bodies(l, x, z, r) ?? [],
    tumble: (figure, push, o) => people?.tumble(figure, push, o) ?? null,
    collect: (x, z) => people?.collect(x, z) ?? null,
    begin(day) {
      list.reset()
      day.bodies = (l, x, z, r) => people?.bodies(l, x, z, r) ?? [] // so the cart meets who walks there
      start()
    },
    event(e, day) {
      if (e.kind === 'bell') people?.ring(day.me.l, day.me.x, day.me.z, day.me.yaw)
      if (e.kind === 'incident') for (const d of people?.dolls ?? []) if (Math.hypot(d.x - e.x, -d.z - e.z) < 6) d.wait = true
      if (e.kind !== 'hit') return
      const c = e.contact,
        thing = c.what === 'shelf' || c.what === 'display' || c.what === 'prop'
      const {rattles} = thing && !e.falls ? list.knock(c) : e
      if (thing && rattles && falling && census.done) {
        falling.rattle(list.get(c.id), list, c.speed)
        sound('rattle', {x: c.x, z: c.z, l: c.l, speed: c.speed})
      }
      if (c.what === 'person' && e.force !== 'brush' && !day.standing?.some?.(q => q.id === c.id))
        people?.hit(c.id, {x: -c.nx * c.speed, z: -c.nz * c.speed})
      else if (e.force !== 'brush') people?.startle(c.l, c.x, c.z, e.force === 'crash' ? 1 : 0.6)
      if (e.force === 'crash') {
        shake.kick(Math.min(1, c.speed / 12))
        if (!kit.still && c.speed > 8.5) pace = CRASH.slow
      } else if (e.force === 'knock') shake.kick(0.3)
    },
    frame(day, eye, dt) {
      if (!census) return
      heard = 0
      pace += (1 - pace) * Math.min(1, dt * CRASH.back)
      // somebody who crashes in the first seconds waits a moment, not until it is done at leisure
      if (!census.done) census.read(list.fallen.size ? CRASH.hurry : Math.max(CRASH.read, Math.min(40, dt * 1000 * CRASH.share)))
      else if (falling) {
        ahead(day)
        follow(day, dt)
        const v = day.vehicle !== 'foot' || day.cart?.held
        pile.push('me', {
          x: eye.x + Math.sin(eye.yaw) * (v ? 0.75 : 0),
          y: eye.y + 0.08,
          z: eye.z + Math.cos(eye.yaw) * (v ? 0.75 : 0),
          yaw: eye.yaw,
          w: v ? 0.62 : 0.4,
          d: v ? 1.1 : 0.4,
        })
        pile.pace = pace
        pile.eye = kit.cam ? {x: kit.cam.position.x, y: kit.cam.position.y, z: kit.cam.position.z, yaw: eye.yaw} : null
        pile.run(dt)
        falling.frame(dt, list)
        if (pile.eye) keepClear(pile, pile.eye, dt)
        me = {x: eye.x, z: -eye.z}
        floor = day.me.l
        people.frame(dt * pace, day.me.l)
        stars.frame(dt * pace)
        damage.frame(day, dt)
      }
      shake.frame(dt, eye)
    },
    end() {
      today++
      waiting.clear()
      damage?.end()
      people?.end()
      stars?.end()
      falling?.end()
      pile?.end()
      list.reset()
      pile = falling = census = people = stars = null
    },
  }
}
