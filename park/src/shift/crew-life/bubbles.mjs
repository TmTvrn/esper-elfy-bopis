// What is said out loud: a bubble over whoever says it, the banner for the loudspeakers, and a note for small things.
import {Vector3} from 'three'
import {el, style, HORN} from './ui.mjs'
import {place} from '../wrist/kit.mjs'

const AT = new Vector3()

/** createTalk(cam, sound) returns {say, announce, note, frame, clear}. sound(name, opts) may return how long it lasts. */
export function createTalk(cam, sound) {
  style()
  const layer = el('div.cl')
  document.body.append(layer)
  const bubbles = []
  let pa = null,
    note = null
  const lasts = text => 1.4 + text.length * 0.055
  const gone = (e, leave = () => e.remove(), after = 300) => {
    e.classList.add('out')
    setTimeout(leave, after)
  }
  return {
    /** who: {id, name, color, figure}. Returns the seconds the mouth should move. */
    say(who, text, mood = 'happy') {
      const old = bubbles.find(b => b.who.id === who.id)
      if (old) old.left = 0
      const e = el('div.cl-bubble.cl-glass', {vars: {'--who': who.color}}, el('b', null, who.name), text)
      layer.append(e)
      const {x, z, y} = who.figure.at,
        secs = sound?.('speak', {who: who.id, text, mood, x, z}) || lasts(text) * 0.6
      bubbles.push({who, e, left: lasts(text)})
      who.figure.say(secs)
      return secs
    },
    announce(text, who = 'brightly') {
      pa?.leave()
      const e = el('div.cl-pa.cl-glass', null, el('i', {html: HORN}), el('div', null, el('b', null, 'Mr. Brightly, all speakers'), text))
      // the cuff's kit gives it the spot under the clock, clear of everything else
      const leave = place('banner', e),
        secs = sound?.('speak', {who, text, speaker: true, mood: 'happy'}) || lasts(text) * 0.6
      pa = {e, leave, left: lasts(text) + 0.8}
      return secs
    },
    note(text) {
      note?.leave()
      const e = el('div.cl-note.cl-glass', null, text)
      note = {e, leave: place('banner', e), left: lasts(text) + 0.6}
    },
    /** Follows the heads. Bubbles for somebody out of sight wait at nothing. */
    frame(dt, level) {
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i],
          f = b.who.figure
        b.left -= dt
        if (b.left <= 0) {
          gone(b.e)
          bubbles.splice(i, 1)
          continue
        }
        AT.set(f.group.position.x, f.group.position.y + f.height + 0.05, f.group.position.z).project(cam)
        const shown = f.group.visible && AT.z < 1 && Math.abs(AT.x) < 1.1 && Math.abs(AT.y) < 1.2
        b.e.style.display = shown ? '' : 'none'
        if (!shown) continue
        const w = b.e.offsetWidth,
          h = b.e.offsetHeight,
          x = Math.min(innerWidth - w - 8, Math.max(8, (AT.x / 2 + 0.5) * innerWidth - w * 0.15)),
          y = Math.min(innerHeight - h - 8, Math.max(8, (0.5 - AT.y / 2) * innerHeight - h))
        b.e.style.translate = `${Math.round(x)}px ${Math.round(y)}px`
      }
      for (const [o, clear] of [
        [pa, () => (pa = null)],
        [note, () => (note = null)],
      ])
        if (o && (o.left -= dt) <= 0) {
          gone(o.e, o.leave, 450)
          clear()
        }
    },
    clear() {
      pa?.leave()
      note?.leave()
      pa = note = null
      layer.remove()
      bubbles.length = 0
    },
  }
}
