// A button for every sound, so they can be judged by ear in a minute:  npm run dev, then /lab/sound
import {theSound} from './device.mjs'
import {DEVICE} from './device-voice.mjs'
import {SCENES} from './lab-scenes.mjs'
import {MOODS} from './score.mjs'
import {TROUBLE} from './trouble-voice.mjs'
import {WORLD} from './world-voice.mjs'

const sound = theSound()
let riding = null,
  rideFrom = 0,
  held = null,
  heldFrom = 0,
  tension = 0,
  lift = false,
  mood = null

document.body.style.cssText =
  'margin:0;padding:20px;overflow:auto;background:linear-gradient(#e9fbff,#cfeee4);font:15px system-ui,sans-serif;color:#123'
function row(title, buttons) {
  const h = document.createElement('h3'),
    box = document.createElement('div')
  h.textContent = title
  h.style.margin = '14px 0 6px'
  box.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px'
  for (const [label, act] of buttons) {
    const b = document.createElement('button')
    b.textContent = label
    b.style.cssText = 'padding:9px 14px;border-radius:14px;border:1px solid #7bb;background:#fff;cursor:pointer;font:inherit'
    b.onclick = () => {
      sound.unlock()
      setTimeout(act, 30)
    }
    box.append(b)
  }
  document.body.append(h, box)
}
const cue = (name, options) => [name, () => sound.play(name, options)]

row(
  'Music (changes on the bar)',
  [...Object.keys(MOODS), 'stop'].map(m => [m, () => (mood = m === 'stop' ? null : m)]),
)
row('Music, how tense', [
  ['calm', () => (tension = 0)],
  ['two close', () => (tension = 2 / 3)],
  ['three close', () => (tension = 1)],
  ['last ten seconds', () => (lift = !lift)],
])
row(
  'The cuff',
  Object.keys(DEVICE).map(n => cue(n)),
)
row(
  'Tick across a list',
  [0, 0.25, 0.5, 0.75, 1].map(at => [`tick ${at}`, () => sound.play('tick', {at})]),
)
row(
  'Answer from far away',
  [8, 30, 70].map(distance => [`${distance} m`, () => (sound.play('ping'), sound.play('pong', {distance, delay: distance / 50}))]),
)
row(
  'The park',
  Object.keys(WORLD).map(n => cue(n)),
)
row(
  'Trouble',
  Object.keys(TROUBLE).map(n => cue(n)),
)
row('Voices', [
  ['crew, happy', () => sound.play('speak', {who: 'mimi', text: 'I can take that one out, if you like!', mood: 'happy'})],
  ['manager, cross', () => sound.play('speak', {who: 'boss', text: 'Where is order twelve? They are waiting.', mood: 'cross'})],
  ['guest, asking', () => sound.play('speak', {who: 'juno', text: 'Did you see the doughnut?'})],
  ['loudspeaker', () => sound.play('speak', {who: 'pa', text: 'Attention. A car has arrived in bay two.', speaker: true})],
])
row(
  'Ride (4 seconds each)',
  Object.entries(SCENES).map(([name, state]) => [name, () => ((riding = state), (rideFrom = performance.now()))]),
)
row('Placed in the park', [
  ['siren drives past', () => (held?.stop(), (held = sound.hold('siren', {x: -30, z: 6})), (heldFrom = performance.now()))],
  ['crowd ahead', () => (held?.stop(), (held = sound.hold('crowd', {x: 0, z: 8})), (heldFrom = performance.now()))],
  ['stop', () => (held?.stop(), (held = null))],
])

sound.listen({x: 0, z: 0, yaw: 0})
;(function frame(now = 0) {
  if (riding) {
    const t = (now - rideFrom) / 1000
    sound.ride(t < 4 ? riding(t) : {vehicle: 'foot', speed: 0})
    if (t > 4.5) riding = null
  }
  if (held) {
    const t = (now - heldFrom) / 1000
    if (t < 8) held.set({x: -30 + t * 8})
  }
  sound.scene(mood, {tension, lift})
  sound.tick()
  requestAnimationFrame(frame)
})()
