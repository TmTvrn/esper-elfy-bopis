// The wind-up walk: wind a toy's key, let go, and see how near the mark it stops. Three toys, each with its own legs.
// Plain numbers, meters and seconds.
export const TOYS = [
  {id: 'bot', name: 'Tick-Top', reach: 2.9, pace: 0.62, waddle: 0.05},
  {id: 'snail', name: 'Gear Snail', reach: 2.3, pace: 0.42, waddle: 0.025},
  {id: 'hopper', name: 'Cog Hopper', reach: 3.5, pace: 0.8, waddle: 0.09},
]
export const WIND = {full: 2.2, strain: 0.7, least: 0.06, mark: [1.0, 2.2], mat: 3.2}
export const WIND_STAMP = 220
/** Points for stopping `off` meters from the mark: 100 on it, nothing from 70 cm. */
export const points = off => Math.round(100 * Math.max(0, 1 - Math.max(0, off - 0.04) / 0.66))

export class WindUp {
  constructor(rng) {
    this.rng = rng
    this.round = 0
    this.score = 0
    this.results = []
    this.done = false
    this.next()
  }
  get toy() {
    return TOYS[this.round]
  }
  next() {
    this.state = 'ready' // ready, winding, walking, stopped, sprung
    this.tension = 0
    this.over = 0
    this.at = 0
    this.t = 0
    this.mark = WIND.mark[0] + this.rng.next() * (WIND.mark[1] - WIND.mark[0])
  }
  /** held: the key is being turned. Returns {kind:'click'|'strain'|'sproing'|'go'|'topple'|'stop'|'over', ...}. */
  step(dt, held) {
    const said = []
    this.t += dt
    if (this.done) return said
    if ((this.state === 'ready' && held && this.t > 0.3) || this.state === 'winding') {
      if (held) {
        this.state = 'winding'
        const clicks = Math.floor(this.tension * 10)
        this.tension = Math.min(1, this.tension + dt / WIND.full)
        if (Math.floor(this.tension * 10) > clicks) said.push({kind: 'click', n: Math.floor(this.tension * 10)})
        if (this.tension >= 1) {
          if (!this.over) said.push({kind: 'strain'})
          this.over += dt
          if (this.over > WIND.strain) {
            this.state = 'sprung'
            this.t = 0
            said.push({kind: 'sproing'})
          }
        }
      } else if (this.tension < WIND.least) this.state = 'ready'
      else {
        this.state = 'walking'
        this.t = 0
        this.goal = this.tension * this.toy.reach
        said.push({kind: 'go'})
      }
    } else if (this.state === 'walking') {
      // The spring runs down: quick at first, and the last steps are slow ones.
      const left = this.goal - this.at
      this.at += Math.min(left, this.toy.pace * Math.max(0.18, Math.min(1, left / 0.7)) * dt)
      if (this.at >= WIND.mat) {
        this.finish(0)
        said.push({kind: 'topple'})
      } else if (this.goal - this.at < 0.002) {
        const off = Math.abs(this.at - this.mark),
          got = points(off)
        this.finish(got)
        said.push({kind: 'stop', off, points: got})
      }
    } else if ((this.state === 'stopped' || this.state === 'sprung') && this.t > 1.8) {
      if (this.state === 'sprung') this.finish(0)
      else if (this.round + 1 >= TOYS.length) {
        this.done = true
        said.push({kind: 'over', score: this.score})
      } else {
        this.round++
        this.next()
      }
    }
    return said
  }
  finish(got) {
    this.state = 'stopped'
    this.t = 0
    this.score += got
    this.results.push(got)
  }
}
