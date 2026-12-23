// The one way in: theSound().play(name, options). It makes its graph the first time there is a running context,
// and is silent, not broken, before that, when muted and when the page is hidden.
import {createHaptics} from './haptics.mjs'
import {createMixer} from './mixer.mjs'
import {createMusic} from './music.mjs'
import {createRide} from './ride.mjs'
import {filter, gain, panner} from './synth.mjs'
import {busOf, RECIPES} from './recipes.mjs'
import {MOVING} from './voices.mjs'

const REACH = 45, // meters at which a thing in the park falls silent
  SAME = 0.045, // seconds in which the same name is played once
  STALL = 250, // milliseconds without a frame after which the game counts as paused
  STILL = {vehicle: 'foot', on: false, speed: 0}
// these push the music back while they are heard
const DUCKS = new Set(['nearby', 'arrived', 'flash', 'runningOut', 'writeUp', 'speak', 'horn'])

/** Where a sound at (x, z) sits for somebody at `ear` looking along its yaw: how loud, which side, how dull. */
export function place(ear, {x, z, l}) {
  if (!ear || x == null) return {gain: 1, pan: 0, cut: 20000}
  const dx = x - ear.x,
    dz = z - ear.z,
    d = Math.hypot(dx, dz),
    other = l != null && ear.l != null && String(l) !== String(ear.l),
    near = Math.max(0, 1 - d / REACH) ** 1.7
  return {
    gain: near * (other ? 0.3 : 1),
    pan: Math.sin(Math.atan2(dx, dz) - ear.yaw) * Math.min(1, d / 4) * 0.85,
    cut: other ? 700 : Math.max(900, 14000 - d * 420),
  }
}

export function createSound({haptics = createHaptics()} = {}) {
  let ac = null,
    mix = null,
    music = null,
    ride = null,
    own = false,
    ear = null,
    forced, // a mood somebody asked for over the day's own
    auto = null,
    how = {},
    settings = {},
    ticked = 0, // when the game last drew a frame
    watch = 0
  const last = new Map(),
    holds = new Set()

  function attach(context) {
    ac = context
    mix = createMixer(ac)
    mix.set(settings, true)
    music = createMusic(ac, mix.bus.music)
    ride = null
    last.clear()
    if (globalThis.document && !watch) {
      // a paused or hidden game draws no frames: the wheels must not go on turning, and the band plays on
      watch = setInterval(() => {
        if (performance.now() - ticked < STALL) return
        ride?.update(STILL)
        for (const h of holds) h.hush()
        band()
      }, 120)
      document.addEventListener('visibilitychange', () => mix.set({...settings, muted: settings.muted || document.hidden}))
    }
  }
  function band() {
    if (!audible()) return
    music.mood(forced === undefined ? auto : forced, how)
    music.tick()
  }
  const audible = () => mix && ac.state === 'running' && !mix.settings.muted && !globalThis.document?.hidden

  /** Call from a click or a key at least once. `context` shares one that is already unlocked. */
  function unlock(context) {
    try {
      if (context && context !== ac) {
        own = false
        attach(context)
      }
      if (!ac) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext
        if (!AC) return false
        own = true
        attach(new AC())
      }
      if (ac.state !== 'running' && !globalThis.document?.hidden) ac.resume?.()?.catch?.(() => {})
      return true
    } catch {
      return false
    }
  }

  // a chain for something at a place: dull with distance, to its side
  function chain(to, at, level = at.gain) {
    const side = panner(ac, to, at.pan),
      far = filter(ac, side, 'lowpass', Math.min(at.cut, ac.sampleRate * 0.45))
    return {level: gain(ac, far, level), far, side}
  }

  /** Returns how many seconds it lasts, 0 when it was not heard. */
  function play(name, options = {}) {
    if (name === 'hush') {
      const seconds = options.seconds ?? 0.6
      if (audible()) mix.hush(seconds)
      return seconds
    }
    const recipe = RECIPES[name]
    if (!recipe) return 0
    haptics.fire(name)
    if (!audible()) return 0
    const t = ac.currentTime + 0.012 + (options.delay || 0),
      key = name + (options.who || '')
    if (Math.abs(t - (last.get(key) ?? -1)) < SAME) return 0
    last.set(key, t)
    let out = mix.bus[busOf(name)]
    if (options.x != null) {
      const at = place(ear, options)
      if (at.gain < 0.004) return 0
      out = chain(out, at).level
    }
    const length = recipe(ac, out, t, options) - t
    if (DUCKS.has(name)) mix.duck(length, t)
    return length
  }

  /** A sound that goes on and can move: 'siren' or 'crowd'. Returns {set({x,z,l}), stop()}. */
  function hold(name, options = {}) {
    const turn = MOVING[name]
    if (!turn) return null
    const h = {
      at: {...options},
      next: 0,
      chain: null,
      set(at) {
        Object.assign(h.at, at)
      },
      stop() {
        holds.delete(h)
        h.chain?.level.gain.setTargetAtTime(0, ac.currentTime, 0.08)
      },
      hush() {
        h.chain?.level.gain.setTargetAtTime(0, ac.currentTime, 0.1)
      },
      turn(time) {
        h.chain ??= chain(mix.bus.fx, place(ear, h.at), 0)
        const p = place(ear, h.at),
          {level, far, side} = h.chain
        level.gain.setTargetAtTime(p.gain, time, 0.1)
        far.frequency.setTargetAtTime(Math.min(p.cut, ac.sampleRate * 0.45), time, 0.1)
        side.pan.setTargetAtTime(p.pan, time, 0.1)
        while (h.next < time + 0.2) {
          h.next = Math.max(h.next, time + 0.02)
          h.next += turn(ac, level, h.next)
        }
      },
    }
    holds.add(h)
    return h
  }

  return {
    attach,
    unlock,
    play,
    hold,
    /** A mood over whatever the day plays ('menu', 'office', null for silence); undefined hands it back. */
    mood(name) {
      forced = name
    },
    /** What the day says should be playing: a mood, and {tension, lift}. */
    scene(name, options = {}) {
      auto = name
      how = options
    },
    /** Where the player stands: {x, z, yaw, l}. */
    listen(where) {
      ear = where
    },
    settings(next) {
      settings = next
      haptics.on = next.vibration !== false
      mix?.set(next)
    },
    /** fn(strength, ms) shakes the game's own pad. */
    rumble: fn => haptics.pad(fn),
    ride(state) {
      if (!audible()) return
      ride ??= createRide(ac, mix.bus.ride)
      ride.update(state)
      const riding = state.vehicle !== 'foot' && state.on !== false
      haptics.hum(riding ? Math.abs(state.drift || 0) * 0.3 + (state.boost || 0) * 0.45 : 0)
    },
    /** Every frame: the band and the moving sounds write a little ahead. */
    tick() {
      ticked = performance.now()
      if (!mix) return
      // a page out of sight makes no sound at all; only a context of our own may be put to sleep
      if (own && globalThis.document?.hidden && ac.state === 'running') ac.suspend()
      else if (own && !globalThis.document?.hidden && ac.state === 'suspended') ac.resume()
      if (!audible()) return
      band()
      for (const h of holds) h.turn(ac.currentTime)
    },
    /** The day is over or left: the riding stops, the moving sounds stop, the band ends its bar. */
    quiet() {
      for (const h of [...holds]) h.stop()
      ride?.stop()
      ride = null
      auto = null
      forced = undefined
      music?.mood(null)
      music?.tick()
    },
    get context() {
      return ac
    },
    get playing() {
      return music?.playing ?? null
    },
  }
}

let one = null
/** The game's sound, made when first asked for; also for the screens outside a day. */
export const theSound = () => (one ??= createSound())
