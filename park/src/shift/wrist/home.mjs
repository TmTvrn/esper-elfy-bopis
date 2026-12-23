// The cuff outside a day: the front menu, and the result when the lights go down. It lives as long as the visit.
// The pause screen is the training part's, which puts it in the HUD's place while a day runs.
import {createFront} from './front.mjs'
import {openResult} from './result.mjs'
import {giveVoice, suit} from './kit.mjs'

export function createHome(kit) {
  const front = createFront(kit)
  let shown = null
  const away = () => {
    shown?.close()
    shown = null
  }
  const go = a => () => {
    away()
    kit.action(a)
  }
  return {
    menu(ready, best) {
      away()
      front.show(ready, best)
    },
    result(s) {
      away()
      suit(kit.settings)
      giveVoice((n, o) => kit.parts?.sound?.play?.(n, o))
      const friday = s.weekday >= 4 && !s.letGo,
        next = s.letGo ? 'Be rehired on Monday' : friday ? 'On to the next week' : 'Clock in tomorrow'
      // Friday ends with the carts: the spree comes first, the next week waits.
      shown = openResult(s, [
        ...(friday ? [{label: 'To the carts', icon: 'spree', press: go('start:spree')}] : []),
        {label: next, icon: 'week', press: go('start:day')},
        {label: 'Go home', icon: 'home', press: go('choose')},
      ])
    },
    clear() {
      away()
      front.hide()
    },
  }
}
