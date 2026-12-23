// The thumb buttons of a phone or tablet. The stick and the drag to look are the shift's own.
import {createSurface, dress, icon, make, skinOf} from '../wrist/kit.mjs'
import {BUTTONS} from './thumb-places.mjs'

export function createThumbs({input}) {
  const root = createSurface({cls: 'tr-thumbs'})
  const buttons = {}
  for (const [action, picture, size, x, y] of BUTTONS) {
    const words = make('span', 'word', input.label(action, 'touch')),
      b = (buttons[action] = make('button', `th ${size} ${size === 'main' ? 't-sap bold' : ''}`, [{html: icon(picture)}, words]))
    b.type = 'button'
    dress(b, {shape: 'bead'})
    b.dataset.action = action
    b.style.setProperty('--x', x)
    b.style.setProperty('--y', y)
    let held = null
    const up = () => {
      if (held == null) return
      held = null
      b.classList.remove('down')
      skinOf(b).morph('bead', 'pop')
      input.thumb(action === 'run' ? b.dataset.as : action, false)
    }
    b.addEventListener('pointerdown', e => {
      e.preventDefault()
      held = e.pointerId
      b.setPointerCapture(held)
      b.classList.add('down')
      skinOf(b).morph('thumbed')
      if (action === 'run') b.dataset.as = b.dataset.now || 'run'
      input.thumb(action === 'run' ? b.dataset.as : action, true)
    })
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, up)
    root.append(b)
  }
  return {
    /** The right button kicks off on foot and drifts while riding. waiting: a guest is out there whom you could ask for five more minutes. */
    frame(riding, playing, waiting = false) {
      root.hidden = !playing || input.device !== 'touch'
      if (buttons.sorry.hidden === waiting) buttons.sorry.hidden = !waiting
      const now = riding ? 'drift' : 'run'
      if (buttons.run.dataset.now === now) return
      buttons.run.dataset.now = now
      buttons.run.querySelector('.word').textContent = input.label(now, 'touch')
      buttons.run.querySelector('.dw-icon').outerHTML = icon(riding ? 'race' : 'runner')
    },
    remove: () => root.dw.end(),
  }
}
