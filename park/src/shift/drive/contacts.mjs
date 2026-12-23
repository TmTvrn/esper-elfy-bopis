// What a touch does to the ride, and what is told about it: one report for each hit, with its speed, place and side.
import {turn} from '../sim/walker.mjs'
import {VEHICLES, WALLS, PEOPLE} from './tuning.mjs'
import {endDrift} from './ride.mjs'
import {fit} from './body.mjs'
import {clamp, wrapAngle} from '../../core/math.mjs'

export function createContacts(floors, tell) {
  let free = 9, // seconds since a wall was last touched
    last = 0
  const met = new Map(),
    knock = [0, 0] // the recoil of a hard stop
  let reel = null // bouncing back from something big that falls: {nx, nz, far, t}
  let now = 0

  /** What a wall does: it takes the speed into it and turns the rest along it. */
  function wall(me, hit, list) {
    const ride = me.ride,
      v = ride.speed,
      s = Math.sin(ride.way) * v,
      c = Math.cos(ride.way) * v,
      straight = Math.max(0, -(s * hit.nx + c * hit.nz)),
      into = Math.max(hit.speed || 0, straight)
    if (into > 0.6 && (free > WALLS.again || into > last * 1.7 + 1)) {
      const thing = hit.thing || floors.thing(me.l, hit.x - hit.nx * 0.1, hit.z - hit.nz * 0.1),
        at = turn(ride.heading, Math.atan2(hit.x - me.x, hit.z - me.z))
      list.push({what: thing?.what || 'wall', id: thing?.id ?? null, l: me.l, x: hit.x, z: hit.z, nx: hit.nx, nz: hit.nz, speed: into, at})
      last = into
      free = 0
      if (thing && into >= thing.tips) {
        if (thing.what === 'prop' && !(thing.mass >= WALLS.heavy)) ride.speed *= WALLS.through
        else {
          const [least, more, most] = WALLS.reel
          reel = {nx: hit.nx, nz: hit.nz, far: Math.min(most, least + more * into), t: 0}
          endDrift(ride, tell)
          ride.speed = ride.charge = ride.tier = ride.left = ride.boost = 0
        }
        return
      }
      if (into > 3) {
        endDrift(ride, tell)
        ride.charge = ride.tier = ride.left = 0
      }
    }
    if (into > 0.6) free = 0
    if (into <= 0) return
    const kx = s + hit.nx * straight,
      kz = c + hit.nz * straight,
      along = Math.hypot(kx, kz) * Math.max(0.55, 1 - WALLS.scrape * into),
      headOn = hit.stuck || into > along * 1.9
    if (into > 1.5) {
      knock[0] = hit.nx * into * WALLS.bounce * (headOn ? 1.6 : 1)
      knock[1] = hit.nz * into * WALLS.bounce * (headOn ? 1.6 : 1)
    }
    if (v < 0) {
      // Backing into something swings the tail along it.
      ride.speed = -Math.max(along, Math.min(-v, 0.6))
      if (straight && along > 0.01) ride.heading = wrapAngle(ride.heading + wrapAngle(Math.atan2(-kx, -kz) - ride.way) * 0.15)
      ride.way = ride.heading
      ride.slip = 0
      return
    }
    if (headOn) {
      ride.speed = Math.min(along, 1.2)
      return
    }
    ride.speed = along
    ride.way = Math.atan2(kx, kz)
    ride.slip = clamp(wrapAngle(ride.heading - ride.way), -1, 1)
  }

  /** Slowly, people are something to walk round. Fast, they are not in the way for long. */
  function people(me, bodies, grid, list, dt) {
    const near = bodies?.(me.l, me.x, me.z, 2.2)
    if (!near?.length) return
    const ride = me.ride,
      circles = VEHICLES[ride.vehicle]?.body || [[0, 0.25]]
    for (const p of near) {
      if (p.down) continue
      for (const [ahead, r] of circles) {
        const dx = me.x + Math.sin(ride.heading) * ahead - p.x,
          dz = me.z + Math.cos(ride.heading) * ahead - p.z,
          d = Math.hypot(dx, dz) || 1e-6,
          wide = p.r || 0.24,
          deep = r + wide - d
        if (deep <= 0) continue
        const nx = dx / d,
          nz = dz / d,
          speed = Math.max(0, -((me.vx - (p.vx || 0)) * nx + (me.vz - (p.vz || 0)) * nz))
        if (speed < 2.4 && !me.ramp) {
          const q = {x: me.x + nx * deep, z: me.z + nz * deep, heading: ride.heading}
          if (fit(grid, q, circles) !== false) {
            me.x += (q.x - me.x) * Math.min(1, dt * 14)
            me.z += (q.z - me.z) * Math.min(1, dt * 14)
          }
        }
        if (speed < 1.1 || now - (met.get(p.id) ?? -9) < PEOPLE.again) break
        met.set(p.id, now)
        const at = turn(ride.heading, Math.atan2(p.x - me.x, p.z - me.z))
        list.push({what: p.what || 'person', id: p.id, l: me.l, x: p.x + nx * wide, z: p.z + nz * wide, nx, nz, speed, at})
        if (ride.on) {
          ride.speed *= PEOPLE.keep[speed > 7 ? 2 : speed > 4 ? 1 : 0]
          ride.charge = ride.tier = 0
        } else if (speed > 3) {
          me.vx *= 0.5
          me.vz *= 0.5
        }
        break
      }
    }
  }
  /**
   * Boxes that move or are parked, such as guests' cars: {id, what, x, z, hx, hz, yaw, vx, vz, touched?(speed)}. They push you out,
   * also when it is they who drive into you. Walls count for more: squeezed between the two, you stay on your side of the wall.
   */
  function solids(me, boxes, grid, list) {
    const near = me.ramp ? null : boxes?.(me.l, me.x, me.z, 5)
    if (!near?.length) return
    const ride = me.ride,
      circles = VEHICLES[ride.vehicle]?.body || [[0, 0.25]]
    for (const b of near) {
      let deepest = 0,
        hit = null
      for (let n = 0; n < 2; n++)
        for (const [ahead, r] of circles) {
          const x = me.x + Math.sin(ride.heading) * ahead,
            z = me.z + Math.cos(ride.heading) * ahead,
            q = outOf(b, x, z, r)
          if (!q) continue
          const pose = {x: me.x + q.nx * q.deep, z: me.z + q.nz * q.deep, heading: ride.heading}
          if (fit(grid, pose, circles) !== false && Math.hypot(pose.x - me.x, pose.z - me.z) < q.deep + 0.12) {
            me.x = pose.x
            me.z = pose.z
          }
          if (q.deep > deepest) {
            deepest = q.deep
            hit = {nx: q.nx, nz: q.nz, x: x - q.nx * (r - q.deep), z: z - q.nz * (r - q.deep)}
          }
        }
      if (!hit) continue
      const speed = Math.max(0, -((me.vx - (b.vx || 0)) * hit.nx + (me.vz - (b.vz || 0)) * hit.nz)),
        told = list.length
      if (ride.on) wall(me, {...hit, speed, thing: {what: b.what || 'car', id: b.id, tips: Infinity}}, list)
      else {
        if (speed > 1.1 && now - (met.get(b.id) ?? -9) >= PEOPLE.again) {
          met.set(b.id, now)
          const at = turn(ride.heading, Math.atan2(hit.x - me.x, hit.z - me.z))
          list.push({what: b.what || 'car', id: b.id, l: me.l, ...hit, speed, at})
        }
        const into = Math.min(0, me.vx * hit.nx + me.vz * hit.nz)
        me.vx -= hit.nx * into
        me.vz -= hit.nz * into
      }
      if (list.length > told) b.touched?.(speed)
    }
  }
  return {
    knock,
    wall,
    people,
    solids,
    tick(dt) {
      now += dt
      free += dt
      const fade = Math.exp(-7 * dt)
      knock[0] *= fade
      knock[1] *= fade
    },
    /** True while the bounce lasts: it moves you, and the wheels and feet have to wait. A wall behind you ends it. */
    reel(me, grid, dt) {
      if (!reel) return false
      const circles = VEHICLES[me.ride.vehicle]?.body || [[0, 0.25]],
        q = Math.min(1, (reel.t += dt) / WALLS.reeling),
        v = ((2 * reel.far) / WALLS.reeling) * (1 - q),
        pose = {x: me.x + reel.nx * v * dt, z: me.z + reel.nz * v * dt, heading: me.ride.heading},
        held = fit(grid, pose, circles)
      if (held !== false) {
        me.x = pose.x
        me.z = pose.z
      }
      me.vx = held === false ? 0 : reel.nx * v
      me.vz = held === false ? 0 : reel.nz * v
      if (q === 1 || held === false) {
        reel = null
        me.vx = me.vz = 0
      }
      return true
    },
    still() {
      reel = null
      knock[0] = knock[1] = 0
    },
  }
}

/** How a circle gets out of a box: the way, and how far; null when they do not touch. The box's front looks along its yaw. */
function outOf(b, x, z, r) {
  const s = Math.sin(b.yaw || 0),
    c = Math.cos(b.yaw || 0),
    side = (x - b.x) * c - (z - b.z) * s,
    front = (x - b.x) * s + (z - b.z) * c,
    cs = clamp(side, -b.hx, b.hx),
    cf = clamp(front, -b.hz, b.hz)
  let ns = side - cs,
    nf = front - cf,
    deep = r - Math.hypot(ns, nf)
  if (deep <= 0) return null
  if (!ns && !nf) {
    // The middle is already inside: out by the nearest face.
    const byside = b.hx - Math.abs(side),
      byfront = b.hz - Math.abs(front)
    if (byside < byfront) ns = Math.sign(side) || 1
    else nf = Math.sign(front) || 1
    deep = r + Math.min(byside, byfront)
  }
  const d = Math.hypot(ns, nf)
  ns /= d
  nf /= d
  return {nx: ns * c + nf * s, nz: -ns * s + nf * c, deep}
}
