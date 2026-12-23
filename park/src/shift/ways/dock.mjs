// The scooter dock on the crew side: three scooters, take one, bring it back or leave it and it finds its own way.
import {wallSpot, stand} from './spots.mjs'
import {lockedWords} from './doors.mjs'

const DOCK = {l: '0', near: [-66.5, 19]},
  COUNT = 3,
  GAP = 0.8, // meters between parked scooters
  HOME = 25 // seconds after you step off elsewhere until it is back

export function openDock(day, lines) {
  const {world} = day,
    at = wallSpot(world, DOCK.l, DOCK.near, lines, {reach: 8, room: 0.62})
  if (!at) return null
  // along the wall, nose out
  const side = [Math.cos(at.yaw), -Math.sin(at.yaw)],
    places = Array.from({length: COUNT}, (_, i) => {
      const o = (i - (COUNT - 1) / 2) * GAP
      return {x: at.x + side[0] * o, z: at.z + side[1] * o, yaw: at.yaw, here: true, back: 0}
    }),
    undo = places.map(p => stand(world, at.l, p.x, p.z, 0.22)),
    has = () => day.tools.has('scooter'),
    spot = {l: at.l, x: at.front[0], z: at.front[1], r: 1.7}
  const riding = () => day.vehicle === 'scooter'
  day.spots.push({
    ...spot,
    first: true,
    verb: 'Dock it',
    text: 'and walk',
    when: riding,
    use: () => {
      day.act('dismount')
      put()
    },
  })
  day.spots.push({
    ...spot,
    verb: has() ? 'Take a scooter' : 'Locked',
    text: has() ? 'Two bags, never the cart' : lockedWords('scooter').text,
    when: () => !riding() && !day.hand?.p,
    use: () => {
      if (!has()) return day.say(`Scooter dock. ${lockedWords('scooter').text}.`, 'info')
      const p = places.findLast(p => p.here)
      if (!p) return day.say('No scooters left. Somebody is out on each.', 'warn')
      if (day.cart.held) day.act('cart') // parked where you stand
      day.act('mount', 'scooter')
      if (day.vehicle === 'scooter') p.here = false
    },
  })
  function put() {
    const p = places.find(p => !p.here)
    if (p) Object.assign(p, {here: true, back: 0})
  }
  /** Scooters left out come home by themselves. */
  function tick(dt) {
    const out = places.filter(p => !p.here),
      ridden = riding() ? 1 : 0
    for (const p of out.slice(ridden)) if ((p.back += dt) > HOME) Object.assign(p, {here: true, back: 0})
  }
  return {at, places, tick, close: () => undo.forEach(f => f())}
}
