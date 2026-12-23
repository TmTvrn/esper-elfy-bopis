// Every bus, the ducking and the limiter. Music sits under effects, the device's voice sits on top.
import {filter, gain} from './synth.mjs'

// bus gain at full settings, and which setting moves it
const BUSES = {
  ui: {level: 1.15, by: 'effects'},
  fx: {level: 1.1, by: 'effects'},
  ride: {level: 0.75, by: 'effects'},
  voice: {level: 1.35, by: 'voices'},
  music: {level: 0.48, by: 'music'},
}
export const DEFAULTS = {music: 0.6, effects: 0.8, voices: 0.8, muted: false, vibration: true}
// how far the music and the riding step back under something that must be heard
const DUCK = {music: 0.38, ride: 0.65}
const CEILING = 0.89, // about -1 dBFS
  MAKEUP = 0.66 // takes back the gain the compressor adds by itself

export function createMixer(ac, dest = ac.destination) {
  const master = gain(ac, dest, 1)
  // nothing passes the ceiling, whatever the limiter lets slip
  const clip = ac.createWaveShaper(),
    curve = new Float32Array(2049)
  for (let i = 0; i < curve.length; i++) {
    const x = i / 1024 - 1,
      a = Math.abs(x),
      knee = 0.7
    curve[i] = a <= knee ? x : Math.sign(x) * (knee + (CEILING - knee) * Math.tanh((a - knee) / (CEILING - knee)))
  }
  clip.curve = curve
  clip.connect(master)
  const trim = gain(ac, clip, MAKEUP),
    limit = ac.createDynamicsCompressor()
  limit.threshold.value = -7
  limit.knee.value = 4
  limit.ratio.value = 14
  limit.attack.value = 0.003
  limit.release.value = 0.22
  limit.connect(trim)
  const sum = filter(ac, limit, 'highpass', 30),
    bus = {},
    duck = {}
  for (const name of Object.keys(BUSES)) {
    duck[name] = gain(ac, sum, 1)
    bus[name] = gain(ac, duck[name], 0)
  }
  const settings = {...DEFAULTS},
    aimed = new Map()
  let until = 0
  function set(next = {}, snap = false) {
    for (const k of Object.keys(DEFAULTS)) settings[k] = next[k] ?? DEFAULTS[k]
    const put = (p, v) => {
      if (snap) p.value = v
      else if (Math.abs((aimed.get(p) ?? -1) - v) > 1e-3) p.setTargetAtTime(v, ac.currentTime, 0.05)
      aimed.set(p, v)
    }
    put(master.gain, settings.muted ? 0 : 1)
    for (const [name, {level, by}] of Object.entries(BUSES)) put(bus[name].gain, level * settings[by] ** 1.3)
  }
  set({}, true)
  return {
    bus,
    set,
    settings,
    /** Music and riding step back for `seconds`, then return gently. */
    duck(seconds = 1, at = ac.currentTime) {
      if (at + seconds < until) return
      until = at + seconds
      for (const [name, to] of Object.entries(DUCK)) {
        const p = duck[name].gain
        p.cancelScheduledValues(at)
        p.setTargetAtTime(to, at, 0.04)
        p.setTargetAtTime(1, at + seconds, 0.35)
      }
    },
  }
}
