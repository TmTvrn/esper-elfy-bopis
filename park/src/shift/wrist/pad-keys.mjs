// A gamepad on the screens outside a day, when nobody else reads it. During a day the training part's input does this.
import {topFocus} from './kit.mjs'
import {everyFrame} from './motion.mjs'
import {usePad} from './pad-hand.mjs'

const BUTTON = {0: 'ok', 1: 'back', 4: 'prev', 5: 'next', 12: 'up', 13: 'down', 14: 'left', 15: 'right'},
  AGAIN = [0.38, 0.14] // seconds until a held stick steps again: the first time, and after that
/** Starts reading; the returned function stops it. */
export function padKeys() {
  let was = null, // buttons that are down; the first look only learns them, so a press from before does nothing here
    way = null,
    wait = 0
  return everyFrame(dt => {
    const p = [...(navigator.getGamepads?.() || [])].find(p => p?.connected)
    if (!p) return void (was = null)
    const down = p.buttons.map(b => b.pressed),
      [x = 0, y = 0] = p.axes,
      now = Math.hypot(x, y) < 0.5 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'
    if (was) {
      if (now || down.some((d, i) => d && !was[i])) usePad(p.id)
      for (const i in BUTTON) if (down[i] && !was[i]) topFocus()?.act(BUTTON[i])
      wait -= dt
      if (now && (now !== way || wait <= 0)) {
        topFocus()?.act(now)
        wait = AGAIN[now === way ? 1 : 0]
      }
    }
    way = now
    was = down
  })
}
