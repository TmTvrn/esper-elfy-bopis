// A moment that holds the clock: the day rests, a loop of its own keeps the figures alive and the picture drawn.
export function hold(kit, step) {
  const resume = kit.rest?.(),
    t0 = performance.now()
  let last = t0,
    raf = requestAnimationFrame(tick),
    over = false
  function tick(now) {
    if (over) return
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    step(dt, (now - t0) / 1000)
  }
  return () => {
    if (over) return
    over = true
    cancelAnimationFrame(raf)
    resume?.()
  }
}
