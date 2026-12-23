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

/** A short screen: the whole card shrinks to fit. It must not scroll, or what it says leaves its glass. */
const fitted = new Map() // panel -> the space it was told to keep free
let turning = false
export function fit(panel, spare = 16) {
  fitted.set(panel, spare)
  panel.style.zoom = 1
  const k = Math.min(1, (innerHeight - spare) / panel.offsetHeight)
  panel.style.zoom = k.toFixed(3)
  // one listener for all of them: a turned phone or a resized window
  if (!turning) addEventListener('resize', () => fitted.forEach((free, p) => p.isConnected && fit(p, free)))
  turning = true
  for (const p of fitted.keys()) if (p !== panel && !p.isConnected) fitted.delete(p)
}
