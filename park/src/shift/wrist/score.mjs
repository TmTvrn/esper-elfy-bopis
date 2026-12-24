// Smile Score: the creature and its number. It looks where things happen, winces when you crash and beams when a guest leaves happy.
// A change starts where your hands are, says why, and swims up to the number.
import {make, numeral, createFace, dress, calm} from './kit.mjs'
import {createReasons} from './score-reasons.mjs'
import {PILL} from './glance-glass.mjs'

const STAY = 4, // seconds the reason is up
  FAST = 2.2 // at this speed the middle of the picture belongs to the road
export function createScore() {
  const face = createFace(70),
    num = numeral('70'),
    note = make('div', 'why'),
    el = make('div', 'score', [face.el, make('div', 'n', num), note])
  dress(note, {shape: PILL, lift: 2})
  let was = null,
    gaze = 0,
    hide = 0
  const reasons = createReasons()
  const words = (d, why) => [make('b', '', (d > 0 ? '+' : '\u2212') + Math.abs(d)), ...(why ? [make('span', '', why)] : [])]
  const tone = (e, d) => {
    e.classList.toggle('t-good', d > 0)
    e.classList.toggle('t-alarm', d < 0)
  }
  function tell(d, why) {
    note.replaceChildren(note.querySelector('.dw-skin'), ...words(d, why))
    tone(note, d)
    note.classList.add('on')
    hide = STAY
  }
  /** The drop that carries the news from the middle of the picture to the number. */
  function swim(d, why) {
    const root = el.closest('.dw-glance'),
      drop = make('div', 'news', words(d, why))
    if (!root) return tell(d, why)
    dress(drop, {shape: PILL, lift: 2})
    tone(drop, d)
    root.append(drop)
    const a = drop.getBoundingClientRect(),
      b = num.getBoundingClientRect(),
      up = `translate(${b.right + 20 - a.left}px,${b.top + b.height / 2 - a.top - a.height / 2}px)`
    drop.animate(
      [
        {transform: 'translate(-50%,40%) scale(.7)', opacity: 0},
        {transform: 'translate(-50%,0) scale(1.04)', opacity: 1, offset: 0.12, easing: 'ease-out'},
        {transform: 'translate(-50%,0)', opacity: 1, offset: 0.55, easing: 'cubic-bezier(.5,0,.2,1)'},
        {transform: up, opacity: 1},
      ],
      {duration: 1300, fill: 'forwards'},
    ).onfinish = () => {
      drop.remove()
      tell(d, why)
    }
  }
  return {
    el,
    read(v) {
      const s = Math.round(v.smile)
      if (s === was) return
      if (was == null) face.set(s, true)
      else {
        const d = s - was,
          why = reasons.take(d)
        face.set(s)
        face.start(d < 0 ? 'hurt' : 'joy')
        v.drive.speed > FAST || calm() || document.hidden ? tell(d, why) : swim(d, why)
      }
      was = s
      num.dw.set(s)
      el.classList.toggle('low', s < 50)
    },
    event(e) {
      if (e.kind === 'smile') reasons.add(e)
      if (e.kind === 'hit' && e.force !== 'brush') face.start('hurt')
      if (e.kind === 'nearby' || e.kind === 'arrived') {
        face.look(1, 0)
        gaze = 1.6
      }
      if (e.kind === 'message') {
        face.look(0.8, 1)
        gaze = 1.6
      }
      if (e.kind === 'handed' && e.mood < 2) face.start('joy')
    },
    // Thirty steps a second are enough for jelly.
    half: 0,
    frame(dt) {
      this.half += dt
      if (this.half < 0.032) return
      face.step(this.half)
      if (gaze > 0 && (gaze -= this.half) <= 0) face.look(0, 0)
      if (hide > 0 && (hide -= this.half) <= 0) note.classList.remove('on')
      this.half = 0
    },
  }
}
