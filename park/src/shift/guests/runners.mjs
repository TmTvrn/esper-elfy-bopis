// The crew member taking bags out: from the staging shelf to the bay and back, on the rules' clock. The rules keep only
// the times (day.runners); where they are in between is worked out here. The figures are the crew's own.
import * as T from 'three'
import {createBag} from './bag.mjs'
import {createGuest} from './guest.mjs'
import {balloon, drop, fitWords} from './balloons.mjs'
import {smooth} from '../sim/routes.mjs'

const PACE = 2.2 // meters a second at most
const figures = import.meta.glob('../crew-life/figures/index.mjs', {eager: true}),
  createFigure = Object.values(figures)[0]?.createFigure
const CHAT = ['On it!', 'Curb. I see the curb.', 'Bags coming through.', 'Back in a blink.', 'This is my outside voice.']

function standIn(id, still) {
  const g = createGuest({species: id === 'pim' ? 'pod' : 'shell', tint: '#ff8a32', still})
  return {
    group: g.group,
    height: g.top,
    frame(dt, p) {
      g.group.position.set(p.x, p.y, -p.z)
      g.group.rotation.y = Math.atan2(Math.sin(p.yaw), -Math.cos(p.yaw))
      g.do(p.waving ? 'wave' : p.carrying ? 'carry' : p.walked ? 'walk' : 'stand', 'content')
      g.frame(dt, null, p.walked, null)
    },
    say: text => g.say(text, 2.4),
    free: () => g.free(),
  }
}
function fromCrew(id, still) {
  let f
  try {
    f = createFigure(id, {still})
  } catch {
    return standIn(id, still)
  }
  let act = '',
    words = null,
    left = 0
  return {
    group: f.group,
    height: f.height,
    frame(dt, p) {
      f.place(p.x, p.z, p.yaw, p.y)
      const next = p.waving ? 'wave' : p.carrying ? 'work' : 'idle'
      if (next !== act) f.set({act: (act = next), mood: p.waving ? 'glad' : 'happy'})
      f.frame(dt)
      if (words) fitWords(words, p.far)
      if (words && (left -= dt) <= 0) {
        drop(words)
        words = null
      }
    },
    say(text) {
      drop(words)
      words = balloon(text)
      words.position.y = f.height + 0.2
      f.group.add(words)
      left = 2.4
      f.say(1.2)
    },
    free() {
      drop(words)
      f.group.removeFromParent()
      f.dispose()
    },
  }
}

/** A walking line from a to b, plan points, with the length run to each. */
function route(world, a, b) {
  let pts = null
  try {
    const r = world.routes.to({l: '0', x: b[0], z: b[1]}, false),
      found = world.routes.from(r, {l: '0', x: a[0], z: a[1]}, false).path
    if (found.length > 1) pts = smooth(world.nav['0'], found).map(p => [p[0], p[1]])
  } catch {
    // no grid here: go straight
  }
  pts = [a, ...(pts || []), b]
  const at = [0]
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return {pts, at, length: at.at(-1)}
}
function along({pts, at, length}, d) {
  d = Math.max(0, Math.min(length, d))
  let i = 1
  while (i < at.length - 1 && at[i] < d) i++
  const a = pts[i - 1],
    b = pts[i],
    k = (d - at[i - 1]) / (at[i] - at[i - 1] || 1)
  return {x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, yaw: Math.atan2(b[0] - a[0], b[1] - a[1])}
}

export function createRunners({parent, world, still, say}) {
  const out = new Map(),
    floor = world.levels['0']
  const shelf = () => {
    const S = world.of('stage')[0]
    return S?.stand || [-57.5, 12]
  }
  function start(id, order) {
    end(id)
    const bay = order?.bay || order?.car?.bay
    if (!bay) return
    const who = createFigure ? fromCrew(id, still) : standIn(id, still),
      bag = createBag(order.code),
      way = route(world, shelf(), [bay.stand[0], bay.stand[1] - 0.9])
    parent.add(who.group, bag.group)
    out.set(id, {who, bag, way, d: 0, t: 0, back: false, waved: 0, order, carrying: true, down: false, p: along(way, 0)})
    say?.(who, CHAT[out.size % CHAT.length])
  }
  function end(id) {
    const r = out.get(id)
    if (!r) return
    r.who.free()
    r.bag.free()
    out.delete(id)
  }
  const hand = new T.Vector3()
  return {
    start,
    /** The bag has been taken at the window. */
    delivered(id) {
      const r = out.get(id)
      if (r) r.carrying = false
    },
    /** Where the bag of the runner comes from, for the scene at the window. */
    bagFrom(id, v) {
      const r = out.get(id)
      if (!r) return null
      return r.carrying ? v.copy(r.bag.group.position) : v.set(r.p.x, floor + 0.9, -r.p.z)
    },
    places: () => [...out.values()].map(r => ({x: r.p.x, z: r.p.z, id: r.who.group.name, r})),
    hide(r, hidden) {
      r.down = hidden
    },
    /** rules: day.runners; t: day.t; me: the player in plan meters. */
    frame(dt, rules, t, me) {
      for (const [id, r] of out) {
        const q = rules?.find(q => q.id === id)
        if (q?.state === 'back' && !r.back) r.back = true
        if (!q || q.state === 'idle') {
          end(id)
          continue
        }
        r.t += dt
        const was = r.d,
          left = Math.max(0.5, q.until - t)
        if (!r.back && r.t > 1.2) {
          // arrive a moment before the rules hand the bag over
          const pace = Math.min(PACE, (r.way.length - r.d) / Math.max(0.5, left - 1.5))
          r.d = Math.min(r.way.length, r.d + pace * dt)
        } else if (r.back && r.carrying === false && r.t > 1) {
          r.d = Math.max(0, r.d - Math.min(PACE, r.d / left) * dt)
        }
        const walked = Math.abs(r.d - was),
          p = along(r.way, r.d)
        if (r.back) p.yaw += Math.PI
        const near = me && Math.hypot(me.x - p.x, me.z - p.z) < 3.2
        r.waved = near ? r.waved + dt : 0
        const waving = near && r.waved < 1.6 && !r.carrying
        if (near && waving && r.waved <= dt) say?.(r.who, 'Hi!')
        if (near && !walked) p.yaw = Math.atan2(me.x - p.x, me.z - p.z)
        r.p = p
        r.who.group.visible = !r.down
        r.who.frame(dt, {
          x: p.x,
          y: floor,
          z: p.z,
          yaw: p.yaw,
          walked,
          carrying: r.carrying,
          waving,
          far: me ? Math.hypot(me.x - p.x, me.z - p.z) : 5,
        })
        r.bag.group.visible = r.carrying && !r.down
        if (r.carrying) {
          hand.set(p.x + Math.sin(p.yaw) * 0.42, floor + r.who.height * 0.42, -(p.z + Math.cos(p.yaw) * 0.42))
          r.bag.group.position.copy(hand)
          r.bag.group.position.y += still || !walked ? 0 : 0.03 * Math.abs(Math.sin(r.d * 6))
          r.bag.group.rotation.y = Math.atan2(Math.sin(p.yaw), -Math.cos(p.yaw))
        }
      }
    },
    free() {
      for (const id of [...out.keys()]) end(id)
    },
  }
}
