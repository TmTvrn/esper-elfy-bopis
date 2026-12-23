// Moon Marbles, the low cabinet on the Midway: five marbles, a swinging chute, pegs, and cups with numbers on.
// The playfield is 100 wide and 130 tall, y down. Plain numbers; the screen only draws them.
export const FIELD = {w: 100, h: 130, marble: 3, peg: 1.6, gravity: 150, bounce: 0.62, chuteY: 8, marbles: 5}
export const CUPS = [25, 10, 50, 100, 50, 10, 25] // points, left to right
const WIDTHS = [16, 17, 13, 8, 13, 17, 16]
/** Left edge of each cup, and the right edge of the last. */
export const LIPS = WIDTHS.reduce((a, w) => [...a, a.at(-1) + w], [0])
const rows = () =>
  Array.from({length: 6}, (_, j) => {
    const n = j % 2 ? 6 : 7
    return Array.from({length: n}, (_, i) => ({x: 50 + (i - (n - 1) / 2) * 13.6, y: 34 + j * 13.5, hit: 0}))
  }).flat()

export class MoonMarbles {
  constructor(rng) {
    this.rng = rng
    this.pegs = rows()
    // Three of the pegs are stars. Lighting all three doubles everything after.
    this.stars = []
    while (this.stars.length < 3) {
      const i = Math.floor(rng.next() * this.pegs.length)
      if (!this.stars.includes(i)) this.stars.push(i)
    }
    this.lit = new Set()
    this.left = FIELD.marbles
    this.score = 0
    this.t = 0
    this.chute = 50
    this.ball = null
    this.cup = null // the cup that took the last marble, and when
    this.done = false
  }
  get double() {
    return this.lit.size === this.stars.length
  }
  drop() {
    if (this.done || this.ball || !this.left) return false
    this.left--
    this.ball = {x: this.chute, y: FIELD.chuteY + 4, vx: (this.rng.next() - 0.5) * 3, vy: 0, age: 0}
    return true
  }
  /** Returns what happened this step: {kind:'peg'|'star'|'allStars'|'wall'|'cup'|'over', ...}. */
  step(dt) {
    const said = []
    this.t += dt
    for (const p of this.pegs) p.hit = Math.max(0, p.hit - dt * 4)
    if (!this.ball) {
      this.chute = 50 + 40 * Math.sin(this.t * 1.7)
      return said
    }
    const b = this.ball,
      r = FIELD.marble + FIELD.peg
    b.age += dt
    for (let n = 0; n < 4; n++) {
      const h = dt / 4
      b.vy += FIELD.gravity * h
      b.x += b.vx * h
      b.y += b.vy * h
      if (b.x < FIELD.marble || b.x > FIELD.w - FIELD.marble) {
        b.x = Math.max(FIELD.marble, Math.min(FIELD.w - FIELD.marble, b.x))
        if (Math.abs(b.vx) > 12) said.push({kind: 'wall'})
        b.vx *= -FIELD.bounce
      }
      this.pegs.forEach((p, i) => {
        const dx = b.x - p.x,
          dy = b.y - p.y,
          d = Math.hypot(dx, dy)
        if (d >= r || !d) return
        const nx = dx / d,
          ny = dy / d,
          into = b.vx * nx + b.vy * ny
        b.x = p.x + nx * r
        b.y = p.y + ny * r
        if (into >= 0) return
        b.vx -= (1 + FIELD.bounce) * into * nx
        b.vy -= (1 + FIELD.bounce) * into * ny
        // Never let a marble sit dead on top of a peg.
        if (Math.abs(b.vx) < 3) b.vx += this.rng.next() < 0.5 ? -5 : 5
        p.hit = 1
        if (into < -8) said.push({kind: 'peg', hard: Math.min(1, -into / 80), x: p.x})
        if (this.stars.includes(i) && !this.lit.has(i)) {
          this.lit.add(i)
          said.push({kind: 'star', n: this.lit.size})
          if (this.double) said.push({kind: 'allStars'})
        }
      })
    }
    if (b.y > FIELD.h - 6 || b.age > 12) {
      const i = Math.max(0, LIPS.findIndex(x => x > b.x) - 1),
        i2 = b.x >= FIELD.w ? CUPS.length - 1 : i,
        points = CUPS[i2] * (this.double ? 2 : 1)
      this.score += points
      this.cup = {i: i2, at: this.t, points}
      said.push({kind: 'cup', i: i2, points})
      this.ball = null
      if (!this.left) {
        this.done = true
        said.push({kind: 'over', score: this.score})
      }
    }
    return said
  }
}
export const MARBLE_STAMP = 200
