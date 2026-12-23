// What you hear of moving, read from me.ride every frame. Steady things (the roll, the hum, the scrape, a hover) are
// sounds that always run and only change level and pitch, smoothly; knocks (wheels, rattle, steps, squeak) are
// small grains set down a tenth of a second ahead.
import {seededRandom} from '../../core/random.mjs'
import {note} from './scale.mjs'
import {drop, filter, gain, glass, hiss, noiseBuffer, tone} from './synth.mjs'
import {WORLD} from './world-voice.mjs'

const AHEAD = 0.12, // seconds of grains set down in advance
  SMOOTH = 0.07,
  AXLE = 0.95, // meters between the knocks of one wheel over the floor's joints
  STRIDE = 0.74
// the hum's note at each charge tier: D F# A D, two octaves down
const HUM = [-10, -8, -7, -5]

export function createRide(ac, out) {
  const dice = seededRandom(31),
    bus = gain(ac, out, 1),
    sources = [],
    aimed = new Map()
  const run = (node, to) => {
    node.connect(to)
    node.start()
    sources.push(node)
    return node
  }
  const noise = to => {
    const s = ac.createBufferSource()
    s.buffer = noiseBuffer(ac)
    s.loop = true
    return run(s, to)
  }
  const osc = (type, f, to) => {
    const o = ac.createOscillator()
    o.type = type
    o.frequency.value = f
    return run(o, to)
  }
  // a layer: a level at zero, and whatever feeds it
  const layer = () => gain(ac, bus, 0)
  const roll = layer(),
    rollTone = filter(ac, roll, 'lowpass', 300, 0.8)
  noise(rollTone)
  const wind = layer()
  noise(filter(ac, wind, 'bandpass', 1500, 0.5))
  const scrape = layer(),
    scrapeTone = filter(ac, scrape, 'bandpass', 2300, 7)
  noise(scrapeTone)
  noise(filter(ac, gain(ac, scrape, 0.7), 'bandpass', 900, 4))
  const hum = layer(),
    humTone = filter(ac, hum, 'lowpass', 500, 4),
    humShake = gain(ac, humTone, 0.8),
    humA = osc('sawtooth', note(HUM[0]), humShake),
    humB = osc('sawtooth', note(HUM[0]) * 1.006, humShake),
    humC = osc('sine', note(HUM[0] + 5), gain(ac, hum, 0.5)),
    shake = osc('sine', 3, gain(ac, humShake.gain, 0.2))
  const hover = layer(),
    hoverTone = filter(ac, hover, 'lowpass', 900, 1.5),
    hoverA = osc('triangle', 130, hoverTone),
    // quieter than its twin, so the two beat gently and never cancel
    hoverB = osc('triangle', 131.5, gain(ac, hoverTone, 0.4)),
    hoverAir = filter(ac, gain(ac, hover, 0.5), 'bandpass', 2200, 1.2)
  noise(hoverAir)
  // the Radbug putters: a low saw chopped by its own slow square
  const motor = layer(),
    motorTone = filter(ac, motor, 'lowpass', 420, 2),
    chop = gain(ac, motorTone, 0.6),
    motorA = osc('sawtooth', 55, chop),
    chopRate = osc('square', 11, gain(ac, chop.gain, 0.4))

  // only a real change is sent on, so the timelines stay short and nothing zips
  const set = (param, value, at, smooth = SMOOTH) => {
    if (Math.abs((aimed.get(param) ?? 1e9) - value) <= Math.max(5e-4, Math.abs(value) * 0.008)) return
    aimed.set(param, value)
    param.setTargetAtTime(value, at, smooth)
  }
  const next = {}
  let side = 1,
    landed = 0

  // a grain train: fn(t) every `gap` seconds while `on`, set down ahead of time
  function train(key, on, gap, now, fn) {
    if (!on) return void (next[key] = 0)
    if (!next[key] || next[key] < now - 0.05) next[key] = now + Math.min(gap, 0.05)
    // when the pace picks up, a knock planned far ahead comes sooner
    next[key] = Math.min(next[key], now + gap)
    while (next[key] < now + AHEAD) {
      fn(next[key])
      next[key] += gap * (0.92 + dice() * 0.16)
    }
  }

  function update(s, now = ac.currentTime) {
    const v = s.vehicle || 'foot',
      riding = v !== 'foot' && (s.on ?? true),
      speed = Math.max(0, s.speed || 0),
      part = Math.min(1.3, speed / (s.top || 9)),
      wheels = v === 'cart' && speed > 0.25 && !s.air,
      floating = v === 'scooter' || v === 'board',
      bug = v === 'radbug' && riding,
      drift = Math.abs(s.drift || 0),
      charge = s.charge || 0,
      tier = Math.max(0, Math.min(3, Math.round(s.tier || 0))),
      boost = s.boost || 0,
      load = s.load || 0,
      bumpy = s.bumpy || 0

    set(roll.gain, wheels || (bug && !s.air) ? 0.05 + 0.2 * part + 0.06 * bumpy : 0, now)
    set(rollTone.frequency, 160 + 900 * part + 500 * bumpy + 120 * load, now)
    set(wind.gain, riding ? 0.09 * Math.max(0, part - 0.35) ** 1.5 + 0.11 * boost : 0, now, 0.12)

    // the drift: tires complaining, higher the harder you lean
    set(scrape.gain, riding && drift > 0.08 && speed > 2 && !floating ? 0.3 * drift * Math.min(1, part * 1.5) : 0, now, 0.05)
    set(scrapeTone.frequency, 1800 + 1100 * drift + 250 * Math.sin(now * 23), now, 0.03)

    // the hum: a note per tier, creeping up as it charges, shaking faster
    const humming = riding && (s.onLine || (drift > 0.1 && charge > 0.02)),
      f = note(HUM[tier]) * 2 ** (charge / 12)
    set(hum.gain, humming ? 0.055 + 0.085 * charge + (s.onLine ? 0.02 : 0) : 0, now, humming ? 0.09 : 0.05)
    set(humA.frequency, f, now)
    set(humB.frequency, f * 1.006, now)
    set(humC.frequency, f * 2 ** (19 / 12), now)
    set(humTone.frequency, 320 + 2100 * charge + 350 * tier, now)
    set(shake.frequency, 3 + 11 * charge, now)

    // hovering: the scooter sings, the board is mostly air and leans
    const scooter = v === 'scooter',
      h = (scooter ? 146.8 : 220) * (1 + 0.55 * part) * (1 + 0.1 * (s.lean || 0))
    set(hover.gain, floating && riding ? (scooter ? 0.075 : 0.055) + 0.06 * part : 0, now, 0.15)
    set(hoverA.frequency, h, now)
    set(hoverB.frequency, h * 1.012 + 1.5, now)
    set(hoverAir.frequency, (scooter ? 1500 : 2600) + 1600 * part, now)
    set(hoverTone.frequency, 600 + 1400 * part, now)

    set(motor.gain, bug ? 0.1 + 0.08 * part + 0.04 * (s.throttle || 0) : 0, now, 0.1)
    set(motorA.frequency, 48 + 62 * part + 6 * (s.throttle || 0), now)
    set(chopRate.frequency, 9 + 22 * part, now)

    // the cart's wheels: ta-tak over the joints, deeper with more on board
    train('wheel', wheels, AXLE / Math.max(0.3, speed), now, t => {
      const f0 = 1500 - 650 * load + 500 * bumpy,
        loud = 0.04 + 0.07 * Math.min(1, part) + 0.05 * bumpy
      for (const [late, k] of [[0, 1], [Math.min(0.09, 0.22 / speed), 0.6]]) {
        hiss(ac, bus, t + late, {f: f0 * (0.9 + dice() * 0.2), q: 2.5, peak: loud * k * 1.6, a: 0.002, d: 0.028})
        tone(ac, bus, t + late, {f: 130 - 40 * load, to: 80, peak: loud * k * (0.5 + load), a: 0.002, d: 0.045})
      }
    })
    // the rattle: more cargo and a rougher floor, more noise from the basket
    const shaking = wheels ? (0.25 + load) * (0.35 + 2 * bumpy) * part : 0
    train('rattle', shaking > 0.12, 0.2 / (0.4 + shaking), now, t => {
      const f0 = 700 + dice() * 1500
      hiss(ac, bus, t + dice() * 0.04, {f: f0, q: 9, peak: 0.1 * Math.min(1.2, shaking), a: 0.002, d: 0.045})
      if (dice() < 0.25 + load * 0.4) tone(ac, bus, t, {f: f0 * 1.9, peak: 0.012 * Math.min(1, shaking), a: 0.002, d: 0.09})
    })
    // a bent wheel: once a turn, a small complaint
    const bent = s.wheel || 0
    train('squeak', wheels && bent > 0.05, 0.95 / Math.max(0.5, speed), now, t =>
      tone(ac, bus, t, {f: 1900, to: 2450 + 200 * dice(), type: 'triangle', peak: 0.025 + 0.06 * bent, a: 0.02, d: 0.09, vib: [34, 0.03]}),
    )
    // a heavy load sloshes a little in a hard turn
    train('slosh', wheels && load > 0.5 && drift > 0.35, 0.42, now, t =>
      drop(ac, bus, t, 210 + 90 * dice(), {peak: 0.05 * load, d: 0.11, up: 1.9}),
    )
    // on foot, and walking the cart: steps
    train('step', !riding && speed > 0.5, STRIDE / Math.max(0.6, speed), now, t => {
      side = -side
      WORLD.step(ac, bus, t, {soft: 3 * Math.min(1.25, 0.55 + speed / 9), side})
    })
    // coming down again
    const land = s.land || 0
    if (land > 1 && landed <= 1) {
      const hard = Math.min(1, land / 7)
      tone(ac, bus, now, {f: 150, to: 55, peak: 0.12 + 0.25 * hard, a: 0.003, d: 0.18})
      hiss(ac, bus, now, {f: 800, type: 'lowpass', peak: 0.08 + 0.15 * hard, a: 0.002, d: 0.1})
      if (v === 'radbug')
        tone(ac, bus, now + 0.03, {f: 190, to: 330, type: 'triangle', peak: 0.1 + 0.08 * hard, a: 0.006, d: 0.4, vib: [19, 0.22]})
      else if (floating) glass(ac, bus, now, note(0), {peak: 0.06, d: 0.3, bubble: 0.3})
    }
    landed = land
  }
  return {
    update,
    /** Fades everything that runs, and ends it. */
    stop(now = ac.currentTime) {
      bus.gain.setTargetAtTime(0, now, 0.05)
      for (const s of sources) s.stop(now + 0.4)
    },
  }
}
