// The building blocks. Each one works on any BaseAudioContext, so a sound can be rendered offline and measured
// exactly as it plays. Every envelope starts and ends at zero: that is what keeps clicks out.
import {seededRandom} from '../../core/random.mjs'

const noises = new WeakMap()

/** Two seconds of the same white noise for each context. */
export function noiseBuffer(ac) {
  let b = noises.get(ac)
  if (!b) {
    b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
    const d = b.getChannelData(0),
      r = seededRandom(11)
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1
    noises.set(ac, b)
  }
  return b
}

export function gain(ac, out, value = 1) {
  const g = ac.createGain()
  g.gain.value = value
  g.connect(out)
  return g
}
export function filter(ac, out, type, f, q = 0.7) {
  const n = ac.createBiquadFilter()
  n.type = type
  n.frequency.value = f
  n.Q.value = q
  n.connect(out)
  return n
}
export function panner(ac, out, pan = 0) {
  const p = ac.createStereoPanner()
  p.pan.value = Math.max(-1, Math.min(1, pan))
  p.connect(out)
  return p
}

/** A gain that rises to `peak` in `a`, holds, and dies away over `d`. Returns [node, end time]. */
export function envelope(ac, out, t, {peak = 0.2, a = 0.004, hold = 0, d = 0.3}) {
  const g = ac.createGain(),
    top = t + Math.max(0.002, a),
    fall = top + hold,
    end = fall + d
  g.gain.value = 0
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(peak, top)
  g.gain.setValueAtTime(peak, fall)
  g.gain.exponentialRampToValueAtTime(Math.max(1e-5, peak * 0.004), end)
  g.gain.linearRampToValueAtTime(0, end + 0.008)
  g.connect(out)
  return [g, end + 0.01]
}

export function wobble(ac, param, t, end, rate, depth) {
  const l = ac.createOscillator(),
    d = ac.createGain()
  l.frequency.value = rate
  d.gain.value = depth
  l.connect(d)
  d.connect(param)
  l.start(t)
  l.stop(end)
}

/** One oscillator. `to` glides there over `glide` seconds (the whole note by default); `vib` is [Hz, depth as a share of f]. */
export function tone(ac, out, t, {f, to, glide, type = 'sine', vib, ...shape}) {
  const [g, end] = envelope(ac, out, t, shape),
    o = ac.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(f, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + (glide ?? end - t))
  if (vib) wobble(ac, o.frequency, t, end, vib[0], vib[1] * f)
  o.connect(g)
  o.start(t)
  o.stop(end)
  return end
}

/** Filtered noise. */
export function hiss(ac, out, t, {f, to, q = 1, type = 'bandpass', ...shape}) {
  const [g, end] = envelope(ac, out, t, shape),
    s = ac.createBufferSource(),
    k = filter(ac, g, type, f, q)
  s.buffer = noiseBuffer(ac)
  s.loop = true
  k.frequency.setValueAtTime(f, t)
  if (to) k.frequency.exponentialRampToValueAtTime(to, end)
  s.connect(k)
  s.start(t, (t * 0.731) % 1.7)
  s.stop(end)
  return end
}

// The material of the game: water glass. A sine that bubbles up into its pitch, a near twin that shimmers,
// and three uneven partials that die quickly. [ratio, level, length]
const GLASS = [[1, 1, 1], [1.0045, 0.3, 0.85], [2.01, 0.2, 0.55], [2.76, 0.12, 0.3], [5.18, 0.05, 0.14]]
export function glass(ac, out, t, f, {peak = 0.2, d = 0.4, a = 0.004, bubble = 0.07} = {}) {
  let end = t
  for (const [ratio, level, length] of GLASS) {
    if (f * ratio > 11000) continue
    end = Math.max(end, tone(ac, out, t, {f: f * ratio * (1 - bubble), to: f * ratio, glide: 0.028, peak: peak * level, a, d: d * length}))
  }
  return end
}

/** A drop of water: a very short sine that runs up (or, with `up` under 1, down). */
export const drop = (ac, out, t, f, {peak = 0.2, d = 0.09, up = 1.7} = {}) =>
  tone(ac, out, t, {f, to: f * up, glide: d * 0.7, peak, a: 0.004, d})
