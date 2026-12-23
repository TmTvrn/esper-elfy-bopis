// A steady worker that plays only through the same inputs a person has. It drives the tests and ?shift=bot.
import {turn} from './walker.mjs'
export class Bot {
  constructor(shift, {think = 0.5, run = true} = {}) {
    this.s = shift
    this.think = think
    this.run = run
    this.wait = 0
  }
  input(dt) {
    const s = this.s,
      me = s.me,
      idle = {x: 0, z: 0, yaw: me.yaw, pitch: me.pitch}
    if (s.ride || s.busy) {
      this.wait = this.think
      return idle
    }
    if (s.toy) {
      if ((this.wait -= dt) > 0) return idle
      if ((s.toy.kind === 'ring' && (s.dial < 0.72 || s.dial > 0.9)) || (s.toy.kind === 'belt' && (s.dial < 0.6 || s.dial > 0.85)))
        return idle
      this.wait = s.toy.kind === 'belt' ? 0.4 : this.think
      s.act(s.toy.kind === 'sort' ? 'choose' : 'use', s.toy.right)
      return idle
    }
    if (s.choice) {
      if ((this.wait -= dt) > 0) return idle
      this.wait = this.think
      s.act('choose', s.choice.right ?? s.choice.options[0].id)
      return idle
    }
    const g = s.guide()
    if (!g.at) return idle
    const here = g.at.l === me.l && !me.ramp,
      stop = here ? g.at.stand : g.link?.stops[me.l]
    const off0 = stop ? Math.hypot(stop[0] - me.x, stop[1] - me.z) : 9
    // Close enough, or as close as the cart allows.
    if (
      off0 < 0.4 ||
      (s.cart.held && !here && off0 < 1.8) ||
      (off0 < (g.line && s.cart.held && here ? 1.85 : 1.34) && (this.slow = me.vx ** 2 + me.vz ** 2 < 0.25 ? (this.slow || 0) + 1 : 0) > 12)
    ) {
      const x = here ? g.at.x - me.x : g.link.face[me.l][0],
        z = here ? g.at.z - me.z : g.link.face[me.l][1]
      const yaw = Math.hypot(x, z) > 0.05 ? Math.atan2(x, z) : me.yaw,
        pitch = here ? Math.atan2(g.at.y - s.options.eye, Math.hypot(x, z) || 1) : 0
      const d = turn(me.yaw, yaw)
      if ((Math.abs(d) > 0.03 && !s.cart.held) || (Math.abs(d) > 0.03 && (this.tries = (this.tries || 0) + 1) < 40))
        return {x: 0, z: 0, yaw: me.yaw + Math.sign(d) * Math.min(Math.abs(d), 6 * dt), pitch}
      if ((this.wait -= dt) > 0) return {x: 0, z: 0, yaw, pitch}
      this.tries = 0
      this.wait = this.think
      s.act('use')
      return {x: 0, z: 0, yaw, pitch}
    }
    // Aim a little way along the line; slow when the target is close.
    let p = null,
      left = 0.9
    const path = g.path || []
    for (let i = 0; i < path.length; i++) {
      const d = Math.hypot(path[i][0] - me.x, path[i][1] - me.z)
      if (d > left || i === path.length - 1) {
        p = path[i]
        break
      }
    }
    if (!p) return idle
    if (stop && Math.hypot(stop[0] - me.x, stop[1] - me.z) < 1) p = stop
    const yaw = Math.atan2(p[0] - me.x, p[1] - me.z),
      d = turn(me.yaw, yaw),
      y = me.yaw + Math.sign(d) * Math.min(Math.abs(d), 7 * dt),
      off = turn(y, yaw)
    const near = stop ? Math.hypot(stop[0] - me.x, stop[1] - me.z) : 9
    return {
      x: Math.sin(off) * (near < 1 ? 0.4 : 1),
      z: Math.cos(off) * (near < 1 ? 0.4 : 1),
      yaw: y,
      pitch: 0,
      run: this.run && near > 2.5 && Math.abs(d) < 0.5,
    }
  }
}

export function playOut(shift, bot = new Bot(shift), {each, limit = 1e6} = {}) {
  const dt = 1 / 60
  while (!shift.done && shift.n < limit) {
    shift.step(dt, bot.input(dt))
    each?.(shift)
  }
  return shift.summary()
}
