// "Fast picture": one plain setting for slower machines. Pixel ratio 1, no glow or reflections, a coarser shadow,
// small things left out sooner and half the crowd. It comes on by itself when the first five seconds run under
// 24 frames a second, and announces that with a 'park-fast' event so the page can offer the way back.
const KEY = 'park.fast'
const saved = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
const save = v => {
  try {
    localStorage.setItem(KEY, v)
  } catch {}
}

export function fastPicture({tune, lens, sun, castSun, visible, world, changed}) {
  let on = false
  const thinned = []
  function crowd(half) {
    if (!half) {
      for (const [o, count, was] of thinned) {
        if (count != null) o.count = count
        else o.visible = was
      }
      thinned.length = 0
      return
    }
    world.traverse(o => {
      if (o.isInstancedMesh && o.name.startsWith('walkers ')) {
        thinned.push([o, o.count])
        o.count = Math.ceil(o.count / 2)
      } else if (o.name.startsWith('people'))
        o.children.forEach((c, i) => {
          if (i % 2) {
            thinned.push([c, null, c.visible])
            c.visible = false
          }
        })
    })
  }
  function set(v, remember = true) {
    if (remember) save(v ? '1' : '0')
    if (v === on) return on
    on = v
    if (on) {
      tune.set(3)
      lens.best = lens.quality = 0
    } else {
      tune.set(0)
      lens.quality = lens.best
      tune.set()
    }
    sun.shadow.mapSize.setScalar(on ? 1024 : 4096)
    sun.shadow.map?.dispose()
    sun.shadow.map = null
    castSun(true)
    visible.small?.(on ? 6 : 0)
    crowd(on)
    changed()
    return on
  }
  /** study.fast() reads; study.fast(true or false) chooses and remembers. */
  const fast = v => (v === undefined ? on : set(!!v))
  // Call once the park is on screen: apply the visitor's choice, or time the first five seconds.
  fast.start = () => {
    // test drivers keep the full picture unless they ask (?fast=auto)
    if (navigator.webdriver && !location.search.includes('fast=auto')) return
    const was = saved()
    if (was === '1') return set(true, false)
    if (was === '0') return
    let first = 0,
      last = 0,
      frames = 0
    const tick = t => {
      if (document.hidden) {
        first = 0
      } else if (!first) {
        first = last = t
        frames = 0
      } else {
        // a long stall is loading, not speed: leave it out of the count
        if (t - last > 500) first += t - last
        else frames++
        last = t
        if (t - first >= 5000) {
          if (saved() === null && (frames / (t - first)) * 1000 < 24) {
            set(true, false)
            dispatchEvent(new Event('park-fast'))
          }
          return
        }
      }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }
  return fast
}
