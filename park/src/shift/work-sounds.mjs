// The sounds of the work that the park's own cues do not have: a lift, tape, a label, a stamp, a land waking up. Made on the spot, played once.
export class Feel {
  constructor() {
    this.muted = false
    this.ctx = null
  }
  unlock() {
    try {
      this.ctx ??= new (window.AudioContext || window.webkitAudioContext)()
      this.ctx.resume?.()
    } catch {
      this.ctx = null
    }
  }
  get now() {
    return this.muted || !this.ctx || this.ctx.state !== 'running' ? null : this.ctx.currentTime + 0.01
  }
  env(g, a, h, d, out) {
    const c = this.ctx,
      n = c.createGain(),
      t = this.now
    n.gain.setValueAtTime(0, t)
    n.gain.linearRampToValueAtTime(g, t + a)
    n.gain.setValueAtTime(g, t + a + h)
    n.gain.exponentialRampToValueAtTime(0.0004, t + a + h + d)
    n.connect(out || c.destination)
    return n
  }
  tone(f, g, a, h, d, {to, type = 'sine', late = 0} = {}) {
    const t = this.now
    if (t == null) return
    const o = this.ctx.createOscillator(),
      n = this.ctx.createGain(),
      s = t + late
    o.type = type
    o.frequency.setValueAtTime(f, s)
    if (to) o.frequency.exponentialRampToValueAtTime(to, s + a + h + d)
    n.gain.setValueAtTime(0, s)
    n.gain.linearRampToValueAtTime(g, s + a)
    n.gain.setValueAtTime(g, s + a + h)
    n.gain.exponentialRampToValueAtTime(0.0004, s + a + h + d)
    o.connect(n)
    n.connect(this.ctx.destination)
    o.start(s)
    o.stop(s + a + h + d + 0.05)
    return o
  }
  noise(f, g, a, h, d, {q = 1, to, type = 'bandpass', late = 0} = {}) {
    const t = this.now
    if (t == null) return
    const c = this.ctx,
      s = t + late
    if (!this.buf) {
      this.buf = c.createBuffer(1, c.sampleRate, c.sampleRate)
      const D = this.buf.getChannelData(0)
      for (let i = 0; i < D.length; i++) D[i] = Math.random() * 2 - 1
    }
    const b = c.createBufferSource(),
      k = c.createBiquadFilter(),
      n = c.createGain()
    b.buffer = this.buf
    b.loop = true
    k.type = type
    k.frequency.setValueAtTime(f, s)
    if (to) k.frequency.exponentialRampToValueAtTime(to, s + a + h + d)
    k.Q.value = q
    n.gain.setValueAtTime(0, s)
    n.gain.linearRampToValueAtTime(g, s + a)
    n.gain.setValueAtTime(g, s + a + h)
    n.gain.exponentialRampToValueAtTime(0.0004, s + a + h + d)
    b.connect(k)
    k.connect(n)
    n.connect(c.destination)
    b.start(s)
    b.stop(s + a + h + d + 0.05)
  }
  lift(seconds) {
    this.noise(500, 0.05, 0.05, 0.12, 0.18, {to: 240})
    this.noise(180, 0.05, 0.03, 0, 0.12, {late: 0.34, type: 'lowpass'})
    this.tone(74, 0.05, 0.35, Math.max(0.1, seconds - 1.1), 0.4, {to: 82, type: 'triangle', late: 0.35})
    this.tone(148, 0.014, 0.35, Math.max(0.1, seconds - 1.1), 0.4, {to: 164, late: 0.35})
  }
  arrive() {
    this.tone(880, 0.05, 0.005, 0.02, 0.5)
    this.tone(1108, 0.04, 0.005, 0.02, 0.6, {late: 0.12})
    this.noise(260, 0.045, 0.05, 0.12, 0.18, {to: 520, late: 0.05})
  }
  tape() {
    this.noise(2600, 0.07, 0.02, 0.3, 0.08, {q: 0.8, to: 4200})
  }
  label() {
    this.noise(900, 0.09, 0.004, 0.01, 0.07, {type: 'lowpass'})
  }
  tap() {
    this.noise(1500, 0.05, 0.004, 0.02, 0.08, {to: 900})
    this.tone(520, 0.03, 0.004, 0.01, 0.09, {to: 640})
  }
  stamp() {
    this.tone(130, 0.16, 0.004, 0.02, 0.14, {to: 62})
    this.noise(700, 0.08, 0.003, 0.01, 0.06, {type: 'lowpass'})
  }
  wake() {
    this.tone(196, 0.05, 0.5, 0.2, 1.2, {to: 392, type: 'triangle'})
    this.tone(294, 0.035, 0.7, 0.2, 1.2, {to: 588, late: 0.15})
    this.noise(400, 0.02, 0.6, 0.2, 0.8, {to: 2400})
  }
  down() {
    this.tone(330, 0.045, 0.05, 0.1, 1.1, {to: 110, type: 'triangle'})
  }
}
