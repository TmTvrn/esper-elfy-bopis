// The moment at the window, from the code being compared to the face they make. A visit calls step() each frame with the
// seconds since the bag was offered; everything that happens once is in the list of beats.
import * as T from 'three'
import {createBag} from './bag.mjs'
import {codeCard, drop} from './balloons.mjs'
import {buildGift} from './gift-models.mjs'
import {verdict} from './verdict.mjs'
import {ease} from '../stage/stage-kit.mjs'

/** Seconds into the scene. */
export const BEATS = {code: 0.15, bag: 1.0, peek: 1.55, hush: 2.5, face: 3.1, gift: 4.7, bye: 5.7, walk: 6.4}

/** The face stays unchanged, and nothing moves or sounds, for this long after the look into the bag. */
const HUSH = 0.6
const REACT = {
  right: {face: 'happy', pose: 'cheer', then: 'hug', sound: 'right', emotes: [['heart', 2], ['star', 2]]},
  fine: {face: 'content', pose: 'hold', then: 'hold', sound: 'handed', emotes: [['star', 2]]},
  late: {face: 'bored', pose: 'check', then: 'hold', sound: 'handed', emotes: [['drop', 1]]},
  wrong: {face: 'aghast', pose: 'cheeks', then: 'shrug', sound: 'gasp', emotes: [['?', 2]]},
  short: {face: 'unsure', pose: 'peek', then: 'shrug', sound: 'gasp', emotes: [['?', 1]]},
  melted: {face: 'aghast', pose: 'cheeks', then: 'droop', sound: 'gasp', emotes: [['drop', 2], ['cloud', 1]]},
  dented: {face: 'sad', pose: 'peek', then: 'droop', sound: 'gasp', emotes: [['drop', 2]]},
  furious: {face: 'furious', pose: 'fist', then: 'cross', sound: 'gasp', emotes: [['vein', 2], ['steam', 2]]},
}

export function createHandoff({guest, order, event, say, emotes, sound, from, parent, gift}) {
  const card = codeCard(order.code),
    bag = createBag(order.code),
    kind = verdict(event),
    act = REACT[event.mood >= 3 && kind !== 'right' ? 'furious' : kind]
  const G = guest.group,
    start = from.clone(),
    at = new T.Vector3(),
    held = new T.Vector3()
  card.position.y = guest.top + 0.5
  G.add(card)
  parent.add(bag.group)
  bag.group.position.copy(start)
  bag.glow(0)
  let t = 0,
    done = 0,
    present = null,
    set = 0,
    drip = 0
  const floor = new T.Vector3(0.48, 0, 0.3)
  const face = () => at.copy(G.position).setY(G.position.y + guest.puppet.size.hy),
    across = new T.Vector3(),
    side = () => across.set(Math.cos(G.rotation.y), 0, -Math.sin(G.rotation.y)),
    head = () => at.copy(G.position).setY(G.position.y + guest.top - 0.05)
  const beats = [
    [0, () => guest.do('give', 'content')],
    [BEATS.code, () => (guest.say(null), guest.mood(null), sound('tick'))],
    [BEATS.code + 0.24, () => (card.tick(1), sound('tick'))],
    [BEATS.code + 0.48, () => (card.tick(2), sound('tick'))],
    [BEATS.code + 0.72, () => (card.tick(3), sound('stamp'))],
    [BEATS.bag + 0.45, () => (guest.do('hold', 'plain'), sound('grab'))],
    [BEATS.peek, () => (drop(card), guest.do('peek', 'plain'), sound('rattle'))],
    [BEATS.hush, () => (guest.freeze(HUSH), guest.face('plain'), sound('hush', {seconds: HUSH}))],
    [
      BEATS.face,
      () => {
        guest.do(act.pose, act.face)
        guest.say(say(kind === 'late' ? 'late' : kind), 2.6)
        sound(act.sound)
        const icons = act.emotes.flatMap(([icon, n]) => Array(n).fill(icon))
        emotes.crown(icons, face(), side(), {size: kind === 'right' ? 0.36 : 0.3})
      },
    ],
    [
      BEATS.face + 1.0,
      // a dented thing they will not have is shaken off and handed back
      () => (event.dented?.some(d => d.refused) ? (guest.do('no'), sound('wrong')) : guest.do(act.then)),
    ],
    [
      BEATS.gift,
      () => {
        if (!gift) return
        present = buildGift(gift.id)
        present.scale.setScalar(1.5)
        parent.add(present)
        guest.do('give', 'happy')
        guest.say('I brought you something!', 2.2)
        sound('gift')
        emotes.crown(['star', 'star'], face(), side(), {size: 0.28})
      },
    ],
    [
      BEATS.bye + (gift ? 1.4 : 0),
      () => (guest.say(say('bye'), 1.6), guest.mood(null), guest.do('wave', kind === 'right' ? 'happy' : null)),
    ],
  ]
  return {
    kind,
    /** Seconds until the guest turns for the car. */
    length: BEATS.walk + (gift ? 1.6 : 0.1),
    step(dt, eye) {
      t += dt
      while (done < beats.length && beats[done][0] <= t) beats[done++][1]()
      // the bag flies over in an arc, then lives between the hands
      G.updateMatrixWorld()
      // between the hands, or set down by the feet when the hands are busy feeling things
      const has = guest.holding || t < BEATS.face
      set += ((has ? 0 : 1) - set) * Math.min(1, dt * 9)
      held.copy(guest.grip)
      held.y -= 0.17
      held.z += 0.03
      held.lerp(floor, set)
      G.localToWorld(held)
      const k = ease((t - BEATS.bag) / 0.45)
      bag.group.visible = t > BEATS.code
      bag.group.position.lerpVectors(start, held, k)
      bag.group.position.y += Math.sin(k * Math.PI) * 0.25
      bag.group.rotation.y = G.rotation.y
      if (kind === 'dented') {
        // it has visibly been through things
        bag.group.scale.set(1.08, 0.8, 1)
        bag.group.rotation.z = 0.13
      }
      if (kind === 'melted' && t > BEATS.bag && (drip -= dt) < 0) {
        drip = 0.35
        emotes.burst('drop', bag.group.position, 1, {size: 0.09, rise: -0.1, spread: 0, gravity: 2.4, life: 0.5})
      }
      bag.glow(t > BEATS.peek && t < BEATS.face + 1.4 ? ease((t - BEATS.peek) / 0.9) * (kind === 'melted' ? 0.2 : 1) : 0)
      if (card.parent) card.scale.setScalar(1).set(0.96 * ease((t - BEATS.code + 0.15) / 0.2), 0.37, 1)
      if (present) {
        // held out for a moment, then it flies to you
        const u = ease((t - BEATS.gift - 0.9) / 0.6)
        held.copy(guest.grip)
        held.z += 0.06
        G.localToWorld(held)
        present.position.lerpVectors(held, at.set(eye.x, eye.y + 1.25, -eye.z), u)
        present.position.y += Math.sin(u * Math.PI) * 0.35
        present.rotation.y = G.rotation.y + t * 2.2
        if (u >= 1) {
          present.removeFromParent()
          present = null
          sound('confirm')
        }
      }
    },
    free() {
      drop(card)
      bag.free()
      present?.removeFromParent()
    },
  }
}
