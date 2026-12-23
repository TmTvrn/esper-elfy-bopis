// Turns the view gently for the player: after clocking in towards the line, unless the player is already looking around, and squarely to
// the bin or shelf when you stop there, once per item. It lets go as soon as you look yourself.
export function createViewEasing({head, still, eyeHeight}) {
  let turnTo = null
  let square = null
  function step(shift, dt) {
    // Whoever rides steers the view.
    if (shift.me.ride?.on) return void (turnTo = square = null)
    if (!still && !turnTo) {
      const g = shift.guide(),
        k =
          g.line && g.at && g.dist < 1.3 && g.at.l === shift.me.l && !shift.hand && !shift.choice
            ? g.line.line.key + g.at.l + g.at.label
            : null
      if (square?.k !== k) square = k ? {k} : null
      if (square && !square.off && Math.hypot(shift.me.vx, shift.me.vz) < 0.2) {
        if (square.yaw != null && Math.abs(head.yaw - square.yaw) + Math.abs(head.pitch - square.pitch) > 0.002) square.off = true
        else {
          const x = g.at.x - shift.me.x,
            z = g.at.z - shift.me.z,
            d = Math.atan2(x, z) - head.yaw,
            a = Math.atan2(Math.sin(d), Math.cos(d)),
            b = Math.max(-0.9, Math.min(0.9, Math.atan2(g.at.y - eyeHeight, Math.hypot(x, z)))) - head.pitch,
            f = 1 - Math.exp(-6 * dt)
          head.yaw += a * f
          head.pitch += b * f
          square.yaw = head.yaw
          square.pitch = head.pitch
          if (Math.abs(a) + Math.abs(b) < 0.02) square.off = true
        }
      } else if (square) square.yaw = null
    }
    if (!turnTo) return
    if (Math.abs(head.yaw - turnTo.yaw) > 0.002 || still) {
      turnTo = null
      return
    }
    const p = shift.job && shift.guide().path?.find(p => Math.hypot(p[0] - shift.me.x, p[1] - shift.me.z) > 2.5)
    if (!p) return
    const d = Math.atan2(p[0] - shift.me.x, p[1] - shift.me.z) - head.yaw,
      a = Math.atan2(Math.sin(d), Math.cos(d))
    turnTo.v = Math.min(1.5, (turnTo.v || 0) + dt * 2.5)
    if (Math.abs(a) < 0.03) {
      turnTo = null
      return
    }
    head.yaw += Math.sign(a) * Math.min(Math.abs(a) * dt * 4, turnTo.v * dt)
    turnTo.yaw = head.yaw
  }
  return {
    step,
    toTheLine() {
      turnTo = {yaw: head.yaw}
    },
    stop() {
      turnTo = null
    },
  }
}
