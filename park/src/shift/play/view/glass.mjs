// A break game's own screen, built from the cuff's kit: the plate all games share, with one amber button at its end.
import {createSurface, pane, make, button} from '../../wrist/kit.mjs'
import {addPlayStyle} from './play-style.mjs'

/** where: 'low', 'mid' or 'top'. word and key are what the one amber button says; press() is called for it. field: what stands beside the words. */
export function createGlass({where, inside, word, key, press, field}) {
  const root = createSurface({cls: 'pl-layer ' + where})
  addPlayStyle()
  const go = button({label: word, key, tone: 'action', press}),
    cap = go.querySelector('.dw-key'),
    label = cap.previousElementSibling
  // It never takes the keyboard: the same key would then press it twice.
  go.addEventListener('pointerdown', e => e.preventDefault())
  go.tabIndex = -1
  root.append(pane(field ? [field, make('div', 'side', [...inside, go])] : [...inside, go], 'pl-plate'))
  const light = keepHour(root)
  return {
    root,
    /** v: {word, key, off, hidden} */
    button({word, key, off = false, hidden = false}) {
      words(label, word)
      words(cap, key)
      go.disabled = off
      go.hidden = hidden
      light()
    },
    remove: () => root.dw.end(),
  }
}
/** Call it for every picture: every two seconds the glass takes the hour of the park. */
export function keepHour(root) {
  let pictures = 0
  return () => {
    if (++pictures % 120 === 0) root.dw.light()
  }
}
export const words = (el, text) => {
  if (el.textContent !== text) el.textContent = text
}
export {make}
