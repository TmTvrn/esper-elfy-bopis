// A timed line through gates, ridden alone: the board run and the Radbug course are both one of these.
// Plain numbers. step(me, dt) watches where the rider is; it never moves them.
import {RUN, RAIL} from './tuning.mjs'

/** A gate stands at {l,x,z,yaw,half}: yaw is the way through it. On the spring's ramp it is {s,r,half}, meters along and out. */
export function crossed(gate, a, b) {
  if (gate.s != null) {
    if (a.s == null || b.s == null || !(a.s < gate.s && b.s >= gate.s)) return false
    return Math.abs(b.r - gate.r) <= gate.half
  }
  if (a.s != null || b.s != null || a.l !== gate.l || b.l !== gate.l) return false
  const fx = Math.sin(gate.yaw),
    fz = Math.cos(gate.yaw),
    before = (a.x - gate.x) * fx + (a.z - gate.z) * fz,
    after = (b.x - gate.x) * fx + (b.z - gate.z) * fz
  if (!(before < 0 && after >= 0)) return false
  const t = before / (before - after),
    x = a.x + (b.x - a.x) * t,
    z = a.z + (b.z - a.z) * t
  return Math.abs((x - gate.x) * fz - (z - gate.z) * fx) <= gate.half
}

/** Where the rider is, as the gates see it. */
export const spot = me => ({l: me.l, x: me.x, y: me.y, z: me.z, s: me.ramp ? me.ramp.s : null, r: me.ramp ? me.ramp.r : null})

/** Is (x,z) on the rail? Rails are straight: {l, a:[x,z], b:[x,z]}. */
export function onRail(rail, l, x, z) {
  if (rail.l !== l) return false
  const dx = rail.b[0] - rail.a[0],
    dz = rail.b[1] - rail.a[1],
    t = ((x - rail.a[0]) * dx + (z - rail.a[1]) * dz) / (dx * dx + dz * dz)
  return t >= 0 && t <= 1 && Math.hypot(x - rail.a[0] - dx * t, z - rail.a[1] - dz * t) <= RAIL.half
}

/** course: {id, gates, laps?, rails?}. The last gate of the last lap finishes. */
export class TimedRun {
  constructor(course) {
    this.course = course
    this.laps = course.laps || 1
    this.total = course.gates.length * this.laps
    this.reset()
  }
  reset() {
    this.state = 'ready'
    this.t = 0
    this.next = 0 // the gate to make for, counted through all laps
    this.penalty = 0
    this.bonus = 0
    this.ground = 0 // seconds on the rails
    this.grinding = false
    this.trail = []
    this.last = null
    this.still = 0
    this.lapAt = [0]
  }
  gate(i = this.next) {
    return this.course.gates[i % this.course.gates.length]
  }
  get lap() {
    return Math.min(this.laps, 1 + Math.floor(this.next / this.course.gates.length))
  }
  get time() {
    return Math.max(0, this.t + this.penalty - this.bonus)
  }
  start(me) {
    this.reset()
    this.state = 'count'
    this.left = RUN.count
    this.last = spot(me)
  }
  /** One step. Returns what happened, oldest first: {kind:'go'|'gate'|'missed'|'lap'|'finish'|'grind'|'idle', ...}. */
  step(me, dt) {
    const said = []
    if (this.state === 'count') {
      const was = Math.ceil((this.left / RUN.count) * 3)
      this.left -= dt
      const now = Math.ceil((this.left / RUN.count) * 3)
      if (this.left <= 0) {
        this.state = 'riding'
        this.last = spot(me)
        said.push({kind: 'go'})
      } else if (now !== was) said.push({kind: 'light', n: now})
      return said
    }
    if (this.state !== 'riding') return said
    const here = spot(me),
      a = this.last,
      moved = Math.hypot(here.x - a.x, here.z - a.z)
    this.t += dt
    this.still = moved / dt > 0.8 ? 0 : this.still + dt
    this.footprint(me)
    const rail = here.s == null && moved / dt > RAIL.speed && (this.course.rails || []).some(q => onRail(q, here.l, here.x, here.z))
    if (rail) {
      this.ground += dt
      this.bonus += dt * RAIL.worth
    }
    if (rail !== this.grinding) said.push({kind: 'grind', on: rail})
    this.grinding = rail
    // The gate ahead, or one of the two after it: passing by one costs time, it does not end the run.
    for (let k = 0; k < 3 && this.next + k < this.total; k++) {
      if (!crossed(this.gate(this.next + k), a, here)) continue
      if (k) {
        this.penalty += k * RUN.missed
        said.push({kind: 'missed', n: k})
      }
      const n = this.course.gates.length,
        lap = Math.floor(this.next / n)
      this.next += k + 1
      said.push({kind: 'gate', i: this.next - 1})
      if (this.next >= this.total) {
        this.state = 'done'
        said.push({kind: 'finish', time: this.time})
      } else if (Math.floor(this.next / n) > lap) {
        this.lapAt.push(this.t)
        said.push({kind: 'lap', lap: this.lap})
      }
      break
    }
    if (this.state === 'riding' && this.still > RUN.idle) {
      this.state = 'ready'
      said.push({kind: 'idle'})
    }
    this.last = here
    return said
  }
  /** The ghost's footprints: flat whole numbers, four to a step (x, y, z in centimeters, heading in milliradians). */
  footprint(me) {
    if (this.t < (this.trail.length / 4) * RUN.ghostStep) return
    this.trail.push(Math.round(me.x * 100), Math.round(me.y * 100), Math.round(me.z * 100), Math.round((me.ride?.heading ?? me.yaw) * 1000))
  }
}

/** Where the ghost of a saved trail is after t seconds: {x,y,z,heading}, or null when it has none or has finished. */
export function ghostAt(trail, t) {
  const n = trail ? trail.length / 4 : 0,
    f = t / RUN.ghostStep,
    i = Math.floor(f)
  if (i < 0 || i >= n - 1) return null
  const u = f - i,
    at = k => trail[i * 4 + k] + (trail[i * 4 + 4 + k] - trail[i * 4 + k]) * u,
    turn = trail[i * 4 + 7] - trail[i * 4 + 3]
  return {
    x: at(0) / 100,
    y: at(1) / 100,
    z: at(2) / 100,
    heading: (trail[i * 4 + 3] + Math.atan2(Math.sin(turn / 1000), Math.cos(turn / 1000)) * 1000 * u) / 1000,
  }
}
