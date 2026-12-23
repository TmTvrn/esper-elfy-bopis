// What is said out loud: a bubble over whoever says it, the banner for the loudspeakers, and a note for small things.
import {Vector3} from 'three'
import {addCss, bubble, createSurface, make, place, pod, skinOf, whoFace} from '../wrist/kit.mjs'
import {taken} from '../wrist/places.mjs'
import {portraits} from './portraits.mjs'

const AT = new Vector3(),
  GAP = 8,
  ORDER = ['left', 'right', 'over', 'under'], // first aside, then down, then up from what stands at the crosshair
  BELOW = {r: [20, 24, 22, 5], bow: 2} // the drop's sharp corner: whoever speaks stands under it
const CSS = `
.cl-talk>.dw-bubble{position:fixed;z-index:var(--l-glance);left:0;top:0;max-width:calc(270*var(--u));pointer-events:none;transform-origin:12% 100%;animation:dwin var(--pop) both}
.cl-pa,.cl-note{max-width:calc(440*var(--u));pointer-events:none;animation:dwin var(--pop) both}
.cl-pa{display:flex;gap:var(--s-12);align-items:center;padding:var(--s-8) var(--s-20) var(--s-8) var(--s-12)}
.cl-pa b{display:block;font:var(--f-small);color:var(--dim)}
.cl-note{padding:var(--s-12) var(--s-20);text-align:center;text-wrap:balance}
.cl-gone{transition:opacity var(--slow),translate var(--slow);opacity:0;translate:0 calc(-8*var(--u))}
`

/** createTalk(cam, sound) returns {say, announce, note, frame, clear}. sound(name, opts) may return how long it lasts. */
export function createTalk(cam, sound) {
  addCss('cl-talk-css', CSS)
  const layer = createSurface({cls: 'cl-talk'})
  const bubbles = []
  let pa = null,
    note = null,
    glass = [],
    looked = 0,
    since = 0
  const lasts = text => 1.4 + text.length * 0.055
  const gone = (e, leave = () => e.remove(), after = 300) => {
    e.classList.add('cl-gone')
    setTimeout(leave, after)
  }
  return {
    /** who: {id, name, color, figure}. Returns the seconds the mouth should move. */
    say(who, text, mood = 'happy') {
      const old = bubbles.find(b => b.who.id === who.id)
      if (old) old.left = 0
      const e = bubble({from: who.name, text})
      skinOf(e).shape(BELOW)
      layer.append(e)
      const {x, z, y} = who.figure.at,
        secs = sound?.('speak', {who: who.id, text, mood, x, z}) || lasts(text) * 0.6
      bubbles.push({who, e, left: lasts(text)})
      who.figure.say(secs)
      return secs
    },
    announce(text, who = 'brightly') {
      pa?.leave()
      const e = pod([whoFace('Mr. Brightly', portraits().brightly), make('div', '', [make('b', '', 'Mr. Brightly, all speakers'), make('p', '', text)])], {
        shape: 'slab',
        cls: 'cl-pa',
        lift: 2,
      })
      // the cuff's kit gives it the spot under the clock, clear of everything else
      const leave = place('banner', e),
        secs = sound?.('speak', {who, text, speaker: true, mood: 'happy'}) || lasts(text) * 0.6
      pa = {e, leave, left: lasts(text) + 0.8}
      return secs
    },
    note(text) {
      note?.leave()
      const e = pod(text, {shape: 'slab', cls: 'cl-note', lift: 2})
      note = {e, leave: place('banner', e), left: lasts(text) + 0.6}
    },
    /** Follows the heads. Bubbles for somebody out of sight wait at nothing. */
    frame(dt, level) {
      // the glass keeps the park's hour
      if ((since += dt) > 2) {
        since = 0
        layer.dw.light()
      }
      if (bubbles.length && (looked -= dt) <= 0) {
        looked = 0.25
        glass = taken().sort((a, b) => ORDER.indexOf(a.side) - ORDER.indexOf(b.side))
      }
      const busy = [...glass]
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
          h = b.e.offsetHeight
        let x = Math.min(innerWidth - w - 8, Math.max(8, (AT.x / 2 + 0.5) * innerWidth - w * 0.15)),
          y = Math.min(innerHeight - h - 8, Math.max(8, (0.5 - AT.y / 2) * innerHeight - h))
        // the guests' cars, the totes and the banner are never covered: the bubble moves to the middle, or under it
        for (const g of busy) {
          if (x > g.right + GAP || x + w < g.left - GAP || y > g.bottom + GAP || y + h < g.top - GAP) continue
          if (g.side === 'right') x = Math.max(GAP, g.left - w - GAP)
          else if (g.side === 'left') x = g.right + GAP
          else if (g.side === 'over') y = g.bottom + GAP
          else y = Math.max(GAP, g.top - h - GAP)
        }
        busy.push({left: x, top: y, right: x + w, bottom: y + h, side: 'over'}) // two people talking stand one under the other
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
      layer.dw.end()
      bubbles.length = 0
    },
  }
}
