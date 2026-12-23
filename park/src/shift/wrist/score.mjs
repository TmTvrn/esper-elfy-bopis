// Smile Score: the creature and its number. It looks where things happen, winces when you crash and beams when a guest leaves happy.
import {make, numeral, createFace} from './kit.mjs'

export function createScore() {
  const face = createFace(70),
    num = numeral('70'),
    note = make('span', 'why'),
    el = make('div', 'score', [face.el, make('div', 'n', num), note])
  let was = null,
    gaze = 0,
    hide = 0
  return {
    el,
    read(v) {
      const s = Math.round(v.smile)
      if (s === was) return
      if (was == null) face.set(s, true)
      else {
        face.set(s)
        const d = s - was
        face.start(d < 0 ? 'hurt' : 'joy')
        note.textContent = (d > 0 ? '+' : '−') + Math.abs(d)
        note.className = 'why on ' + (d > 0 ? 'up' : 'down')
        hide = 2.2
      }
      was = s
      num.dw.set(s)
      el.classList.toggle('low', s < 50)
    },
    event(e) {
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
