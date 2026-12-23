// The park's sound (guide §13): a bed for every land, sounds that come from a place, and the job game's cues.
// Nothing is recorded. Each sound is built from oscillators, noise and envelopes, rendered once into a buffer in an
// offline context, and then only played back, so the live graph stays small.
// The hour changes it: brighter and a little quicker in the morning, lower and slower in the last hour, and in the
// last half hour every land plays the same tune on its own instrument.
//
// wire(button, slider)  the Sound button; nothing is made or heard until it is pressed
// setup({P, spring, count})  the plan, where the spring stands, and count(level,x,z,r) for people walking nearby
// sound({camera:{x,y,z,yaw}, level, cut, focus, night, hour})  call a few times a second, park metres
// cue(name)  the job game's sounds     source(id,x,y,z)  move a sound that travels ('train')
// To change what a land sounds like, see ambient-beds.mjs; a short sound, short-sounds.mjs; where each is heard, sound-map.mjs.
import {clamp} from '../core/math.mjs'
import {CUES, SHOTS} from './short-sounds.mjs'
import {shotBuffer} from './sound-buffers.mjs'
import {engine} from './sound-engine.mjs'

// ---- the visitor's side: one button, one slider, remembered ----
const KEY = 'wonder-wheel-sound'
let ac = null,
  eng = null,
  vol = 0.7,
  on = false,
  travel = {},
  button = null,
  slider = null
const recall = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && typeof s.vol === 'number') vol = clamp(s.vol)
  } catch {}
}
const remember = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({vol, muted: !on}))
  } catch {}
}
const loudnessOf = v => v * v * 1.6

function volume(v) {
  vol = clamp(v)
  if (eng) eng.master.gain.setTargetAtTime(on ? loudnessOf(vol) : 0, ac.currentTime, 0.05)
  remember()
}

function toggle(want = !on) {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext
  if (!AC) return false
  on = !!want
  if (on) {
    if (!ac) {
      ac = new AC()
      const limit = ac.createDynamicsCompressor()
      limit.threshold.value = -9
      limit.ratio.value = 8
      limit.connect(ac.destination)
      eng = engine(ac, limit)
      eng.master.gain.value = 0
      for (const [id, p] of Object.entries(travel)) eng.source(id, ...p)
      for (const c of CUES) shotBuffer(c)
    }
    ac.resume()
    eng.master.gain.setTargetAtTime(loudnessOf(vol), ac.currentTime, 0.12)
  } else if (ac) {
    eng.master.gain.setTargetAtTime(0, ac.currentTime, 0.05)
    setTimeout(() => {
      if (!on) ac.suspend()
    }, 450)
  }
  remember()
  button?.classList.toggle('active', on)
  button?.setAttribute('aria-pressed', String(on))
  if (slider) slider.hidden = !on
  return on
}

export function wire(btn, range) {
  button = btn
  slider = range
  recall()
  btn?.addEventListener('click', () => toggle())
  if (range) {
    range.value = vol
    range.hidden = true
    range.addEventListener('input', () => volume(+range.value))
  }
}

export function sound(state) {
  if (on && eng) eng.update(state)
}

export function cue(name, loud = 0.9) {
  const ok = !!(on && eng && CUES.includes(name))
  if (ok) eng.shot(name, loud)
  return ok
} // false when the park is silent

export function source(id, x, y, z) {
  travel[id] = [x, y, z]
  eng?.source(id, x, y, z)
}

export function cueAt(name, x, y, z, reach = 24, loud = 0.6) {
  if (on && eng && SHOTS[name]) eng.at(name, [x, y, z], reach, loud)
} // a cue that comes from a place
