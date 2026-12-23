// Which gamepad is in the hand, so that marks on the screen match it. Whoever reads the pad says so; a key, the mouse or a finger ends it.
import {padFamily} from '../training/gamepad.mjs'

let hand = null
/** 'xbox', 'playstation', 'nintendo' or '' for a pad nobody knows; null while no pad is used. */
export const padInHand = () => hand
/** id: what the pad calls itself, or null when something else is used. The page gets the class dw-by-pad and an event 'dw:hand'. */
export function usePad(id) {
  const now = id == null ? null : padFamily(id)
  if (now === hand) return
  hand = now
  document.documentElement.classList.toggle('dw-by-pad', now != null)
  dispatchEvent(new CustomEvent('dw:hand'))
}
if (typeof window !== 'undefined') for (const n of ['keydown', 'pointerdown']) addEventListener(n, () => usePad(null), true)
