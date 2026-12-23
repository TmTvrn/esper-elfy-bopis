// A break game's own screen, built from the cuff's kit: the same glass, buttons and key caps as the pause card.
import {createSurface, pane, make, button, addCss} from '../../wrist/kit.mjs'

const CSS = `
.pl-glass{position:fixed;inset:0;z-index:30;display:flex;justify-content:center;pointer-events:none}
.pl-glass.low{align-items:flex-end;padding-bottom:calc(26*var(--u))}
.pl-glass.mid{align-items:center}
.pl-glass .dw-pane{width:auto;display:flex;flex-direction:column;align-items:center;gap:calc(9*var(--u));pointer-events:auto;
  padding:calc(14*var(--u)) calc(28*var(--u)) calc(18*var(--u))}
.pl-glass .dw-button{min-width:calc(170*var(--u));justify-content:center}
`

/** where: 'low' or 'mid'. word and key are what the one amber button says; press() is called for it. */
export function createGlass({where, inside, word, key, press}) {
  addCss('pl-glass-css', CSS)
  const root = createSurface({cls: 'pl-glass ' + where}),
    go = button({label: word, key, tone: 'action', press}),
    cap = go.querySelector('.dw-key'),
    label = cap.previousElementSibling
  // It never takes the keyboard: the same key would then press it twice.
  go.addEventListener('pointerdown', e => e.preventDefault())
  go.tabIndex = -1
  root.append(pane([...inside, go]))
  let lit = 0
  return {
    root,
    /** v: {word, key, off, hidden} */
    button({word, key, off = false, hidden = false}) {
      if (label.textContent !== word) label.textContent = word
      if (cap.textContent !== key) cap.textContent = key
      go.disabled = off
      go.hidden = hidden
      if (!lit++ % 120) root.dw.light() // the park's hour moves on
    },
    remove: () => root.dw.end(),
  }
}
export const words = (el, text) => {
  if (el.textContent !== text) el.textContent = text
}
export {make}
