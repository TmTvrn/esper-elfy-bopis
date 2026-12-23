// The thumb buttons of a phone or tablet. The stick and the drag to look are the shift's own.
import {dress} from './style.mjs'

// [action, class, right, bottom] in em of the big buttons' size.
const BUTTONS = [
  ['use', 'big', 5.3, 1],
  ['scan', 'big', 9.8, 3.4],
  ['run', 'big', 1, 4.2],
  ['bell', 'big', 5.3, 7.4],
  ['ping', 'small', 1.2, 12.6],
  ['cart', 'small', 5.2, 13.4],
  ['cuff', 'small', 9.2, 12.6],
  ['sorry', 'small', 13.2, 10.4],
  ['pause', 'small', 1.2, 17],
]

export function createThumbs({input, settings, still}) {
  const root = document.createElement('div')
  root.className = 'tr-thumbs'
  const buttons = {}
  for (const [action, size, right, bottom] of BUTTONS) {
    const b = (buttons[action] = document.createElement('button'))
    b.className = size
    b.textContent = input.label(action, 'touch')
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
  document.body.append(root)
  return {
    /** The right button kicks off on foot and drifts while riding. */
    frame(riding, playing) {
      root.hidden = !playing || input.device !== 'touch'
      const now = riding ? 'drift' : 'run'
      if (buttons.run.dataset.now === now) return
      buttons.run.dataset.now = now
      buttons.run.textContent = input.label(now, 'touch')
    },
    wear,
    remove: () => root.remove(),
  }
}
