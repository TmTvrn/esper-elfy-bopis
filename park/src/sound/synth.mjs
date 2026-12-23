// How a sound is made: oscillators, noise and envelopes, rendered once into a buffer in an offline context.
import {seededRandom} from '../core/random.mjs'

const RATE = 24000,
  TAU = Math.PI * 2

// ---- the few tools every recipe is made with ----
function tools(o, seed) {
  const rnd = seededRandom(seed),
    r = (a, b) => a + (b - a) * rnd(),
    pick = l => l[(rnd() * l.length) | 0]
  let buf
  const white = () => {
    if (!buf) {
      buf = o.createBuffer(1, RATE * 3, RATE)
      const d = buf.getChannelData(0),
        g = seededRandom(seed + 11)
      for (let i = 0; i < d.length; i++) d[i] = g() * 2 - 1
    }
    return buf
  }
  const out = (node, pan) => {
    if (pan && o.destination.channelCount > 1) {
      const p = o.createStereoPanner()
      p.pan.value = pan
      node.connect(p)
      p.connect(o.destination)
    } else node.connect(o.destination)
  }
  // attack, hold, then an exponential fall that ends in true silence, so nothing clicks
  function env(t, a, hold, d, g) {
    const n = o.createGain(),
      p = n.gain
    p.setValueAtTime(0, 0)
    p.setValueAtTime(0, t)
    p.linearRampToValueAtTime(g, t + a)
    p.setValueAtTime(g, t + a + hold)
    p.exponentialRampToValueAtTime(g * 0.001, t + a + hold + d)
    p.linearRampToValueAtTime(0, t + a + hold + d + 0.008)
    return n
  }
  const filter = (type, f, q = 1) => {
    const n = o.createBiquadFilter()
    n.type = type
    n.frequency.value = f
    n.Q.value = q
    return n
  }
  function tone({t = 0, f, f2, type = 'sine', a = 0.008, hold = 0, d = 0.3, g = 0.2, pan = 0, lp, vib}) {
    const s = o.createOscillator()
    s.type = type
    s.frequency.setValueAtTime(f, t)
    if (f2) s.frequency.exponentialRampToValueAtTime(f2, t + a + hold + d)
    if (vib) {
      const l = o.createOscillator(),
        k = o.createGain()
      l.frequency.value = vib[0]
      k.gain.value = vib[1]
      l.connect(k)
      k.connect(s.frequency)
      l.start(t)
      l.stop(t + a + hold + d + 0.05)
    }
    const e = env(t, a, hold, d, g)
    let n = s
    if (lp) {
      const l = filter('lowpass', lp, 0.7)
      s.connect(l)
      n = l
    }
    n.connect(e)
    out(e, pan)
    s.start(t)
    s.stop(t + a + hold + d + 0.05)
  }
  function noise({t = 0, type = 'bandpass', f = 1000, f2, q = 1, a = 0.008, hold = 0, d = 0.2, g = 0.2, pan = 0}) {
    const s = o.createBufferSource()
    s.buffer = white()
    s.loop = true
    const fl = filter(type, f, q)
    if (f2) {
      fl.frequency.setValueAtTime(f, t)
      fl.frequency.exponentialRampToValueAtTime(f2, t + a + hold + d)
    }
    const e = env(t, a, hold, d, g)
    s.connect(fl)
    fl.connect(e)
    out(e, pan)
    s.start(t, rnd() * 2)
    s.stop(t + a + hold + d + 0.05)
  }
  // steady noise that swells and sinks; `wave` whole cycles fit the loop
  function bed(dur, {type = 'lowpass', f, q = 0.7, g = 0.1, swell = 0, wave = 1, phase = 0, pan = 0, brown = false}) {
    const s = o.createBufferSource()
    s.loop = true
    if (brown) {
      const b = o.createBuffer(1, RATE * 3, RATE),
        d = b.getChannelData(0),
        gen = seededRandom(seed + 29)
      let v = 0
      for (let i = 0; i < d.length; i++) {
        v = (v + 0.02 * (gen() * 2 - 1)) / 1.02
        d[i] = v * 3.5
      }
      s.buffer = b
    } else s.buffer = white()
    const fl = filter(type, f, q),
      n = o.createGain(),
      len = dur + 1,
      c = new Float32Array(256)
    for (let i = 0; i < 256; i++) {
      const x = (i / 255) * len
      c[i] = g * (1 + swell * Math.sin((TAU * wave * x) / dur + phase))
    }
    n.gain.setValueCurveAtTime(c, 0, len)
    s.connect(fl)
    fl.connect(n)
    out(n, pan)
    s.start(0, rnd() * 2)
    s.stop(len)
  }
  const hum = (dur, f, g, pan = 0) => {
    const s = o.createOscillator(),
      n = o.createGain()
    s.frequency.value = Math.max(1, Math.round(f * dur)) / dur
    n.gain.value = g
    s.connect(n)
    out(n, pan)
    s.start(0)
    s.stop(dur + 1)
  }
  // inharmonic partials make a bell or a clink that belongs to no tune
  const bell = (t, f, g, d, pan = 0, ratios = [1, 2.76, 5.4, 8.9]) =>
    ratios.forEach((k, i) => f * k < RATE * 0.45 && tone({t, f: f * k, g: g / (1 + i * 1.7), d: d / (1 + i * 0.8), a: 0.004, pan}))
  // one syllable of nobody's language: a buzz through two mouth-shaped filters
  function syllable(t, {pitch, g, pan = 0, dur = 0.13, breath = false}) {
    const vowel = pick([[730, 1150], [520, 1700], [330, 2100], [460, 900], [380, 1350], [640, 1450]]),
      e = env(t, 0.025, dur * 0.4, dur, g)
    for (const [i, f] of vowel.entries()) {
      const fl = filter('bandpass', f * r(0.92, 1.08), i ? 9 : 6),
        k = o.createGain()
      k.gain.value = i ? 0.55 : 1
      let s
      if (breath) {
        s = o.createBufferSource()
        s.buffer = white()
        s.loop = true
      } else {
        s = o.createOscillator()
        s.type = 'sawtooth'
        s.frequency.setValueAtTime(pitch, t)
        s.frequency.linearRampToValueAtTime(pitch * r(0.85, 1.2), t + dur * 1.6)
      }
      s.connect(fl)
      fl.connect(k)
      k.connect(e)
      s.start(t)
      s.stop(t + dur * 2 + 0.1)
    }
    out(e, pan)
  }
  const chatter = (dur, {voices, g, low = 110, high = 260, breath = false, gap = [0.25, 1.6]}) => {
    for (let v = 0; v < voices; v++) {
      const pitch = r(low, high),
        pan = r(-0.8, 0.8)
      let t = r(0, 1.5)
      while (t < dur - 0.2) {
        const n = 2 + ((rnd() * 6) | 0)
        for (let i = 0; i < n && t < dur - 0.2; i++) {
          syllable(t, {pitch: pitch * r(0.9, 1.15), g: g * r(0.5, 1), pan, dur: r(0.08, 0.17), breath})
          t += r(0.11, 0.21)
        }
        t += r(...gap)
      }
    }
  }
  const every = (dur, a, b, fn) => {
    for (let t = r(0, a); t < dur - 0.05; t += r(a, b)) fn(t)
  }
  return {o, rnd, r, pick, tone, noise, bed, hum, bell, syllable, chatter, every}
}

const Offline = () => globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext

export async function render(dur, recipe, seed, channels) {
  const o = new (Offline())(channels, Math.ceil(dur * RATE), RATE)
  recipe(tools(o, seed), dur)
  return o.startRendering()
}

// A loop: render past the end, then fold the tail back over the start (cross-faded for the steady layer).
export async function loop(dur, recipe, seed, steady) {
  const X = steady ? 0.8 : 4.5,
    raw = await render(dur + X, k => recipe(k, dur), seed, 2),
    n = Math.round(dur * RATE),
    out = new AudioBuffer({length: n, numberOfChannels: 2, sampleRate: RATE})
  for (let c = 0; c < 2; c++) {
    const s = raw.getChannelData(c),
      d = out.getChannelData(c)
    d.set(s.subarray(0, n))
    for (let i = 0; i < s.length - n; i++) {
      if (steady) {
        const u = i / (s.length - n)
        d[i] = s[n + i] * Math.cos((u * Math.PI) / 2) + d[i] * Math.sin((u * Math.PI) / 2)
      } else d[i] += s[n + i]
    }
  }
  return out
}
