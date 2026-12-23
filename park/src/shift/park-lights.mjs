// The park's lights and its time of day follow the shift, and go back to the visitor's own when it is left.
// The cart's lamp and the scanner's torch are lit here too.
/** park(): the running park. feel: work-sounds.mjs. */
export function createParkLights({park, feel, still}) {
  const S = () => park() || {}
  let hourAt = 0,
    torch = 0,
    lamp = 0,
    lampSet = -1,
    before = null // before: the visitor's own hour
  function lights(shift, first) {
    const P = S().power
    if (!P || !shift) return
    if (first) {
      before ??= S().hour?.()
      P.set('all', 1, {now: true})
      S().hour?.(shift.sun ?? shift.hour)
      hourAt = performance.now()
    }
    let on = 0
    for (const e of shift.power.splice(0)) {
      P.set(e.key, e.value, {now: e.now || still, ...(e.from ? {from: e.from, speed: 16} : {})})
      if (!first && !e.now) on = e.value === 1 ? 1 : on || -1
    }
    if (on > 0) feel.wake()
    else if (on < 0) feel.down()
  }
  function daylight() {
    const P = S().power
    P?.set('all', 1, {now: true})
    P?.torch((torch = 0))
    P?.work?.(0, 0)
    lampSet = -1
    if (before != null) S().hour?.(before)
    before = null
  }
  function follow(shift, now, dt) {
    if (now - hourAt > 1000 && (shift.options.mode === 'shift' || shift.options.mode === 'day')) {
      hourAt = now
      S().hour?.(shift.sun ?? shift.hour)
    }
    const P = S().power
    if (!P) return
    const m = shift.me
    // The cart's lamp comes along with the cart; the scanner has its own small cone.
    const c = shift.cart,
      by = c.held || (c.l === m.l && Math.hypot(c.x - m.x, c.z - m.z) < 3) ? 0.55 : 0.3
    lamp += (by - lamp) * (still || !dt ? 1 : Math.min(1, dt * 3))
    if (Math.abs(lamp - lampSet) > 0.004) P.work?.((lampSet = lamp), 0.3)
    const want = P.at(m.l, m.x, m.z) < 0.5 ? 1 : 0
    if (Math.abs(want - torch) > 0.01) P.torch((torch = still ? want : torch + (want - torch) * Math.min(1, dt * 5)))
    else if (torch !== want) P.torch((torch = want))
  }
  /** For a test picture: the lights as they would be after a while. */
  function settle(shift) {
    hourAt = -1e6
    if (!shift) return
    const w = S().power
    for (let i = 0; i < 90 && w?.tick(0.1); i++);
    torch = w && w.at(shift.me.l, shift.me.x, shift.me.z) < 0.5 ? 1 : 0
    w?.torch(torch)
  }
  return {
    lights,
    daylight,
    follow,
    settle,
    get visitorHour() {
      return before
    },
  }
}
