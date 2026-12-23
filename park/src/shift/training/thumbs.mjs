// The thumb buttons of a phone or tablet. The stick and the drag to look are the shift's own.
import {createSurface, dress as glass, icon, make} from '../wrist/kit.mjs'
import {dress} from './style.mjs'

// [action, icon, class, right, bottom] in em of the big buttons' size.
const BUTTONS = [
  ['use', 'hand', 'big main', 5.3, 1],
  ['scan', 'scan', 'big', 9.8, 3.4],
  ['run', 'runner', 'big', 1, 4.2],
  ['bell', 'bell', 'big', 5.3, 7.4],
  ['ping', 'ping', 'small', 1.2, 12.6],
  ['cart', 'cart', 'small', 5.2, 13.4],
  ['cuff', 'orders', 'small', 9.2, 12.6],
  ['sorry', 'hourglass', 'small', 13.2, 10.4],
  ['pause', 'pause', 'small', 1.2, 17],
]

export function createThumbs({input, settings, still}) {
  const root = createSurface({cls: 'tr-thumbs'})
  const buttons = {}
  for (const [action, picture, size, right, bottom] of BUTTONS) {
    const words = make('span', 'word', input.label(action, 'touch')),
      b = (buttons[action] = make('button', 'th ' + size, [{html: icon(picture)}, words]))
    b.type = 'button'
    glass(b, {shape: 'bead'})
    b.dataset.action = action
    const unit = size === 'small' ? 1 / 0.82 : 1
    b.style.right = `calc(${right * unit}em + env(safe-area-inset-right))`
    b.style.bottom = `calc(${bottom * unit}em + env(safe-area-inset-bottom))`
    let held = null
    const up = () => {
      if (held == null) return
      held = null
      b.classList.remove('down')
      input.thumb(action === 'run' ? b.dataset.as : action, false)
    }
    b.addEventListener('pointerdown', e => {
      e.preventDefault()
      held = e.pointerId
      b.setPointerCapture(held)
      b.classList.add('down')
      if (action === 'run') b.dataset.as = b.dataset.now || 'run'
      input.thumb(action === 'run' ? b.dataset.as : action, true)
    })
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, up)
    root.append(b)
  }
  const wear = () => dress(root, settings, still)
  wear()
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
    wear,
    remove: () => root.dw.end(),
  }
}
