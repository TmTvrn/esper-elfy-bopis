// Crew doors as you see them: two leaves that give way to whoever comes through and swing back, and a lamp that says
// whether your key fits.
import * as T from 'three'
import {DOORS} from '../doors.mjs'
import {takeLeaves} from './door-leaves.mjs'
import {plate, free, INK, MINT, CORAL} from '../../stage/stage-kit.mjs'
import {cartAt} from '../../sim/walker.mjs'

const SWING = {
  reach: 1.15, // meters from the door at which it starts to give, standing
  lead: 0.22, // plus this many seconds of your speed
  wide: 1.5, // radians when fully open
  stiff: 55,
  damp: 7.5, // under critical, so it flaps once or twice
  rattle: 0.09, // radians a locked door shakes when bumped
}

export function createDoorView(kit, world, locked) {
  const root = new T.Group()
  root.name = 'ways | doors'
  const own = [],
    doors = [],
    crewLeaves = {}
  const lamp = color => new T.MeshBasicMaterial({color, toneMapped: false})
  for (const d of DOORS) {
    const floor = world.levels[d.l] + 0.05,
      shut = locked.has(d.id),
      q = {d, shut, group: new T.Group(), at: [], angle: 0, speed: 0, rattle: 0, open: false}
    root.add(q.group)
    let sides
    if (d.drawn) {
      const taken = takeLeaves(kit.ctx, d, floor)
      sides = taken.sides
      own.push(taken.restore)
      crewLeaves[d.id] = sides
    } else {
      // the Underway gates are the crew door's own leaves, stretched to their doorway
      const like = Object.values(crewLeaves).find(s => s[0].length)
      sides = like
        ? like.map((list, i) => list.map(m => ({...m, geometry: m.geometry.clone().scale(1, 1, d.w / 1.6), copy: true})))
        : [[], []]
    }
    for (const s of [0, 1]) {
      const hinge = new T.Group()
      hinge.position.set(d.x, floor, -(d.z + (s ? d.w / 2 : -d.w / 2)))
      for (const m of sides[s]) hinge.add(new T.Mesh(m.geometry, m.material))
      q.group.add(hinge)
      q.at.push(hinge)
    }
    // A lamp and a plate on each face, up by the head of the door.
    for (const face of [-1, 1]) {
      const sign = plate(shut ? 'CREW KEY' : 'CREW', 0.66, 0.17, {bg: INK, fg: shut ? CORAL : MINT, px: 256, size: 0.7})
      sign.position.set(d.x + face * 0.42, floor + 2.55, -d.z)
      sign.rotation.y = (face * Math.PI) / 2
      const bulb = new T.Mesh(new T.SphereGeometry(0.055, 10, 8), lamp(shut ? '#ff5a4a' : '#7dff9a'))
      bulb.position.set(d.x + face * 0.44, floor + 2.36, -d.z)
      q.group.add(sign, bulb)
    }
    doors.push(q)
  }
  kit.scene.add(root)

  /** day: tells 'door' as one opens or shuts. */
  function frame(day, dt) {
    const {me, cart} = day,
      v = Math.hypot(me.vx, me.vz),
      bodies = [me]
    if (cart.held) bodies.push(cartAt(me))
    const step = Math.min(dt || 0, 1 / 30)
    for (const q of doors) {
      const {d} = q
      q.group.visible = me.l === d.l
      let push = 0
      if (me.l === d.l)
        for (const b of bodies) {
          const gap = b.x - d.x
          if (Math.abs(b.z - d.z) < d.w / 2 + 0.35 && Math.abs(gap) < SWING.reach + v * SWING.lead) push = gap < 0 ? 1 : -1
        }
      if (q.shut) {
        // a knock makes it shiver; it does not give
        if (push && v > 1.2 && Math.abs(me.x - d.x) < 1.1 && !q.near) q.rattle = Math.min(1, v / 5)
        q.near = !!push && Math.abs(me.x - d.x) < 1.1
        q.rattle = Math.max(0, q.rattle - step * 2.2)
        const shake = kit.still ? 0 : Math.sin(q.rattle * 34) * q.rattle * SWING.rattle
        q.at[0].rotation.y = shake
        q.at[1].rotation.y = -shake
        continue
      }
      // Once it has been pushed one way it stays that way until the doorway is clear.
      if (push && !q.way) q.way = push
      if (!push) q.way = 0
      const aim = (q.way || 0) * SWING.wide
      q.speed += ((aim - q.angle) * SWING.stiff - q.speed * SWING.damp) * step
      if (push && !q.open) q.speed += q.way * v * 1.1 // a fast cart throws them
      q.angle = Math.max(-1.75, Math.min(1.75, q.angle + q.speed * step))
      // the leaves turn away from whoever pushes
      q.at[0].rotation.y = -q.angle
      q.at[1].rotation.y = q.angle
      if (!!push !== q.open) {
        q.open = !!push
        day.tell('door', {id: d.id, open: q.open})
      }
    }
  }
  return {
    frame,
    dispose() {
      root.removeFromParent()
      for (const f of own) f()
      for (const h of doors.flatMap(q => q.at)) {
        for (const m of h.children) m.geometry.dispose() // ours: copied out of the park's mesh
        h.clear()
      }
      free(root)
    },
  }
}
