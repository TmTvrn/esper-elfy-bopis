// How a day sounds: what happens becomes a sound, me.ride becomes wheels and hum, and the music follows the day.
import {setDayVoice} from '../shift-sounds.mjs'
import {cuesFor, musicFor, warnings} from './day-cues.mjs'
import {theSound} from './device.mjs'

const LOOK = 0.2 // seconds between looks at the day's picture, for the music and the promises

export function createSoundPart(kit) {
  const sound = theSound()
  let day = null,
    looked = 0,
    spree = null,
    over = false
  const hit = new Map(),
    warned = new Set(),
    ear = {x: 0, z: 0, yaw: 0, l: '0'}
  // what the old shift still says in words, when no event of the day says it
  const word = e => {
    if (e.tone === 'warn' || e.tone === 'bad') sound.play('deny')
  }
  const addressOf = key => kit.world?.addresses?.find(a => a.key === key)

  return {
    name: 'sound',
    play: (name, options) => sound.play(name, options),
    hold: (name, options) => sound.hold(name, options),
    mood: name => sound.mood(name),
    begin(d) {
      day = d
      spree = null
      over = false
      looked = LOOK
      warned.clear()
      hit.clear()
      // whatever a menu asked for, the day has its own music
      sound.mood(null)
      sound.rumble(kit.controls?.input?.rumble ? (strength, ms) => kit.controls.input.rumble(strength, ms) : null)
      setDayVoice(word)
    },
    event(e) {
      if (!e.kind) return
      if (e.kind === 'spree') spree = e.state === 'over' ? null : e
      if (e.kind === 'dayOver') over = true
      if (e.kind === 'clockIn' || e.kind === 'phase') over = false
      // a contact that goes on (leaning on a wall) is one bump, not sixty
      if (e.kind === 'hit') {
        const key = e.contact?.what + ':' + e.force
        if (e.t - (hit.get(key) ?? -9) < 0.4) return
        hit.set(key, e.t)
      }
      for (const [name, options] of cuesFor(e, {me: day.me, addressOf})) sound.play(name, options)
    },
    frame(d, eye, dt) {
      // the menu may have made a context already; else share the one the player's click unlocked for the old shift
      sound.unlock(sound.context ? undefined : kit.feel?.ctx)
      const s = kit.settings || {}
      sound.settings({...s, muted: !!(s.muted || kit.feel?.muted || kit.audio?.muted)})
      Object.assign(ear, {x: d.me.x, z: d.me.z, yaw: kit.head?.yaw ?? d.me.yaw, l: d.me.l})
      sound.listen(ear)
      if (d.me.ride) sound.ride(d.me.ride)
      looked += dt
      if (looked >= LOOK) {
        looked = 0
        const view = d.view()
        for (const name of warnings(view, warned)) sound.play(name)
        sound.scene(...musicFor(view, {spree, over}))
      }
      sound.tick()
    },
    end() {
      setDayVoice(null)
      sound.quiet()
    },
  }
}
