// One guest from the moment their car turns in until it has left: drive, get out, wait with more or less grace, take
// the bag (handoff.mjs) or give up, get back in, and go.
import * as T from 'three'
import {createGuest} from './guest.mjs'
import {createCar} from './car-motion.mjs'
import {createCarView} from './car-view.mjs'
import {createHandoff} from './handoff.mjs'
import {lookOf} from './looks.mjs'
import {ease} from '../stage/stage-kit.mjs'
import {wrapAngle} from '../../core/math.mjs'

const BESIDE = 1.1 // meters along the curb from the bay's middle, clear of its post
const START = 26 // meters up or down the road where a car shows
const PATIENCE = 150 // seconds, when the rules do not say what is left
/** What someone waiting does, by mood: pose, face, seconds. */
const WAITS = [
  [['stand', 'plain', 3], ['lookout', 'content', 4], ['behind', 'content', 4], ['stand', 'plain', 2]],
  [['check', 'unsure', 3.5], ['hips', 'plain', 3], ['lookout', 'unsure', 3]],
  [['tap', 'cross', 4], ['check', 'bored', 3], ['cross', 'cross', 3]],
  [['fist', 'furious', 2.5], ['tap', 'furious', 3], ['cross', 'furious', 3]],
]
const WAIT_LINE = ['wait', 'wait', 'tap', 'angry']

export function createVisit(c, {parent, floor, lot, still, id, from, say, emotes, sound, people}) {
  const order = c.order,
    look = lookOf(order.guest),
    bay = {x: c.bay.x - 3, z: c.bay.z}
  if (c.bay.car) [bay.x, bay.z] = c.bay.car
  const model = createCar({x: bay.x, z: bay.z, from, id})
  model.s = Math.max(0, 40 - START)
  const car = createCarView(parent, model, {kind: look.car, color: look.paint, lot, pick: look.pick, floor, still}),
    guest = createGuest({species: look.species, tint: look.tint, still}),
    G = guest.group
  G.visible = false
  parent.add(G)
  // plan spots: beside the door, a step on the way, and the place at the window
  const door = [bay.x + 0.3, bay.z + 1.45],
    corner = [bay.x + 2.4, bay.z + 1.55],
    window = [c.bay.x - 0.25, c.bay.z + BESIDE],
    head = new T.Vector3(),
    hands = new T.Vector3()
  let stage = 'drive', // drive, out, wait, scene, back, leave, gone
    t = 0,
    walkAt = 0,
    scene = null,
    huff = false,
    act = 0,
    actFor = 0,
    chatter = 6,
    mood = 0,
    greeted = false,
    honk = 0,
    honked = 0, // seconds before the horn may sound again for a bump
    gift = null,
    pending = null
  const place = (p, faceX, faceZ) => {
    G.position.set(p[0], floor, -p[1])
    if (faceX || faceZ) G.rotation.y = Math.atan2(faceX, -faceZ)
  }
  /** At the window: turn to whoever is coming, so the face is for you. Without you, toward the building. */
  function meet(dt, eye, reach) {
    const by = eye && Math.hypot(eye.x - window[0], eye.z - window[1]) < reach,
      want = by ? Math.atan2(eye.x - window[0], window[1] - eye.z) : Math.PI / 2,
      off = wrapAngle(want - G.rotation.y)
    place(window)
    G.rotation.y += off * Math.min(1, dt * 9)
  }
  /** Along the two legs from the door to the window (k 0..1), or back. Returns meters walked. */
  function walk(k, back) {
    const route = back ? [window, corner, door] : [door, corner, window],
      a = Math.hypot(route[1][0] - route[0][0], route[1][1] - route[0][1]),
      b = Math.hypot(route[2][0] - route[1][0], route[2][1] - route[1][1]),
      d = k * (a + b),
      [p, q, u] = d < a ? [route[0], route[1], d / a] : [route[1], route[2], (d - a) / b],
      was = [G.position.x, -G.position.z]
    place([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], q[0] - p[0], q[1] - p[1])
    return Math.hypot(G.position.x - was[0], -G.position.z - was[1])
  }
  const to = next => {
    stage = next
    t = 0
  }
  const top = () => head.copy(G.position).setY(floor + guest.top + 0.1)

  function startScene() {
    const {event, byEye} = pending
    pending = null
    scene = createHandoff({
      guest,
      order,
      event,
      say: moment => say(order.guest, moment, order.code),
      emotes,
      sound,
      from: byEye(hands),
      parent,
      gift,
    })
    place(window, 1, 0)
    to('scene')
  }

  const visit = {
    order,
    car,
    guest,
    get stage() {
      return stage
    },
    /** Where the guest stands, in plan meters, while they stand anywhere. */
    get at() {
      return G.visible ? {x: G.position.x, z: -G.position.z} : null
    },
    /** The bag was taken. byEye(v) puts in v the scene point it comes from. */
    handed(event, byEye) {
      pending = {event, byEye}
    },
    gift(g) {
      gift = g
      if (scene) say(order.guest, 'gift', order.code)
    },
    /** The wrong bag was offered and given back. */
    refuse() {
      if (stage !== 'wait') return
      guest.do('no', 'cross')
      guest.say(say(order.guest, 'refuse', order.code), 2.8)
      actFor = 2
      sound('wrong')
      emotes.burst('?', top(), 2)
    },
    sorry() {
      if (stage !== 'wait') return
      guest.do('shrug', 'unsure')
      actFor = 2.5
      guest.say('Five more? Okay...', 2.4)
    },
    bumped() {
      if (!guest.saying) guest.say(say(order.guest, 'bump', order.code), 2)
      guest.do('fist', 'cross')
      actFor = 1.6
    },
    /** Something solid met the car (the driving model says how fast, m/s): it stops dead, dips and honks. */
    touched(speed) {
      const moving = model.stage === 'in' || model.stage === 'back'
      if (honked > 0 || (!moving && speed < 0.8)) return
      honked = 1.5
      model.speed = 0
      model.pitch.v += moving ? 0.5 : 0.1
      model.roll.v += Math.min(0.5, speed * 0.12)
      model.heave.v -= 0.15
      emotes.burst('!', head.set(model.x, floor + 2.2, -model.z), 1, {size: 0.4})
      sound('horn')
    },
    /** The car as a box for the driving model: plan meters, yaw 0 north. */
    solid() {
      if (model.stage === 'gone') return null
      const v = model.stage === 'back' ? -model.speed : model.speed
      return {
        id: 'guest-car:' + id,
        what: 'car',
        x: model.x,
        z: model.z,
        hx: car.size.width * 0.46,
        hz: car.size.length * 0.48,
        yaw: model.heading,
        vx: Math.sin(model.heading) * v,
        vz: Math.cos(model.heading) * v,
        touched: speed => visit.touched(speed),
      }
    },
    /** They give up. */
    leave() {
      if (stage === 'scene' || stage === 'leave' || stage === 'gone') return
      huff = true
      guest.say(say(order.guest, 'leave', order.code), 3)
      guest.do('stomp', 'furious')
      guest.mood(3, 0)
      sound('oof')
      if (G.visible) emotes.burst('vein', top(), 2)
      if (stage === 'drive') to('leave')
      else to('back')
    },
    /** wait: {mood, left} from the day; eye: the player in plan meters, or null when on another floor. */
    frame(dt, dust, cars, eye, wait) {
      t += dt
      car.frame(dt, dust, cars, people)
      honked -= dt
      const near = eye ? Math.hypot(eye.x - G.position.x, eye.z + G.position.z) : 99
      let walked = 0,
        gaze = eye && near < 9 ? head.set(eye.x, eye.y + 1.5, -eye.z).clone() : null
      if (model.stage === 'in' && model.waiting && model.speed < 0.2) {
        if ((honk -= dt) < 0) {
          honk = 3
          emotes.burst('!', head.set(model.x, floor + 2.2, -model.z), 1, {size: 0.4})
          sound('bell')
        }
      }
      if (stage === 'drive') {
        if (model.stage === 'parked' && t > 0.5 && (model.parkedFor > 0.55 || pending)) {
          to('out')
          G.visible = true
          place(door, 1, 0)
          sound('door', {open: true})
        }
      } else if (stage === 'out') {
        const k = still ? 1 : Math.min(1, t / 1.5)
        G.scale.setScalar(Math.max(0.05, ease(t / 0.3)))
        walked = walk(ease(k), false)
        guest.do('walk', 'content')
        if (k >= 1) {
          to('wait')
          place(window, 1, 0)
          guest.do('lookout', 'content')
          actFor = 1.5
        }
      } else if (stage === 'wait') {
        meet(dt, eye, 7)
        if (pending) startScene()
        else {
          const was = mood
          mood = wait?.mood ?? 0
          guest.mood(mood, Math.min(1, (wait?.left ?? PATIENCE) / PATIENCE))
          if (mood > was) {
            top()
            emotes.burst(mood === 1 ? '?' : mood === 2 ? 'steam' : 'vein', head, mood === 1 ? 1 : 3)
            guest.say(say(order.guest, WAIT_LINE[mood], order.code), 2.6)
            sound('message')
            actFor = 0
          }
          actFor -= dt
          chatter -= dt
          if (near < 8 && !greeted) {
            greeted = true
            chatter = 7
            guest.do('wave', mood < 2 ? 'happy' : 'unsure')
            actFor = 2.2
            guest.say(say(order.guest, 'hello', order.code), 2.6)
          } else if (actFor <= 0) {
            const list = WAITS[mood],
              [pose, face, seconds] = list[act++ % list.length]
            guest.do(pose, face)
            actFor = seconds
          }
          if (chatter <= 0) {
            chatter = 9 + ((id * 3) % 7)
            guest.say(say(order.guest, WAIT_LINE[mood], order.code), 2.6)
          }
        }
      } else if (stage === 'scene') {
        meet(dt, eye, 14)
        scene.step(dt, eye || {x: c.bay.x + 2, y: floor, z: c.bay.z})
        if (near < 14) gaze = null
        if (t > scene.length) {
          scene.free()
          scene = null
          to('back')
          walkAt = 0
        }
      } else if (stage === 'back') {
        walkAt = Math.min(1, walkAt + dt / (huff ? 1.3 : 1.7))
        walked = still ? 0 : walk(walkAt, true)
        gaze = null
        if (!huff) guest.do('carry', 'content')
        if (walkAt >= 1 || still) G.scale.setScalar(Math.max(0.02, 1 - ease((t - (huff ? 1.3 : 1.7)) / 0.25)))
        if (t > (huff ? 1.55 : 1.95) || (still && t > 0.3)) {
          G.visible = false
          sound('door', {open: false})
          to('leave')
        }
      } else if (stage === 'leave') {
        if (t > 0.45 && model.stage === 'parked') {
          model.leave(from)
          if (huff) model.heave.v += 0.6
        }
        if (model.stage === 'in') model.stage = 'gone'
        if (model.stage === 'gone') to('gone')
      }
      if (G.visible) guest.frame(dt, stage === 'out' || stage === 'back' ? null : gaze, walked, eye && {x: eye.x, z: -eye.z})
    },
    free() {
      scene?.free()
      car.free()
      guest.free()
    },
  }
  return visit
}
