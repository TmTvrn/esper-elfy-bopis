// The same hooks, felt: a pad's motors, or the phone's buzzer. Off when the player says so.
// buzz: milliseconds on, off, on for a phone. rumble: how hard a pad shakes, 0..1.
export const FEEL = {
  tick: {buzz: [8], rumble: 0.12},
  confirm: {buzz: [15], rumble: 0.25},
  deny: {buzz: [20, 50, 20], rumble: 0.4},
  take: {buzz: [18], rumble: 0.35},
  tote: {buzz: [20, 40, 30], rumble: 0.4},
  right: {buzz: [15], rumble: 0.3},
  wrong: {buzz: [40, 60, 40], rumble: 0.5},
  message: {buzz: [12, 80, 12], rumble: 0.25},
  nearby: {buzz: [20, 90, 20, 90, 20], rumble: 0.3},
  arrived: {buzz: [60, 80, 60], rumble: 0.45},
  runningOut: {buzz: [30, 60, 30], rumble: 0.45},
  flash: {buzz: [20, 30, 20, 30, 60], rumble: 0.55},
  stamp: {buzz: [45], rumble: 0.55},
  writeUp: {buzz: [70, 90, 140], rumble: 0.65},
  tier: {buzz: [14], rumble: 0.35},
  boost: {buzz: [70], rumble: 0.65, ms: 320},
  brush: {buzz: [20], rumble: 0.3},
  thud: {buzz: [50], rumble: 0.6},
  rattle: {buzz: [15, 30, 15, 30, 15], rumble: 0.35, ms: 260},
  crunch: {buzz: [90, 40, 60], rumble: 1, ms: 340},
  topple: {buzz: [30, 200, 120], rumble: 0.8, ms: 500},
  bell: {buzz: [10, 40, 10], rumble: 0.2},
}

export function createHaptics({nav = globalThis.navigator} = {}) {
  let off = false,
    free = 0, // when the pad's motors are free again
    rumble = null // the game's own pad, when it gives us one
  const pads = (strength, ms) => {
    if (rumble) return rumble(strength, ms)
    for (const pad of nav?.getGamepads?.() || [])
      pad?.vibrationActuator
        ?.playEffect('dual-rumble', {duration: ms, strongMagnitude: strength > 0.5 ? strength : 0, weakMagnitude: strength})
        ?.catch?.(() => {})
  }
  return {
    set on(v) {
      off = !v
    },
    /** fn(strength 0..1, ms) */
    pad(fn) {
      rumble = fn
    },
    fire(name, now = performance.now()) {
      const f = FEEL[name]
      if (!f || off) return false
      const ms = f.ms ?? f.buzz.reduce((a, b) => a + b, 0)
      try {
        nav?.vibrate?.(f.buzz)
        pads(f.rumble, ms)
      } catch {
        return false
      }
      free = now + ms
      return true
    },
    /** A steady rumble for drifting and boost: call every frame with 0..1. */
    hum(strength, now = performance.now()) {
      if (off || strength < 0.05 || now < free) return
      free = now + 90
      pads(Math.min(0.5, strength), 110)
    },
  }
}
