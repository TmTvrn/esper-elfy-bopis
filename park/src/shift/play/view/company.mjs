// Somebody from the crew is on a break too: stand about for a while and they sit down beside you with two drinks.
import * as T from 'three'
import {define, defined, PI} from '../../../core/prop-kit.mjs'
import {V, piece, person, free, ease} from '../../stage/stage-kit.mjs'

const SAYS = [
  'Budge up.',
  'Management says breaks are a privilege. I brought two.',
  'You drive like you have somewhere to be.',
  'Quiet, isn\u2019t it. Don\u2019t tell anyone.',
  'I hid from a flash order in the Underway once.',
]
function once(name, build) {
  if (!defined().includes(name)) define(name, build)
}

export function createCompany(scene, world, still) {
  once('play_crate', b => {
    b.chamfer(0.52, 0.4, 0.42, 0, 0.2, 0, {c: ['#8a5a2c', '#c98a4a'], r: 0.03})
    for (const y of [0.09, 0.31]) b.box(0.54, 0.035, 0.44, 0, y, 0, {c: '#5a3818'})
    b.chamfer(0.46, 0.05, 0.36, 0, 0.425, 0, {c: '#53e0c4', r: 0.02})
  })
  once('play_drink', b => {
    b.cyl(0.042, 0.13, 0, 0.065, 0, {r2: 0.055, c: '#ff7a59', n: 12})
    b.cyl(0.058, 0.014, 0, 0.137, 0, {c: '#fff8e8', n: 12})
    b.bar([[0.012, 0.13, 0], [0.035, 0.23, 0]], 0.007, {c: '#53e0c4', n: 4})
  })
  let group = null,
    since = 0,
    said = 0
  function leave() {
    if (!group) return
    group.removeFromParent()
    free(group)
    group = null
  }
  return {
    /** idle: nothing going on. Returns what they say, the moment they sit down. */
    update(me, idle, now) {
      const moving = Math.hypot(me.vx, me.vz) > 0.2 || me.ramp
      if (group) {
        if (!idle || Math.hypot(me.x - group.userData.x, me.z - group.userData.z) > 3.5) leave()
        else group.scale.y = still ? 1 : 0.6 + 0.4 * ease((now - group.userData.born) / 350)
        since = now
        return null
      }
      if (!idle || moving) return void (since = now)
      if (now - since < 5000) return null
      // Ahead and to one side, where you can see them, and only where there is floor.
      const grid = world.grids[me.l]
      for (const side of [0.75, -0.75]) {
        const x = me.x + Math.sin(me.yaw) * 1.5 + Math.cos(me.yaw) * side,
          z = me.z + Math.cos(me.yaw) * 1.5 - Math.sin(me.yaw) * side
        if (!grid.free(x, z)) continue
        group = new T.Group()
        group.name = 'break · company'
        group.position.copy(V(x, world.levels[me.l], z))
        group.rotation.y = -(me.yaw + PI) + side * 0.5 // turned your way
        group.userData = {x: me.x, z: me.z, born: now}
        const who = person(0, 'sit', 'driver'),
          cup = piece('play_drink'),
          other = piece('play_drink'),
          crate = piece('play_crate'),
          spare = piece('play_crate')
        who.position.y = -0.04
        cup.position.set(0, 0.78, -0.38)
        spare.position.set(-0.68, 0, -0.1)
        other.position.set(-0.68, 0.45, -0.1)
        group.add(crate, who, cup, spare, other)
        scene.add(group)
        return SAYS[said++ % SAYS.length]
      }
      since = now
      return null
    },
    leave,
  }
}
