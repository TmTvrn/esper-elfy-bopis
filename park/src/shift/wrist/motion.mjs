// Springs, and the one clock behind everything that moves on the glass.
import {MOTION} from './tokens.mjs'

let hushed = false
/** The player's own wish for no motion, from the settings. */
export const hush = on => {
  hushed = on
}
/** Nothing should move: the player or their computer asks for it. */
export const calm = () => hushed || matchMedia('(prefers-reduced-motion: reduce)').matches

const live = new Set()
let raf = 0,
  last = 0
function beat(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
  last = now
  for (const f of live) if (f(dt, now) === false) live.delete(f)
  raf = live.size ? requestAnimationFrame(beat) : 0
}
/** Calls f(dt, now) before every picture until it returns false or the returned function is called. */
export function everyFrame(f) {
  live.add(f)
  if (!raf) {
    last = performance.now()
    raf = requestAnimationFrame(beat)
  }
  return () => live.delete(f)
}

/** A number on a spring. step(dt) moves it towards `to`; it returns false once it lies still. */
export class Spring {
  constructor(at = 0, kind = 'settle') {
    this.at = this.to = at
    this.v = 0
    ;[this.k, this.c] = MOTION[kind]
  }
  step(dt) {
    // Small steps keep a stiff spring from exploding on a slow machine.
    for (let left = dt; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120)
      this.v += (this.k * (this.to - this.at) - this.c * this.v) * h
      this.at += this.v * h
    }
    if (Math.abs(this.to - this.at) < 0.0005 && Math.abs(this.v) < 0.005) {
      this.at = this.to
      this.v = 0
      return false
    }
    return true
  }
  jump(to) {
    this.at = this.to = to
    this.v = 0
  }
}

/** The same springs for CSS: a linear() easing and the seconds it takes to lie still. */
export function springCss(kind) {
  const s = new Spring(0, kind),
    out = [0]
  s.to = 1
  let t = 0,
    quiet = 0
  while (t < 2 && quiet < 4) {
    s.step(1 / 60)
    t += 1 / 60
    out.push(+s.at.toFixed(3))
    quiet = Math.abs(s.at - 1) < 0.004 ? quiet + 1 : 0
  }
  out[out.length - 1] = 1
  return {ease: `linear(${out.filter((v, i) => i % 2 === 0 || i === out.length - 1).join(',')})`, seconds: +t.toFixed(2)}
}
